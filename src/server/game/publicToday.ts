import { TOTAL_LAUNCH_CASES } from '../../shared/constants.js';
import type { CommunityProgress, PlayerProfile, PublicCase } from '../../shared/types.js';
import { getCommunityProgress } from '../community/progress.js';
import { getMsUntilTomorrowUtc, selectDailyCase } from '../content/daily.js';
import { toPublicCase } from '../content/library.js';

const GUEST_PROFILE: PlayerProfile = {
  username: 'guest',
  completedCases: 0,
  correctDeductions: 0,
  firstAttemptSuccesses: 0,
  currentStreak: 0,
  longestStreak: 0,
  lifetimeScore: 0,
  communityContributions: 0,
  achievements: [],
  lastCompletedDateKey: null,
};

const EMPTY_COMMUNITY: CommunityProgress = {
  investigators: 0,
  threshold: 3,
  unlocked: false,
  signalLabel: 'Awaiting investigators',
  signalRatio: 0,
  completedInvestigations: 0,
  successfulDeductions: 0,
  firstAttemptRate: null,
};

/**
 * Splash / logged-out preview — never exposes answers, only public case fields.
 */
export async function getPublicTodayPreview(subredditId?: string) {
  const selection = selectDailyCase();
  const dateKey = selection.dateKey;
  const msUntilTomorrow = getMsUntilTomorrowUtc();

  if (selection.status !== 'active') {
    return {
      dateKey,
      msUntilTomorrow,
      seasonDay: selection.status === 'season-complete' ? TOTAL_LAUNCH_CASES : 0,
      seasonComplete: selection.status === 'season-complete',
      case: null as PublicCase | null,
      community: EMPTY_COMMUNITY,
      session: null,
      profile: GUEST_PROFILE,
      username: 'guest',
    };
  }

  const community = subredditId
    ? await getCommunityProgress(subredditId, dateKey, false)
    : EMPTY_COMMUNITY;
  const publicCase = toPublicCase(selection.privateCase, false);

  return {
    dateKey,
    msUntilTomorrow,
    seasonDay: selection.dayIndex + 1,
    seasonComplete: false,
    case: publicCase,
    community,
    session: null,
    profile: GUEST_PROFILE,
    username: 'guest',
  };
}
