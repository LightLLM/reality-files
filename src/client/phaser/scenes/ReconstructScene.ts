import Phaser from 'phaser';
import { getPostDeductionOutcome } from '../outcome';

export class ReconstructScene extends Phaser.Scene {
  private advanced = false;

  constructor() {
    super('Reconstruct');
  }

  create(): void {
    const { width, height } = this.scale;
    const outcome = getPostDeductionOutcome();
    const episode = outcome?.caseData?.episode ?? 2;

    this.add.rectangle(width / 2, height / 2, width, height, 0x041018);

    this.add
      .rectangle(width / 2, height / 2, width - 10, height - 10)
      .setStrokeStyle(3, 0x3dd6c6, 0.9);
    this.add
      .rectangle(width / 2, height / 2, width - 22, height - 22)
      .setStrokeStyle(1, 0x7fd9ff, 0.35);

    this.add.circle(40, 32, 15, 0x0b1c28).setStrokeStyle(2, 0x3dd6c6);
    this.add
      .text(40, 32, '7', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0.5);
    this.add
      .text(62, 32, 'REALITY RECONSTRUCTION — WHAT REALLY HAPPENED', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0, 0.5);

    const defaults = this.defaultCaptions(episode);
    const serverSteps = outcome?.reconstruction?.filter(Boolean) ?? [];
    const captions =
      serverSteps.length >= 4
        ? serverSteps.slice(0, 4)
        : defaults.map((caption, i) => serverSteps[i] ?? caption);

    const artTop = 58;
    const artH = height * 0.58;
    const artY = artTop + artH / 2;

    const bgKey = this.textures.exists('sb-reconstruct-bg') ? 'sb-reconstruct-bg' : 'sb-reconstruct';
    if (this.textures.exists(bgKey) && episode === 2) {
      const bg = this.add.image(width / 2, artY, bgKey);
      const scale = Math.min((width - 36) / bg.width, artH / bg.height);
      bg.setScale(scale);
    } else {
      this.drawFallbackPanels(width, artY, artH, episode);
    }

    // Step highlight frames over the four comic panels
    const panelW = (width - 48) / 4 - 8;
    const highlights: Phaser.GameObjects.Rectangle[] = [];
    for (let i = 0; i < 4; i++) {
      const x = 28 + panelW / 2 + i * (panelW + 10);
      const glow = this.add
        .rectangle(x, artY, panelW, artH - 12, 0x3dd6c6, 0)
        .setStrokeStyle(2, 0x3dd6c6, 0);
      highlights.push(glow);

      if (i < 3) {
        this.add
          .text(x + panelW / 2 + 5, artY, '≫', {
            fontFamily: 'Segoe UI, sans-serif',
            fontSize: '18px',
            color: '#3dd6c6',
          })
          .setOrigin(0.5)
          .setAlpha(0.35);
      }
    }

    const footerY = artTop + artH + 8;
    this.add
      .rectangle(width / 2, footerY + 48, width - 36, 96, 0x0b1c28, 0.94)
      .setStrokeStyle(2, 0x2a4a5c);

    const stepBadge = this.add.circle(48, footerY + 28, 14, 0x0b1c28).setStrokeStyle(2, 0x3dd6c6);
    const stepNum = this.add
      .text(48, footerY + 28, '1', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0.5);

    const captionText = this.add
      .text(72, footerY + 28, captions[0] ?? '', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        color: '#e8f7ff',
        wordWrap: { width: width - 120 },
      })
      .setOrigin(0, 0.5)
      .setAlpha(0);

    const status = this.add
      .text(width / 2, footerY + 62, 'Replaying the true sequence…', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '12px',
        color: '#9ec9da',
      })
      .setOrigin(0.5);

    const continueBtn = this.add.rectangle(width / 2, height - 26, 240, 32, 0x1ec8b8, 0);
    const continueLabel = this.add
      .text(width / 2, height - 26, '', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#042028',
      })
      .setOrigin(0.5);

    captions.forEach((caption, index) => {
      this.time.delayedCall(350 + index * 850, () => {
        highlights.forEach((h, hi) => {
          h.setFillStyle(0x3dd6c6, hi === index ? 0.12 : 0);
          h.setStrokeStyle(hi === index ? 3 : 1, 0x3dd6c6, hi === index ? 1 : 0.15);
        });
        stepNum.setText(String(index + 1));
        stepBadge.setStrokeStyle(2, index === captions.length - 1 ? 0xf0c75e : 0x3dd6c6);
        captionText.setText(caption);
        captionText.setAlpha(0);
        this.tweens.add({ targets: captionText, alpha: 1, duration: 280 });
        status.setText(`Step ${index + 1} of ${captions.length}`);

        if (index === captions.length - 1) {
          status.setColor('#3dd6c6');
          status.setText('Timeline restored — paradox explained.');
          continueBtn.setFillStyle(0x1ec8b8, 1).setStrokeStyle(2, 0xa8fff4);
          continueLabel.setText('See case result ▶');
          continueBtn.setInteractive({ useHandCursor: true });
          continueBtn.on('pointerover', () => continueBtn.setFillStyle(0x3ad8c8));
          continueBtn.on('pointerout', () => continueBtn.setFillStyle(0x1ec8b8));
          continueBtn.on('pointerdown', () => this.goResult());
          this.time.delayedCall(2000, () => this.goResult());
        }
      });
    });
  }

  private goResult(): void {
    if (this.advanced || !this.scene.isActive('Reconstruct')) return;
    this.advanced = true;
    this.scene.start('CaseResult');
  }

  private defaultCaptions(episode: number): string[] {
    if (episode === 1) {
      return [
        'First shadow anomaly reported at 06:40.',
        'Residue detected at Platform B.',
        'Station light emitters show a modified frequency.',
        'Modified emitters project anti-shadow light across the city.',
      ];
    }
    if (episode === 3) {
      return [
        'Press schedule shows the page was manufactured today.',
        'Masthead date claims tomorrow.',
        'File tagged DRAFT-FICTION — exhibit prop.',
        'Never released on the live news wire.',
      ];
    }
    if (episode === 4) {
      return [
        'Prediction plan is created before the event.',
        'Prediction output is wired to the actuator.',
        'Linked run forces the violet outcome.',
        'Isolated run proves feedback loop, not prophecy.',
      ];
    }
    return [
      'Train departs at 19:05 (Civic time).',
      'Journey takes 24 minutes.',
      'Actual arrival at 19:29 (Civic time).',
      'Platform clocks use a −48 minute destination offset.',
    ];
  }

  private drawFallbackPanels(width: number, artY: number, artH: number, episode: number): void {
    const labels =
      episode === 3
        ? ['PRESS TODAY', 'DATE +1', 'DRAFT-FICTION', 'NOT ON WIRE']
        : episode === 4
          ? ['PLAN', 'LINKED', 'FORCED', 'LOOP']
          : ['DEPARTURE 19:05', '+24 min', 'ACTUAL 19:29', '18:41  OFFSET −48'];
    const colors = ['#f0c75e', '#7fd9ff', '#f0c75e', '#fb7185'];
    const panelW = (width - 48) / 4 - 8;
    labels.forEach((label, index) => {
      const x = 28 + panelW / 2 + index * (panelW + 10);
      this.add.rectangle(x, artY, panelW, artH - 12, 0x0b1c28, 0.95).setStrokeStyle(2, 0x2a4a5c);
      this.add
        .text(x, artY, label, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '14px',
          fontStyle: 'bold',
          color: colors[index] ?? '#e8f7ff',
          align: 'center',
          wordWrap: { width: panelW - 12 },
        })
        .setOrigin(0.5);
    });
  }
}
