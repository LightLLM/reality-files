import Phaser from 'phaser';
import { getPhaserBridge } from '../bridge';
import { getPostDeductionOutcome } from '../outcome';

export class CaseResultScene extends Phaser.Scene {
  constructor() {
    super('CaseResult');
  }

  create(): void {
    const { width, height } = this.scale;
    const outcome = getPostDeductionOutcome();
    const bridge = getPhaserBridge();
    const solved = outcome?.session.status === 'solved' || outcome?.correct;
    const episode = outcome?.caseData?.episode ?? outcome?.session.attemptNumber ?? 2;
    const score = outcome?.score ?? outcome?.session.score ?? 0;
    const breakdown = outcome?.breakdown;
    const streak = outcome?.profile.currentStreak ?? 0;
    const lifetime = outcome?.profile.lifetimeScore ?? score;
    const profileAchievements = outcome?.profile.achievements ?? [];
    const achievement =
      outcome?.achievementsUnlocked?.[0] ??
      profileAchievements[profileAchievements.length - 1] ??
      null;

    this.add.rectangle(width / 2, height / 2, width, height, 0x041018);
    const bgKey = this.textures.exists('sb-result-bg') ? 'sb-result-bg' : 'sb-result';
    if (this.textures.exists(bgKey)) {
      const bg = this.add.image(width / 2, height / 2, bgKey);
      bg.setDisplaySize(width, height);
      bg.setAlpha(solved ? 0.5 : 0.28);
    }

    this.add
      .rectangle(width / 2, height / 2, width - 10, height - 10)
      .setStrokeStyle(3, 0x3dd6c6, 0.9);
    this.add
      .rectangle(width / 2, height / 2, width - 22, height - 22)
      .setStrokeStyle(1, 0x7fd9ff, 0.35);

    this.add.circle(40, 32, 15, 0x0b1c28).setStrokeStyle(2, 0x3dd6c6);
    this.add
      .text(40, 32, '8', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0.5);
    this.add
      .text(62, 32, solved ? 'CASE RESULT — REALITY RESTORED' : 'CASE RESULT — FILE CLOSED', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0, 0.5);

    // Victory rays behind hero
    const ray = this.add.graphics();
    ray.fillStyle(0x3dd6c6, 0.08);
    for (let i = 0; i < 10; i++) {
      const a = -0.7 + i * 0.14;
      ray.fillTriangle(
        width * 0.2,
        height * 0.48,
        width * 0.2 + Math.cos(a) * 220,
        height * 0.48 + Math.sin(a) * 220,
        width * 0.2 + Math.cos(a + 0.08) * 220,
        height * 0.48 + Math.sin(a + 0.08) * 220
      );
    }

    if (this.textures.exists('investigator-celebrate')) {
      const hero = this.add.image(width * 0.2, height * 0.52, 'investigator-celebrate');
      hero.setDisplaySize(width * 0.34, height * 0.72);
    } else if (this.textures.exists('investigator-bust')) {
      const hero = this.add.image(width * 0.2, height * 0.5, 'investigator-bust');
      hero.setDisplaySize(180, 220);
    }

    // Right celebration panel
    const panelX = width * 0.68;
    const panelY = height * 0.42;
    const panelW = width * 0.52;
    const panelH = height * 0.58;
    this.add.rectangle(panelX, panelY, panelW, panelH, 0x041828, 0.86).setStrokeStyle(2, 0x3dd6c6);

    // Laurel / restored badge
    this.add.circle(panelX - panelW / 2 + 36, panelY - panelH / 2 + 42, 18, 0x14532d).setStrokeStyle(2, 0x4ade80);
    this.add
      .text(panelX - panelW / 2 + 36, panelY - panelH / 2 + 42, solved ? '✓' : '!', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '18px',
        color: '#e8f7ff',
      })
      .setOrigin(0.5);

