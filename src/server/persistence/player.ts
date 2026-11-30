import { redis } from '@devvit/web/server';
import type { PlayerProfile } from '../../shared/types.js';
import { playerKey } from './keys.js';

const EMPTY_PROFILE = (username: string): PlayerProfile => ({
  username,
  completedCases: 0,
  correctDeductions: 0,
  firstAttemptSuccesses: 0,
  currentStreak: 0,
  longestStreak: 0,
  lifetimeScore: 0,
  communityContributions: 0,
  achievements: [],
  lastCompletedDateKey: null,
});

export async function loadPlayerProfile(
  subredditId: string,
  userId: string,
  username: string
): Promise<PlayerProfile> {
  const raw = await redis.get(playerKey(subredditId, userId));
  if (!raw) {
    return EMPTY_PROFILE(username);
  }

  try {
    const parsed = JSON.parse(raw) as PlayerProfile;
    return {
      ...EMPTY_PROFILE(username),
      ...parsed,
      username,
    };
  } catch {
    return EMPTY_PROFILE(username);
  }
}

export async function savePlayerProfile(
  subredditId: string,
  userId: string,
  profile: PlayerProfile
): Promise<void> {
  await redis.set(playerKey(subredditId, userId), JSON.stringify(profile));
}

export function unlockAchievements(
  profile: PlayerProfile,
  options: {
    solved: boolean;
    firstAttempt: boolean;
    contributed: boolean;
  }
): string[] {
  const unlocked: string[] = [];
  const has = new Set(profile.achievements);

  const award = (id: string) => {
    if (!has.has(id)) {
      has.add(id);
      unlocked.push(id);
    }
  };

  if (profile.completedCases >= 1) award('First Contact');
  if (profile.correctDeductions >= 1) award('Reality Investigator');
  if (profile.completedCases >= 3) award('Chrononaut');
  if (profile.firstAttemptSuccesses >= 3) award('Pattern Hunter');
  if (profile.lifetimeScore >= 5000) award('Truth Architect');
  if (profile.currentStreak >= 7 || profile.completedCases >= 7) {
    award('Seven-Day Detective');
  }
  if (profile.completedCases >= 7) award('Archive Guardian');
  if (options.contributed || profile.communityContributions >= 1) {
    award('Community Catalyst');
  }
  if (options.solved && options.firstAttempt) {
    // first-attempt path still uses Pattern Hunter thresholds above
  }

  profile.achievements = [...has];
  return unlocked;
}

export function applyCompletionToProfile(
  profile: PlayerProfile,
  options: {
    solved: boolean;
    score: number;
    attemptNumber: number;
    previousDateKey: string | null;
    currentDateKey: string;
    alreadyCompletedToday: boolean;
  }
): PlayerProfile {
  if (options.alreadyCompletedToday) {
    return profile;
  }

  const next = { ...profile, achievements: [...profile.achievements] };
  next.completedCases += 1;

  if (options.solved) {
    next.correctDeductions += 1;
    next.lifetimeScore += options.score;
    if (options.attemptNumber === 1) {
      next.firstAttemptSuccesses += 1;
    }
  }

  if (options.previousDateKey) {
    const prev = Date.parse(`${options.previousDateKey}T00:00:00.000Z`);
    const curr = Date.parse(`${options.currentDateKey}T00:00:00.000Z`);
    const dayDelta = Math.round((curr - prev) / 86_400_000);
    next.currentStreak = dayDelta === 1 ? next.currentStreak + 1 : 1;
  } else {
    next.currentStreak = 1;
  }

  next.longestStreak = Math.max(next.longestStreak, next.currentStreak);
  return next;
}
