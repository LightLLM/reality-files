import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload(): void {
    this.load.image('sb-launch', '/storyboard/01-launch.jpg');
    this.load.image('sb-explore', '/storyboard/02-explore.jpg');
    this.load.image('sb-experiment', '/storyboard/03-experiment.jpg');
    this.load.image('sb-deduce', '/storyboard/04-deduce.jpg');
    this.load.image('sb-archive', '/storyboard/05-archive.jpg');
    this.load.image('sb-process', '/storyboard/06-process.jpg');
    this.load.image('sb-reconstruct', '/storyboard/07-reconstruct.jpg');
    this.load.image('sb-result', '/storyboard/08-result.jpg');
    this.load.image('sb-community', '/storyboard/09-community.jpg');
    this.load.image('sb-next', '/storyboard/10-next.jpg');
    this.load.spritesheet('investigator-walk', '/sprites/investigator-walk.png', {
      frameWidth: 32,
      frameHeight: 48,
    });
    this.load.image('investigator-bust', '/sprites/investigator-bust.png');
  }

  create(): void {
    this.scene.start('Launch');
  }
}
