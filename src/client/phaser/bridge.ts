import type { GameAction } from '../../shared/simulation';
import type { PublicScene, SimulationSessionView } from '../../shared/simulation';
import type {
  ArchiveEntry,
  CommunityProgress,
  PlayerProfile,
  PublicCase,
  PublicClue,
  SessionState,
} from '../../shared/types';

export type DeductionSubmitResult = {
  ok: boolean;
  correct: boolean;
  closed: boolean;
  message: string;
};

export type PhaserBridge = {
  getScene: () => PublicScene | null;
  getSimulation: () => SimulationSessionView | null;
  getSession: () => SessionState | null;
  getCase: () => PublicCase | null;
  getCommunity: () => CommunityProgress | null;
  getProfile: () => PlayerProfile | null;
  getArchiveEntries: () => ArchiveEntry[];
  refreshArchive: () => Promise<void>;
  loadPracticeCase: (episode: number) => Promise<boolean>;
  getMsUntilTomorrow: () => number;
  postAction: (action: GameAction) => Promise<void>;
  openDeduce: () => void;
  openArchive: () => void;
  openResult: () => void;
  startPostDeductionFlow: () => void;
  showToast: (message: string) => void;
  getPinnedClues: () => { a: PublicClue | null; b: PublicClue | null };
  setSelectedHypothesis: (hypothesisId: string) => void;
  submitDeduction: (hypothesisId: string, evidenceIds: string[]) => Promise<DeductionSubmitResult>;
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
