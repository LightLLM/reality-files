import Phaser from 'phaser';
import { ArchiveScene } from './scenes/ArchiveScene';
import { BootScene } from './scenes/BootScene';
import { CaseResultScene } from './scenes/CaseResultScene';
import { CommunityScene } from './scenes/CommunityScene';
import { DeduceScene } from './scenes/DeduceScene';
import { ExperimentScene } from './scenes/ExperimentScene';
import { ExploreScene } from './scenes/ExploreScene';
import { LaunchScene } from './scenes/LaunchScene';
import { NextMissionScene } from './scenes/NextMissionScene';
import { ProcessScene } from './scenes/ProcessScene';
import { ReconstructScene } from './scenes/ReconstructScene';

export type ParadoxGame = Phaser.Game;

const resizeHandlers = new WeakMap<ParadoxGame, () => void>();

export function createParadoxGame(parent: HTMLElement): ParadoxGame {
  parent.tabIndex = 0;
  parent.setAttribute('role', 'application');

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    backgroundColor: '#041018',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: 960,
      height: 540,
      expandParent: false,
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
      DeduceScene,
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
      roundPixels: true,
      powerPreference: 'high-performance',
    },
    audio: {
      noAudio: true,
    },
    input: {
      windowEvents: true,
    },
  });

  const refresh = () => {
    if (!game.isBooted) return;
    game.scale.refresh();
  };
  resizeHandlers.set(game, refresh);
  window.setTimeout(refresh, 50);
  window.setTimeout(refresh, 250);
  window.addEventListener('resize', refresh);

  parent.addEventListener('pointerdown', () => {
    parent.focus({ preventScroll: true });
  });

  return game;
}

export function destroyParadoxGame(game: ParadoxGame | null): void {
  if (!game) return;
  const refresh = resizeHandlers.get(game);
  if (refresh) {
    window.removeEventListener('resize', refresh);
    resizeHandlers.delete(game);
  }
  try {
    const active = game.scene.getScenes(true);
    for (const scene of active) {
      game.scene.stop(scene.scene.key);
    }
  } catch {
    // Game may already be tearing down.
  }
  game.destroy(true);
}

/** Stop every running scene, then start a clean single scene. */
export function startExclusiveScene(game: ParadoxGame | null, key: string): void {
  if (!game) return;
  const active = game.scene.getScenes(true);
  for (const scene of active) {
    game.scene.stop(scene.scene.key);
  }
  game.scene.start(key);
}

export function startPostDeductionScenes(game: ParadoxGame | null): void {
  startExclusiveScene(game, 'Process');
}
