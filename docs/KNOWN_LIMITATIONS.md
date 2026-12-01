# Known limitations — competition release

1. **Expanded Phaser iframe automation** — Cursor/browser tools cannot drive Devvit webviews; visual steps 4–10/14/16–17 need a signed-in human or Reddit mobile session.
2. **Phaser Explore art** — Stations/floors are procedural rectangles over storyboard backdrops, not full painted tilemaps for all seven cases.
3. **Concept atlases** — Source sheets under `Assets/` and some `public/sprites/*` still contain labels; splash/game UI now prefer `investigator-bust` / solid chips, but unused labeled PNGs remain in the repo.
4. **Community 3/3 live unlock** — Not verified with three distinct authorized accounts this gate.
5. **Demo video** — Not recorded; storyboard images must not substitute.
6. **Phaser bundle size** — Client chunk ≈1.2MB minified; acceptable for expanded view, not for splash.
7. **Proof files** — Several `docs/proof/*` assets were untracked at audit; must be committed to appear on GitHub.
8. **Actual Reddit mobile app** — Not device-tested this gate (only CDP 375 simulation of the feed).
