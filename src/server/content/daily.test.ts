import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getDayIndexFromLaunch, selectDailyCase } from './daily.js';

describe('daily rotation', () => {
  it('maps launch day to case 001', () => {
    const selection = selectDailyCase(new Date('2026-11-29T12:00:00.000Z'));
    assert.equal(selection.status, 'active');
    if (selection.status === 'active') {
      assert.equal(selection.privateCase.episode, 1);
      assert.equal(selection.privateCase.caseId, 'case-001-shadows');
    }
  });

  it('marks season complete after seven days', () => {
    assert.equal(getDayIndexFromLaunch('2026-12-06'), 7);
    const selection = selectDailyCase(new Date('2026-12-06T00:00:00.000Z'));
    assert.equal(selection.status, 'season-complete');
  });
});
