import { Hono } from 'hono';
import type {
  ArchiveResponse,
  CommunityResponse,
  DeductionRequest,
  ErrorResponse,
  InspectEvidenceRequest,
  InspectEvidenceResponse,
  PinEvidenceRequest,
  PinEvidenceResponse,
  ProfileResponse,
  SimulationBootstrapResponse,
  GameActionRequest,
  GameActionResponse,
  ResultResponse,
  ShareResponse,
  StartResponse,
  TodayResponse,
} from '../../shared/api.js';
import { getCommunityProgress } from '../community/progress.js';
import { selectDailyCase } from '../content/daily.js';
import { buildShareText } from '../game/deduction.js';
import {
  getArchivePayload,
  getResultPayload,
  getTodayPayload,
  inspectEvidence,
  resolveIdentity,
  startInvestigation,
  submitDeduction,
  updatePinnedEvidence,
} from '../game/service.js';
import { getPublicTodayPreview } from '../game/publicToday.js';
import { context } from '@devvit/web/server';
import { loadPlayerProfile } from '../persistence/player.js';
import { loadSession } from '../game/session.js';
import { getPrivateCaseById } from '../content/library.js';
import {
  applyGameAction,
  getSimulationPayload,
  listSimulationCaseIds,
  startPracticeEpisode,
} from '../game/simulation/service.js';

export const api = new Hono();

api.get('/game/today', async (c) => {
  const identity = await resolveIdentity();
  if (!identity) {
    // Splash must still render today’s case for feed viewers / judges.
    const preview = await getPublicTodayPreview(context.subredditId);
    return c.json<TodayResponse>({ status: 'ok', ...preview });
  }

  const payload = await getTodayPayload(identity);
  return c.json<TodayResponse>({ status: 'ok', ...payload });
});

api.post('/game/start', async (c) => {
  const identity = await resolveIdentity();
  if (!identity) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Reddit identity required.' },
      401
    );
  }

  const result = await startInvestigation(identity);
  if ('error' in result) {
    return c.json<ErrorResponse>({ status: 'error', message: result.error }, 400);
  }

  return c.json<StartResponse>({ status: 'ok', ...result });
});

api.post('/game/evidence', async (c) => {
  const identity = await resolveIdentity();
  if (!identity) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Reddit identity required.' },
      401
    );
  }

  const body = await c.req.json<InspectEvidenceRequest>();
  if (!body?.clueId || typeof body.clueId !== 'string') {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'clueId is required.' },
      400
    );
  }

  const result = await inspectEvidence(identity, body.clueId);
  if ('error' in result) {
    return c.json<ErrorResponse>({ status: 'error', message: result.error }, 400);
  }

  return c.json<InspectEvidenceResponse>({ status: 'ok', ...result });
});

api.get('/game/simulation', async (c) => {
  const identity = await resolveIdentity();
  if (!identity) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Reddit identity required.' },
      401
    );
  }

  const result = await getSimulationPayload(identity);
  if ('error' in result) {
    return c.json<ErrorResponse>({ status: 'error', message: result.error }, 400);
  }

  const today = await getTodayPayload(identity);
  return c.json<SimulationBootstrapResponse>({
    status: 'ok',
    session: result.session,
    simulation: result.simulation,
    scene: result.scene,
    community: result.community,
    case: result.casePublic ?? today.case,
    profile: today.profile,
    practiceEpisodes: listSimulationCaseIds().map((_, index) => index + 1),
  });
});

api.post('/game/practice', async (c) => {
  const identity = await resolveIdentity();
  if (!identity) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Reddit identity required.' },
      401
    );
  }
  const body = await c.req.json<{ episode?: number }>();
  const episode = Number(body?.episode);
  const result = await startPracticeEpisode(identity, episode);
  if ('error' in result) {
    return c.json<ErrorResponse>({ status: 'error', message: result.error }, 400);
  }
  const today = await getTodayPayload(identity);
  return c.json<SimulationBootstrapResponse>({
    status: 'ok',
    session: result.session,
    simulation: result.simulation,
    scene: result.scene,
    community: result.community,
    case: result.casePublic,
    profile: today.profile,
    practiceEpisodes: listSimulationCaseIds().map((_, index) => index + 1),
  });
});

