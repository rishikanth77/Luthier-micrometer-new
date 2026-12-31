(() => {
  'use strict';

  // Logical canvas resolution (960x540)
  const W = 960;
  const H = 540;

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const titleOverlay = document.getElementById('titleOverlay');
  const endOverlay = document.getElementById('endOverlay');
  const endEyebrow = document.getElementById('endEyebrow');
  const endTitle = document.getElementById('endTitle');
  const endReason = document.getElementById('endReason');
  const endStats = document.getElementById('endStats');
  const startBtn = document.getElementById('startBtn');
  const restartBtn = document.getElementById('restartBtn');
  const nextBtn = document.getElementById('nextBtn');
  const retryBtn = document.getElementById('retryBtn');
  const muteBtn = document.getElementById('muteBtn');

  // Workshop audio synthesizer (pure Web Audio, unlocked on Start click)
  const AudioEngine = {
    ctx: null,
    master: null,
    droneOsc: null,
    droneGain: null,
    muted: false,
    lastClickTime: 0,

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.35;
      this.master.connect(this.ctx.destination);

      // Subtle bowed-wood workshop drone
      this.droneOsc = this.ctx.createOscillator();
      const sub = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      this.droneGain = this.ctx.createGain();

      this.droneOsc.type = 'sawtooth';
      this.droneOsc.frequency.value = 52;
      sub.type = 'triangle';
      sub.frequency.value = 78.2;

      filter.type = 'lowpass';
      filter.frequency.value = 140;

      this.droneGain.gain.value = 0.0;

      this.droneOsc.connect(filter);
      sub.connect(filter);
      filter.connect(this.droneGain);
      this.droneGain.connect(this.master);

      this.droneOsc.start();
      sub.start();
    },

    setMuted(flag) {
      this.muted = flag;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(flag ? 0 : 0.35, this.ctx.currentTime, 0.04);
      }
      muteBtn.textContent = flag ? 'AUDIO: OFF' : 'AUDIO: ON';
    },

    updateDrone(tension, pressure, active) {
      if (!this.ctx || !this.droneGain || !this.droneOsc) return;
      const now = this.ctx.currentTime;
      const targetGain = active ? 0.06 + tension * 0.0011 + Math.max(0, pressure - 50) * 0.0016 : 0.02;
      const targetFreq = 52 + tension * 0.14 + Math.max(0, pressure - 60) * 0.25;
      this.droneGain.gain.setTargetAtTime(targetGain, now, 0.12);
      this.droneOsc.frequency.setTargetAtTime(targetFreq, now, 0.15);
    },

    playThimbleClick() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      if (now - this.lastClickTime < 0.045) return;
      this.lastClickTime = now;

      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(640 + Math.random() * 140, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.03);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.04);
    },

    playPassChime(pitchIndex) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const freqs = [293.66, 349.23, 440]; // D4, F4, A4
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqs[pitchIndex % freqs.length], now);
      osc.frequency.exponentialRampToValueAtTime(freqs[pitchIndex % freqs.length] * 1.005, now + 0.35);
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.48);
    },

    playDissonantScrape() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const freqs = [138, 146.8];
      freqs.forEach((f) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.linearRampToValueAtTime(f * 0.86, now + 0.32);
        g.gain.setValueAtTime(0.13, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now);
        osc.stop(now + 0.38);
      });
    },

    playDampenThump() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.14);
      g.gain.setValueAtTime(0.2, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.18);
    },

    playRupture() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.9);
      g.gain.setValueAtTime(0.35, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 1.0);
    },
  };

  // Layout geometry for the 3 acoustic workshop benches (960x540 logical space)
  const BENCH_COUNT = 3;
  const BENCH_LEFT = 46;
  const BENCH_RIGHT = 726;
  const BENCH_WIDTH = BENCH_RIGHT - BENCH_LEFT;
  const BENCH_HEIGHT = 96;
  const BENCH_Y = [180, 294, 408];
  const BRIDGE_X = 415; // Center of the fret micrometer rig
  const THIMBLE_X = 590;
  const FUNNEL_X = 815;
  const REDLINE = 80; // Critical pressure redline threshold
  const THIMBLE_TICK = 0.05; // One discrete micrometer thimble tick per input
  const MARBLE_RADIUS = 10;
  const MARBLE_DIAMETER = MARBLE_RADIUS * 2; // 20px test marble diameter

  // Separate configurations for Level 1 (Tutorial) and Level 2 (Dual-Target Challenge)
  const LEVEL_CONFIGS = {
    1: {
      level: 1,
      name: 'GUIDED STARTER · LUTHIER MICROMETER',
      isPractice: true,
      activeBenches: [0],
      quota: 2,
      tolerance: 0.13,
      marbleSpeed: 52,
      spawnInterval: 1.6,
      driftSpeed: 0,
      pressureCreep: 0,
      tensionCreep: 0,
      startPressure: 12,
      startTension: 8,
    },
    2: {
      level: 2,
      name: 'LEVEL 2 · DUAL-TARGET SPLIT LANES',
      isPractice: false,
      activeBenches: [0, 1],
      quota: 8,
      tolerance: 0.095,
      marbleSpeed: 98,
      spawnInterval: 1.9,
      driftSpeed: 0.028,
      pressureCreep: 3.3,
      tensionCreep: 2.5,
      startPressure: 24,
      startTension: 16,
      recoveryDuration: 4.0,
      warningDuration: 2.0,
      activeDuration: 3.0,
      surgeMult: 1.9,
      recoveryMult: 0.5,
    },
  };

  // Compute narrow bridge rail clearance compared against the test marble diameter.
  // Guarantees clearance >= MARBLE_DIAMETER iff |dial - target| <= tolerance.
  function getRailClearance(bench) {
    const error = Math.abs(bench.dial - bench.target);
    const ratio = error / bench.tolerance; // <= 1.0 when aligned
    return +(MARBLE_DIAMETER + (1 - ratio) * 8).toFixed(1);
  }

  // Game state
  const state = {
    mode: 'title', // 'title' | 'playing' | 'won' | 'lost'
    isPractice: true,   // Guided starter stage: calm benches, later hazards inactive
    practiceCleared: 0,
    practiceQuota: 2,
    hintDismissed: false,
    time: 0,
    elapsed: 0,
    elapsedFrozen: null,
    // Level 2 obstacle cycle: warning -> active -> recovery
    surgePhase: 'recovery',
    surgeTimer: 4.0,
    pressure: 22,       // 0..100, exceeds 100 -> rupture
    tension: 14,        // 0..100, reaches 100 -> dissonant strings block route
    calibrated: 0,
    quota: 12,
    missed: 0,
    shift: 1,
    selectedBench: 0,
    shake: 0,
    flashRed: 0,
    lampSway: 0,
    spawnTimer: 1.4,
    keys: {},
    dragBench: -1,
    dragLastX: 0,
    benches: [],
    marbles: [],
    sparks: [],
    dust: [],
  };

  function createDust() {
    state.dust = [];
    for (let i = 0; i < 42; i++) {
      state.dust.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 0.8 + Math.random() * 1.8,
        vx: -4 + Math.random() * 8,
        vy: 5 + Math.random() * 14,
        alpha: 0.1 + Math.random() * 0.25,
      });
    }
  }

  function createBenches() {
    const labels = ['BENCH I · TREBLE', 'BENCH II · TENOR', 'BENCH III · BASS'];
    const defaultDials = [0.25, 0.5, 0.5];
    const defaultTargets = [0.72, 0.32, 0.68];
    state.benches = Array.from({ length: BENCH_COUNT }, (_, i) => {
      const y = BENCH_Y[i];
      const midY = y + BENCH_HEIGHT * 0.5;
      return {
        index: i,
        label: labels[i],
        y,
        dial: defaultDials[i],              // 0..1 controlled by screw-thimble
        target: defaultTargets[i],          // 0..1 target fret notch
        tolerance: 0.105,                   // narrow bridge alignment window
        driftDir: i % 2 === 0 ? 1 : -1,
        driftSpeed: 0.02 + i * 0.005,
        stringVib: 0.2,
        dampenCooldown: 0,
        statusFlash: 0,                     // >0 green ok, <0 red miss
        thimbleAngle: 0,
        completed: false,
        // Formal interactive part definitions: position, shape, state, resetValue
        parts: {
          bridge: {
            position: { x: BRIDGE_X, y: midY },
            shape: { type: 'rect', w: 52, h: 10 },
            state: i === 0 ? 'selected' : 'idle',
            resetValue: defaultTargets[i],
          },
          thimble: {
            position: { x: THIMBLE_X, y: midY },
            shape: { type: 'rect', w: 86, h: 44 },
            state: i === 0 ? 'selected' : 'idle',
            resetValue: defaultDials[i],
          },
          dampenPin: {
            position: { x: BENCH_RIGHT - 42, y: y + 14 },
            shape: { type: 'circle', r: 9 },
            state: 'idle',
            resetValue: 0,
          },
        },
      };
    });
  }

  function syncPartStates() {
    for (const bench of state.benches) {
      const isSelected = bench.index === state.selectedBench;
      const isDone = bench.completed || isBenchAligned(bench);
      const nextState = isDone ? 'completed' : (isSelected ? 'selected' : 'idle');
      bench.parts.bridge.state = nextState;
      bench.parts.thimble.state = nextState;
      bench.parts.dampenPin.state = bench.dampenCooldown > 0 ? 'completed' : (isSelected ? 'selected' : 'idle');
    }
  }

  function resetGame(nextShift = false, startPractice = true) {
    const levelNum = nextShift ? 2 : (startPractice ? 1 : 2);
    const cfg = LEVEL_CONFIGS[levelNum];
    state.mode = 'playing';
    state.level = cfg.level;
    state.isPractice = cfg.isPractice;
    state.activeBenches = cfg.activeBenches.slice();
    state.practiceCleared = 0;
    state.practiceQuota = LEVEL_CONFIGS[1].quota;
    state.hintDismissed = !cfg.isPractice;
    state.time = 0;
    state.elapsed = 0;
    state.elapsedFrozen = null;
    state.surgePhase = 'recovery';
    state.surgeTimer = 4.0;
    state.pressure = cfg.startPressure;
    state.tension = cfg.startTension;
    state.calibrated = 0;
    state.missed = 0;
    state.shift = cfg.level;
    state.quota = cfg.quota;
    state.selectedBench = cfg.activeBenches[0];
    state.shake = 0;
    state.flashRed = 0;
    state.spawnTimer = 1.0;
    state.dragBench = -1;
    state.marbles = [];
    state.sparks = [];
    createBenches();
    for (const bench of state.benches) {
      if (cfg.activeBenches.includes(bench.index)) {
        bench.tolerance = cfg.tolerance;
        bench.driftSpeed = cfg.driftSpeed;
      }
    }
    if (cfg.isPractice) {
      // Preserve Level 1's exact original setup
      state.benches[0].dial = state.benches[0].parts.thimble.resetValue;
      state.benches[0].target = state.benches[0].parts.bridge.resetValue;
    }
    syncPartStates();
    spawnMarble(cfg.activeBenches[0]);
    titleOverlay.classList.remove('active');
    endOverlay.classList.remove('active');
    nextBtn.style.display = 'none';
  }

  function spawnMarble(forcedBench = -1) {
    const pool = state.activeBenches && state.activeBenches.length ? state.activeBenches : [0];
    const idx = forcedBench >= 0 && pool.includes(forcedBench)
      ? forcedBench
      : pool[Math.floor(Math.random() * pool.length)];
    const cfg = LEVEL_CONFIGS[state.level || 1];
    const bench = state.benches[idx];
    // Ensure target is visibly offset from current dial so the player must calibrate
    if (!state.isPractice && Math.abs(bench.target - bench.dial) < 0.16) {
      const shift = Math.random() < 0.5 ? -0.3 : 0.3;
      bench.target = Math.max(0.14, Math.min(0.86, bench.dial + shift));
    }
    const baseSpeed = state.isPractice
      ? cfg.marbleSpeed
      : cfg.marbleSpeed + state.tension * 0.22;
    state.marbles.push({
      benchIndex: idx,
      x: BENCH_LEFT + 28,
      yOffset: 0,
      speed: state.isPractice ? baseSpeed : baseSpeed + Math.random() * 14,
      radius: MARBLE_RADIUS,
      resolved: false,
      passed: false,
      rot: 0,
      alpha: 1,
    });
  }

  function emitSparks(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 160;
      state.sparks.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 35,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
        color,
      });
    }
  }

  function isBenchAligned(bench) {
    return Math.abs(bench.dial - bench.target) <= bench.tolerance;
  }

  function adjustBenchDial(bench, delta) {
    const prev = bench.dial;
    bench.dial = Math.max(0, Math.min(1, +(bench.dial + delta).toFixed(4)));
    bench.thimbleAngle += (bench.dial - prev) * Math.PI * 10;
    if (Math.abs(bench.dial - prev) > 0.002) {
      AudioEngine.playThimbleClick();
    }
    syncPartStates();
  }

  // Unified action mapped by BOTH keyboard and pointer inputs (one tick per input)
  function turnThimbleTick(benchIndex, dir) {
    const bench = state.benches[benchIndex];
    if (!bench) return;
    state.selectedBench = benchIndex;
    adjustBenchDial(bench, dir * THIMBLE_TICK);
  }

  function clearHeldInput() {
    state.keys = {};
    state.dragBench = -1;
  }

  function dampenSelectedBench() {
    if (state.mode !== 'playing') return;
    const bench = state.benches[state.selectedBench];
    if (bench.dampenCooldown > 0) return;
    bench.dampenCooldown = 1.6;
    bench.stringVib = 0;
    if (isBenchAligned(bench)) {
      state.tension = Math.max(0, state.tension - 7.5);
      state.pressure = Math.max(0, state.pressure - 4.5);
      bench.statusFlash = 0.6;
      emitSparks(BRIDGE_X, bench.y + BENCH_HEIGHT * 0.5, '#e8c474', 8);
    } else {
      // Dampening out of tune causes a slight dissonant twitch
      state.tension = Math.min(100, state.tension + 3);
      bench.statusFlash = -0.35;
    }
    AudioEngine.playDampenThump();
  }

  function triggerEnd(won, reason) {
    state.mode = won ? 'won' : 'lost';
    state.elapsedFrozen = state.elapsed;
    if (!won) {
      AudioEngine.playRupture();
      state.shake = 18;
      state.flashRed = 0.85;
    }
    endEyebrow.textContent = won ? `SHIFT ${state.shift} COMPLETE` : 'RESONANCE RUPTURE';
    endTitle.textContent = won ? 'ROUTE STABILIZED' : 'WORKSHOP OVERPRESSURE';
    endReason.textContent = reason;
    endStats.innerHTML = `
      <div>CALIBRATED<strong>${state.calibrated} / ${state.quota}</strong></div>
      <div>MISSED<strong>${state.missed}</strong></div>
      <div>PEAK TENSION<strong>${Math.round(state.tension)}%</strong></div>
    `;
    restartBtn.textContent = won ? 'REPLAY LEVEL' : 'RESTART';
    nextBtn.style.display = (won && state.isPractice) ? 'inline-block' : 'none';
    endOverlay.classList.add('active');
  }

  // Update simulation
  function update(dt) {
    state.time += dt;
    state.lampSway = Math.sin(state.time * 0.9) * 18;

    // Ambient dust motes
    for (const d of state.dust) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.y > H) {
        d.y = -6;
        d.x = Math.random() * W;
      }
      if (d.x < 0) d.x = W;
      if (d.x > W) d.x = 0;
    }

    // Sparks
    for (let i = state.sparks.length - 1; i >= 0; i--) {
      const s = state.sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        state.sparks.splice(i, 1);
        continue;
      }
      s.vy += 260 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }

    state.shake = Math.max(0, state.shake - dt * 28);
    state.flashRed = Math.max(0, state.flashRed - dt * 1.4);

    if (state.mode !== 'playing') {
      AudioEngine.updateDrone(state.tension, state.pressure, false);
      return;
    }

    state.elapsed += dt;

    // Keyboard dialing is handled discretely on keydown (one tick per press)

    // Passive pressure & dissonant string tension creep (inactive during guided practice)
    if (!state.isPractice) {
      const cfg = LEVEL_CONFIGS[state.level] || LEVEL_CONFIGS[2];
      // Advance Level 2 timed obstacle cycle from level config limits
      state.surgeTimer -= dt;
      if (state.surgeTimer <= 0) {
        if (state.surgePhase === 'recovery') {
          state.surgePhase = 'warning';
          state.surgeTimer = cfg.warningDuration;
        } else if (state.surgePhase === 'warning') {
          state.surgePhase = 'active';
          state.surgeTimer = cfg.activeDuration;
          state.shake = Math.max(state.shake, 4);
        } else {
          state.surgePhase = 'recovery';
          state.surgeTimer = cfg.recoveryDuration;
        }
      }

      const alignedCount = state.benches.filter(isBenchAligned).length;
      const surgeMult = state.surgePhase === 'active'
        ? cfg.surgeMult
        : (state.surgePhase === 'recovery' ? cfg.recoveryMult : 1.0);
      const pressureCreep = (cfg.pressureCreep - alignedCount * 0.55) * surgeMult;
      const tensionCreep = (cfg.tensionCreep + (state.pressure > REDLINE ? 2.4 : 0) - alignedCount * 0.4) * surgeMult;

      state.pressure = Math.max(0, Math.min(100, state.pressure + pressureCreep * dt));
      state.tension = Math.max(0, Math.min(100, state.tension + tensionCreep * dt));
    }

    // Bench fret drift & vibration
    for (const bench of state.benches) {
      if (!state.isPractice) {
        bench.target += bench.driftDir * bench.driftSpeed * (1 + state.shift * 0.12) * dt;
        if (bench.target < 0.14 || bench.target > 0.86) {
          bench.driftDir *= -1;
          bench.target = Math.max(0.14, Math.min(0.86, bench.target));
        }
      }
      bench.dampenCooldown = Math.max(0, bench.dampenCooldown - dt);
      if (bench.statusFlash > 0) bench.statusFlash = Math.max(0, bench.statusFlash - dt * 1.8);
      if (bench.statusFlash < 0) bench.statusFlash = Math.min(0, bench.statusFlash + dt * 1.8);

      const targetVib = state.isPractice
        ? 0.08
        : 0.25 + (state.tension / 100) * 1.35 + (isBenchAligned(bench) ? 0 : 0.35);
      bench.stringVib += (targetVib - bench.stringVib) * Math.min(1, dt * 4);
      // Level 1 mechanic inside update(): compare rail clearance with marble diameter
      bench.railClearance = getRailClearance(bench);
      bench.clearanceOk = bench.railClearance >= MARBLE_DIAMETER;
    }

    // Spawn test marble only when comparing rail clearance against marble diameter
    state.spawnTimer -= dt;
    if (state.isPractice) {
      if (state.marbles.length === 0 && state.spawnTimer <= 0 && state.benches[0].clearanceOk) {
        spawnMarble(0);
        state.spawnTimer = 1.6;
      }
    } else if (state.spawnTimer <= 0 && state.marbles.length < 5) {
      spawnMarble();
      state.spawnTimer = Math.max(1.45, 3.05 - state.shift * 0.25 - state.tension * 0.008);
    }

    // Update rolling marbles
    for (let i = state.marbles.length - 1; i >= 0; i--) {
      const m = state.marbles[i];
      const bench = state.benches[m.benchIndex];
      m.x += m.speed * dt;
      m.rot += (m.speed * dt) / m.radius;

      // Evaluate crossing using sprite bounds (marble edge vs bridge edge) with double-credit guard
      const bridgeHalfW = bench.parts.bridge.shape.w / 2;
      if (!m.resolved && (m.x + m.radius) >= (BRIDGE_X - bridgeHalfW)) {
        m.resolved = true;
        if (isBenchAligned(bench)) {
          m.passed = true;
          bench.statusFlash = 1.0;
          emitSparks(BRIDGE_X, bench.y + BENCH_HEIGHT * 0.5, '#f0cf8f', 14);
          AudioEngine.playPassChime(m.benchIndex);

          if (state.isPractice) {
            state.hintDismissed = true;
            state.practiceCleared += 1;
            if (state.practiceCleared >= state.practiceQuota) {
              triggerEnd(
                true,
                `Guided starter stage complete: ${state.practiceCleared} / ${state.practiceQuota} calm marbles calibrated across the narrow bridge.`
              );
            } else {
              bench.target = bench.target > 0.5 ? 0.26 : 0.74;
            }
          } else {
            state.calibrated += 1;
            state.pressure = Math.max(0, state.pressure - 9.5);
            state.tension = Math.max(0, state.tension - 8.5);
            // Shift next target fret slightly
            bench.target = Math.max(0.14, Math.min(0.86, bench.target + (Math.random() < 0.5 ? -0.22 : 0.22)));
          }
        } else {
          m.passed = false;
          bench.statusFlash = -1.0;
          emitSparks(BRIDGE_X, bench.y + BENCH_HEIGHT * 0.5, '#d94534', 18);
          AudioEngine.playDissonantScrape();

          if (!state.isPractice) {
            state.missed += 1;
            state.pressure = Math.min(100, state.pressure + 14);
            state.tension = Math.min(100, state.tension + 13);
            state.shake = 10;
            state.flashRed = 0.45;
            bench.stringVib = 2.4;
          }
        }
      }

      if (m.resolved && !m.passed) {
        m.yOffset += 110 * dt;
        m.alpha = Math.max(0, m.alpha - dt * 1.6);
      }

      if (m.x > FUNNEL_X || m.alpha <= 0) {
        state.marbles.splice(i, 1);
      }
    }

    AudioEngine.updateDrone(state.tension, state.pressure, true);
    syncPartStates();

    // Win / Loss checks (hazards inactive during practice)
    if (!state.isPractice) {
      if (state.pressure >= 100) {
        triggerEnd(false, 'The central pressure gauge blew past its critical redline.');
      } else if (state.tension >= 100) {
        triggerEnd(false, 'Dissonant string tension snapped across the funnel and blocked the route.');
      } else if (state.calibrated >= state.quota) {
        triggerEnd(true, `All ${state.quota} marbles calibrated across the benches before rupture.`);
      }
    }
  }

  // Rendering helpers
  function drawBackground() {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#140e0b');
    grad.addColorStop(0.5, '#0f0a08');
    grad.addColorStop(1, '#080504');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle wooden wall planks
    ctx.strokeStyle = 'rgba(255, 210, 150, 0.03)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }

    // Overhead swinging workshop lamp cone
    const lampX = W * 0.46 + state.lampSway;
    const flicker = state.pressure > REDLINE ? 0.85 + Math.random() * 0.18 : 1;
    const cone = ctx.createRadialGradient(lampX, 60, 20, lampX, 340, 640);
    cone.addColorStop(0, `rgba(228, 170, 92, ${0.16 * flicker})`);
    cone.addColorStop(0.5, `rgba(180, 110, 48, ${0.06 * flicker})`);
    cone.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = cone;
    ctx.fillRect(0, 0, W, H);
  }

  function drawPressureGauge() {
    const cx = W * 0.5;
    const cy = 84;
    const r = 54;

    // Outer brass bezel
    ctx.save();
    const bezel = ctx.createRadialGradient(cx - 12, cy - 16, 8, cx, cy, r + 10);
    bezel.addColorStop(0, '#e3be78');
    bezel.addColorStop(0.55, '#8c6633');
    bezel.addColorStop(1, '#3b2914');
    ctx.fillStyle = bezel;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 8, 0, Math.PI * 2);
    ctx.fill();

    // Gauge face
    ctx.fillStyle = '#18120e';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Redline arc (80%..100%)
    const startA = Math.PI * 0.78;
    const endA = Math.PI * 2.22;
    const span = endA - startA;
    const redStart = startA + span * (REDLINE / 100);

    ctx.strokeStyle = 'rgba(204, 58, 43, 0.85)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 11, redStart, endA);
    ctx.stroke();

    // Safe brass arc
    ctx.strokeStyle = 'rgba(216, 178, 110, 0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 11, startA, redStart);
    ctx.stroke();

    // Tick marks
    for (let i = 0; i <= 10; i++) {
      const a = startA + span * (i / 10);
      const inner = i % 2 === 0 ? r - 18 : r - 14;
      ctx.strokeStyle = i >= 8 ? '#e35542' : '#d6c19e';
      ctx.lineWidth = i % 2 === 0 ? 1.8 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx.lineTo(cx + Math.cos(a) * (r - 5), cy + Math.sin(a) * (r - 5));
      ctx.stroke();
    }

    // Needle
    const jitter = state.pressure > REDLINE ? (Math.random() - 0.5) * 0.08 : 0;
    const needleA = startA + span * (state.pressure / 100) + jitter;
    ctx.strokeStyle = state.pressure > REDLINE ? '#ff5540' : '#f0d8a8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(needleA) * 10, cy - Math.sin(needleA) * 10);
    ctx.lineTo(cx + Math.cos(needleA) * (r - 10), cy + Math.sin(needleA) * (r - 10));
    ctx.stroke();

    // Center rivet
    ctx.fillStyle = '#c99f5c';
    ctx.beginPath();
    ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Digital readout
    ctx.fillStyle = state.isPractice ? '#9c8a72' : (state.pressure > REDLINE ? '#ff6b57' : '#e6dac3');
    ctx.font = 'bold 11px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(state.isPractice ? 'HAZARD INACTIVE' : `PRESSURE ${Math.round(state.pressure)}%`, cx, cy + 30);

    ctx.fillStyle = '#b49262';
    ctx.font = '9px "Courier New", monospace';
    ctx.fillText(
      state.isPractice
        ? 'PRACTICE MODE'
        : `SURGE: ${state.surgePhase.toUpperCase()} (${state.surgeTimer.toFixed(1)}s)`,
      cx,
      cy + r + 18
    );
    ctx.restore();
  }

  function drawHudPanels() {
    ctx.save();
    // Left panel: Quota & Shift
    ctx.fillStyle = 'rgba(20, 14, 10, 0.8)';
    ctx.strokeStyle = 'rgba(196, 154, 90, 0.32)';
    ctx.lineWidth = 1;
    ctx.fillRect(46, 36, 310, 86);
    ctx.strokeRect(46, 36, 310, 86);

    ctx.fillStyle = '#b78e52';
    ctx.font = '11px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(
      state.isPractice ? 'GUIDED STARTER · LUTHIER MICROMETER' : `SHIFT 0${state.shift} · MARBLES CALIBRATED`,
      62,
      58
    );

    ctx.fillStyle = '#f0dec0';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.fillText(
      state.isPractice ? `${state.practiceCleared} / ${state.practiceQuota}` : `${state.calibrated} / ${state.quota}`,
      62,
      92
    );

    const displayTime = (state.elapsedFrozen !== null ? state.elapsedFrozen : state.elapsed).toFixed(1);
    ctx.fillStyle = '#9c876a';
    ctx.font = '10px "Courier New", monospace';
    ctx.fillText(
      state.isPractice
        ? `TIME ${displayTime}s · CALM PRACTICE · HAZARDS OFF`
        : `TIME ${displayTime}s · MISSED: ${state.missed} · SPACE: DAMPEN`,
      62,
      111
    );

    // Right panel: Dissonant String Tension
    ctx.fillStyle = 'rgba(20, 14, 10, 0.8)';
    ctx.strokeStyle = state.tension > 70 ? 'rgba(217, 69, 52, 0.65)' : 'rgba(196, 154, 90, 0.32)';
    ctx.fillRect(604, 36, 310, 86);
    ctx.strokeRect(604, 36, 310, 86);

    ctx.fillStyle = state.tension > 70 ? '#e36350' : '#b78e52';
    ctx.font = '11px "Courier New", monospace';
    ctx.fillText('DISSONANT STRING TENSION', 620, 58);

    // Bar
    ctx.fillStyle = '#241812';
    ctx.fillRect(620, 72, 278, 18);
    const fillW = (state.tension / 100) * 278;
    const barGrad = ctx.createLinearGradient(620, 0, 898, 0);
    barGrad.addColorStop(0, '#c49a5a');
    barGrad.addColorStop(0.65, '#d96e34');
    barGrad.addColorStop(1, '#cf3223');
    ctx.fillStyle = barGrad;
    ctx.fillRect(620, 72, fillW, 18);
    ctx.strokeStyle = 'rgba(230, 218, 195, 0.25)';
    ctx.strokeRect(620, 72, 278, 18);

    ctx.fillStyle = '#cbb593';
    ctx.font = '10px "Courier New", monospace';
    ctx.fillText(`${Math.round(state.tension)}% — ROUTE ${state.tension > 75 ? 'NEARLY BLOCKED' : 'OPEN'}`, 620, 109);
    ctx.restore();
  }

  function drawResonatorFunnel() {
    const fx = FUNNEL_X;
    ctx.save();
    // Vertical brass collector chute
    ctx.fillStyle = '#18110c';
    ctx.strokeStyle = '#73532d';
    ctx.lineWidth = 2;
    ctx.fillRect(fx - 20, 180, 118, 324);
    ctx.strokeRect(fx - 20, 180, 118, 324);

    ctx.fillStyle = '#b78e52';
    ctx.font = '10px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('RESONATOR', fx + 39, 200);
    ctx.fillText('ROUTE', fx + 39, 212);

    // Dissonant tension strings crossing and blocking the route as tension climbs
    const blockCount = Math.floor((state.tension / 100) * 12);
    for (let i = 0; i < 12; i++) {
      const sy = 232 + i * 22;
      const active = i < blockCount;
      const vib = active ? Math.sin(state.time * (28 + i * 3)) * 2.2 : 0;
      ctx.strokeStyle = active ? 'rgba(220, 62, 46, 0.92)' : 'rgba(180, 140, 86, 0.14)';
      ctx.lineWidth = active ? 2.2 : 1;
      ctx.beginPath();
      ctx.moveTo(fx - 18, sy);
      ctx.quadraticCurveTo(fx + 39, sy + vib, fx + 96, sy);
      ctx.stroke();
    }

    // Dark hollow warning glow when near blocked
    if (state.tension > 65) {
      const glow = (state.tension - 65) / 35;
      ctx.fillStyle = `rgba(204, 48, 34, ${glow * 0.16})`;
      ctx.fillRect(fx - 20, 180, 118, 324);
    }
    ctx.restore();
  }

  function drawBench(bench) {
    const y = bench.y;
    const midY = y + BENCH_HEIGHT * 0.5;
    const isSelected = bench.index === state.selectedBench;
    const aligned = isBenchAligned(bench);

    ctx.save();

    // Walnut bench body
    const wood = ctx.createLinearGradient(0, y, 0, y + BENCH_HEIGHT);
    wood.addColorStop(0, isSelected ? '#2e2017' : '#241912');
    wood.addColorStop(1, '#150e0a');
    ctx.fillStyle = wood;
    ctx.fillRect(BENCH_LEFT, y, BENCH_WIDTH, BENCH_HEIGHT);

    // Selection or status flash border
    let borderCol = isSelected ? '#e0b46b' : '#574027';
    if (bench.statusFlash > 0) borderCol = `rgba(240, 210, 130, ${0.5 + bench.statusFlash * 0.5})`;
    if (bench.statusFlash < 0) borderCol = `rgba(224, 70, 52, ${0.5 + Math.abs(bench.statusFlash) * 0.5})`;
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = isSelected ? 2 : 1;
    ctx.strokeRect(BENCH_LEFT, y, BENCH_WIDTH, BENCH_HEIGHT);

    // Carved subtle f-hole emblem
    ctx.strokeStyle = 'rgba(18, 10, 6, 0.7)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(BENCH_LEFT + 95, y + 26);
    ctx.bezierCurveTo(BENCH_LEFT + 118, y + 40, BENCH_LEFT + 72, y + 76, BENCH_LEFT + 98, y + 92);
    ctx.stroke();

    // Bench label
    ctx.fillStyle = isSelected ? '#f0cf8f' : '#9c8363';
    ctx.font = '11px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(bench.label, BENCH_LEFT + 14, y + 18);

    // Dampen indicator
    ctx.textAlign = 'right';
    ctx.fillStyle = bench.dampenCooldown > 0 ? '#6e5c47' : '#b78e52';
    ctx.fillText(bench.dampenCooldown > 0 ? 'DAMPENING...' : `[${bench.index + 1}] READY`, BENCH_RIGHT - 14, y + 18);

    // Marble rolling track rail
    ctx.strokeStyle = '#6f5a40';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(BENCH_LEFT, midY);
    ctx.lineTo(FUNNEL_X - 26, midY);
    ctx.stroke();

    // Vibrating acoustic strings across the soundboard
    for (let s = -1; s <= 1; s += 2) {
      const sy = midY + s * 28;
      const amp = bench.stringVib * (s === -1 ? 3.5 : 2.8);
      const offset = Math.sin(state.time * (22 + bench.index * 5) + s) * amp;
      ctx.strokeStyle = state.tension > 70 ? 'rgba(220, 88, 62, 0.65)' : 'rgba(218, 188, 130, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(BENCH_LEFT + 12, sy);
      ctx.quadraticCurveTo(BENCH_LEFT + BENCH_WIDTH * 0.5, sy + offset, BENCH_RIGHT - 12, sy);
      ctx.stroke();
    }

    // --- Soundboard-Fret Micrometer Bridge ---
    const slotTop = y + 26;
    const slotH = BENCH_HEIGHT - 44;
    const targetY = slotTop + bench.target * slotH;
    const bridgeY = slotTop + bench.dial * slotH;
    const tolH = bench.tolerance * slotH;

    // Vertical vernier guide slot
    ctx.fillStyle = '#0e0a07';
    ctx.fillRect(BRIDGE_X - 20, slotTop, 40, slotH);
    ctx.strokeStyle = '#5c4428';
    ctx.strokeRect(BRIDGE_X - 20, slotTop, 40, slotH);

    // Target fret notch glow
    ctx.fillStyle = aligned ? 'rgba(240, 207, 143, 0.28)' : 'rgba(220, 74, 54, 0.24)';
    ctx.fillRect(BRIDGE_X - 18, targetY - tolH, 36, tolH * 2);
    ctx.strokeStyle = aligned ? '#f0cf8f' : '#e05844';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(BRIDGE_X - 22, targetY);
    ctx.lineTo(BRIDGE_X + 22, targetY);
    ctx.stroke();

    // Narrow movable brass bridge piece — distinct idle, selected, completed visuals
    const bridgeState = bench.parts.bridge.state;
    ctx.fillStyle = bridgeState === 'completed'
      ? '#6fb87e'
      : (bridgeState === 'selected' ? '#f0cf8f' : '#8c6d42');
    ctx.fillRect(BRIDGE_X - 26, bridgeY - 5, 52, 10);
    ctx.strokeStyle = bridgeState === 'selected' ? '#fff0c4' : '#24170c';
    ctx.lineWidth = bridgeState === 'selected' ? 1.6 : 1;
    ctx.strokeRect(BRIDGE_X - 26, bridgeY - 5, 52, 10);

    // Connecting rod to screw-thimble
    ctx.strokeStyle = '#8b6a3b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(BRIDGE_X + 26, midY);
    ctx.lineTo(THIMBLE_X - 38, midY);
    ctx.stroke();

    // --- Knurled Screw-Thimble — distinct idle, selected, completed visuals ---
    const thState = bench.parts.thimble.state;
    const thX = THIMBLE_X;
    const thW = 86;
    const thH = 44;
    const thGrad = ctx.createLinearGradient(0, midY - thH / 2, 0, midY + thH / 2);
    if (thState === 'completed') {
      thGrad.addColorStop(0, '#5a9e6a');
      thGrad.addColorStop(0.45, '#9ee0ab');
      thGrad.addColorStop(1, '#2b5734');
    } else if (thState === 'selected') {
      thGrad.addColorStop(0, '#d8aa5b');
      thGrad.addColorStop(0.45, '#fff0c4');
      thGrad.addColorStop(1, '#755323');
    } else {
      thGrad.addColorStop(0, '#9c7d4d');
      thGrad.addColorStop(0.45, '#cbb07f');
      thGrad.addColorStop(1, '#4a361d');
    }
    ctx.fillStyle = thGrad;
    ctx.fillRect(thX - thW / 2, midY - thH / 2, thW, thH);
    ctx.strokeStyle = thState === 'selected' ? '#fff0c4' : '#2d1e0e';
    ctx.lineWidth = thState === 'selected' ? 1.8 : 1;
    ctx.strokeRect(thX - thW / 2, midY - thH / 2, thW, thH);

    // Rotating knurl ridges
    const ridgeOffset = (bench.thimbleAngle * 5) % 10;
    ctx.strokeStyle = 'rgba(40, 26, 12, 0.55)';
    ctx.lineWidth = 1.5;
    for (let rx = -thW / 2 + 6 + ridgeOffset; rx < thW / 2 - 4; rx += 10) {
      ctx.beginPath();
      ctx.moveTo(thX + rx, midY - thH / 2 + 2);
      ctx.lineTo(thX + rx, midY + thH / 2 - 2);
      ctx.stroke();
    }

    // Small vernier label + live rail clearance vs marble diameter comparison
    const clearance = bench.railClearance !== undefined ? bench.railClearance : getRailClearance(bench);
    const clearOk = clearance >= MARBLE_DIAMETER;
    ctx.fillStyle = clearOk ? '#9ee0ab' : '#f0cf8f';
    ctx.font = '10px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      `GAP ${clearance.toFixed(1)} / Ø${MARBLE_DIAMETER} ${clearOk ? 'OK' : 'TOO NARROW'}`,
      thX,
      midY + thH / 2 + 14
    );

    // Dim inactive benches slightly during guided starter stage for strong contrast
    if (state.isPractice && bench.index > 0) {
      ctx.fillStyle = 'rgba(8, 6, 5, 0.62)';
      ctx.fillRect(BENCH_LEFT, y, BENCH_WIDTH, BENCH_HEIGHT);
      ctx.fillStyle = 'rgba(196, 174, 140, 0.5)';
      ctx.font = '10px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('INACTIVE DURING PRACTICE', BENCH_LEFT + BENCH_WIDTH * 0.5, midY + 4);
    }

    // Short first-interaction hint on Bench I (removed immediately after first success)
    if (state.isPractice && !state.hintDismissed && bench.index === 0) {
      const pulse = Math.sin(state.time * 5) * 3;
      const hx = thX;
      const hy = y - 16 + pulse;
      ctx.fillStyle = '#e8c474';
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('DIAL THIMBLE TO MATCH NOTCH ↓', hx, hy);
    }

    ctx.restore();
  }

  function drawMarbles() {
    for (const m of state.marbles) {
      const bench = state.benches[m.benchIndex];
      const cx = m.x;
      const cy = bench.y + BENCH_HEIGHT * 0.5 + m.yOffset;
      ctx.save();
      ctx.globalAlpha = m.alpha;

      const grad = ctx.createRadialGradient(cx - 3, cy - 3, 1, cx, cy, m.radius);
      grad.addColorStop(0, '#f5ead6');
      grad.addColorStop(0.5, m.resolved && !m.passed ? '#c44233' : '#9c8e7c');
      grad.addColorStop(1, '#2a221c');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, m.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, m.radius, m.rot, m.rot + 1.2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawEffects() {
    // Sparks
    for (const s of state.sparks) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Dust motes
    for (const d of state.dust) {
      ctx.fillStyle = `rgba(235, 210, 170, ${d.alpha})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Redline pulse vignette
    if (state.flashRed > 0 || state.pressure > REDLINE) {
      const a = Math.max(
        state.flashRed * 0.4,
        state.pressure > REDLINE ? 0.14 + Math.sin(state.time * 9) * 0.08 : 0
      );
      const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, W * 0.65);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, `rgba(180, 28, 18, ${a})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
    }

    // Subtle dark edge vignette
    const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.36, W / 2, H / 2, W * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.58)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  }

  function render() {
    ctx.save();
    if (state.shake > 0.2) {
      ctx.translate(
        (Math.random() - 0.5) * state.shake,
        (Math.random() - 0.5) * state.shake
      );
    }

    drawBackground();
    drawPressureGauge();
    drawHudPanels();
    drawResonatorFunnel();
    for (const bench of state.benches) {
      drawBench(bench);
    }
    drawMarbles();
    drawEffects();

    // Subtle footer inside canvas
    ctx.fillStyle = 'rgba(200, 178, 145, 0.42)';
    ctx.font = '10px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('960 × 540 LOGICAL WORKBENCH · ALIGN NARROW BRIDGES BEFORE REDLINE', W * 0.5, H - 12);

    ctx.restore();
  }

  // Map pointer coordinates through canvas bounding rectangle
  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = W / rect.width;
    const scaleY = H / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  // Expose coordinate mapper helper for corner/size verification
  window.FRETWARD_MAP_POINTER = (clientX, clientY, rect) => ({
    x: (clientX - rect.left) * (W / rect.width),
    y: (clientY - rect.top) * (H / rect.height),
  });

  function hitTestBench(x, y) {
    if (x < BENCH_LEFT || x > BENCH_RIGHT) return -1;
    for (const bench of state.benches) {
      if (y >= bench.y && y <= bench.y + BENCH_HEIGHT) {
        return bench.index;
      }
    }
    return -1;
  }

  // Input listeners — pointer and keyboard map to the exact same turnThimbleTick action
  canvas.addEventListener('pointerdown', (e) => {
    if (state.mode !== 'playing') return;
    const pos = getCanvasPos(e);
    const idx = hitTestBench(pos.x, pos.y);
    if (idx >= 0) {
      state.selectedBench = idx;
      const th = state.benches[idx].parts.thimble;
      const halfW = th.shape.w / 2;
      const halfH = th.shape.h / 2;
      if (
        pos.x >= th.position.x - halfW &&
        pos.x <= th.position.x + halfW &&
        pos.y >= th.position.y - halfH &&
        pos.y <= th.position.y + halfH
      ) {
        // Discrete one-tick pointer press on left (−) or right (+) half of the thimble
        turnThimbleTick(idx, pos.x < th.position.x ? -1 : 1);
      } else {
        state.dragBench = idx;
        state.dragLastX = pos.x;
        canvas.setPointerCapture(e.pointerId);
      }
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (state.mode !== 'playing' || state.dragBench < 0) return;
    const pos = getCanvasPos(e);
    const dx = pos.x - state.dragLastX;
    state.dragLastX = pos.x;
    adjustBenchDial(state.benches[state.dragBench], dx * 0.0042);
  });

  canvas.addEventListener('pointerup', (e) => {
    if (state.dragBench >= 0) {
      try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
      state.dragBench = -1;
    }
  });

  canvas.addEventListener('wheel', (e) => {
    if (state.mode !== 'playing') return;
    const pos = getCanvasPos(e);
    const idx = hitTestBench(pos.x, pos.y);
    const targetIdx = idx >= 0 ? idx : state.selectedBench;
    turnThimbleTick(targetIdx, e.deltaY > 0 ? 1 : -1);
    e.preventDefault();
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    state.keys[e.code] = true;
    if (!e.repeat && e.code === 'KeyR' && state.mode !== 'title') {
      AudioEngine.init();
      resetGame(false, true);
      return;
    }
    if (state.mode !== 'playing') return;

    if (e.code === 'Digit1') state.selectedBench = 0;
    else if (e.code === 'Digit2') state.selectedBench = 1;
    else if (e.code === 'Digit3') state.selectedBench = 2;
    else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
      state.selectedBench = (state.selectedBench + BENCH_COUNT - 1) % BENCH_COUNT;
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      state.selectedBench = (state.selectedBench + 1) % BENCH_COUNT;
    } else if (!e.repeat && (e.code === 'ArrowLeft' || e.code === 'KeyA')) {
      turnThimbleTick(state.selectedBench, -1);
    } else if (!e.repeat && (e.code === 'ArrowRight' || e.code === 'KeyD')) {
      turnThimbleTick(state.selectedBench, 1);
    } else if (e.code === 'Space') {
      e.preventDefault();
      dampenSelectedBench();
    }
  });

  window.addEventListener('keyup', (e) => {
    state.keys[e.code] = false;
  });

  window.addEventListener('blur', clearHeldInput);

  startBtn.addEventListener('click', () => {
    AudioEngine.init();
    resetGame(false);
  });

  restartBtn.addEventListener('click', () => {
    AudioEngine.init();
    resetGame(false, state.isPractice);
  });

  nextBtn.addEventListener('click', () => {
    AudioEngine.init();
    resetGame(true, false);
  });

  retryBtn.addEventListener('click', () => {
    AudioEngine.init();
    resetGame(false);
  });

  muteBtn.addEventListener('click', () => {
    AudioEngine.init();
    AudioEngine.setMuted(!AudioEngine.muted);
  });

  // Boot initial scene
  createDust();
  createBenches();

  // Single requestAnimationFrame loop
  let lastTs = 0;
  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    update(dt);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
