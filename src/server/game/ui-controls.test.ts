import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

describe('investigation UI control wiring', () => {
  it('ships board tabs and primary CTA controls', () => {
    const html = readFileSync(path.join(root, 'src/client/game.html'), 'utf8');
    for (const needle of [
      'data-screen="board"',
      'data-screen="deduce"',
      'data-screen="result"',
      'data-screen="archive"',
      'id="practice-load"',
      'Load episode',
      'id="submit-deduction"',
      'Submit deduction',
      'id="sim-interact"',
      'id="sim-deduce"',
      'id="copy-share"',
      'id="coach-next"',
      'id="coach-skip"',
    ]) {
      assert.ok(html.includes(needle), `missing control: ${needle}`);
    }
  });

  it('ships experiment panels for all seven case interaction sets', () => {
    const html = readFileSync(path.join(root, 'src/client/game.html'), 'utf8');
    for (const panel of [
      'id="exp-lighting"',
      'id="exp-clock"',
      'id="exp-lamp"',
      'id="exp-marker"',
      'id="exp-buffer"',
      'id="exp-relay"',
      'id="exp-routing"',
    ]) {
      assert.ok(html.includes(panel), `missing experiment panel ${panel}`);
    }

    for (const action of [
      'SET_CHAMBER_LIGHT_MODE',
      'SET_CLOCK_MODE',
      'SET_LAMP_LINK',
      'PLACE_MARKER',
      'SET_BUFFER',
      'SET_RELAY_ROUTE',
      'SET_CLOCK_ROUTING',
      'RECORD_CHAMBER_OBSERVATION',
      'RECORD_CLOCK_OBSERVATION',
      'RECORD_LAMP_OBSERVATION',
      'RECORD_MAP_OBSERVATION',
      'RECORD_BUFFER_OBSERVATION',
      'RECORD_RELAY_OBSERVATION',
      'RECORD_ROUTING_OBSERVATION',
    ]) {
      assert.ok(html.includes(action), `missing action wiring ${action}`);
    }
  });

  it('exposes practice options for every season episode', () => {
    const html = readFileSync(path.join(root, 'src/client/game.html'), 'utf8');
    for (const episode of [1, 2, 3, 4, 5, 6, 7]) {
      assert.ok(
        html.includes(`value="${episode}"`),
        `missing practice option for episode ${episode}`
      );
    }
  });

  it('keeps splash CTA wired to expanded game mode', () => {
    const splashHtml = readFileSync(path.join(root, 'src/client/splash.html'), 'utf8');
    const splashTs = readFileSync(path.join(root, 'src/client/splash.ts'), 'utf8');
    assert.ok(splashHtml.includes('id="start-button"'));
    assert.ok(splashHtml.includes('Start investigation'));
    assert.ok(splashTs.includes("requestExpandedMode(event, 'game')"));
    assert.ok(splashTs.includes('currentStreak'));
  });
});
