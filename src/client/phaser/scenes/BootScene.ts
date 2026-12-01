import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload(): void {
    this.load.image('sb-launch', '/storyboard/01-launch.jpg');
    this.load.image('sb-explore', '/storyboard/02-explore.jpg');
    this.load.image('sb-explore-station', '/tiles/chrono-station-bg.jpg');
    this.load.image('sb-explore-museum', '/tiles/museum-explore.png');
    this.load.image('sb-explore-case001', '/tiles/case001-explore-bg.jpg');
    this.load.image('sb-explore-case003', '/tiles/case003-explore-bg.jpg');
    this.load.image('sb-experiment', '/storyboard/03-experiment.jpg');
    this.load.image('sb-experiment-lab', '/tiles/experiment-lab-bg.jpg');
    this.load.image('sb-experiment-case001', '/tiles/case001-experiment-bg.jpg');
    this.load.image('sb-experiment-case003', '/tiles/case003-experiment-bg.jpg');
    this.load.image('sb-deduce', '/storyboard/04-deduce.jpg');
    this.load.image('sb-deduce-bg', '/tiles/deduce-notebook-bg.png');
    this.load.image('sb-deduce-case001', '/tiles/case001-deduce-bg.jpg');
    this.load.image('sb-archive', '/storyboard/05-archive.jpg');
    this.load.image('sb-archive-panel', '/tiles/archive-case-select.png');
    this.load.image('sb-process', '/storyboard/06-process.jpg');
    this.load.image('sb-process-bg', '/tiles/process-deduction-bg.png');
    this.load.image('sb-reconstruct', '/storyboard/07-reconstruct.jpg');
    this.load.image('sb-reconstruct-bg', '/tiles/reconstruct-timeline-bg.png');
    this.load.image('sb-result', '/storyboard/08-result.jpg');
    this.load.image('sb-result-bg', '/tiles/case-result-bg.png');
    this.load.image('sb-community', '/storyboard/09-community.jpg');
    this.load.image('sb-community-bg', '/tiles/community-signal-bg.png');
    this.load.image('sb-next', '/storyboard/10-next.jpg');
    this.load.image('sb-next-bg', '/tiles/next-mission-bg.png');

    this.load.image('floor-chrono-a', '/tiles/floor-chrono-a.png');
    this.load.image('floor-chrono-b', '/tiles/floor-chrono-b.png');
    this.load.image('floor-museum-a', '/tiles/floor-museum-a.png');
    this.load.image('floor-museum-b', '/tiles/floor-museum-b.png');
    this.load.image('wall-chrono', '/tiles/wall-chrono.png');
    this.load.image('wall-museum', '/tiles/wall-museum.png');
    this.load.image('prop-inspect', '/tiles/prop-inspect.png');
    this.load.image('prop-terminal', '/tiles/prop-terminal.png');
    this.load.image('prop-experiment', '/tiles/prop-experiment.png');
    this.load.image('prop-npc', '/tiles/prop-npc.png');
    this.load.image('prop-lamp', '/tiles/prop-lamp.png');
    this.load.image('prop-clock', '/tiles/prop-clock.png');

    // Packed walk cycle: 4 frames × 48×64 (red-scarf investigator)
    this.load.spritesheet('investigator-walk', '/sprites/investigator-walk.png', {
      frameWidth: 48,
      frameHeight: 64,
    });
    this.load.image('investigator-bust', '/sprites/investigator-bust.png');
    this.load.image('investigator-back', '/sprites/investigator-back.png');
    this.load.image('investigator-thinking', '/sprites/investigator-thinking.png');
    this.load.image('investigator-celebrate', '/sprites/investigator-celebrate.png');
  }

  create(): void {
    this.scene.start('Launch');
  }
}
