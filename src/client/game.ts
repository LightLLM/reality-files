import { showToast } from '@devvit/web/client';
import type {
  ArchiveResponse,
  DeductionResponse,
  GameActionResponse,
  InspectEvidenceResponse,
  ResultResponse,
  SimulationBootstrapResponse,
  StartResponse,
  TodayResponse,
} from '../shared/api';
import type {
  Case001ExperimentState,
  GameAction,
  PublicScene,
  PublicStation,
  SimulationSessionView,
} from '../shared/simulation';
import type {
  CommunityProgress,
  FeedbackKind,
  PlayerProfile,
  PublicCase,
  PublicClue,
  ScoreBreakdown,
  SessionState,
} from '../shared/types';
import { createInvestigationEngine, type EngineHandle } from './game/engine';
import { setPhaserBridge } from './phaser/bridge';
import type { ParadoxGame } from './phaser/createGame';
import { setPostDeductionOutcome } from './phaser/outcome';
import { iconForKind, iconStyle } from './sprites';

type ScreenId = 'board' | 'inspect' | 'deduce' | 'result' | 'archive';

type AppState = {
  caseData: PublicCase | null;
  session: SessionState | null;
  community: CommunityProgress | null;
  profile: PlayerProfile | null;
  archiveEntries: ArchiveResponse['entries'];
  selectedHypothesisId: string | null;
  inspectingClueId: string | null;
  selectedClueIds: string[];
  msUntilTomorrow: number;
  shareText: string | null;
  explanation: string | null;
  reconstruction: string[] | null;
  rejectedAlternatives: string[] | null;
  breakdown: ScoreBreakdown | null;
  softHint: string | null;
  simulation: SimulationSessionView | null;
  scene: PublicScene | null;
};

const COACH_STORAGE_KEY = 'reality-files-coach-v1';
const COACH_STEPS = [
  '1/3 · Tap any evidence card to inspect the full file.',
  '2/3 · Pin two cards that support one explanation.',
  '3/3 · Open Deduce, pick a hypothesis, and submit (3 attempts).',
] as const;

const state: AppState = {
  caseData: null,
  session: null,
  community: null,
  profile: null,
  archiveEntries: [],
  selectedHypothesisId: null,
  inspectingClueId: null,
  selectedClueIds: [],
  msUntilTomorrow: 0,
  shareText: null,
  explanation: null,
  reconstruction: null,
  rejectedAlternatives: null,
  breakdown: null,
  softHint: null,
  simulation: null,
  scene: null,
};

let engine: EngineHandle | null = null;
let paradoxGame: ParadoxGame | null = null;
const USE_PHASER = true;

