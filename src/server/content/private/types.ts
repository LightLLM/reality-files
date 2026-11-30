import type { Difficulty } from '../../../shared/types.js';

export type PrivateClue = {
  id: string;
  title: string;
  kind: string;
  summary: string;
  detail: string;
  visual: string;
  alt: string;
};

export type PrivateHypothesis = {
  id: string;
  label: string;
  text: string;
  rejectReason: string;
};

export type EvidencePair = readonly [string, string];

export type PrivateCase = {
  caseId: string;
  version: number;
  episode: number;
  title: string;
  difficulty: Difficulty;
  estimatedSeconds: number;
  intro: string;
  coverVisual: string;
  coverAlt: string;
  clues: PrivateClue[];
  hypotheses: PrivateHypothesis[];
  correctHypothesisId: string;
  acceptedPairs: EvidencePair[];
  explanation: string;
  incorrectFeedback: {
    wrongHypothesis: string;
    wrongEvidence: string;
    bothWrong: string;
  };
  /** Soft guidance after a failed attempt. Must not name the correct answer. */
  softHint: string;
  communityClue: {
    id: string;
    title: string;
    summary: string;
    detail: string;
    visual: string;
    alt: string;
  };
  reconstruction: string[];
  narrativeFragment: string;
  editorialApproved: boolean;
};
