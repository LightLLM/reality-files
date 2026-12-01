# Playtest proof — 2026-12-01 (Case 001 relaunch)

## Live Reddit
- URL: https://www.reddit.com/r/reality_files_dev/?playtest=reality-files
- Season relaunch: `LAUNCH_DATE_UTC = 2026-12-01` → **Day 1 = Case 001**
- Day 2 (2026-12-02) → Case 002 · Day 3 (2026-12-03) → Case 003
- Use subreddit menu **Force new PARADOX post** so the feed title updates to Case 001

## Automated logic proof (`tools/playtest-proof.mjs`)
```
PASS  Public splash preview: CASE 001 — The City Without Shadows
PASS  UTC daily selection: active episode 1
PASS  Simulation registry: 7 interactive cases
PASS  Case 002 E5 awarded …
PASS  Case 002 first-try solve score 1000/1000
PASS  Live season day starts at Case 001 (2026-12-01)
PASS  Case 001 (today) E5 awarded …
PASS  Case 001 first-try solve score 1000/1000
PASS  Share text includes Reality Restored: true
PASS  Case 003 day-3 path E5 awarded …
PASS  Phaser screen art pack: 10 files present
PROOF_OK
```

## Unit suite
- `npm run test:types` → pass
- `npm run lint` → pass
- `npm run test:unit` → **28/28 pass**
  - daily rotation day1→001, day2→002, day3→003
  - all seven cases first-try 1000
  - Case 001 lighting E5 path
  - Phaser screen assets 1–10

## Case progress UX
- Splash shows `CASE 00X · DAY N/7`
- Launch shows `DAY N/7`
- Archive shows Completed / In Progress / Unlocks Day N with season day badge
- Archive API marks completed per episode dateKey via stored results
