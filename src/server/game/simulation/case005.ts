import type { Case005ExperimentState, GameAction, PublicScene } from '../../../shared/simulation.js';
import type { SessionState } from '../../../shared/types.js';
import { addObservation, borderWalls, bump, type CaseHandler } from './common.js';

const OBS = {
  E1: 'c5-rx',
  E2: 'c5-clock',
  E3: 'c5-relay',
  E4: 'c5-rehearsal',
  E5: 'c5-tx-plan',
} as const;

export const CASE005_SCENE: PublicScene = {
  caseId: 'case-005-astronaut',
  episode: 5,
  title: "The Astronaut's Duplicate Signal",
  width: 16,
  height: 12,
  tileSize: 32,
  spawn: { x: 2, y: 9 },
  walls: [...borderWalls(16, 12), { x: 7, y: 2, w: 1, h: 6 }],
  stations: [
    { id: 'rx', label: 'Receive log', kind: 'inspect', x: 3, y: 4, w: 1, h: 1, hint: 'Duplicate displayed messages.' },
    { id: 'indep', label: 'Independent log', kind: 'inspect', x: 5, y: 6, w: 1, h: 1, hint: 'Second pulse arrives later.' },
    { id: 'buffer', label: 'Buffer note', kind: 'terminal', x: 10, y: 3, w: 1, h: 1, hint: 'Matching sequence in diagnostic buffer.' },
    { id: 'rehearsal', label: 'Rehearsal take', kind: 'inspect', x: 12, y: 5, w: 1, h: 1, hint: 'Cached self-ID at early stamp.' },
    { id: 'loop', label: 'Loopback rig', kind: 'experiment', x: 11, y: 8, w: 2, h: 2, hint: 'Buffer on vs off with fresh codes.' },
    { id: 'quinn', label: 'Captain Quinn', kind: 'npc', x: 13, y: 8, w: 1, h: 1, hint: 'Send a code nobody could guess twice.' },
  ],
  briefing: 'A second message shares the send timestamp. Future warning — or a buffered replay?',
  objective: 'Compare buffer-on and buffer-off tests with fresh codes.',
  experimentPanel: 'buffer',
};

function def(): Case005ExperimentState {
  return {
    bufferEnabled: true,
    testCode: 'ALPHA',
    recordedOn: false,
    recordedOff: false,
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
      ...(session.experimentState as Case005ExperimentState | undefined),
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
      return { session: bump(next, { phase: 'explore' }), toast: 'Check logs, then run the loopback experiment.' };
    case 'INSPECT_STATION': {
      const map: Record<string, [string, string, string]> = {
        rx: ['E1', OBS.E1, 'E1: duplicate displayed messages.'],
        indep: ['E2', OBS.E2, 'E2: independent receive log shows a later pulse.'],
        buffer: ['E3', OBS.E3, 'E3: diagnostic buffer holds the matching sequence.'],
        rehearsal: ['E4', OBS.E4, 'E4: rehearsal take matches the early stamp.'],
        loop: ['', '', 'Loopback ready. Toggle buffer and send fresh codes.'],
        quinn: ['', '', 'Quinn: “Disable the buffer. Truth has one arrival.”'],
      };
      const entry = map[action.stationId];
      if (!entry) return { session: next, toast: 'Unknown station.' };
      next = bump(next, { phase: 'explore' });
      if (entry[0]) next = addObservation(next, entry[0], entry[1]);
      return { session: next, toast: entry[2] };
    }
    case 'SET_BUFFER': {
      const experiment = {
        ...(next.experimentState as Case005ExperimentState),
        bufferEnabled: action.enabled,
        testCode: action.enabled ? 'BRAVO' : 'CHARLIE',
      };
      next = bump(next, { experimentState: experiment });
      return {
        session: next,
        toast: action.enabled ? 'Buffer ON — expect a delayed duplicate.' : 'Buffer OFF — expect a single arrival.',
      };
    }
    case 'SEND_TEST_CODE': {
      const experiment = next.experimentState as Case005ExperimentState;
      return {
        session: bump(next),
        toast: experiment.bufferEnabled
          ? `Sent ${experiment.testCode}: direct pulse + buffered replay.`
          : `Sent ${experiment.testCode}: single pulse only.`,
      };
    }
    case 'RECORD_BUFFER_OBSERVATION': {
      const experiment = { ...(next.experimentState as Case005ExperimentState) };
      if (experiment.bufferEnabled) experiment.recordedOn = true;
      else experiment.recordedOff = true;
      next = bump(next, { experimentState: experiment });
      if (experiment.recordedOn && experiment.recordedOff) {
        next = addObservation(next, 'E5', OBS.E5);
        next = {
          ...next,
          completedExperiments: [...new Set([...(next.completedExperiments ?? []), 'buffer-compare'])],
        };
        return { session: next, toast: 'E5 verified: duplicate only appears with buffer replay enabled.' };
      }
      return {
        session: next,
        toast: experiment.recordedOn
          ? 'Buffer-on run saved. Disable buffer and record.'
          : 'Buffer-off run saved. Enable buffer and record.',
      };
    }
    case 'RESET_EXPERIMENT':
      return { session: bump(next, { experimentState: def() }), toast: 'Loopback reset.' };
    case 'OPEN_DEDUCE':
      return { session: bump(next, { phase: 'deduce' }), toast: null };
    default:
      return { session: next, toast: 'Action not used in this case.' };
  }
}

export const case005Handler: CaseHandler = {
  caseId: 'case-005-astronaut',
  scene: CASE005_SCENE,
  ensure,
  apply,
};
