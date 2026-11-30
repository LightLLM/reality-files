# BUILD STATUS — PARADOX: Reality Files (V4)

**Studio:** Telbises Studios  
**Updated:** 2026-11-29 22:20 PT  
**App:** `reality-files`  
**Spec:** Game Design Bible V4.0  
**GitHub:** https://github.com/LightLLM/reality-files  
**Playtest:** https://www.reddit.com/r/reality_files_dev/?playtest=reality-files  
**Live playtest version:** v0.0.1.123+ (auto-rebuild on save)  
**Commit:** follow-up after `293c651`

## Verified automated

- [x] `npm run test:unit` — **24/24 pass** (E5 gates for Cases 001–007)
- [x] `npm run test:types` — pass
- [x] `npm run lint` — pass
- [x] `npm run build` — pass
- [x] GitHub push — `main` (V4 + ensure-merge fix)
- [x] Devvit playtest upload — installed on `r/reality_files_dev`

## V4 delivered

- [x] Interactive scenes + decisive experiments for **Cases 001–007**
- [x] Unified simulation registry + revision-checked `/api/game/action`
- [x] Practice loader `/api/game/practice` + in-UI episode selector
- [x] Canvas movement (WASD/arrows/tap) + accessible station list
- [x] Experiment panels: lighting, clock, lamp, marker, buffer, relay, routing
- [x] Classic board retained as fallback if a scene is missing
- [x] Investigator sprite manifest stub (`Assets/sprites/investigator.json`)
- [x] Mobile CSS tightening (≤430px)
- [x] Docs: GAME_DESIGN, ARCHITECTURE, ASSET_MANIFEST, TEST_REPORT

## Deferred (out of automated close-out)

- [ ] Full nearest-neighbour atlas normalization of concept sheets
- [ ] Cinematic reconstruction timeline beyond Result reconstruction list
- [ ] Second-account Reality Signal unlock verification
- [ ] Mobile Reddit app device check
- [ ] Devpost submission (requires founder authorization)
- [ ] Logged-in browser smoke of practice 001–007 (subreddit is private; open playtest URL while signed in as an approved member)

## Operator smoke (signed-in Reddit)

1. Open https://www.reddit.com/r/reality_files_dev/?playtest=reality-files and hard-refresh.
2. Expand → Interactive practice → Load 001–007 → confirm E5 gates.
3. Capture ≤60s demo when authorized.
