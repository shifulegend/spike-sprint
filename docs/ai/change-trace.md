# Change Trace
<!-- DYNAMIC FILE — updated by AI agents after each meaningful implementation sub-step -->
<!-- Newest entries first -->

## Entry Template
### 2026-11-24 — v2.0 Release (Steps 1–4 Completed)
- Implemented `BASE_MODE`/`MODES` registry, atomic spawners, story hook, opt-in lore card, and reversible responsive zoom floor (Step 1).
- Implemented Hero mode 3 inline-SVG buttons (Pit, Bush, Purple Hero), shared deterministic cooldown with refill-wipe animation and tweakable `cooldownScale: 0.75`, Havoc / Min Havoc HUD, and `VILLAGE SAVED!` end screen (Step 2).
- Embedded trained `[21, 64, 64, 5]` DQN RL bot (`RL_WEIGHTS_B64`) with step-level `no-op` key-release fix (Step 3).
- Verified 24/24 automated tests (10 legacy non-regression + 14 Hero/RL/cooldown checks) and synced repo + Drive documentation (Step 4).

```
### [TIMESTAMP] — <Change Title>
- **What Changed**: 
- **Why**: 
- **Affected Areas**: 
- **Related Commit**: 
- **Risks / Follow-ups**: 
```

---

### [2026-12-24] — Synced the game to the current source
- **What Changed**: Game code, `index.html`, build script, `src/bridge/contract.js` and tests brought in line with the private source; PRs #8-#12 merged.
- **Why**: Owner: the repositories should differ only by the online two-player mode.
- **Affected Areas**: `src/`, `scripts/`, `tests/`, docs
- **Risks / Follow-ups**: Replays saved by earlier versions no longer play (`SIM_VERSION` 2.8.0-sim1).


### [2026-12-22 IST] — Pending-work review and small fixes
- **What Changed**: Opened separate PRs: clear a stale replay error in the Scores modal (#8); keep earlier-session replays loadable after one IndexedDB write fails (#9); restore CHANGELOG order (#10); refresh README (#11); and this docs update for SETUP/testing/overview plus a mistakes entry.
- **Why**: Owner asked for pending work to be found and done as small PRs.
- **Affected Areas**: `src/template.html`, `src/storage/replays.js`, `index.html`, `tests/`, `CHANGELOG.md`, `README.md`, `docs/`
- **Related Commit**: PRs #8–#11 and this PR
- **Risks / Follow-ups**: `scripts/build.js` can't run in this public repo without `src/bridge/contract.js`; `tests/run_m1_*`/`run_m2_*` are pinned to v2.5.1; per `docs/BRANCHES.md` these changes also need to land in the private source-of-truth repo or a sync may overwrite them.

---

### [2026-07-08 02:50 IST] — Full repo audit: fixed CI and documentation drift
- **What Changed**: Replaced stub `.github/workflows/ci.yml` with a working Playwright smoke test; filled in TODO/TIMESTAMP placeholders in `.github/copilot-instructions.md` and `docs/ai/engineering-rules.md`; backfilled `docs/ai/decision-log.md` with 4 real decisions already referenced by `architecture.md`; backfilled `docs/ai/mistakes.md` with the CI failure and doc-drift findings; rewrote `docs/ai/testing-strategy.md` to describe the actual Playwright approach instead of a generic TODO stub.
- **Why**: User requested a full audit for discrepancies/misrepresentations across the repo (title, docs, everything) and asked for all CI errors to be fixed. Found and corrected 5 distinct sync/drift issues.
- **Affected Areas**: `.github/workflows/ci.yml`, `.github/copilot-instructions.md`, `docs/ai/engineering-rules.md`, `docs/ai/decision-log.md`, `docs/ai/mistakes.md`, `docs/ai/testing-strategy.md`
- **Related Commit**: See commit history on `main` around 2026-07-08 02:50 IST
- **Risks / Follow-ups**: Should verify the new CI workflow produces a green run on the next push; consider extending the Playwright smoke test to cover bush/pit/barrel collision scenarios in future CI runs, not just start/score/jump.
