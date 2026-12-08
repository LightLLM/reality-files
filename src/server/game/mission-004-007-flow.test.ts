import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { LAUNCH_DATE_UTC } from '../../shared/constants.js';
import { selectDailyCase } from '../content/daily.js';
import { getPrivateCaseByEpisode } from '../content/library.js';
import { evaluateDeduction } from './deduction.js';
import { createSession } from './session.js';
import { case004Handler } from './simulation/case004.js';
import { case005Handler } from './simulation/case005.js';
import { case006Handler } from './simulation/case006.js';
import { case007Handler } from './simulation/case007.js';

function dateForEpisode(episode: number): string {
  const launch = Date.parse(`${LAUNCH_DATE_UTC}T00:00:00.000Z`);
  return new Date(launch + (episode - 1) * 86_400_000).toISOString().slice(0, 10);
}

describe('mission 004–007 full gameplay', () => {
  it('Mission 004: explore → marker overlay → first-try solve 1000', () => {
    const dateKey = dateForEpisode(4);
    const rotation = selectDailyCase(new Date(`${dateKey}T12:00:00.000Z`));
    assert.equal(rotation.status, 'active');
    if (rotation.status === 'active') {
      assert.equal(rotation.privateCase.episode, 4);
    }

    let session = case004Handler.ensure(createSession('case-004-room', dateKey));
    session = case004Handler.apply(session, { type: 'DISMISS_BRIEFING' }).session;
    session = case004Handler.apply(session, { type: 'INSPECT_STATION', stationId: 'map' }).session;
    session = case004Handler.apply(session, { type: 'INSPECT_STATION', stationId: 'measure' }).session;
    session = case004Handler.apply(session, { type: 'PLACE_MARKER' }).session;
    session = case004Handler.apply(session, { type: 'CHECK_MARKER' }).session;
    session = case004Handler.apply(session, {
      type: 'SET_MAP_OVERLAY',
      overlay: 'raw',
    }).session;
    const e5 = case004Handler.apply(session, { type: 'RECORD_MAP_OBSERVATION' });
    session = e5.session;
    assert.ok(session.verifiedObservations?.includes('E5'), e5.toast ?? '');

    const privateCase = getPrivateCaseByEpisode(4);
    assert.ok(privateCase);
    const pair = privateCase.acceptedPairs[0];
    assert.ok(pair);
    const { result, session: closed } = evaluateDeduction(
      privateCase,
      session,
      privateCase.correctHypothesisId,
      [...pair]
    );
    assert.equal(result.correct, true);
    assert.equal(result.score, 1000);
    assert.equal(closed.status, 'solved');
    assert.ok(result.shareText?.includes('PARADOX #004'));
  });

  it('Mission 005: explore → buffer compare → first-try solve 1000', () => {
    const dateKey = dateForEpisode(5);
    const rotation = selectDailyCase(new Date(`${dateKey}T12:00:00.000Z`));
    assert.equal(rotation.status, 'active');
    if (rotation.status === 'active') {
      assert.equal(rotation.privateCase.episode, 5);
    }

    let session = case005Handler.ensure(createSession('case-005-astronaut', dateKey));
    session = case005Handler.apply(session, { type: 'DISMISS_BRIEFING' }).session;
    session = case005Handler.apply(session, { type: 'INSPECT_STATION', stationId: 'rx' }).session;
    session = case005Handler.apply(session, { type: 'INSPECT_STATION', stationId: 'buffer' }).session;
    session = case005Handler.apply(session, { type: 'SET_BUFFER', enabled: true }).session;
    session = case005Handler.apply(session, { type: 'RECORD_BUFFER_OBSERVATION' }).session;
    session = case005Handler.apply(session, { type: 'SET_BUFFER', enabled: false }).session;
    const e5 = case005Handler.apply(session, { type: 'RECORD_BUFFER_OBSERVATION' });
    session = e5.session;
    assert.ok(session.verifiedObservations?.includes('E5'), e5.toast ?? '');

    const privateCase = getPrivateCaseByEpisode(5);
    assert.ok(privateCase);
    const pair = privateCase.acceptedPairs[0];
    assert.ok(pair);
    const { result, session: closed } = evaluateDeduction(
      privateCase,
      session,
      privateCase.correctHypothesisId,
      [...pair]
    );
    assert.equal(result.correct, true);
    assert.equal(result.score, 1000);
    assert.equal(closed.status, 'solved');
    assert.ok(result.shareText?.includes('PARADOX #005'));
  });

  it('Mission 006: explore → ACB relay → first-try solve 1000', () => {
    const dateKey = dateForEpisode(6);
    const rotation = selectDailyCase(new Date(`${dateKey}T12:00:00.000Z`));
    assert.equal(rotation.status, 'active');
    if (rotation.status === 'active') {
      assert.equal(rotation.privateCase.episode, 6);
      assert.equal(rotation.privateCase.caseId, 'case-006-lighthouse');
    }

    let session = case006Handler.ensure(createSession('case-006-lighthouse', dateKey));
    session = case006Handler.apply(session, { type: 'DISMISS_BRIEFING' }).session;
    session = case006Handler.apply(session, { type: 'INSPECT_STATION', stationId: 'beacon' }).session;
    session = case006Handler.apply(session, { type: 'INSPECT_STATION', stationId: 'chart' }).session;
    session = case006Handler.apply(session, { type: 'SET_RELAY_ROUTE', route: 'ACB' }).session;
    session = case006Handler.apply(session, { type: 'SET_SOURCE', online: true }).session;
    session = case006Handler.apply(session, { type: 'RECORD_RELAY_OBSERVATION' }).session;
    session = case006Handler.apply(session, { type: 'SET_SOURCE', online: false }).session;
    const e5 = case006Handler.apply(session, { type: 'RECORD_RELAY_OBSERVATION' });
    session = e5.session;
    assert.ok(session.verifiedObservations?.includes('E5'), e5.toast ?? '');

    const privateCase = getPrivateCaseByEpisode(6);
    assert.ok(privateCase);
    const pair = privateCase.acceptedPairs[0];
    assert.ok(pair);
    const { result, session: closed } = evaluateDeduction(
      privateCase,
      session,
      privateCase.correctHypothesisId,
      [...pair]
    );
    assert.equal(result.correct, true);
    assert.equal(result.score, 1000);
    assert.equal(closed.status, 'solved');
    assert.ok(result.shareText?.includes('PARADOX #006'));
  });

  it('Mission 007: explore → routing ticks → first-try solve 1000', () => {
    const dateKey = dateForEpisode(7);
    const rotation = selectDailyCase(new Date(`${dateKey}T12:00:00.000Z`));
    assert.equal(rotation.status, 'active');
    if (rotation.status === 'active') {
      assert.equal(rotation.privateCase.episode, 7);
    }

    let session = case007Handler.ensure(createSession('case-007-clock', dateKey));
    session = case007Handler.apply(session, { type: 'DISMISS_BRIEFING' }).session;
    session = case007Handler.apply(session, {
      type: 'INSPECT_STATION',
      stationId: 'testclock',
    }).session;
    session = case007Handler.apply(session, {
      type: 'INSPECT_STATION',
      stationId: 'reference',
    }).session;
    session = case007Handler.apply(session, {
      type: 'SET_CLOCK_ROUTING',
      routing: 'faulty',
    }).session;
    for (let i = 0; i < 3; i += 1) {
      session = case007Handler.apply(session, { type: 'ADVANCE_TICK' }).session;
    }
    session = case007Handler.apply(session, { type: 'RECORD_ROUTING_OBSERVATION' }).session;
    session = case007Handler.apply(session, {
      type: 'SET_CLOCK_ROUTING',
      routing: 'corrected',
    }).session;
    for (let i = 0; i < 3; i += 1) {
      session = case007Handler.apply(session, { type: 'ADVANCE_TICK' }).session;
    }
    const e5 = case007Handler.apply(session, { type: 'RECORD_ROUTING_OBSERVATION' });
    session = e5.session;
    assert.ok(session.verifiedObservations?.includes('E5'), e5.toast ?? '');

    const privateCase = getPrivateCaseByEpisode(7);
    assert.ok(privateCase);
    const pair = privateCase.acceptedPairs[0];
    assert.ok(pair);
    const { result, session: closed } = evaluateDeduction(
      privateCase,
      session,
      privateCase.correctHypothesisId,
      [...pair]
    );
    assert.equal(result.correct, true);
    assert.equal(result.score, 1000);
    assert.equal(closed.status, 'solved');
    assert.ok(result.shareText?.includes('PARADOX #007'));
  });
});