const topEpisode = document.getElementById('top-episode') as HTMLParagraphElement;
const topTitle = document.getElementById('top-title') as HTMLHeadingElement;
const attemptsEl = document.querySelector('.attempts') as HTMLDivElement;
const attemptDots = document.getElementById('attempt-dots') as HTMLDivElement;
const boardIntro = document.getElementById('board-intro') as HTMLParagraphElement;
const boardSignal = document.getElementById('board-signal') as HTMLDivElement;
const boardStreak = document.getElementById('board-streak') as HTMLDivElement;
const coachEl = document.getElementById('coach') as HTMLDivElement;
const coachStepEl = document.getElementById('coach-step') as HTMLParagraphElement;
const coachNext = document.getElementById('coach-next') as HTMLButtonElement;
const coachSkip = document.getElementById('coach-skip') as HTMLButtonElement;
const evidenceGrid = document.getElementById('evidence-grid') as HTMLDivElement;
const selectionHint = document.getElementById('selection-hint') as HTMLParagraphElement;
const connection = document.getElementById('connection') as HTMLDivElement;
const connectionA = document.getElementById('connection-a') as HTMLSpanElement;
const connectionB = document.getElementById('connection-b') as HTMLSpanElement;
const connectionAArt = document.getElementById('connection-a-art') as HTMLDivElement;
const connectionBArt = document.getElementById('connection-b-art') as HTMLDivElement;
const softHintEl = document.getElementById('soft-hint') as HTMLParagraphElement;
const inspectArt = document.getElementById('inspect-art') as HTMLDivElement;
const inspectKind = document.getElementById('inspect-kind') as HTMLParagraphElement;
const inspectTitle = document.getElementById('inspect-title') as HTMLHeadingElement;
const inspectDetail = document.getElementById('inspect-detail') as HTMLParagraphElement;
const inspectPin = document.getElementById('inspect-pin') as HTMLButtonElement;
const inspectBack = document.getElementById('inspect-back') as HTMLButtonElement;
const deducePair = document.getElementById('deduce-pair') as HTMLDivElement;
const hypothesesEl = document.getElementById('hypotheses') as HTMLDivElement;
const submitDeduction = document.getElementById('submit-deduction') as HTMLButtonElement;
const deduceFeedback = document.getElementById('deduce-feedback') as HTMLParagraphElement;
const resultHeadline = document.getElementById('result-headline') as HTMLHeadingElement;
const resultScore = document.getElementById('result-score') as HTMLParagraphElement;
const scoreBreakdownEl = document.getElementById('score-breakdown') as HTMLDivElement;
const resultDialogue = document.getElementById('result-dialogue') as HTMLDivElement;
const resultDialogueText = document.getElementById(
  'result-dialogue-text'
) as HTMLParagraphElement;
const reconstructionEl = document.getElementById('reconstruction') as HTMLOListElement;
const resultExplanation = document.getElementById('result-explanation') as HTMLDivElement;
const resultAlternatives = document.getElementById('result-alternatives') as HTMLDivElement;
const resultCommunity = document.getElementById('result-community') as HTMLDivElement;
const shareTextEl = document.getElementById('share-text') as HTMLPreElement;
const copyShare = document.getElementById('copy-share') as HTMLButtonElement;
const countdownEl = document.getElementById('countdown') as HTMLParagraphElement;
const achievementsEl = document.getElementById('achievements') as HTMLUListElement;
const profilePanel = document.getElementById('profile-panel') as HTMLDivElement;
const archiveList = document.getElementById('archive-list') as HTMLUListElement;
const toastEl = document.getElementById('toast') as HTMLDivElement;
const simRoot = document.getElementById('sim-root') as HTMLDivElement;
const classicBoard = document.getElementById('classic-board') as HTMLDivElement;
const simCanvas = document.getElementById('sim-canvas') as HTMLCanvasElement;
const phaserRoot = document.getElementById('phaser-root') as HTMLDivElement;
const canvasFallback = document.getElementById('canvas-fallback') as HTMLDivElement;
const simObjective = document.getElementById('sim-objective') as HTMLParagraphElement;
const simLog = document.getElementById('sim-log') as HTMLParagraphElement;
const simStations = document.getElementById('sim-stations') as HTMLUListElement;
const simInteract = document.getElementById('sim-interact') as HTMLButtonElement;
const simNotebook = document.getElementById('sim-notebook') as HTMLButtonElement;
const simDeduceBtn = document.getElementById('sim-deduce') as HTMLButtonElement;
const practiceEpisode = document.getElementById('practice-episode') as HTMLSelectElement;
const practiceLoad = document.getElementById('practice-load') as HTMLButtonElement;
const expPanels = {
  lighting: document.getElementById('exp-lighting') as HTMLDivElement,
  clock: document.getElementById('exp-clock') as HTMLDivElement,
  lamp: document.getElementById('exp-lamp') as HTMLDivElement,
  marker: document.getElementById('exp-marker') as HTMLDivElement,
  buffer: document.getElementById('exp-buffer') as HTMLDivElement,
  relay: document.getElementById('exp-relay') as HTMLDivElement,
  routing: document.getElementById('exp-routing') as HTMLDivElement,
};

let coachIndex = 0;

