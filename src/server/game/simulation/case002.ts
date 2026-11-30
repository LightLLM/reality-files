import type { Case002ExperimentState, GameAction, PublicScene } from '../../../shared/simulation.js';
import type { SessionState } from '../../../shared/types.js';
import { addObservation, borderWalls, bump, type CaseHandler } from './common.js';

const OBS2 = {
  E1: 'c2-arrival',
  E2: 'c2-gps',
  E3: 'c2-departure',
  E4: 'c2-timezone',
  E5: 'c2-crew',
} as const;

export const CASE002_SCENE: PublicScene = {
  caseId: 'case-002-train',
  episode: 2,
  title: 'The Train That Arrived Yesterday',
  width: 18,
  height: 12,
  tileSize: 32,
  spawn: { x: 2, y: 9 },
  walls: [...borderWalls(18, 12), { x: 8, y: 2, w: 1, h: 5 }, { x: 12, y: 7, w: 4, h: 1 }],
  stations: [
    { id: 'board', label: 'Departure board', kind: 'inspect', x: 4, y: 4, w: 1, h: 1, hint: 'Display discrepancy vs logs.' },
    { id: 'timer', label: 'Independent timer', kind: 'inspect', x: 6, y: 6, w: 1, h: 1, hint: 'Positive four-minute journey.' },
    { id: 'refclock', label: 'Reference clock', kind: 'inspect', x: 10, y: 4, w: 1, h: 1, hint: 'Reference arrival time.' },
    { id: 'memo', label: 'Offset memo', kind: 'terminal', x: 14, y: 3, w: 1, h: 1, hint: 'Destination display offset −12/−24.' },
    { id: 'replay', label: 'Rail replay rig', kind: 'experiment', x: 13, y: 8, w: 2, h: 2, hint: 'Replay faulty vs reference display.' },
    { id: 'kade', label: 'Kade Rourke', kind: 'npc', x: 15, y: 8, w: 1, h: 1, hint: 'Check the display labels, not the wheels.' },
  ],
  briefing: 'Arrival reads earlier than departure. Decide: time reversal, or instrumentation?',
  objective: 'Gather timing clues, then replay with faulty vs reference display.',
  experimentPanel: 'clock',
};

function def(): Case002ExperimentState {
  return {
    displayMode: 'faulty',
    recordedFaulty: false,
    recordedReference: false,
    journeyMinutes: 4,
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
      ...(session.experimentState as Case002ExperimentState | undefined),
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
      return { session: bump(next, { phase: 'explore' }), toast: 'Inspect the board, then run display replays.' };
    case 'INSPECT_STATION': {
      const map: Record<string, [string, string, string]> = {
        board: ['E1', OBS2.E1, 'E1: departure/arrival display discrepancy recorded.'],
        timer: ['E2', OBS2.E2, 'E2: independent timer shows a positive journey.'],
        refclock: ['E3', OBS2.E3, 'E3: reference station timing corroborates departure.'],
        memo: ['E4', OBS2.E4, 'E4: destination display uses a local offset.'],
        replay: ['', '', 'Replay rig ready. Compare faulty vs reference modes.'],
        kade: ['', '', 'Kade: “If the clocks disagree, trust the continuous telemetry.”'],
      };
      const entry = map[action.stationId];
      if (!entry) return { session: next, toast: 'Unknown station.' };
      next = bump(next, { phase: 'explore' });
      if (entry[0]) next = addObservation(next, entry[0], entry[1]);
      return { session: next, toast: entry[2] };
    }
    case 'SET_CLOCK_MODE': {
      const experiment = { ...(next.experimentState as Case002ExperimentState), displayMode: action.mode };
      next = bump(next, { experimentState: experiment });
      return {
        session: next,
        toast:
          action.mode === 'faulty'
            ? 'Faulty display mode — arrival appears before departure.'
            : 'Reference mode — discrepancy disappears; journey stays +4 min.',
      };
    }
    case 'RECORD_CLOCK_OBSERVATION': {
      const experiment = { ...(next.experimentState as Case002ExperimentState) };
      if (experiment.displayMode === 'faulty') experiment.recordedFaulty = true;
      else experiment.recordedReference = true;
      next = bump(next, { experimentState: experiment });
      if (experiment.recordedFaulty && experiment.recordedReference) {
        // E5 maps to crew statement as "replay comparison complete" evidence in content;
        // use c2-crew for verified experiment completion while pairs still use timezone.
        next = addObservation(next, 'E5', OBS2.E5);
        next = {
          ...next,
          completedExperiments: [...new Set([...(next.completedExperiments ?? []), 'clock-compare'])],
        };
        // Also ensure timezone is available for accepted pairs
        if (!(next.verifiedObservations ?? []).includes('E4')) {
          next = addObservation(next, 'E4', OBS2.E4);
        }
        return { session: next, toast: 'E5 verified: discrepancy only appears with the offset enabled.' };
      }
      return {
        session: next,
        toast: experiment.recordedFaulty
          ? 'Faulty replay saved. Switch to reference and record.'
          : 'Reference replay saved. Switch to faulty and record.',
      };
    }
    case 'RESET_EXPERIMENT':
      return { session: bump(next, { experimentState: def() }), toast: 'Replay rig reset.' };
    case 'OPEN_DEDUCE':
      return { session: bump(next, { phase: 'deduce' }), toast: null };
    default:
      return { session: next, toast: 'Action not used in this case.' };
  }
}

export const case002Handler: CaseHandler = {
  caseId: 'case-002-train',
  scene: CASE002_SCENE,
  ensure,
  apply,
};
