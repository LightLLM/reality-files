import { redis } from '@devvit/web/server';
import { MAX_ATTEMPTS } from '../../shared/constants.js';
import type { SessionState } from '../../shared/types.js';
import { resultKey, sessionKey } from '../persistence/keys.js';

type StoredSession = SessionState & {
  lastCompletedDateKey?: string;
};

export async function loadSession(
  subredditId: string,
  dateKey: string,
  userId: string
): Promise<SessionState | null> {
  const raw = await redis.get(sessionKey(subredditId, dateKey, userId));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionState;
  } catch {
    return null;
  }
}

export async function saveSession(
  subredditId: string,
  dateKey: string,
  userId: string,
  session: SessionState
): Promise<void> {
  await redis.set(
    sessionKey(subredditId, dateKey, userId),
    JSON.stringify(session)
  );
}

export function createSession(caseId: string, dateKey: string): SessionState {
  return {
    caseId,
    dateKey,
    attemptsRemaining: MAX_ATTEMPTS,
    inspectedClueIds: [],
    selectedClueIds: [],
    status: 'active',
    contributed: false,
    score: 0,
    attemptNumber: 0,
    revision: 0,
    phase: 'briefing',
    verifiedObservations: [],
    completedExperiments: [],
    experimentState: {},
    lastMessage: null,
  };
}

export async function markResultStored(
  subredditId: string,
  dateKey: string,
  userId: string,
  payload: Record<string, unknown>
): Promise<boolean> {
  const key = resultKey(subredditId, dateKey, userId);
  const existing = await redis.get(key);
  if (existing) return false;
  await redis.set(key, JSON.stringify(payload));
  return true;
}

export async function hasStoredResult(
  subredditId: string,
  dateKey: string,
  userId: string
): Promise<boolean> {
  const existing = await redis.get(resultKey(subredditId, dateKey, userId));
  return Boolean(existing);
}

export type { StoredSession };
