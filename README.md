# PARADOX: Reality Files

**Telbises Studios** · *One mystery. One day. Millions of minds.*

A Reddit-native daily science-fiction mystery for the [Game of the Day Hackathon 2026](https://redditgameofday2026.devpost.com/).

Each UTC day, Reality Investigators inspect five evidence cards, connect two of them, and submit a deduction with three attempts. Authenticated Redditors contribute to the **Reality Signal**, collectively unlocking optional supplemental evidence.

## How to play

1. Open today’s interactive post and start the investigation.
2. Inspect evidence on the board (tap a card for details).
3. Pin two supporting cards.
4. Choose an explanation in the Deduction Chamber.
5. See the Reality Reconstruction, score, streak, and spoiler-free share text.

## Stack

- Devvit Web (Interactive Posts)
- TypeScript + Vite + Hono
- Redis persistence
- Scheduler for daily posts

## Commands

```bash
npm run dev          # playtest on Reddit
npm run build        # production build
npm run test:types   # TypeScript project build
npm run test:unit    # content + gameplay unit tests
npm run lint         # ESLint
npm run deploy       # typecheck + lint + upload
```

## Moderator tools

In the subreddit menu:

- Create today’s PARADOX post
- Force new PARADOX post
- Configure Reality Signal threshold

## Docs

- `BUILD_STATUS.md` — current verification status
- `HANDOFF.md` — setup and remaining manual steps
- `docs/JUDGING_ALIGNMENT.md` — criteria traceability

## License

BSD-3-Clause
