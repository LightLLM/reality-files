import Phaser from 'phaser';
import { getPhaserBridge } from '../bridge';
import { formatCountdown, getPostDeductionOutcome } from '../outcome';
import { coverBackground, ghostButton, primaryButton, stepLabel } from '../ui';

export class NextMissionScene extends Phaser.Scene {
  private timerText!: Phaser.GameObjects.Text;
  private remaining = 0;

  constructor() {
    super('NextMission');
  }

  create(): void {
    const { width, height } = this.scale;
    const outcome = getPostDeductionOutcome();
    const bridge = getPhaserBridge();
    coverBackground(this, 'sb-next', 0.55);
    stepLabel(this, '10  NEXT MISSION — TOMORROW');

    const episode = (outcome?.caseData?.episode ?? bridge.getCase()?.episode ?? 2) + 1;
    this.add
      .text(24, 56, `CASE ${String(Math.min(episode, 7)).padStart(3, '0')}`, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '18px',
        color: '#f0c75e',
      })
      .setOrigin(0, 0);

    this.add
      .text(24, 88, episode <= 7 ? 'The Museum of Tomorrow' : 'Season archive', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#e8f7ff',
        wordWrap: { width: width - 48 },
      })
      .setOrigin(0, 0);

    this.add
      .text(
        24,
        160,
        episode <= 7
          ? 'A museum that displays events that have not yet happened. How is it possible?'
          : 'All seven daily files are released. Review the Reality Archive.',
        {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '16px',
          color: '#c7dceb',
          wordWrap: { width: width - 48 },
        }
      )
      .setOrigin(0, 0);

    this.remaining = outcome?.msUntilTomorrow ?? bridge.getMsUntilTomorrow();
    this.timerText = this.add
      .text(24, 260, `Next case in: ${formatCountdown(this.remaining)}`, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '20px',
        color: '#3dd6c6',
      })
      .setOrigin(0, 0);

    this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => {
        this.remaining = Math.max(0, this.remaining - 1000);
        this.timerText.setText(`Next case in: ${formatCountdown(this.remaining)}`);
      },
    });

    ghostButton(this, width * 0.3, height - 40, 'Open archive', () => {
      bridge.openArchive();
    }, 170);

    primaryButton(this, width * 0.7, height - 40, 'Result summary', () => {
      bridge.openResult();
    }, 180);
  }
}
