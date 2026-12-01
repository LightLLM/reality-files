import type {
  ArchiveEntry,
  CommunityProgress,
  DeductionResult,
  PlayerProfile,
  PublicCase,
  ScoreBreakdown,
  SessionState,
} from './types.js';

export type ErrorResponse = {
  status: 'error';
  message: string;
};

export type TodayResponse = {
  status: 'ok';
  dateKey: string;
  msUntilTomorrow: number;
  /** 1-based season day (Case 001 on day 1). */
  seasonDay: number;
  seasonComplete: boolean;
  case: PublicCase | null;
  community: CommunityProgress;
  session: SessionState | null;
  profile: PlayerProfile;
  username: string;
};

export type StartResponse = {
  status: 'ok';
  session: SessionState;
  case: PublicCase;
  community: CommunityProgress;
};

export type InspectEvidenceRequest = {
  clueId: string;
};

export type InspectEvidenceResponse = {
  status: 'ok';
  session: SessionState;
  community: CommunityProgress;
  contributed: boolean;
  contributionMessage: string | null;
};

export type PinEvidenceRequest = {
  clueIds: string[];
};

export type PinEvidenceResponse = {
  status: 'ok';
  session: SessionState;
};

export type DeductionRequest = {
  hypothesisId: string;
  evidenceIds: [string, string];
};

export type DeductionResponse =
  | ({
      status: 'ok';
      session: SessionState;
      community: CommunityProgress;
      profile: PlayerProfile;
    } & DeductionResult)
  | {
      status: 'error';
      message: string;
      session: SessionState;
      community: CommunityProgress;
      profile: PlayerProfile;
    };

export type ResultResponse = {
  status: 'ok';
  session: SessionState;
  case: PublicCase;
  community: CommunityProgress;
  profile: PlayerProfile;
  explanation: string | null;
  reconstruction: string[] | null;
  rejectedAlternatives: string[] | null;
  shareText: string | null;
  score: number;
  breakdown: ScoreBreakdown | null;
};

export type CommunityResponse = {
  status: 'ok';
  community: CommunityProgress;
};

export type ProfileResponse = {
  status: 'ok';
  profile: PlayerProfile;
};

export type ArchiveResponse = {
  status: 'ok';
  entries: ArchiveEntry[];
  seasonDay: number;
  seasonComplete: boolean;
};

export type ShareResponse = {
  status: 'ok';
  shareText: string;
};

export type {
  GameActionRequest,
  GameActionResponse,
} from './simulation.js';

export type SimulationBootstrapResponse = {
  status: 'ok';
  session: import('./types.js').SessionState;
  simulation: import('./simulation.js').SimulationSessionView;
  scene: import('./simulation.js').PublicScene | null;
  community: import('./types.js').CommunityProgress;
  case: import('./types.js').PublicCase | null;
  profile: import('./types.js').PlayerProfile;
  practiceEpisodes?: number[];
};
