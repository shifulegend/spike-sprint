# Testing Strategy
<!-- DYNAMIC FILE — updated by AI agents as testing patterns evolve -->
<!-- Last updated: 2026-12-22 IST -->

## Philosophy
- Tests are first-class — every change to gameplay logic must be verified before being committed.
- Tests are zero-dependency Node.js scripts (built-ins only: `fs`, `vm`, `assert`, `crypto`). They load either the pure modules in `src/` or the inline `<script>` of the built `index.html` inside a `vm` sandbox with a mock DOM.
- Flaky tests must be fixed immediately and logged in `mistakes.md`.

## Test Types
| Type | Tool | Location | When to run |
|------|------|----------|-------------|
| Current regression and module suites | Node.js | `tests/run_v2_6_regressions.js`, `tests/run_m3_s1_pure_sim.js`, `tests/run_m4_s1_replay_engine.js`, `tests/run_m4_s2_replay_ui_storage.js`, `tests/run_m4_s3_bridge_contract.js`, `tests/run_jump_rule.js`, `tests/run_latency_fix.js` | Before every commit and PR |
| Milestone history suites | Node.js | `tests/run_m1_*.js`, `tests/run_m2_*.js` | Pinned to the v2.5.1 build fingerprint; they fail on the current build and are kept for reference |
| Snapshots | JSON | `tests/snapshots/` | Read by the parity tests |
| Manual gameplay | Local browser | open `index.html` | Before every visual or game-feel change |

## Commands
```bash
node scripts/build.js                      # rebuild index.html from src/ (reproduces index.html byte for byte)
node tests/run_v2_6_regressions.js
node tests/run_m3_s1_pure_sim.js
node tests/run_m4_s1_replay_engine.js
node tests/run_m4_s2_replay_ui_storage.js
node tests/run_m4_s3_bridge_contract.js
node tests/run_jump_rule.js
node tests/run_latency_fix.js
```

## CI
- None at present: `.github/workflows/` was removed in commit 7291547 (2026-12). The Playwright smoke test this file used to describe no longer runs.

## Coverage Targets
- No line-coverage target. Every user-facing change (jump physics, collisions, scoring, difficulty, storage, replays) needs a test in one of the current suites, plus a manual browser check for anything visual.

## Regression Policy
- Every bug fix must include a manual or automated verification step showing the fix works (see `docs/ai/mistakes.md` for examples, e.g. the ZOOM initialization-order bug).
- Log the bug in `docs/ai/mistakes.md` before writing the fix.
