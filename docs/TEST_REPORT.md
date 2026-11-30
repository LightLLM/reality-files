# Test Report

**Updated:** 2026-11-29  
**Playtest:** v0.0.1.127 @ https://www.reddit.com/r/reality_files_dev/?playtest=reality-files  
**Git:** `b107c84`

## Automated

| Command | Result |
| --- | --- |
| `npm run test:unit` | **24/24 pass** (E5 gates for Cases 001–007) |
| `npm run test:types` | pass |
| `npm run lint` | pass |
| `npm run build` | pass |

## Simulation E5 assertions

- Case 001: E5 only after directional + diffuse chamber records; reset keeps E5.
- Case 002: E5 after faulty + reference clock replays.
- Case 003: E5 after linked + isolated lamp runs.
- Case 004: E5 after marker check + raw overlay record.
- Case 005: E5 after buffer on/off observations.
- Case 006: E5 after ACB source on + isolated observations.
- Case 007: E5 after ≥3 ticks in faulty and corrected routing (ensure merges defaults over empty `experimentState`).

## Manual / platform

| Check | Status |
| --- | --- |
| Reddit Case 002 classic solve | Previously verified (1000/1000) |
| Devvit playtest install | **v0.0.1.127** on `r/reality_files_dev` |
| Practice loader 001–007 (signed-in) | Open playtest URL as approved member |
| Second-account Reality Signal | Deferred |
| Mobile Reddit app | Deferred |