api.post('/game/action', async (c) => {
  const identity = await resolveIdentity();
  if (!identity) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Reddit identity required.' },
      401
    );
  }

  const body = await c.req.json<GameActionRequest>();
  if (!body?.action || typeof body.clientActionId !== 'string') {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'action and clientActionId are required.' },
      400
    );
  }

  const result = await applyGameAction(
    identity,
    body.action,
    Number(body.expectedRevision ?? 0)
  );
  if ('error' in result) {
    return c.json<ErrorResponse>({ status: 'error', message: result.error }, 400);
  }

  return c.json<GameActionResponse>({
    status: 'ok',
    revision: result.revision,
    session: result.session,
    simulation: result.simulation,
    scene: result.scene,
    community: result.community,
    contributionMessage: result.contributionMessage,
    toast: result.toast,
  });
});

api.post('/game/pins', async (c) => {
  const identity = await resolveIdentity();
  if (!identity) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Reddit identity required.' },
      401
    );
  }

  const body = await c.req.json<PinEvidenceRequest>();
  if (!Array.isArray(body?.clueIds)) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'clueIds array is required.' },
      400
    );
  }

  const result = await updatePinnedEvidence(
    identity,
    body.clueIds.filter((id): id is string => typeof id === 'string')
  );
  if ('error' in result) {
    return c.json<ErrorResponse>({ status: 'error', message: result.error }, 400);
  }

  return c.json<PinEvidenceResponse>({ status: 'ok', ...result });
});

api.post('/game/deduction', async (c) => {
  const identity = await resolveIdentity();
  if (!identity) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Reddit identity required.' },
      401
    );
  }

  const body = await c.req.json<DeductionRequest>();
  if (
    !body?.hypothesisId ||
    !Array.isArray(body.evidenceIds) ||
    body.evidenceIds.length !== 2
  ) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'hypothesisId and two evidenceIds are required.',
      },
      400
    );
  }

  const evidenceA = body.evidenceIds[0];
  const evidenceB = body.evidenceIds[1];
  if (!evidenceA || !evidenceB) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'hypothesisId and two evidenceIds are required.',
      },
      400
    );
  }

  const result = await submitDeduction(identity, body.hypothesisId, [
    evidenceA,
    evidenceB,
  ]);

  if ('error' in result) {
    return c.json<ErrorResponse>(
      { status: 'error', message: String(result.error) },
      400
    );
  }

  return c.json({ status: 'ok' as const, ...result });
});

api.get('/game/result', async (c) => {
  const identity = await resolveIdentity();
  if (!identity) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Reddit identity required.' },
      401
    );
  }

  const result = await getResultPayload(identity);
  if ('error' in result) {
    return c.json<ErrorResponse>(
      { status: 'error', message: String(result.error) },
      400
    );
  }

  return c.json<ResultResponse>(result);
});

api.get('/community/progress', async (c) => {
  const identity = await resolveIdentity();
  if (!identity) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Reddit identity required.' },
      401
    );
  }

  const selection = selectDailyCase();
  const session = await loadSession(
    identity.subredditId,
    selection.dateKey,
    identity.userId
  );
  const community = await getCommunityProgress(
    identity.subredditId,
    selection.dateKey,
    session?.status === 'solved' || session?.status === 'failed'
  );

  return c.json<CommunityResponse>({ status: 'ok', community });
});

api.get('/player/profile', async (c) => {
  const identity = await resolveIdentity();
  if (!identity) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Reddit identity required.' },
      401
    );
  }

  const profile = await loadPlayerProfile(
    identity.subredditId,
    identity.userId,
    identity.username
  );
  return c.json<ProfileResponse>({ status: 'ok', profile });
});

api.get('/archive', async (c) => {
  const identity = await resolveIdentity();
  if (!identity) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Reddit identity required.' },
      401
    );
  }

  const payload = await getArchivePayload(identity);
  return c.json<ArchiveResponse>({ status: 'ok', ...payload });
});

api.post('/share', async (c) => {
  const identity = await resolveIdentity();
  if (!identity) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Reddit identity required.' },
      401
    );
  }

  const today = await getTodayPayload(identity);
  if (!today.session || today.session.status === 'active' || !today.case) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Complete today’s case before sharing.' },
      400
    );
  }

  const privateCase = getPrivateCaseById(today.case.caseId);
  if (!privateCase) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Case unavailable.' },
      400
    );
  }

  const shareText = buildShareText({
    episode: privateCase.episode,
    status: today.session.status,
    attempts: today.session.attemptNumber,
    score: today.session.score,
    evidenceCount: today.session.inspectedClueIds.length,
    streak: today.profile.currentStreak,
  });

  return c.json<ShareResponse>({ status: 'ok', shareText });
});
