# BUILD STATUS — Competition release gate

**Studio:** Telbises Studios  
**Updated:** 2026-11-30 PT  
**GitHub:** https://github.com/LightLLM/reality-files (`main` @ `099672d` + pending local QA commit)  
**Playtest:** https://www.reddit.com/r/reality_files_dev/?playtest=reality-files  
**App:** https://developers.reddit.com/apps/reality-files  
**Live install observed:** v0.0.1.156 (playtest)

## Automated (executed)

- [x] `npm run test:unit` — 25/25
- [x] `npm run test:types`
- [x] `npm run lint`
- [x] `npm run build`
- [x] `tools/playtest-proof.mjs` — PROOF_OK (Case 002/003 E5 + 1000 scores)

## Live Reddit (executed / blocked)

- [x] Public feed + Case 003 splash + Begin Investigation
- [ ] Expanded Phaser full visual playthrough (blocked: signed-in iframe automation)
- [ ] Community 3/3 live unlock (blocked: three authorized accounts)
- [ ] Demo video ≤60s (not recorded)

## Art polish this gate

- [x] Remove labeled atlas faces from splash/game chrome (investigator bust)
- [x] Replace items-row atlas chips with solid color icons
- [x] Phaser touch-action / overflow containment for playfield

## Docs

See `docs/FINAL_QA_REPORT.md`, `docs/KNOWN_LIMITATIONS.md`, `docs/RELEASE_CHECKLIST.md`, `docs/DEVPOST_SUBMISSION.md`.
