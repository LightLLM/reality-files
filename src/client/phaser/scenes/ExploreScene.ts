import Phaser from 'phaser';
import type { PublicStation } from '../../../shared/simulation';
import { getPhaserBridge } from '../bridge';
import { beatSeen, showTutorialTip, tutorialDone } from '../tutorial';

type StationVisual = PublicStation & {
  worldX: number;
  worldY: number;
  marker: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Rectangle;
  bang: Phaser.GameObjects.Text;
  labelText: Phaser.GameObjects.Text;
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
  private evidencePips: Phaser.GameObjects.Rectangle[] = [];
  private nearest: StationVisual | null = null;
  private pad = { x: 0, y: 0 };
  private lastEvidenceCount = -1;
  private sideView = true;
  private platformY = 420;
  private footRing: Phaser.GameObjects.Ellipse | null = null;

  constructor() {
    super('Explore');
  }

  create(): void {
    for (const other of this.scene.manager.getScenes(true)) {
      if (other !== this) this.scene.stop(other.scene.key);
    }

    const bridge = getPhaserBridge();
    const scene = bridge.getScene();
    if (!scene) {
      bridge.showToast('No investigation scene loaded.');
      return;
    }

    this.sideView = !(scene.caseId.includes('museum') || scene.episode === 3);
    this.platformY = this.scale.height * 0.72;

    this.ensureAnims();

    if (this.sideView) {
      this.createSideViewStation(scene);
    } else {
      this.createTopDownMuseum(scene);
    }

    this.createHud(scene.episode, scene.title);
    this.createTouchPad();
    this.refreshHud();
    showTutorialTip(this, 'explore', {
      onContinue: () => {
        getPhaserBridge().showToast('Walk to a glowing station, then press E.');
      },
    });

    this.input.keyboard?.addCapture(['W', 'A', 'S', 'D', 'E']);
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = this.input.keyboard!.addKeys('W,A,S,D') as ExploreScene['wasd'];
    this.input.keyboard!.on('keydown-E', () => {
      void this.tryInteract();
    });
    this.input.on('pointerdown', () => {
      this.game.canvas.focus();
    });
  }

  private ensureAnims(): void {
    if (this.anims.exists('walk')) this.anims.remove('walk');
    if (this.anims.exists('idle')) this.anims.remove('idle');
    this.anims.create({
      key: 'walk',
      frames: this.anims.generateFrameNumbers('investigator-walk', { start: 0, end: 3 }),
      frameRate: 9,
      repeat: -1,
    });
    this.anims.create({
      key: 'idle',
      frames: [{ key: 'investigator-walk', frame: 0 }],
      frameRate: 1,
    });
  }

  private createSideViewStation(scene: {
    episode: number;
    title: string;
    stations: PublicStation[];
  }): void {
    const { width, height } = this.scale;
    this.physics.world.setBounds(0, 0, width, height);

    const bgKey =
      scene.episode === 1 && this.textures.exists('sb-explore-case001')
        ? 'sb-explore-case001'
        : this.textures.exists('sb-explore-station')
          ? 'sb-explore-station'
          : 'sb-explore';
    const bg = this.add.image(width / 2, height / 2, bgKey);
    bg.setDisplaySize(width, height);
    // Soft vignette so HUD + hero read clearly over the painted scene
    this.add.rectangle(width / 2, height * 0.12, width, height * 0.28, 0x041018, 0.45);
    this.add.rectangle(width / 2, height * 0.92, width, height * 0.22, 0x041018, 0.35);

    // Invisible ground strip for the hero
    const ground = this.add.rectangle(width / 2, this.platformY + 28, width, 40, 0x000000, 0);
    this.physics.add.existing(ground, true);

    const count = Math.max(1, scene.stations.length);
    const margin = 110;
    const span = width - margin * 2;

    this.stations = scene.stations.map((station, index) => {
      const worldX = margin + (span * (index + 0.5)) / count;
      const worldY = this.platformY;
      const color =
        station.kind === 'experiment'
          ? 0xf0c75e
          : station.kind === 'npc'
            ? 0x7fd9ff
            : 0x3dd6c6;

      const glow = this.add
        .rectangle(worldX, worldY + 8, 56, 72, color, 0.14)
        .setStrokeStyle(2, color, 0.7)
        .setDepth(5);

      const propKey = this.propKeyFor(station);
      const marker = this.add
        .image(worldX, worldY + 4, propKey)
        .setDisplaySize(40, 40)
        .setDepth(6);

      const bang = this.add
        .text(worldX, worldY - 42, '!', {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '20px',
          fontStyle: 'bold',
          color: '#042028',
          backgroundColor: '#f0c75e',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(9);

      this.tweens.add({
        targets: bang,
        y: worldY - 50,
        duration: 700,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });

      const labelText = this.add
        .text(worldX, worldY - 62, station.label, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '11px',
          color: '#e8f7ff',
          backgroundColor: '#041018cc',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5, 1)
        .setDepth(8);

      return { ...station, worldX, worldY, marker, glow, bang, labelText };
    });

    this.player = this.physics.add.sprite(margin + 40, this.platformY, 'investigator-walk', 0);
    this.player.setCollideWorldBounds(true);
    this.player.setDepth(12);
    this.player.setScale(1.35);
    this.player.setBounce(0);
    this.player.body?.setSize(22, 48);
    this.player.body?.setOffset(13, 14);
    this.physics.add.collider(this.player, ground);

    this.footRing = this.add
      .ellipse(this.player.x, this.platformY + 30, 36, 10, 0x3dd6c6, 0.35)
      .setDepth(11);
  }

  private createTopDownMuseum(scene: {
    width: number;
    height: number;
    tileSize: number;
    spawn: { x: number; y: number };
    walls: Array<{ x: number; y: number; w: number; h: number }>;
    stations: PublicStation[];
  }): void {
    const tile = scene.tileSize;
    const worldW = scene.width * tile;
    const worldH = scene.height * tile;
    this.physics.world.setBounds(0, 0, worldW, worldH);

    const museumKey = this.textures.exists('sb-explore-case003')
      ? 'sb-explore-case003'
      : 'sb-explore-museum';
    const backdrop = this.add.image(0, 0, museumKey).setOrigin(0);
    backdrop.setDisplaySize(worldW, worldH).setAlpha(0.55);
    this.add.rectangle(worldW / 2, worldH / 2, worldW, worldH, 0x0b1c28, 0.3);

    for (let y = 0; y < scene.height; y += 1) {
      for (let x = 0; x < scene.width; x += 1) {
        const key = (x + y) % 2 === 0 ? 'floor-museum-a' : 'floor-museum-b';
        this.add
          .image(x * tile + tile / 2, y * tile + tile / 2, key)
          .setDisplaySize(tile, tile)
          .setAlpha(0.9);
      }
    }

    const walls = this.physics.add.staticGroup();
    for (const wall of scene.walls) {
      for (let ty = 0; ty < wall.h; ty += 1) {
        for (let tx = 0; tx < wall.w; tx += 1) {
          const img = this.add
            .image((wall.x + tx) * tile + tile / 2, (wall.y + ty) * tile + tile / 2, 'wall-museum')
            .setDisplaySize(tile, tile);
          this.physics.add.existing(img, true);
          walls.add(img);
        }
      }
    }

    this.stations = scene.stations.map((station) => {
      const worldX = station.x * tile + (station.w * tile) / 2;
      const worldY = station.y * tile + (station.h * tile) / 2;
      const color =
        station.kind === 'experiment'
          ? 0xf0c75e
          : station.kind === 'npc'
            ? 0x7fd9ff
            : 0x3dd6c6;
      const glow = this.add
        .rectangle(worldX, worldY, station.w * tile - 2, station.h * tile - 2, color, 0.14)
        .setStrokeStyle(1, color, 0.55);
      const marker = this.add.image(worldX, worldY, this.propKeyFor(station)).setDisplaySize(tile, tile);
      const bang = this.add
        .text(worldX, worldY - tile, '!', {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '16px',
          fontStyle: 'bold',
          color: '#042028',
          backgroundColor: '#f0c75e',
          padding: { x: 4, y: 1 },
        })
        .setOrigin(0.5);
      const labelText = this.add
        .text(worldX, station.y * tile - 6, station.label, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '11px',
          color: '#e8f7ff',
          backgroundColor: '#041018cc',
          padding: { x: 4, y: 2 },
        })
        .setOrigin(0.5, 1);
      return { ...station, worldX, worldY, marker, glow, bang, labelText };
    });

    this.player = this.physics.add.sprite(
      scene.spawn.x * tile + tile / 2,
      scene.spawn.y * tile + tile / 2,
      'investigator-walk',
      0
    );
    this.player.setCollideWorldBounds(true);
    this.player.setDepth(12);
    this.player.setScale(1.1);
    this.physics.add.collider(this.player, walls);

    const cam = this.cameras.main;
    cam.setBounds(0, 0, worldW, worldH);
    cam.roundPixels = true;
    cam.startFollow(this.player, true, 1, 1);
    cam.setDeadzone(this.scale.width * 0.35, this.scale.height * 0.35);
  }

  private propKeyFor(station: PublicStation): string {
    if (station.kind === 'npc') return 'prop-npc';
    if (station.kind === 'terminal') return 'prop-terminal';
    if (station.kind === 'experiment') {
      if (station.id.includes('lamp')) return 'prop-lamp';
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
      .setInteractive(new Phaser.Geom.Circle(0, 0, radius), Phaser.Geom.Circle.Contains);
    const knob = this.add.circle(baseX, baseY, 18, 0x3dd6c6, 0.9).setScrollFactor(0).setDepth(26);
    const reach = radius - 10;
    const setPad = (x: number, y: number) => {
      const dx = Phaser.Math.Clamp(x - baseX, -reach, reach);
      const dy = Phaser.Math.Clamp(y - baseY, -reach, reach);
      knob.setPosition(baseX + dx, baseY + dy);
      this.pad.x = dx / reach;
      this.pad.y = this.sideView ? 0 : dy / reach;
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
    const h = this.scale.height;

    this.add
      .rectangle(0, 0, w, 64, 0x041018, 0.88)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(20)
      .setStrokeStyle(1, 0x2a4a5c);

    if (this.textures.exists('investigator-bust')) {
      this.add
        .image(34, 32, 'investigator-bust')
        .setDisplaySize(44, 44)
        .setScrollFactor(0)
        .setDepth(22);
      this.add
        .rectangle(34, 32, 48, 48)
        .setStrokeStyle(2, 0x3dd6c6)
        .setScrollFactor(0)
        .setDepth(21);
    }

    this.add
      .text(64, 10, `2  INVESTIGATION — EXPLORE THE STATION`, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '12px',
        color: '#7fd9ff',
      })
      .setScrollFactor(0)
      .setDepth(21);

    this.objectiveText = this.add
      .text(64, 28, `CASE ${String(episode).padStart(3, '0')} · ${title}`, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setScrollFactor(0)
      .setDepth(21);

    this.add
      .text(64, 46, 'Investigate the platform and gather evidence.', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '11px',
        color: '#9ec9da',
      })
      .setScrollFactor(0)
      .setDepth(21);

    this.evidenceText = this.add
      .text(w - 18, 14, 'Evidence 0 / 5', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        color: '#3dd6c6',
      })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(21);

    this.evidencePips = [];
    for (let i = 0; i < 5; i += 1) {
      const pip = this.add
        .rectangle(w - 18 - i * 14, 40, 10, 10, 0x1a3340)
        .setStrokeStyle(1, 0x3dd6c6)
        .setScrollFactor(0)
        .setDepth(21)
        .setOrigin(1, 0);
      this.evidencePips.unshift(pip);
    }

    this.prompt = this.add
      .text(w / 2, h - 86, '', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        color: '#042028',
        backgroundColor: '#f0c75e',
        padding: { x: 12, y: 7 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(21)
      .setVisible(false);

    const dockY = h - 34;
    const labels = ['Scan', 'Interact', 'Evidence', 'Deduce', 'Archive'] as const;
    const icons = ['◎', '✋', '☰', '⬢', '⌖'];
    labels.forEach((label, index) => {
      const x = w / 2 - 168 + index * 84;
      const btn = this.add
        .rectangle(x, dockY, 64, 44, 0x163344, 0.95)
        .setStrokeStyle(2, index === 0 ? 0x3dd6c6 : 0x2a4a5c)
        .setScrollFactor(0)
        .setDepth(21)
        .setInteractive({ useHandCursor: true });
      this.add
        .text(x, dockY - 6, icons[index] ?? '•', {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '16px',
          color: '#e8f7ff',
        })
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setDepth(22);
      this.add
        .text(x, dockY + 14, label, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '10px',
          color: '#9ec9da',
        })
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setDepth(22);

      btn.on('pointerdown', () => {
        if (label === 'Interact') void this.tryInteract();
        if (label === 'Deduce') {
          const open = () => getPhaserBridge().openDeduce();
          if (tutorialDone() || beatSeen('deduce')) open();
          else showTutorialTip(this, 'deduce', { onContinue: open });
        }
        if (label === 'Archive') getPhaserBridge().openArchive();
        if (label === 'Evidence') {
          const sim = getPhaserBridge().getSimulation();
          getPhaserBridge().showToast(
            `Verified: ${(sim?.verifiedObservations ?? []).join(', ') || 'none yet'}`
          );
        }
        if (label === 'Scan') {
          getPhaserBridge().showToast(this.nearest?.hint ?? 'Move closer to a station.');
        }
      });
    });
  }

  private refreshHud(): void {
    const bridge = getPhaserBridge();
    const sim = bridge.getSimulation();
    const count = sim?.verifiedObservations.length ?? 0;
    this.evidenceText.setText(`Evidence ${count} / 5`);
    this.evidencePips.forEach((pip, index) => {
      pip.setFillStyle(index < count ? 0x3dd6c6 : 0x1a3340);
    });
    if (count > this.lastEvidenceCount && this.lastEvidenceCount >= 0) {
      this.tweens.add({ targets: this.evidenceText, scale: 1.12, duration: 120, yoyo: true });
      bridge.showToast(`Evidence secured (${count}/5)`);
    }
    this.lastEvidenceCount = count;
    if (sim?.objective) this.objectiveText.setText(sim.objective);
  }

  override update(): void {
    if (!this.player?.body) return;
    const speed = this.sideView ? 170 : 150;
    let vx = this.pad.x;
    let vy = this.sideView ? 0 : this.pad.y;
    if (this.cursors.left?.isDown || this.wasd.A.isDown) vx -= 1;
    if (this.cursors.right?.isDown || this.wasd.D.isDown) vx += 1;
    if (!this.sideView) {
      if (this.cursors.up?.isDown || this.wasd.W.isDown) vy -= 1;
      if (this.cursors.down?.isDown || this.wasd.S.isDown) vy += 1;
    }
    const len = Math.hypot(vx, vy);
    if (len > 0.08) {
      this.player.setVelocity((vx / len) * speed, (vy / len) * speed);
      this.player.anims.play('walk', true);
      this.player.setFlipX(vx < 0);
    } else {
      this.player.setVelocity(0, 0);
      this.player.anims.play('idle', true);
    }

    if (this.sideView) {
      this.player.y = this.platformY;
      this.footRing?.setPosition(this.player.x, this.platformY + 30);
    }

    this.nearest = null;
    let best = Infinity;
    const reach = this.sideView ? 70 : 45;
    for (const station of this.stations) {
      const dist = Math.hypot(this.player.x - station.worldX, this.player.y - station.worldY);
      const near = dist < reach;
      station.glow.setAlpha(near ? 0.32 : 0.12);
      station.marker.setScale(near ? 1.12 : 1);
      station.bang.setAlpha(near ? 1 : 0.85);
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
    this.tweens.add({
      targets: this.nearest.marker,
      scale: 1.3,
      duration: 100,
      yoyo: true,
    });
    await bridge.postAction({ type: 'INSPECT_STATION', stationId: this.nearest.id });
    if (this.nearest.kind === 'experiment') {
      this.scene.start('Experiment');
      return;
    }
    this.refreshHud();
  }
}
