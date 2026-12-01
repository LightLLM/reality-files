import Phaser from 'phaser';

export function coverBackground(
  scene: Phaser.Scene,
  key: string,
  dim = 0.7
): void {
  const { width, height } = scene.scale;
  const bg = scene.add.image(width / 2, height / 2, key);
  bg.setScale(Math.max(width / bg.width, height / bg.height));
  scene.add.rectangle(width / 2, height / 2, width, height, 0x041018, dim);
}

export function stepLabel(scene: Phaser.Scene, text: string): Phaser.GameObjects.Text {
  return scene.add
    .text(20, 14, text, {
      fontFamily: 'Segoe UI, sans-serif',
      fontSize: '13px',
      color: '#7fd9ff',
    })
    .setOrigin(0, 0);
}

export function primaryButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  onClick: () => void,
  w = 200
): void {
  const btn = scene.add
    .rectangle(x, y, w, 42, 0x1ec8b8)
    .setStrokeStyle(2, 0xa8fff4)
    .setInteractive({ useHandCursor: true });
  scene.add
    .text(x, y, label, {
      fontFamily: 'Segoe UI, sans-serif',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#042028',
    })
    .setOrigin(0.5);
  btn.on('pointerover', () => btn.setFillStyle(0x3ad8c8));
  btn.on('pointerout', () => btn.setFillStyle(0x1ec8b8));
  btn.on('pointerdown', onClick);
}

export function ghostButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  onClick: () => void,
  w = 160
): void {
  const btn = scene.add
    .rectangle(x, y, w, 42, 0x163344)
    .setStrokeStyle(2, 0x7fd9ff)
    .setInteractive({ useHandCursor: true });
  scene.add
    .text(x, y, label, {
      fontFamily: 'Segoe UI, sans-serif',
      fontSize: '13px',
      color: '#e8f7ff',
    })
    .setOrigin(0.5);
  btn.on('pointerdown', onClick);
}
