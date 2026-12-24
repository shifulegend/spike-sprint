(function(root, factory){
  if(typeof module === 'object' && module.exports){
    module.exports = factory();
  } else {
    root.SpikeSprintSim = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function(){
  'use strict';

  const SIM_VERSION = '2.8.0-sim1';
  // 2026-12-22 latency fix: jump buffer and coyote time live in the sim, not the
  // input layer, so single player, multiplayer, prediction and replays all agree.
  // A press up to 7 ticks (about 117 ms) before landing still jumps on landing;
  // a press up to 5 ticks (about 83 ms) after leaving the ground still jumps.
  const JUMP_BUFFER_TICKS = 7;
  const COYOTE_TICKS = 5;
  // Trap sizes as [smallest, random extra]; the room engine picks from these too.
  const TRAP_SIZE = Object.freeze({ pit: Object.freeze([70, 50]), bush: Object.freeze([40, 20]) });
  const WORLD_W = 490;
  const WORLD_H = 720;
  const GROUND_Y_RATIO = 0.78;
  const GROUND_Y = WORLD_H * GROUND_Y_RATIO;
  const FIXED_DT = 1 / 60;
  const MP_MAX_TICKS = 7200;
  const MP_RAMP_DURATION_SEC = 120;

  const RL_NET_SIZES = [21, 64, 64, 5];
  const RL_ACTION_HOLD_MS = [0, 17, 100, 200, 320];
  const RL_FRAME_SKIP = 4;
  const RL_WEIGHTS_B64 = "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";

  const B64_ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const B64_LUT = new Int16Array(128).fill(-1);
  for(let i = 0; i < B64_ALPHA.length; i++) B64_LUT[B64_ALPHA.charCodeAt(i)] = i;

  function decodeBase64ToBytes(b64){
    let len = b64.length;
    while(len > 0 && b64.charCodeAt(len - 1) === 61) len--;
    const outLen = (len * 3) >> 2;
    const out = new Uint8Array(outLen);
    let o = 0;
    for(let i = 0; i < len; i += 4){
      const c0 = B64_LUT[b64.charCodeAt(i)];
      const c1 = B64_LUT[b64.charCodeAt(i + 1)];
      const c2 = (i + 2 < len) ? B64_LUT[b64.charCodeAt(i + 2)] : 0;
      const c3 = (i + 3 < len) ? B64_LUT[b64.charCodeAt(i + 3)] : 0;
      out[o++] = (c0 << 2) | (c1 >> 4);
      if(o < outLen) out[o++] = ((c1 & 15) << 4) | (c2 >> 2);
      if(o < outLen) out[o++] = ((c2 & 3) << 6) | c3;
    }
    return out;
  }

  let _rlLayers = null;
  function getRlLayers(){
    if(_rlLayers) return _rlLayers;
    const bytes = decodeBase64ToBytes(RL_WEIGHTS_B64);
    const floats = new Float32Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 4);
    const layers = [];
    let off = 0;
    for(let l = 0; l < RL_NET_SIZES.length - 1; l++){
      const inSz = RL_NET_SIZES[l], outSz = RL_NET_SIZES[l + 1];
      const wLen = inSz * outSz;
      const W = floats.subarray(off, off + wLen); off += wLen;
      const b = floats.subarray(off, off + outSz); off += outSz;
      layers.push({ inSz, outSz, W, b });
    }
    _rlLayers = layers;
    return _rlLayers;
  }

  function rlForward(obs){
    const layers = getRlLayers();
    let cur = obs;
    for(let l = 0; l < layers.length; l++){
      const { inSz, outSz, W, b } = layers[l];
      const next = new Float32Array(outSz);
      const isHidden = l < layers.length - 1;
      for(let o = 0; o < outSz; o++){
        let s = b[o];
        const row = o * inSz;
        for(let i = 0; i < inSz; i++) s += W[row + i] * cur[i];
        next[o] = isHidden && s < 0 ? 0 : s;
      }
      cur = next;
    }
    return cur;
  }

  function createPrng(seed){
    let a = (seed >>> 0);
    function nextRand(){
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    nextRand.getState = function(){ return a >>> 0; };
    nextRand.setState = function(v){ a = (Number(v) >>> 0) | 0; };
    return nextRand;
  }

  const BASE_MODE = {
    baseSpeed: 6,
    gravity: 0.85,
    minJumpV: -9,
    maxJumpV: -16.5,
    maxHoldMs: 320,
    // 2026-12-23: holding keeps the rise going (no gravity) for up to this long, so a
    // longer press is never lower and release never kicks the runner mid-air.
    holdFloatMs: 160,
    // true = the pre-2.8 rule (height added as a velocity reset on release).
    releaseKickJump: false,
    autoSpawn: true,
    showSpawnControls: false,
    scoreLabel: '',
    endScoreLabel: 'Score',
    bestLabel: 'HIGH SCORE',
    endBestLabel: 'High Score',
    endTitle: 'GAME OVER',
    causeLabels: {
      pit: 'Tumbled into a pit!',
      enemy: 'Stopped by a Purple Hero!',
      barrel: 'Crushed by the spiked barrel!'
    },
    lowerIsBetter: false,
    cooldownScale: 1.0,
    allowHumanJump: true,
    useRlRunner: false,
    rampDurationSec: 600,
    maxTicks: null
  };

  const MODES = {
    villain: {},
    hero: {
      // The embedded DQN runner was trained on the old rule; it keeps it.
      releaseKickJump: true,
      autoSpawn: false,
      showSpawnControls: true,
      scoreLabel: 'HAVOC ',
      endScoreLabel: 'Havoc',
      bestLabel: 'MIN HAVOC',
      endBestLabel: 'Min Havoc',
      endTitle: 'VILLAGE SAVED!',
      lowerIsBetter: true,
      allowHumanJump: false,
      useRlRunner: true
    },
    multiplayer: {
      autoSpawn: false,
      showSpawnControls: true,
      allowHumanJump: true,
      useRlRunner: false,
      defaultHeroDiff: 'hard',
      rampDurationSec: MP_RAMP_DURATION_SEC,
      maxTicks: MP_MAX_TICKS,
      endTitle: 'ROUND OVER',
      causeLabels: {
        pit: 'Tumbled into a pit!',
        enemy: 'Stopped by a Purple Hero!',
        barrel: 'Crushed by the spiked barrel!',
        timeout: 'Survived the full 120 seconds!'
      }
    }
  };

  const HERO_DIFFICULTIES = {
    easy:   { label: 'EASY',   cooldownScale: 0.55 },
    normal: { label: 'NORMAL', cooldownScale: 0.65 },
    hard:   { label: 'HARD',   cooldownScale: 0.75 },
    insane: { label: 'INSANE', cooldownScale: 0.90 }
  };

  function getBaseSpawnInterval(mult){
    return 55 - Math.min(25, mult * 8);
  }

  function resolveModeConfig(modeKey, heroDiff){
    const key = MODES[modeKey] ? modeKey : 'villain';
    const base = Object.assign({}, BASE_MODE, MODES[key]);
    if(base.showSpawnControls){
      const effDiff = (heroDiff && HERO_DIFFICULTIES[heroDiff]) ? heroDiff : (base.defaultHeroDiff || 'normal');
      const diffCfg = HERO_DIFFICULTIES[effDiff] || HERO_DIFFICULTIES.normal;
      base.cooldownScale = diffCfg.cooldownScale;
      base.bestLabel = 'MIN HAVOC (' + diffCfg.label + ')';
      base.endBestLabel = 'Min Havoc (' + diffCfg.label + ')';
    }
    return base;
  }

  function createSim(opts){
    const cfg = opts || {};
    const modeKey = MODES[cfg.modeKey] ? cfg.modeKey : 'villain';
    const defaultDiff = (MODES[modeKey] && MODES[modeKey].defaultHeroDiff) || 'normal';
    const heroDiff = HERO_DIFFICULTIES[cfg.heroDiff] ? cfg.heroDiff : defaultDiff;
    const seed = (cfg.seed !== undefined ? (cfg.seed >>> 0) : 1337);
    const activeMode = resolveModeConfig(modeKey, heroDiff);
    const rand = createPrng(seed);
    const rampFullSec = activeMode.rampDurationSec || 600;
    const rampHalfSec = rampFullSec / 2;
    const maxTicks = (Number.isInteger(cfg.maxTicks) && cfg.maxTicks > 0) ? cfg.maxTicks : activeMode.maxTicks;

    const state = {
      modeKey,
      heroDiff,
      seed,
      activeMode,
      gameState: 'playing',
      stopCause: null,
      simTicks: 0,
      elapsed: 0,
      score: 0,
      speedMult: 1,
      worldSpeed: activeMode.baseSpeed,
      groundScroll: 0,
      spawnTimer: 0,
      nextSpawnAt: 60,
      heroCooldownRemaining: 0,
      heroCooldownTotal: 0,
      barrelRoll: 0,
      barrelCatchUp: 0,
      playerStuckTimer: 0,
      jumpHoldTime: 0,
      jumpKeyDown: false,
      jumpBufferTicks: 0,
      jumpBufferHeld: false,
      ticksSinceGround: 0,
      rlFrameCounter: 0,
      rlHoldRemainingMs: 0,
      player: {
        x: 120,
        y: GROUND_Y - 46,
        w: 34,
        h: 46,
        vy: 0,
        onGround: true,
        jumping: false,
        stuck: false,
        dead: false,
        legPhase: 0
      },
      enemies: [],
      pits: [],
      pipes: []
    };

    function buildObs(){
      const obs = new Float32Array(21);
      const p = state.player;
      obs[0] = (GROUND_Y - (p.y + p.h)) / 150;
      obs[1] = p.vy / 17;
      obs[2] = p.onGround ? 1 : 0;
      obs[3] = p.stuck ? 1 : 0;
      obs[4] = state.jumpKeyDown ? 1 : 0;
      obs[5] = state.barrelCatchUp;
      obs[6] = state.speedMult / 3;
      const L = [];
      for(const e of state.enemies) if(e.alive && e.x + e.w > p.x) L.push([e.x, e.w, e.h, 1, 0, 0]);
      for(const o of state.pits)    if(o.x + o.w > p.x)           L.push([o.x, o.w, 0,   0, 1, 0]);
      for(const o of state.pipes)   if(o.x + o.w > p.x)           L.push([o.x, o.w, o.h, 0, 0, 1]);
      L.sort((a, b) => a[0] - b[0]);
      for(let k = 0; k < 2; k++){
        const o = L[k];
        const base = 7 + k * 7;
        if(o){
          obs[base]     = 1;
          obs[base + 1] = (o[0] - p.x - p.w) / 300;
          obs[base + 2] = (o[0] + o[1] - p.x) / 300;
          obs[base + 3] = o[2] / 60;
          obs[base + 4] = o[3];
          obs[base + 5] = o[4];
          obs[base + 6] = o[5];
        } else {
          obs[base] = 0; obs[base + 1] = 2; obs[base + 2] = 2;
          obs[base + 3] = 0; obs[base + 4] = 0; obs[base + 5] = 0; obs[base + 6] = 0;
        }
      }
      return obs;
    }

    function doJump(events){
      const p = state.player;
      if(events) events.push('jump');
      state.jumpKeyDown = state.jumpBufferTicks > 0 ? state.jumpBufferHeld : true;
      state.jumpHoldTime = 0;
      state.jumpBufferTicks = 0;
      state.ticksSinceGround = COYOTE_TICKS + 1;
      p.jumping = true;
      p.onGround = false;
      p.vy = activeMode.minJumpV;
      if(p.stuck) p.stuck = false;
      return true;
    }

    function startJump(events){
      if(state.gameState !== 'playing') return false;
      const p = state.player;
      const coyote = !p.jumping && state.ticksSinceGround <= COYOTE_TICKS;
      if(p.onGround || p.stuck || coyote) return doJump(events);
      // Pressed a little too early: remember it and jump the tick we land.
      // Returns true so callers record the input; the jump itself fires in step().
      state.jumpBufferTicks = JUMP_BUFFER_TICKS;
      state.jumpBufferHeld = true;
      return true;
    }

    function endJump(){
      if(activeMode.releaseKickJump && state.gameState === 'playing' && state.jumpKeyDown){
        const holdRatio = Math.min(1, state.jumpHoldTime / activeMode.maxHoldMs);
        const extra = (activeMode.maxJumpV - activeMode.minJumpV) * holdRatio;
        if(state.player.vy < 0){
          state.player.vy = activeMode.minJumpV + extra;
        }
      }
      state.jumpKeyDown = false;
      state.jumpBufferHeld = false;
    }

    // 2026-12-23: size may be given, so an online trap announced ahead of time is
    // identical on the server and in the Villain's prediction.
    function spawnEnemy(){
      const size = state.player.h / 2;
      state.enemies.push({ x: WORLD_W + 40, y: GROUND_Y - size, w: size, h: size, alive: true, legPhase: 0 });
    }
    function spawnPit(size){
      const pitWidth = Number.isFinite(size) ? size : TRAP_SIZE.pit[0] + rand() * TRAP_SIZE.pit[1];
      state.pits.push({ x: WORLD_W + 40, w: pitWidth });
    }
    function spawnBush(size){
      const ph = Number.isFinite(size) ? size : TRAP_SIZE.bush[0] + rand() * TRAP_SIZE.bush[1];
      state.pipes.push({ x: WORLD_W + 40, w: 34, h: ph });
    }
    function spawnObstacle(){
      const roll = rand();
      if(roll < 0.4) spawnEnemy();
      else if(roll < 0.7) spawnPit();
      else spawnBush();
    }

    function triggerHeroSpawn(kind, events, size){
      if(state.gameState !== 'playing' || !activeMode.showSpawnControls) return false;
      if(state.heroCooldownRemaining > 0) return false;
      if(kind === 'pit') spawnPit(size);
      else if(kind === 'bush') spawnBush(size);
      else if(kind === 'enemy') spawnEnemy();
      else return false;
      state.heroCooldownTotal = Math.round(getBaseSpawnInterval(state.speedMult) * activeMode.cooldownScale);
      state.heroCooldownRemaining = state.heroCooldownTotal;
      if(events) events.push('spawnTrap');
      return true;
    }

    function finish(cause, events){
      state.gameState = 'over';
      state.stopCause = cause;
      state.player.dead = (cause !== 'timeout');
      events.push('gameover');
      return { events, stopCause: cause };
    }

    function step(){
      const events = [];
      if(state.gameState !== 'playing') return { events, stopCause: state.stopCause };
      const dt = FIXED_DT;
      state.simTicks += 1;
      state.elapsed = state.simTicks * FIXED_DT;

      const t = state.elapsed;
      if(t <= rampHalfSec) state.speedMult = 1 + (t / rampHalfSec) * 1;
      else if(t <= rampFullSec) state.speedMult = 2 + ((t - rampHalfSec) / rampHalfSec) * 1;
      else state.speedMult = 3;

      state.worldSpeed = activeMode.baseSpeed * state.speedMult;
      state.score += 0.6 * state.speedMult * dt;
      state.groundScroll -= state.worldSpeed;

      if(activeMode.autoSpawn){
        state.spawnTimer += dt * 60;
        if(state.spawnTimer > state.nextSpawnAt){
          state.spawnTimer = 0;
          state.nextSpawnAt = getBaseSpawnInterval(state.speedMult) + rand() * 30;
          spawnObstacle();
        }
      } else if(state.heroCooldownRemaining > 0){
        state.heroCooldownRemaining = Math.max(0, state.heroCooldownRemaining - dt * 60);
        events.push(state.heroCooldownRemaining === 0 ? 'cooldownReady' : 'cooldownUpdate');
      }

      if(activeMode.useRlRunner){
        if(state.rlHoldRemainingMs > 0){
          state.rlHoldRemainingMs -= dt * 1000;
          if(state.rlHoldRemainingMs <= 0){
            state.rlHoldRemainingMs = 0;
            endJump();
          }
        }
        if(state.rlFrameCounter % RL_FRAME_SKIP === 0){
          const q = rlForward(buildObs());
          let bestAct = 0;
          for(let a = 1; a < q.length; a++) if(q[a] > q[bestAct]) bestAct = a;
          if(bestAct === 0 && state.jumpKeyDown){
            state.rlHoldRemainingMs = 0;
            endJump();
          } else if(bestAct > 0 && !state.jumpKeyDown){
            startJump(events);
            if(state.jumpKeyDown){
              state.rlHoldRemainingMs = RL_ACTION_HOLD_MS[bestAct];
            }
          }
        }
        state.rlFrameCounter++;
      }

      const p = state.player;
      const floating = !activeMode.releaseKickJump && state.jumpKeyDown && p.jumping &&
        p.vy < 0 && state.jumpHoldTime < activeMode.holdFloatMs;
      if(state.jumpKeyDown && p.jumping && state.jumpHoldTime < activeMode.maxHoldMs){
        state.jumpHoldTime += dt * 1000;
      }
      if(!floating) p.vy += activeMode.gravity;
      p.y += p.vy;

      let overPit = false;
      for(const pit of state.pits){
        const feetL = p.x + p.w * 0.15;
        const feetR = p.x + p.w * 0.85;
        if(feetR > pit.x && feetL < pit.x + pit.w) overPit = true;
      }

      if(!overPit && p.y + p.h >= GROUND_Y){
        const wasAirborne = !p.onGround;
        if(wasAirborne) events.push('land');
        p.y = GROUND_Y - p.h;
        p.vy = 0;
        p.onGround = true;
        p.jumping = false;
        state.ticksSinceGround = 0;
        if(wasAirborne && state.jumpBufferTicks > 0) doJump(events);
      } else {
        p.onGround = false;
        if(state.ticksSinceGround <= COYOTE_TICKS) state.ticksSinceGround += 1;
      }
      if(state.jumpBufferTicks > 0) state.jumpBufferTicks -= 1;

      if(overPit && p.y > GROUND_Y - p.h * 0.2) return finish('pit', events);
      if(p.y > WORLD_H + 100) return finish('pit', events);

      p.legPhase += (p.onGround ? state.worldSpeed * 0.12 : 0);

      for(const e of state.enemies){
        if(!e.alive) continue;
        e.x -= state.worldSpeed;
        e.legPhase += state.worldSpeed * 0.15;
      }
      state.enemies = state.enemies.filter(e => e.x > -60);

      for(const pit of state.pits) pit.x -= state.worldSpeed;
      state.pits = state.pits.filter(pit => pit.x + pit.w > -60);
      for(const pipe of state.pipes) pipe.x -= state.worldSpeed;
      state.pipes = state.pipes.filter(pipe => pipe.x + pipe.w > -60);

      const px1 = p.x, px2 = p.x + p.w, py1 = p.y, py2 = p.y + p.h;
      for(const e of state.enemies){
        if(!e.alive) continue;
        const ex1 = e.x, ex2 = e.x + e.w, ey1 = e.y, ey2 = e.y + e.h;
        if(px2 > ex1 && px1 < ex2 && py2 > ey1 && py1 < ey2){
          if(p.vy > 0 && (py2 - ey1) < e.h * 0.6){
            e.alive = false;
            events.push('squash');
            state.score += 100;
            p.vy = -9;
          } else {
            return finish('enemy', events);
          }
        }
      }
      state.enemies = state.enemies.filter(e => e.alive);

      if(!p.stuck){
        for(const pipe of state.pipes){
          const overlapX = px2 > pipe.x + 6 && px1 < pipe.x + pipe.w - 6;
          const overlapY = py2 > GROUND_Y - pipe.h;
          if(overlapX && overlapY && p.onGround){
            p.stuck = true;
            state.playerStuckTimer = 0;
            break;
          }
        }
      } else {
        state.playerStuckTimer += dt;
      }

      if(p.stuck){
        const prevCatchUp = state.barrelCatchUp;
        state.barrelCatchUp += dt / 1.1;
        if(state.barrelCatchUp > 1) state.barrelCatchUp = 1;
        if(prevCatchUp <= 0.05 && state.barrelCatchUp > 0.05) events.push('barrelWarn');
      } else {
        state.barrelCatchUp = Math.max(0, state.barrelCatchUp - dt * 2);
      }
      state.barrelRoll -= state.worldSpeed * 1.3;

      const barrelSize = 90;
      const spikeLength = 14;
      const spikeTipRadius = barrelSize / 2 + spikeLength;
      const barrelBaseX = -barrelSize * 0.66;
      const barrelX = barrelBaseX + state.barrelCatchUp * (p.x - barrelBaseX + barrelSize * 0.5);
      const barrelCenterX = barrelX + barrelSize / 2;
      const barrelSpikeRightEdge = barrelCenterX + spikeTipRadius;
      if(p.stuck && barrelSpikeRightEdge >= p.x){
        return finish('barrel', events);
      }
      if(maxTicks !== null && state.simTicks >= maxTicks){
        return finish('timeout', events);
      }
      return { events, stopCause: null };
    }

    function getSnapshot(){
      return {
        gameState: state.gameState,
        simTicks: state.simTicks,
        score: Number(state.score.toFixed(6)),
        elapsed: Number(state.elapsed.toFixed(6)),
        speedMult: Number(state.speedMult.toFixed(6)),
        groundY: GROUND_Y,
        worldW: WORLD_W,
        worldH: WORLD_H,
        player: {
          x: Number(state.player.x.toFixed(6)),
          y: Number(state.player.y.toFixed(6)),
          vy: Number(state.player.vy.toFixed(6)),
          onGround: state.player.onGround,
          stuck: state.player.stuck
        },
        enemies: state.enemies.map(e => ({ x: Number(e.x.toFixed(6)), y: Number(e.y.toFixed(6)), alive: e.alive })),
        pits: state.pits.map(p => ({ x: Number(p.x.toFixed(6)), w: Number(p.w.toFixed(6)) })),
        pipes: state.pipes.map(p => ({ x: Number(p.x.toFixed(6)), h: Number(p.h.toFixed(6)) })),
        heroCooldownRemaining: state.heroCooldownRemaining
      };
    }

    // 2026-12-22: full state export/import for multiplayer client prediction.
    // The server sends this (minus randState, which stays server-side) in every
    // snapshot; the client restores it, replays its unconfirmed inputs, and
    // keeps simulating locally so its own actions show with no round-trip wait.
    function getFullState(){
      return {
        gameState: state.gameState,
        stopCause: state.stopCause,
        simTicks: state.simTicks,
        score: state.score,
        groundScroll: state.groundScroll,
        spawnTimer: state.spawnTimer,
        nextSpawnAt: state.nextSpawnAt,
        heroCooldownRemaining: state.heroCooldownRemaining,
        heroCooldownTotal: state.heroCooldownTotal,
        barrelRoll: state.barrelRoll,
        barrelCatchUp: state.barrelCatchUp,
        playerStuckTimer: state.playerStuckTimer,
        jumpHoldTime: state.jumpHoldTime,
        jumpKeyDown: state.jumpKeyDown,
        jumpBufferTicks: state.jumpBufferTicks,
        jumpBufferHeld: state.jumpBufferHeld,
        ticksSinceGround: state.ticksSinceGround,
        player: Object.assign({}, state.player),
        enemies: state.enemies.map(e => Object.assign({}, e)),
        pits: state.pits.map(o => Object.assign({}, o)),
        pipes: state.pipes.map(o => Object.assign({}, o)),
        randState: rand.getState()
      };
    }

    function restoreState(full){
      if(!full || typeof full !== 'object') return false;
      state.gameState = full.gameState === 'over' ? 'over' : 'playing';
      state.stopCause = full.stopCause || null;
      state.simTicks = Math.max(0, Math.floor(Number(full.simTicks) || 0));
      state.elapsed = state.simTicks * FIXED_DT;
      state.score = Number(full.score) || 0;
      state.groundScroll = Number(full.groundScroll) || 0;
      state.spawnTimer = Number(full.spawnTimer) || 0;
      state.nextSpawnAt = Number(full.nextSpawnAt) || 60;
      state.heroCooldownRemaining = Math.max(0, Number(full.heroCooldownRemaining) || 0);
      state.heroCooldownTotal = Math.max(0, Number(full.heroCooldownTotal) || 0);
      state.barrelRoll = Number(full.barrelRoll) || 0;
      state.barrelCatchUp = Math.min(1, Math.max(0, Number(full.barrelCatchUp) || 0));
      state.playerStuckTimer = Number(full.playerStuckTimer) || 0;
      state.jumpHoldTime = Number(full.jumpHoldTime) || 0;
      state.jumpKeyDown = !!full.jumpKeyDown;
      state.jumpBufferTicks = Math.max(0, Math.floor(Number(full.jumpBufferTicks) || 0));
      state.jumpBufferHeld = !!full.jumpBufferHeld;
      state.ticksSinceGround = Math.max(0, Math.floor(Number(full.ticksSinceGround) || 0));
      if(full.player) Object.assign(state.player, full.player);
      state.enemies = Array.isArray(full.enemies) ? full.enemies.map(e => Object.assign({}, e)) : [];
      state.pits = Array.isArray(full.pits) ? full.pits.map(o => Object.assign({}, o)) : [];
      state.pipes = Array.isArray(full.pipes) ? full.pipes.map(o => Object.assign({}, o)) : [];
      if(full.randState !== undefined) rand.setState(full.randState);
      const t = state.elapsed;
      if(t <= rampHalfSec) state.speedMult = 1 + (t / rampHalfSec) * 1;
      else if(t <= rampFullSec) state.speedMult = 2 + ((t - rampHalfSec) / rampHalfSec) * 1;
      else state.speedMult = 3;
      state.worldSpeed = activeMode.baseSpeed * state.speedMult;
      return true;
    }

    return {
      state,
      step,
      startJump,
      endJump,
      triggerHeroSpawn,
      getSnapshot,
      getFullState,
      restoreState
    };
  }

  return {
    SIM_VERSION,
    TRAP_SIZE,
    WORLD_W,
    WORLD_H,
    GROUND_Y_RATIO,
    GROUND_Y,
    FIXED_DT,
    MP_MAX_TICKS,
    MP_RAMP_DURATION_SEC,
    JUMP_BUFFER_TICKS,
    COYOTE_TICKS,
    RL_NET_SIZES,
    RL_ACTION_HOLD_MS,
    RL_FRAME_SKIP,
    RL_WEIGHTS_B64,
    BASE_MODE,
    MODES,
    HERO_DIFFICULTIES,
    decodeBase64ToBytes,
    getRlLayers,
    rlForward,
    createPrng,
    getBaseSpawnInterval,
    resolveModeConfig,
    createSim
  };
});
