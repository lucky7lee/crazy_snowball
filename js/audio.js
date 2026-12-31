/**
 * Crazy Snowball — Thrilling Procedural Web Audio Engine & Dynamic Winter Battle BGM
 * Features:
 * - Dynamic 4-stage intensity BGM (Normal Winter Arcade -> Clutch 1vN -> Final 30s Showdown -> Final 10s Finale)
 * - Auto-pauses cleanly on mute toggle or app/tab backgrounding (visibilitychange)
 * - Crisp foley & arcade SFX: snow crunch packing, rapid-fire ice pew, near-miss Doppler zip,
 *   escalating KO combo chimes, Last-Hero-Standing clutch swell, shield crystal deflect,
 *   Free Bonus roulette chime, glacial obstacle shatter horn, and celebratory fanfares!
 */
window.SnowAudio = (() => {
  const SOUND_KEY = 'crazy_snowball_sound_v1';
  let ctx = null;
  let enabled = true;
  try {
    const saved = localStorage.getItem(SOUND_KEY);
    if (saved === '0' || saved === 'false') enabled = false;
  } catch { /* ignore */ }
  let appPaused = false;
  let lastAiThrowMs = 0;
  let lastObsHitMs = 0;
  let lastNearMissMs = 0;

  // Dynamic BGM state
  let bgmActive = false;
  let bgmIntensity = 0; // 0: Normal, 1: Clutch 1vN, 2: Final 30s Showdown, 3: Final 10s Sprint
  let bgmTimer = null;
  let bgmStep = 0;

  // Cheerful bright winter melody (C major / pentatonic sparkle) for Intensity 0-1
  const MELODY_NORMAL = [
    523.25, 0, 659.25, 783.99, 1046.5, 0, 783.99, 659.25,
    587.33, 0, 698.46, 880.0,  783.99, 0, 659.25, 0,
    523.25, 0, 659.25, 783.99, 1174.66, 0, 1046.5, 880.0,
    783.99, 659.25, 587.33, 659.25, 523.25, 0, 0, 0
  ];
  const BASS_NORMAL = [
    130.81, 0, 196.0, 0, 130.81, 0, 196.0, 0,
    146.83, 0, 220.0, 0, 196.0,  0, 146.83, 0,
    130.81, 0, 196.0, 0, 174.61, 0, 220.0, 0,
    196.0,  0, 146.83, 0, 130.81, 0, 196.0, 0
  ];

  // High-energy heroic minor showdown riff (A minor / dramatic arcade thrill) for Intensity 2-3
  const MELODY_SHOWDOWN = [
    440.0, 0, 523.25, 659.25, 880.0, 0, 783.99, 659.25,
    587.33, 659.25, 783.99, 0, 659.25, 0, 523.25, 0,
    440.0, 523.25, 659.25, 880.0, 987.77, 0, 880.0, 783.99,
    659.25, 587.33, 523.25, 493.88, 440.0, 0, 659.25, 0
  ];
  const BASS_SHOWDOWN = [
    110.0, 110.0, 164.81, 110.0, 130.81, 130.81, 196.0, 130.81,
    146.83, 146.83, 220.0, 146.83, 164.81, 164.81, 196.0, 164.81,
    110.0, 110.0, 164.81, 110.0, 174.61, 174.61, 220.0, 174.61,
    164.81, 146.83, 130.81, 123.47, 110.0, 110.0, 164.81, 196.0
  ];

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
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.011);
    gain.gain.exponentialRampToValueAtTime(0.0007, now + duration);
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
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.009);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
    src.stop(now + duration + 0.025);
  }

  // ==================== DYNAMIC WINTER BATTLE BGM SCHEDULER ====================
  function getStepIntervalMs() {
    if (bgmIntensity >= 3) return 152; // ~197 BPM final 10s adrenaline sprint!
    if (bgmIntensity === 2) return 178; // ~168 BPM final 30s showdown!
    if (bgmIntensity === 1) return 208; // ~144 BPM clutch 1vN tension!
    return 236;                        // ~127 BPM lively winter snowball groove
  }

  function playBgmStep() {
    if (!bgmActive || !enabled || appPaused) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    const c = ensureCtx();
    if (!c || c.state !== 'running') return;

    const idx = bgmStep % 32;
    const isShowdown = bgmIntensity >= 2;
    const mel = isShowdown ? MELODY_SHOWDOWN[idx] : MELODY_NORMAL[idx];
    const bass = isShowdown ? BASS_SHOWDOWN[idx] : BASS_NORMAL[idx];

    // Soft crystalline winter melody (kept subtle so SFX always stay crisp!)
    if (mel > 0) {
      playTone(
        mel,
        isShowdown ? 0.13 : 0.17,
        isShowdown ? 'triangle' : 'sine',
        isShowdown ? 0.036 : 0.028,
        null,
        0
      );
      if (isShowdown && idx % 4 === 0) {
        playTone(mel * 1.5, 0.09, 'sine', 0.014, null, 0.01);
      }
    }

    // Warm bouncy bassline
    if (bass > 0) {
      playTone(
        bass,
        isShowdown ? 0.14 : 0.19,
        'triangle',
        isShowdown ? 0.044 : 0.032,
        bass * 0.96,
        0
      );
    }

    // Rhythmic winter sleigh-shaker & punchy kick/snare pulse at higher intensity!
    if (bgmIntensity >= 1 && idx % 2 === 1) {
      playNoise(0.038, 5200, bgmIntensity >= 2 ? 0.026 : 0.015, 0, 3800, 2.2);
    }
    if (bgmIntensity >= 2 && idx % 4 === 0) {
      // Soft punchy arcade kick
      playTone(118, 0.09, 'sine', bgmIntensity >= 3 ? 0.075 : 0.055, 42, 0);
    }
    if (bgmIntensity >= 2 && idx % 4 === 2) {
      // Crisp snow-snare pop
      playNoise(0.065, 2200, bgmIntensity >= 3 ? 0.042 : 0.03, 0, 1100, 1.3);
    }

    bgmStep = (bgmStep + 1) % 32;
  }

  function rescheduleBgmTimer() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
    if (!bgmActive || !enabled) return;
    bgmTimer = setInterval(playBgmStep, getStepIntervalMs());
  }

  function startBgm(initialIntensity = 0) {
    bgmActive = true;
    bgmIntensity = Math.max(0, Math.min(3, initialIntensity));
    bgmStep = 0;
    ensureCtx();
    rescheduleBgmTimer();
  }

  function setBgmIntensity(level) {
    const next = Math.max(0, Math.min(3, Number(level) || 0));
    if (next === bgmIntensity) return;
    bgmIntensity = next;
    if (bgmActive && enabled) {
      rescheduleBgmTimer();
    }
  }

  function stopBgm() {
    bgmActive = false;
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  function toggle() {
    enabled = !enabled;
    try { localStorage.setItem(SOUND_KEY, enabled ? '1' : '0'); } catch { /* ignore */ }
    if (!enabled) {
      if (bgmTimer) {
        clearInterval(bgmTimer);
        bgmTimer = null;
      }
    } else if (bgmActive && !appPaused) {
      ensureCtx();
      rescheduleBgmTimer();
    }
    return enabled;
  }

  function setAppPaused(paused) {
    appPaused = Boolean(paused);
    if (appPaused) {
      if (bgmTimer) {
        clearInterval(bgmTimer);
        bgmTimer = null;
      }
      if (ctx && ctx.state === 'running') {
        ctx.suspend().catch(() => {});
      }
    } else if (enabled) {
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      if (bgmActive && !bgmTimer) {
        rescheduleBgmTimer();
      }
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      setAppPaused(document.hidden);
    });
  }

  return {
    init,
    isEnabled,
    toggle,
    setAppPaused,
    startBgm,
    setBgmIntensity,
    stopBgm,

    click() {
      playTone(680, 0.055, 'triangle', 0.085, 980);
    },

    matchReady() {
      playTone(440, 0.12, 'triangle', 0.11);
      playTone(554.37, 0.13, 'triangle', 0.11, null, 0.12);
      playTone(659.25, 0.15, 'sine', 0.08, null, 0.24);
    },

    matchStart() {
      // Crisp winter referee whistle + sparkling start bell
      playTone(940, 0.16, 'sine', 0.14, 1480);
      playTone(1480, 0.24, 'triangle', 0.13, 1340, 0.055);
      playNoise(0.15, 2800, 0.06, 0, 3600, 2.8);
    },

    packTick(progress = 0.5) {
      // Tactile crunchy snow-molding foley rising in pitch as snowball packs tight!
      const p = Math.max(0, Math.min(1, progress));
      playNoise(0.065, 1450 + p * 1100, 0.085, 0, 920 + p * 520, 1.5);
      playNoise(0.045, 3200 + p * 1200, 0.032, 0.01, 2100, 2.2);
      playTone(210 + p * 165, 0.048, 'triangle', 0.042, 145 + p * 95);
    },

    snowReady() {
      // Bright crystalline ice-bell ready chime!
      playTone(783.99, 0.08, 'sine', 0.11, 1046.5);
      playTone(1174.66, 0.15, 'triangle', 0.12, 1567.98, 0.06);
      playTone(1567.98, 0.16, 'sine', 0.075, 2093, 0.11);
    },

    throwSnow(isPlayer = true, isRapid = false) {
      const now = Date.now();
      if (!isPlayer) {
        if (now - lastAiThrowMs < 75) return;
        lastAiThrowMs = now;
        playNoise(0.085, 1550, 0.055, 0, 620, 1.15);
        playTone(460, 0.085, 'sine', 0.048, 210);
        return;
      }
      // Snappy hero pitch whip-whoosh!
      playNoise(0.13, 2350, 0.125, 0, 560, 1.35);
      playTone(isRapid ? 840 : 650, 0.12, isRapid ? 'triangle' : 'sine', 0.11, isRapid ? 340 : 210);
      if (isRapid) {
        // Electric ice turbo shimmer for Rapid-Fire!
        playTone(1320, 0.075, 'sine', 0.07, 1760, 0.01);
      }
    },

    nearMiss() {
      // High-adrenaline Doppler zip when an enemy snowball barely misses you!
      const now = Date.now();
      if (now - lastNearMissMs < 340) return;
      lastNearMissMs = now;
      playNoise(0.13, 3600, 0.10, 0, 920, 2.4);
      playTone(1080, 0.11, 'sine', 0.062, 390);
    },

    hitObstacle() {
      const now = Date.now();
      if (now - lastObsHitMs < 65) return;
      lastObsHitMs = now;
      // Solid snow wall thud + crisp ice scatter
      playNoise(0.14, 960, 0.135, 0, 360, 0.95);
      playNoise(0.08, 2800, 0.045, 0.02, 1400, 1.8);
      playTone(180, 0.11, 'triangle', 0.13, 68);
    },

    hitChar(isEnemyKo = true, isPlayerHit = false, koStreak = 1) {
      // Chunky snowball SPLAT!
      playNoise(0.20, 1420, 0.17, 0, 380, 1.0);
      if (isPlayerHit) {
        // Heavy dramatic hero KO impact + descending alarm
        playTone(250, 0.28, 'sawtooth', 0.135, 72);
        playTone(466.16, 0.24, 'triangle', 0.11, 175, 0.04);
        playTone(196, 0.28, 'sine', 0.11, 98, 0.11);
      } else if (isEnemyKo) {
        // Escalating combo pitch on consecutive enemy KOs!
        const streakBoost = Math.pow(1.08, Math.min(5, Math.max(0, koStreak - 1)));
        playTone(360 * streakBoost, 0.12, 'sawtooth', 0.095, 145);
        playTone(659.25 * streakBoost, 0.12, 'triangle', 0.13, 987.77 * streakBoost, 0.025);
        playTone(1046.5 * streakBoost, 0.20, 'sine', 0.115, 1318.5 * streakBoost, 0.085);
        if (koStreak >= 2) {
          playTone(1567.98 * streakBoost, 0.22, 'triangle', 0.085, null, 0.14);
        }
      } else {
        // Distinct ally-down warning double-chime
        playTone(349.23, 0.14, 'triangle', 0.11, 233.08);
        playTone(233.08, 0.18, 'sine', 0.095, 174.61, 0.09);
      }
    },

    lastHeroStanding() {
      // Dramatic heroic synth swell when it's 1 vs N clutch!
      playTone(220, 0.32, 'sawtooth', 0.075, 329.63);
      playTone(329.63, 0.34, 'triangle', 0.11, 440, 0.08);
      playTone(440, 0.40, 'triangle', 0.12, 659.25, 0.16);
    },

    obstaclesClear() {
      // Epic glacial shatter + dramatic Showdown brass stinger!
      playNoise(0.36, 2900, 0.18, 0, 620, 1.35);
      playTone(135, 0.34, 'sawtooth', 0.13, 52);
      playTone(440, 0.18, 'sawtooth', 0.095, 659.25, 0.05);
      playTone(659.25, 0.30, 'triangle', 0.14, 987.77, 0.16);
      playTone(880, 0.36, 'sine', 0.11, 1318.5, 0.24);
    },

    itemSpawn() {
      // Magical falling sleigh-bell gift sparkle!
      playTone(880, 0.1, 'sine', 0.105, 1174.66);
      playTone(1174.66, 0.12, 'triangle', 0.11, 1567.98, 0.075);
      playTone(1567.98, 0.20, 'sine', 0.10, 2093, 0.15);
    },

    itemPickup(isInvincible = true) {
      if (isInvincible) {
        // Golden Star Shield fanfare!
        [587.33, 739.99, 880, 1174.66, 1479.98].forEach((f, idx) => {
          playTone(f, 0.20, 'triangle', 0.13, null, idx * 0.055);
        });
      } else {
        // Rapid-Fire Turbo Ice Snowball charge!
        [523.25, 659.25, 987.77, 1318.5, 1567.98].forEach((f, idx) => {
          playTone(f, 0.14, 'sawtooth', 0.082, f * 1.12, idx * 0.048);
        });
      }
    },

    bonusRoll(isInvincible = true) {
      // Exciting quick roulette spin -> winning chime!
      playTone(587.33, 0.05, 'triangle', 0.08, null, 0.0);
      playTone(698.46, 0.05, 'triangle', 0.085, null, 0.055);
      playTone(880.0, 0.055, 'triangle', 0.09, null, 0.11);
      if (isInvincible) {
        playTone(1046.5, 0.22, 'triangle', 0.13, null, 0.17);
        playTone(1318.5, 0.26, 'sine', 0.11, null, 0.22);
      } else {
        playTone(987.77, 0.18, 'sawtooth', 0.085, 1174.66, 0.17);
        playTone(1567.98, 0.26, 'triangle', 0.12, null, 0.22);
      }
    },

    shieldBlock() {
      // Resonant crystalline BOING-SHING when snowball bounces off Invincible Shield!
      playTone(1046.5, 0.11, 'sine', 0.13, 1760);
      playTone(1760, 0.16, 'triangle', 0.10, 1318.5, 0.025);
      playNoise(0.06, 4200, 0.045, 0, 2600, 2.5);
    },

    countdownFinal(sec) {
      // Escalating adrenaline countdown ticks for the final 10 seconds!
      const isLast3 = sec <= 3;
      const pitch = isLast3 ? (1174.66 + (3 - sec) * 165) : 840;
      playTone(isLast3 ? 102 : 84, 0.11, 'sine', isLast3 ? 0.13 : 0.09, 46);
      playTone(pitch, isLast3 ? 0.12 : 0.07, 'triangle', isLast3 ? 0.125 : 0.085, pitch * 0.92, 0.015);
    },

    tensionBeat(urgent = false) {
      playTone(urgent ? 94 : 78, 0.12, 'sine', urgent ? 0.12 : 0.08, 48);
      if (urgent) {
        playTone(880, 0.06, 'triangle', 0.085, 680, 0.02);
      }
    },

    roomJoin() {
      playTone(523.25, 0.1, 'triangle', 0.12);
      playTone(659.25, 0.12, 'triangle', 0.12, null, 0.08);
      playTone(783.99, 0.20, 'triangle', 0.13, null, 0.16);
    },

    tick(urgent = false) {
      playTone(urgent ? 980 : 680, 0.065, 'sine', urgent ? 0.12 : 0.075);
    },

    win() {
      stopBgm();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        playTone(n, 0.26, 'triangle', 0.15, null, idx * 0.095);
      });
      // Sparkling top victory chord
      playTone(1318.5, 0.36, 'sine', 0.10, null, 0.30);
      playTone(1567.98, 0.38, 'sine', 0.09, null, 0.34);
    },

    grandChampion() {
      stopBgm();
      const seq = [
        [523.25, 0.00, 0.18], [659.25, 0.10, 0.18], [783.99, 0.20, 0.18],
        [1046.5, 0.32, 0.34], [783.99, 0.56, 0.16], [1046.5, 0.72, 0.22],
        [1318.5, 0.90, 0.62], [1046.5, 0.90, 0.62], [783.99, 0.90, 0.62],
        [1567.98, 1.05, 0.55]
      ];
      seq.forEach(([f, d, dur]) => playTone(f, dur, 'triangle', 0.14, null, d));
    },

    lose() {
      stopBgm();
      const notes = [440, 392, 349.23, 293.66];
      notes.forEach((n, idx) => {
        playTone(n, 0.24, 'sine', 0.13, n * 0.96, idx * 0.115);
      });
      playTone(220, 0.34, 'triangle', 0.09, 185, 0.36);
    },

    draw() {
      stopBgm();
      playTone(440, 0.16, 'triangle', 0.12);
      playTone(523.25, 0.16, 'triangle', 0.10, null, 0.12);
      playTone(440, 0.26, 'triangle', 0.12, null, 0.24);
    }
  };
})();
