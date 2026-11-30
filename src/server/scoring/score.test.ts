import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { calculateScore, isAcceptedPair, normalizePair } from './score.js';

describe('calculateScore', () => {
  it('awards max score on first attempt', () => {
    assert.equal(calculateScore(1).total, 1000);
  });

  it('reduces attempt bonus on later tries', () => {
    assert.equal(calculateScore(2).total, 950);
    assert.equal(calculateScore(3).total, 900);
  });
});

describe('evidence pairs', () => {
  it('normalizes pair order', () => {
    assert.deepEqual(normalizePair(['b', 'a']), ['a', 'b']);
  });

  it('accepts unordered pairs', () => {
    assert.equal(
      isAcceptedPair(['c1', 'c2'], [
        ['c2', 'c1'],
        ['c3', 'c4'],
      ]),
      true
    );
  });
});
