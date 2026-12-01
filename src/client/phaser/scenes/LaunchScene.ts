import Phaser from 'phaser';
import { getPhaserBridge } from '../bridge';
import { showTutorialTip } from '../tutorial';

export class LaunchScene extends Phaser.Scene {
  constructor() {
    super('Launch');
  }

  create(): void {
    const { width, height } = this.scale;
    const bridge = getPhaserBridge();
    const scene = bridge.getScene();
    const community = bridge.getCommunity();
    const episode = scene?.episode ?? bridge.getCase()?.episode ?? 1;
    const title = scene?.title ?? bridge.getCase()?.title ?? 'The City Without Shadows';
    const briefing =
      scene?.briefing ??
      bridge.getCase()?.intro ??
      'At dawn, the city loses its shadows. Investigate the station and find the source.';
    const venue =
      episode === 3 || scene?.caseId.includes('museum')
        ? 'MUSEUM OF TOMORROW'
        : episode === 1
          ? 'CHRONORAIL PLATFORM B'
          : 'CHRONORAIL';

    const bg = this.add.image(width / 2, height / 2, 'sb-launch');
    const scale = Math.max(width / bg.width, height / bg.height);
    bg.setScale(scale);

    this.add.rectangle(width / 2, height / 2, width, height, 0x041018, 0.55);

    if (this.textures.exists('investigator-bust')) {
      this.add
        .image(110, height * 0.55, 'investigator-bust')
        .setDisplaySize(160, 160)
        .setOrigin(0.5);
    }

    this.add
      .text(24, 18, `1  MISSION LAUNCH — CASE ${String(episode).padStart(3, '0')}`, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        color: '#7fd9ff',
      })
      .setOrigin(0, 0);

    this.add
      .text(24, 48, 'PARADOX', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '42px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0, 0);

    this.add
      .text(24, 94, 'REALITY FILES', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '16px',
        color: '#7fd9ff',
      })
      .setOrigin(0, 0);

    this.add
      .text(24, 140, `CASE ${String(episode).padStart(3, '0')} / ${venue} · DAY ${episode}/7`, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '18px',
        color: '#f0c75e',
      })
      .setOrigin(0, 0);

    this.add
      .text(24, 168, title, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#ffffff',
        wordWrap: { width: width * 0.55 },
      })
      .setOrigin(0, 0);

    this.add
      .text(24, 250, briefing, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '16px',
        color: '#c7dceb',
        wordWrap: { width: width * 0.55 },
      })
      .setOrigin(0, 0);

    const signal = community?.investigators ?? 0;
    const threshold = community?.threshold ?? 3;
    const pct = community?.signalRatio ?? Math.max(0, Math.min(1, signal / Math.max(1, threshold)));

    this.add
      .text(24, height - 120, 'REALITY SIGNAL', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '12px',
        color: '#8fd6c4',
      })
      .setOrigin(0, 0);

    this.add.rectangle(24, height - 96, 220, 12, 0x1a3340).setOrigin(0, 0.5);
    this.add.rectangle(24, height - 96, 220 * pct, 12, 0x3dd6c6).setOrigin(0, 0.5);
    this.add
      .text(260, height - 96, `${signal} / ${threshold} investigators`, {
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
      .rectangle(width / 2, height - 44, 280, 48, 0x1ec8b8, 1)
      .setStrokeStyle(2, 0xa8fff4)
      .setInteractive({ useHandCursor: true });

    const buttonLabel = this.add
      .text(width / 2, height - 44, '▶  BEGIN INVESTIGATION', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#042028',
      })
      .setOrigin(0.5);

    button.on('pointerover', () => button.setFillStyle(0x3ad8c8));
    button.on('pointerout', () => button.setFillStyle(0x1ec8b8));
    button.on('pointerdown', startInvestigation);

    // Keep begin button visible under the coach; pulse it for returning players.
    this.tweens.add({
      targets: [button, buttonLabel],
      scaleX: 1.03,
      scaleY: 1.03,
      duration: 600,
      yoyo: true,
      repeat: 2,
    });

    // First-time coach; Continue starts Explore (next screen).
    showTutorialTip(this, 'launch', {
      onContinue: startInvestigation,
    });
  }
}
