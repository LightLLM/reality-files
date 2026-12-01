import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { selectDailyCase } from '../content/daily.js';
import {
  getAllPrivateCases,
  getPrivateCaseByEpisode,
  toPublicCase,
} from '../content/library.js';
import { validateCaseLibrary } from '../validation/content.js';
import { evaluateDeduction } from './deduction.js';
import { createSession } from './session.js';

describe('end-to-end case flow', () => {
  it('validates the full launch library with zero issues', () => {
    assert.deepEqual(validateCaseLibrary(), []);
    assert.equal(getAllPrivateCases().length, 7);
  });

  it('solves every launch case on first correct deduction', () => {
    for (const privateCase of getAllPrivateCases()) {
      const session = createSession(privateCase.caseId, '2026-11-29');
      const pair = privateCase.acceptedPairs[0];
      assert.ok(pair, `missing accepted pair for ${privateCase.caseId}`);

      const { result, session: next } = evaluateDeduction(
        privateCase,
        session,
        privateCase.correctHypothesisId,
        [...pair]
      );

      assert.equal(result.correct, true, privateCase.caseId);
      assert.equal(next.status, 'solved', privateCase.caseId);
      assert.equal(result.score, 1000, privateCase.caseId);
      assert.equal(result.investigationStatus, 'solved', privateCase.caseId);
      assert.equal(next.attemptNumber, 1, privateCase.caseId);
      assert.ok(result.shareText?.includes('Reality Restored'), privateCase.caseId);
      assert.ok(
        result.shareText?.includes(
          `PARADOX #${String(privateCase.episode).padStart(3, '0')}`
        ),
        privateCase.caseId
      );
    }
  });

  it('rejects wrong hypotheses without advancing to solved', () => {
    for (const privateCase of getAllPrivateCases()) {
      const wrongHypothesis = privateCase.hypotheses.find(
        (hypothesis) => hypothesis.id !== privateCase.correctHypothesisId
      );
      assert.ok(wrongHypothesis, privateCase.caseId);
      const pair = privateCase.acceptedPairs[0];
      assert.ok(pair, privateCase.caseId);

      const session = createSession(privateCase.caseId, '2026-11-29');
      const { result, session: next } = evaluateDeduction(
        privateCase,
        session,
        wrongHypothesis.id,
        [...pair]
      );

      assert.equal(result.correct, false, privateCase.caseId);
      assert.equal(next.status, 'active', privateCase.caseId);
      assert.equal(next.attemptsRemaining, 2, privateCase.caseId);
      assert.equal(result.score, 0, privateCase.caseId);
      assert.equal(result.explanation, null, privateCase.caseId);
    }
  });

  it('never exposes answers through the public case payload', () => {
    for (const privateCase of getAllPrivateCases()) {
      const locked = toPublicCase(privateCase, false);
      const unlocked = toPublicCase(privateCase, true);
      const lockedJson = JSON.stringify(locked);
      const unlockedJson = JSON.stringify(unlocked);

      assert.equal(lockedJson.includes('correctHypothesisId'), false);
      assert.equal(lockedJson.includes('acceptedPairs'), false);
      assert.equal(unlockedJson.includes('correctHypothesisId'), false);
      assert.equal(unlockedJson.includes('acceptedPairs'), false);
      assert.equal(locked.communityClue?.unlocked, false);
      assert.equal(unlocked.communityClue?.unlocked, true);
      assert.equal(
        locked.hypotheses.every((hypothesis) => !('rejectReason' in hypothesis)),
        true
      );
    }
  });

  it('serves Case 001 on launch day and Case 002 on day two', () => {
    const day1 = selectDailyCase(new Date('2026-12-01T12:00:00.000Z'));
    assert.equal(day1.status, 'active');
    if (day1.status === 'active') {
      assert.equal(day1.privateCase.episode, 1);
      assert.equal(day1.privateCase.caseId, 'case-001-shadows');
    }

    const day2 = selectDailyCase(new Date('2026-12-02T12:00:00.000Z'));
    assert.equal(day2.status, 'active');
    if (day2.status === 'active') {
      assert.equal(day2.privateCase.episode, 2);
      assert.equal(day2.privateCase.caseId, 'case-002-train');
      assert.equal(day2.privateCase.correctHypothesisId, 'h2-offset');
    }

    const privateCase = getPrivateCaseByEpisode(2);
    assert.ok(privateCase);
    const session = createSession(privateCase.caseId, day2.dateKey);
    const { result } = evaluateDeduction(privateCase, session, 'h2-offset', [
      'c2-arrival',
      'c2-timezone',
    ]);
    assert.equal(result.correct, true);
    assert.equal(result.score, 1000);
  });
});