function coachSeen(): boolean {
  try {
    return window.localStorage.getItem(COACH_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function markCoachSeen(): void {
  try {
    window.localStorage.setItem(COACH_STORAGE_KEY, '1');
  } catch {
    // Ignore storage failures in restricted iframes.
  }
}

function renderCoach(): void {
  if (coachSeen() || state.session?.status !== 'active') {
    coachEl.hidden = true;
    return;
  }
  coachEl.hidden = false;
  coachStepEl.textContent = COACH_STEPS[coachIndex] ?? COACH_STEPS[0];
  coachNext.textContent = coachIndex >= COACH_STEPS.length - 1 ? 'Got it' : 'Next';
}

function advanceCoach(): void {
  if (coachIndex >= COACH_STEPS.length - 1) {
    markCoachSeen();
    coachEl.hidden = true;
    return;
  }
  coachIndex += 1;
  renderCoach();
}

function feedbackKindLabel(kind: FeedbackKind): string | null {
  switch (kind) {
    case 'wrong_hypothesis':
      return 'Explanation off';
    case 'wrong_evidence':
      return 'Evidence pair off';
    case 'both':
      return 'Explanation + evidence off';
    case 'correct':
      return 'Confirmed';
    default:
      return null;
  }
}

function setDeduceFeedback(message: string, kind?: FeedbackKind | null, ok?: boolean): void {
  const label = kind ? feedbackKindLabel(kind) : null;
  deduceFeedback.innerHTML = label
    ? `<span class="feedback-kind">${label}</span><br>${message}`
    : message;
  deduceFeedback.className = `feedback${ok === true ? ' is-success' : ''}${ok === false ? ' is-error' : ''}`;
}

function pulseAttempts(): void {
  attemptsEl.classList.remove('is-pulse');
  void attemptsEl.offsetWidth;
  attemptsEl.classList.add('is-pulse');
  window.setTimeout(() => attemptsEl.classList.remove('is-pulse'), 600);
}

function renderScoreBreakdown(breakdown: ScoreBreakdown | null): void {
  if (!breakdown) {
    scoreBreakdownEl.hidden = true;
    scoreBreakdownEl.innerHTML = '';
    return;
  }
  scoreBreakdownEl.hidden = false;
  scoreBreakdownEl.innerHTML = `
    <span class="score-chip">Deduction +${breakdown.deduction}</span>
    <span class="score-chip">Evidence +${breakdown.evidence}</span>
    <span class="score-chip">Attempt +${breakdown.attemptBonus}</span>
  `;
}

function showLocalToast(message: string): void {
  toastEl.hidden = false;
  toastEl.textContent = message;
  window.setTimeout(() => {
    toastEl.hidden = true;
  }, 2200);
  try {
    showToast(message);
  } catch {
    // Local browser preview may not expose Devvit toast bridge.
  }
}

function showScreen(screen: ScreenId): void {
  document.querySelectorAll('.screen').forEach((node) => {
    node.classList.remove('is-active');
    (node as HTMLElement).hidden = true;
  });
  const target = document.getElementById(`screen-${screen}`);
  if (target) {
    target.classList.add('is-active');
    target.hidden = false;
  }
  document.querySelectorAll('.tab').forEach((tab) => {
    const button = tab as HTMLButtonElement;
    button.classList.toggle('is-active', button.dataset.screen === screen);
  });
}

function renderAttempts(): void {
  const remaining = state.session?.attemptsRemaining ?? 3;
  attemptDots.innerHTML = '';
  for (let i = 0; i < 3; i += 1) {
    const dot = document.createElement('span');
    dot.className = `dot${i >= remaining ? ' is-spent' : ''}`;
    dot.setAttribute('aria-hidden', 'true');
    attemptDots.appendChild(dot);
  }
}

function ensurePinnedPairForDeduce(): void {
  if (state.selectedClueIds.length >= 2) return;
  const verified = state.session?.verifiedObservations ?? state.simulation?.verifiedObservations ?? [];
  const preferredPairs: Array<[string, string]> = [
    ['c1-street', 'c1-maintenance'],
    ['c1-sensor', 'c1-basement'],
    ['c2-arrival', 'c2-timezone'],
    ['c3-paper', 'c3-wire'],
    ['c3-metadata', 'c3-wire'],
  ];
  for (const [a, b] of preferredPairs) {
    if (verified.includes(a) && verified.includes(b)) {
      state.selectedClueIds = [a, b];
      return;
    }
  }
  const inspected = state.session?.inspectedClueIds ?? [];
  if (inspected.length >= 2) {
    state.selectedClueIds = [inspected[0]!, inspected[1]!];
    return;
  }
  if (verified.length >= 2) {
    state.selectedClueIds = [verified[0]!, verified[1]!];
  }
}

function clueById(id: string): PublicClue | undefined {
  return state.caseData?.clues.find((clue) => clue.id === id);
}

function renderConnection(): void {
  if (state.selectedClueIds.length === 0) {
    connection.hidden = true;
    selectionHint.textContent = 'Select two evidence cards, then open Deduce.';
  } else {
    connection.hidden = false;
    const first = clueById(state.selectedClueIds[0] ?? '');
    const second = clueById(state.selectedClueIds[1] ?? '');
    connectionA.textContent = first?.title ?? 'Evidence A';
    connectionB.textContent = second?.title ?? 'Waiting for second card…';
    connectionAArt.innerHTML = first?.visual ?? '';
    connectionBArt.innerHTML = second?.visual ?? '';
    selectionHint.textContent =
      state.selectedClueIds.length === 2
        ? 'Evidence pair ready. Open Deduce to submit.'
        : 'Pin one more evidence card.';
  }

  if (state.softHint) {
    softHintEl.hidden = false;
    softHintEl.textContent = `Hint · ${state.softHint}`;
  } else {
    softHintEl.hidden = true;
    softHintEl.textContent = '';
  }
}

async function persistPins(): Promise<void> {
  if (state.session?.status !== 'active') return;
  try {
    await fetch('/api/game/pins', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clueIds: state.selectedClueIds }),
    });
  } catch (error) {
    console.error(error);
  }
}

