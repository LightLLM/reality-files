import Phaser from 'phaser';
import type { PublicStation } from '../../../shared/simulation';
import { getPhaserBridge } from '../bridge';

export class ExploreScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  };
  private stations: Array<PublicStation & { zone: Phaser.GameObjects.Zone }> = [];
  private prompt!: Phaser.GameObjects.Text;
  private objectiveText!: Phaser.GameObjects.Text;
  private evidenceText!: Phaser.GameObjects.Text;
  private nearest: PublicStation | null = null;
  private tile = 32;
  private pad = { x: 0, y: 0 };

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
    const worldW = scene.width * this.tile;
    const worldH = scene.height * this.tile;

    this.physics.world.setBounds(0, 0, worldW, worldH);

    const backdrop = this.add.image(0, 0, 'sb-explore').setOrigin(0);
    backdrop.setDisplaySize(worldW, worldH);
    backdrop.setAlpha(0.35);

    this.add.rectangle(worldW / 2, worldH / 2, worldW, worldH, 0x0b1c28, 0.55);

    for (let y = 0; y < scene.height; y += 1) {
      for (let x = 0; x < scene.width; x += 1) {
        const shade = (x + y) % 2 === 0 ? 0x123040 : 0x0f2836;
        this.add.rectangle(
          x * this.tile + this.tile / 2,
          y * this.tile + this.tile / 2,
          this.tile - 1,
          this.tile - 1,
          shade,
          0.85
        );
      }
    }

    const walls = this.physics.add.staticGroup();
    for (const wall of scene.walls) {
      const rect = this.add.rectangle(
        wall.x * this.tile + (wall.w * this.tile) / 2,
        wall.y * this.tile + (wall.h * this.tile) / 2,
        wall.w * this.tile,
        wall.h * this.tile,
        0x2a4a5c,
        0.95
      );
      this.physics.add.existing(rect, true);
      walls.add(rect);
    }

    this.stations = scene.stations.map((station) => {
      const zone = this.add
        .zone(
          station.x * this.tile + (station.w * this.tile) / 2,
          station.y * this.tile + (station.h * this.tile) / 2,
          station.w * this.tile,
          station.h * this.tile
        )
        .setRectangleDropZone(station.w * this.tile, station.h * this.tile);

      const color =
        station.kind === 'experiment'
          ? 0xf0c75e
          : station.kind === 'npc'
            ? 0x7fd9ff
            : 0x3dd6c6;

      this.add
        .rectangle(
          station.x * this.tile + (station.w * this.tile) / 2,
          station.y * this.tile + (station.h * this.tile) / 2,
          station.w * this.tile - 4,
          station.h * this.tile - 4,
          color,
          0.35
        )
        .setStrokeStyle(1, color);

      this.add
        .text(
          station.x * this.tile + (station.w * this.tile) / 2,
          station.y * this.tile - 6,
          station.label,
          {
            fontFamily: 'Segoe UI, sans-serif',
            fontSize: '10px',
            color: '#d7eef8',
          }
        )
        .setOrigin(0.5, 1);

      return { ...station, zone };
    });

    if (!this.anims.exists('walk')) {
      this.anims.create({
        key: 'walk',
        frames: this.anims.generateFrameNumbers('investigator-walk', { start: 0, end: 3 }),
        frameRate: 8,
        repeat: -1,
      });
    }

    this.player = this.physics.add.sprite(
      scene.spawn.x * this.tile + this.tile / 2,
      scene.spawn.y * this.tile + this.tile / 2,
      'investigator-walk',
      0
    );
    this.player.setCollideWorldBounds(true);
    this.physics.add.collider(this.player, walls);

    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = this.input.keyboard!.addKeys('W,A,S,D') as ExploreScene['wasd'];

    this.cameras.main.setBounds(0, 0, worldW, worldH);
    this.cameras.main.startFollow(this.player, true, 0.14, 0.14);
    this.cameras.main.setZoom(Math.min(1.5, Math.max(1.05, this.scale.width / worldW)));

    this.createHud(scene.episode, scene.title);
    this.createTouchPad();
    this.refreshHud();

    this.input.keyboard!.on('keydown-E', () => {
      void this.tryInteract();
    });

    this.scale.on('resize', this.layoutHud, this);
  }

  private createTouchPad(): void {
    const baseX = 70;
    const baseY = this.scale.height - 100;
    const base = this.add
      .circle(baseX, baseY, 42, 0x041018, 0.55)
      .setStrokeStyle(2, 0x3dd6c6)
      .setScrollFactor(0)
      .setDepth(25)
      .setInteractive();
    const knob = this.add
      .circle(baseX, baseY, 16, 0x3dd6c6, 0.9)
      .setScrollFactor(0)
      .setDepth(26);

    const setPad = (x: number, y: number) => {
      const dx = Phaser.Math.Clamp(x - baseX, -36, 36);
      const dy = Phaser.Math.Clamp(y - baseY, -36, 36);
      knob.setPosition(baseX + dx, baseY + dy);
      this.pad.x = dx / 36;
      this.pad.y = dy / 36;
    };

    base.on('pointerdown', (p: Phaser.Input.Pointer) => setPad(p.x, p.y));
    base.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (p.isDown) setPad(p.x, p.y);
    });
    base.on('pointerup', () => {
      this.pad.x = 0;
      this.pad.y = 0;
      knob.setPosition(baseX, baseY);
    });
    base.on('pointerout', () => {
      this.pad.x = 0;
      this.pad.y = 0;
      knob.setPosition(baseX, baseY);
    });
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
      .text(w / 2, this.scale.height - 70, '', {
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
        .circle(x, dockY, 18, 0x163344, 0.95)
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
        if (label === 'Deduce') getPhaserBridge().openDeduce();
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
      this.player.anims.stop();
    }

    this.nearest = null;
    let best = Infinity;
    for (const station of this.stations) {
      const dx = this.player.x - (station.x * this.tile + (station.w * this.tile) / 2);
      const dy = this.player.y - (station.y * this.tile + (station.h * this.tile) / 2);
      const dist = Math.hypot(dx, dy);
      if (dist < this.tile * 1.4 && dist < best) {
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
    await bridge.postAction({ type: 'INSPECT_STATION', stationId: this.nearest.id });
    if (this.nearest.kind === 'experiment') {
      this.scene.start('Experiment');
      return;
    }
    this.refreshHud();
  }
}
