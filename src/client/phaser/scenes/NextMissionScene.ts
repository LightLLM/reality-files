import Phaser from 'phaser';
import { getPhaserBridge } from '../bridge';
import { formatCountdown, getPostDeductionOutcome } from '../outcome';

type NextCaseTeaser = {
  episode: number;
  title: string;
  hook: string;
};

const TEASERS: NextCaseTeaser[] = [
  {
    episode: 1,
    title: 'The City Without Shadows',
    hook: 'Noon light falls everywhere—except where the shadows should be.',
  },
  {
    episode: 2,
    title: 'The Train That Arrived Yesterday',
    hook: 'A Chronorail arrives before it left. Reconstruct the clock.',
  },
  {
    episode: 3,
    title: 'The Museum of Tomorrow',
    hook: 'A museum that displays events that have not yet happened. How is it possible?',
  },
  {
    episode: 4,
    title: 'The Room That Should Not Exist',
    hook: 'Scanners find a chamber with no matching exterior wall.',
  },
  {
    episode: 5,
    title: "The Astronaut's Duplicate Signal",
    hook: 'A voice packet arrives sixteen minutes before it is sent.',
  },
  {
    episode: 6,
    title: 'The Lighthouse Beneath the Desert',
    hook: 'A beacon answers from sand that has no sea.',
  },
  {
    episode: 7,
    title: 'The Clock That Counted Backward',
    hook: 'Every hour the dial retreats—yet the city still runs on time.',
  },
];

export class NextMissionScene extends Phaser.Scene {
  private timerDigits!: Phaser.GameObjects.Text;
  private remaining = 0;

  constructor() {
    super('NextMission');
  }

  create(): void {
    const { width, height } = this.scale;
    const outcome = getPostDeductionOutcome();
    const bridge = getPhaserBridge();

    const currentEpisode = outcome?.caseData?.episode ?? bridge.getCase()?.episode ?? 2;
    const nextEpisode = Math.min(7, currentEpisode + 1);
    const seasonDone = currentEpisode >= 7;
    const teaser =
      TEASERS.find((entry) => entry.episode === (seasonDone ? 7 : nextEpisode)) ?? TEASERS[2]!;

    this.add.rectangle(width / 2, height / 2, width, height, 0x041018);
    const bgKey = this.textures.exists('sb-next-bg') ? 'sb-next-bg' : 'sb-next';
    if (this.textures.exists(bgKey)) {
      const bg = this.add.image(width / 2, height / 2, bgKey);
      bg.setDisplaySize(width, height);
      // Exact artwork for Case 003 teaser; dim slightly when previewing other episodes
      bg.setAlpha(teaser.episode === 3 ? 0.95 : 0.45);
    }
    if (teaser.episode !== 3) {
      this.add.rectangle(width / 2, height / 2, width, height, 0x041828, 0.45);
    }

    this.add
      .rectangle(width / 2, height / 2, width - 10, height - 10)
      .setStrokeStyle(3, 0x3dd6c6, 0.9);
    this.add
      .rectangle(width / 2, height / 2, width - 22, height - 22)
      .setStrokeStyle(1, 0x7fd9ff, 0.35);

    this.add.circle(40, 32, 15, 0x3dd6c6);
    this.add
      .text(40, 32, '10', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#041018',
      })
      .setOrigin(0.5);
    this.add
      .text(62, 32, 'NEXT MISSION — TOMORROW', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0, 0.5);

    // Mission copy over artwork (left-anchored like mock)
    const copyX = 48;
    const copyY = height * 0.58;

    this.add
      .text(copyX, copyY, seasonDone ? 'SEASON COMPLETE' : `CASE ${String(teaser.episode).padStart(3, '0')}`, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#f0c75e',
      })
      .setOrigin(0, 0);

    this.add
      .text(copyX, copyY + 28, seasonDone ? 'Reality Archive' : teaser.title, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#ffffff',
        wordWrap: { width: width * 0.7 },
      })
      .setOrigin(0, 0);

    this.add
      .text(
        copyX,
        copyY + 68,
        seasonDone
          ? 'All seven daily files are released. Review the Reality Archive.'
          : teaser.hook,
        {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '14px',
          color: '#e8f7ff',
          wordWrap: { width: width * 0.72 },
        }
      )
      .setOrigin(0, 0);

    // Countdown capsule
    this.remaining = outcome?.msUntilTomorrow ?? bridge.getMsUntilTomorrow();
    const timerY = height - 78;
    this.add
      .rectangle(width / 2, timerY, width - 80, 48, 0x0b1c28, 0.92)
      .setStrokeStyle(3, 0x3dd6c6);

    this.add
      .text(width / 2 - 150, timerY, '📅', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '20px',
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2 - 120, timerY, 'Next case in:', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '16px',
        color: '#e8f7ff',
      })
      .setOrigin(0, 0.5);

    this.timerDigits = this.add
      .text(width / 2 + 20, timerY, formatCountdown(this.remaining), {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#3dd6c6',
      })
      .setOrigin(0, 0.5);

    this.tweens.add({
      targets: this.timerDigits,
      alpha: 0.55,
      duration: 700,
      yoyo: true,
      repeat: -1,
    });

    this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => {
        this.remaining = Math.max(0, this.remaining - 1000);
        this.timerDigits.setText(formatCountdown(this.remaining));
      },
    });

    const archive = this.add
      .rectangle(width * 0.32, height - 28, 180, 32, 0x163344)
      .setStrokeStyle(2, 0x7fd9ff)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(width * 0.32, height - 28, 'Open archive', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        color: '#e8f7ff',
      })
      .setOrigin(0.5);
    archive.on('pointerdown', () => bridge.openArchive());

    const result = this.add
      .rectangle(width * 0.68, height - 28, 180, 32, 0x1ec8b8)
      .setStrokeStyle(2, 0xa8fff4)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(width * 0.68, height - 28, 'Result summary', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#042028',
      })
      .setOrigin(0.5);
    result.on('pointerover', () => result.setFillStyle(0x3ad8c8));
    result.on('pointerout', () => result.setFillStyle(0x1ec8b8));
    result.on('pointerdown', () => bridge.openResult());
  }
}
