import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { LAUNCH_DATE_UTC } from '../../shared/constants.js';
import { selectDailyCase } from '../content/daily.js';
import { getPrivateCaseByEpisode } from '../content/library.js';
import { evaluateDeduction } from './deduction.js';
import { createSession } from './session.js';
import { CASE001_OBS, case001Handler } from './simulation/case001.js';
import { case002Handler } from './simulation/case002.js';
import { case003Handler } from './simulation/case003.js';

function dateForEpisode(episode: number): string {
  const launch = Date.parse(`${LAUNCH_DATE_UTC}T00:00:00.000Z`);
  return new Date(launch + (episode - 1) * 86_400_000).toISOString().slice(0, 10);
}

describe('mission 001–003 full gameplay', () => {
  it('Mission 001: explore → chamber compare → first-try solve 1000', () => {
    const dateKey = dateForEpisode(1);
    const rotation = selectDailyCase(new Date(`${dateKey}T12:00:00.000Z`));
    assert.equal(rotation.status, 'active');
    if (rotation.status === 'active') {
      assert.equal(rotation.privateCase.episode, 1);
    }

    let session = case001Handler.ensure(createSession('case-001-shadows', dateKey));
    session = case001Handler.apply(session, { type: 'DISMISS_BRIEFING' }).session;
    assert.equal(session.phase, 'explore');

    session = case001Handler.apply(session, {
      type: 'INSPECT_STATION',
      stationId: 'statue',
    }).session;
    session = case001Handler.apply(session, {
      type: 'INSPECT_STATION',
      stationId: 'maintenance',
    }).session;
    assert.ok(session.verifiedObservations?.includes('E1'));
    assert.ok(session.verifiedObservations?.includes('E3'));
    assert.ok(session.inspectedClueIds.includes(CASE001_OBS.E1));
    assert.ok(session.inspectedClueIds.includes(CASE001_OBS.E3));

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
    const e5 = case001Handler.apply(session, {
      type: 'RECORD_CHAMBER_OBSERVATION',
    });
    session = e5.session;
    assert.ok(session.verifiedObservations?.includes('E5'), e5.toast ?? '');
    assert.ok(session.completedExperiments?.includes('chamber-compare'));

    const privateCase = getPrivateCaseByEpisode(1);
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
    assert.ok(result.shareText?.includes('Reality Restored'));
    assert.ok(result.reconstruction && result.reconstruction.length > 0);
  });

  it('Mission 002: explore → clock compare → first-try solve 1000', () => {
    const dateKey = dateForEpisode(2);
    const rotation = selectDailyCase(new Date(`${dateKey}T12:00:00.000Z`));
    assert.equal(rotation.status, 'active');
    if (rotation.status === 'active') {
      assert.equal(rotation.privateCase.episode, 2);
    }

    let session = case002Handler.ensure(createSession('case-002-train', dateKey));
    session = case002Handler.apply(session, { type: 'DISMISS_BRIEFING' }).session;
    session = case002Handler.apply(session, {
      type: 'INSPECT_STATION',
      stationId: 'board',
    }).session;
    session = case002Handler.apply(session, {
      type: 'INSPECT_STATION',
      stationId: 'memo',
    }).session;
    assert.ok(session.inspectedClueIds.includes('c2-arrival'));
    assert.ok(session.inspectedClueIds.includes('c2-timezone'));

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
    const e5 = case002Handler.apply(session, {
      type: 'RECORD_CLOCK_OBSERVATION',
    });
    session = e5.session;
    assert.ok(session.verifiedObservations?.includes('E5'), e5.toast ?? '');

    const privateCase = getPrivateCaseByEpisode(2);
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
    assert.ok(result.shareText?.includes('PARADOX #002'));
  });

  it('Mission 003: explore → lamp compare → first-try solve 1000', () => {
    const dateKey = dateForEpisode(3);
    const rotation = selectDailyCase(new Date(`${dateKey}T12:00:00.000Z`));
    assert.equal(rotation.status, 'active');
    if (rotation.status === 'active') {
      assert.equal(rotation.privateCase.episode, 3);
    }

    let session = case003Handler.ensure(createSession('case-003-museum', dateKey));
    session = case003Handler.apply(session, { type: 'DISMISS_BRIEFING' }).session;
    session = case003Handler.apply(session, {
      type: 'INSPECT_STATION',
      stationId: 'exhibit',
    }).session;
    session = case003Handler.apply(session, {
      type: 'INSPECT_STATION',
      stationId: 'schedule',
    }).session;
    assert.ok(session.inspectedClueIds.includes('c3-paper'));
    assert.ok(session.inspectedClueIds.includes('c3-press'));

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
    const e5 = case003Handler.apply(session, {
      type: 'RECORD_LAMP_OBSERVATION',
    });
    session = e5.session;
    assert.ok(session.verifiedObservations?.includes('E5'), e5.toast ?? '');

    const privateCase = getPrivateCaseByEpisode(3);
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
    assert.ok(result.shareText?.includes('PARADOX #003'));
  });

  it('rejects wrong hypothesis on each mission without closing the case', () => {
    for (const episode of [1, 2, 3] as const) {
      const privateCase = getPrivateCaseByEpisode(episode);
      assert.ok(privateCase);
      const wrong = privateCase.hypotheses.find(
        (h) => h.id !== privateCase.correctHypothesisId
      );
      assert.ok(wrong);
      const pair = privateCase.acceptedPairs[0];
      assert.ok(pair);
      const session = createSession(privateCase.caseId, dateForEpisode(episode));
      const { result, session: next } = evaluateDeduction(
        privateCase,
        session,
        wrong.id,
        [...pair]
      );
      assert.equal(result.correct, false, `episode ${episode}`);
      assert.equal(next.status, 'active', `episode ${episode}`);
      assert.equal(result.score, 0, `episode ${episode}`);
    }
  });
});
