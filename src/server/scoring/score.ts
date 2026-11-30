import {
  MAX_SCORE,
  SCORE_ATTEMPT_BONUS,
  SCORE_CORRECT_DEDUCTION,
  SCORE_CORRECT_EVIDENCE,
} from '../../shared/constants.js';
import type { ScoreBreakdown } from '../../shared/types.js';

export function calculateScore(attemptNumber: number): ScoreBreakdown {
  const attemptIndex = Math.min(
    Math.max(attemptNumber, 1),
    SCORE_ATTEMPT_BONUS.length
  ) - 1;
  const attemptBonus = SCORE_ATTEMPT_BONUS[attemptIndex] ?? 0;
  const total = Math.min(
    MAX_SCORE,
    SCORE_CORRECT_DEDUCTION + SCORE_CORRECT_EVIDENCE + attemptBonus
  );

  return {
    deduction: SCORE_CORRECT_DEDUCTION,
    evidence: SCORE_CORRECT_EVIDENCE,
    attemptBonus,
    total,
  };
}

export function normalizePair(
  evidenceIds: readonly [string, string]
): [string, string] {
  return [...evidenceIds].sort() as [string, string];
}

export function isAcceptedPair(
  evidenceIds: readonly [string, string],
  acceptedPairs: readonly (readonly [string, string])[]
): boolean {
  const [a, b] = normalizePair(evidenceIds);
  return acceptedPairs.some((pair) => {
    const [x, y] = normalizePair(pair);
    return a === x && b === y;
  });
}
