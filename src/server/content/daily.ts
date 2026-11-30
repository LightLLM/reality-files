import { LAUNCH_DATE_UTC, TOTAL_LAUNCH_CASES } from '../../shared/constants.js';
import { getPrivateCaseByEpisode } from './library.js';
import type { PrivateCase } from './private/types.js';

export function getUtcDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function getMsUntilTomorrowUtc(date = new Date()): number {
  const next = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1)
  );
  return Math.max(0, next.getTime() - date.getTime());
}

export function getDayIndexFromLaunch(dateKey: string): number {
  const launch = Date.parse(`${LAUNCH_DATE_UTC}T00:00:00.000Z`);
  const current = Date.parse(`${dateKey}T00:00:00.000Z`);
  return Math.floor((current - launch) / 86_400_000);
}

export type DailySelection =
  | { status: 'active'; dateKey: string; dayIndex: number; privateCase: PrivateCase }
  | { status: 'before-launch'; dateKey: string; dayIndex: number }
  | { status: 'season-complete'; dateKey: string; dayIndex: number };

export function selectDailyCase(date = new Date()): DailySelection {
  const dateKey = getUtcDateKey(date);
  const dayIndex = getDayIndexFromLaunch(dateKey);

  if (dayIndex < 0) {
    return { status: 'before-launch', dateKey, dayIndex };
  }

  if (dayIndex >= TOTAL_LAUNCH_CASES) {
    return { status: 'season-complete', dateKey, dayIndex };
  }

  const privateCase = getPrivateCaseByEpisode(dayIndex + 1);
  if (!privateCase) {
    return { status: 'season-complete', dateKey, dayIndex };
  }

  return { status: 'active', dateKey, dayIndex, privateCase };
}

/**
 * Policy: investigations that begin on dateKey remain tied to that case
 * even after UTC midnight. Scoring and streaks use the session dateKey.
 */
export function isReleasedEpisode(episode: number, date = new Date()): boolean {
  const dayIndex = getDayIndexFromLaunch(getUtcDateKey(date));
  return episode >= 1 && episode <= Math.min(TOTAL_LAUNCH_CASES, dayIndex + 1);
}