function renderBoard(): void {
  if (!state.caseData) return;
  boardIntro.textContent = state.caseData.intro;
  if (state.community) {
    boardSignal.textContent = `Reality Signal · ${state.community.signalLabel} · ${state.community.investigators}/${state.community.threshold}`;
  }
  const streak = state.profile?.currentStreak ?? 0;
  if (streak > 0) {
    boardStreak.hidden = false;
    boardStreak.textContent = `Streak ${streak}`;
  } else {
    boardStreak.hidden = true;
  }
  renderCoach();

  evidenceGrid.innerHTML = '';
  for (const clue of state.caseData.clues) {
    const button = document.createElement('button');
    const inspected = state.session?.inspectedClueIds.includes(clue.id);
    const selected = state.selectedClueIds.includes(clue.id);
    button.type = 'button';
    button.className = `evidence${inspected ? ' is-inspected' : ''}${selected ? ' is-selected' : ''}`;
    button.setAttribute('role', 'listitem');
    button.setAttribute('aria-pressed', selected ? 'true' : 'false');
    const icon = iconForKind(clue.kind);
    button.innerHTML = `
      <div class="evidence__icon" style="${iconStyle(icon)}" aria-hidden="true"></div>
      <div class="evidence__art">${clue.visual}</div>
      <div class="evidence__body">
        <p class="evidence__title">${clue.title}</p>
        <p class="evidence__summary">${clue.summary}</p>
      </div>
    `;
    button.addEventListener('click', () => {
      void openInspector(clue.id);
    });
    evidenceGrid.appendChild(button);
  }

  if (state.caseData.communityClue?.unlocked) {
    const bonus = document.createElement('button');
    bonus.type = 'button';
    bonus.className = 'evidence is-inspected';
    bonus.innerHTML = `
      <div class="evidence__art">${state.caseData.communityClue.visual}</div>
      <div class="evidence__body">
        <p class="evidence__title">${state.caseData.communityClue.title} · Community</p>
        <p class="evidence__summary">${state.caseData.communityClue.summary}</p>
      </div>
    `;
    bonus.addEventListener('click', () => {
      inspectArt.innerHTML = state.caseData?.communityClue?.visual ?? '';
      inspectKind.textContent = 'Community supplemental';
      inspectTitle.textContent = state.caseData?.communityClue?.title ?? '';
      inspectDetail.textContent = state.caseData?.communityClue?.detail ?? '';
      inspectPin.hidden = true;
      showScreen('inspect');
    });
    evidenceGrid.appendChild(bonus);
  }

  renderConnection();
  renderAttempts();
}

function renderDeduce(): void {
  if (!state.caseData) return;
  const a = clueById(state.selectedClueIds[0] ?? '');
  const b = clueById(state.selectedClueIds[1] ?? '');
  deducePair.textContent =
    a && b
      ? `Connected evidence: ${a.title} ⟷ ${b.title}`
      : 'Pin two evidence cards on the board first.';

  hypothesesEl.innerHTML = '';
  for (const hypothesis of state.caseData.hypotheses) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `hypothesis${state.selectedHypothesisId === hypothesis.id ? ' is-selected' : ''}`;
    button.setAttribute('role', 'radio');
    button.setAttribute(
      'aria-checked',
      state.selectedHypothesisId === hypothesis.id ? 'true' : 'false'
    );
    button.innerHTML = `<span class="hypothesis__label">${hypothesis.label}</span>${hypothesis.text}`;
    button.addEventListener('click', () => {
      state.selectedHypothesisId = hypothesis.id;
      renderDeduce();
    });
    hypothesesEl.appendChild(button);
  }

  const closed = state.session?.status !== 'active';
  submitDeduction.disabled =
    closed ||
    state.selectedClueIds.length !== 2 ||
    !state.selectedHypothesisId;
}

function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours}h ${minutes}m ${seconds}s until tomorrow’s mystery`;
}

function renderResult(): void {
  if (!state.session || state.session.status === 'active') {
    resultHeadline.textContent = 'Investigation in progress';
    resultScore.textContent = 'Submit a deduction to restore reality.';
    renderScoreBreakdown(null);
    resultDialogue.hidden = true;
    reconstructionEl.innerHTML = '';
    resultExplanation.textContent = '';
    resultAlternatives.textContent = '';
    resultCommunity.textContent = '';
    shareTextEl.textContent = '';
    return;
  }

  resultHeadline.textContent =
    state.session.status === 'solved' ? 'Reality Restored' : 'Investigation Closed';
  resultScore.textContent = `Score ${state.session.score}/1000 · Attempts used ${state.session.attemptNumber}/3 · Streak ${state.profile?.currentStreak ?? 0}`;
  renderScoreBreakdown(state.breakdown);
  resultDialogue.hidden = false;
  resultDialogueText.textContent =
    state.session.status === 'solved'
      ? 'The readings finally line up. Reality holds — for today.'
      : 'The archive stays fractured. Come back tomorrow and try again.';

  reconstructionEl.innerHTML = '';
  for (const [index, step] of (state.reconstruction ?? []).entries()) {
    const item = document.createElement('li');
    item.textContent = step;
    item.style.animationDelay = `${index * 80}ms`;
    reconstructionEl.appendChild(item);
  }

  resultExplanation.textContent = state.explanation ?? '';
  resultAlternatives.innerHTML = `<strong>Why alternatives fail</strong><br>${(state.rejectedAlternatives ?? []).join('<br>')}`;

  if (state.caseData?.communityClue) {
    resultCommunity.innerHTML = state.caseData.communityClue.unlocked
      ? `<strong>Community discovery</strong><br>${state.caseData.communityClue.detail}`
      : '<strong>Community discovery</strong><br>Supplemental evidence still locked. Keep recruiting investigators.';
  }

  shareTextEl.textContent = state.shareText ?? '';
  countdownEl.textContent = formatCountdown(state.msUntilTomorrow);

  achievementsEl.innerHTML = '';
  for (const achievement of state.profile?.achievements ?? []) {
    const item = document.createElement('li');
    item.textContent = achievement;
    achievementsEl.appendChild(item);
  }
}

function renderArchive(entries: ArchiveResponse['entries']): void {
  state.archiveEntries = entries;
  if (state.profile) {
    profilePanel.innerHTML = `
      <strong>${state.profile.username}</strong><br>
      Completed ${state.profile.completedCases} · Correct ${state.profile.correctDeductions}<br>
      Streak ${state.profile.currentStreak} (best ${state.profile.longestStreak}) · Score ${state.profile.lifetimeScore}<br>
      Community credits ${state.profile.communityContributions}
    `;
  }

  archiveList.innerHTML = '';
  for (const entry of entries) {
    const item = document.createElement('li');
    item.innerHTML = `<strong>#${String(entry.episode).padStart(3, '0')} ${entry.title}</strong><br>${entry.dateKey} · ${entry.released ? 'Released' : 'Unreleased'}${entry.completed ? ' · Completed' : ''}`;
    archiveList.appendChild(item);
  }
}

