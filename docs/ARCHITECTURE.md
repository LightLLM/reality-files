# Architecture (V4)

## Stack

- Devvit Web 0.15.6 (Hono + Vite + Redis)
- Client: Canvas 2D investigation engine + accessible HTML overlays
- Server: authoritative evidence reducers, scoring, community credits

## Boundaries

| Layer | Owns |
| --- | --- |
| Client engine | Movement, rendering, local animation, input |
| Client overlays | Notebook/deduce/result, accessible station list |
| Server simulation | Valid experiments, observation awards, revision checks |
| Server deduction | Hypothesis + evidence pair scoring (V3-compatible) |

## Key endpoints

- `GET /api/game/today` — daily case bootstrap
- `GET /api/game/simulation` — V4 scene + simulation view (Case 001)
- `POST /api/game/action` — semantic scene actions with revision
- `POST /api/game/deduction` — authoritative solve attempt
- `POST /api/game/pins` — persist selected evidence pair

## Case 001 observation map

E1→`c1-street`, E2→`c1-observatory`, E3→`c1-maintenance`, E4→`c1-sensor`, E5→`c1-basement` (chamber compare only).
