import { redis } from '@devvit/web/server';
import {
  DEFAULT_COMMUNITY_THRESHOLD,
  SIGNAL_STATES,
} from '../../shared/constants.js';
import type { CommunityProgress } from '../../shared/types.js';
import { communityKey, configKey, contributorsKey } from '../persistence/keys.js';

type CommunityCounters = {
  completed: number;
  successful: number;
  firstAttemptSuccesses: number;
};

async function loadCounters(
  subredditId: string,
  dateKey: string
): Promise<CommunityCounters> {
  const raw = await redis.hGetAll(communityKey(subredditId, dateKey));
  return {
    completed: Number(raw.completed ?? 0),
    successful: Number(raw.successful ?? 0),
    firstAttemptSuccesses: Number(raw.firstAttemptSuccesses ?? 0),
  };
}

export async function getCommunityThreshold(
  subredditId: string
): Promise<number> {
  const raw = await redis.hGet(configKey(subredditId), 'threshold');
  const parsed = Number(raw);
  if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 1000) {
    return Math.floor(parsed);
  }
  return DEFAULT_COMMUNITY_THRESHOLD;
}

export async function setCommunityThreshold(
  subredditId: string,
  threshold: number
): Promise<void> {
  const safe = Math.min(1000, Math.max(1, Math.floor(threshold)));
  await redis.hSet(configKey(subredditId), { threshold: String(safe) });
}

export async function getCommunityProgress(
  subredditId: string,
  dateKey: string,
  revealRates: boolean
): Promise<CommunityProgress> {
  const threshold = await getCommunityThreshold(subredditId);
  const investigators = await redis.zCard(contributorsKey(subredditId, dateKey));
  const counters = await loadCounters(subredditId, dateKey);
  const unlocked = investigators >= threshold;
  const signalRatio = Math.min(1, investigators / threshold);
  const signalIndex = unlocked
    ? 3
    : signalRatio >= 0.66
      ? 2
      : signalRatio >= 0.33
        ? 1
        : 0;

  return {
    investigators,
    threshold,
    unlocked,
    signalLabel: SIGNAL_STATES[signalIndex] ?? SIGNAL_STATES[0],
    signalRatio,
    completedInvestigations: counters.completed,
    successfulDeductions: revealRates ? counters.successful : 0,
    firstAttemptRate:
      revealRates && counters.completed > 0
        ? counters.firstAttemptSuccesses / counters.completed
        : null,
  };
}

export async function tryAddCommunityCredit(
  subredditId: string,
  dateKey: string,
  userId: string
): Promise<{ added: boolean; investigators: number; unlocked: boolean }> {
  const key = contributorsKey(subredditId, dateKey);
  const addedCount = await redis.zAdd(key, {
    member: userId,
    score: Date.now(),
  });
  const investigators = await redis.zCard(key);
  const threshold = await getCommunityThreshold(subredditId);
  return {
    added: addedCount > 0,
    investigators,
    unlocked: investigators >= threshold,
  };
}

export async function recordCommunityCompletion(
  subredditId: string,
  dateKey: string,
  options: { solved: boolean; firstAttempt: boolean }
): Promise<void> {
  const key = communityKey(subredditId, dateKey);
  await redis.hIncrBy(key, 'completed', 1);
  if (options.solved) {
    await redis.hIncrBy(key, 'successful', 1);
  }
  if (options.solved && options.firstAttempt) {
    await redis.hIncrBy(key, 'firstAttemptSuccesses', 1);
  }
}
