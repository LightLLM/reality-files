import type {
  ExperimentPanel,
  GameAction,
  PublicScene,
  SimulationSessionView,
} from '../../../shared/simulation.js';
import type { SessionState } from '../../../shared/types.js';

export type CaseHandler = {
  caseId: string;
  scene: PublicScene;
  ensure: (session: SessionState) => SessionState;
  apply: (
    session: SessionState,
    action: GameAction
  ) => { session: SessionState; toast: string | null };
};

export function addObservation(
  session: SessionState,
  obsId: string,
  clueId: string
): SessionState {
  const verified = new Set(session.verifiedObservations ?? []);
  const inspected = new Set(session.inspectedClueIds);
  verified.add(obsId);
  inspected.add(clueId);
  return {
    ...session,
    verifiedObservations: [...verified],
    inspectedClueIds: [...inspected],
  };
}

export function bump(session: SessionState, patch: Partial<SessionState> = {}): SessionState {
  return {
    ...session,
    ...patch,
    revision: (session.revision ?? 0) + 1,
  };
}

export function buildView(
  session: SessionState,
  scene: PublicScene,
  toast: string | null = null
): SimulationSessionView {
  const verified = session.verifiedObservations ?? [];
  const canDeduce =
    session.status === 'active' &&
    verified.includes('E5') &&
    verified.filter((id) => id.startsWith('E')).length >= 3;

  let objective = scene.objective;
  if (verified.includes('E5')) {
    objective = 'Open Deduce: choose an explanation and pin two supporting records.';
  } else if (verified.length >= 2) {
    objective = 'Complete the decisive controlled experiment and record E5.';
  }

  return {
    phase: session.phase ?? 'explore',
    verifiedObservations: verified,
    completedExperiments: session.completedExperiments ?? [],
    experimentState: session.experimentState ?? {},
    canDeduce,
    objective,
    lastMessage: toast ?? session.lastMessage ?? null,
    experimentPanel: scene.experimentPanel,
  };
}

export function borderWalls(
  width: number,
  height: number
): Array<{ x: number; y: number; w: number; h: number }> {
  return [
    { x: 0, y: 0, w: width, h: 1 },
    { x: 0, y: height - 1, w: width, h: 1 },
    { x: 0, y: 0, w: 1, h: height },
    { x: width - 1, y: 0, w: 1, h: height },
  ];
}

export function panelOf(scene: PublicScene): ExperimentPanel {
  return scene.experimentPanel;
}
