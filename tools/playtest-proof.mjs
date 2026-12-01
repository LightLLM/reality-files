import { createSession } from '../src/server/game/session.ts';
import { case002Handler } from '../src/server/game/simulation/case002.ts';
import { case003Handler } from '../src/server/game/simulation/case003.ts';
import { evaluateDeduction } from '../src/server/game/deduction.ts';
import { getPrivateCaseByEpisode } from '../src/server/content/library.ts';
import { selectDailyCase } from '../src/server/content/daily.ts';
import { getPublicTodayPreview } from '../src/server/game/publicToday.ts';
import { listSimulationCaseIds } from '../src/server/game/simulation/registry.ts';

const lines = [];
const ok = (m) => lines.push(`PASS  ${m}`);
const fail = (m) => {
  lines.push(`FAIL  ${m}`);
  console.log(lines.join('\n'));
  process.exit(1);
};

const preview = await getPublicTodayPreview();
if (!preview.case) fail('public today has no case');
ok(
  `Public splash preview: CASE ${String(preview.case.episode).padStart(3, '0')} — ${preview.case.title}`
);

const daily = selectDailyCase();
ok(
  `UTC daily selection: ${daily.status}${daily.status === 'active' ? ` episode ${daily.dayIndex + 1}` : ''}`
);

const ids = listSimulationCaseIds();
if (ids.length !== 7) fail(`expected 7 sims, got ${ids.length}`);
ok(`Simulation registry: ${ids.length} interactive cases`);

// Case 002 storyboard experiment path
let session = case002Handler.ensure(createSession('case-002-train', '2026-11-30'));
session = case002Handler.apply(session, { type: 'DISMISS_BRIEFING' }).session;
session = case002Handler.apply(session, { type: 'SET_CLOCK_MODE', mode: 'faulty' }).session;
session = case002Handler.apply(session, { type: 'RECORD_CLOCK_OBSERVATION' }).session;
session = case002Handler.apply(session, { type: 'SET_CLOCK_MODE', mode: 'reference' }).session;
const rec2 = case002Handler.apply(session, { type: 'RECORD_CLOCK_OBSERVATION' });
session = rec2.session;
if (!session.verifiedObservations?.includes('E5')) fail('Case 002 E5 not awarded');
ok(`Case 002 E5 awarded (${rec2.toast})`);

const priv2 = getPrivateCaseByEpisode(2);
const pair2 = priv2.acceptedPairs[0];
const solved2 = evaluateDeduction(
  priv2,
  createSession(priv2.caseId, '2026-11-30'),
  priv2.correctHypothesisId,
  [...pair2]
);
if (!solved2.result.correct || solved2.result.score !== 1000) {
  fail('Case 002 deduction score path failed');
}
ok(`Case 002 first-try solve score ${solved2.result.score}/1000`);

// Today's case (003) E5 + solve for live day proof
let s3 = case003Handler.ensure(createSession('case-003-museum', preview.dateKey));
s3 = case003Handler.apply(s3, { type: 'SET_LAMP_LINK', mode: 'linked' }).session;
s3 = case003Handler.apply(s3, { type: 'RECORD_LAMP_OBSERVATION' }).session;
s3 = case003Handler.apply(s3, { type: 'SET_LAMP_LINK', mode: 'isolated' }).session;
const rec3 = case003Handler.apply(s3, { type: 'RECORD_LAMP_OBSERVATION' });
s3 = rec3.session;
if (!s3.verifiedObservations?.includes('E5')) fail('Case 003 E5 not awarded');
ok(`Case 003 (today) E5 awarded (${rec3.toast})`);

const priv3 = getPrivateCaseByEpisode(3);
const pair3 = priv3.acceptedPairs[0];
const solved3 = evaluateDeduction(
  priv3,
  createSession(priv3.caseId, preview.dateKey),
  priv3.correctHypothesisId,
  [...pair3]
);
if (!solved3.result.correct || solved3.result.score !== 1000) {
  fail('Case 003 deduction score path failed');
}
ok(`Case 003 first-try solve score ${solved3.result.score}/1000`);
ok(`Share text includes Reality Restored: ${String(solved3.result.shareText?.includes('Reality Restored'))}`);

console.log(lines.join('\n'));
console.log('PROOF_OK');
