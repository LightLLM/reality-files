import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createSession } from '../session.js';
import { CASE001_OBS, case001Handler } from './case001.js';
import { case002Handler } from './case002.js';
import { case003Handler } from './case003.js';
import { case004Handler } from './case004.js';
import { case005Handler } from './case005.js';
import { case006Handler } from './case006.js';
import { case007Handler } from './case007.js';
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

  it('awards Case 003 E5 after linked and isolated lamp runs', () => {
    let session = case003Handler.ensure(
      createSession('case-003-museum', '2026-12-01')
    );
    session = case003Handler.apply(session, {
      type: 'SET_LAMP_LINK',
      mode: 'linked',
    }).session;
    session = case003Handler.apply(session, {
      type: 'RECORD_LAMP_OBSERVATION',
    }).session;
    session = case003Handler.apply(session, {
      type: 'SET_LAMP_LINK',
      mode: 'isolated',
    }).session;
    session = case003Handler.apply(session, {
      type: 'RECORD_LAMP_OBSERVATION',
    }).session;
    assert.ok(session.verifiedObservations?.includes('E5'));
  });

  it('awards Case 004 E5 after marker check and overlay record', () => {
    let session = case004Handler.ensure(
      createSession('case-004-room', '2026-12-02')
    );
    session = case004Handler.apply(session, { type: 'PLACE_MARKER' }).session;
    session = case004Handler.apply(session, { type: 'CHECK_MARKER' }).session;
    session = case004Handler.apply(session, {
      type: 'SET_MAP_OVERLAY',
      overlay: 'raw',
    }).session;
    session = case004Handler.apply(session, {
      type: 'RECORD_MAP_OBSERVATION',
    }).session;
    assert.ok(session.verifiedObservations?.includes('E5'));
  });

  it('awards Case 005 E5 after buffer on/off observations', () => {
    let session = case005Handler.ensure(
      createSession('case-005-astronaut', '2026-12-03')
    );
    session = case005Handler.apply(session, {
      type: 'SET_BUFFER',
      enabled: true,
    }).session;
    session = case005Handler.apply(session, {
      type: 'RECORD_BUFFER_OBSERVATION',
    }).session;
    session = case005Handler.apply(session, {
      type: 'SET_BUFFER',
      enabled: false,
    }).session;
    session = case005Handler.apply(session, {
      type: 'RECORD_BUFFER_OBSERVATION',
    }).session;
    assert.ok(session.verifiedObservations?.includes('E5'));
  });

  it('awards Case 006 E5 after ACB source on/off observations', () => {
    let session = case006Handler.ensure(
      createSession('case-006-lighthouse', '2026-12-04')
    );
    session = case006Handler.apply(session, {
      type: 'SET_RELAY_ROUTE',
      route: 'ACB',
    }).session;
    session = case006Handler.apply(session, {
      type: 'SET_SOURCE',
      online: true,
    }).session;
    session = case006Handler.apply(session, {
      type: 'RECORD_RELAY_OBSERVATION',
    }).session;
    session = case006Handler.apply(session, {
      type: 'SET_SOURCE',
      online: false,
    }).session;
    session = case006Handler.apply(session, {
      type: 'RECORD_RELAY_OBSERVATION',
    }).session;
    assert.ok(session.verifiedObservations?.includes('E5'));
  });

  it('awards Case 007 E5 after faulty and corrected tick records', () => {
    let session = case007Handler.ensure(
      createSession('case-007-clock', '2026-12-05')
    );
    session = case007Handler.apply(session, {
      type: 'SET_CLOCK_ROUTING',
      routing: 'faulty',
    }).session;
    for (let i = 0; i < 3; i += 1) {
      session = case007Handler.apply(session, { type: 'ADVANCE_TICK' }).session;
    }
    session = case007Handler.apply(session, {
      type: 'RECORD_ROUTING_OBSERVATION',
    }).session;
    session = case007Handler.apply(session, {
      type: 'SET_CLOCK_ROUTING',
      routing: 'corrected',
    }).session;
    for (let i = 0; i < 3; i += 1) {
      session = case007Handler.apply(session, { type: 'ADVANCE_TICK' }).session;
    }
    session = case007Handler.apply(session, {
      type: 'RECORD_ROUTING_OBSERVATION',
    }).session;
    assert.ok(session.verifiedObservations?.includes('E5'));
  });
});
