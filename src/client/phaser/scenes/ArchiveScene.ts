import Phaser from 'phaser';
import type { ArchiveEntry, PlayerProfile } from '../../../shared/types';
import { getPhaserBridge } from '../bridge';

type CaseCardDef = {
  episode: number;
  title: string;
  thumbKey: string | null;
  thumbColor: number;
  accent: number;
};

const CASE_DEFS: CaseCardDef[] = [
  {
    episode: 1,
    title: 'The City Without Shadows',
    thumbKey: 'sb-launch',
    thumbColor: 0x2a1848,
    accent: 0xc084fc,
  },
  {
    episode: 2,
    title: 'The Train That Arrived Yesterday',
    thumbKey: 'sb-explore-station',
    thumbColor: 0x0b3a4a,
    accent: 0x3dd6c6,
  },
  {
    episode: 3,
    title: 'The Museum of Tomorrow',
    thumbKey: 'sb-experiment-lab',
    thumbColor: 0x24103a,
    accent: 0xa78bfa,
  },
  {
    episode: 4,
    title: 'The Room That Should Not Exist',
    thumbKey: null,
    thumbColor: 0x1a2438,
    accent: 0x7fd9ff,
  },
  {
    episode: 5,
    title: "The Astronaut's Duplicate Signal",
    thumbKey: null,
    thumbColor: 0x102030,
    accent: 0x60a5fa,
  },
  {
    episode: 6,
    title: 'The Lighthouse Beneath the Desert',
    thumbKey: null,
    thumbColor: 0x2a2010,
    accent: 0xf0c75e,
  },
  {
    episode: 7,
    title: 'The Clock That Counted Backward',
    thumbKey: null,
    thumbColor: 0x1a1028,
    accent: 0xfb7185,
  },
];

export class ArchiveScene extends Phaser.Scene {
  private entries: ArchiveEntry[] = [];
  private profile: PlayerProfile | null = null;
  private selectedEpisode = 2;
  private loading = false;
  private statusText!: Phaser.GameObjects.Text;

  constructor() {
    super('Archive');
  }

  create(): void {
    const { width, height } = this.scale;
    const bridge = getPhaserBridge();
    this.entries = bridge.getArchiveEntries();
    this.profile = bridge.getProfile();
    this.selectedEpisode = bridge.getCase()?.episode ?? bridge.getScene()?.episode ?? 2;

    this.add.rectangle(width / 2, height / 2, width, height, 0x0a121e);
    this.add.rectangle(width / 2, height / 2, width, height, 0x041828, 0.35);
    this.add
      .rectangle(width / 2, height / 2, width - 10, height - 10)
      .setStrokeStyle(3, 0x3dd6c6, 0.9);
    this.add
      .rectangle(width / 2, height / 2, width - 22, height - 22)
      .setStrokeStyle(1, 0x7fd9ff, 0.35);

    this.drawHeader();
    this.drawCaseCards();

    this.add
      .text(width / 2, height - 52, 'Episodes 4–7 unlock with the daily Meridian Signal rotation.', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '11px',
        color: '#5b7a8c',
      })
      .setOrigin(0.5);

