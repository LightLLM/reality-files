import type {
  DeductionResult,
  FeedbackKind,
  SessionState,
} from '../../shared/types.js';
import type { PrivateCase } from '../content/private/types.js';
import { calculateScore, isAcceptedPair } from '../scoring/score.js';

function emptyResult(
  session: SessionState,
  feedback: string,
  feedbackKind: FeedbackKind,
  investigationStatus: SessionState['status'] = session.status
): Omit<DeductionResult, 'achievementsUnlocked'> {
  return {
    correct: false,
    attemptsRemaining: session.attemptsRemaining,
    investigationStatus,
    feedback,
    feedbackKind,
    softHint: null,
    score: session.score,
    breakdown: null,
    explanation: null,
    reconstruction: null,
    rejectedAlternatives: null,
    communityBonus: null,
    shareText: null,
  };
}

export function evaluateDeduction(
  privateCase: PrivateCase,
  session: SessionState,
  hypothesisId: string,
  evidenceIds: [string, string]
): { session: SessionState; result: Omit<DeductionResult, 'achievementsUnlocked'> } {
  if (session.status !== 'active') {
    return {
      session,
      result: emptyResult(
        session,
        'This investigation is already closed for today.',
        'closed'
      ),
    };
  }

  if (evidenceIds[0] === evidenceIds[1]) {
    return {
      session,
      result: emptyResult(
        session,
        'Select two distinct evidence cards to form a connection.',
        'invalid',
        'active'
      ),
    };
  }

  const clueIds = new Set(privateCase.clues.map((clue) => clue.id));
  if (!clueIds.has(evidenceIds[0]) || !clueIds.has(evidenceIds[1])) {
    return {
      session,
      result: emptyResult(
        session,
        'One or more evidence IDs are invalid for this case.',
        'invalid',
        'active'
      ),
    };
  }

  const nextAttempt = session.attemptNumber + 1;
  const hypothesisCorrect = hypothesisId === privateCase.correctHypothesisId;
  const evidenceCorrect = isAcceptedPair(evidenceIds, privateCase.acceptedPairs);
  const correct = hypothesisCorrect && evidenceCorrect;

  const attemptsRemaining = Math.max(0, session.attemptsRemaining - 1);
  let status: SessionState['status'] = 'active';
  if (correct) status = 'solved';
  else if (attemptsRemaining === 0) status = 'failed';

  let feedbackKind: FeedbackKind;
  let feedback: string;
  if (correct) {
    feedbackKind = 'correct';
    feedback = 'Deduction confirmed. Reality reconstruction available.';
  } else if (!hypothesisCorrect && !evidenceCorrect) {
    feedbackKind = 'both';
    feedback = `Explanation + evidence off · ${privateCase.incorrectFeedback.bothWrong}`;
  } else if (!hypothesisCorrect) {
    feedbackKind = 'wrong_hypothesis';
    feedback = `Explanation off · ${privateCase.incorrectFeedback.wrongHypothesis}`;
  } else {
    feedbackKind = 'wrong_evidence';
    feedback = `Evidence pair off · ${privateCase.incorrectFeedback.wrongEvidence}`;
  }

  const breakdown = correct ? calculateScore(nextAttempt) : null;
  const score = breakdown?.total ?? 0;

  const updated: SessionState = {
    ...session,
    attemptNumber: nextAttempt,
    attemptsRemaining,
    status,
    score,
    selectedClueIds: evidenceIds,
  };

  const closed = status === 'solved' || status === 'failed';
  const rejectedAlternatives = closed
    ? privateCase.hypotheses
        .filter((hypothesis) => hypothesis.id !== privateCase.correctHypothesisId)
        .map((hypothesis) => `${hypothesis.label}. ${hypothesis.rejectReason}`)
    : null;

  return {
    session: updated,
    result: {
      correct,
      attemptsRemaining,
      investigationStatus: status,
      feedback,
      feedbackKind,
      softHint:
        !correct && status === 'active' ? privateCase.softHint : null,
      score,
      breakdown,
      explanation: closed ? privateCase.explanation : null,
      reconstruction: closed ? privateCase.reconstruction : null,
      rejectedAlternatives,
      communityBonus: null,
      shareText: closed
        ? buildShareText({
            episode: privateCase.episode,
            status,
            attempts: nextAttempt,
            score,
            evidenceCount: session.inspectedClueIds.length,
            streak: 0,
          })
        : null,
    },
  };
}

export function buildShareText(options: {
  episode: number;
  status: 'solved' | 'failed' | 'active';
  attempts: number;
  score: number;
  evidenceCount: number;
  streak: number;
}): string {
  const headline =
    options.status === 'solved' ? 'Reality Restored' : 'Investigation Closed';
  return [
    `PARADOX #${String(options.episode).padStart(3, '0')}`,
    headline,
    options.status === 'solved'
      ? `Solved in ${options.attempts} attempt${options.attempts === 1 ? '' : 's'}`
      : 'Case unresolved',
    `Score: ${options.score}/1000`,
    `Evidence: ${options.evidenceCount}/5`,
    `Streak: ${options.streak} day${options.streak === 1 ? '' : 's'}`,
    '',
    'Which clue changed your mind?',
  ].join('\n');
}
