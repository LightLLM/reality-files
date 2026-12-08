import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { PlayerProfile } from '../../shared/types.js';
import { applyCompletionToProfile, unlockAchievements } from './player.js';

function profile(partial: Partial<PlayerProfile> = {}): PlayerProfile {
  return {
    username: 'investigator',
    completedCases: 0,
    correctDeductions: 0,
    firstAttemptSuccesses: 0,
    currentStreak: 0,
    longestStreak: 0,
    lifetimeScore: 0,
    communityContributions: 0,
    achievements: [],
    lastCompletedDateKey: null,
    ...partial,
  };
}

describe('daily return streak leverage', () => {
  it('starts a streak on the first completed day', () => {
    const next = applyCompletionToProfile(profile(), {
      solved: true,
      score: 1000,
      attemptNumber: 1,
      previousDateKey: null,
      currentDateKey: '2026-12-01',
      alreadyCompletedToday: false,
    });
    assert.equal(next.currentStreak, 1);
    assert.equal(next.longestStreak, 1);
    assert.equal(next.completedCases, 1);
    assert.equal(next.correctDeductions, 1);
    assert.equal(next.firstAttemptSuccesses, 1);
    assert.equal(next.lifetimeScore, 1000);
  });

  it('increments streak for consecutive UTC days', () => {
    let next = profile({ currentStreak: 1, longestStreak: 1, completedCases: 1 });
    for (let day = 2; day <= 7; day += 1) {
      const dateKey = `2026-12-0${day}`;
      const previous = `2026-12-0${day - 1}`;
      next = applyCompletionToProfile(next, {
        solved: true,
        score: 1000,
        attemptNumber: 1,
        previousDateKey: previous,
        currentDateKey: dateKey,
        alreadyCompletedToday: false,
      });
    }
    assert.equal(next.currentStreak, 7);
    assert.equal(next.longestStreak, 7);
    assert.equal(next.completedCases, 7);
  });

  it('resets streak when a day is missed', () => {
    const next = applyCompletionToProfile(
      profile({ currentStreak: 4, longestStreak: 4, completedCases: 4 }),
      {
        solved: true,
        score: 850,
        attemptNumber: 2,
        previousDateKey: '2026-12-02',
        currentDateKey: '2026-12-05',
        alreadyCompletedToday: false,
      }
    );
    assert.equal(next.currentStreak, 1);
    assert.equal(next.longestStreak, 4);
  });

  it('does not double-count same-day replays', () => {
    const next = applyCompletionToProfile(
      profile({ currentStreak: 3, completedCases: 3, lifetimeScore: 2800 }),
      {
        solved: true,
        score: 1000,
        attemptNumber: 1,
        previousDateKey: '2026-12-03',
        currentDateKey: '2026-12-04',
        alreadyCompletedToday: true,
      }
    );
    assert.equal(next.currentStreak, 3);
    assert.equal(next.completedCases, 3);
    assert.equal(next.lifetimeScore, 2800);
  });

  it('unlocks seven-day detective after a full streak', () => {
    const sevenDay = profile({
      completedCases: 7,
      correctDeductions: 7,
      firstAttemptSuccesses: 3,
      currentStreak: 7,
      longestStreak: 7,
      lifetimeScore: 7000,
    });
    const unlocked = unlockAchievements(sevenDay, {
      solved: true,
      firstAttempt: true,
      contributed: false,
    });
    assert.ok(unlocked.includes('Seven-Day Detective'));
    assert.ok(unlocked.includes('Archive Guardian'));
    assert.ok(unlocked.includes('Truth Architect'));
    assert.ok(sevenDay.achievements.includes('Chrononaut'));
  });
});
