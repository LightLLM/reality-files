import { requestExpandedMode } from '@devvit/web/client';
import type { TodayResponse } from '../shared/api';

const episodeEl = document.getElementById('episode') as HTMLParagraphElement;
const titleEl = document.getElementById('title') as HTMLHeadingElement;
const hookEl = document.getElementById('hook') as HTMLParagraphElement;
const coverEl = document.getElementById('cover') as HTMLDivElement;
const signalLabelEl = document.getElementById('signal-label') as HTMLSpanElement;
const signalCountEl = document.getElementById('signal-count') as HTMLParagraphElement;
const signalFillEl = document.getElementById('signal-fill') as HTMLDivElement;
const signalBarEl = document.getElementById('signal-bar') as HTMLDivElement;
const streakChipEl = document.getElementById('streak-chip') as HTMLParagraphElement;
const startButton = document.getElementById('start-button') as HTMLButtonElement;

startButton.addEventListener('click', (event) => {
  requestExpandedMode(event, 'game');
});

function applyToday(data: TodayResponse): void {
  if (!data.case) {
    titleEl.textContent = data.seasonComplete
      ? 'Season archive complete'
      : 'Launch pending';
    hookEl.textContent = data.seasonComplete
      ? 'All launch mysteries have been released. Open expanded view for practice.'
      : 'The Reality Archive opens soon.';
    episodeEl.textContent = 'CASE —';
    startButton.disabled = false;
    startButton.textContent = data.seasonComplete ? 'Open archive' : 'Preview';
    return;
  }

  const seasonDay = data.seasonDay || data.case.episode;
  episodeEl.textContent = `CASE ${String(data.case.episode).padStart(3, '0')} · DAY ${seasonDay}/7`;
  titleEl.textContent = data.case.title;
  hookEl.textContent = data.case.intro;
  coverEl.innerHTML = data.case.coverVisual;
  coverEl.setAttribute('aria-label', data.case.coverAlt);

  const streak = data.profile.currentStreak;
  if (streak > 0) {
    streakChipEl.hidden = false;
    streakChipEl.textContent = `Streak ${streak}`;
  } else {
    streakChipEl.hidden = true;
  }

  const ratio = Math.round(data.community.signalRatio * 100);
  signalLabelEl.textContent = data.community.signalLabel;
  signalCountEl.textContent = `${data.community.investigators} / ${data.community.threshold} investigators`;
  signalFillEl.style.width = `${ratio}%`;
  signalBarEl.setAttribute('aria-valuenow', String(ratio));

  if (data.session?.status === 'solved') {
    startButton.textContent = 'View reconstruction';
  } else if (data.session?.status === 'failed') {
    startButton.textContent = 'Review case file';
  } else if (data.session) {
    startButton.textContent = 'Continue investigation';
  } else {
    startButton.textContent = 'Begin investigation';
  }
  startButton.disabled = false;
}

async function loadToday(): Promise<void> {
  try {
    const response = await fetch('/api/game/today');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = (await response.json()) as TodayResponse;
    if (data.status !== 'ok') {
      throw new Error('Unexpected response');
    }
    applyToday(data);
  } catch (error) {
    console.error(error);
    episodeEl.textContent = 'CASE 001 · DAY 1/7';
    titleEl.textContent = 'The City Without Shadows';
    hookEl.textContent =
      'At dawn, the city loses its shadows. Open expanded view to investigate.';
    signalLabelEl.textContent = 'Signal pending';
    signalCountEl.textContent = '— / — investigators';
    startButton.disabled = false;
    startButton.textContent = 'Start investigation';
  }
}

void loadToday();
