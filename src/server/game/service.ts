import { context, reddit } from '@devvit/web/server';
import {
  COMMUNITY_INSPECT_REQUIREMENT,
  LAUNCH_DATE_UTC,
  TOTAL_LAUNCH_CASES,
} from '../../shared/constants.js';
import type {
  CommunityProgress,
  PublicCase,
  SessionState,
} from '../../shared/types.js';
import {
  getCommunityProgress,
  recordCommunityCompletion,
  tryAddCommunityCredit,
} from '../community/progress.js';
import {
  getMsUntilTomorrowUtc,
  isReleasedEpisode,
  selectDailyCase,
} from '../content/daily.js';
import {
  getAllPrivateCases,
  getPrivateCaseById,
  toPublicCase,
} from '../content/library.js';
import {
  applyCompletionToProfile,
  loadPlayerProfile,
  savePlayerProfile,
  unlockAchievements,
} from '../persistence/player.js';
import { calculateScore } from '../scoring/score.js';
import { buildShareText, evaluateDeduction } from './deduction.js';
import {
  createSession,
  hasStoredResult,
  loadSession,
  markResultStored,
  saveSession,
} from './session.js';

export type RequestIdentity = {
  userId: string;
  username: string;
  subredditId: string;
  subredditName: string | undefined;
};

export async function resolveIdentity(): Promise<RequestIdentity | null> {
  const userId = context.userId;
  const subredditId = context.subredditId;
  if (!userId || !subredditId) {
    return null;
  }

  const username = (await reddit.getCurrentUsername()) ?? 'investigator';

  return {
    userId,
    username,
    subredditId,
    subredditName: context.subredditName,
  };
}

export async function getTodayPayload(identity: RequestIdentity) {
  const selection = selectDailyCase();
  const profile = await loadPlayerProfile(
    identity.subredditId,
    identity.userId,
    identity.username
  );

  if (selection.status !== 'active') {
    const community = await getCommunityProgress(
      identity.subredditId,
      selection.dateKey,
      false
    );
    return {
      dateKey: selection.dateKey,
      msUntilTomorrow: getMsUntilTomorrowUtc(),
      seasonDay:
        selection.status === 'season-complete' ? TOTAL_LAUNCH_CASES : 0,
      seasonComplete: selection.status === 'season-complete',
      case: null as PublicCase | null,
      community,
      session: null as SessionState | null,
      profile,
      username: identity.username,
    };
  }

  const session = await loadSession(
    identity.subredditId,
    selection.dateKey,
    identity.userId
  );
  const revealRates = session?.status === 'solved' || session?.status === 'failed';
  const community = await getCommunityProgress(
    identity.subredditId,
    selection.dateKey,
    Boolean(revealRates)
  );
  const publicCase = toPublicCase(selection.privateCase, community.unlocked);

  return {
    dateKey: selection.dateKey,
    msUntilTomorrow: getMsUntilTomorrowUtc(),
    seasonDay: selection.dayIndex + 1,
    seasonComplete: false,
    case: publicCase,
    community,
    session,
    profile,
    username: identity.username,
  };
}

export async function startInvestigation(identity: RequestIdentity): Promise<{
  session: SessionState;
  case: PublicCase;
  community: CommunityProgress;
} | { error: string }> {
  const selection = selectDailyCase();
  if (selection.status !== 'active') {
    return { error: 'No active daily case is available.' };
  }

  let session = await loadSession(
    identity.subredditId,
    selection.dateKey,
    identity.userId
  );
  if (!session) {
    session = createSession(selection.privateCase.caseId, selection.dateKey);
    await saveSession(
      identity.subredditId,
      selection.dateKey,
      identity.userId,
      session
    );
  }

  const community = await getCommunityProgress(
    identity.subredditId,
    selection.dateKey,
    session.status !== 'active'
  );

  return {
    session,
    case: toPublicCase(selection.privateCase, community.unlocked),
    community,
  };
}

