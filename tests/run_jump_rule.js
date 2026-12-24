'use strict';
/** Jump rule (2026-12-23): a longer hold is never lower, and release never kicks. Run: node tests/run_jump_rule.js */
const path = require('path');
const Sim = require(path.join(__dirname, '..', 'src', 'sim', 'core.js'));
let pass = 0, fail = 0;
function check(name, ok, detail) { if (ok) pass++; else fail++; console.log((ok ? 'PASS' : 'FAIL') + ' | ' + name + (detail ? ' — ' + detail : '')); }

function jump(modeKey, holdTicks) {
  const s = Sim.createSim({ modeKey, heroDiff: 'hard', seed: 1 });
  const g = s.state.player.y;
  s.startJump();
  let peak = 0, kick = 0;
  for (let i = 0; i < 90; i++) {
    if (i === holdTicks) { const vy = s.state.player.vy; s.endJump(); kick = Math.max(kick, vy - s.state.player.vy); }
    s.step();
    peak = Math.max(peak, g - s.state.player.y);
    if (s.state.player.onGround) break;
  }
  return { peak, kick };
}

for (const mode of ['villain', 'multiplayer']) {
  const runs = Array.from({ length: 31 }, (_, i) => jump(mode, i + 1));
  const peaks = runs.map((r) => r.peak);
  check(mode + ': a longer hold is never lower', peaks.every((p, i) => i === 0 || p >= peaks[i - 1] - 1e-9), 'peaks ' + peaks[0].toFixed(0) + '..' + peaks[30].toFixed(0) + ' px');
  check(mode + ': release never changes speed', runs.every((r) => r.kick === 0));
  check(mode + ': a tap still clears a 40 px bush', peaks[0] >= 40, peaks[0].toFixed(1) + ' px');
  check(mode + ': a full hold reaches about the old maximum', peaks[30] >= 125 && peaks[30] <= 145, peaks[30].toFixed(1) + ' px');
}
// The embedded runner was trained on the old rule, so Hero mode keeps it exactly.
check('hero mode keeps the trained rule', Math.round(jump('hero', 10).peak) === 135 && Math.round(jump('hero', 20).peak) === 43,
  jump('hero', 10).peak.toFixed(1) + ' / ' + jump('hero', 20).peak.toFixed(1) + ' px');
console.log('JUMP RULE SUMMARY: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
