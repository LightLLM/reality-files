export type Difficulty = 'standard' | 'advanced' | 'expert';

export type PublicClue = {
  id: string;
  title: string;
  kind: string;
  summary: string;
  detail: string;
  visual: string;
  alt: string;
};

export type PublicHypothesis = {
  id: string;
  label: string;
  text: string;
};

export type PublicCommunityClue = {
  id: string;
  title: string;
  summary: string;
  detail: string;
  visual: string;
  alt: string;
  unlocked: boolean;
};

export type PublicCase = {
  caseId: string;
  episode: number;
  title: string;
  difficulty: Difficulty;
  estimatedSeconds: number;
  intro: string;
  coverVisual: string;
  coverAlt: string;
  clues: PublicClue[];
  hypotheses: PublicHypothesis[];
  communityClue: PublicCommunityClue | null;
};

export type CommunityProgress = {
  investigators: number;
  threshold: number;
  unlocked: boolean;
  signalLabel: string;
  signalRatio: number;
  completedInvestigations: number;
  successfulDeductions: number;
  firstAttemptRate: number | null;
};

export type PlayerProfile = {
  username: string;
  completedCases: number;
  correctDeductions: number;
  firstAttemptSuccesses: number;
  currentStreak: number;
  longestStreak: number;
  lifetimeScore: number;
  communityContributions: number;
  achievements: string[];
  lastCompletedDateKey: string | null;
};

export type SessionState = {
  caseId: string;
  dateKey: string;
  attemptsRemaining: number;
  inspectedClueIds: string[];
  selectedClueIds: string[];
  status: 'active' | 'solved' | 'failed';
  contributed: boolean;
  score: number;
  attemptNumber: number;
  /** V4 interactive simulation fields (optional for legacy sessions). */
  revision?: number;
  phase?: import('./simulation.js').InvestigationPhase;
  verifiedObservations?: string[];
  completedExperiments?: string[];
  experimentState?: import('./simulation.js').SimulationExperimentState;
  lastMessage?: string | null;
};

export type ScoreBreakdown = {
  deduction: number;
  evidence: number;
  attemptBonus: number;
  total: number;
};

export type FeedbackKind =
  | 'correct'
  | 'wrong_hypothesis'
  | 'wrong_evidence'
  | 'both'
  | 'invalid'
  | 'closed';

export type DeductionResult = {
  correct: boolean;
  attemptsRemaining: number;
  investigationStatus: 'active' | 'solved' | 'failed';
  feedback: string;
  feedbackKind: FeedbackKind;
  softHint: string | null;
  score: number;
  breakdown: ScoreBreakdown | null;
  explanation: string | null;
  reconstruction: string[] | null;
  rejectedAlternatives: string[] | null;
  communityBonus: PublicCommunityClue | null;
  shareText: string | null;
  achievementsUnlocked: string[];
};

export type ArchiveEntry = {
  caseId: string;
  episode: number;
  title: string;
  dateKey: string;
  released: boolean;
  completed: boolean;
};
