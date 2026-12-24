# Setup Guide
<!-- DYNAMIC FILE — update as setup steps change -->

## Prerequisites
- Any modern web browser (Chrome recommended)
- Git (only needed to clone the repo; no runtime dependencies)

## First-Time Setup
```bash
# 1. Clone
git clone https://github.com/shifulegend/spike-sprint.git
cd spike-sprint

# 2. Open the game directly — no build step, no install step
open index.html    # macOS
# or double-click index.html in your file explorer
# or: python3 -m http.server 8000  then visit http://localhost:8000
```

There is no `.env`, no package manager, and no server required to play — `index.html` is fully self-contained (HTML + CSS + JavaScript in one file). Contributors edit `src/` and rebuild `index.html` (see below).

## Available Commands
<!-- Updated: 2026-12-22 IST -->
Needs Node.js (checked with Node 22). No npm install — everything uses Node built-ins.

| Command | Purpose |
|---------|---------|
| `node scripts/build.js` | Rebuild `index.html` by inlining `src/sim/*.js`, `src/storage/replays.js` and `src/bridge/contract.js` into `src/template.html` |
| `node tests/run_v2_6_regressions.js` | v2.6 regression tests against the built `index.html` |
| `node tests/run_m3_s1_pure_sim.js` | Pure simulation tests and parity snapshot |
| `node tests/run_m4_s1_replay_engine.js` | Replay record/decode tests |
| `node tests/run_m4_s2_replay_ui_storage.js` | Replay storage (IndexedDB fallback, GC) and replay UI tests |
| `node tests/run_m4_s3_bridge_contract.js` | Bridge contract (`src/bridge/contract.js`) tests |
| `node tests/run_jump_rule.js` | Hold-to-rise jump rule |
| `node tests/run_latency_fix.js` | Jump buffer, coyote time and low-latency drawing |

Notes (2026-12-22):
- **Build:** `node scripts/build.js` reproduces `index.html` byte for byte from `src/`.
- **Older suites:** `tests/run_m1_*.js` and `tests/run_m2_*.js` are pinned to the v2.5.1 `index.html` fingerprint. They fail against the current build and are kept as milestone history.
- **No CI:** GitHub Actions workflows were removed in commit 7291547, so run the tests locally before every PR.

## Environment Variables
None. This project has no `.env` file or secrets — `.env.example` is inherited from the golden-template scaffold but unused here.

## AI Agent Setup
On first session in this repo:
1. Open Copilot / Claude Code / Antigravity
2. Read `docs/ai/project-overview.md` and `docs/ai/architecture.md` for full context
3. All canonical rules live in `docs/ai/` — see `docs/ai/tool-sync-policy.md`
