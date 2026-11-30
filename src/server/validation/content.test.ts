import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { validateCaseLibrary } from './content.js';

describe('case library validation', () => {
  it('accepts the seven launch cases', () => {
    const issues = validateCaseLibrary();
    assert.deepEqual(issues, []);
  });
});
