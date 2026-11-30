import { COMMUNITY_INSPECT_REQUIREMENT } from '../../../shared/constants.js';
import type { CommunityProgress, PublicCase, SessionState } from '../../../shared/types.js';
import type {
  GameAction,
  PublicScene,
  SimulationSessionView,
} from '../../../shared/simulation.js';
import {
  getCommunityProgress,
  tryAddCommunityCredit,
} from '../../community/progress.js';
import { selectDailyCase } from '../../content/daily.js';
import { getPrivateCaseByEpisode, toPublicCase } from '../../content/library.js';
import {
  loadPlayerProfile,
  savePlayerProfile,
  unlockAchievements,
} from '../../persistence/player.js';
import { createSession, loadSession, saveSession } from '../session.js';
import { buildView } from './common.js';
import {
  applySimulationAction,
  ensureSimulationSession,
  getHandler,
  getScene,
  listSimulationCaseIds,
} from './registry.js';

export type SimulationIdentity = {
  userId: string;
  username: string;
  subredditId: string;
  subredditName?: string;
};

function emptySim(session: SessionState): SimulationSessionView {
  return {
    phase: session.status === 'active' ? 'explore' : 'result',
    verifiedObservations: session.verifiedObservations ?? [],
    completedExperiments: session.completedExperiments ?? [],
    experimentState: session.experimentState ?? {},
    canDeduce: false,
    objective: 'Interactive scene unavailable.',
    lastMessage: null,
    experimentPanel: null,
  };
}

export async function getSimulationPayload(identity: SimulationIdentity): Promise<{
  session: SessionState;
  simulation: SimulationSessionView;
  scene: PublicScene | null;
  community: CommunityProgress;
  casePublic: PublicCase | null;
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

  const community = await getCommunityProgress(
    identity.subredditId,
    selection.dateKey,
    session.status !== 'active'
  );

  const handler = getHandler(session.caseId);
  if (!handler) {
    return {
      session,
      simulation: emptySim(session),
      scene: null,
      community,
      casePublic: toPublicCase(selection.privateCase, community.unlocked),
    };
  }

  session = ensureSimulationSession(session);
  await saveSession(
    identity.subredditId,
    selection.dateKey,
    identity.userId,
    session
  );

  const privateCase =
    getPrivateCaseByEpisode(handler.scene.episode) ?? selection.privateCase;

  return {
    session,
    simulation: buildView(session, handler.scene, session.lastMessage ?? null),
    scene: handler.scene,
    community,
    casePublic: toPublicCase(privateCase, community.unlocked),
  };
}

export async function applyGameAction(
  identity: SimulationIdentity,
  action: GameAction,
  expectedRevision: number
): Promise<{
  session: SessionState;
  simulation: SimulationSessionView;
  scene: PublicScene | null;
  community: CommunityProgress;
  contributionMessage: string | null;
  toast: string | null;
  revision: number;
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

  if (!getHandler(session.caseId)) {
    return { error: 'Interactive simulation is not available for this case.' };
  }

  session = ensureSimulationSession(session);
  if ((session.revision ?? 0) !== expectedRevision) {
    return {
      error: `Revision mismatch (client ${expectedRevision}, server ${session.revision ?? 0}). Refresh and retry.`,
    };
  }

  const applied = applySimulationAction(session, action);
  if (!applied) {
    return { error: 'Simulation handler missing.' };
  }

  let nextSession = applied.session;
  let contributionMessage: string | null = null;

  if (
    !nextSession.contributed &&
    (nextSession.inspectedClueIds?.length ?? 0) >= COMMUNITY_INSPECT_REQUIREMENT
  ) {
    const credit = await tryAddCommunityCredit(
      identity.subredditId,
      selection.dateKey,
      identity.userId
    );
    if (credit.added) {
      nextSession = { ...nextSession, contributed: true };
      contributionMessage = 'Investigation credit added to the Reality Signal.';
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
      nextSession = { ...nextSession, contributed: true };
      contributionMessage = 'You already contributed to today’s Reality Signal.';
    }
  }

  await saveSession(
    identity.subredditId,
    selection.dateKey,
    identity.userId,
    nextSession
  );

  const community = await getCommunityProgress(
    identity.subredditId,
    selection.dateKey,
    nextSession.status !== 'active'
  );

  return {
    session: nextSession,
    simulation: buildView(nextSession, applied.scene, applied.toast),
    scene: applied.scene,
    community,
    contributionMessage,
    toast: applied.toast,
    revision: nextSession.revision ?? 0,
  };
}

export async function startPracticeEpisode(
  identity: SimulationIdentity,
  episode: number
): Promise<{
  session: SessionState;
  simulation: SimulationSessionView;
  scene: PublicScene;
  community: CommunityProgress;
  casePublic: PublicCase;
} | { error: string }> {
  if (!Number.isInteger(episode) || episode < 1 || episode > 7) {
    return { error: 'Episode must be 1–7.' };
  }
  const privateCase = getPrivateCaseByEpisode(episode);
  if (!privateCase || !getHandler(privateCase.caseId)) {
    return { error: 'Interactive practice unavailable for that episode.' };
  }

  const selection = selectDailyCase();
  if (selection.status !== 'active') {
    return { error: 'Daily rotation inactive.' };
  }

  const session = ensureSimulationSession({
    ...createSession(privateCase.caseId, selection.dateKey),
    phase: 'briefing',
  });

  await saveSession(
    identity.subredditId,
    selection.dateKey,
    identity.userId,
    session
  );

  const community = await getCommunityProgress(
    identity.subredditId,
    selection.dateKey,
    false
  );
  const scene = getScene(privateCase.caseId)!;

  return {
    session,
    simulation: buildView(
      session,
      scene,
      `Practice mode: Case ${String(episode).padStart(3, '0')}`
    ),
    scene,
    community,
    casePublic: toPublicCase(privateCase, community.unlocked),
  };
}

export { listSimulationCaseIds };
