import Phaser from 'phaser';
import type { PublicStation } from '../../../shared/simulation';
import { getPhaserBridge } from '../bridge';
import { beatSeen, showTutorialTip, tutorialDone } from '../tutorial';

type StationVisual = PublicStation & {
  zone: Phaser.GameObjects.Zone;
  marker: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Rectangle;
};

export class ExploreScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  };
  private stations: StationVisual[] = [];
  private prompt!: Phaser.GameObjects.Text;
  private objectiveText!: Phaser.GameObjects.Text;
  private evidenceText!: Phaser.GameObjects.Text;
  private nearest: PublicStation | null = null;
  private tile = 32;
  private pad = { x: 0, y: 0 };
  private lastEvidenceCount = -1;
  private isMuseum = false;

  constructor() {
    super('Explore');
  }

  create(): void {
    const bridge = getPhaserBridge();
    const scene = bridge.getScene();
    if (!scene) {
      bridge.showToast('No investigation scene loaded.');
      return;
    }

    this.tile = scene.tileSize;
    this.isMuseum = scene.caseId.includes('museum') || scene.episode === 3;
    const worldW = scene.width * this.tile;
    const worldH = scene.height * this.tile;

    this.physics.world.setBounds(0, 0, worldW, worldH);

    const backdropKey = this.isMuseum ? 'sb-explore-museum' : 'sb-explore';
    const backdrop = this.add.image(0, 0, backdropKey).setOrigin(0);
    backdrop.setDisplaySize(worldW, worldH);
    backdrop.setAlpha(this.isMuseum ? 0.55 : 0.38);

    this.add.rectangle(worldW / 2, worldH / 2, worldW, worldH, 0x0b1c28, 0.35);

    const floorA = this.isMuseum ? 'floor-museum-a' : 'floor-chrono-a';
    const floorB = this.isMuseum ? 'floor-museum-b' : 'floor-chrono-b';
    for (let y = 0; y < scene.height; y += 1) {
      for (let x = 0; x < scene.width; x += 1) {
        const key = (x + y) % 2 === 0 ? floorA : floorB;
        this.add
          .image(x * this.tile + this.tile / 2, y * this.tile + this.tile / 2, key)
          .setDisplaySize(this.tile, this.tile)
          .setAlpha(0.92);
      }
    }

    const wallKey = this.isMuseum ? 'wall-museum' : 'wall-chrono';
    const walls = this.physics.add.staticGroup();
    for (const wall of scene.walls) {
      for (let ty = 0; ty < wall.h; ty += 1) {
        for (let tx = 0; tx < wall.w; tx += 1) {
          const img = this.add
            .image(
              (wall.x + tx) * this.tile + this.tile / 2,
              (wall.y + ty) * this.tile + this.tile / 2,
              wallKey
            )
            .setDisplaySize(this.tile, this.tile);
          this.physics.add.existing(img, true);
          walls.add(img);
        }
      }
    }

    this.stations = scene.stations.map((station) => {
      const cx = station.x * this.tile + (station.w * this.tile) / 2;
      const cy = station.y * this.tile + (station.h * this.tile) / 2;
      const zone = this.add
        .zone(cx, cy, station.w * this.tile, station.h * this.tile)
        .setRectangleDropZone(station.w * this.tile, station.h * this.tile);

      const color =
        station.kind === 'experiment'
          ? 0xf0c75e
          : station.kind === 'npc'
            ? 0x7fd9ff
            : 0x3dd6c6;

      const glow = this.add
        .rectangle(cx, cy, station.w * this.tile - 2, station.h * this.tile - 2, color, 0.12)
        .setStrokeStyle(1, color, 0.55);

      const propKey = this.propKeyFor(station);
      const marker = this.add.image(cx, cy, propKey).setDisplaySize(this.tile, this.tile);

      this.add
        .text(cx, station.y * this.tile - 6, station.label, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '11px',
          color: '#e8f7ff',
          backgroundColor: '#041018cc',
          padding: { x: 4, y: 2 },
        })
        .setOrigin(0.5, 1)
        .setDepth(8);

      return { ...station, zone, marker, glow };
    });

    if (!this.anims.exists('walk')) {
      this.anims.create({
        key: 'walk',
        frames: this.anims.generateFrameNumbers('investigator-walk', { start: 0, end: 3 }),
        frameRate: 8,
        repeat: -1,
      });
    }
    if (!this.anims.exists('idle')) {
      this.anims.create({
        key: 'idle',
        frames: [{ key: 'investigator-walk', frame: 0 }],
        frameRate: 1,
      });
    }

    this.player = this.physics.add.sprite(
      scene.spawn.x * this.tile + this.tile / 2,
      scene.spawn.y * this.tile + this.tile / 2,
      'investigator-walk',
      0
    );
    this.player.setCollideWorldBounds(true);
    this.player.setDepth(10);
    this.physics.add.collider(this.player, walls);

    this.input.keyboard?.addCapture(['W', 'A', 'S', 'D', 'E']);
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = this.input.keyboard!.addKeys('W,A,S,D') as ExploreScene['wasd'];

    // Stable framing: show the whole map when possible; no soft-follow jitter.
    const cam = this.cameras.main;
    cam.setBounds(0, 0, worldW, worldH);
    cam.roundPixels = true;
    const zoom = Math.min(1, this.scale.width / worldW, this.scale.height / worldH);
    cam.setZoom(zoom);
    cam.centerOn(worldW / 2, worldH / 2);
    if (worldW * zoom > this.scale.width + 8 || worldH * zoom > this.scale.height + 8) {
      cam.startFollow(this.player, true, 1, 1);
      cam.setDeadzone(this.scale.width * 0.4, this.scale.height * 0.4);
    }

    this.createHud(scene.episode, scene.title);
    this.createTouchPad();
    this.refreshHud();
    showTutorialTip(this, 'explore', {
      onContinue: () => {
        getPhaserBridge().showToast('Walk to a glowing station, then press E.');
      },
    });

    this.input.keyboard!.on('keydown-E', () => {
      void this.tryInteract();
    });

    this.input.on('pointerdown', () => {
      this.game.canvas.focus();
    });

    this.scale.on('resize', this.layoutHud, this);
  }

  private propKeyFor(station: PublicStation): string {
    if (station.kind === 'npc') return 'prop-npc';
    if (station.kind === 'terminal') return 'prop-terminal';
    if (station.kind === 'experiment') {
      if (station.id.includes('lamp') || this.isMuseum) return 'prop-lamp';
      if (station.id.includes('replay') || station.id.includes('clock')) return 'prop-clock';
      return 'prop-experiment';
    }
    return 'prop-inspect';
  }

  private createTouchPad(): void {
    const inset = 12;
    const baseX = 56 + inset;
    const baseY = this.scale.height - 56 - inset;
    const radius = 48;
    const base = this.add
      .circle(baseX, baseY, radius, 0x041018, 0.55)
      .setStrokeStyle(2, 0x3dd6c6)
      .setScrollFactor(0)
      .setDepth(25)
      .setInteractive(
        new Phaser.Geom.Circle(0, 0, radius),
        Phaser.Geom.Circle.Contains
      );
    const knob = this.add
      .circle(baseX, baseY, 18, 0x3dd6c6, 0.9)
      .setScrollFactor(0)
      .setDepth(26);

    const reach = radius - 10;
    const setPad = (x: number, y: number) => {
      const dx = Phaser.Math.Clamp(x - baseX, -reach, reach);
      const dy = Phaser.Math.Clamp(y - baseY, -reach, reach);
      knob.setPosition(baseX + dx, baseY + dy);
      this.pad.x = dx / reach;
      this.pad.y = dy / reach;
    };

    base.on('pointerdown', (p: Phaser.Input.Pointer) => setPad(p.x, p.y));
    base.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (p.isDown) setPad(p.x, p.y);
    });
    const reset = () => {
      this.pad.x = 0;
      this.pad.y = 0;
      knob.setPosition(baseX, baseY);
    };
    base.on('pointerup', reset);
    base.on('pointerout', reset);
  }

  private createHud(episode: number, title: string): void {
    const w = this.scale.width;
    this.add
      .rectangle(0, 0, w, 54, 0x041018, 0.82)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(20);

    this.add
      .text(12, 8, `2  INVESTIGATION — EXPLORE`, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '12px',
        color: '#7fd9ff',
      })
      .setScrollFactor(0)
      .setDepth(21);

    this.objectiveText = this.add
      .text(12, 26, `CASE ${String(episode).padStart(3, '0')} · ${title}`, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        color: '#e8f7ff',
      })
      .setScrollFactor(0)
      .setDepth(21);

    this.evidenceText = this.add
      .text(w - 12, 18, 'Evidence 0 / 5', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        color: '#3dd6c6',
      })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(21);

    this.prompt = this.add
      .text(w / 2, this.scale.height - 78, '', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        color: '#042028',
        backgroundColor: '#f0c75e',
        padding: { x: 10, y: 6 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(21)
      .setVisible(false);

    const dockY = this.scale.height - 28;
    const labels = ['Scan', 'Interact', 'Evidence', 'Deduce', 'Archive'] as const;
    labels.forEach((label, index) => {
      const x = w / 2 - 160 + index * 80;
      const btn = this.add
        .circle(x, dockY, 20, 0x163344, 0.95)
        .setStrokeStyle(2, 0x3dd6c6)
        .setScrollFactor(0)
        .setDepth(21)
        .setInteractive({ useHandCursor: true });
      this.add
        .text(x, dockY + 26, label, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '10px',
          color: '#9ec9da',
        })
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setDepth(21);

      btn.on('pointerdown', () => {
        if (label === 'Interact') void this.tryInteract();
        if (label === 'Deduce') {
          const open = () => getPhaserBridge().openDeduce();
          if (tutorialDone() || beatSeen('deduce')) {
            open();
          } else {
            showTutorialTip(this, 'deduce', { onContinue: open });
          }
        }
        if (label === 'Archive') getPhaserBridge().openArchive();
        if (label === 'Evidence') {
          const sim = getPhaserBridge().getSimulation();
          getPhaserBridge().showToast(
            `Verified: ${(sim?.verifiedObservations ?? []).join(', ') || 'none yet'}`
          );
        }
        if (label === 'Scan') {
          const station = this.nearest;
          getPhaserBridge().showToast(station?.hint ?? 'Move closer to a station.');
        }
      });
    });
  }

  private layoutHud(): void {
    // HUD uses scrollFactor 0 with create-time positions; recreate is heavy — skip for v1.
  }

  private refreshHud(): void {
    const bridge = getPhaserBridge();
    const sim = bridge.getSimulation();
    const count = sim?.verifiedObservations.length ?? 0;
    this.evidenceText.setText(`Evidence ${count} / 5`);
    if (count > this.lastEvidenceCount && this.lastEvidenceCount >= 0) {
      this.tweens.add({
        targets: this.evidenceText,
        scale: 1.18,
        duration: 120,
        yoyo: true,
      });
      bridge.showToast(`Evidence secured (${count}/5)`);
    }
    this.lastEvidenceCount = count;
    if (sim?.objective) {
      this.objectiveText.setText(sim.objective);
    }
  }

  override update(): void {
    if (!this.player?.body) return;
    const speed = 150;
    let vx = this.pad.x;
    let vy = this.pad.y;
    if (this.cursors.left?.isDown || this.wasd.A.isDown) vx -= 1;
    if (this.cursors.right?.isDown || this.wasd.D.isDown) vx += 1;
    if (this.cursors.up?.isDown || this.wasd.W.isDown) vy -= 1;
    if (this.cursors.down?.isDown || this.wasd.S.isDown) vy += 1;
    const len = Math.hypot(vx, vy);
    if (len > 0.08) {
      this.player.setVelocity((vx / len) * speed, (vy / len) * speed);
      this.player.anims.play('walk', true);
      this.player.setFlipX(vx < 0);
    } else {
      this.player.setVelocity(0, 0);
      this.player.anims.play('idle', true);
    }

    this.nearest = null;
    let best = Infinity;
    for (const station of this.stations) {
      const dx = this.player.x - (station.x * this.tile + (station.w * this.tile) / 2);
      const dy = this.player.y - (station.y * this.tile + (station.h * this.tile) / 2);
      const dist = Math.hypot(dx, dy);
      const near = dist < this.tile * 1.4;
      station.glow.setAlpha(near ? 0.28 : 0.12);
      station.marker.setScale(near ? 1.08 : 1);
      if (near && dist < best) {
        best = dist;
        this.nearest = station;
      }
    }

    if (this.nearest) {
      this.prompt.setText(`[E] Inspect ${this.nearest.label}`);
      this.prompt.setVisible(true);
    } else {
      this.prompt.setVisible(false);
    }

    this.refreshHud();
  }

  private async tryInteract(): Promise<void> {
    if (!this.nearest) return;
    const bridge = getPhaserBridge();
    const target = this.stations.find((s) => s.id === this.nearest?.id);
    if (target) {
      this.tweens.add({
        targets: target.marker,
        scale: 1.25,
        duration: 100,
        yoyo: true,
      });
    }
    await bridge.postAction({ type: 'INSPECT_STATION', stationId: this.nearest.id });
    if (this.nearest.kind === 'experiment') {
      this.scene.start('Experiment');
      return;
    }
    this.refreshHud();
  }
}
