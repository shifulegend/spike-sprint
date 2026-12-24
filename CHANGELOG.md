# Changelog

All notable changes to Spike Sprint are documented here.

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versioning follows [Semantic Versioning](https://semver.org/).

---

## [Unreleased]

### Changed
- Jump (2026-12-23): holding now raises the jump while you hold (52-133 px) with no release kick; Hero mode's runner keeps the old rule. `SIM_VERSION` 2.8.0-sim1, older replays are rejected.

### Fixed
- Online two-phone test (2026-12-24): survives dead links, reconnects, Wi-Fi stalls and a creator switching apps; 60 s Ready limit with countdown; pit falls are drawn; landscape and narrow-screen layout.
- Online two-phone test (2026-12-23): jumps no longer get cancelled, replayed or pop in; the other phone plays the scene back smoothly; Hero traps enter from the right edge; round sounds; no iOS long-press menu. See `docs/rca/`.

### Added
- Latency fix (2026-12-22): jump buffer (about 117 ms) and coyote time (about 83 ms) in the sim (`SIM_VERSION` 2.7.0-sim1, old replays invalidated by version check); render interpolation for 90/120 Hz screens; Hero buttons fire on press, not release; HUD/cooldown DOM writes only on change; opaque low-latency canvas, adaptive pixel ratio, menu redraw cap, reused audio noise buffer. Multiplayer: client-side prediction with server reconciliation (snapshots carry input acknowledgements and prediction state, never the seed), snapshots every tick (was every 3), ping readout, and one Cloudflare Durable Object per room near its creator (client picks the room code; old lobby route kept for older clients). Covered by `tests/run_latency_fix.js`.
- Online two-phone test (private build): the match is drawn with the full game's art through a shared renderer (`src/render/scene.js`, copied from `index.html` and checked by `tests/run_m5_s6_shared_renderer.js`), and the page uses the game's look and Hero buttons.

### Fixed
- Clear a stale "Replay unavailable" message from `#scoresStatus` whenever the Scores modal opens, so an error from an earlier WATCH no longer lingers.
- Enforce WebSocket `maxPayload`, `maxRooms` (`SERVER_BUSY`), and terminal room eviction in `server/ws_private_server.js` (#8).
- Fix `tests/run_m4_s3_bridge_contract.js` VM hostile-getter definition and update `tests/run_m3_s1_pure_sim.js` for post-M4-S2 deduplication & warning-first budget (#7).
- Allow vertical scrolling (`overflow-y: auto`) and compact spacing on short/small viewports (`#startScreen`, `#gameOverScreen`) so `#openScoresStartBtn` and controls remain reachable (#6).
- Show death cause flavor text (`#endFlavor`) on Villain mode Game Over and replay completion screens (#4).
- Allow native `Space` button activation inside open modals (`#loreCard`, `#exitModal`, `#scoresModal`) and non-playing screens (#3).
- Preserve originating screen (`#startScreen` vs `#gameOverScreen`) and opener button focus when exiting a replay back to Scores and closing `#scoresModal` (#5).
- Keep replays saved in earlier sessions watchable after one IndexedDB write fails (for example, storage quota full); `openDb` now reuses the open database instead of switching every read to memory.

---

## [2.5.0] - 2026-11-25
### Added
- **6-Character Arcade Player Name:** Auto-assigns a random name from 48 Spike Sprint themed defaults on first launch and persists it via `localStorage` (with safe in-memory fallback).
- **Start & End Screen Editing:** Editable `A-Z` / `0-9` uppercase 1–6 char input (with `RND` roller and blank-input revert) on both `#startScreen` and `#gameOverScreen`; editing on the end screen updates the just-finished run AND all future runs while preserving older leaderboard entries' original names.
- **Player Column in Leaderboard:** Top 10 tables now show `# | Player | Score/Havoc | Time Survived/Takedown Time` across all 5 tabs.

## [2.4.0] - 2026-11-24
### Added
- **In-Game Exit Button (Both Modes):** Top-left `EXIT` button pauses the run (preserving elapsed time on Resume) and warns that exiting will not score the run before returning cleanly to `#startScreen`.
- **Top 10 Leaderboard Screen (`TOP 10 SCORES`):** 5 separate tabs (`VILLAIN`, `HERO · EASY`, `HERO · NORMAL`, `HERO · HARD`, `HERO · INSANE`) with dual Top-10 views: **Top Scores / Longest Runs** (Villain) and **Lowest Havoc / Fastest Takedowns** (Hero), displaying **Time Survived** / **Takedown Time**.
- **Safe Persistence:** Persists Top 10 scores to `localStorage` wrapped in `try/catch` with automatic in-memory fallback for restricted iOS Safari `data:` URLs.

## [2.3.0] - 2026-11-24
### Added
- **Four Hero Difficulty Tiers (`HERO_DIFFICULTIES`):** Easy (`0.55x`), Normal (`0.65x`, default), Hard (`0.75x`), and Insane (`0.90x`) with independent per-tier `MIN HAVOC` tracking.
- **Explicit Hero-Only Difficulty Card UX:** Grouped **PLAY AS HERO**, the `HERO DIFFICULTY` label, and the 4 difficulty pills inside a dedicated green-bordered card with dynamic button text (`PLAY AS HERO · NORMAL`), visually separated from **PLAY AS VILLAIN**.
- **Live Run Duration (`TIME MM:SS`):** Added live elapsed timer in the top-right HUD and on the end screen for both Villain and Hero modes.

## [2.0.0] - 2026-11-24
### Added
- **Two-Mode Architecture (`BASE_MODE` / `MODES`):** Replaced single `START GAME` button with **Play as Villain** (legacy runner) and **Play as Hero** (village defense) plus **Change Mode** on the end screen, powered by one shared core engine with zero duplicated game loop.
- **Hero Mode Controls & Cooldown:** Added 3 procedural inline-SVG obstacle buttons (**Pit**, **Bush**, **Purple Hero**, keys `1`/`2`/`3`) with a shared deterministic cooldown (`getBaseSpawnInterval(speedMult) * MODES.hero.cooldownScale`, default `0.75` for combo play) and synchronized refill-wipe + gold ready-flash animation.
- **Havoc Scoring & Story UX:** Added **HAVOC / MIN HAVOC** (lowest wins, isolated from Villain's `HIGH SCORE`), **`VILLAGE SAVED!`** victory screen with dynamic stop-cause flavor, 2-line `#startScreen` story hook, and opt-in `?` lore card.
- **Embedded Single-File DQN RL Bot:** Packed the trained `[21, 64, 64, 5]` ReLU MLP (`Sprint_web_DQN.rlbot.json`, 5,893 weights) as a ~31.4 KB Base64 `Float32Array` with zero external libraries and step-level key-release parity (11/11 pit clearance).
- **Reversible Responsive Zoom Floor:** Added `RESPONSIVE_ZOOM_ENABLED = true` (`MIN_LOGICAL_W = 490`) so narrow mobile WebViews match desktop/iOS Safari framing while keeping exact `ZOOM = 2` on `>= 980px` viewports.

---

## [1.0.0] — 2026-07-09

### 🎮 Added
- Endless runner core loop — auto-running character with animated leg swing
- Variable-height jump: short tap = hop, hold up to ~320ms = full jump (Space / tap / click)
- **Enemies** — half-height sprites that approach from the right; jump on top to squash (+100 score), sideways collision = game over
- **Pits** — gaps in the ground that must be jumped over; falling in is instant game over
- **Bushes** — stationary obstacles of varying heights that block the path
- **Spiked barrel chaser** — always visible at left edge, surges when player is stuck on a bush; game over triggers precisely when the spike tip's rightmost pixel reaches the player's leftmost pixel
- Score HUD (`00000` format, top-right) — increases continuously, scales with speed multiplier
- Session high score — persists across restarts for the browser tab session; resets on page refresh
- Difficulty scaling: 1× → 2× over first 5 minutes → 3× over next 5 minutes → holds at 3× indefinitely
- Fully responsive canvas — resizes to browser window on load and resize events
- 2× world zoom via canvas scale transform for a closer, more immersive view
- Branded start screen with "Spike Sprint" title and tagline *"A poorly coded pixel runner"*
- Copyright footer rendered at the bottom of the game screen
- Web Audio API sound effects with mute toggle button
- iOS Shortcut — launches game locally in Safari via embedded base64 `data:text/html` URL (no server needed)
- Gameplay demo GIF in README
- Screenshots: start screen, gameplay, barrel chase, spike-touch collision, game over with high score

### ⚙️ Tech
- Pure HTML5 Canvas + Vanilla JS — single `index.html`, zero external dependencies
- No build step, no npm, no server required
- All sprites drawn procedurally in code — no licensed third-party assets
- Playwright CI smoke test (no console errors, collision timing, high score persistence)
- Dependabot config for automated dependency alerts
- CITATION.cff for academic/APA citation support
- MIT License

### 🔧 Fixed
- Barrel collision detection: game-over now triggers on precise spike tip → player edge contact, not barrel body edge
- Safari Web Audio silent bug — dummy-unlock pattern + `visibilitychange` resume
- Cross-browser Web Audio guard: dummy-unlock runs once only

### 🏷️ Renamed
- Project renamed from **Pixel Runner** → **Spike Sprint** across all files and documentation

---

## Repository

- **Live game:** https://shifulegend.github.io/spike-sprint/
- **Source:** https://github.com/shifulegend/spike-sprint

[Unreleased]: https://github.com/shifulegend/spike-sprint/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/shifulegend/spike-sprint/releases/tag/v1.0.0
