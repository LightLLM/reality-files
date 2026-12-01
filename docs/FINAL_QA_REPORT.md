# FINAL QA REPORT — PARADOX: Reality Files

**Studio:** Telbises Studios  
**Date:** 2026-11-30 (PT) / 2026-12-01 (UTC verification window)  
**Local HEAD at audit:** `099672d` (+ uncommitted polish/docs pending approval)  
**Live Reddit install observed during gate:** `v0.0.1.152` → `v0.0.1.156` (playtest auto-upload while editing)

## Phase 1 — Repository audit

| Item | GitHub `origin/main` | Local disk | Status |
| --- | --- | --- | --- |
| Branch | `main` @ `099672d` | `main` tracking `origin/main` | Synced at audit start |
| `docs/proof/reddit-case002-result-1000.webp` | Tracked | Present | OK |
| `docs/proof/reddit-feed-case003.png` | **Missing** | Present, **untracked** | Needs commit |
| `docs/proof/reddit-splash-case003.png` | **Missing** | Present, **untracked** | Needs commit |
| `docs/proof/PLAYTEST_PROOF.md` | **Missing** | Present, **untracked** | Needs commit |
| `tools/playtest-proof.mjs` | **Missing** | Present, **untracked** | Needs commit |

**Cause:** Files were created during playtest proofing but never staged/committed. Not gitignored. Not on another branch.

## Phase 2 — Live Reddit verification

URL: https://www.reddit.com/r/reality_files_dev/?playtest=reality-files

| # | Check | Result | Evidence |
| --- | --- | --- | --- |
| 1 | Public subreddit accessibility | **PASS** | Feed loads without private-community block |
| 2 | Correct active daily case | **PASS** | UTC day → Case **003** Museum of Tomorrow (post title + splash) |
| 3 | Begin Investigation button | **PASS** | Visible on splash (`docs/proof/01-launch.png`, feed screenshots) |
| 4 | Expanded Phaser game launch | **BLOCKED** | Devvit iframe not interactable without signed-in Reddit session in automation |
| 5 | Character movement | **BLOCKED** (visual) / unit PASS for sim | Explore exists in Phaser; not visually exercised this gate |
| 6 | NPC dialogue | **BLOCKED** (visual) | Station NPC hints implemented; not visually verified |
| 7 | Equipment interaction | **BLOCKED** (visual) | `INSPECT_STATION` path exists |
| 8 | Scientific experiments | **LOGIC PASS** / visual BLOCKED | Case 002/003 E5 awarded via `tools/playtest-proof.mjs` |
| 9 | Evidence collection | **LOGIC PASS** / visual BLOCKED | Inspect + verifiedObservations in unit/proof |
| 10 | Evidence connection | **LOGIC PASS** / visual BLOCKED | Pin/pair path in unit tests |
| 11 | Correct deduction | **LOGIC PASS** | Case 002 & 003 → **1000/1000**; prior webp result artifact |
| 12 | Incorrect deduction | **LOGIC PASS** | `evaluateDeduction` / e2e wrong-hypothesis tests |
| 13 | Attempt limits | **LOGIC PASS** | Deduction tests fail after three attempts |
| 14 | Animated reconstruction | **PARTIAL** | Phaser Process/Reconstruct scenes exist; not visually captured this gate |
| 15 | Score calculation | **PASS** | Unit + proof script 1000 first-try |
| 16 | Saved progress after refresh | **NOT EXECUTED** | Requires authenticated expanded session |
| 17 | Archive navigation | **NOT EXECUTED** (visual) | Archive UI + `/api/archive` present |
| 18 | Spoiler-free sharing | **LOGIC PASS** | Share text includes “Reality Restored”; copy path in UI |

**Cases 002 & 003 complete in automated authoritative logic:** YES.  
**Cases 002 & 003 complete as full visual Reddit playthrough this gate:** NO (auth/iframe blocked).

## Phase 3 — Art direction (this gate)

Executed minimal polish only:
- Replaced dirty `hero-bust.png` / `hud-status.png` faces with `investigator-bust.png`
- Replaced labeled `items-row.png` CSS atlas crops with solid color evidence chips
- Splash uses storyboard launch backdrop + clean bust/walk proxies
- Phaser Explore still uses procedural tile rectangles (known limitation)

## Phase 4 — Mobile

| Width | Method | Result |
| --- | --- | --- |
| 375 | CDP `Emulation.setDeviceMetricsOverride` on playtest feed | Splash/feed readable; Begin visible (`docs/proof/10-mobile.png`) |
| 320 / 390 / 430 / 768 | **NOT fully re-captured this gate** | CSS ≤430 rules exist; not each width screenshoted |
| Actual Reddit mobile app | **NOT EXECUTED** | No physical device run this session |

Touch joystick code exists in Phaser Explore; **not visually verified on device**.

## Phase 5 — Community (3 players)

**BLOCKED.** No three authorized Reddit player accounts available to this agent.  
Server code rejects duplicate contributions (`You already contributed to today’s Reality Signal.`) — logic present, live 3/3 unlock **not executed**.

## Phase 6 — Automated verification

| Command | Result |
| --- | --- |
| `npm run test:types` | PASS |
| `npm run test:unit` | **25/25 PASS** |
| `npm run lint` | PASS |
| `npm run build` | PASS (Phaser chunk >500KB warning) |
| `tools/playtest-proof.mjs` | **PROOF_OK** |

Bundle note: `correctHypothesisId` / `acceptedPairs` appear under `dist/types/server/**` and server case content — **not** as client gameplay answers. Client `game.js` does not embed private answer keys (e2e “never exposes answers” test PASS). Duplicate score writes gated by `markResultStored`.

## Phase 7 — Screenshot inventory

| Required name | Status |
| --- | --- |
| `01-launch.png` | **Saved** (live splash/feed) |
| `02-railway-exploration.png` | **MISSING** — not visually captured |
| `03-scientific-experiment.png` | **MISSING** |
| `04-evidence-notebook.png` | **MISSING** |
| `05-deduction.png` | **MISSING** |
| `06-reality-restored.webp` | **Saved** (prior Case 002 1000 result) |
| `07-community-unlock.png` | **MISSING** — community test blocked |
| `08-museum-launch-feed.png` | **Saved** (Case 003 feed) |
| `09-archive.png` | **MISSING** |
| `10-mobile.png` | **Saved** (375 simulated viewport, feed) |

## Phase 8 — Demo video

**NOT EXECUTED.** No genuine <60s gameplay recording produced this gate. Do not use storyboard JPGs as demo footage.

## Release recommendation

**CONDITIONAL GO** after:
1. Founder signs in and captures missing Phase 2 visual steps + demo video.
2. Commit untracked proof + docs (approval requested before push).
3. Optional: three-account Reality Signal live test.
