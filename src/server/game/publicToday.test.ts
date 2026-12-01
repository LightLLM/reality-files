import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getPublicTodayPreview } from './publicToday.js';

describe('public today preview', () => {
  it('returns an active public case without requiring identity', async () => {
    const preview = await getPublicTodayPreview();
    assert.equal(preview.username, 'guest');
    assert.ok(preview.dateKey);
    if (preview.case) {
      assert.ok(preview.case.episode >= 1);
      assert.ok(preview.case.clues.length >= 5);
      assert.ok(preview.case.hypotheses.length >= 1);
      assert.equal(preview.case.communityClue?.unlocked ?? false, false);
    }
  });
});
