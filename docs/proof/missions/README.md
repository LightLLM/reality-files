# Missions 001–003 gameplay proof

## Unit tests (2026-12-01)

```
npm run test:unit
→ 32/32 pass

mission 001–003 full gameplay
  ✔ Mission 001: explore → chamber compare → first-try solve 1000
  ✔ Mission 002: explore → clock compare → first-try solve 1000
  ✔ Mission 003: explore → lamp compare → first-try solve 1000
  ✔ rejects wrong hypothesis on each mission without closing the case

tools/playtest-proof.mjs → PROOF_OK
  Live season day starts at Case 001
  Case 001 / 002 / 003 E5 + 1000 score paths verified
```

## Rotation
| Day | Date (UTC) | Mission |
| --- | --- | --- |
| 1 | 2026-12-01 | Case 001 — The City Without Shadows |
| 2 | 2026-12-02 | Case 002 — The Train That Arrived Yesterday |
| 3 | 2026-12-03 | Case 003 — The Museum of Tomorrow |

## Screenshot pack (this folder)
| File | Proof |
| --- | --- |
| `01-case001-storyboard.jpg` | Case 001 full storyboard |
| `01-case001-explore.png` | Case 001 explore art in Phaser |
| `01-case001-experiment.png` | Case 001 experiment art |
| `02-case002-storyboard.jpg` | Case 002 storyboard |
| `02-case002-explore.png` | Case 002 Chronorail explore |
| `02-case002-experiment.png` | Case 002 experiment lab |
| `02-case002-deduce.png` | Case 002 deduce notebook |
| `03-case003-storyboard.jpg` | Case 003 storyboard |
| `03-case003-explore.png` | Case 003 museum explore |
| `03-case003-experiment.png` | Case 003 experiment |
| `shared-08-celebration.png` | Celebration / Reality Restored |
| `shared-10-next-mission.png` | Next mission countdown |

## Note
Feed post title may still say Case 003 until a mod runs **Force new PARADOX post**. Server/public preview already serves Case 001 for today.
