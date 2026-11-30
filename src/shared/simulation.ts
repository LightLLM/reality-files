/** V4 interactive investigation — public action/state contracts. */

export type InvestigationPhase =
  | 'briefing'
  | 'explore'
  | 'deduce'
  | 'reconstruct'
  | 'result';

export type LightMode = 'directional' | 'diffuse';

export type ExperimentPanel =
  | 'lighting'
  | 'clock'
  | 'lamp'
  | 'marker'
  | 'buffer'
  | 'relay'
  | 'routing';

export type Case001ExperimentState = {
  chamberLightMode: LightMode;
  recordedDirectional: boolean;
  recordedDiffuse: boolean;
  sunAzimuth: number;
};

export type Case002ExperimentState = {
  displayMode: 'faulty' | 'reference';
  recordedFaulty: boolean;
  recordedReference: boolean;
  journeyMinutes: number;
};

export type Case003ExperimentState = {
  linkMode: 'linked' | 'isolated';
  predictedColor: 'violet' | 'amber' | 'cyan';
  manualColor: 'violet' | 'amber' | 'cyan';
  recordedLinked: boolean;
  recordedIsolated: boolean;
};

export type Case004ExperimentState = {
  entrance: 'A' | 'B';
  markerPlaced: boolean;
  markerSeenOther: boolean;
  overlay: 'cached' | 'raw';
  recordedOverlay: boolean;
};

export type Case005ExperimentState = {
  bufferEnabled: boolean;
  testCode: string;
  recordedOn: boolean;
  recordedOff: boolean;
};

export type Case006ExperimentState = {
  route: 'none' | 'ACB' | 'ABC' | 'BAC';
  sourceOnline: boolean;
  recordedRoute: boolean;
  recordedIsolation: boolean;
};

export type Case007ExperimentState = {
  routing: 'faulty' | 'corrected';
  ticksFaulty: number;
  ticksCorrected: number;
  recordedFaulty: boolean;
  recordedCorrected: boolean;
};

export type SimulationExperimentState =
  | Case001ExperimentState
  | Case002ExperimentState
  | Case003ExperimentState
  | Case004ExperimentState
  | Case005ExperimentState
  | Case006ExperimentState
  | Case007ExperimentState
  | Record<string, unknown>;

export type PublicStation = {
  id: string;
  label: string;
  kind: 'inspect' | 'terminal' | 'chamber' | 'npc' | 'spawn' | 'experiment';
  x: number;
  y: number;
  w: number;
  h: number;
  hint: string;
};

export type PublicScene = {
  caseId: string;
  episode: number;
  title: string;
  width: number;
  height: number;
  tileSize: number;
  spawn: { x: number; y: number };
  walls: Array<{ x: number; y: number; w: number; h: number }>;
  stations: PublicStation[];
  briefing: string;
  objective: string;
  experimentPanel: ExperimentPanel;
};

export type SimulationSessionView = {
  phase: InvestigationPhase;
  verifiedObservations: string[];
  completedExperiments: string[];
  experimentState: SimulationExperimentState;
  canDeduce: boolean;
  objective: string;
  lastMessage: string | null;
  experimentPanel: ExperimentPanel | null;
};

export type GameAction =
  | { type: 'BEGIN_BRIEFING' }
  | { type: 'DISMISS_BRIEFING' }
  | { type: 'INSPECT_STATION'; stationId: string }
  | { type: 'SET_CHAMBER_LIGHT_MODE'; mode: LightMode }
  | { type: 'RECORD_CHAMBER_OBSERVATION' }
  | { type: 'RESET_CHAMBER' }
  | { type: 'SET_CLOCK_MODE'; mode: 'faulty' | 'reference' }
  | { type: 'RECORD_CLOCK_OBSERVATION' }
  | { type: 'SET_LAMP_LINK'; mode: 'linked' | 'isolated' }
  | { type: 'SET_MANUAL_COLOR'; color: 'violet' | 'amber' | 'cyan' }
  | { type: 'RECORD_LAMP_OBSERVATION' }
  | { type: 'SET_ENTRANCE'; entrance: 'A' | 'B' }
  | { type: 'PLACE_MARKER' }
  | { type: 'CHECK_MARKER' }
  | { type: 'SET_MAP_OVERLAY'; overlay: 'cached' | 'raw' }
  | { type: 'RECORD_MAP_OBSERVATION' }
  | { type: 'SET_BUFFER'; enabled: boolean }
  | { type: 'SEND_TEST_CODE' }
  | { type: 'RECORD_BUFFER_OBSERVATION' }
  | { type: 'SET_RELAY_ROUTE'; route: 'none' | 'ACB' | 'ABC' | 'BAC' }
  | { type: 'SET_SOURCE'; online: boolean }
  | { type: 'RECORD_RELAY_OBSERVATION' }
  | { type: 'SET_CLOCK_ROUTING'; routing: 'faulty' | 'corrected' }
  | { type: 'ADVANCE_TICK' }
  | { type: 'RECORD_ROUTING_OBSERVATION' }
  | { type: 'RESET_EXPERIMENT' }
  | { type: 'OPEN_DEDUCE' };

export type GameActionRequest = {
  action: GameAction;
  clientActionId: string;
  expectedRevision: number;
};

export type GameActionResponse = {
  status: 'ok';
  revision: number;
  session: import('./types.js').SessionState;
  simulation: SimulationSessionView;
  scene: PublicScene | null;
  community: import('./types.js').CommunityProgress;
  contributionMessage: string | null;
  toast: string | null;
};
