import Phaser from 'phaser';
import { getPostDeductionOutcome } from '../outcome';
import { coverBackground, primaryButton, stepLabel } from '../ui';

export class CommunityScene extends Phaser.Scene {
  constructor() {
    super('Community');
  }

  create(): void {
    const { width, height } = this.scale;
    const outcome = getPostDeductionOutcome();
    const community = outcome?.community;
    coverBackground(this, 'sb-community', 0.68);
    stepLabel(this, '9  COMMUNITY DISCOVERY — REALITY SIGNAL');

    this.add
      .text(24, 48, 'REALITY SIGNAL', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0, 0);

    const investigators = community?.investigators ?? 0;
    const threshold = community?.threshold ?? 3;
    const ratio = community?.signalRatio ?? Math.min(1, investigators / Math.max(1, threshold));

    this.add.rectangle(24, 100, width - 48, 18, 0x1a3340).setOrigin(0, 0.5);
    this.add.rectangle(24, 100, (width - 48) * ratio, 18, 0x3dd6c6).setOrigin(0, 0.5);

    this.add
      .text(24, 124, `${investigators} / ${threshold} investigators  ·  ${community?.signalLabel ?? 'Signal'}`, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        color: '#9ec9da',
      })
      .setOrigin(0, 0);

    const unlocked = community?.unlocked || Boolean(outcome?.communityBonusDetail);
    this.add
      .rectangle(width / 2, 250, width - 48, 140, unlocked ? 0x0f3a32 : 0x123040, 0.95)
      .setStrokeStyle(2, unlocked ? 0x3dd6c6 : 0x2a4a5c);

    this.add
      .text(40, 200, unlocked ? 'COMMUNITY DISCOVERY UNLOCKED!' : 'COMMUNITY SIGNAL CHARGING', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: unlocked ? '#3dd6c6' : '#f0c75e',
      })
      .setOrigin(0, 0);

    const detail =
      outcome?.communityBonusDetail ??
      outcome?.communityBonusTitle ??
      (unlocked
        ? 'Supplemental community clue is available on the board.'
        : 'More investigators needed to unlock today’s supplemental file.');

    this.add
      .text(40, 236, detail, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        color: '#d7eef8',
        wordWrap: { width: width - 96 },
      })
      .setOrigin(0, 0);

    primaryButton(this, width / 2, height - 40, 'Next mission ▶', () => {
      this.scene.start('NextMission');
    }, 220);
  }
}