async function openInspector(clueId: string): Promise<void> {
  const clue = clueById(clueId);
  if (!clue) return;
  state.inspectingClueId = clueId;
  inspectArt.innerHTML = clue.visual;
  inspectKind.textContent = clue.kind;
  inspectTitle.textContent = clue.title;
  inspectDetail.textContent = clue.detail;
  inspectPin.hidden = false;
  inspectPin.textContent = state.selectedClueIds.includes(clueId)
    ? 'Unpin evidence'
    : 'Pin to connection';
  showScreen('inspect');

  try {
    const response = await fetch('/api/game/evidence', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clueId }),
    });
    if (!response.ok) return;
    const data = (await response.json()) as InspectEvidenceResponse;
    if (data.status !== 'ok') return;
    state.session = data.session;
    state.community = data.community;
    if (data.contributionMessage) {
      showLocalToast(data.contributionMessage);
    }
    renderBoard();
  } catch (error) {
    console.error(error);
  }
}

async function postAction(action: GameAction): Promise<void> {
  const response = await fetch('/api/game/action', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action,
      clientActionId: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      expectedRevision: state.session?.revision ?? 0,
    }),
  });
  const data = (await response.json()) as GameActionResponse | { status: 'error'; message: string };
  if (!('status' in data) || data.status !== 'ok') {
    const message = 'message' in data ? data.message : 'Action failed.';
    showLocalToast(message);
    simLog.textContent = message;
    return;
  }

  state.session = data.session;
  state.simulation = data.simulation;
  state.community = data.community;
  simObjective.textContent = data.simulation.objective;
  simLog.textContent = data.toast ?? data.simulation.lastMessage ?? '';
  engine?.setMessage(data.toast);
  engine?.setObjective(data.simulation.objective);
  simDeduceBtn.disabled = !data.simulation.canDeduce;
  const experiment = data.simulation.experimentState as Case001ExperimentState;
  if (experiment?.chamberLightMode) {
    engine?.setChamberPreview(experiment.chamberLightMode);
  }
  if (data.contributionMessage) showLocalToast(data.contributionMessage);
  if (data.toast) showLocalToast(data.toast);
  renderBoard();
  renderDeduce();
}

function showExperimentPanel(panel: keyof typeof expPanels | null | undefined): void {
  for (const [key, node] of Object.entries(expPanels)) {
    node.hidden = key !== panel;
  }
}

