import type { Case004ExperimentState, GameAction, PublicScene } from '../../../shared/simulation.js';
import type { SessionState } from '../../../shared/types.js';
import { addObservation, borderWalls, bump, type CaseHandler } from './common.js';

const OBS = {
  E1: 'c4-blueprint',
  E2: 'c4-scan',
  E3: 'c4-facade',
  E4: 'c4-workorder',
  E5: 'c4-witness',
} as const;

export const CASE004_SCENE: PublicScene = {
  caseId: 'case-004-room',
  episode: 4,
  title: 'The Room That Should Not Exist',
  width: 18,
  height: 14,
  tileSize: 32,
  spawn: { x: 2, y: 11 },
  walls: [...borderWalls(18, 14), { x: 8, y: 2, w: 1, h: 8 }, { x: 11, y: 8, w: 4, h: 1 }],
  stations: [
    { id: 'map', label: 'Cached map', kind: 'inspect', x: 3, y: 4, w: 1, h: 1, hint: 'Map shows two rooms.' },
    { id: 'measure', label: 'Route measure', kind: 'inspect', x: 5, y: 6, w: 1, h: 1, hint: 'Both entrances share one footprint.' },
    { id: 'labels', label: 'Door labels', kind: 'terminal', x: 12, y: 4, w: 1, h: 1, hint: 'Different labels, same room ID.' },
    { id: 'desk', label: 'Service desk', kind: 'experiment', x: 14, y: 9, w: 2, h: 2, hint: 'Place a marker; enter via both doors.' },
    { id: 'overlay', label: 'Overlay console', kind: 'experiment', x: 10, y: 10, w: 1, h: 1, hint: 'Toggle cached vs raw graph.' },
    { id: 'kade', label: 'Kade Rourke', kind: 'npc', x: 15, y: 11, w: 1, h: 1, hint: 'If the marker stays, the room did not duplicate.' },
  ],
  briefing: 'Two doors claim the same impossible room. Alias error, or duplicated matter?',
  objective: 'Place a marker through both entrances, then refresh the raw overlay.',
  experimentPanel: 'marker',
};

function def(): Case004ExperimentState {
  return {
    entrance: 'A',
    markerPlaced: false,
    markerSeenOther: false,
    overlay: 'cached',
    recordedOverlay: false,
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
      ...(session.experimentState as Case004ExperimentState | undefined),
    },
    lastMessage: session.lastMessage ?? null,
  };
}

function maybeComplete(next: SessionState): { session: SessionState; toast: string | null } {
  const experiment = next.experimentState as Case004ExperimentState;
  if (experiment.markerSeenOther && experiment.recordedOverlay) {
    next = addObservation(next, 'E5', OBS.E5);
    next = {
      ...next,
      completedExperiments: [...new Set([...(next.completedExperiments ?? []), 'marker-overlay'])],
    };
    return { session: next, toast: 'E5 verified: one room, faulty aliases — raw overlay clears the duplicate.' };
  }
  return { session: next, toast: null };
}

function apply(session: SessionState, action: GameAction): { session: SessionState; toast: string | null } {
  let next = ensure(session);
  if (next.status !== 'active') return { session: next, toast: 'Investigation closed.' };

  switch (action.type) {
    case 'BEGIN_BRIEFING':
    case 'DISMISS_BRIEFING':
      return { session: bump(next, { phase: 'explore' }), toast: 'Map the corridors, then run the marker test.' };
    case 'INSPECT_STATION': {
      const map: Record<string, [string, string, string]> = {
        map: ['E1', OBS.E1, 'E1: cached map depicts two rooms.'],
        measure: ['E2', OBS.E2, 'E2: measured routes share one footprint.'],
        labels: ['E3', OBS.E3, 'E3: doors share an underlying room ID.'],
        desk: ['', '', 'Desk ready. Place a marker, then check the other entrance.'],
        overlay: ['', '', 'Overlay console ready.'],
        kade: ['', '', 'Kade: “Walk both doors. Geometry rarely lies.”'],
      };
      const entry = map[action.stationId];
      if (!entry) return { session: next, toast: 'Unknown station.' };
      next = bump(next, { phase: 'explore' });
      if (entry[0]) next = addObservation(next, entry[0], entry[1]);
      return { session: next, toast: entry[2] };
    }
    case 'SET_ENTRANCE': {
      const experiment = { ...(next.experimentState as Case004ExperimentState), entrance: action.entrance };
      next = bump(next, { experimentState: experiment });
      return { session: next, toast: `Standing at entrance ${action.entrance}.` };
    }
    case 'PLACE_MARKER': {
      const experiment = { ...(next.experimentState as Case004ExperimentState), markerPlaced: true };
      next = bump(next, { experimentState: experiment });
      next = addObservation(next, 'E4', OBS.E4);
      return { session: next, toast: 'E4: marker placed on the desk.' };
    }
    case 'CHECK_MARKER': {
      const experiment = { ...(next.experimentState as Case004ExperimentState) };
      if (!experiment.markerPlaced) return { session: next, toast: 'Place a marker first.' };
      experiment.markerSeenOther = true;
      next = bump(next, { experimentState: experiment });
      const done = maybeComplete(next);
      return { session: done.session, toast: done.toast ?? 'Marker unchanged via the other entrance.' };
    }
    case 'SET_MAP_OVERLAY': {
      const experiment = { ...(next.experimentState as Case004ExperimentState), overlay: action.overlay };
      next = bump(next, { experimentState: experiment });
      return {
        session: next,
        toast: action.overlay === 'cached' ? 'Cached aliases show two rooms.' : 'Raw graph merges both entrances.',
      };
    }
    case 'RECORD_MAP_OBSERVATION': {
      const experiment = { ...(next.experimentState as Case004ExperimentState), recordedOverlay: true };
      next = bump(next, { experimentState: experiment });
      const done = maybeComplete(next);
      return {
        session: done.session,
        toast: done.toast ?? 'Overlay comparison recorded. Finish the marker check if needed.',
      };
    }
    case 'RESET_EXPERIMENT':
      return { session: bump(next, { experimentState: def() }), toast: 'Marker test reset.' };
    case 'OPEN_DEDUCE':
      return { session: bump(next, { phase: 'deduce' }), toast: null };
    default:
      return { session: next, toast: 'Action not used in this case.' };
  }
}

export const case004Handler: CaseHandler = {
  caseId: 'case-004-room',
  scene: CASE004_SCENE,
  ensure,
  apply,
};
