'use strict';
/**
 * Latency fix suite (2026-12-22).
 * Covers: jump buffer, coyote time, buffer expiry, full-state restore parity,
 * predicted jump applying locally, and low-latency drawing.
 * Run: node tests/run_latency_fix.js
 */
const fs = require('fs');
const path = require('path');
const Sim = require(path.join(__dirname, '..', 'src', 'sim', 'core.js'));

let pass = 0, fail = 0;
function check(name, ok, detail) {
  if (ok) { pass++; console.log('PASS | ' + name + (detail ? ' — ' + detail : '')); }
  else { fail++; console.log('FAIL | ' + name + (detail ? ' — ' + detail : '')); }
}

// T1 jump buffer: press while falling, jump fires on landing tick.
{
  const sim = Sim.createSim({ modeKey: 'multiplayer', seed: 42 });
  sim.startJump(); sim.endJump();
  let pressed = false, landJumpTick = -1, pressTick = -1;
  for (let i = 0; i < 80; i++) {
    const st = sim.state;
    if (!pressed && st.player.vy > 6) { pressTick = st.simTicks; sim.startJump(); pressed = true; }
    const r = sim.step();
    if (r.events.includes('land') && r.events.includes('jump')) landJumpTick = sim.state.simTicks;
    if (landJumpTick > 0) break;
  }
  check('T1 jump buffer fires on landing', pressed && landJumpTick > pressTick, 'press@' + pressTick + ' jump@' + landJumpTick);
}

// T2 buffer expiry: press too early (rising) does not jump on landing.
{
  const sim = Sim.createSim({ modeKey: 'multiplayer', seed: 42 });
  sim.startJump(); sim.endJump();
  let pressed = false, extraJumps = 0;
  for (let i = 0; i < 80; i++) {
    const st = sim.state;
    if (!pressed && st.simTicks === 2) { sim.startJump(); pressed = true; }
    const r = sim.step();
    if (r.events.includes('jump')) extraJumps++;
  }
  check('T2 stale buffer expires', pressed && extraJumps === 0, 'extraJumps=' + extraJumps);
}

// T3 coyote time: press shortly after leaving ground still jumps; late press does not.
{
  const sim = Sim.createSim({ modeKey: 'multiplayer', seed: 42 });
  for (let i = 0; i < 10; i++) sim.step();
  sim.state.player.y -= 2; sim.state.player.onGround = false; sim.state.ticksSinceGround = 3;
  const okCoyote = sim.startJump() && sim.state.player.vy < 0;
  const sim2 = Sim.createSim({ modeKey: 'multiplayer', seed: 42 });
  for (let i = 0; i < 10; i++) sim2.step();
  sim2.state.player.y -= 30; sim2.state.player.onGround = false;
  sim2.state.ticksSinceGround = Sim.COYOTE_TICKS + 3; sim2.state.player.vy = 5;
  sim2.startJump();
  check('T3 coyote window', okCoyote && sim2.state.player.vy === 5 && sim2.state.jumpBufferTicks > 0);
}

// T4 full-state restore parity (prediction foundation), incl. PRNG state.
{
  const a = Sim.createSim({ modeKey: 'multiplayer', seed: 99 });
  a.triggerHeroSpawn('enemy');
  for (let i = 0; i < 50; i++) a.step();
  a.startJump();
  const b = Sim.createSim({ modeKey: 'multiplayer', seed: 1 });
  b.restoreState(a.getFullState());
  for (let i = 0; i < 180; i++) { if (i % 45 === 0) { a.startJump(); b.startJump(); } a.step(); b.step(); }
  check('T4 restore parity 180 ticks', JSON.stringify(a.getSnapshot()) === JSON.stringify(b.getSnapshot()),
    'tick ' + a.state.simTicks + ' state ' + a.state.gameState);
}

// T6 predicted jump is visible locally before any server round trip.
{
  const server = Sim.createSim({ modeKey: 'multiplayer', seed: 5 });
  for (let i = 0; i < 30; i++) server.step();
  const client = Sim.createSim({ modeKey: 'multiplayer', seed: 1 });
  const full = server.getFullState(); delete full.randState;
  client.restoreState(full);
  client.startJump(); // local prediction, server has not received anything
  check('T6 prediction applies same frame',
    client.state.player.vy < 0 && server.state.player.vy === 0,
    'client vy=' + client.state.player.vy + ' server vy=' + server.state.player.vy);
}

// T7 the game asks for low-latency drawing and fires Hero traps on press.
{
  const template = fs.readFileSync(path.join(__dirname, '..', 'src', 'template.html'), 'utf8');
  check('T7 wiring present', template.includes('desynchronized') && template.includes('pointerdown'));
}

console.log('\nSummary: ' + pass + '/' + (pass + fail) + ' PASS');
process.exit(fail ? 1 : 0);
