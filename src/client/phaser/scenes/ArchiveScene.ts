import Phaser from 'phaser';
import { getPhaserBridge } from '../bridge';

export class ArchiveScene extends Phaser.Scene {
  constructor() {
    super('Archive');
  }

  create(): void {
    const { width, height } = this.scale;
    const bridge = getPhaserBridge();
    const active = bridge.getScene()?.episode ?? bridge.getCase()?.episode ?? 2;

    const bg = this.add.image(width / 2, height / 2, 'sb-archive');
    bg.setScale(Math.max(width / bg.width, height / bg.height));
    this.add.rectangle(width / 2, height / 2, width, height, 0x041018, 0.75);

    this.add
      .text(24, 20, '5  REALITY ARCHIVE — CASE SELECTION', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        color: '#7fd9ff',
      })
      .setOrigin(0, 0);

    this.add
      .text(24, 48, 'PARADOX · Reality Files', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0, 0);

    const cases = [
      { episode: 1, title: 'The City Without Shadows', status: active > 1 ? 'Completed' : active === 1 ? 'Active' : 'Locked' },
      { episode: 2, title: 'The Train That Arrived Yesterday', status: active === 2 ? 'Active' : active > 2 ? 'Completed' : 'Locked' },
      { episode: 3, title: 'The Museum of Tomorrow', status: active >= 3 ? 'Active' : 'Releases with daily rotation' },
      { episode: 4, title: 'The Room That Wasn’t There', status: 'Daily lock' },
      { episode: 5, title: 'The Astronaut’s Ghost Signal', status: 'Daily lock' },
      { episode: 6, title: 'The Lighthouse Beneath the Desert', status: 'Daily lock' },
      { episode: 7, title: 'The Clock That Counted Backward', status: 'Daily lock' },
    ] as const;

    cases.forEach((entry, index) => {
      const y = 100 + index * 48;
      const card = this.add
        .rectangle(width / 2, y, width - 48, 40, 0x123040, 0.95)
        .setStrokeStyle(1, entry.episode === active ? 0x3dd6c6 : 0x2a4a5c)
        .setInteractive({ useHandCursor: entry.episode <= 7 });

      this.add
        .text(40, y, `CASE ${String(entry.episode).padStart(3, '0')}  ${entry.title}`, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '14px',
          color: '#e8f7ff',
        })
        .setOrigin(0, 0.5);

      this.add
        .text(width - 40, y, entry.status, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '12px',
          color: entry.episode === active ? '#3dd6c6' : '#9ec9da',
        })
        .setOrigin(1, 0.5);

      card.on('pointerdown', () => {
        bridge.showToast(`Use Interactive practice to load Case ${String(entry.episode).padStart(3, '0')}.`);
        bridge.openArchive();
      });
    });

    const back = this.add
      .rectangle(width / 2, height - 36, 200, 40, 0x1ec8b8)
      .setStrokeStyle(2, 0xa8fff4)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(width / 2, height - 36, 'Return to station', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#042028',
      })
      .setOrigin(0.5);
    back.on('pointerdown', () => this.scene.start('Explore'));
  }
}
