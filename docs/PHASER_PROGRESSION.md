# Phaser 3 progression (Case 002 storyboard)

**Engine:** Phaser 3.90 (MIT) — loaded only in `game.html` via dynamic import.  
**Art source:** `public/storyboard/` cropped from Case 002 visual design storyboard.

## Step map — investigation (panels 1–5)

| Storyboard panel | Phaser scene | Server / UI |
| --- | --- | --- |
| 1 Mission Launch | `Launch` | `DISMISS_BRIEFING` → Explore |
| 2 Investigation | `Explore` | `INSPECT_STATION` + movement |
| 3 Controlled Experiment | `Experiment` | Case 002 clock actions (`SET_CLOCK_MODE`, `RECORD_CLOCK_OBSERVATION`) |
| 4 Deduction | HTML `screen-deduce` | Existing `/api/game/deduction` |
| 5 Reality Archive | `Archive` + HTML archive | Practice loader / `/api/archive` |

## Step map — after deduction (panels 6–10)

| Storyboard panel | Phaser scene | Data |
| --- | --- | --- |
| 6 Processing Deduction | `Process` | Animated checklist → Reconstruct |
| 7 Reality Reconstruction | `Reconstruct` | Server `reconstruction[]` timeline |
| 8 Case Result | `CaseResult` | Score breakdown, share clipboard, streak |
| 9 Community Discovery | `Community` | Reality Signal + community bonus text |
| 10 Next Mission | `NextMission` | Countdown + archive / result handoff |

Art: `public/storyboard/06-process.jpg` … `10-next.jpg` (from Case 002 next-steps storyboard).

## Rules

- Splash stays Phaser-free (feed performance).
- Scoring, E5 awards, and deduction stay server-authoritative.
- Canvas 2D engine remains as `USE_PHASER = false` fallback.