export async function inspectEvidence(
  identity: RequestIdentity,
  clueId: string
): Promise<{
  session: SessionState;
  community: CommunityProgress;
  contributed: boolean;
  contributionMessage: string | null;
} | { error: string }> {
  const selection = selectDailyCase();
  if (selection.status !== 'active') {
    return { error: 'No active daily case is available.' };
  }

  let session = await loadSession(
    identity.subredditId,
    selection.dateKey,
    identity.userId
  );
  if (!session) {
    session = createSession(selection.privateCase.caseId, selection.dateKey);
  }

  if (!selection.privateCase.clues.some((clue) => clue.id === clueId)) {
    return { error: 'Unknown evidence card.' };
  }

  if (!session.inspectedClueIds.includes(clueId)) {
    session = {
      ...session,
      inspectedClueIds: [...session.inspectedClueIds, clueId],
    };
  }

  let contributed = false;
  let contributionMessage: string | null = null;

  if (
    !session.contributed &&
    session.inspectedClueIds.length >= COMMUNITY_INSPECT_REQUIREMENT
  ) {
    const credit = await tryAddCommunityCredit(
      identity.subredditId,
      selection.dateKey,
      identity.userId
    );
    if (credit.added) {
      session = { ...session, contributed: true };
      contributed = true;
      contributionMessage =
        'Investigation credit added to the Reality Signal.';

      const profile = await loadPlayerProfile(
        identity.subredditId,
        identity.userId,
        identity.username
      );
      profile.communityContributions += 1;
      unlockAchievements(profile, {
        solved: false,
        firstAttempt: false,
        contributed: true,
      });
      await savePlayerProfile(identity.subredditId, identity.userId, profile);
    } else {
      session = { ...session, contributed: true };
      contributionMessage = 'You already contributed to today’s Reality Signal.';
    }
  }

  await saveSession(
    identity.subredditId,
    selection.dateKey,
    identity.userId,
    session
  );

  const community = await getCommunityProgress(
    identity.subredditId,
    selection.dateKey,
    session.status !== 'active'
  );

  return { session, community, contributed, contributionMessage };
}

export async function updatePinnedEvidence(
  identity: RequestIdentity,
  clueIds: string[]
): Promise<{ session: SessionState } | { error: string }> {
  const selection = selectDailyCase();
  if (selection.status !== 'active') {
    return { error: 'No active daily case is available.' };
  }

  const session = await loadSession(
    identity.subredditId,
    selection.dateKey,
    identity.userId
  );
  if (!session) {
    return { error: 'Start the investigation before pinning evidence.' };
  }
  if (session.status !== 'active') {
    return { error: 'This investigation is already closed.' };
  }

  const unique = [...new Set(clueIds)].slice(0, 2);
  const validIds = new Set(selection.privateCase.clues.map((clue) => clue.id));
  if (unique.some((id) => !validIds.has(id))) {
    return { error: 'Unknown evidence card.' };
  }

  const next: SessionState = {
    ...session,
    selectedClueIds: unique,
  };
  await saveSession(
    identity.subredditId,
    selection.dateKey,
    identity.userId,
    next
  );
  return { session: next };
}

