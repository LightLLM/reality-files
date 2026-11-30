import type { Case007ExperimentState, GameAction, PublicScene } from '../../../shared/simulation.js';
import type { SessionState } from '../../../shared/types.js';
import { addObservation, borderWalls, bump, type CaseHandler } from './common.js';

const OBS = {
  E1: 'c7-hands',
  E2: 'c7-digits',
  E3: 'c7-spec',
  E4: 'c7-target',
  E5: 'c7-sync',
} as const;

export const CASE007_SCENE: PublicScene = {
  caseId: 'case-007-clock',
  episode: 7,
  title: 'The Clock That Counted Backward',
  width: 18,
  height: 14,
  tileSize: 32,
  spawn: { x: 2, y: 11 },
  walls: [...borderWalls(18, 14), { x: 7, y: 2, w: 1, h: 7 }, { x: 12, y: 8, w: 3, h: 1 }],
  stations: [
    { id: 'testclock', label: 'Test clock', kind: 'inspect', x: 4, y: 5, w: 1, h: 1, hint: 'Counts backward under fault.' },
    { id: 'reference', label: 'Reference clock', kind: 'inspect', x: 6, y: 4, w: 1, h: 1, hint: 'Always advances +1.' },
    { id: 'diag', label: 'Diagnostic log', kind: 'terminal', x: 11, y: 3, w: 1, h: 1, hint: '−1 test parameter.' },
    { id: 'graph', label: 'Route graph', kind: 'inspect', x: 14, y: 5, w: 1, h: 1, hint: 'Diagnostic output → actuator.' },
    { id: 'hub', label: 'Isolated hub rig', kind: 'experiment', x: 12, y: 9, w: 2, h: 2, hint: 'Faulty vs corrected routing ticks.' },
    { id: 'node7', label: 'NODE-7', kind: 'npc', x: 15, y: 10, w: 1, h: 1, hint: 'Contradiction detected. Good.' },
  ],
  briefing: 'One clock reverses while another advances. Fix routing on the safe rig first.',
  objective: 'Compare three ticks in faulty and corrected routing modes.',
  experimentPanel: 'routing',
};

function def(): Case007ExperimentState {
  return {
    routing: 'faulty',
    ticksFaulty: 0,
    ticksCorrected: 0,
    recordedFaulty: false,
    recordedCorrected: false,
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
      ...(session.experimentState as Case007ExperimentState | undefined),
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
      return { session: bump(next, { phase: 'explore' }), toast: 'Inspect the hub, then run routing ticks.' };
    case 'INSPECT_STATION': {
      const map: Record<string, [string, string, string]> = {
        testclock: ['E1', OBS.E1, 'E1: test clock reverses while reference advances.'],
        reference: ['E2', OBS.E2, 'E2: reference always advances +1 per tick.'],
        diag: ['E3', OBS.E3, 'E3: diagnostic log shows a −1 test parameter.'],
        graph: ['E4', OBS.E4, 'E4: route graph links diagnostic output to the actuator.'],
        hub: ['', '', 'Hub rig ready. Advance ticks in both routing modes.'],
        node7: ['', '', 'NODE-7: “Separate diagnostic sinks from actuators.”'],
      };
      const entry = map[action.stationId];
      if (!entry) return { session: next, toast: 'Unknown station.' };
      next = bump(next, { phase: 'explore' });
      if (entry[0]) next = addObservation(next, entry[0], entry[1]);
      return { session: next, toast: entry[2] };
    }
    case 'SET_CLOCK_ROUTING': {
      const experiment = { ...(next.experimentState as Case007ExperimentState), routing: action.routing };
      next = bump(next, { experimentState: experiment });
      return {
        session: next,
        toast: action.routing === 'faulty' ? 'Faulty routing selected (−1 into actuator).' : 'Corrected routing — diagnostic sinks only.',
      };
    }
    case 'ADVANCE_TICK': {
      const experiment = { ...(next.experimentState as Case007ExperimentState) };
      if (experiment.routing === 'faulty') experiment.ticksFaulty += 1;
      else experiment.ticksCorrected += 1;
      next = bump(next, { experimentState: experiment });
      return {
        session: next,
        toast:
          experiment.routing === 'faulty'
            ? `Faulty tick ${experiment.ticksFaulty}: test clock −1, reference +1.`
            : `Corrected tick ${experiment.ticksCorrected}: both clocks +1.`,
      };
    }
    case 'RECORD_ROUTING_OBSERVATION': {
      const experiment = { ...(next.experimentState as Case007ExperimentState) };
      if (experiment.routing === 'faulty' && experiment.ticksFaulty >= 3) experiment.recordedFaulty = true;
      if (experiment.routing === 'corrected' && experiment.ticksCorrected >= 3) experiment.recordedCorrected = true;
      next = bump(next, { experimentState: experiment });
      if (experiment.recordedFaulty && experiment.recordedCorrected) {
        next = addObservation(next, 'E5', OBS.E5);
        next = {
          ...next,
          completedExperiments: [...new Set([...(next.completedExperiments ?? []), 'routing-compare'])],
        };
        return { session: next, toast: 'E5 verified: fault only appears under incorrect diagnostic routing.' };
      }
      return {
        session: next,
        toast: 'Need ≥3 ticks recorded in BOTH faulty and corrected modes.',
      };
    }
    case 'RESET_EXPERIMENT':
      return { session: bump(next, { experimentState: def() }), toast: 'Hub rig reset.' };
    case 'OPEN_DEDUCE':
      return { session: bump(next, { phase: 'deduce' }), toast: null };
    default:
      return { session: next, toast: 'Action not used in this case.' };
  }
}

export const case007Handler: CaseHandler = {
  caseId: 'case-007-clock',
  scene: CASE007_SCENE,
  ensure,
  apply,
};
