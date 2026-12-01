import type { GameAction } from '../../shared/simulation';
import type { PublicScene, SimulationSessionView } from '../../shared/simulation';
import type { CommunityProgress, PublicCase, SessionState } from '../../shared/types';

export type PhaserBridge = {
  getScene: () => PublicScene | null;
  getSimulation: () => SimulationSessionView | null;
  getSession: () => SessionState | null;
  getCase: () => PublicCase | null;
  getCommunity: () => CommunityProgress | null;
  getMsUntilTomorrow: () => number;
  postAction: (action: GameAction) => Promise<void>;
  openDeduce: () => void;
  openArchive: () => void;
  openResult: () => void;
  startPostDeductionFlow: () => void;
  showToast: (message: string) => void;
};

let bridge: PhaserBridge | null = null;

export function setPhaserBridge(next: PhaserBridge): void {
  bridge = next;
}

export function getPhaserBridge(): PhaserBridge {
  if (!bridge) {
    throw new Error('Phaser bridge not ready');
  }
  return bridge;
}
