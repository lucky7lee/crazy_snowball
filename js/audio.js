/**
 * Crazy Snowball — Immersive Procedural Web Audio Engine
 * Dynamic winter battle SFX with pitch-scaled snowball packing, near-miss zip,
 * distinct Enemy KO vs Ally hit audio, obstacle shatter showdown, and tension pulse!
 */
window.SnowAudio = (() => {
  let ctx = null;
  let enabled = true;
  let lastAiThrowMs = 0;
  let lastObsHitMs = 0;
  let lastNearMissMs = 0;

  function ensureCtx() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function init() {
    ensureCtx();
  }

  function isEnabled() {
    return enabled;
  }

  function toggle() {
    enabled = !enabled;
    return enabled;
  }

  function playTone(freq, duration, type = 'sine', gainVal = 0.14, endFreq = null, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(28, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.025);
  }

  function playNoise(duration, filterFreq = 1200, gainVal = 0.12, delay = 0, endFilterFreq = null, q = 1.2) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const sampleCount = Math.max(256, Math.floor(c.sampleRate * duration));
    const buf = c.createBuffer(1, sampleCount, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = c.createBufferSource();
    src.buffer = buf;

    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    if (endFilterFreq !== null) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(120, endFilterFreq), now + duration);
    }
    filter.Q.setValueAtTime(q, now);

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
    src.stop(now + duration + 0.025);
  }

  return {
    init,
    isEnabled,
    toggle,
    click() {
      playTone(640, 0.065, 'triangle', 0.095, 920);
    },
    matchReady() {
      playTone(440, 0.12, 'triangle', 0.11);
      playTone(554.37, 0.14, 'triangle', 0.11, null, 0.12);
    },
    matchStart() {
      // Energetic winter whistle + start bell
      playTone(880, 0.18, 'sine', 0.13, 1320);
      playTone(1320, 0.22, 'triangle', 0.12, 1180, 0.06);
      playNoise(0.14, 2400, 0.05, 0, 3200, 2.5);
    },
    packTick(progress = 0.5) {
      // Realistic snow crunch rising slightly in pitch as snowball firms up!
      const p = Math.max(0, Math.min(1, progress));
      playNoise(0.065, 1350 + p * 950, 0.075, 0, 900 + p * 500, 1.4);
      playTone(190 + p * 140, 0.045, 'triangle', 0.035, 130 + p * 80);
    },
    snowReady() {
      // Sparkling ice-bell ready chime
      playTone(740, 0.085, 'sine', 0.11, 988);
      playTone(1174.66, 0.15, 'triangle', 0.11, 1480, 0.065);
      playTone(1567.98, 0.14, 'sine', 0.06, null, 0.11);
    },
    throwSnow(isPlayer = true) {
      const now = Date.now();
      if (!isPlayer) {
        if (now - lastAiThrowMs < 75) return;
        lastAiThrowMs = now;
        playNoise(0.09, 1500, 0.055, 0, 620, 1.1);
        playTone(460, 0.09, 'sine', 0.048, 210);
        return;
      }
      // Crisp, punchy hero throw whoosh!
      playNoise(0.13, 2100, 0.11, 0, 580, 1.3);
      playTone(620, 0.13, 'sine', 0.1, 220);
    },
    nearMiss() {
      // Adrenaline whizz-by when an enemy snowball narrowly misses the player!
      const now = Date.now();
      if (now - lastNearMissMs < 360) return;
      lastNearMissMs = now;
      playNoise(0.12, 3200, 0.085, 0, 950, 2.2);
      playTone(980, 0.1, 'sine', 0.05, 420);
    },
    hitObstacle() {
      const now = Date.now();
      if (now - lastObsHitMs < 65) return;
      lastObsHitMs = now;
      // Snow puff + solid muffled cover thud
      playNoise(0.14, 920, 0.13, 0, 380, 0.9);
      playTone(175, 0.11, 'triangle', 0.12, 72);
    },
    hitChar(isEnemyKo = true, isPlayerHit = false) {
      // Tactile snowball SPLAT!
      playNoise(0.19, 1350, 0.16, 0, 420, 1.0);
      if (isPlayerHit) {
        // Dramatic impact when hero is knocked out
        playTone(260, 0.24, 'sawtooth', 0.12, 78);
        playTone(440, 0.22, 'triangle', 0.1, 180, 0.04);
      } else if (isEnemyKo) {
        // Satisfying punchy KO pop + bright ding!
        playTone(360, 0.12, 'sawtooth', 0.095, 140);
        playTone(660, 0.11, 'triangle', 0.12, 990, 0.03);
        playTone(1046.5, 0.18, 'sine', 0.1, 1318, 0.09);
      } else {
        // Ally AI hit warning thud
        playTone(310, 0.16, 'triangle', 0.1, 135);
      }
    },
    obstaclesClear() {
      // Dramatic crystal shatter + showdown siren!
      playNoise(0.32, 2600, 0.16, 0, 700, 1.4);
      playTone(140, 0.3, 'sawtooth', 0.12, 55);
      playTone(440, 0.16, 'triangle', 0.12, 660, 0.05);
      playTone(660, 0.26, 'triangle', 0.13, 990, 0.16);
    },
    itemSpawn() {
      // Magical falling gift twinkle!
      playTone(880, 0.1, 'sine', 0.1, 1174.66);
      playTone(1174.66, 0.12, 'triangle', 0.1, 1567.98, 0.08);
      playTone(1567.98, 0.18, 'sine', 0.09, 2093, 0.16);
    },
    itemPickup(isInvincible = true) {
      if (isInvincible) {
        // Golden Star Shield fanfare!
        [587.33, 739.99, 880, 1174.66].forEach((f, idx) => {
          playTone(f, 0.18, 'triangle', 0.13, null, idx * 0.065);
        });
      } else {
        // Rapid-Fire Turbo Snowball charge!
        [523.25, 659.25, 987.77, 1318.5].forEach((f, idx) => {
          playTone(f, 0.14, 'sawtooth', 0.085, f * 1.12, idx * 0.055);
        });
      }
    },
    shieldBlock() {
      // Crisp crystalline deflect when snowball hits invincible shield!
      playTone(1120, 0.1, 'sine', 0.12, 1680);
      playTone(1680, 0.14, 'triangle', 0.09, 1320, 0.03);
    },
    tensionBeat(urgent = false) {
      // Subtle rhythmic heartbeat / tension pulse for Final 30s or clutch 1-vs-N!
      playTone(urgent ? 92 : 76, 0.12, 'sine', urgent ? 0.12 : 0.08, 48);
      if (urgent) {
        playTone(880, 0.055, 'triangle', 0.085, 680, 0.02);
      }
    },
    roomJoin() {
      playTone(523.25, 0.1, 'triangle', 0.12);
      playTone(659.25, 0.12, 'triangle', 0.12, null, 0.08);
      playTone(783.99, 0.18, 'triangle', 0.13, null, 0.16);
    },
    tick(urgent = false) {
      playTone(urgent ? 980 : 680, 0.065, 'sine', urgent ? 0.12 : 0.075);
    },
    win() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        playTone(n, 0.24, 'triangle', 0.15, null, idx * 0.1);
      });
    },
    grandChampion() {
      const seq = [
        [523.25, 0.00, 0.18], [659.25, 0.10, 0.18], [783.99, 0.20, 0.18],
        [1046.5, 0.32, 0.34], [783.99, 0.56, 0.16], [1046.5, 0.72, 0.22],
        [1318.5, 0.90, 0.55], [1046.5, 0.90, 0.55], [783.99, 0.90, 0.55]
      ];
      seq.forEach(([f, d, dur]) => playTone(f, dur, 'triangle', 0.14, null, d));
    },
    lose() {
      const notes = [440, 392, 349.23, 293.66];
      notes.forEach((n, idx) => {
        playTone(n, 0.22, 'sine', 0.13, null, idx * 0.11);
      });
    },
    draw() {
      playTone(440, 0.16, 'triangle', 0.12);
      playTone(440, 0.22, 'triangle', 0.12, null, 0.18);
    }
  };
})();
