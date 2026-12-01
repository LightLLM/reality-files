import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSession } from '../src/server/game/session.ts';
import { case001Handler } from '../src/server/game/simulation/case001.ts';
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
let session = case002Handler.ensure(createSession('case-002-train', '2026-12-02'));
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
  createSession(priv2.caseId, '2026-12-02'),
  priv2.correctHypothesisId,
  [...pair2]
);
if (!solved2.result.correct || solved2.result.score !== 1000) {
  fail('Case 002 deduction score path failed');
}
ok(`Case 002 first-try solve score ${solved2.result.score}/1000`);

if (preview.case.episode !== 1) {
  fail(`expected live Case 001 on relaunch day, got episode ${preview.case.episode}`);
}
ok(`Live season day starts at Case 001 (${preview.dateKey})`);

// Today's case (001) E5 + solve for live day proof
let s1 = case001Handler.ensure(createSession('case-001-shadows', preview.dateKey));
s1 = case001Handler.apply(s1, { type: 'SET_CHAMBER_LIGHT_MODE', mode: 'directional' }).session;
s1 = case001Handler.apply(s1, { type: 'RECORD_CHAMBER_OBSERVATION' }).session;
s1 = case001Handler.apply(s1, { type: 'SET_CHAMBER_LIGHT_MODE', mode: 'diffuse' }).session;
const rec1 = case001Handler.apply(s1, { type: 'RECORD_CHAMBER_OBSERVATION' });
s1 = rec1.session;
if (!s1.verifiedObservations?.includes('E5')) fail('Case 001 E5 not awarded');
ok(`Case 001 (today) E5 awarded (${rec1.toast})`);

const priv1 = getPrivateCaseByEpisode(1);
const pair1 = priv1.acceptedPairs[0];
const solved1 = evaluateDeduction(
  priv1,
  createSession(priv1.caseId, preview.dateKey),
  priv1.correctHypothesisId,
  [...pair1]
);
if (!solved1.result.correct || solved1.result.score !== 1000) {
  fail('Case 001 deduction score path failed');
}
ok(`Case 001 first-try solve score ${solved1.result.score}/1000`);
ok(
  `Share text includes Reality Restored: ${String(solved1.result.shareText?.includes('Reality Restored'))}`
);

// Keep Case 003 path covered for day-3 progression
let s3 = case003Handler.ensure(createSession('case-003-museum', '2026-12-03'));
s3 = case003Handler.apply(s3, { type: 'SET_LAMP_LINK', mode: 'linked' }).session;
s3 = case003Handler.apply(s3, { type: 'RECORD_LAMP_OBSERVATION' }).session;
s3 = case003Handler.apply(s3, { type: 'SET_LAMP_LINK', mode: 'isolated' }).session;
const rec3 = case003Handler.apply(s3, { type: 'RECORD_LAMP_OBSERVATION' });
if (!rec3.session.verifiedObservations?.includes('E5')) fail('Case 003 E5 not awarded');
ok(`Case 003 day-3 path E5 awarded (${rec3.toast})`);

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const screenArts = [
  'public/tiles/case001-explore-bg.jpg',
  'public/tiles/case001-experiment-bg.jpg',
  'public/tiles/chrono-station-bg.jpg',
  'public/tiles/experiment-lab-bg.jpg',
  'public/tiles/deduce-notebook-bg.png',
  'public/tiles/process-deduction-bg.png',
  'public/tiles/reconstruct-timeline-bg.png',
  'public/tiles/case-result-bg.png',
  'public/tiles/community-signal-bg.png',
  'public/tiles/next-mission-bg.png',
];
for (const rel of screenArts) {
  const full = path.join(root, rel);
  if (!existsSync(full) || statSync(full).size < 1000) fail(`missing screen art ${rel}`);
}
ok(`Phaser screen art pack: ${screenArts.length} files present`);

console.log(lines.join('\n'));
console.log('PROOF_OK');