    this.statusText = this.add
      .text(width / 2, height - 28, 'Select a released case to investigate.', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '12px',
        color: '#9ec9da',
      })
      .setOrigin(0.5);

    const back = this.add
      .rectangle(90, height - 28, 120, 30, 0x163344)
      .setStrokeStyle(1, 0x7fd9ff)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(90, height - 28, '← Station', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '12px',
        color: '#e8f7ff',
      })
      .setOrigin(0.5);
    back.on('pointerdown', () => this.scene.start('Explore'));

    // Refresh archive if empty
    if (this.entries.length === 0) {
      void bridge.refreshArchive().then(() => {
        this.entries = bridge.getArchiveEntries();
        this.profile = bridge.getProfile();
        this.scene.restart();
      });
    }
  }

  private drawHeader(): void {
    const { width } = this.scale;

    this.add.rectangle(28, 22, 34, 34, 0x0b1c28).setStrokeStyle(2, 0x3dd6c6).setOrigin(0, 0);
    this.add
      .text(45, 39, '5', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0.5);
    this.add
      .text(72, 28, 'REALITY ARCHIVE — CASE SELECTION', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#7fd9ff',
      })
      .setOrigin(0, 0);

    // Avatar + season banner
    const bannerY = 88;
    this.add
      .rectangle(width / 2, bannerY, width - 56, 64, 0x0b1c28, 0.95)
      .setStrokeStyle(2, 0x2a4a5c);

    if (this.textures.exists('investigator-bust')) {
      const bust = this.add.image(58, bannerY, 'investigator-bust');
      bust.setDisplaySize(48, 48);
    } else {
      this.add.circle(58, bannerY, 22, 0x163344).setStrokeStyle(2, 0x3dd6c6);
      this.add
        .text(58, bannerY, '◈', {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '20px',
          color: '#3dd6c6',
        })
        .setOrigin(0.5);
    }

    this.add
      .text(96, bannerY - 12, 'Reality Archive', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0, 0.5);
    this.add
      .text(
        96,
        bannerY + 14,
        `Season 01 · The Meridian Signal · Day ${this.selectedEpisode}/7`,
        {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '13px',
          color: '#3dd6c6',
        }
      )
      .setOrigin(0, 0.5);

    // Dome hologram decoration
    const hx = width - 70;
    this.add.circle(hx, bannerY, 24, 0x0a2030).setStrokeStyle(2, 0x3dd6c6, 0.7);
    this.add.ellipse(hx, bannerY + 6, 28, 12, 0x1a3a50, 0.9);
    this.add.rectangle(hx, bannerY - 2, 18, 14, 0x2a4a5c, 0.95);
    this.add
      .text(hx, bannerY - 18, '⌂', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '12px',
        color: '#7fd9ff',
      })
      .setOrigin(0.5);

    if (this.profile) {
      this.add
        .text(width / 2, bannerY + 42, `${this.profile.username} · Score ${this.profile.lifetimeScore}`, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '11px',
          color: '#9ec9da',
        })
        .setOrigin(0.5, 0);
    }
  }

  private drawCaseCards(): void {
    const { width } = this.scale;
    // Match storyboard panel 5: three primary case cards
    const cardH = 78;
    const gap = 12;
    const visible = CASE_DEFS.slice(0, 3);
    const listTop = 148;

    visible.forEach((def, index) => {
      const y = listTop + index * (cardH + gap) + cardH / 2;
      const entry = this.entries.find((e) => e.episode === def.episode);
      const completed = entry?.completed ?? false;
      const released = entry?.released ?? def.episode <= this.selectedEpisode;
      const selected = def.episode === this.selectedEpisode;
      const locked = !released && !completed;
      const inProgress = selected && released && !completed;

      const card = this.add
        .rectangle(width / 2, y, width - 56, cardH, 0x0b1c28, 0.96)
        .setStrokeStyle(
          selected || inProgress ? 3 : 2,
          selected || inProgress ? 0x3dd6c6 : locked ? 0x243444 : 0x2a4a5c
        )
        .setInteractive({ useHandCursor: !locked });

      if (selected || inProgress) {
        this.add.rectangle(width / 2, y, width - 48, cardH + 10, 0x3dd6c6, 0.14);
      }

      const thumbX = 64;
      this.add.rectangle(thumbX, y, 96, 58, def.thumbColor).setStrokeStyle(1, def.accent);
      if (def.thumbKey && this.textures.exists(def.thumbKey)) {
        const img = this.add.image(thumbX, y, def.thumbKey);
        img.setDisplaySize(94, 56);
        if (locked) img.setTint(0x556677);
      } else {
        this.add
          .text(thumbX, y, String(def.episode).padStart(3, '0'), {
            fontFamily: 'Segoe UI, sans-serif',
            fontSize: '18px',
            fontStyle: 'bold',
            color: locked ? '#64748b' : '#e8f7ff',
          })
          .setOrigin(0.5);
      }

      this.add
        .text(128, y - 14, `CASE ${String(def.episode).padStart(3, '0')}`, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '12px',
          color: '#7fd9ff',
        })
        .setOrigin(0, 0.5);
      this.add
        .text(128, y + 8, def.title, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '16px',
          fontStyle: 'bold',
          color: locked ? '#94a3b8' : '#f0c75e',
          wordWrap: { width: width - 260 },
        })
        .setOrigin(0, 0.5);

      const status = completed
        ? 'Completed · 1,000 pts'
        : locked
          ? def.episode === this.selectedEpisode + 1
            ? 'Releases Tomorrow'
            : `Unlocks Day ${def.episode}`
          : inProgress
            ? 'In Progress'
            : 'Released · Open case';
      this.add
        .text(width - 92, y - 10, status, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '12px',
          color: completed ? '#4ade80' : inProgress ? '#3dd6c6' : locked ? '#94a3b8' : '#9ec9da',
        })
        .setOrigin(1, 0.5);

      this.add
        .circle(width - 52, y + 12, 14, locked ? 0x334155 : completed ? 0x14532d : 0x0b3a4a)
        .setStrokeStyle(2, locked ? 0x64748b : completed ? 0x4ade80 : 0x3dd6c6);
      this.add
        .text(width - 52, y + 12, locked ? '🔒' : completed ? '✓' : '●', {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '13px',
          color: '#e8f7ff',
        })
        .setOrigin(0.5);

      if (!locked) {
        card.on('pointerover', () => card.setStrokeStyle(3, 0x3dd6c6));
        card.on('pointerout', () =>
          card.setStrokeStyle(selected ? 3 : 2, selected ? 0x3dd6c6 : 0x2a4a5c)
        );
        card.on('pointerdown', () => {
          void this.openCase(def.episode);
        });
      }
    });
  }

  private async openCase(episode: number): Promise<void> {
    if (this.loading) return;
    this.loading = true;
    this.selectedEpisode = episode;
    this.statusText.setColor('#f0c75e');
    this.statusText.setText(`Loading Case ${String(episode).padStart(3, '0')}…`);

    const ok = await getPhaserBridge().loadPracticeCase(episode);
    this.loading = false;
    if (!ok) {
      this.statusText.setColor('#fb7185');
      this.statusText.setText('Could not load that case. Try another episode.');
      return;
    }
    this.scene.start('Explore');
  }
}
