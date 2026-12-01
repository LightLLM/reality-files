# Playtest proof — 2026-11-30 18:54:00Z

## Live Reddit
- URL: https://www.reddit.com/r/reality_files_dev/?playtest=reality-files
- Installed/playtest version observed: **v0.0.1.152** (playtest connected)
- Feed post: **PARADOX #003: The Museum of Tomorrow**
- Splash screenshot: `docs/proof/reddit-splash-case003.png`
- Splash shows: CASE 003 title, intro, Reality Signal, **BEGIN INVESTIGATION** (no Archive offline)

## Automated logic proof (`tools/playtest-proof.mjs`)
```
PASS  Public splash preview: CASE 003 — The Museum of Tomorrow
PASS  UTC daily selection: active episode 3
PASS  Simulation registry: 7 interactive cases
PASS  Case 002 E5 awarded (E5 verified: discrepancy only appears with the offset enabled.)
PASS  Case 002 first-try solve score 1000/1000
PASS  Case 003 (today) E5 awarded (E5 verified: predicted colour fails when the link is isolated.)
PASS  Case 003 first-try solve score 1000/1000
PASS  Share text includes Reality Restored: true
PROOF_OK
```

## Unit suite
- `npm run test:unit` → **25/25 pass**
- `npm run test:types` → pass

## Note
Expanded Phaser iframe (game.html) requires a signed-in Reddit session inside Devvit; feed splash + server logic proof cover public + authoritative gameplay paths.