function mountSimulation(scene: PublicScene): void {
  document.getElementById('app')?.classList.add('is-playing');
  simRoot.hidden = false;
  classicBoard.hidden = true;
  coachEl.hidden = true;
  // Returning daily players: suppress Phaser launch coach so the board stays clean.
  if ((state.profile?.currentStreak ?? 0) > 0) {
    try {
      window.localStorage.setItem('reality-files-phaser-coach-v2', '1');
      window.localStorage.setItem('reality-files-phaser-coach-v2:launch', '1');
    } catch {
      // ignore
    }
  }
  // Phaser owns interaction; keep HTML experiment chrome collapsed until needed.
  showExperimentPanel(USE_PHASER ? null : scene.experimentPanel);
  simStations.innerHTML = '';
  simStations.hidden = USE_PHASER;
  if (!USE_PHASER) {
    for (const station of scene.stations) {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = `${station.label} — ${station.hint}`;
      button.addEventListener('click', () => {
        if (station.kind === 'experiment') {
          showExperimentPanel(scene.experimentPanel);
        }
        void postAction({ type: 'INSPECT_STATION', stationId: station.id });
      });
      item.appendChild(button);
      simStations.appendChild(item);
    }
  }

  engine?.destroy();
  engine = null;

  setPhaserBridge({
    getScene: () => state.scene,
    getSimulation: () => state.simulation,
    getSession: () => state.session,
    getCase: () => state.caseData,
    getCommunity: () => state.community,
    getMsUntilTomorrow: () => state.msUntilTomorrow,
    postAction: (action) => postAction(action),
    openDeduce: () => {
      ensurePinnedPairForDeduce();
      showScreen('board');
      renderDeduce();
      if (USE_PHASER && paradoxGame) {
        paradoxGame.scene.start('Deduce');
      } else {
        showScreen('deduce');
      }
    },
    openArchive: () => {
      void loadArchive().then(() => {
        if (USE_PHASER && paradoxGame) {
          showScreen('board');
          paradoxGame.scene.start('Archive');
        } else {
          showScreen('archive');
        }
      });
    },
    openResult: () => {
      void refreshResult().then(() => showScreen('result'));
    },
    startPostDeductionFlow: () => {
      showScreen('board');
      void import('./phaser/createGame').then(({ startPostDeductionScenes }) => {
        startPostDeductionScenes(paradoxGame);
      });
    },
    showToast: showLocalToast,
    getProfile: () => state.profile,
    getArchiveEntries: () => state.archiveEntries,
    refreshArchive: () => loadArchive(),
    loadPracticeCase: (episode: number) => loadPractice(episode),
    getPinnedClues: () => {
      ensurePinnedPairForDeduce();
      return {
        a: clueById(state.selectedClueIds[0] ?? '') ?? null,
        b: clueById(state.selectedClueIds[1] ?? '') ?? null,
      };
    },
    setSelectedHypothesis: (hypothesisId: string) => {
      state.selectedHypothesisId = hypothesisId;
      renderDeduce();
    },
    submitDeduction: async (hypothesisId, evidenceIds) => runPhaserDeduction(hypothesisId, evidenceIds),
  });

  if (USE_PHASER) {
    canvasFallback.hidden = true;
    phaserRoot.hidden = false;
    void import('./phaser/createGame').then(({ createParadoxGame, destroyParadoxGame }) => {
      destroyParadoxGame(paradoxGame);
      paradoxGame = null;
      // Drop any orphaned canvases so Case art never stacks.
      phaserRoot.replaceChildren();
      paradoxGame = createParadoxGame(phaserRoot);
      phaserRoot.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      window.setTimeout(() => {
        phaserRoot.focus({ preventScroll: true });
        paradoxGame?.scale.refresh();
      }, 80);
    });
  } else {
    phaserRoot.hidden = true;
    canvasFallback.hidden = false;
    void import('./phaser/createGame').then(({ destroyParadoxGame }) => {
      destroyParadoxGame(paradoxGame);
      paradoxGame = null;
    });
    engine = createInvestigationEngine(simCanvas, scene, {
      onInteract: (station: PublicStation) => {
        if (station.kind === 'experiment') showExperimentPanel(scene.experimentPanel);
        void postAction({ type: 'INSPECT_STATION', stationId: station.id });
      },
      onObjective: (text) => {
        simObjective.textContent = text;
      },
    });
  }

  simInteract.onclick = () => {
    const first = scene.stations[0];
    if (first) void postAction({ type: 'INSPECT_STATION', stationId: first.id });
  };
  simNotebook.onclick = () => {
    showLocalToast(
      `Notebook: ${(state.simulation?.verifiedObservations ?? []).join(', ') || 'empty'}`
    );
  };
  simDeduceBtn.onclick = () => {
    void postAction({ type: 'OPEN_DEDUCE' });
    const inspected = state.session?.inspectedClueIds ?? [];
    if (inspected.length >= 2) {
      state.selectedClueIds = [inspected[0]!, inspected[1]!];
    }
    showScreen('deduce');
    renderDeduce();
  };

  document.querySelectorAll('[data-action]').forEach((node) => {
    const button = node as HTMLButtonElement;
    button.onclick = () => {
      try {
        const action = JSON.parse(button.dataset.action ?? '{}') as GameAction;
        void postAction(action);
      } catch (error) {
        console.error(error);
      }
    };
  });
}

async function loadPractice(episode: number): Promise<boolean> {
  const response = await fetch('/api/game/practice', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ episode }),
  });
  const data = (await response.json()) as SimulationBootstrapResponse | { status: 'error'; message: string };
  if (!('status' in data) || data.status !== 'ok' || !data.scene) {
    showLocalToast('message' in data ? data.message : 'Practice load failed.');
    return false;
  }
  state.session = data.session;
  state.simulation = data.simulation;
  state.scene = data.scene;
  state.caseData = data.case;
  state.community = data.community;
  state.profile = data.profile;
  state.selectedClueIds = [];
  topEpisode.textContent = `CASE ${String(data.scene.episode).padStart(3, '0')}`;
  topTitle.textContent = data.scene.title;
  boardIntro.textContent = data.scene.briefing;
  mountSimulation(data.scene);
  simDeduceBtn.disabled = !data.simulation.canDeduce;
  simObjective.textContent = data.simulation.objective;
  renderBoard();
  renderDeduce();
  showScreen('board');
  showLocalToast(`Practice Case ${String(episode).padStart(3, '0')} loaded.`);
  return true;
}

