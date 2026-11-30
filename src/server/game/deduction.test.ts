import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getPrivateCaseByEpisode } from '../content/library.js';
import { createSession } from './session.js';
import { evaluateDeduction } from './deduction.js';

describe('evaluateDeduction', () => {
  const privateCase = getPrivateCaseByEpisode(1);
  assert.ok(privateCase);

  it('accepts correct hypothesis with valid evidence pair', () => {
    const session = createSession(privateCase.caseId, '2026-11-29');
    const { result, session: next } = evaluateDeduction(
      privateCase,
      session,
      'h1-array',
      ['c1-maintenance', 'c1-sensor']
    );
    assert.equal(result.correct, true);
    assert.equal(next.status, 'solved');
    assert.equal(result.score, 1000);
  });

  it('rejects correct hypothesis with invalid evidence', () => {
    const session = createSession(privateCase.caseId, '2026-11-29');
    const { result, session: next } = evaluateDeduction(
      privateCase,
      session,
      'h1-array',
      ['c1-observatory', 'c1-street']
    );
    assert.equal(result.correct, false);
    assert.equal(next.status, 'active');
    assert.equal(next.attemptsRemaining, 2);
  });

  it('fails after three attempts', () => {
    let session = createSession(privateCase.caseId, '2026-11-29');
    for (let i = 0; i < 3; i += 1) {
      const evaluated = evaluateDeduction(
        privateCase,
        session,
        'h1-transparent',
        ['c1-maintenance', 'c1-sensor']
      );
      session = evaluated.session;
    }
    assert.equal(session.status, 'failed');
    assert.equal(session.attemptsRemaining, 0);
  });
});
