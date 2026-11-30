import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createSession } from '../session.js';
import { CASE001_OBS, case001Handler } from './case001.js';
import { case002Handler } from './case002.js';
import { listSimulationCaseIds } from './registry.js';

describe('case001 lighting simulation', () => {
  it('awards E5 only after both chamber modes are recorded', () => {
    let session = case001Handler.ensure(
      createSession('case-001-shadows', '2026-11-29')
    );

    session = case001Handler.apply(session, {
      type: 'INSPECT_STATION',
      stationId: 'statue',
    }).session;
    assert.ok(session.verifiedObservations?.includes('E1'));
    assert.ok(session.inspectedClueIds.includes(CASE001_OBS.E1));

    session = case001Handler.apply(session, {
      type: 'SET_CHAMBER_LIGHT_MODE',
      mode: 'directional',
    }).session;
    session = case001Handler.apply(session, {
      type: 'RECORD_CHAMBER_OBSERVATION',
    }).session;
    assert.equal(session.verifiedObservations?.includes('E5'), false);

    session = case001Handler.apply(session, {
      type: 'SET_CHAMBER_LIGHT_MODE',
      mode: 'diffuse',
    }).session;
    session = case001Handler.apply(session, {
      type: 'RECORD_CHAMBER_OBSERVATION',
    }).session;

    assert.ok(session.verifiedObservations?.includes('E5'));
    assert.ok(session.inspectedClueIds.includes(CASE001_OBS.E5));
  });

  it('keeps verified E5 when chamber controls are reset', () => {
    let session = case001Handler.ensure(
      createSession('case-001-shadows', '2026-11-29')
    );
    session = case001Handler.apply(session, {
      type: 'SET_CHAMBER_LIGHT_MODE',
      mode: 'directional',
    }).session;
    session = case001Handler.apply(session, {
      type: 'RECORD_CHAMBER_OBSERVATION',
    }).session;
    session = case001Handler.apply(session, {
      type: 'SET_CHAMBER_LIGHT_MODE',
      mode: 'diffuse',
    }).session;
    session = case001Handler.apply(session, {
      type: 'RECORD_CHAMBER_OBSERVATION',
    }).session;
    session = case001Handler.apply(session, { type: 'RESET_EXPERIMENT' }).session;

    assert.ok(session.verifiedObservations?.includes('E5'));
  });
});

describe('simulation registry', () => {
  it('registers all seven interactive cases', () => {
    assert.equal(listSimulationCaseIds().length, 7);
  });

  it('awards Case 002 E5 after faulty and reference replays', () => {
    let session = case002Handler.ensure(
      createSession('case-002-train', '2026-11-30')
    );
    session = case002Handler.apply(session, {
      type: 'SET_CLOCK_MODE',
      mode: 'faulty',
    }).session;
    session = case002Handler.apply(session, {
      type: 'RECORD_CLOCK_OBSERVATION',
    }).session;
    session = case002Handler.apply(session, {
      type: 'SET_CLOCK_MODE',
      mode: 'reference',
    }).session;
    session = case002Handler.apply(session, {
      type: 'RECORD_CLOCK_OBSERVATION',
    }).session;
    assert.ok(session.verifiedObservations?.includes('E5'));
  });
});
