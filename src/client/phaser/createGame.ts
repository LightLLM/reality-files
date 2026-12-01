import Phaser from 'phaser';
import { ArchiveScene } from './scenes/ArchiveScene';
import { BootScene } from './scenes/BootScene';
import { CaseResultScene } from './scenes/CaseResultScene';
import { CommunityScene } from './scenes/CommunityScene';
import { ExperimentScene } from './scenes/ExperimentScene';
import { ExploreScene } from './scenes/ExploreScene';
import { LaunchScene } from './scenes/LaunchScene';
import { NextMissionScene } from './scenes/NextMissionScene';
import { ProcessScene } from './scenes/ProcessScene';
import { ReconstructScene } from './scenes/ReconstructScene';

export type ParadoxGame = Phaser.Game;

export function createParadoxGame(parent: HTMLElement): ParadoxGame {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    backgroundColor: '#041018',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: 960,
      height: 540,
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false,
      },
    },
    scene: [
      BootScene,
      LaunchScene,
      ExploreScene,
      ExperimentScene,
      ArchiveScene,
      ProcessScene,
      ReconstructScene,
      CaseResultScene,
      CommunityScene,
      NextMissionScene,
    ],
    render: {
      pixelArt: true,
      antialias: false,
    },
    audio: {
      noAudio: true,
    },
  });
}

export function destroyParadoxGame(game: ParadoxGame | null): void {
  game?.destroy(true);
}

export function startPostDeductionScenes(game: ParadoxGame | null): void {
  if (!game) return;
  const active = game.scene.getScenes(true);
  for (const scene of active) {
    game.scene.stop(scene.scene.key);
  }
  game.scene.start('Process');
}
