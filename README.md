# PARADOX: Reality Files

**Telbises Studios** · *One mystery. One day. Millions of minds.*

A Reddit-native daily science-fiction mystery for the [Game of the Day Hackathon 2026](https://redditgameofday2026.devpost.com/).

Each UTC day, Reality Investigators explore a scene, run a decisive experiment, connect two evidence cards, and submit a deduction (three attempts). Authenticated Redditors contribute to the **Reality Signal**, collectively unlocking optional supplemental evidence.

## Play now

| | |
| --- | --- |
| Playtest | https://www.reddit.com/r/reality_files_dev/?playtest=reality-files |
| Test subreddit | https://www.reddit.com/r/reality_files_dev/ |
| App listing | https://developers.reddit.com/apps/reality-files |
| Source | https://github.com/LightLLM/reality-files |

## How to play

1. Open today’s interactive post → **Begin investigation**.
2. Explore stations (WASD / touch pad / `[E]`).
3. Complete the controlled experiment to verify decisive evidence.
4. Pin two supporting clues → Deduction Chamber.
5. Read the Reality Reconstruction, score, and spoiler-free share text.
6. Judges: use **Play any case** → **002 Train (storyboard)** for the full storyboard path.

## Stack

- Devvit Web (Interactive Posts)
- TypeScript + Vite + Hono + Redis
- Phaser 3 (expanded investigation) + Canvas fallback
- Server-authoritative scoring & daily UTC rotation

## Commands

```bash
npm run dev          # playtest on Reddit
npm run build
npm run test:types
npm run test:unit
npm run lint
npm run deploy       # typecheck + lint + upload
```

Proof script:

```bash
node --experimental-strip-types --import ./tools/register-ts-resolve.mjs ./tools/playtest-proof.mjs
```

## Docs

- `BUILD_STATUS.md` — live verification status
- `docs/FINAL_QA_REPORT.md` — competition QA gate
- `docs/DEVPOST_SUBMISSION.md` — Devpost draft
- `docs/DEMO_SCRIPT.md` — ≤60s demo beats
- `docs/KNOWN_LIMITATIONS.md`
- `docs/RELEASE_CHECKLIST.md`
- `docs/JUDGING_ALIGNMENT.md`

## License

BSD-3-Clause
