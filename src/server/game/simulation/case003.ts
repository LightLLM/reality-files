import type { Case003ExperimentState, GameAction, PublicScene } from '../../../shared/simulation.js';
import type { SessionState } from '../../../shared/types.js';
import { addObservation, borderWalls, bump, type CaseHandler } from './common.js';

const OBS = {
  E1: 'c3-paper',
  E2: 'c3-press',
  E3: 'c3-metadata',
  E4: 'c3-security',
  E5: 'c3-wire',
} as const;

export const CASE003_SCENE: PublicScene = {
  caseId: 'case-003-museum',
  episode: 3,
  title: 'The Museum of Tomorrow',
  width: 16,
  height: 12,
  tileSize: 32,
  spawn: { x: 2, y: 9 },
  walls: [...borderWalls(16, 12), { x: 7, y: 3, w: 1, h: 5 }],
  stations: [
    { id: 'exhibit', label: 'Predictive exhibit', kind: 'inspect', x: 4, y: 5, w: 1, h: 1, hint: 'Predicts a violet lamp event.' },
    { id: 'schedule', label: 'Schedule panel', kind: 'terminal', x: 6, y: 3, w: 1, h: 1, hint: 'Plan created before the event.' },
    { id: 'wiring', label: 'Wiring diagram', kind: 'inspect', x: 10, y: 4, w: 1, h: 1, hint: 'Prediction output linked to actuator.' },
    { id: 'camera', label: 'Gallery camera', kind: 'inspect', x: 12, y: 6, w: 1, h: 1, hint: 'Install timing of the prop.' },
    { id: 'lamp', label: 'Test lamp rig', kind: 'experiment', x: 11, y: 8, w: 2, h: 2, hint: 'Linked vs isolated manual colour.' },
    { id: 'iona', label: 'Iona Vale', kind: 'npc', x: 13, y: 8, w: 1, h: 1, hint: 'Lock the plan, then try a fresh colour.' },
  ],
  briefing: 'A display predicts a colour change — and it happens. Future sight, or a feedback link?',
  objective: 'Inspect the exhibit chain, then compare linked vs isolated lamp runs.',
  experimentPanel: 'lamp',
};

function def(): Case003ExperimentState {
  return {
    linkMode: 'linked',
    predictedColor: 'violet',
    manualColor: 'amber',
    recordedLinked: false,
    recordedIsolated: false,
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
      ...(session.experimentState as Case003ExperimentState | undefined),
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
      return { session: bump(next, { phase: 'explore' }), toast: 'Study the exhibit, then test the lamp link.' };
    case 'INSPECT_STATION': {
      const map: Record<string, [string, string, string]> = {
        exhibit: ['E1', OBS.E1, 'E1: exhibit predicts a violet lamp event.'],
        schedule: ['E2', OBS.E2, 'E2: schedule existed before the event.'],
        wiring: ['E3', OBS.E3, 'E3: prediction output routes into the actuator.'],
        camera: ['E4', OBS.E4, 'E4: gallery install timing supports staged control.'],
        lamp: ['', '', 'Lamp rig ready. Compare linked vs isolated.'],
        iona: ['', '', 'Iona: “Choose a colour the plan never scheduled.”'],
      };
      const entry = map[action.stationId];
      if (!entry) return { session: next, toast: 'Unknown station.' };
      next = bump(next, { phase: 'explore' });
      if (entry[0]) next = addObservation(next, entry[0], entry[1]);
      return { session: next, toast: entry[2] };
    }
    case 'SET_LAMP_LINK': {
      const experiment = { ...(next.experimentState as Case003ExperimentState), linkMode: action.mode };
      next = bump(next, { experimentState: experiment });
      return {
        session: next,
        toast: action.mode === 'linked' ? 'Link ON — prediction can override the lamp.' : 'Link OFF — manual control is independent.',
      };
    }
    case 'SET_MANUAL_COLOR': {
      const experiment = { ...(next.experimentState as Case003ExperimentState), manualColor: action.color };
      next = bump(next, { experimentState: experiment });
      return { session: next, toast: `Manual colour set to ${action.color}.` };
    }
    case 'RECORD_LAMP_OBSERVATION': {
      const experiment = { ...(next.experimentState as Case003ExperimentState) };
      if (experiment.linkMode === 'linked') experiment.recordedLinked = true;
      else experiment.recordedIsolated = true;
      next = bump(next, { experimentState: experiment });
      if (experiment.recordedLinked && experiment.recordedIsolated) {
        next = addObservation(next, 'E5', OBS.E5);
        next = {
          ...next,
          completedExperiments: [...new Set([...(next.completedExperiments ?? []), 'lamp-compare'])],
        };
        return { session: next, toast: 'E5 verified: predicted colour fails when the link is isolated.' };
      }
      return {
        session: next,
        toast: experiment.recordedLinked
          ? 'Linked run saved. Isolate the link and record again.'
          : 'Isolated run saved. Re-enable the link and record.',
      };
    }
    case 'RESET_EXPERIMENT':
      return { session: bump(next, { experimentState: def() }), toast: 'Lamp rig reset.' };
    case 'OPEN_DEDUCE':
      return { session: bump(next, { phase: 'deduce' }), toast: null };
    default:
      return { session: next, toast: 'Action not used in this case.' };
  }
}

export const case003Handler: CaseHandler = {
  caseId: 'case-003-museum',
  scene: CASE003_SCENE,
  ensure,
  apply,
};
