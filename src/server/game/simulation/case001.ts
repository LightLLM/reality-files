import type {
  Case001ExperimentState,
  GameAction,
  PublicScene,
} from '../../../shared/simulation.js';
import type { SessionState } from '../../../shared/types.js';
import { addObservation, borderWalls, bump, type CaseHandler } from './common.js';

export const CASE001_OBS = {
  E1: 'c1-street',
  E2: 'c1-observatory',
  E3: 'c1-maintenance',
  E4: 'c1-sensor',
  E5: 'c1-basement',
} as const;

export const CASE001_SCENE: PublicScene = {
  caseId: 'case-001-shadows',
  episode: 1,
  title: 'The City Without Shadows',
  width: 16,
  height: 12,
  tileSize: 32,
  spawn: { x: 2, y: 9 },
  walls: [...borderWalls(16, 12), { x: 6, y: 3, w: 1, h: 4 }, { x: 10, y: 6, w: 3, h: 1 }],
  stations: [
    { id: 'statue', label: 'Public statue', kind: 'inspect', x: 4, y: 7, w: 1, h: 1, hint: 'Low directional shadow contrast.' },
    { id: 'optical', label: 'Optical station', kind: 'inspect', x: 8, y: 5, w: 1, h: 1, hint: 'Multi-directional vs single-source light.' },
    { id: 'maintenance', label: 'Maintenance terminal', kind: 'terminal', x: 11, y: 4, w: 1, h: 1, hint: 'HELIX profile change at 12:04.' },
    { id: 'observatory', label: 'Observatory uplink', kind: 'inspect', x: 3, y: 3, w: 1, h: 1, hint: 'Solar position normal.' },
    { id: 'chamber', label: 'Shielded chamber', kind: 'experiment', x: 12, y: 8, w: 2, h: 2, hint: 'Toggle directional vs diffuse.' },
    { id: 'elias', label: 'Dr. Mara Elias', kind: 'npc', x: 13, y: 7, w: 1, h: 1, hint: 'Change the light source, not the object.' },
  ],
  briefing: 'Meridian’s plaza lost directional shadows — yet the sun remains. Find what changed.',
  objective: 'Inspect stations, then run the shielded chamber comparison.',
  experimentPanel: 'lighting',
};

function defaultExperiment(): Case001ExperimentState {
  return {
    chamberLightMode: 'directional',
    recordedDirectional: false,
    recordedDiffuse: false,
    sunAzimuth: 210,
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
      ...defaultExperiment(),
      ...(session.experimentState as Case001ExperimentState | undefined),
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
      return { session: bump(next, { phase: 'explore' }), toast: 'Explore the plaza. Look for contradictions.' };
    case 'INSPECT_STATION': {
      const map: Record<string, [string, string, string]> = {
        statue: ['E1', CASE001_OBS.E1, 'E1: plaza statue shows low directional shadow contrast.'],
        observatory: ['E2', CASE001_OBS.E2, 'E2: solar position is normal.'],
        maintenance: ['E3', CASE001_OBS.E3, 'E3: HELIX illumination profile changed at 12:04.'],
        optical: ['E4', CASE001_OBS.E4, 'E4: scanner compares multi-directional fill to a single source.'],
        chamber: ['', '', 'Chamber ready. Toggle modes and record both.'],
        elias: ['', '', 'Elias: “Try changing the light source, not the object.”'],
      };
      const entry = map[action.stationId];
      if (!entry) return { session: next, toast: 'Unknown station.' };
      next = bump(next, { phase: 'explore' });
      if (entry[0]) next = addObservation(next, entry[0], entry[1]);
      return { session: next, toast: entry[2] };
    }
    case 'SET_CHAMBER_LIGHT_MODE': {
      const experiment = { ...(next.experimentState as Case001ExperimentState), chamberLightMode: action.mode };
      next = bump(next, { experimentState: experiment });
      return {
        session: next,
        toast:
          action.mode === 'directional'
            ? 'Directional mode — hard shadow visible.'
            : 'Diffuse fill — directional shadow collapses.',
      };
    }
    case 'RECORD_CHAMBER_OBSERVATION': {
      const experiment = { ...(next.experimentState as Case001ExperimentState) };
      if (experiment.chamberLightMode === 'directional') experiment.recordedDirectional = true;
      else experiment.recordedDiffuse = true;
      next = bump(next, { experimentState: experiment });
      if (experiment.recordedDirectional && experiment.recordedDiffuse) {
        next = addObservation(next, 'E5', CASE001_OBS.E5);
        next = {
          ...next,
          completedExperiments: [...new Set([...(next.completedExperiments ?? []), 'chamber-compare'])],
        };
        return { session: next, toast: 'E5 verified: diffuse fill suppresses the directional shadow.' };
      }
      return {
        session: next,
        toast: experiment.recordedDirectional
          ? 'Directional baseline saved. Switch to diffuse and record.'
          : 'Diffuse saved. Switch to directional and record baseline.',
      };
    }
    case 'RESET_CHAMBER':
    case 'RESET_EXPERIMENT':
      return { session: bump(next, { experimentState: defaultExperiment() }), toast: 'Chamber reset. Verified evidence kept.' };
    case 'OPEN_DEDUCE':
      return { session: bump(next, { phase: 'deduce' }), toast: null };
    default:
      return { session: next, toast: 'Action not used in this case.' };
  }
}

export const case001Handler: CaseHandler = {
  caseId: 'case-001-shadows',
  scene: CASE001_SCENE,
  ensure,
  apply,
};

export const ensureCase001Session = ensure;
export const applyCase001Action = (session: SessionState, action: GameAction) => {
  const result = apply(session, action);
  return { session: result.session, toast: result.toast };
};
export const isCase001 = (caseId: string) => caseId === 'case-001-shadows';
