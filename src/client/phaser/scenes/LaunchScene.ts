import Phaser from 'phaser';
import { getPhaserBridge } from '../bridge';
import { showTutorialTip } from '../tutorial';

const VENUES: Record<number, string> = {
  1: 'CHRONORAIL PLATFORM B',
  2: 'CHRONORAIL PLATFORM A',
  3: 'MUSEUM OF TOMORROW',
  4: 'MERIDIAN ARCHIVE',
  5: 'ORBITAL RELAY DECK',
  6: 'DUNE SURVEY GRID',
  7: 'SYNC LAB NODE-7',
};

function launchBackgroundKey(episode: number, textures: Phaser.Textures.TextureManager): string {
  // Never use storyboard/01-launch.jpg as full-bleed — it is a Case 002 UI mockup
  // with baked titles that double-print over live case copy.
  if (episode === 1 && textures.exists('sb-explore-case001')) return 'sb-explore-case001';
  if (episode === 2 && textures.exists('sb-explore-station')) return 'sb-explore-station';
  if (episode === 3 && textures.exists('sb-explore-case003')) return 'sb-explore-case003';
  if (episode >= 4 && textures.exists('sb-experiment-lab')) return 'sb-experiment-lab';
  if (textures.exists('sb-experiment-lab')) return 'sb-experiment-lab';
  if (textures.exists('sb-explore-station')) return 'sb-explore-station';
  return 'sb-explore';
}

export class LaunchScene extends Phaser.Scene {
  constructor() {
    super('Launch');
  }

  create(): void {
    // Never stack over a leftover Explore/Experiment canvas.
    for (const scene of this.scene.manager.getScenes(true)) {
      if (scene !== this) this.scene.stop(scene.scene.key);
    }

    const { width, height } = this.scale;
    const bridge = getPhaserBridge();
    const scene = bridge.getScene();
    const community = bridge.getCommunity();
    const episode = scene?.episode ?? bridge.getCase()?.episode ?? 1;
    const title = scene?.title ?? bridge.getCase()?.title ?? 'Daily Reality File';
    const briefing =
      scene?.briefing ??
      bridge.getCase()?.intro ??
      'Open the file. Inspect the scene. Restore reality.';
    const venue = VENUES[episode] ?? 'MERIDIAN SIGNAL';

    // Scenic art only — never the Case 002 UI mockup as a full-bleed layer.
    const bgKey = launchBackgroundKey(episode, this.textures);
    const bg = this.add.image(width * 0.62, height / 2, bgKey);
    const cover = Math.max((width * 0.7) / bg.width, height / bg.height);
    bg.setScale(cover);
    bg.setAlpha(0.92);

    // Solid left reading panel so no baked storyboard type can bleed through.
    this.add.rectangle(0, 0, width, height, 0x041018, 0.55).setOrigin(0, 0);
    this.add
      .rectangle(0, 0, Math.min(width * 0.58, 520), height, 0x041018, 0.88)
      .setOrigin(0, 0);
    this.add
      .rectangle(Math.min(width * 0.58, 520), 0, 2, height, 0x3dd6c6, 0.35)
      .setOrigin(0, 0);

    if (this.textures.exists('investigator-bust')) {
      this.add
        .image(width - 96, height - 92, 'investigator-bust')
        .setDisplaySize(132, 132)
        .setOrigin(0.5)
        .setAlpha(0.95);
    }

    const crisp = Math.max(2, Math.round(window.devicePixelRatio || 2));
    const uiText = (
      x: number,
      y: number,
      value: string,
      size: string,
      color: string,
      extra?: Phaser.Types.GameObjects.Text.TextStyle
    ) =>
      this.add
        .text(x, y, value, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: size,
          color,
          resolution: crisp,
          ...extra,
        })
        .setOrigin(0, 0);

    uiText(28, 22, `MISSION LAUNCH — CASE ${String(episode).padStart(3, '0')}`, '13px', '#7fd9ff');
    uiText(28, 48, 'PARADOX', '36px', '#e8f7ff', { fontStyle: 'bold' });
    uiText(28, 88, 'REALITY FILES', '14px', '#7fd9ff');
    uiText(
      28,
      128,
      `CASE ${String(episode).padStart(3, '0')} / ${venue} · DAY ${episode}/7`,
      '15px',
      '#f0c75e',
      { wordWrap: { width: Math.min(width * 0.5, 440) } }
    );
    uiText(28, 160, title, '26px', '#ffffff', {
      fontStyle: 'bold',
      wordWrap: { width: Math.min(width * 0.5, 440) },
    });
    uiText(28, 250, briefing, '15px', '#c7dceb', {
      wordWrap: { width: Math.min(width * 0.5, 440) },
      lineSpacing: 4,
    });

    const signal = community?.investigators ?? 0;
    const threshold = community?.threshold ?? 3;
    const pct = community?.signalRatio ?? Math.max(0, Math.min(1, signal / Math.max(1, threshold)));

    this.add
      .text(28, height - 118, 'REALITY SIGNAL', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '11px',
        color: '#8fd6c4',
      })
      .setOrigin(0, 0);

    this.add.rectangle(28, height - 94, 220, 10, 0x1a3340).setOrigin(0, 0.5);
    this.add.rectangle(28, height - 94, 220 * pct, 10, 0x3dd6c6).setOrigin(0, 0.5);
    this.add
      .text(258, height - 94, `${signal} / ${threshold} investigators`, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '12px',
        color: '#b7d4e0',
      })
      .setOrigin(0, 0.5);

    const startInvestigation = () => {
      void bridge.postAction({ type: 'DISMISS_BRIEFING' });
      this.scene.start('Explore');
    };

    const button = this.add
      .rectangle(width / 2, height - 40, 300, 46, 0x1ec8b8, 1)
      .setStrokeStyle(2, 0xa8fff4)
      .setInteractive({ useHandCursor: true });

    const buttonLabel = this.add
      .text(width / 2, height - 40, '▶  BEGIN INVESTIGATION', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#042028',
      })
      .setOrigin(0.5);

    button.on('pointerover', () => button.setFillStyle(0x3ad8c8));
    button.on('pointerout', () => button.setFillStyle(0x1ec8b8));
    button.on('pointerdown', startInvestigation);

    this.tweens.add({
      targets: [button, buttonLabel],
      scaleX: 1.03,
      scaleY: 1.03,
      duration: 600,
      yoyo: true,
      repeat: 2,
    });

    // Returning investigators (streak/profile) skip the launch coach so the
    // board stays clean — daily returners should jump straight into play.
    const returning = (bridge.getProfile()?.currentStreak ?? 0) > 0;
    if (returning) {
      try {
        window.localStorage.setItem('reality-files-phaser-coach-v2:launch', '1');
      } catch {
        // ignore
      }
    } else {
      showTutorialTip(this, 'launch', {
        onContinue: startInvestigation,
        onDismiss: () => {
          button.setVisible(true);
          buttonLabel.setVisible(true);
        },
      });
    }
  }
}
