import type { Case006ExperimentState, GameAction, PublicScene } from '../../../shared/simulation.js';
import type { SessionState } from '../../../shared/types.js';
import { addObservation, borderWalls, bump, type CaseHandler } from './common.js';

const OBS = {
  E1: 'c6-beacon',
  E2: 'c6-strata',
  E3: 'c6-power',
  E4: 'c6-chart',
  E5: 'c6-wind',
} as const;

export const CASE006_SCENE: PublicScene = {
  caseId: 'case-006-lighthouse',
  episode: 6,
  title: 'The Lighthouse Beneath the Desert',
  width: 18,
  height: 14,
  tileSize: 32,
  spawn: { x: 2, y: 11 },
  walls: [...borderWalls(18, 14), { x: 6, y: 3, w: 1, h: 6 }, { x: 11, y: 8, w: 4, h: 1 }],
  stations: [
    { id: 'beacon', label: 'Beacon photo', kind: 'inspect', x: 4, y: 5, w: 1, h: 1, hint: 'Repeating pulse under sand.' },
    { id: 'survey', label: 'Survey overlay', kind: 'inspect', x: 8, y: 4, w: 1, h: 1, hint: 'Buried conduit path.' },
    { id: 'sensor', label: 'Energy sensor', kind: 'terminal', x: 12, y: 4, w: 1, h: 1, hint: 'Stored source + relay.' },
    { id: 'chart', label: 'Historical chart', kind: 'inspect', x: 14, y: 6, w: 1, h: 1, hint: 'Vanished inland sea.' },
    { id: 'rig', label: 'Safe test rig', kind: 'experiment', x: 12, y: 9, w: 2, h: 2, hint: 'Route A→C→B and isolate source.' },
    { id: 'tavi', label: 'Tavi Noor', kind: 'npc', x: 15, y: 10, w: 1, h: 1, hint: 'Only one route wakes the pulse.' },
  ],
  briefing: 'A buried lighthouse pulses with no visible feed. Trace the safe path.',
  objective: 'Connect A→C→B, then isolate the stored source.',
  experimentPanel: 'relay',
};

function def(): Case006ExperimentState {
  return {
    route: 'none',
    sourceOnline: true,
    recordedRoute: false,
    recordedIsolation: false,
  };
}

function ensure(session: SessionState): SessionState {
  return {
    ...session,
    revision: session.revision ?? 0,
    phase: session.phase ?? 'briefing',
    verifiedObservations: session.verifiedObservations ?? [],
    completedExperiments: session.completedExperiments ?? [],
    experimentState: {
      ...def(),
      ...(session.experimentState as Case006ExperimentState | undefined),
    },
    lastMessage: session.lastMessage ?? null,
  };
}

function apply(session: SessionState, action: GameAction): { session: SessionState; toast: string | null } {
  let next = ensure(session);
  if (next.status !== 'active') return { session: next, toast: 'Investigation closed.' };

  switch (action.type) {
    case 'BEGIN_BRIEFING':
    case 'DISMISS_BRIEFING':
      return { session: bump(next, { phase: 'explore' }), toast: 'Survey the dunes, then route the safe rig.' };
    case 'INSPECT_STATION': {
      const map: Record<string, [string, string, string]> = {
        beacon: ['E1', OBS.E1, 'E1: repeating beacon pulse observed.'],
        survey: ['E2', OBS.E2, 'E2: survey shows a buried conduit path.'],
        sensor: ['E3', OBS.E3, 'E3: stored source connects to the relay.'],
        chart: ['E4', OBS.E4, 'E4: chart places an older shoreline here.'],
        rig: ['', '', 'Test rig ready. Try routes, then isolate the source.'],
        tavi: ['', '', 'Tavi: “A→C→B. Anything else is a dead spur.”'],
      };
      const entry = map[action.stationId];
      if (!entry) return { session: next, toast: 'Unknown station.' };
      next = bump(next, { phase: 'explore' });
      if (entry[0]) next = addObservation(next, entry[0], entry[1]);
      return { session: next, toast: entry[2] };
    }
    case 'SET_RELAY_ROUTE': {
      const experiment = { ...(next.experimentState as Case006ExperimentState), route: action.route };
      next = bump(next, { experimentState: experiment });
      const pulse = action.route === 'ACB' && experiment.sourceOnline;
      return {
        session: next,
        toast: pulse ? 'Route A→C→B online — pulse reproduces.' : 'No valid pulse on this route/source state.',
      };
    }
    case 'SET_SOURCE': {
      const experiment = { ...(next.experimentState as Case006ExperimentState), sourceOnline: action.online };
      next = bump(next, { experimentState: experiment });
      return {
        session: next,
        toast: action.online ? 'Stored source restored.' : 'Stored source isolated — pulse stops.',
      };
    }
    case 'RECORD_RELAY_OBSERVATION': {
      const experiment = { ...(next.experimentState as Case006ExperimentState) };
      if (experiment.route === 'ACB' && experiment.sourceOnline) experiment.recordedRoute = true;
      if (experiment.route === 'ACB' && !experiment.sourceOnline) experiment.recordedIsolation = true;
      next = bump(next, { experimentState: experiment });
      if (experiment.recordedRoute && experiment.recordedIsolation) {
        next = addObservation(next, 'E5', OBS.E5);
        next = {
          ...next,
          completedExperiments: [...new Set([...(next.completedExperiments ?? []), 'relay-compare'])],
        };
        return { session: next, toast: 'E5 verified: pulse needs stored energy on the A→C→B path.' };
      }
      return {
        session: next,
        toast:
          'Record both: (1) ACB with source on, (2) ACB with source isolated. Current flags incomplete.',
      };
    }
    case 'RESET_EXPERIMENT':
      return { session: bump(next, { experimentState: def() }), toast: 'Relay rig reset.' };
    case 'OPEN_DEDUCE':
      return { session: bump(next, { phase: 'deduce' }), toast: null };
    default:
      return { session: next, toast: 'Action not used in this case.' };
  }
}

export const case006Handler: CaseHandler = {
  caseId: 'case-006-lighthouse',
  scene: CASE006_SCENE,
  ensure,
  apply,
};
