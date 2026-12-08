import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { LAUNCH_DATE_UTC, TOTAL_LAUNCH_CASES } from '../../shared/constants.js';
import { getDayIndexFromLaunch, isReleasedEpisode, selectDailyCase } from './daily.js';
import { getPrivateCaseByEpisode } from './library.js';

const EXPECTED = [
  { episode: 1, caseId: 'case-001-shadows', title: 'The City Without Shadows' },
  { episode: 2, caseId: 'case-002-train', title: 'The Train That Arrived Yesterday' },
  { episode: 3, caseId: 'case-003-museum', title: 'The Museum of Tomorrow' },
  { episode: 4, caseId: 'case-004-room', title: 'The Room That Should Not Exist' },
  { episode: 5, caseId: 'case-005-astronaut', title: "The Astronaut's Duplicate Signal" },
  { episode: 6, caseId: 'case-006-lighthouse', title: 'The Lighthouse Beneath the Desert' },
  { episode: 7, caseId: 'case-007-clock', title: 'The Clock That Counted Backward' },
] as const;

function dateForDayIndex(dayIndex: number): Date {
  const launch = Date.parse(`${LAUNCH_DATE_UTC}T00:00:00.000Z`);
  return new Date(launch + dayIndex * 86_400_000 + 12 * 3_600_000);
}

describe('seven-day season rotation', () => {
  it('maps every season day to the matching live case', () => {
    assert.equal(TOTAL_LAUNCH_CASES, 7);
    for (const expected of EXPECTED) {
      const dayIndex = expected.episode - 1;
      const selection = selectDailyCase(dateForDayIndex(dayIndex));
      assert.equal(selection.status, 'active', `day ${expected.episode}`);
      if (selection.status === 'active') {
        assert.equal(selection.dayIndex, dayIndex);
        assert.equal(selection.privateCase.episode, expected.episode);
        assert.equal(selection.privateCase.caseId, expected.caseId);
        assert.equal(selection.privateCase.title, expected.title);
      }
    }
  });

  it('keeps prior episodes released as the season advances', () => {
    const day6 = dateForDayIndex(5); // Case 006 live
    for (let episode = 1; episode <= 6; episode += 1) {
      assert.equal(isReleasedEpisode(episode, day6), true, `episode ${episode}`);
    }
    assert.equal(isReleasedEpisode(7, day6), false);
  });

  it('ends the season cleanly after day 7', () => {
    const after = dateForDayIndex(7);
    assert.equal(getDayIndexFromLaunch(after.toISOString().slice(0, 10)), 7);
    assert.equal(selectDailyCase(after).status, 'season-complete');
    assert.equal(getPrivateCaseByEpisode(8) == null, true);
  });
});