    const headline = this.add
      .text(panelX - panelW / 2 + 66, panelY - panelH / 2 + 34, solved ? 'REALITY RESTORED' : 'CASE CLOSED', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: solved ? '#3dd6c6' : '#f0c75e',
      })
      .setOrigin(0, 0.5);

    this.tweens.add({
      targets: headline,
      alpha: 0.65,
      duration: 700,
      yoyo: true,
      repeat: 2,
    });

    this.add
      .text(
        panelX - panelW / 2 + 66,
        panelY - panelH / 2 + 58,
        `CASE ${String(episode).padStart(3, '0')} ${solved ? 'COMPLETED' : 'RECORDED'}`,
        {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '13px',
          color: '#9ec9da',
        }
      )
      .setOrigin(0, 0.5);

    // Score box
    this.add
      .rectangle(panelX, panelY - panelH / 2 + 108, panelW - 36, 44, 0x0b1c28, 0.98)
      .setStrokeStyle(2, 0xf0c75e);
    this.add
      .text(panelX - panelW / 2 + 28, panelY - panelH / 2 + 108, 'SCORE', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        color: '#9ec9da',
      })
      .setOrigin(0, 0.5);
    this.add
      .text(panelX + panelW / 2 - 28, panelY - panelH / 2 + 108, `${score.toLocaleString()} / 1,000`, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#f0c75e',
      })
      .setOrigin(1, 0.5);

    const rows = breakdown
      ? [
          { icon: '◎', label: 'Deduction (correct)', value: `+${breakdown.deduction}` },
          { icon: '⛓', label: 'Evidence connection', value: `+${breakdown.evidence}` },
          { icon: '⚡', label: 'Attempt efficiency', value: `+${breakdown.attemptBonus}` },
        ]
      : [{ icon: '•', label: outcome?.explanation ?? 'Investigation recorded.', value: '' }];

    rows.forEach((row, index) => {
      const y = panelY - panelH / 2 + 152 + index * 28;
      this.add
        .text(panelX - panelW / 2 + 24, y, `${row.icon}  ${row.label}`, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '13px',
          color: '#c7dceb',
        })
        .setOrigin(0, 0.5);
      if (row.value) {
        this.add
          .text(panelX + panelW / 2 - 24, y, row.value, {
            fontFamily: 'Segoe UI, sans-serif',
            fontSize: '13px',
            fontStyle: 'bold',
            color: '#4ade80',
          })
          .setOrigin(1, 0.5);
      }
    });

    // Achievement / streak strip
    const stripY = panelY + panelH / 2 - 52;
    this.add
      .rectangle(panelX, stripY, panelW - 28, 42, 0x0b1c28, 0.95)
      .setStrokeStyle(1, 0x2a4a5c);

    const stripBits = [
      `🔥  Streak: ${streak} day${streak === 1 ? '' : 's'}`,
      achievement ? `🏅  +1 Achievement: ${achievement}` : '🏅  Keep investigating',
      `🏆  Total Score ${lifetime.toLocaleString()} pts`,
    ];
    stripBits.forEach((bit, index) => {
      this.add
        .text(panelX - panelW / 2 + 20 + index * ((panelW - 40) / 3), stripY, bit, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '11px',
          color: index === 1 ? '#f0c75e' : '#e8f7ff',
          wordWrap: { width: (panelW - 50) / 3 },
        })
        .setOrigin(0, 0.5);
    });

    // Actions
    const share = this.add
      .rectangle(width * 0.38, height - 34, 200, 38, 0x163344)
      .setStrokeStyle(2, 0xff4500)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(width * 0.38, height - 34, '⬤  SHARE RESULT', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0.5);
    share.on('pointerdown', () => {
      if (outcome?.shareText) {
        void navigator.clipboard.writeText(outcome.shareText).then(
          () => bridge.showToast('Spoiler-free result copied.'),
          () => bridge.showToast('Copy failed — use the Result tab.')
        );
      } else {
        bridge.showToast('No share text yet.');
      }
    });

    const cont = this.add
      .rectangle(width * 0.72, height - 34, 220, 38, 0x1ec8b8)
      .setStrokeStyle(2, 0xa8fff4)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(width * 0.72, height - 34, '▶  CONTINUE', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#042028',
      })
      .setOrigin(0.5);
    cont.on('pointerover', () => cont.setFillStyle(0x3ad8c8));
    cont.on('pointerout', () => cont.setFillStyle(0x1ec8b8));
    cont.on('pointerdown', () => this.scene.start('Community'));

    this.tweens.add({
      targets: [cont],
      scaleX: 1.04,
      scaleY: 1.04,
      duration: 520,
      yoyo: true,
      repeat: 2,
    });
  }
}
