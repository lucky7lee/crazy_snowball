/**
 * Crazy Snowball — Procedural Web Audio Engine
 * Crisp winter sound effects without external audio file dependencies.
 */
window.SnowAudio = (() => {
  let ctx = null;
  let enabled = true;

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
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoise(duration, filterFreq = 1200, gainVal = 0.12, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const sampleCount = Math.floor(c.sampleRate * duration);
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
    filter.Q.setValueAtTime(1.1, now);

    const gain = c.createGain();
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  return {
    init,
    isEnabled,
    toggle,
    click() {
      playTone(620, 0.07, 'triangle', 0.1, 880);
    },
    packTick() {
      playNoise(0.055, 1800, 0.06);
    },
    snowReady() {
      playTone(680, 0.09, 'sine', 0.12, 920);
      playTone(1040, 0.13, 'triangle', 0.11, 1280, 0.07);
    },
    throwSnow() {
      playNoise(0.11, 1400, 0.09);
      playTone(520, 0.12, 'sine', 0.09, 240);
    },
    hitObstacle() {
      playNoise(0.13, 800, 0.13);
      playTone(190, 0.1, 'triangle', 0.12, 90);
    },
    obstaclesClear() {
      playNoise(0.28, 1100, 0.16);
      playTone(320, 0.18, 'triangle', 0.14, 620);
      playTone(540, 0.25, 'sine', 0.13, 880, 0.08);
    },
    hitChar() {
      playNoise(0.18, 1200, 0.16);
      playTone(420, 0.14, 'sawtooth', 0.11, 130);
      playTone(760, 0.16, 'sine', 0.1, 310, 0.05);
    },
    roomJoin() {
      playTone(523.25, 0.1, 'triangle', 0.12);
      playTone(659.25, 0.12, 'triangle', 0.12, null, 0.08);
      playTone(783.99, 0.18, 'triangle', 0.13, null, 0.16);
    },
    tick(urgent = false) {
      playTone(urgent ? 940 : 660, 0.06, 'sine', urgent ? 0.11 : 0.07);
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
