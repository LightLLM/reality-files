import Phaser from 'phaser';
import { getPostDeductionOutcome } from '../outcome';

export class CommunityScene extends Phaser.Scene {
  constructor() {
    super('Community');
  }

  create(): void {
    const { width, height } = this.scale;
    const outcome = getPostDeductionOutcome();
    const community = outcome?.community;
    const profile = outcome?.profile;

    const investigators = community?.investigators ?? 0;
    const threshold = Math.max(1, community?.threshold ?? 3);
    const ratio = Math.max(
      0,
      Math.min(1, community?.signalRatio ?? investigators / threshold)
    );
    const unlocked = Boolean(community?.unlocked || outcome?.communityBonusDetail);
    const completed = community?.completedInvestigations ?? profile?.completedCases ?? 0;
    const successful = community?.successfulDeductions ?? profile?.correctDeductions ?? 0;
    const firstRate = community?.firstAttemptRate;
    const firstPct =
      firstRate == null ? null : `${Math.round(Math.max(0, Math.min(1, firstRate)) * 100)}%`;

    this.add.rectangle(width / 2, height / 2, width, height, 0x041018);
    const bgKey = this.textures.exists('sb-community-bg') ? 'sb-community-bg' : 'sb-community';
    if (this.textures.exists(bgKey)) {
      const bg = this.add.image(width / 2, height / 2, bgKey);
      bg.setDisplaySize(width, height);
      bg.setAlpha(0.42);
    }

    this.add
      .rectangle(width / 2, height / 2, width - 10, height - 10)
      .setStrokeStyle(3, 0x3dd6c6, 0.9);
    this.add
      .rectangle(width / 2, height / 2, width - 22, height - 22)
      .setStrokeStyle(1, 0x7fd9ff, 0.35);

    this.add.circle(40, 32, 15, 0x0b1c28).setStrokeStyle(2, 0x3dd6c6);
    this.add
      .text(40, 32, '9', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0.5);
    this.add
      .text(62, 32, 'COMMUNITY DISCOVERY — REALITY SIGNAL', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0, 0.5);

    // Signal emblem
    this.add.circle(56, 88, 22, 0x0b1c28).setStrokeStyle(2, 0x3dd6c6);
    this.drawWaveform(56, 88);

    this.add
      .text(92, 76, 'REALITY SIGNAL', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#3dd6c6',
      })
      .setOrigin(0, 0.5);
    this.add
      .text(92, 100, 'Community Investigation Progress', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        color: '#c7dceb',
      })
      .setOrigin(0, 0.5);

    // Segmented progress bar
    const barX = 36;
    const barY = 132;
    const barW = width - 72;
    const segments = 10;
    const gap = 4;
    const segW = (barW - gap * (segments - 1)) / segments;
    const filled = Math.round(ratio * segments);
    this.add.rectangle(width / 2, barY, barW + 8, 22, 0x0b1c28).setStrokeStyle(1, 0x2a4a5c);
    for (let i = 0; i < segments; i++) {
      const sx = barX + segW / 2 + i * (segW + gap);
      const on = i < filled;
      const seg = this.add.rectangle(sx, barY, segW, 14, on ? 0x3dd6c6 : 0x163344, on ? 1 : 0.85);
      if (on) {
        this.tweens.add({
          targets: seg,
          alpha: 0.55,
          duration: 420,
          delay: i * 40,
          yoyo: true,
          repeat: 1,
        });
      }
    }

    this.add
      .text(barX, barY + 24, `${investigators} / ${threshold} Investigators`, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        color: '#e8f7ff',
      })
      .setOrigin(0, 0);

    const statusLabel = unlocked ? 'COMPLETE' : community?.signalLabel ?? 'CHARGING';
    this.add
      .text(width - barX, barY + 24, unlocked ? '✔  COMPLETE' : statusLabel, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: unlocked ? '#4ade80' : '#f0c75e',
      })
      .setOrigin(1, 0);

    // Player case-solving progress strip
    this.add
      .rectangle(width / 2, 188, width - 72, 36, 0x0b1c28, 0.95)
      .setStrokeStyle(1, 0x2a4a5c);
    const playerBits = [
      `Your solves: ${profile?.correctDeductions ?? successful}`,
      `Cases closed: ${profile?.completedCases ?? completed}`,
      firstPct ? `1st-attempt rate: ${firstPct}` : `Streak: ${profile?.currentStreak ?? 0}d`,
      `Community solves: ${successful}`,
    ];
    playerBits.forEach((bit, index) => {
      this.add
        .text(48 + index * ((width - 96) / 4), 188, bit, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '11px',
          color: '#9ec9da',
          wordWrap: { width: (width - 110) / 4 },
        })
        .setOrigin(0, 0.5);
    });

    // Discovery card
    const cardY = height * 0.62;
    const cardH = height * 0.42;
    this.add
      .rectangle(width / 2, cardY, width - 48, cardH, unlocked ? 0x0a241c : 0x0b1c28, 0.96)
      .setStrokeStyle(3, unlocked ? 0x4ade80 : 0x2a4a5c);

    this.add
      .rectangle(width / 2, cardY - cardH / 2 + 22, width - 48, 44, unlocked ? 0x14532d : 0x163344)
      .setStrokeStyle(1, unlocked ? 0x4ade80 : 0x2a4a5c);

    this.add
      .text(
        width / 2,
        cardY - cardH / 2 + 22,
        unlocked ? '👥  COMMUNITY DISCOVERY UNLOCKED!' : '👥  COMMUNITY SIGNAL CHARGING',
        {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '15px',
          fontStyle: 'bold',
          color: '#e8f7ff',
        }
      )
      .setOrigin(0.5);

    // Thumbnail
    const thumbX = 110;
    const thumbY = cardY + 18;
    this.add.rectangle(thumbX, thumbY, 140, 110, 0x041018).setStrokeStyle(2, 0x3dd6c6);
    const thumbKey = this.textures.exists('sb-explore-station')
      ? 'sb-explore-station'
      : this.textures.exists('sb-experiment-lab')
        ? 'sb-experiment-lab'
        : null;
    if (thumbKey) {
      const thumb = this.add.image(thumbX, thumbY, thumbKey);
      thumb.setDisplaySize(136, 106);
      if (!unlocked) thumb.setTint(0x556677);
    }

    const title =
      outcome?.communityBonusTitle ??
      (unlocked ? 'Additional Dispatch Log' : 'Supplemental file pending');
    const detail =
      outcome?.communityBonusDetail ??
      (unlocked
        ? 'A calibration record confirms that Platform A uses a destination time offset of -48 minutes.'
        : 'More investigators needed to unlock today’s supplemental Reality File.');

    this.add
      .text(200, cardY - 18, title, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#e8f7ff',
        wordWrap: { width: width - 260 },
      })
      .setOrigin(0, 0.5);

    const detailText = this.add
      .text(200, cardY + 28, detail, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        color: '#c7dceb',
        wordWrap: { width: width - 260 },
      })
      .setOrigin(0, 0.5);

    // Highlight offset numbers in yellow if present
    if (/-?\d+\s*min/i.test(detail)) {
      detailText.setColor('#e8f7ff');
      const match = detail.match(/(-?\d+\s*min(?:utes)?)/i);
      if (match?.[1]) {
        this.add
          .text(200, cardY + 58, match[1], {
            fontFamily: 'Segoe UI, sans-serif',
            fontSize: '14px',
            fontStyle: 'bold',
            color: '#f0c75e',
          })
          .setOrigin(0, 0.5);
      }
    }

    const cont = this.add
      .rectangle(width / 2, height - 30, 240, 36, 0x1ec8b8)
      .setStrokeStyle(2, 0xa8fff4)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(width / 2, height - 30, 'Next mission ▶', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#042028',
      })
      .setOrigin(0.5);
    cont.on('pointerover', () => cont.setFillStyle(0x3ad8c8));
    cont.on('pointerout', () => cont.setFillStyle(0x1ec8b8));
    cont.on('pointerdown', () => this.scene.start('NextMission'));
  }

  private drawWaveform(x: number, y: number): void {
    const g = this.add.graphics();
    g.lineStyle(2, 0x3dd6c6, 1);
    g.beginPath();
    g.moveTo(x - 14, y);
    g.lineTo(x - 8, y);
    g.lineTo(x - 4, y - 8);
    g.lineTo(x, y + 10);
    g.lineTo(x + 4, y - 6);
    g.lineTo(x + 8, y);
    g.lineTo(x + 14, y);
    g.strokePath();
  }
}
