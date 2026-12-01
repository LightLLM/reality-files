import Phaser from 'phaser';
import { getPhaserBridge } from '../bridge';
import { getPostDeductionOutcome } from '../outcome';
import { coverBackground, ghostButton, primaryButton, stepLabel } from '../ui';

export class CaseResultScene extends Phaser.Scene {
  constructor() {
    super('CaseResult');
  }

  create(): void {
    const { width, height } = this.scale;
    const outcome = getPostDeductionOutcome();
    const bridge = getPhaserBridge();
    coverBackground(this, 'sb-result', 0.68);
    stepLabel(this, '8  CASE RESULT — REALITY RESTORED');

    const solved = outcome?.session.status === 'solved' || outcome?.correct;
    this.add
      .text(24, 48, solved ? 'CASE COMPLETE' : 'CASE CLOSED', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: solved ? '#3dd6c6' : '#f0c75e',
      })
      .setOrigin(0, 0);

    const score = outcome?.score ?? outcome?.session.score ?? 0;
    this.add
      .text(24, 92, `SCORE  ${score.toLocaleString()} / 1,000`, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '22px',
        color: '#e8f7ff',
      })
      .setOrigin(0, 0);

    const breakdown = outcome?.breakdown;
    const rows = breakdown
      ? [
          `Deduction: +${breakdown.deduction}`,
          `Evidence connection: +${breakdown.evidence}`,
          `Attempt efficiency: +${breakdown.attemptBonus}`,
        ]
      : [outcome?.explanation ?? 'Investigation recorded.'];

    rows.forEach((line, index) => {
      this.add
        .text(36, 140 + index * 26, line, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '15px',
          color: '#9ec9da',
        })
        .setOrigin(0, 0);
    });

    const streak = outcome?.profile.currentStreak ?? 0;
    const lifetime = outcome?.profile.lifetimeScore ?? score;
    this.add
      .text(24, 250, `Streak: ${streak} day${streak === 1 ? '' : 's'}  ·  Lifetime ${lifetime.toLocaleString()} pts`, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        color: '#f0c75e',
      })
      .setOrigin(0, 0);

    if (outcome?.achievementsUnlocked?.length) {
      this.add
        .text(24, 278, `Achievement: ${outcome.achievementsUnlocked.join(', ')}`, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '13px',
          color: '#3dd6c6',
        })
        .setOrigin(0, 0);
    }

    ghostButton(this, width * 0.3, height - 40, 'Share result', () => {
      if (outcome?.shareText) {
        void navigator.clipboard.writeText(outcome.shareText).then(
          () => bridge.showToast('Spoiler-free result copied.'),
          () => bridge.showToast('Copy failed — use the Result tab.')
        );
      } else {
        bridge.showToast('No share text yet.');
      }
    }, 170);

    primaryButton(this, width * 0.7, height - 40, 'CONTINUE ▶', () => {
      this.scene.start('Community');
    }, 180);
  }
}