export async function submitDeduction(
  identity: RequestIdentity,
  hypothesisId: string,
  evidenceIds: [string, string]
) {
  const selection = selectDailyCase();
  if (selection.status !== 'active') {
    return { error: 'No active daily case is available.' };
  }

  const session = await loadSession(
    identity.subredditId,
    selection.dateKey,
    identity.userId
  );
  if (!session) {
    return { error: 'Start the investigation before submitting a deduction.' };
  }

  if (session.caseId !== selection.privateCase.caseId) {
    return { error: 'Session case mismatch.' };
  }

  const evaluated = evaluateDeduction(
    selection.privateCase,
    session,
    hypothesisId,
    evidenceIds
  );

  let profile = await loadPlayerProfile(
    identity.subredditId,
    identity.userId,
    identity.username
  );
  let achievementsUnlocked: string[] = [];

  if (
    evaluated.session.status !== 'active' &&
    session.status === 'active'
  ) {
    const firstWrite = await markResultStored(
      identity.subredditId,
      selection.dateKey,
      identity.userId,
      {
        status: evaluated.session.status,
        score: evaluated.session.score,
        attempts: evaluated.session.attemptNumber,
      }
    );

    if (firstWrite) {
      profile = applyCompletionToProfile(profile, {
        solved: evaluated.session.status === 'solved',
        score: evaluated.session.score,
        attemptNumber: evaluated.session.attemptNumber,
        previousDateKey: profile.lastCompletedDateKey,
        currentDateKey: selection.dateKey,
        alreadyCompletedToday: false,
      });
      profile.lastCompletedDateKey = selection.dateKey;
      achievementsUnlocked = unlockAchievements(profile, {
        solved: evaluated.session.status === 'solved',
        firstAttempt: evaluated.session.attemptNumber === 1,
        contributed: evaluated.session.contributed,
      });
      await savePlayerProfile(identity.subredditId, identity.userId, profile);
      await recordCommunityCompletion(
        identity.subredditId,
        selection.dateKey,
        {
          solved: evaluated.session.status === 'solved',
          firstAttempt: evaluated.session.attemptNumber === 1,
        }
      );
    }
  }

  await saveSession(
    identity.subredditId,
    selection.dateKey,
    identity.userId,
    evaluated.session
  );

  const community = await getCommunityProgress(
    identity.subredditId,
    selection.dateKey,
    evaluated.session.status !== 'active'
  );

  const communityBonus =
    evaluated.session.status !== 'active' && community.unlocked
      ? {
          ...selection.privateCase.communityClue,
          unlocked: true,
        }
      : evaluated.session.status !== 'active'
        ? {
            id: selection.privateCase.communityClue.id,
            title: 'Supplemental Signal',
            summary: 'Still accumulating community investigators.',
            detail: 'Optional supplemental evidence unlocks when the Reality Signal stabilizes.',
            visual: selection.privateCase.communityClue.visual,
            alt: 'Locked community clue',
            unlocked: false,
          }
        : null;

  const shareText =
    evaluated.session.status !== 'active'
      ? buildShareText({
          episode: selection.privateCase.episode,
          status: evaluated.session.status,
          attempts: evaluated.session.attemptNumber,
          score: evaluated.session.score,
          evidenceCount: evaluated.session.inspectedClueIds.length,
          streak: profile.currentStreak,
        })
      : null;

  return {
    ...evaluated.result,
    communityBonus,
    shareText,
    achievementsUnlocked,
    session: evaluated.session,
    community,
    profile,
  };
}

export async function getResultPayload(identity: RequestIdentity) {
  const today = await getTodayPayload(identity);
  if (!today.case || !today.session) {
    return { error: 'No result available.' };
  }

  if (today.session.status === 'active') {
    return {
      status: 'ok' as const,
      session: today.session,
      case: today.case,
      community: today.community,
      profile: today.profile,
      explanation: null,
      reconstruction: null,
      rejectedAlternatives: null,
      shareText: null,
      score: today.session.score,
      breakdown: null,
    };
  }

  const privateCase = getPrivateCaseById(today.case.caseId);
  if (!privateCase) {
    return { error: 'Case missing.' };
  }

  const breakdown =
    today.session.status === 'solved'
      ? calculateScore(today.session.attemptNumber)
      : null;

  return {
    status: 'ok' as const,
    session: today.session,
    case: today.case,
    community: today.community,
    profile: today.profile,
    explanation: privateCase.explanation,
    reconstruction: privateCase.reconstruction,
    rejectedAlternatives: privateCase.hypotheses
      .filter((hypothesis) => hypothesis.id !== privateCase.correctHypothesisId)
      .map((hypothesis) => `${hypothesis.label}. ${hypothesis.rejectReason}`),
    shareText: buildShareText({
      episode: privateCase.episode,
      status: today.session.status,
      attempts: today.session.attemptNumber,
      score: today.session.score,
      evidenceCount: today.session.inspectedClueIds.length,
      streak: today.profile.currentStreak,
    }),
    score: today.session.score,
    breakdown,
  };
}

export async function getArchivePayload(identity: RequestIdentity) {
  const selection = selectDailyCase();

  const launch = Date.parse(`${LAUNCH_DATE_UTC}T00:00:00.000Z`);
  const entries = await Promise.all(
    getAllPrivateCases().map(async (entry) => {
      const dayOffset = entry.episode - 1;
      const dateKey = new Date(launch + dayOffset * 86_400_000).toISOString().slice(0, 10);
      const released = isReleasedEpisode(entry.episode);
      const completed =
        released &&
        (await hasStoredResult(identity.subredditId, dateKey, identity.userId));
      return {
        caseId: entry.caseId,
        episode: entry.episode,
        title: entry.title,
        dateKey,
        released,
        completed,
      };
    })
  );

  return {
    entries,
    seasonDay:
      selection.status === 'active'
        ? selection.dayIndex + 1
        : selection.status === 'season-complete'
          ? TOTAL_LAUNCH_CASES
          : 0,
    seasonComplete: selection.status === 'season-complete',
  };
}
