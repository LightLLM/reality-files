import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { LAUNCH_DATE_UTC } from '../../shared/constants.js';
import { getDayIndexFromLaunch, selectDailyCase } from './daily.js';

describe('daily rotation', () => {
  it('maps launch day to case 001', () => {
    const selection = selectDailyCase(new Date(`${LAUNCH_DATE_UTC}T12:00:00.000Z`));
    assert.equal(selection.status, 'active');
    if (selection.status === 'active') {
      assert.equal(selection.dayIndex, 0);
      assert.equal(selection.privateCase.episode, 1);
      assert.equal(selection.privateCase.caseId, 'case-001-shadows');
    }
  });

  it('maps day 2 to case 002 and day 3 to case 003', () => {
    const launch = Date.parse(`${LAUNCH_DATE_UTC}T00:00:00.000Z`);
    const day2 = new Date(launch + 86_400_000 + 12 * 3_600_000);
    const day3 = new Date(launch + 2 * 86_400_000 + 12 * 3_600_000);

    const s2 = selectDailyCase(day2);
    assert.equal(s2.status, 'active');
    if (s2.status === 'active') {
      assert.equal(s2.privateCase.episode, 2);
      assert.equal(s2.privateCase.caseId, 'case-002-train');
    }

    const s3 = selectDailyCase(day3);
    assert.equal(s3.status, 'active');
    if (s3.status === 'active') {
      assert.equal(s3.privateCase.episode, 3);
      assert.equal(s3.privateCase.caseId, 'case-003-museum');
    }
  });

  it('marks season complete after seven days', () => {
    const launch = Date.parse(`${LAUNCH_DATE_UTC}T00:00:00.000Z`);
    const after = new Date(launch + 7 * 86_400_000);
    const dateKey = after.toISOString().slice(0, 10);
    assert.equal(getDayIndexFromLaunch(dateKey), 7);
    const selection = selectDailyCase(after);
    assert.equal(selection.status, 'season-complete');
  });
});
