import Phaser from 'phaser';
import { getPostDeductionOutcome } from '../outcome';

type CheckLine = {
  mark: Phaser.GameObjects.Text;
  label: Phaser.GameObjects.Text;
};

export class ProcessScene extends Phaser.Scene {
  private progressed = false;

  constructor() {
    super('Process');
  }

  create(): void {
    const { width, height } = this.scale;
    const outcome = getPostDeductionOutcome();

    // Exact screen-6 artwork as the visual plane
    const bgKey = this.textures.exists('sb-process-bg') ? 'sb-process-bg' : 'sb-process';
    if (this.textures.exists(bgKey)) {
      const bg = this.add.image(width / 2, height / 2, bgKey);
      bg.setDisplaySize(width, height);
    } else {
      this.add.rectangle(width / 2, height / 2, width, height, 0x041018);
    }

    // Soft left vignette so dynamic HUD stays readable on the right
    this.add.rectangle(width * 0.72, height * 0.55, width * 0.5, height * 0.78, 0x041828, 0.72);

    this.add
      .rectangle(width / 2, height / 2, width - 10, height - 10)
      .setStrokeStyle(3, 0x3dd6c6, 0.85);
    this.add
      .rectangle(width / 2, height / 2, width - 22, height - 22)
      .setStrokeStyle(1, 0x7fd9ff, 0.3);

    this.add.circle(40, 34, 15, 0x0b1c28).setStrokeStyle(2, 0x3dd6c6);
    this.add
      .text(40, 34, '6', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0.5);
    this.add
      .text(62, 34, 'PROCESSING DEDUCTION', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0, 0.5);

    const panelX = width * 0.7;
    const panelTop = height * 0.2;

    this.drawTrainIcon(panelX - 42, panelTop + 18);
    this.drawClockIcon(panelX + 42, panelTop + 18);

    const status = this.add
      .text(panelX, panelTop + 58, 'ANALYZING EVIDENCE…', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: status,
      alpha: 0.4,
      duration: 420,
      yoyo: true,
      repeat: -1,
    });

    const barW = width * 0.38;
    const barX = panelX - barW / 2;
    const barY = panelTop + 92;
    this.add.rectangle(panelX, barY, barW, 18, 0x0b1c28, 0.95).setStrokeStyle(1, 0x2a4a5c);
    const segments = 12;
    const segGap = 3;
    const segW = (barW - segGap * (segments - 1)) / segments;
    const segRects: Phaser.GameObjects.Rectangle[] = [];
    for (let i = 0; i < segments; i++) {
      const sx = barX + segW / 2 + i * (segW + segGap);
      segRects.push(this.add.rectangle(sx, barY, segW, 12, 0x163344, 0.95));
    }

    const hypoText = this.shorten(
      outcome?.hypothesisText ??
        (outcome?.hypothesisLabel ? `Hypothesis ${outcome.hypothesisLabel}` : 'Station clock offset'),
      36
    );
    const evidenceA = this.shorten(outcome?.evidenceATitle ?? 'Arrival Stamp (18:41)', 30);
    const evidenceB = this.shorten(outcome?.evidenceBTitle ?? 'Zone Boundary Memo', 30);

    const checks = [
      `Hypothesis: ${hypoText}`,
      `Evidence A: ${evidenceA}`,
      `Evidence B: ${evidenceB}`,
      'Consistency Check',
    ];

    const lines: CheckLine[] = checks.map((text, index) => {
      const y = barY + 40 + index * 34;
      const mark = this.add
        .text(panelX - barW / 2 + 8, y, '○', {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '17px',
          color: '#5b7a8c',
        })
        .setOrigin(0.5);
      const label = this.add
        .text(panelX - barW / 2 + 26, y, text, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '13px',
          color: '#9ec9da',
          wordWrap: { width: barW - 20 },
        })
        .setOrigin(0, 0.5);
      return { mark, label };
    });

    const continueBtn = this.add.rectangle(panelX, height - 34, 250, 36, 0x1ec8b8, 0);
    const continueLabel = this.add
      .text(panelX, height - 34, '', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#042028',
      })
      .setOrigin(0.5);

    let step = 0;
    this.time.addEvent({
      delay: 460,
      repeat: checks.length + 1,
      callback: () => {
        const fillCount = Math.min(segments, Math.ceil(((step + 1) / (checks.length + 1)) * segments));
        for (let i = 0; i < fillCount; i++) {
          segRects[i]?.setFillStyle(0x3dd6c6, 1);
        }

        if (step < lines.length) {
          const line = lines[step]!;
          line.mark.setText('✔');
          line.mark.setColor('#4ade80');
          line.label.setColor('#e8f7ff');
          this.tweens.add({
            targets: [line.mark, line.label],
            scaleX: 1.08,
            scaleY: 1.08,
            duration: 150,
            yoyo: true,
          });
        }

        step += 1;
        if (step > checks.length && !this.progressed) {
          this.progressed = true;
          this.tweens.killTweensOf(status);
          status.setAlpha(1);
          status.setColor('#3dd6c6');
          status.setText(outcome?.correct === false ? 'DEDUCTION RECORDED' : 'EVIDENCE ALIGNED');

          continueBtn.setFillStyle(0x1ec8b8, 1).setStrokeStyle(2, 0xa8fff4);
          continueLabel.setText('View reconstruction ▶');
          continueBtn.setInteractive({ useHandCursor: true });
          continueBtn.on('pointerover', () => continueBtn.setFillStyle(0x3ad8c8));
          continueBtn.on('pointerout', () => continueBtn.setFillStyle(0x1ec8b8));
          continueBtn.on('pointerdown', () => this.goReconstruct());

          this.time.delayedCall(1500, () => this.goReconstruct());
        }
      },
    });
  }

  private goReconstruct(): void {
    if (!this.scene.isActive('Process')) return;
    this.scene.start('Reconstruct');
  }

  private shorten(value: string, max: number): string {
    if (value.length <= max) return value;
    return `${value.slice(0, max - 1)}…`;
  }

  private drawTrainIcon(x: number, y: number): void {
    const g = this.add.graphics();
    g.lineStyle(2, 0x7fd9ff, 1);
    g.strokeRoundedRect(x - 34, y - 12, 68, 26, 5);
    g.lineBetween(x - 26, y, x + 26, y);
    g.strokeCircle(x - 14, y + 9, 4);
    g.strokeCircle(x + 14, y + 9, 4);
    g.lineBetween(x - 18, y - 12, x - 6, y - 20);
    g.lineBetween(x - 6, y - 20, x + 18, y - 12);
  }

  private drawClockIcon(x: number, y: number): void {
    const g = this.add.graphics();
    g.lineStyle(2, 0xf0c75e, 1);
    g.strokeCircle(x, y, 20);
    g.lineBetween(x, y, x, y - 11);
    g.lineBetween(x, y, x + 9, y + 4);
    g.fillStyle(0xf0c75e, 1);
    g.fillCircle(x, y, 2);
  }
}
