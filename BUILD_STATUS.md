# BUILD STATUS — PARADOX: Reality Files (V4)

**Studio:** Telbises Studios  
**Updated:** 2026-11-29 22:05 PT  
**App:** `reality-files`  
**Spec:** Game Design Bible V4.0  
**GitHub:** https://github.com/LightLLM/reality-files  
**Playtest:** https://www.reddit.com/r/reality_files_dev/?playtest=reality-files

## Verified automated

- [x] `npm run test:unit` — **19/19 pass**
- [x] `npm run test:types` — pass
- [x] `npm run lint` — pass
- [x] `npm run build` — pass

## V4 delivered this pass

- [x] Interactive scenes + decisive experiments for **Cases 001–007**
- [x] Unified simulation registry + revision-checked `/api/game/action`
- [x] Practice loader `/api/game/practice` + in-UI episode selector (load any case anytime)
- [x] Canvas movement (WASD/arrows/tap) + accessible station list
- [x] Experiment panels: lighting, clock, lamp, marker, buffer, relay, routing
- [x] Classic board retained as fallback if a scene is missing
- [x] Investigator sprite manifest stub (`assets/sprites/investigator.json`)
- [x] Mobile CSS tightening (≤430px)
- [x] Docs: GAME_DESIGN, ARCHITECTURE, ASSET_MANIFEST, TEST_REPORT

## Still limited / deferred

- [ ] Full nearest-neighbour atlas normalization of concept sheets (manifest marks pending)
- [ ] Cinematic reconstruction timeline beyond existing Result reconstruction list
- [ ] Second-account Reality Signal unlock verification
- [ ] Mobile Reddit app device check
- [ ] Devpost submission (requires founder authorization)
- [ ] Live playtest of practice-loaded Case 001 on Reddit after upload

## Next operator actions after push

1. `npx devvit playtest` / upload so practice loader is live.
2. Open playtest → Interactive practice → Load 001–007 → verify E5 gates.
3. Capture ≤60s demo when authorized.
