# HANDOFF — PARADOX: Reality Files

## Repository state

Devvit Web app built on the official starter in `C:\Users\mnisa\reality-files`.

- **App name:** `reality-files`
- **CLI logged in as:** `u/Infinite-Success197`
- **Configured playtest subreddit:** `r/reality_files_dev`
- **Playtest version verified:** `v0.0.1.37`

## Live links

| Link | URL |
| --- | --- |
| Playtest feed | https://www.reddit.com/r/reality_files_dev/?playtest=reality-files |
| Permanent post (2026-11-29) | https://www.reddit.com/r/reality_files_dev/comments/1y8x7tr/realityfiles/ |

## Prerequisites

- Node.js 24+
- Devvit CLI auth: `npm run login` (already done on this machine)
- Moderate access to `r/reality_files_dev` (or another <200 member test subreddit)

## Verified setup commands

```bash
npm install
npm run test:types
npm run test:unit
npm run lint
npm run build
npx devvit playtest
```

## Manual Reddit steps (done 2026-11-29)

1. Playtest install live on `r/reality_files_dev`.
2. Created today’s PARADOX post via mod menu.
3. Completed Case 002 (UTC day index 1) end-to-end: Score 1000/1000, Attempts 1/3, Streak 1; community credit applied; Reality Signal 1/3.
4. Persistence confirmed after close/reopen (splash → “View reconstruction”).
5. Submitted Reddit request to change community type Private → Public (review typically under 24h).
6. Confirmed moderators include `u/devvit-dev-bot`, `u/Infinite-Success197`, `u/reality-files`.

## Moderator controls

- Create today's PARADOX post (idempotent)
- Force new PARADOX post
- Configure Reality Signal threshold (default: 3)

## Tests executed

| Check | Result |
| --- | --- |
| `npm run test:types` | Pass |
| `npm run test:unit` | Pass (10 tests) |
| `npm run lint` | Pass |
| `npm run build` | Pass |
| Client answer leak scan | Pass (no `correctHypothesisId` / `acceptedPairs`) |
| Reddit Case 002 playthrough | Pass (1000/1000) |

## Remaining user actions

- Await public-approval mod mail (or rely on `devvit-dev-bot` for judges)
- Mobile playtest in Reddit app
- Second-account verify community Reality Signal unlock
- Record ≤60s demo video from the real post
- Complete Devpost form with app listing + demo links
- Authorize final publish/submit

## Competition readiness

**Nearly competition-ready for gameplay.** Core loop verified on Reddit with a full Case 002 solve. Remaining gaps: public visibility confirmation, second-user community unlock, mobile check, demo video, Devpost submit.
