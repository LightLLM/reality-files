import type { GameAction, PublicScene, SimulationSessionView } from '../../../shared/simulation.js';
import type { SessionState } from '../../../shared/types.js';
import { case001Handler } from './case001.js';
import { case002Handler } from './case002.js';
import { case003Handler } from './case003.js';
import { case004Handler } from './case004.js';
import { case005Handler } from './case005.js';
import { case006Handler } from './case006.js';
import { case007Handler } from './case007.js';
import { buildView, type CaseHandler } from './common.js';

const HANDLERS: CaseHandler[] = [
  case001Handler,
  case002Handler,
  case003Handler,
  case004Handler,
  case005Handler,
  case006Handler,
  case007Handler,
];

const BY_ID = new Map(HANDLERS.map((handler) => [handler.caseId, handler]));

export function getHandler(caseId: string): CaseHandler | null {
  return BY_ID.get(caseId) ?? null;
}

export function listSimulationCaseIds(): string[] {
  return HANDLERS.map((handler) => handler.caseId);
}

export function getScene(caseId: string): PublicScene | null {
  return getHandler(caseId)?.scene ?? null;
}

export function ensureSimulationSession(session: SessionState): SessionState {
  const handler = getHandler(session.caseId);
  if (!handler) return session;
  return handler.ensure(session);
}

export function applySimulationAction(
  session: SessionState,
  action: GameAction
): {
  session: SessionState;
  simulation: SimulationSessionView;
  scene: PublicScene;
  toast: string | null;
} | null {
  const handler = getHandler(session.caseId);
  if (!handler) return null;
  const result = handler.apply(handler.ensure(session), action);
  const withMessage = { ...result.session, lastMessage: result.toast };
  return {
    session: withMessage,
    simulation: buildView(withMessage, handler.scene, result.toast),
    scene: handler.scene,
    toast: result.toast,
  };
}