practiceLoad.addEventListener('click', () => {
  const episode = Number(practiceEpisode.value);
  if (!episode) {
    void bootstrap();
    return;
  }
  void loadPractice(episode);
});

async function bootstrap(): Promise<void> {
  const todayResponse = await fetch('/api/game/today');
  const today = (await todayResponse.json()) as TodayResponse;
  if (today.status !== 'ok' || !today.case) {
    topTitle.textContent = 'No active case';
    boardIntro.textContent = today.seasonComplete
      ? 'Season complete. Archive mode forthcoming.'
      : 'Daily mystery unavailable.';
    return;
  }

  state.caseData = today.case;
  state.session = today.session;
  state.community = today.community;
  state.profile = today.profile;
  state.msUntilTomorrow = today.msUntilTomorrow;
  state.selectedClueIds = today.session?.selectedClueIds ?? [];

  topEpisode.textContent = `CASE ${String(today.case.episode).padStart(3, '0')}`;
  topTitle.textContent = today.case.title;

  if (!state.session) {
    const startResponse = await fetch('/api/game/start', { method: 'POST' });
    const start = (await startResponse.json()) as StartResponse;
    if (start.status === 'ok') {
      state.session = start.session;
      state.caseData = start.case;
      state.community = start.community;
    }
  }

  // V4 interactive simulation when a scene exists (Case 001 today).
  try {
    const simResponse = await fetch('/api/game/simulation');
    if (simResponse.ok) {
      const sim = (await simResponse.json()) as SimulationBootstrapResponse;
      if (sim.status === 'ok' && sim.scene) {
        state.session = sim.session;
        state.simulation = sim.simulation;
        state.scene = sim.scene;
        state.community = sim.community;
        if (sim.case) state.caseData = sim.case;
        boardIntro.textContent = sim.scene.briefing;
        mountSimulation(sim.scene);
        // Keep briefing for Phaser Launch scene; HTML/canvas fallback dismisses below.
        if (!USE_PHASER && sim.simulation.phase === 'briefing') {
          void postAction({ type: 'DISMISS_BRIEFING' });
        }
        simDeduceBtn.disabled = !sim.simulation.canDeduce;
        simObjective.textContent = sim.simulation.objective;
      } else {
        document.getElementById('app')?.classList.remove('is-playing');
        simRoot.hidden = true;
        classicBoard.hidden = false;
      }
    }
  } catch (error) {
    console.error(error);
    document.getElementById('app')?.classList.remove('is-playing');
    simRoot.hidden = true;
    classicBoard.hidden = false;
  }

  renderBoard();
  renderDeduce();

  if (state.session?.status !== 'active') {
    await refreshResult();
    showScreen('result');
  } else {
    showScreen('board');
    if (USE_PHASER && state.scene) {
      showLocalToast('Storyboard mode: Begin → Explore → Experiment → Deduce.');
    }
  }
}

async function refreshResult(): Promise<void> {
  const response = await fetch('/api/game/result');
  if (!response.ok) return;
  const data = (await response.json()) as ResultResponse;
  if (data.status !== 'ok') return;
  state.session = data.session;
  state.caseData = data.case;
  state.community = data.community;
  state.profile = data.profile;
  state.explanation = data.explanation;
  state.reconstruction = data.reconstruction;
  state.rejectedAlternatives = data.rejectedAlternatives;
  state.shareText = data.shareText;
  state.breakdown = data.breakdown;
  renderResult();
  renderBoard();
}

coachNext.addEventListener('click', () => advanceCoach());
coachSkip.addEventListener('click', () => {
  markCoachSeen();
  coachEl.hidden = true;
});

document.querySelectorAll('.tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    const screen = (tab as HTMLButtonElement).dataset.screen as ScreenId;
    if (screen === 'archive' && USE_PHASER && paradoxGame) {
      void loadArchive().then(() => {
        showScreen('board');
        paradoxGame?.scene.start('Archive');
      });
      return;
    }
    if (screen === 'archive') {
      void loadArchive();
    }
    if (screen === 'deduce') {
      renderDeduce();
    }
    if (screen === 'result') {
      void refreshResult();
    }
    if (screen === 'board') {
      renderBoard();
    }
    showScreen(screen);
  });
});

inspectBack.addEventListener('click', () => {
  showScreen('board');
  renderBoard();
});

inspectPin.addEventListener('click', () => {
  const clueId = state.inspectingClueId;
  if (!clueId) return;
  if (state.selectedClueIds.includes(clueId)) {
    state.selectedClueIds = state.selectedClueIds.filter((id) => id !== clueId);
  } else if (state.selectedClueIds.length < 2) {
    state.selectedClueIds = [...state.selectedClueIds, clueId];
  } else {
    state.selectedClueIds = [state.selectedClueIds[1] ?? clueId, clueId];
  }
  showScreen('board');
  renderBoard();
  void persistPins();
});

