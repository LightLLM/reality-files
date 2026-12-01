import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

const SCREEN_ASSETS = [
  { screen: 1, label: 'Launch', files: ['public/storyboard/01-launch.jpg'] },
  {
    screen: 2,
    label: 'Explore',
    files: ['public/tiles/chrono-station-bg.jpg', 'public/storyboard/02-explore-ref.png'],
  },
  {
    screen: 3,
    label: 'Experiment',
    files: ['public/tiles/experiment-lab-bg.jpg', 'public/storyboard/03-experiment-ref.png'],
  },
  {
    screen: 4,
    label: 'Deduce',
    files: ['public/tiles/deduce-notebook-bg.png', 'public/storyboard/04-deduce-ref.png'],
  },
  {
    screen: 5,
    label: 'Archive',
    files: ['public/storyboard/05-archive.jpg', 'public/tiles/archive-case-select.png'],
  },
  {
    screen: 6,
    label: 'Process',
    files: ['public/tiles/process-deduction-bg.png', 'public/storyboard/06-process-ref.png'],
  },
  {
    screen: 7,
    label: 'Reconstruct',
    files: ['public/tiles/reconstruct-timeline-bg.png', 'public/storyboard/07-reconstruct-ref.png'],
  },
  {
    screen: 8,
    label: 'CaseResult',
    files: ['public/tiles/case-result-bg.png', 'public/storyboard/08-result-ref.png'],
  },
  {
    screen: 9,
    label: 'Community',
    files: ['public/tiles/community-signal-bg.png', 'public/storyboard/09-community-ref.png'],
  },
  {
    screen: 10,
    label: 'NextMission',
    files: ['public/tiles/next-mission-bg.png', 'public/storyboard/10-next-ref.png'],
  },
] as const;

const SPRITES = [
  'public/sprites/investigator-walk.png',
  'public/sprites/investigator-bust.png',
  'public/sprites/investigator-back.png',
  'public/sprites/investigator-thinking.png',
  'public/sprites/investigator-celebrate.png',
] as const;

describe('phaser progression assets', () => {
  it('ships artwork for all ten storyboard screens', () => {
    for (const entry of SCREEN_ASSETS) {
      const present = entry.files.some((rel) => {
        const full = path.join(root, rel);
        return existsSync(full) && statSync(full).size > 1000;
      });
      assert.equal(present, true, `missing art for screen ${entry.screen} ${entry.label}`);
    }
  });

  it('ships investigator sprites used across celebration and process', () => {
    for (const rel of SPRITES) {
      const full = path.join(root, rel);
      assert.equal(existsSync(full), true, rel);
      assert.ok(statSync(full).size > 500, `${rel} too small`);
    }
  });
});
