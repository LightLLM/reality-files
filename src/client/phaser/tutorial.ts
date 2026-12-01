import Phaser from 'phaser';

const STORAGE_KEY = 'reality-files-phaser-coach-v1';

export type TutorialBeat = 'launch' | 'explore' | 'experiment' | 'deduce';

const BEATS: Record<TutorialBeat, string> = {
  launch: 'Begin the case. Walk the scene, inspect stations, then run the decisive experiment.',
  explore: 'Move with WASD / pad. Press E or Interact when near a glowing station.',
  experiment: 'Run both compares, then Record. Deduction unlocks after the decisive evidence.',
  deduce: 'Pin two clues that fit one explanation, pick a hypothesis, submit (3 attempts).',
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

/** Short contextual tip; auto-dismisses. Skipped if tutorial already finished. */
export function showTutorialTip(
  scene: Phaser.Scene,
  beat: TutorialBeat,
  options?: { force?: boolean; onDismiss?: () => void }
): void {
  if (!options?.force && (tutorialDone() || beatSeen(beat))) {
    options?.onDismiss?.();
    return;
  }

  const { width, height } = scene.scale;
  const root = scene.add.container(0, 0).setDepth(40).setScrollFactor(0);

  const panel = scene.add
    .rectangle(width / 2, height - 88, Math.min(width - 24, 520), 56, 0x041018, 0.92)
    .setStrokeStyle(2, 0x3dd6c6);
  const text = scene.add
    .text(width / 2 - 40, height - 88, BEATS[beat], {
      fontFamily: 'Segoe UI, sans-serif',
      fontSize: '13px',
      color: '#e8f7ff',
      wordWrap: { width: Math.min(width - 120, 400) },
    })
    .setOrigin(0.5);

  const dismiss = () => {
    markBeatSeen(beat);
    if (beat === 'deduce') markTutorialDone();
    root.destroy(true);
    options?.onDismiss?.();
  };

  const skip = scene.add
    .text(width / 2 + Math.min(width - 24, 520) / 2 - 28, height - 88, 'OK', {
      fontFamily: 'Segoe UI, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#042028',
      backgroundColor: '#3dd6c6',
      padding: { x: 10, y: 6 },
    })
    .setOrigin(0.5)
    .setInteractive({ useHandCursor: true });
  skip.on('pointerdown', dismiss);

  root.add([panel, text, skip]);
  scene.time.delayedCall(6500, () => {
    if (root.active) dismiss();
  });
}