async function runPhaserDeduction(
  hypothesisId: string,
  evidenceIds: string[]
): Promise<{ ok: boolean; correct: boolean; closed: boolean; message: string }> {
  state.selectedHypothesisId = hypothesisId;
  state.selectedClueIds = evidenceIds;

  try {
    const response = await fetch('/api/game/deduction', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        hypothesisId,
        evidenceIds,
      }),
    });
    const data = (await response.json()) as DeductionResponse;
    if (data.status !== 'ok') {
      setDeduceFeedback(data.message ?? 'Deduction failed.', 'invalid', false);
      return { ok: false, correct: false, closed: false, message: data.message ?? 'Deduction failed.' };
    }

    state.session = data.session;
    state.community = data.community;
    state.profile = data.profile;
    state.explanation = data.explanation;
    state.reconstruction = data.reconstruction;
    state.rejectedAlternatives = data.rejectedAlternatives;
    state.shareText = data.shareText;
    state.breakdown = data.breakdown;
    state.softHint = data.softHint;
    if (data.communityBonus && state.caseData) {
      state.caseData = {
        ...state.caseData,
        communityClue: data.communityBonus,
      };
    }

    const message = data.softHint ? `${data.feedback} ${data.softHint}` : data.feedback;
    setDeduceFeedback(message, data.feedbackKind, data.correct);
    renderAttempts();
    renderBoard();

    if (!data.correct && data.session.status === 'active') {
      pulseAttempts();
      if (data.softHint) showLocalToast('Hint unlocked on the board.');
    }
    if (data.achievementsUnlocked.length > 0) {
      showLocalToast(`Achievement: ${data.achievementsUnlocked.join(', ')}`);
    }

    if (data.session.status !== 'active') {
      renderResult();
      const hypothesis =
        state.caseData?.hypotheses.find((h) => h.id === hypothesisId) ?? null;
      const evidenceA = clueById(evidenceIds[0] ?? '');
      const evidenceB = clueById(evidenceIds[1] ?? '');
      setPostDeductionOutcome({
        correct: data.correct,
        score: data.score,
        breakdown: data.breakdown,
        explanation: data.explanation,
        reconstruction: data.reconstruction,
        rejectedAlternatives: data.rejectedAlternatives,
        shareText: data.shareText,
        achievementsUnlocked: data.achievementsUnlocked,
        hypothesisLabel: hypothesis?.label ?? null,
        hypothesisText: hypothesis?.text ?? null,
        evidenceATitle: evidenceA?.title ?? null,
        evidenceBTitle: evidenceB?.title ?? null,
        communityBonusTitle: data.communityBonus?.title ?? null,
        communityBonusDetail: data.communityBonus?.detail ?? data.communityBonus?.summary ?? null,
        session: data.session,
        community: data.community,
        profile: data.profile,
        caseData: state.caseData,
        msUntilTomorrow: state.msUntilTomorrow,
      });

      if (USE_PHASER && paradoxGame) {
        showScreen('board');
        void import('./phaser/createGame').then(({ startPostDeductionScenes }) => {
          startPostDeductionScenes(paradoxGame);
        });
      } else {
        window.setTimeout(() => showScreen('result'), 500);
      }
      return { ok: true, correct: data.correct, closed: true, message };
    }

    return { ok: true, correct: data.correct, closed: false, message };
  } catch (error) {
    console.error(error);
    setDeduceFeedback('Network error. Try again.', 'invalid', false);
    return { ok: false, correct: false, closed: false, message: 'Network error. Try again.' };
  }
}

submitDeduction.addEventListener('click', async () => {
  if (state.selectedClueIds.length !== 2 || !state.selectedHypothesisId) return;
  submitDeduction.disabled = true;
  setDeduceFeedback('Evaluating deduction…');
  const result = await runPhaserDeduction(state.selectedHypothesisId, state.selectedClueIds);
  if (!result.closed) {
    submitDeduction.disabled = false;
  }
});

copyShare.addEventListener('click', async () => {
  if (!state.shareText) return;
  try {
    await navigator.clipboard.writeText(state.shareText);
    showLocalToast('Spoiler-free result copied.');
  } catch {
    showLocalToast('Copy failed. Select the text manually.');
  }
});

async function loadArchive(): Promise<void> {
  const response = await fetch('/api/archive');
  if (!response.ok) return;
  const data = (await response.json()) as ArchiveResponse;
  if (data.status !== 'ok') return;
  renderArchive(data.entries);
}

window.setInterval(() => {
  if (state.msUntilTomorrow > 0) {
    state.msUntilTomorrow = Math.max(0, state.msUntilTomorrow - 1000);
    if (!document.getElementById('screen-result')?.hidden) {
      countdownEl.textContent = formatCountdown(state.msUntilTomorrow);
    }
  }
}, 1000);

void bootstrap().catch((error) => {
  console.error(error);
  boardIntro.textContent = 'Failed to load investigation. Refresh and try again.';
});
