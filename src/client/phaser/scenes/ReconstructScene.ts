import Phaser from 'phaser';
import { getPostDeductionOutcome } from '../outcome';
import { coverBackground, primaryButton, stepLabel } from '../ui';

export class ReconstructScene extends Phaser.Scene {
  constructor() {
    super('Reconstruct');
  }

  create(): void {
    const { width, height } = this.scale;
    const outcome = getPostDeductionOutcome();
    coverBackground(this, 'sb-reconstruct', 0.7);
    stepLabel(this, '7  REALITY RECONSTRUCTION — WHAT REALLY HAPPENED');

    this.add
      .text(24, 44, 'Timeline', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0, 0);

    const steps =
      outcome?.reconstruction && outcome.reconstruction.length > 0
        ? outcome.reconstruction
        : [
            '19:05 — Train departs (civic time)',
            '+24 min journey',
            '19:29 — Actual arrival (civic time)',
            'Platform shows 18:41 — destination offset −48 min',
          ];

    steps.forEach((line, index) => {
      const y = 90 + index * 58;
      const row = this.add
        .rectangle(24, y, width - 48, 48, 0x123040, 0.92)
        .setOrigin(0, 0)
        .setStrokeStyle(1, 0x2a4a5c)
        .setAlpha(0);
      const label = this.add
        .text(40, y + 24, `${index + 1}.  ${line}`, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '14px',
          color: '#d7eef8',
          wordWrap: { width: width - 90 },
        })
        .setOrigin(0, 0.5)
        .setAlpha(0);
      this.tweens.add({
        targets: [row, label],
        alpha: 1,
        duration: 280,
        delay: 180 + index * 220,
        ease: 'Sine.easeOut',
      });
    });

    this.time.delayedCall(220 + steps.length * 220, () => {
      primaryButton(this, width / 2, height - 40, 'See case result ▶', () => {
        this.scene.start('CaseResult');
      }, 240);
    });
  }
}
