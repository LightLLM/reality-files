# Asset Manifest

**Updated:** 2026-11-29  
**Policy:** Concept sprite sheets are visual references until frames are verified and normalized. Prefer pixel-aligned SVG/Canvas replacements when crops are unreliable.

## Source concept sheets (local `Assets/`)

| File | Dimensions | Notes |
| --- | --- | --- |
| `Neon Sci-Fi Pixel Art Asset Atlas-3.png` | 1536×1024 | Labeled atlas; mixed scales; not a uniform grid |
| `Neon Sci‑Fi Pixel Art Sprite Sheet-1.png` | 1536×1024 | World/UI concept sheet |
| `Colorful Retro Adventure Game Sprite Sheet-2.png` | 1536×1024 | Broader adventure exploration; combat elements **out of scope** |

## Production crops (`public/sprites/`)

| Path | Size (bytes) | Use | Alpha verified |
| --- | --- | --- | --- |
| `bg-skyline.png` | ~222KB | Splash/game backdrop | No (baked black) |
| `hero-bust.png` | ~135KB | Investigator portrait (includes sheet labels — trim pending) | No |
| `idle-strip.png` | ~61KB | Splash walk preview | No |
| `items-row.png` | ~186KB | Evidence kind icons via CSS positions | No |
| `hud-status.png` | ~74KB | Splash HUD face reference | No |
| `menu-buttons.png` | ~80KB | Menu chrome reference | No |
| `_hud-wide.png` / `_dlg-wide.png` | ~200KB | Working crops; not final atlases | No |

## Normalization targets (V4 §8)

| Atlas | Logical size | Priority | Status |
| --- | --- | --- | --- |
| Investigator | 32×48 | P0 | Manifest stub at `assets/sprites/investigator.json`; runtime Canvas proxy |
| NPCs | 32×48 | P0 | Pending dedicated frames (NPC stations use colored placeholders) |
| Environment tiles | 32×32 | P0 | Canvas procedural floors/walls for all 7 scenes |
| Icons | 24–32 | P0 | Partial via `items-row.png` |
| Portraits | 96×96 | P1 | Temporary bust crop |

## Interactive scenes

Cases 001–007 each have a `PublicScene` + experiment panel in `src/server/game/simulation/`.

## License

Studio concept/generated art for Telbises Studios PARADOX. Do not import third-party game sprites.
