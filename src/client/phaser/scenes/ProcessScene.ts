import Phaser from 'phaser';
import { getPostDeductionOutcome } from '../outcome';
import { coverBackground, primaryButton, stepLabel } from '../ui';

export class ProcessScene extends Phaser.Scene {
  constructor() {
    super('Process');
  }

  create(): void {
    const { width, height } = this.scale;
    const outcome = getPostDeductionOutcome();
    coverBackground(this, 'sb-process', 0.62);
    stepLabel(this, '6  PROCESSING DEDUCTION');

    this.add
      .text(24, 48, 'ANALYZING EVIDENCE…', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0, 0);

    const barBg = this.add.rectangle(24, 100, width - 48, 16, 0x1a3340).setOrigin(0, 0.5);
    const bar = this.add.rectangle(24, 100, 8, 16, 0x3dd6c6).setOrigin(0, 0.5);

    const checks = [
      `Hypothesis: ${outcome?.hypothesisLabel ?? 'Selected explanation'}`,
      'Evidence A linked',
      'Evidence B linked',
      'Consistency check',
    ];

    const lines = checks.map((label, index) =>
      this.add
        .text(36, 140 + index * 28, `○  ${label}`, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '15px',
          color: '#9ec9da',
        })
        .setOrigin(0, 0)
    );

    let step = 0;
    this.time.addEvent({
      delay: 420,
      repeat: checks.length,
      callback: () => {
        const fill = Math.min(1, (step + 1) / checks.length);
        bar.width = (barBg.width as number) * fill;
        if (step < lines.length) {
          lines[step]!.setText(`✔  ${checks[step]}`);
          lines[step]!.setColor('#3dd6c6');
        }
        step += 1;
        if (step > checks.length) {
          primaryButton(this, width / 2, height - 40, 'View reconstruction ▶', () => {
            this.scene.start('Reconstruct');
          }, 260);
        }
      },
    });
  }
}
