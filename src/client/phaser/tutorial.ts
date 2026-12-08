import Phaser from 'phaser';

const STORAGE_KEY = 'reality-files-phaser-coach-v2';

export type TutorialBeat = 'launch' | 'explore' | 'experiment' | 'deduce';

type BeatCopy = {
  step: string;
  title: string;
  body: string;
  action: string;
};

const BEATS: Record<TutorialBeat, BeatCopy> = {
  launch: {
    step: '1 / 4',
    title: 'How to play',
    body: 'Walk the scene → inspect stations → run the experiment → connect two clues and submit your explanation (3 attempts).',
    action: 'Next: start investigation',
  },
  explore: {
    step: '2 / 4',
    title: 'Move & inspect',
    body: 'WASD or the left pad to walk. Get close to a glowing station, then press E or tap Interact.',
    action: 'Got it — explore',
  },
  experiment: {
    step: '3 / 4',
    title: 'Run both compares',
    body: 'Switch modes (Faulty/Reference or Linked/Isolated), tap Record for each. That unlocks the decisive evidence.',
    action: 'Got it — run experiment',
  },
  deduce: {
    step: '4 / 4',
    title: 'Make the call',
    body: 'Pin two clues that support one explanation, pick a hypothesis, then Submit. You have 3 attempts.',
    action: 'Got it — deduce',
  },
};

export function tutorialDone(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return true;
  }
}

export function markTutorialDone(): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, '1');
  } catch {
    // ignore
  }
}

export function beatSeen(beat: TutorialBeat): boolean {
  try {
    return window.localStorage.getItem(`${STORAGE_KEY}:${beat}`) === '1';
  } catch {
    return true;
  }
}

export function markBeatSeen(beat: TutorialBeat): void {
  try {
    window.localStorage.setItem(`${STORAGE_KEY}:${beat}`, '1');
  } catch {
    // ignore
  }
}

/** First-time coach card with step label, instruction, continue + skip. */
export function showTutorialTip(
  scene: Phaser.Scene,
  beat: TutorialBeat,
  options?: {
    force?: boolean;
    onContinue?: () => void;
    onDismiss?: () => void;
  }
): void {
  if (!options?.force && (tutorialDone() || beatSeen(beat))) {
    options?.onDismiss?.();
    return;
  }

  const { width, height } = scene.scale;
  const copy = BEATS[beat];
  const panelW = Math.min(width - 28, 560);
  const panelH = beat === 'launch' ? 168 : 132;
  const cx = width / 2;
  // Keep launch coach centered so it never covers BEGIN INVESTIGATION.
  const cy =
    beat === 'launch' ? Math.min(height * 0.46, height - panelH / 2 - 72) : height - panelH / 2 - 16;

  const root = scene.add.container(0, 0).setDepth(50).setScrollFactor(0);

  const dim = scene.add
    .rectangle(width / 2, height / 2, width, height, 0x02080e, beat === 'launch' ? 0.35 : 0.18)
    .setInteractive();

  const panel = scene.add
    .rectangle(cx, cy, panelW, panelH, 0x041018, 0.96)
    .setStrokeStyle(2, 0x3dd6c6);

  const crisp = Math.max(2, Math.round(window.devicePixelRatio || 2));
  const step = scene.add
    .text(cx - panelW / 2 + 16, cy - panelH / 2 + 12, `TUTORIAL  ${copy.step}`, {
      fontFamily: 'Segoe UI, sans-serif',
      fontSize: '12px',
      color: '#7fd9ff',
      resolution: crisp,
    })
    .setOrigin(0, 0);

  const title = scene.add
    .text(cx - panelW / 2 + 16, cy - panelH / 2 + 32, copy.title, {
      fontFamily: 'Segoe UI, sans-serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#e8f7ff',
      resolution: crisp,
    })
    .setOrigin(0, 0);

  const body = scene.add
    .text(cx - panelW / 2 + 16, cy - panelH / 2 + 58, copy.body, {
      fontFamily: 'Segoe UI, sans-serif',
      fontSize: '14px',
      color: '#c7dceb',
      wordWrap: { width: panelW - 32 },
      resolution: crisp,
    })
    .setOrigin(0, 0);

  const finishBeat = (advance: boolean) => {
    markBeatSeen(beat);
    if (beat === 'deduce') markTutorialDone();
    root.destroy(true);
    if (advance) options?.onContinue?.();
    options?.onDismiss?.();
  };

  const skip = scene.add
    .text(cx - panelW / 2 + 16, cy + panelH / 2 - 22, 'Skip tutorial', {
      fontFamily: 'Segoe UI, sans-serif',
      fontSize: '12px',
      color: '#9ec9da',
      resolution: crisp,
    })
    .setOrigin(0, 0.5)
    .setInteractive({ useHandCursor: true });
  skip.on('pointerdown', () => {
    markTutorialDone();
    finishBeat(false);
  });

  const continueBtn = scene.add
    .rectangle(cx + panelW / 2 - 110, cy + panelH / 2 - 22, 200, 36, 0x1ec8b8)
    .setStrokeStyle(2, 0xa8fff4)
    .setInteractive({ useHandCursor: true });
  const continueLabel = scene.add
    .text(cx + panelW / 2 - 110, cy + panelH / 2 - 22, copy.action, {
      fontFamily: 'Segoe UI, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#042028',
      resolution: crisp,
    })
    .setOrigin(0.5);

  continueBtn.on('pointerover', () => continueBtn.setFillStyle(0x3ad8c8));
  continueBtn.on('pointerout', () => continueBtn.setFillStyle(0x1ec8b8));
  continueBtn.on('pointerdown', () => finishBeat(true));

  // Soft pulse so the continue CTA is obvious
  scene.tweens.add({
    targets: continueBtn,
    scaleX: 1.04,
    scaleY: 1.04,
    duration: 520,
    yoyo: true,
    repeat: 3,
  });

  root.add([dim, panel, step, title, body, skip, continueBtn, continueLabel]);

  // Auto-advance only after players have had time to read (not interruptive on launch)
  if (beat !== 'launch') {
    scene.time.delayedCall(14000, () => {
      if (root.active) finishBeat(false);
    });
  }
}
