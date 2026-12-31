/**
 * Crazy Snowball — 3:3 Real-Time Snowball Arena Engine (Upgraded Edition)
 * Features:
 * - ~1.2x larger characters with smooth acceleration/inertia, organic lean & stride animations
 * - High-visibility protagonist (1.32x scale + golden spotlight + ★나 badge)
 * - Single Mode balanced for Heroic Immersion: Enemy 3 AIs are 1~2 stages stronger than Allied 2 AIs
 * - Multi Mode fair & equal: Host 1+2AI vs Guest 1+2AI (all 4 AIs equal difficulty)
 * - Final 30 Seconds Showdown (at 2:30 elapsed): all cover obstacles dramatically shatter & vanish!
 */
window.SnowEngine = (() => {
  const W = 540;
  const H = 820;
  const MID_Y = H / 2; // 410
  const MATCH_DURATION = 120; // 2 minutes per game
  const FINAL_SHOWDOWN_SEC = 30; // At 1:30 elapsed (30s left), all obstacles vanish!
  const CHAR_RADIUS = 22; // Matched to ~1.2x scaled characters
  const SNOWBALL_RADIUS = 9;
  const ITEM_RADIUS = 19;
  const ITEM_DROP_CHANCE = 0.30; // ~30% of matches spawn 1~2 random items
  const ITEM_DURATION = 10.0;    // 10 seconds for random in-game item drops
  const BONUS_BOOST_DURATION = 5.0; // 5 seconds for Free Bonus (Invincible OR Unlimited Throw)
  const PLAYER_SPEED = 240;
  const PLAYER_PACK_TIME = 0.50;
  const PLAYER_THROW_SPEED = 580;

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let lastTs = 0;

  // Engine mode & callbacks
  let running = false;
  let matchEnded = false;
  let endDelayTimer = 0;
  let pendingOutcome = null;
  let mode = 'SINGLE'; // 'SINGLE' | 'MULTI_HOST' | 'MULTI_GUEST'
  let stageNum = 1;
  let enemyAiConfig = null;
  let allyAiConfig = null;
  let timeLeft = MATCH_DURATION;
  let startCountdown = 0;

  // Final 30s obstacle vanish & item banner state
  let obstaclesCleared = false;
  let obstacleFadeAlpha = 1;
  let showdownBannerTimer = 0;
  let itemBannerTimer = 0;
  let itemBannerText = '';

  let callbacks = {
    onHudUpdate: null,
    onMatchEnd: null,
    onBanner: null,
    onGuestInput: null,
    onHostSync: null
  };

  // Entities (canonical Host coordinates: Team A = bottom, Team B = top)
  let chars = [];
  let obstacles = [];
  let snowballs = [];
  let items = [];
  let scheduledDrops = [];
  let particles = [];
  let popTexts = [];
  let footprints = [];
  let snowFlakes = [];
  let moveIndicator = null;
  let screenShakeTimer = 0;
  let screenShakeMag = 0;
  let nextSnowballId = 1;
  let nextItemId = 1;
  let lastSyncSentAt = 0;
  let lastGuestInputAt = 0;

  // Visual specs
  let hostGender = 'male';
  let guestGender = 'female';
  let stageCharEnemySpec = null;
  let stageCharAllySpec = null;
  let startWhistlePlayed = false;
  let enemyKoStreak = 0;
  let lastKoTimeMs = 0;
  let lastHeroAlerted = false;
  let guestPrevSec = MATCH_DURATION;
  let noSnowHintTimer = 0;

  // Local player input state
  const keys = { up: false, down: false, left: false, right: false, space: false };
  const localInput = {
    moveTarget: null,
    packing: false,
    throwTarget: null
  };

  // Remote Guest input state (MULTI_HOST)
  const guestInput = {
    dx: 0,
    dy: 0,
    moveTarget: null,
    packing: false,
    throwTarget: null
  };

  // Pointer / Touch gesture tracking
  let pointerState = {
    active: false,
    pointerId: null,
    isRightButton: false,
    startScreenX: 0,
    startScreenY: 0,
    curScreenX: 0,
    curScreenY: 0,
    holdTimer: null,
    isLongPressPacking: false,
    movedFar: false
  };

  // ==================== AI DIFFICULTY CURVE (Mapped 1~30 across 1~120) ====================
  function toBaseStage(stage) {
    const s = Math.max(1, Math.min(120, Number(stage) || 1));
    return ((s - 1) % 30) + 1;
  }

  function getEnemyCountForStage(stage) {
    const s = Math.max(1, Math.min(120, Number(stage) || 1));
    if (s <= 30) return 3;
    if (s <= 60) return 5;
    if (s <= 90) return 7;
    return 9;
  }

  function getAiConfig(stage) {
    const s = toBaseStage(stage);
    const t = (s - 1) / 29;
    const curve = Math.pow(t, 0.80);
    const eliteBoost = s >= 20 ? 0.20 + Math.pow((s - 20) / 10, 1.13) * 0.80 : 0;

    return {
      stage: s,
      moveSpeed: 128 + curve * 98 + eliteBoost * 44,                   // S1:128, S20:210, S30:270
      packTime: Math.max(0.30, 1.02 - curve * 0.48 - eliteBoost * 0.24),
      throwSpeed: 390 + curve * 172 + eliteBoost * 102,
      aimSpread: Math.max(0.010, 0.24 - curve * 0.165 - eliteBoost * 0.065),
      leadFactor: Math.min(0.98, 0.14 + curve * 0.61 + eliteBoost * 0.23),
      dodgeSkill: Math.min(0.97, 0.22 + curve * 0.50 + eliteBoost * 0.25),
      dodgeDetectDist: 160 + curve * 124 + eliteBoost * 80,
      coverSkill: Math.min(0.96, 0.19 + curve * 0.54 + eliteBoost * 0.23),
      thinkInterval: Math.max(0.09, 0.46 - curve * 0.26 - eliteBoost * 0.11),
      postThrowCooldown: Math.max(0.14, 1.08 - curve * 0.70 - eliteBoost * 0.24),
      losCheck: s >= 5
    };
  }

  /**
   * Single-mode Allied AI config: strictly 5 stages lower than Enemy AI + supportive handicap
   * so Allied AI assists the user while alive, rather than carrying the match if the user gets KO'd!
   */
  function getSingleAllyAiConfig(stage) {
    const s = toBaseStage(stage);
    const stageDrop = 5;
    const lowerStage = Math.max(1, s - stageDrop);
    const base = getAiConfig(lowerStage);
    const clampedShortfall = Math.max(0, stageDrop - (s - lowerStage));
    const clampScale = Math.max(0.70, 1 - clampedShortfall * 0.055);

    return {
      ...base,
      effectiveStage: s - stageDrop,
      stageDrop,
      moveSpeed: base.moveSpeed * 0.89 * clampScale,
      packTime: base.packTime * 1.25 * (1 + clampedShortfall * 0.065),
      throwSpeed: base.throwSpeed * 0.89 * clampScale,
      leadFactor: base.leadFactor * 0.54,
      dodgeSkill: Math.max(0.04, base.dodgeSkill * 0.60 - clampedShortfall * 0.02),
      coverSkill: Math.max(0.04, base.coverSkill * 0.64 - clampedShortfall * 0.02),
      aimSpread: Math.min(0.47, base.aimSpread + 0.10 + clampedShortfall * 0.022),
      thinkInterval: base.thinkInterval * 1.22,
      postThrowCooldown: base.postThrowCooldown * 1.28 * (1 + clampedShortfall * 0.06),
      losCheck: lowerStage >= 10
    };
  }

  // ==================== INITIALIZATION ====================
  function init(canvasEl, cbs = {}) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    callbacks = { ...callbacks, ...cbs };
    initAmbientFlakes();
    bindInputEvents();
    handleResize();
    window.addEventListener('resize', handleResize);
  }

  function handleResize() {
    if (!canvas || !canvas.parentElement) return;
    const wrap = canvas.parentElement;
    const rect = wrap.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const aspect = W / H;
    let dispW = rect.width;
    let dispH = dispW / aspect;
    if (dispH > rect.height) {
      dispH = rect.height;
      dispW = dispH * aspect;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = `${Math.floor(dispW)}px`;
    canvas.style.height = `${Math.floor(dispH)}px`;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initAmbientFlakes() {
    snowFlakes = [];
    for (let i = 0; i < 36; i++) {
      snowFlakes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 1.5 + Math.random() * 2.5,
        vy: 18 + Math.random() * 24,
        vx: -8 + Math.random() * 16,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  // ==================== OBSTACLE GENERATION (1~2 Random Per Side) ====================
  function generateRandomObstacles() {
    const types = window.SnowChars.OBSTACLE_TYPES;
    const list = [];

    const makeSide = (isTop) => {
      const count = Math.random() < 0.38 ? 1 : 2;
      const usedX = [];
      for (let i = 0; i < count; i++) {
        const type = types[Math.floor(Math.random() * types.length)];
        const isWide = type === 'snow_wall' || type === 'log_fence' || type === 'igloo';
        const w = isWide ? 84 + Math.random() * 20 : 56 + Math.random() * 10;
        const h = isWide ? 36 + Math.random() * 6 : 48 + Math.random() * 8;

        let x = W / 2;
        if (count === 1) {
          x = 135 + Math.random() * (W - 270);
        } else {
          const base = i === 0 ? 128 : W - 128;
          x = base + (Math.random() - 0.5) * 90;
          if (usedX.length > 0 && Math.abs(x - usedX[0]) < 160) {
            x = usedX[0] < W / 2 ? usedX[0] + 180 : usedX[0] - 180;
          }
          x = Math.max(78, Math.min(W - 78, x));
        }
        usedX.push(x);

        const yOffset = 108 + Math.random() * 76;
        const y = isTop ? MID_Y - yOffset : MID_Y + yOffset;
        list.push({ id: list.length + 1, x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), type });
      }
    };

    makeSide(true);
    makeSide(false);
    return list;
  }

  function triggerObstaclesVanish() {
    if (obstaclesCleared) return;
    obstaclesCleared = true;
    showdownBannerTimer = 2.8;
    triggerScreenShake(5.5, 0.28);

    // Dramatic snow burst from every obstacle!
    obstacles.forEach((o) => {
      spawnBurst(o.x, o.y, '#ffffff', 18);
      spawnBurst(o.x, o.y - 6, '#90d5ff', 10);
    });
    window.SnowAudio.obstaclesClear();
  }

  // ==================== START MATCH ====================
  function scheduleRandomItems() {
    scheduledDrops = [];
    if (Math.random() >= ITEM_DROP_CHANCE) return; // ~30% of matches spawn 1~2 random items!

    const count = Math.random() < 0.5 ? 1 : 2;
    const types = ['invincible', 'rapid_fire'];
    for (let i = 0; i < count; i++) {
      // Single mode: ALWAYS drop on User's side ('A') only! Multi mode: random side ('A' or 'B').
      const side = mode === 'SINGLE' ? 'A' : (Math.random() < 0.5 ? 'A' : 'B');
      const type = types[Math.floor(Math.random() * types.length)];
      // Drop 1: 4s~11s into match so players actually enjoy items during action;
      // Drop 2: 16s~34s into match!
      const triggerAtTimeLeft = i === 0
        ? MATCH_DURATION - (4 + Math.random() * 7)
        : MATCH_DURATION - (16 + Math.random() * 18);
      scheduledDrops.push({ side, type, triggerAtTimeLeft });
    }
  }

  function spawnItemOnField(side, type) {
    const b = getTerritoryBounds(side);
    let ix = W * 0.5;
    let iy = (b.minY + b.maxY) * 0.5;

    for (let attempt = 0; attempt < 18; attempt++) {
      const cx = b.minX + 34 + Math.random() * (b.maxX - b.minX - 68);
      const cy = b.minY + 34 + Math.random() * (b.maxY - b.minY - 68);
      if (!isPointInsideAnyObstacle(cx, cy, ITEM_RADIUS + 14)) {
        ix = cx;
        iy = cy;
        break;
      }
    }

    items.push({
      id: nextItemId++,
      side,
      type, // 'invincible' | 'rapid_fire'
      x: Math.round(ix),
      y: Math.round(iy),
      fallOffset: 105,
      age: 0
    });

    const t = window.SnowI18N ? window.SnowI18N.t : (k) => k;
    itemBannerText = type === 'invincible' ? t('bannerItemInvincible') : t('bannerItemRapid');
    itemBannerTimer = 2.4;
    if (window.SnowAudio.itemSpawn) window.SnowAudio.itemSpawn();
  }

  function createChar(id, team, role, x, y, gender = null) {
    return {
      id,
      team,
      role,
      gender,
      x,
      y,
      vx: 0,
      vy: 0,
      lean: 0,
      facingX: 0,
      speedRatio: 0,
      alive: true,
      deadAlpha: 1,
      hasSnowball: false,
      packing: 0,
      isPacking: false,
      throwAnim: 0,
      throwDirX: 0,
      throwDirY: team === 'A' ? -1 : 1,
      walkPhase: Math.random() * Math.PI * 2,
      // Power-up timers (10s invincible / 10s unlimited throw)
      invincibleTimer: 0,
      rapidFireTimer: 0,
      throwMicroCd: 0,
      // AI internal state
      aiGoalX: x,
      aiGoalY: y,
      aiThinkTimer: 0.15 + Math.random() * 0.35,
      aiCooldown: 0.4 + Math.random() * 0.6,
      aiDodgeTimer: 0,
      aiDodgeVx: 0,
      aiDodgeVy: 0,
      aiFlankTimer: 0,
      aiFlankX: x,
      aiFlankY: y,
      aiHoldTimer: 0,
      aiSeekTimer: 0,
      aiStuckTimer: 0,
      aiLastCheckX: x,
      aiLastCheckY: y,
      aiState: 'ROAM',
      aiPackSoundTick: 0
    };
  }

  function startMatch(options) {
    stop();
    mode = options.mode || 'SINGLE';
    stageNum = options.stage || 1;
    hostGender = options.hostGender || 'male';
    guestGender = options.guestGender || 'female';
    stageCharEnemySpec = window.SnowChars.getTeamStageChar(stageNum, false);
    stageCharAllySpec = window.SnowChars.getTeamStageChar(stageNum, true);
    startWhistlePlayed = false;
    enemyKoStreak = 0;
    lastKoTimeMs = 0;
    lastHeroAlerted = false;
    guestPrevSec = MATCH_DURATION;
    noSnowHintTimer = 0;

    if (mode === 'SINGLE') {
      // Enemy 3 AIs are 1~2 stages stronger than Allied 2 AIs so the user shines!
      enemyAiConfig = getAiConfig(stageNum);
      allyAiConfig = getSingleAllyAiConfig(stageNum);
    } else {
      // Multiplayer: all 4 AIs are strictly equal & balanced
      const multiAi = getAiConfig(13);
      enemyAiConfig = multiAi;
      allyAiConfig = multiAi;
    }

    timeLeft = MATCH_DURATION;
    startCountdown = 1.5;
    obstaclesCleared = false;
    obstacleFadeAlpha = 1;
    showdownBannerTimer = 0;
    itemBannerTimer = 0;
    itemBannerText = '';
    matchEnded = false;
    pendingOutcome = null;
    endDelayTimer = 0;
    snowballs = [];
    items = [];
    scheduledDrops = [];
    particles = [];
    popTexts = [];
    footprints = [];
    moveIndicator = null;
    screenShakeTimer = 0;
    screenShakeMag = 0;
    nextSnowballId = 1;
    nextItemId = 1;

    if (mode !== 'MULTI_GUEST') {
      scheduleRandomItems();
    }

    resetInputs();

    obstacles = options.obstacles ? options.obstacles.map((o) => ({ ...o })) : generateRandomObstacles();

    // Team A (User's side: always 3 -> Player 1 + Allied AI 2)
    chars = [
      createChar('A0', 'A', 'PLAYER', W * 0.5, H - 92, hostGender),
      createChar('A1', 'A', 'AI',     W * 0.22, H - 122),
      createChar('A2', 'A', 'AI',     W * 0.78, H - 122)
    ];

    // Team B (Enemy side: Single -> 3, 5, 7, or 9 enemies by stage tier; Multi -> 1 Guest + 2 AI)
    if (mode === 'SINGLE') {
      const enemyCount = getEnemyCountForStage(stageNum);
      const backRowCount = Math.ceil(enemyCount / 2);
      const frontRowCount = enemyCount - backRowCount;

      let idxB = 0;
      for (let i = 0; i < backRowCount; i++) {
        const fx = (i + 1) / (backRowCount + 1);
        chars.push(createChar(`B${idxB++}`, 'B', 'AI', W * (0.08 + fx * 0.84), 68));
      }
      for (let i = 0; i < frontRowCount; i++) {
        const fx = (i + 1) / (frontRowCount + 1);
        chars.push(createChar(`B${idxB++}`, 'B', 'AI', W * (0.10 + fx * 0.80), 146));
      }
    } else {
      chars.push(
        createChar('B0', 'B', 'PLAYER', W * 0.5, 92, guestGender),
        createChar('B1', 'B', 'AI',     W * 0.22, 122),
        createChar('B2', 'B', 'AI',     W * 0.78, 122)
      );
    }

    chars.forEach(resolveCharObstacles);

    // Free Bonus Starter Boost (Single mode only: randomly 5s Invincible Shield OR 5s Unlimited Snowball Throw!)
    if (options.starterBoost && mode === 'SINGLE' && chars[0]) {
      const boostType = (options.starterBoost === 'invincible' || options.starterBoost === 'rapid_fire')
        ? options.starterBoost
        : (Math.random() < 0.5 ? 'invincible' : 'rapid_fire');
      const t = window.SnowI18N ? window.SnowI18N.t : (k) => k;
      if (boostType === 'invincible') {
        chars[0].invincibleTimer = BONUS_BOOST_DURATION;
        itemBannerText = t('bannerStarterInvincible');
        spawnBurst(chars[0].x, chars[0].y, '#ffd700', 22);
      } else {
        chars[0].rapidFireTimer = BONUS_BOOST_DURATION;
        chars[0].hasSnowball = true;
        itemBannerText = t('bannerStarterRapid');
        spawnBurst(chars[0].x, chars[0].y, '#38bdf8', 22);
      }
      itemBannerTimer = 3.0;
      if (window.SnowAudio.itemPickup) window.SnowAudio.itemPickup(boostType === 'invincible');
    }

    running = true;
    handleResize();
    emitHud();
    const readyTxt = window.SnowI18N ? window.SnowI18N.t('bannerReady') : '❄️ 눈싸움 시작 준비! ❄️';
    if (callbacks.onBanner) callbacks.onBanner(readyTxt);
    if (window.SnowAudio.matchReady) window.SnowAudio.matchReady();

    lastTs = performance.now();
    rafId = requestAnimationFrame(loop);

    return { obstacles };
  }

  function stop() {
    running = false;
    if (window.SnowAudio && window.SnowAudio.stopBgm) {
      window.SnowAudio.stopBgm();
    }
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    clearPointerTimer();
    resetInputs();
    if (callbacks.onBanner) callbacks.onBanner('');
  }

  function resetInputs() {
    clearPointerTimer();
    pointerState.active = false;
    pointerState.pointerId = null;
    pointerState.isRightButton = false;
    pointerState.isLongPressPacking = false;
    pointerState.movedFar = false;
    keys.up = keys.down = keys.left = keys.right = keys.space = false;
    localInput.moveTarget = null;
    localInput.packing = false;
    localInput.throwTarget = null;
    guestInput.dx = 0;
    guestInput.dy = 0;
    guestInput.moveTarget = null;
    guestInput.packing = false;
    guestInput.throwTarget = null;
  }

  function isGuestView() {
    return mode === 'MULTI_GUEST';
  }

  function getMyChar() {
    return isGuestView() ? chars[3] : chars[0];
  }

  function getActiveObstacles() {
    return obstaclesCleared ? [] : obstacles;
  }

  // ==================== INPUT HANDLING (PC + TOUCH) ====================
  function screenToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * W;
    const sy = ((clientY - rect.top) / rect.height) * H;
    return {
      sx,
      sy,
      wx: sx,
      wy: isGuestView() ? H - sy : sy
    };
  }

  function clearPointerTimer() {
    if (pointerState.holdTimer) {
      clearTimeout(pointerState.holdTimer);
      pointerState.holdTimer = null;
    }
  }

  function canCharThrowNow(ch) {
    return Boolean(ch && ch.alive && (ch.hasSnowball || ch.rapidFireTimer > 0));
  }

  /**
   * Computes a throw aim point toward the opponent side from any clicked/tapped
   * point (even inside the player's own territory!).
   */
  function computeThrowTargetTowardOpponent(ch, wx, wy) {
    const forwardSign = ch.team === 'A' ? -1 : 1; // Team A throws UP (-y), Team B throws DOWN (+y)
    const dx = wx - ch.x;
    const dy = wy - ch.y;

    // If user clicked ahead of their character toward the opponent side, throw directly at that line!
    if (dy * forwardSign > 18) {
      return { x: wx, y: wy };
    }
    // If user clicked beside or slightly behind themselves in their own territory,
    // preserve the horizontal aim angle and project forward toward the opponent side!
    const projectedY = ch.y + forwardSign * Math.max(180, Math.abs(dy) + 140);
    return { x: ch.x + dx * 1.4, y: projectedY };
  }

  function triggerLocalThrow(wx, wy) {
    const myChar = getMyChar();
    if (!canCharThrowNow(myChar)) return;
    localInput.throwTarget = { x: wx, y: wy };
    localInput.packing = false;
    if (isGuestView() && callbacks.onGuestInput) {
      callbacks.onGuestInput(buildGuestInputPacket(true));
    }
  }

  function bindInputEvents() {
    if (!canvas) return;

    canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
    });

    window.addEventListener('keydown', (e) => {
      if (!running) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', ' '].includes(e.key) || e.code === 'Space') {
        if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
        e.preventDefault();
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = true;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = true;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
      if (e.code === 'Space') keys.space = true;
    });

    window.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = false;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = false;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
      if (e.code === 'Space') keys.space = false;
    });

    window.addEventListener('blur', () => {
      resetInputs();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        resetInputs();
      }
    });

    canvas.addEventListener('pointerdown', (e) => {
      if (!running || matchEnded) return;
      window.SnowAudio.init();
      e.preventDefault();

      const pos = screenToWorld(e.clientX, e.clientY);
      const myChar = getMyChar();
      if (!myChar || !myChar.alive) return;

      const isMouse = e.pointerType === 'mouse';
      const isRightBtn = isMouse && e.button === 2;

      // Desktop Right-Click Hold -> Pack Snowball
      if (isRightBtn) {
        pointerState.active = true;
        pointerState.pointerId = e.pointerId;
        pointerState.isRightButton = true;
        localInput.packing = true;
        localInput.moveTarget = null;
        try { canvas.setPointerCapture(e.pointerId); } catch {}
        return;
      }

      // Click/Tap on OPPONENT half (top half on screen) -> Throw snowball!
      if (pos.sy < MID_Y) {
        if (canCharThrowNow(myChar)) {
          noSnowHintTimer = 0;
          triggerLocalThrow(pos.wx, pos.wy);
          return;
        }
        // Empty-handed tap/click on opponent side: show brief helpful "Hold to pack!" cue
        noSnowHintTimer = 1.45;
        if (!isMouse) {
          startTouchHoldWatch(e, pos);
        }
        return;
      }

      // Click/Tap on MY own half (bottom half on screen) -> ALWAYS Move!
      // (Even while holding a snowball or during 10s Unlimited Snowballs!)
      if (isMouse || canCharThrowNow(myChar)) {
        // Immediate smooth move (mouse OR touch when already holding snowball / rapid-fire!)
        clearPointerTimer();
        pointerState.active = true;
        pointerState.pointerId = e.pointerId;
        pointerState.isRightButton = false;
        pointerState.startScreenX = pos.sx;
        pointerState.startScreenY = pos.sy;
        pointerState.curScreenX = pos.sx;
        pointerState.curScreenY = pos.sy;
        pointerState.isLongPressPacking = false;
        pointerState.movedFar = false;
        localInput.packing = false;
        setLocalMoveTarget(pos.wx, pos.wy, pos.sx, pos.sy);
        try { canvas.setPointerCapture(e.pointerId); } catch {}
      } else {
        // Touch without snowball -> tap/drag moves, long-press (200ms) packs snowball!
        startTouchHoldWatch(e, pos);
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!running || !pointerState.active || e.pointerId !== pointerState.pointerId) return;
      const pos = screenToWorld(e.clientX, e.clientY);
      pointerState.curScreenX = pos.sx;
      pointerState.curScreenY = pos.sy;

      if (pointerState.isRightButton) return;

      const dist = Math.hypot(pos.sx - pointerState.startScreenX, pos.sy - pointerState.startScreenY);
      const myChar = getMyChar();
      if (e.pointerType === 'mouse' || canCharThrowNow(myChar)) {
        if (pos.sy >= MID_Y) {
          setLocalMoveTarget(pos.wx, pos.wy, pos.sx, pos.sy);
        }
      } else {
        if (!pointerState.isLongPressPacking && dist > 20) {
          pointerState.movedFar = true;
          clearPointerTimer();
          if (pos.sy >= MID_Y) {
            setLocalMoveTarget(pos.wx, pos.wy, pos.sx, pos.sy);
          }
        }
      }
    });

    const endPointer = (e) => {
      if (!pointerState.active || e.pointerId !== pointerState.pointerId) return;
      const wasRight = pointerState.isRightButton;
      const wasPacking = pointerState.isLongPressPacking;
      const movedFar = pointerState.movedFar;
      const sx = pointerState.startScreenX;
      const sy = pointerState.startScreenY;

      clearPointerTimer();
      pointerState.active = false;
      pointerState.pointerId = null;
      pointerState.isRightButton = false;
      pointerState.isLongPressPacking = false;
      pointerState.movedFar = false;

      if (wasRight || wasPacking) {
        localInput.packing = false;
      } else if (e.pointerType !== 'mouse' && !movedFar && sy >= MID_Y) {
        const wy = isGuestView() ? H - sy : sy;
        setLocalMoveTarget(sx, wy, sx, sy);
      }
    };

    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);
  }

  function startTouchHoldWatch(e, pos) {
    clearPointerTimer();
    pointerState.active = true;
    pointerState.pointerId = e.pointerId;
    pointerState.isRightButton = false;
    pointerState.startScreenX = pos.sx;
    pointerState.startScreenY = pos.sy;
    pointerState.curScreenX = pos.sx;
    pointerState.curScreenY = pos.sy;
    pointerState.isLongPressPacking = false;
    pointerState.movedFar = false;
    try { canvas.setPointerCapture(e.pointerId); } catch {}

    pointerState.holdTimer = setTimeout(() => {
      if (!pointerState.active || pointerState.movedFar) return;
      pointerState.isLongPressPacking = true;
      localInput.packing = true;
      localInput.moveTarget = null;
    }, 200);
  }

  function setLocalMoveTarget(wx, wy, sx, sy) {
    localInput.moveTarget = { x: wx, y: wy };
    moveIndicator = { x: sx, y: sy, life: 0.45 };
  }

  // ==================== MULTIPLAYER SYNC HELPERS ====================
  function buildGuestInputPacket(includeThrow = false) {
    const dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    const dy = (keys.up ? 1 : 0) - (keys.down ? 1 : 0);
    const pkt = {
      dx,
      dy,
      mt: localInput.moveTarget ? [Math.round(localInput.moveTarget.x), Math.round(localInput.moveTarget.y)] : null,
      pk: localInput.packing || keys.space ? 1 : 0
    };
    if (includeThrow && localInput.throwTarget) {
      pkt.th = [Math.round(localInput.throwTarget.x), Math.round(localInput.throwTarget.y)];
      localInput.throwTarget = null;
    }
    return pkt;
  }

  function applyGuestInputFromNetwork(pkt) {
    if (!pkt) return;
    guestInput.dx = Number(pkt.dx) || 0;
    guestInput.dy = Number(pkt.dy) || 0;
    guestInput.moveTarget = Array.isArray(pkt.mt) ? { x: pkt.mt[0], y: pkt.mt[1] } : null;
    guestInput.packing = Boolean(pkt.pk);
    if (Array.isArray(pkt.th)) {
      guestInput.throwTarget = { x: pkt.th[0], y: pkt.th[1] };
    }
  }

  function exportStateSnapshot() {
    return {
      t: Math.round(timeLeft * 10) / 10,
      sc: Math.round(startCountdown * 10) / 10,
      oc: obstaclesCleared ? 1 : 0,
      c: chars.map((ch) => [
        Math.round(ch.x),
        Math.round(ch.y),
        ch.alive ? 1 : 0,
        Math.round(ch.deadAlpha * 100),
        ch.hasSnowball ? 1 : 0,
        Math.round(ch.packing * 100),
        Math.round(ch.throwAnim * 100),
        Math.round(ch.invincibleTimer * 10),
        Math.round(ch.rapidFireTimer * 10)
      ]),
      s: snowballs.map((sb) => [
        sb.id,
        sb.team === 'A' ? 0 : 1,
        Math.round(sb.x),
        Math.round(sb.y),
        Math.round(sb.vx),
        Math.round(sb.vy)
      ]),
      it: items.map((it) => [
        it.id,
        it.side === 'A' ? 0 : 1,
        it.type === 'invincible' ? 0 : 1,
        Math.round(it.x),
        Math.round(it.y),
        Math.round(it.fallOffset)
      ])
    };
  }

  function applyHostSnapshot(snap) {
    if (!snap || mode !== 'MULTI_GUEST') return;
    const prevStartCd = startCountdown;
    timeLeft = snap.t;
    startCountdown = snap.sc;

    // Trigger start whistle & dynamic BGM on Guest identically to Host!
    if (prevStartCd > 0.45 && startCountdown <= 0.45 && !startWhistlePlayed) {
      startWhistlePlayed = true;
      if (window.SnowAudio.matchStart) window.SnowAudio.matchStart();
      if (window.SnowAudio.startBgm) window.SnowAudio.startBgm(0);
    }

    if (snap.oc === 1 && !obstaclesCleared) {
      triggerObstaclesVanish();
    }

    // Sync Guest BGM intensity & final-10s countdown ticks cleanly!
    const curSec = Math.ceil(timeLeft);
    if (curSec !== guestPrevSec && startCountdown <= 0) {
      guestPrevSec = curSec;
      const myAliveNow = chars.filter((c) => c.team === 'B' && c.alive).length;
      const heroAlive = chars[3] && chars[3].alive;
      if (window.SnowAudio.setBgmIntensity) {
        const targetIntensity = curSec <= 10 ? 3 : obstaclesCleared ? 2 : (heroAlive && myAliveNow === 1) ? 1 : 0;
        window.SnowAudio.setBgmIntensity(targetIntensity);
      }
      if (curSec <= 10 && curSec > 0 && window.SnowAudio.countdownFinal) {
        window.SnowAudio.countdownFinal(curSec);
      }
    }

    if (Array.isArray(snap.c) && snap.c.length === chars.length) {
      snap.c.forEach((arr, idx) => {
        const ch = chars[idx];
        const prevAlive = ch.alive;
        const prevHas = ch.hasSnowball;
        const prevInv = ch.invincibleTimer;
        const prevRf = ch.rapidFireTimer;
        ch._netX = arr[0];
        ch._netY = arr[1];
        ch.alive = arr[2] === 1;
        ch.deadAlpha = arr[3] / 100;
        ch.hasSnowball = arr[4] === 1;
        ch.packing = arr[5] / 100;
        ch.throwAnim = arr[6] / 100;
        ch.invincibleTimer = (arr[7] || 0) / 10;
        ch.rapidFireTimer = (arr[8] || 0) / 10;

        if (prevAlive && !ch.alive) {
          spawnBurst(ch.x, ch.y, '#ffffff', 16);
          window.SnowAudio.hitChar(idx < 3, idx === 3);
        }
        if (!prevHas && ch.hasSnowball && idx === 3 && ch.rapidFireTimer <= 0) {
          window.SnowAudio.snowReady();
        }
        if (prevInv <= 0 && ch.invincibleTimer > 0 && idx === 3) {
          const t = window.SnowI18N ? window.SnowI18N.t : (k) => k;
          itemBannerText = t('bannerGotInvincible');
          itemBannerTimer = 2.2;
          if (window.SnowAudio.itemPickup) window.SnowAudio.itemPickup(true);
        }
        if (prevRf <= 0 && ch.rapidFireTimer > 0 && idx === 3) {
          const t = window.SnowI18N ? window.SnowI18N.t : (k) => k;
          itemBannerText = t('bannerGotRapid');
          itemBannerTimer = 2.2;
          if (window.SnowAudio.itemPickup) window.SnowAudio.itemPickup(false);
        }
      });
    }

    if (Array.isArray(snap.s)) {
      const incomingIds = new Set(snap.s.map((a) => a[0]));
      snowballs.forEach((oldSb) => {
        if (!incomingIds.has(oldSb.id)) {
          spawnBurst(oldSb.x, oldSb.y, '#e6f5ff', 7);
        }
      });
      snowballs = snap.s.map((a) => ({
        id: a[0],
        team: a[1] === 0 ? 'A' : 'B',
        x: a[2],
        y: a[3],
        vx: a[4],
        vy: a[5],
        life: 2.5
      }));
    }

    if (Array.isArray(snap.it)) {
      const oldIds = new Set(items.map((x) => x.id));
      items = snap.it.map((a) => {
        const type = a[2] === 0 ? 'invincible' : 'rapid_fire';
        if (!oldIds.has(a[0])) {
          const t = window.SnowI18N ? window.SnowI18N.t : (k) => k;
          itemBannerText = type === 'invincible' ? t('bannerItemInvincible') : t('bannerItemRapid');
          itemBannerTimer = 2.4;
          if (window.SnowAudio.itemSpawn) window.SnowAudio.itemSpawn();
        }
        return {
          id: a[0],
          side: a[1] === 0 ? 'A' : 'B',
          type,
          x: a[3],
          y: a[4],
          fallOffset: a[5],
          age: 1
        };
      });
    }

    emitHud();
  }

  // ==================== MAIN SIMULATION LOOP ====================
  function loop(ts) {
    if (!running) return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    updateAmbient(dt);

    if (obstaclesCleared && obstacleFadeAlpha > 0) {
      obstacleFadeAlpha = Math.max(0, obstacleFadeAlpha - dt * 1.9);
    }
    if (showdownBannerTimer > 0) {
      showdownBannerTimer = Math.max(0, showdownBannerTimer - dt);
    }
    if (itemBannerTimer > 0) {
      itemBannerTimer = Math.max(0, itemBannerTimer - dt);
    }
    if (noSnowHintTimer > 0) {
      noSnowHintTimer = Math.max(0, noSnowHintTimer - dt);
    }

    if (mode === 'MULTI_GUEST') {
      updateGuestClient(dt, ts);
    } else {
      updateAuthoritative(dt, ts);
    }

    render();
    rafId = requestAnimationFrame(loop);
  }

  function updateAmbient(dt) {
    snowFlakes.forEach((f) => {
      f.y += f.vy * dt;
      f.x += (f.vx + Math.sin(f.phase + f.y * 0.02) * 10) * dt;
      if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
      if (f.x < -10) f.x = W + 10;
      if (f.x > W + 10) f.x = -10;
    });

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.g || 0) * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    for (let i = popTexts.length - 1; i >= 0; i--) {
      const pt = popTexts[i];
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) popTexts.splice(i, 1);
    }

    if (screenShakeTimer > 0) {
      screenShakeTimer = Math.max(0, screenShakeTimer - dt);
    }

    for (let i = footprints.length - 1; i >= 0; i--) {
      footprints[i].life -= dt;
      if (footprints[i].life <= 0) footprints.splice(i, 1);
    }

    if (moveIndicator) {
      moveIndicator.life -= dt;
      if (moveIndicator.life <= 0) moveIndicator = null;
    }
  }

  function updateBannerState(myChar) {
    if (!callbacks.onBanner) return;
    const t = window.SnowI18N ? window.SnowI18N.t : (k) => k;
    if (startCountdown > 0.45) {
      callbacks.onBanner(t('bannerReady'));
    } else if (startCountdown > 0) {
      callbacks.onBanner(t('bannerStart'));
    } else if (showdownBannerTimer > 0) {
      callbacks.onBanner(t('bannerShowdown'));
    } else if (itemBannerTimer > 0 && itemBannerText) {
      callbacks.onBanner(itemBannerText);
    } else if (myChar && !myChar.alive && !matchEnded) {
      callbacks.onBanner(t('bannerSpectate'));
    } else {
      callbacks.onBanner('');
    }
  }

  function updateGuestClient(dt, ts) {
    const myChar = chars[3];
    if (keys.up || keys.down || keys.left || keys.right) {
      localInput.moveTarget = null;
    } else if (myChar && localInput.moveTarget) {
      if (Math.hypot(localInput.moveTarget.x - myChar.x, localInput.moveTarget.y - myChar.y) < 16) {
        localInput.moveTarget = null;
      }
    }

    updateBannerState(myChar);

    // Buttery smooth exponential interpolation on Guest
    const follow = 1 - Math.exp(-16 * dt);
    chars.forEach((ch) => {
      if (ch._netX !== undefined) {
        const dx = ch._netX - ch.x;
        const dy = ch._netY - ch.y;
        const step = Math.hypot(dx, dy) > 90 ? 1 : follow;
        const prevX = ch.x;
        const prevY = ch.y;
        ch.x += dx * step;
        ch.y += dy * step;
        const instVx = (ch.x - prevX) / dt;
        const instVy = (ch.y - prevY) / dt;
        ch.vx += (instVx - ch.vx) * (1 - Math.exp(-12 * dt));
        ch.vy += (instVy - ch.vy) * (1 - Math.exp(-12 * dt));
      }
      updateCharAnimKinematics(ch, dt, PLAYER_SPEED);
    });

    snowballs.forEach((sb) => {
      sb.x += sb.vx * dt;
      sb.y += sb.vy * dt;
    });

    if (ts - lastGuestInputAt >= 55 && callbacks.onGuestInput) {
      lastGuestInputAt = ts;
      const hasThrow = Boolean(localInput.throwTarget);
      callbacks.onGuestInput(buildGuestInputPacket(hasThrow));
    }
  }

  function updateAuthoritative(dt, ts) {
    if (startCountdown > 0) {
      const prevCd = startCountdown;
      startCountdown = Math.max(0, startCountdown - dt);
      if (prevCd > 0.45 && startCountdown <= 0.45 && !startWhistlePlayed) {
        startWhistlePlayed = true;
        if (window.SnowAudio.matchStart) window.SnowAudio.matchStart();
        if (window.SnowAudio.startBgm) window.SnowAudio.startBgm(0);
      }
      updateBannerState(chars[0]);
      if (mode === 'MULTI_HOST' && ts - lastSyncSentAt >= 58 && callbacks.onHostSync) {
        lastSyncSentAt = ts;
        callbacks.onHostSync(exportStateSnapshot());
      }
      return;
    }

    if (!matchEnded) {
      const prevSec = Math.ceil(timeLeft);
      timeLeft = Math.max(0, timeLeft - dt);
      const curSec = Math.ceil(timeLeft);

      // At 1:30 elapsed (30 seconds remaining), shatter & clear ALL obstacles!
      if (!obstaclesCleared && timeLeft <= FINAL_SHOWDOWN_SEC) {
        triggerObstaclesVanish();
      }

      // Spawn scheduled random items (~30% of matches, 1~2 items on random side)
      for (let i = scheduledDrops.length - 1; i >= 0; i--) {
        if (timeLeft <= scheduledDrops[i].triggerAtTimeLeft) {
          const d = scheduledDrops.splice(i, 1)[0];
          spawnItemOnField(d.side, d.type);
        }
      }

      if (curSec !== prevSec) {
        emitHud();
        const myTeam = isGuestView() ? 'B' : 'A';
        const myAliveNow = chars.filter((c) => c.team === myTeam && c.alive).length;
        const heroAlive = getMyChar() && getMyChar().alive;
        if (window.SnowAudio.setBgmIntensity) {
          const targetIntensity = curSec <= 10 ? 3 : obstaclesCleared ? 2 : (heroAlive && myAliveNow === 1) ? 1 : 0;
          window.SnowAudio.setBgmIntensity(targetIntensity);
        }
        if (curSec <= 10 && curSec > 0) {
          if (window.SnowAudio.countdownFinal) window.SnowAudio.countdownFinal(curSec);
          else if (window.SnowAudio.tensionBeat) window.SnowAudio.tensionBeat(true);
        }
      }
    }

    // Update all 6 characters
    chars.forEach((ch) => {
      if (!ch.alive) {
        if (ch.deadAlpha > 0) {
          ch.deadAlpha = Math.max(0, ch.deadAlpha - dt * 1.35);
        }
        return;
      }

      if (ch.throwAnim > 0) {
        ch.throwAnim = Math.max(0, ch.throwAnim - dt * 2.4);
      }
      if (ch.throwMicroCd > 0) {
        ch.throwMicroCd = Math.max(0, ch.throwMicroCd - dt);
      }
      if (ch.invincibleTimer > 0) {
        ch.invincibleTimer = Math.max(0, ch.invincibleTimer - dt);
      }
      if (ch.rapidFireTimer > 0) {
        ch.rapidFireTimer = Math.max(0, ch.rapidFireTimer - dt);
        ch.hasSnowball = true;
        ch.isPacking = false;
        ch.packing = 0;
      }

      if (ch.id === 'A0') {
        updateHumanChar(ch, dt, {
          dx: (keys.right ? 1 : 0) - (keys.left ? 1 : 0),
          dy: (keys.down ? 1 : 0) - (keys.up ? 1 : 0),
          moveTarget: localInput.moveTarget,
          packing: localInput.packing || keys.space,
          throwTarget: localInput.throwTarget
        }, () => { localInput.throwTarget = null; }, true);
      } else if (ch.id === 'B0' && mode === 'MULTI_HOST') {
        updateHumanChar(ch, dt, guestInput, () => { guestInput.throwTarget = null; }, false);
      } else {
        // Single mode: Enemy AI uses full stage strength; Allied AI uses supportive lower tier.
        // If the user (A0) is KO'd in Single Mode, Enemy AI presses the advantage while Allied AI loses morale
        // so the user's own survival and play determine victory!
        let cfg = ch.team === 'B' ? enemyAiConfig : allyAiConfig;
        if (mode === 'SINGLE' && chars[0] && !chars[0].alive) {
          if (ch.team === 'B') {
            cfg = {
              ...cfg,
              packTime: Math.max(0.24, cfg.packTime * 0.85),
              aimSpread: Math.max(0.008, cfg.aimSpread * 0.72),
              postThrowCooldown: Math.max(0.10, cfg.postThrowCooldown * 0.80),
              dodgeSkill: Math.min(0.99, cfg.dodgeSkill + 0.10)
            };
          } else {
            cfg = {
              ...cfg,
              packTime: cfg.packTime * 1.25,
              aimSpread: Math.min(0.54, cfg.aimSpread + 0.09),
              dodgeSkill: Math.max(0.02, cfg.dodgeSkill * 0.55),
              postThrowCooldown: cfg.postThrowCooldown * 1.32
            };
          }
        }
        updateAiChar(ch, dt, cfg);
      }
    });

    updateBannerState(chars[0]);
    updateItems(dt);
    updateSnowballs(dt);

    // Match End Check (supports 3v3, 3v5, 3v7, 3v9!)
    if (!matchEnded) {
      const aliveA = chars.filter((c) => c.team === 'A' && c.alive).length;
      const aliveB = chars.filter((c) => c.team === 'B' && c.alive).length;

      if (aliveB === 0 && aliveA === 0) {
        triggerEnd('draw', 'ko');
      } else if (aliveB === 0) {
        triggerEnd('A', 'ko');
      } else if (aliveA === 0) {
        triggerEnd('B', 'ko');
      } else if (timeLeft <= 0) {
        if (aliveA > aliveB) triggerEnd('A', 'time');
        else if (aliveB > aliveA) triggerEnd('B', 'time');
        else triggerEnd('draw', 'time');
      }
    } else {
      endDelayTimer -= dt;
      if (endDelayTimer <= 0 && pendingOutcome) {
        const out = pendingOutcome;
        pendingOutcome = null;
        running = false;
        if (callbacks.onMatchEnd) callbacks.onMatchEnd(out);
        return;
      }
    }

    if (mode === 'MULTI_HOST' && ts - lastSyncSentAt >= 56 && callbacks.onHostSync) {
      lastSyncSentAt = ts;
      callbacks.onHostSync(exportStateSnapshot());
    }
  }

  function triggerEnd(winnerTeam, reason) {
    matchEnded = true;
    if (window.SnowAudio && window.SnowAudio.stopBgm) {
      window.SnowAudio.stopBgm();
    }
    pendingOutcome = {
      winnerTeam,
      reason,
      aliveA: chars.filter((c) => c.team === 'A' && c.alive).length,
      aliveB: chars.filter((c) => c.team === 'B' && c.alive).length
    };
    endDelayTimer = 0.95;
    emitHud();
  }

  // ==================== HUMAN CHARACTER UPDATE ====================
  function updateHumanChar(ch, dt, inp, clearThrowFn, playLocalAudio) {
    if (inp.throwTarget && (ch.hasSnowball || ch.rapidFireTimer > 0)) {
      if (ch.throwMicroCd <= 0) {
        throwSnowball(ch, inp.throwTarget.x, inp.throwTarget.y, PLAYER_THROW_SPEED);
        ch.throwMicroCd = ch.rapidFireTimer > 0 ? 0.15 : 0.05;
        if (ch.rapidFireTimer > 0) {
          ch.hasSnowball = true; // Instant reload during 10s unlimited throw!
        }
      }
      clearThrowFn();
    } else if (inp.throwTarget) {
      clearThrowFn();
    }

    if (inp.packing && !ch.hasSnowball && ch.rapidFireTimer <= 0) {
      ch.isPacking = true;
      moveCharacterSmooth(ch, 0, 0, PLAYER_SPEED, dt, 18);
      ch.packing += dt / PLAYER_PACK_TIME;
      ch.aiPackSoundTick += dt;
      if (Math.random() < dt * 16) {
        // Swirling snow flecks pulled inward toward character's hands while packing!
        const ang = Math.random() * Math.PI * 2;
        const rad = 16 + Math.random() * 14;
        particles.push({
          x: ch.x + Math.cos(ang) * rad,
          y: ch.y + 8 + Math.sin(ang) * rad * 0.65,
          vx: -Math.cos(ang) * 46,
          vy: -Math.sin(ang) * 32 - 8,
          g: 15,
          r: 2.0 + Math.random() * 2.2,
          color: Math.random() < 0.65 ? '#ffffff' : '#bae6fd',
          life: 0.34,
          maxLife: 0.34
        });
      }
      if (playLocalAudio && ch.aiPackSoundTick >= 0.15) {
        ch.aiPackSoundTick = 0;
        window.SnowAudio.packTick(ch.packing);
      }
      if (ch.packing >= 1) {
        ch.packing = 0;
        ch.isPacking = false;
        ch.hasSnowball = true;
        spawnBurst(ch.x, ch.y + 8, '#ffffff', 10);
        if (playLocalAudio) window.SnowAudio.snowReady();
      }
      return;
    } else {
      ch.isPacking = false;
      ch.packing = Math.max(0, ch.packing - dt * 2.5);
    }

    let tvx = 0;
    let tvy = 0;
    if (inp.dx !== 0 || inp.dy !== 0) {
      const len = Math.hypot(inp.dx, inp.dy);
      tvx = (inp.dx / len) * PLAYER_SPEED;
      tvy = (inp.dy / len) * PLAYER_SPEED;
      if (ch.id === 'A0') localInput.moveTarget = null;
      else guestInput.moveTarget = null;
    } else if (inp.moveTarget) {
      const dx = inp.moveTarget.x - ch.x;
      const dy = inp.moveTarget.y - ch.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        // Gentle ease-in deceleration near target so touch/click stops look super smooth!
        const arrivalScale = Math.min(1, dist / 28);
        const spd = Math.max(48, PLAYER_SPEED * arrivalScale);
        tvx = (dx / dist) * spd;
        tvy = (dy / dist) * spd;
      } else {
        if (ch.id === 'A0') localInput.moveTarget = null;
        else guestInput.moveTarget = null;
      }
    }

    moveCharacterSmooth(ch, tvx, tvy, PLAYER_SPEED, dt, 15);
  }

  // ==================== AI CHARACTER BRAIN (Active, Anti-Stuck, Anti-Lineup) ====================
  function isSpotCrowded(x, y, selfCh, minDist = 66) {
    for (let i = 0; i < chars.length; i++) {
      const o = chars[i];
      if (o === selfCh || !o.alive || o.team !== selfCh.team) continue;
      if (Math.hypot(o.x - x, o.y - y) < minDist) return true;
      if (o.role === 'AI' && Math.hypot(o.aiGoalX - x, o.aiGoalY - y) < minDist * 0.8) return true;
    }
    return false;
  }

  function isPointInsideAnyObstacle(x, y, pad = CHAR_RADIUS + 10) {
    const activeObs = getActiveObstacles();
    for (let i = 0; i < activeObs.length; i++) {
      if (pointNearObstacle(x, y, activeObs[i], pad)) return true;
    }
    return false;
  }

  function pickSpreadOpenSpot(ch, preferForward = false) {
    const b = getTerritoryBounds(ch.team);
    let bestX = W * 0.5;
    let bestY = (b.minY + b.maxY) * 0.5;
    let bestScore = -Infinity;

    for (let k = 0; k < 8; k++) {
      const cx = b.minX + 20 + Math.random() * (b.maxX - b.minX - 40);
      let cy;
      if (preferForward) {
        cy = ch.team === 'A'
          ? b.minY + 14 + Math.random() * 115
          : b.maxY - 14 - Math.random() * 115;
      } else {
        cy = b.minY + 20 + Math.random() * (b.maxY - b.minY - 40);
      }

      if (isPointInsideAnyObstacle(cx, cy, CHAR_RADIUS + 14)) continue;

      let score = 0;
      // Reward distance from living teammates (prevents conga lines!)
      let nearestAlly = 999;
      chars.forEach((other) => {
        if (other === ch || !other.alive || other.team !== ch.team) return;
        const d = Math.hypot(other.x - cx, other.y - cy);
        if (d < nearestAlly) nearestAlly = d;
        if (other.role === 'AI') {
          const gd = Math.hypot(other.aiGoalX - cx, other.aiGoalY - cy);
          if (gd < nearestAlly) nearestAlly = gd;
        }
      });
      score += Math.min(nearestAlly, 160);

      // Prefer a fresh spot not too close to current spot so AI visibly moves
      const moveDist = Math.hypot(cx - ch.x, cy - ch.y);
      if (moveDist > 65 && moveDist < 260) score += 45;

      // Slight bonus for clear sightline to at least one enemy
      const enemies = chars.filter((c) => c.alive && c.team !== ch.team);
      if (enemies.some((e) => !isLineBlockedByObstacle(cx, cy, e.x, e.y))) {
        score += 55;
      }

      if (score > bestScore) {
        bestScore = score;
        bestX = cx;
        bestY = cy;
      }
    }
    return { x: bestX, y: bestY };
  }

  function findClearFlankPoint(ch, enemies) {
    const b = getTerritoryBounds(ch.team);
    const frontY = ch.team === 'A' ? b.minY + 22 : b.maxY - 22;
    const midY = ch.team === 'A' ? b.minY + 88 : b.maxY - 88;
    const backY = ch.team === 'A' ? b.maxY - 46 : b.minY + 46;

    const laneXs = [56, 138, 220, 320, 402, 484];
    const rowYs = [frontY, midY, backY];

    let best = null;
    let bestScore = -Infinity;

    for (let r = 0; r < rowYs.length; r++) {
      for (let c = 0; c < laneXs.length; c++) {
        const px = laneXs[c] + (Math.random() - 0.5) * 18;
        const py = rowYs[r];
        if (isPointInsideAnyObstacle(px, py, CHAR_RADIUS + 12)) continue;

        let visibleEnemies = 0;
        for (let i = 0; i < enemies.length; i++) {
          if (!isLineBlockedByObstacle(px, py, enemies[i].x, enemies[i].y)) {
            visibleEnemies++;
          }
        }
        if (visibleEnemies === 0) continue;

        const travelDist = Math.hypot(px - ch.x, py - ch.y);
        let score = visibleEnemies * 90 - travelDist * 0.45;
        if (isSpotCrowded(px, py, ch, 56)) score -= 95;
        if (r === 0) score += 28; // Forward midline opens wider firing angles!

        if (score > bestScore) {
          bestScore = score;
          best = { x: px, y: py };
        }
      }
    }

    return best || pickSpreadOpenSpot(ch, true);
  }

  function updateAiChar(ch, dt, cfg) {
    const enemies = chars.filter((c) => c.alive && c.team !== ch.team);
    if (enemies.length === 0) return;

    // When no human player is alive (AI-only spectate showdown), ramp up action so AIs never stall!
    const anyHumanAlive = chars.some((c) => c.alive && c.role === 'PLAYER');
    const spectateBoost = !anyHumanAlive;
    const effCoverSkill = spectateBoost ? cfg.coverSkill * 0.35 : cfg.coverSkill * 0.78;
    const effCooldownMul = spectateBoost ? 0.72 : 1.0;

    ch.aiCooldown = Math.max(0, ch.aiCooldown - dt);
    ch.aiThinkTimer -= dt;
    if (ch.aiFlankTimer > 0) ch.aiFlankTimer = Math.max(0, ch.aiFlankTimer - dt);

    // Anti-Stuck Failsafe Watchdog (never stays frozen behind obstacle or teammates!)
    if (!ch.isPacking) {
      ch.aiStuckTimer += dt;
      if (ch.aiStuckTimer >= 0.65) {
        const moved = Math.hypot(ch.x - ch.aiLastCheckX, ch.y - ch.aiLastCheckY);
        ch.aiLastCheckX = ch.x;
        ch.aiLastCheckY = ch.y;
        ch.aiStuckTimer = 0;

        if (moved < 15) {
          // Unstick immediately! Pick a wide-open lane away from obstacles & teammates
          const fresh = pickSpreadOpenSpot(ch, ch.hasSnowball);
          ch.aiGoalX = fresh.x;
          ch.aiGoalY = fresh.y;
          ch.aiFlankX = fresh.x;
          ch.aiFlankY = fresh.y;
          ch.aiFlankTimer = ch.hasSnowball ? 0.9 : 0;
          ch.aiState = 'ROAM';
          ch.aiSeekTimer = 0;
        }
      }
    } else {
      ch.aiStuckTimer = 0;
      ch.aiLastCheckX = ch.x;
      ch.aiLastCheckY = ch.y;
    }

    // Maintain smooth dodge commitment
    if (ch.aiDodgeTimer > 0) {
      ch.aiDodgeTimer = Math.max(0, ch.aiDodgeTimer - dt);
      moveCharacterSmooth(ch, ch.aiDodgeVx, ch.aiDodgeVy, cfg.moveSpeed, dt, 9.5);
      return;
    }

    // 1. Incoming Snowball Threat Detection & Smooth Dodge Reflex
    const threat = findIncomingThreat(ch, cfg.dodgeDetectDist);
    if (threat && Math.random() < cfg.dodgeSkill) {
      if (threat.ttc < 0.44 || cfg.stage >= 16) {
        ch.isPacking = false;
        ch.packing = Math.max(0, ch.packing - dt * 2);
      }
      if (!ch.isPacking) {
        const sLen = Math.hypot(threat.sb.vx, threat.sb.vy) || 1;
        const px = -threat.sb.vy / sLen;
        const py = threat.sb.vx / sLen;
        const activeObs = getActiveObstacles();

        const scoreSide = (dir) => {
          const tx = ch.x + px * dir * 74;
          const ty = ch.y + py * dir * 74;
          let sc = 0;
          if (tx < 38 || tx > W - 38) sc -= 120;
          const bounds = getTerritoryBounds(ch.team);
          if (ty < bounds.minY + 14 || ty > bounds.maxY - 14) sc -= 120;
          activeObs.forEach((o) => {
            if (pointNearObstacle(tx, ty, o, CHAR_RADIUS + 8)) sc -= 90;
          });
          if (isSpotCrowded(tx, ty, ch, 52)) sc -= 45;
          return sc;
        };

        const bestDir = scoreSide(1) >= scoreSide(-1) ? 1 : -1;
        ch.aiDodgeVx = px * bestDir * cfg.moveSpeed;
        ch.aiDodgeVy = py * bestDir * cfg.moveSpeed;
        ch.aiDodgeTimer = 0.28;
        moveCharacterSmooth(ch, ch.aiDodgeVx, ch.aiDodgeVy, cfg.moveSpeed, dt, 10);
        return;
      }
    }

    // 2. Currently packing a snowball
    if (ch.isPacking) {
      ch.aiHoldTimer = 0;
      ch.aiSeekTimer = 0;
      moveCharacterSmooth(ch, 0, 0, cfg.moveSpeed, dt, 14);
      ch.packing += dt / cfg.packTime;
      if (ch.packing >= 1) {
        ch.packing = 0;
        ch.isPacking = false;
        ch.hasSnowball = true;
        // Immediately pick a fresh active attack/strafe spot after packing!
        const nextSpot = pickSpreadOpenSpot(ch, true);
        ch.aiGoalX = nextSpot.x;
        ch.aiGoalY = nextSpot.y;
      }
      return;
    }

    // 3. Has snowball (or 10s Unlimited Rapid Fire!) -> Flank out of cover and throw!
    if (ch.hasSnowball || ch.rapidFireTimer > 0) {
      ch.aiHoldTimer += dt;
      ch.aiSeekTimer = 0;

      const target = pickBestTarget(ch, enemies, cfg);
      const dist = Math.hypot(target.x - ch.x, target.y - ch.y);
      const flightTime = dist / cfg.throwSpeed;

      let aimX = target.x + target.vx * flightTime * cfg.leadFactor;
      let aimY = target.y + target.vy * flightTime * cfg.leadFactor;
      aimX = Math.max(26, Math.min(W - 26, aimX));
      const enemyBounds = getTerritoryBounds(target.team);
      aimY = Math.max(enemyBounds.minY, Math.min(enemyBounds.maxY, aimY));

      const ownBlocked = isLineBlockedByObstacle(ch.x, ch.y, aimX, aimY);
      const shouldCheckLos = cfg.losCheck || spectateBoost;

      if (shouldCheckLos && ownBlocked && ch.aiHoldTimer < 2.3) {
        if (ch.aiFlankTimer <= 0 || Math.hypot(ch.aiFlankX - ch.x, ch.aiFlankY - ch.y) < 18) {
          const flank = findClearFlankPoint(ch, enemies);
          ch.aiFlankX = flank.x;
          ch.aiFlankY = flank.y;
          ch.aiFlankTimer = 1.25;
        }
        steerTowardSmooth(ch, ch.aiFlankX, ch.aiFlankY, cfg.moveSpeed, dt);
        return;
      }

      if (ch.aiCooldown <= 0) {
        const baseAngle = Math.atan2(aimY - ch.y, aimX - ch.x);
        const spread = (Math.random() - 0.5) * 2 * cfg.aimSpread;
        const finalAngle = baseAngle + spread;
        const tx = ch.x + Math.cos(finalAngle) * 300;
        const ty = ch.y + Math.sin(finalAngle) * 300;
        throwSnowball(ch, tx, ty, cfg.throwSpeed);
        if (ch.rapidFireTimer > 0) {
          ch.hasSnowball = true;
          ch.aiCooldown = 0.36; // Fast continuous barrage while rapid-fire buff is active!
        } else {
          ch.aiCooldown = cfg.postThrowCooldown * effCooldownMul * (0.75 + Math.random() * 0.45);
        }
        ch.aiHoldTimer = 0;
        ch.aiFlankTimer = 0;
        ch.aiThinkTimer = 0;
        return;
      } else {
        if (Math.hypot(ch.aiGoalX - ch.x, ch.aiGoalY - ch.y) < 22) {
          const strafe = pickSpreadOpenSpot(ch, true);
          ch.aiGoalX = strafe.x;
          ch.aiGoalY = strafe.y;
        }
        steerTowardSmooth(ch, ch.aiGoalX, ch.aiGoalY, cfg.moveSpeed * 0.9, dt);
        return;
      }
    }

    // 4. Needs snowball -> Spread cleanly (max 1 AI per cover obstacle!) or roam open lane & pack
    ch.aiHoldTimer = 0;
    ch.aiSeekTimer += dt;

    if (ch.aiThinkTimer <= 0) {
      ch.aiThinkTimer = Math.max(0.55, cfg.thinkInterval * 1.45) * (0.85 + Math.random() * 0.4);
      const mySideObs = getActiveObstacles().filter((o) => (ch.team === 'A' ? o.y > MID_Y : o.y < MID_Y));

      // Find an UNOCCUPIED obstacle on own side so multiple AIs NEVER line up behind the same cover!
      const freeObs = mySideObs.filter((o) => {
        const cy = ch.team === 'A'
          ? Math.min(H - 36, o.y + o.h * 0.5 + CHAR_RADIUS + 26)
          : Math.max(36, o.y - o.h * 0.5 - CHAR_RADIUS - 26);
        return !isSpotCrowded(o.x, cy, ch, 68);
      });

      const useCover = freeObs.length > 0 && Math.random() < effCoverSkill;

      if (useCover) {
        let bestObs = freeObs[0];
        let bestD = Infinity;
        freeObs.forEach((o) => {
          const d = Math.hypot(o.x - ch.x, o.y - ch.y);
          if (d < bestD) { bestD = d; bestObs = o; }
        });
        ch.aiGoalX = Math.max(40, Math.min(W - 40, bestObs.x + (Math.random() - 0.5) * (bestObs.w * 0.35)));
        // Place safely OUTSIDE obstacle avoidance ring so AI smoothly arrives and packs!
        ch.aiGoalY = ch.team === 'A'
          ? Math.min(H - 36, bestObs.y + bestObs.h * 0.5 + CHAR_RADIUS + 26)
          : Math.max(36, bestObs.y - bestObs.h * 0.5 - CHAR_RADIUS - 26);
        ch.aiState = 'COVER_PACK';
      } else {
        const spot = pickSpreadOpenSpot(ch, spectateBoost);
        ch.aiGoalX = spot.x;
        ch.aiGoalY = spot.y;
        ch.aiState = 'ROAM';
      }
    }

    const distToGoal = Math.hypot(ch.aiGoalX - ch.x, ch.aiGoalY - ch.y);
    // Guarantee AI starts packing once arrived OR after seeking for 1.6s (never wanders/stalls forever!)
    if (
      distToGoal < 28 ||
      ch.aiSeekTimer > 1.6 ||
      (ch.aiState === 'ROAM' && distToGoal < 58 && Math.random() < 0.1 + cfg.stage * 0.005)
    ) {
      ch.isPacking = true;
      ch.packing = 0;
      ch.aiSeekTimer = 0;
    } else {
      steerTowardSmooth(ch, ch.aiGoalX, ch.aiGoalY, cfg.moveSpeed, dt);
    }
  }

  function findIncomingThreat(ch, maxDist) {
    let best = null;
    for (let i = 0; i < snowballs.length; i++) {
      const sb = snowballs[i];
      if (sb.team === ch.team) continue;
      const dx = ch.x - sb.x;
      const dy = ch.y - sb.y;
      const dist = Math.hypot(dx, dy);
      if (dist > maxDist) continue;
      const speedSq = sb.vx * sb.vx + sb.vy * sb.vy;
      if (speedSq < 1) continue;
      const ttc = (dx * sb.vx + dy * sb.vy) / speedSq;
      if (ttc <= 0 || ttc > 1.1) continue;
      const closestX = sb.x + sb.vx * ttc;
      const closestY = sb.y + sb.vy * ttc;
      const missDist = Math.hypot(ch.x - closestX, ch.y - closestY);
      if (missDist < CHAR_RADIUS + SNOWBALL_RADIUS + 20) {
        if (!best || ttc < best.ttc) {
          best = { sb, ttc };
        }
      }
    }
    return best;
  }

  function pickBestTarget(ch, enemies, cfg) {
    // Always check if any enemy has a clear shot first (prevents stalling on blocked targets!)
    const clearEnemies = enemies.filter((e) => !isLineBlockedByObstacle(ch.x, ch.y, e.x, e.y));
    const pool = clearEnemies.length > 0 ? clearEnemies : enemies;

    if (cfg.stage < 8) {
      return pool[Math.floor(Math.random() * pool.length)];
    }
    let best = pool[0];
    let bestScore = -Infinity;
    pool.forEach((e) => {
      const d = Math.hypot(e.x - ch.x, e.y - ch.y);
      let score = -d;
      if (e.isPacking) score += 110;
      if (!isLineBlockedByObstacle(ch.x, ch.y, e.x, e.y)) score += 160;
      if (mode === 'SINGLE' && ch.team === 'B' && e.role === 'AI') {
        score += 38;
      }
      if (score > bestScore) { bestScore = score; best = e; }
    });
    return best;
  }

  function steerTowardSmooth(ch, gx, gy, speed, dt) {
    let dx = gx - ch.x;
    let dy = gy - ch.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 5) {
      moveCharacterSmooth(ch, 0, 0, speed, dt, 10);
      return;
    }
    dx /= dist;
    dy /= dist;

    // Tangential obstacle sliding avoidance (glides AROUND obstacles instead of freezing in equilibrium!)
    const activeObs = getActiveObstacles();
    activeObs.forEach((o) => {
      const halfW = o.w * 0.48;
      const halfH = o.h * 0.44;
      const closestX = Math.max(o.x - halfW, Math.min(ch.x, o.x + halfW));
      const closestY = Math.max(o.y - halfH, Math.min(ch.y, o.y + halfH));
      const odx = ch.x - closestX;
      const ody = ch.y - closestY;
      const od = Math.hypot(odx, ody);
      const padR = CHAR_RADIUS + 12;

      if (od > 0.1 && od < padR) {
        const nx = odx / od;
        const ny = ody / od;
        // Only slide if actually moving toward the obstacle
        const intoObs = -(dx * nx + dy * ny);
        if (intoObs > 0) {
          const strength = ((padR - od) / padR);
          // Push out gently + add strong perpendicular tangent slide toward goal side!
          const tx1 = -ny;
          const ty1 = nx;
          const dot1 = tx1 * dx + ty1 * dy;
          const sign = dot1 >= 0 ? 1 : -1;
          dx += nx * strength * 0.75 + (tx1 * sign) * strength * 1.45;
          dy += ny * strength * 0.75 + (ty1 * sign) * strength * 1.45;
        }
      }
    });

    const nLen = Math.hypot(dx, dy) || 1;
    const arrivalScale = Math.min(1, dist / 24);
    const spd = speed * Math.max(0.42, arrivalScale);
    moveCharacterSmooth(ch, (dx / nLen) * spd, (dy / nLen) * spd, speed, dt, 8.6);
  }

  // ==================== SMOOTH MOVEMENT & COLLISION PHYSICS ====================
  function getTerritoryBounds(team) {
    if (team === 'A') {
      return { minX: 30, maxX: W - 30, minY: MID_Y + 32, maxY: H - 32 };
    }
    return { minX: 30, maxX: W - 30, minY: 32, maxY: MID_Y - 32 };
  }

  function moveCharacterSmooth(ch, targetVx, targetVy, maxSpeed, dt, responsiveness = 12) {
    // Exponential velocity smoothing -> buttery curves and organic starts/stops!
    const alpha = 1 - Math.exp(-responsiveness * dt);
    ch.vx += (targetVx - ch.vx) * alpha;
    ch.vy += (targetVy - ch.vy) * alpha;

    if (Math.abs(ch.vx) < 1.5 && Math.abs(targetVx) < 1) ch.vx = 0;
    if (Math.abs(ch.vy) < 1.5 && Math.abs(targetVy) < 1) ch.vy = 0;

    ch.x += ch.vx * dt;
    ch.y += ch.vy * dt;

    // Clamp to own territory
    const b = getTerritoryBounds(ch.team);
    ch.x = Math.max(b.minX, Math.min(b.maxX, ch.x));
    ch.y = Math.max(b.minY, Math.min(b.maxY, ch.y));

    resolveCharObstacles(ch);

    // Smooth soft separation between living teammates (slightly tighter for 7~9 enemy squads)
    const teamCount = chars.filter((c) => c.team === ch.team && c.alive).length;
    const minSep = teamCount >= 7 ? CHAR_RADIUS * 1.72 : CHAR_RADIUS * 2.1;
    chars.forEach((other) => {
      if (other === ch || !other.alive || other.team !== ch.team) return;
      const dx = ch.x - other.x;
      const dy = ch.y - other.y;
      const d = Math.hypot(dx, dy);
      if (d > 0.1 && d < minSep) {
        const push = (minSep - d) * Math.min(0.45, dt * 10);
        ch.x += (dx / d) * push;
        ch.y += (dy / d) * push;
      }
    });

    ch.x = Math.max(b.minX, Math.min(b.maxX, ch.x));
    ch.y = Math.max(b.minY, Math.min(b.maxY, ch.y));

    updateCharAnimKinematics(ch, dt, maxSpeed);
  }

  function updateCharAnimKinematics(ch, dt, maxSpeed) {
    const speed = Math.hypot(ch.vx, ch.vy);
    const targetRatio = Math.min(1, speed / Math.max(80, maxSpeed));
    ch.speedRatio += (targetRatio - ch.speedRatio) * (1 - Math.exp(-12 * dt));

    // Smooth body lean & horizontal facing into turns
    const targetLean = Math.max(-0.18, Math.min(0.18, (ch.vx / Math.max(100, maxSpeed)) * 0.16));
    ch.lean += (targetLean - ch.lean) * (1 - Math.exp(-11 * dt));

    const targetFacing = Math.abs(ch.vx) > 14 ? Math.max(-1, Math.min(1, ch.vx / Math.max(85, maxSpeed))) : 0;
    ch.facingX += (targetFacing - ch.facingX) * (1 - Math.exp(-9 * dt));

    if (speed > 10) {
      ch.walkPhase += dt * (6.2 + speed * 0.056);
      if (Math.random() < dt * 7.5) {
        footprints.push({ x: ch.x + (Math.random() - 0.5) * 9, y: ch.y + 21, life: 1.4 });
        if (footprints.length > 75) footprints.shift();
      }
      // Lively heel snow dust puffs while running!
      if (speed > 44 && Math.random() < dt * (ch.role === 'PLAYER' ? 14 : 6)) {
        particles.push({
          x: ch.x - (ch.vx / speed) * 8 + (Math.random() - 0.5) * 10,
          y: ch.y + 20 + (Math.random() - 0.5) * 4,
          vx: -(ch.vx / speed) * (20 + Math.random() * 26) + (Math.random() - 0.5) * 18,
          vy: -14 - Math.random() * 18,
          g: 55,
          r: 2.4 + Math.random() * 2.4,
          color: '#eff8ff',
          life: 0.32,
          maxLife: 0.32
        });
      }
    }
  }

  function resolveCharObstacles(ch) {
    const activeObs = getActiveObstacles();
    activeObs.forEach((o) => {
      const halfW = o.w * 0.48;
      const halfH = o.h * 0.44;
      const closestX = Math.max(o.x - halfW, Math.min(ch.x, o.x + halfW));
      const closestY = Math.max(o.y - halfH, Math.min(ch.y, o.y + halfH));
      const dx = ch.x - closestX;
      const dy = ch.y - closestY;
      const dist = Math.hypot(dx, dy);
      if (dist < CHAR_RADIUS) {
        if (dist > 0.001) {
          const overlap = CHAR_RADIUS - dist;
          ch.x += (dx / dist) * overlap;
          ch.y += (dy / dist) * overlap;
        } else {
          ch.y += ch.team === 'A' ? halfH + CHAR_RADIUS : -(halfH + CHAR_RADIUS);
        }
      }
    });
  }

  function pointNearObstacle(px, py, o, pad) {
    return (
      px >= o.x - o.w * 0.48 - pad &&
      px <= o.x + o.w * 0.48 + pad &&
      py >= o.y - o.h * 0.44 - pad &&
      py <= o.y + o.h * 0.44 + pad
    );
  }

  function isLineBlockedByObstacle(x1, y1, x2, y2) {
    const activeObs = getActiveObstacles();
    if (activeObs.length === 0) return false;
    const steps = 14;
    for (let s = 1; s < steps; s++) {
      const f = s / steps;
      const px = x1 + (x2 - x1) * f;
      const py = y1 + (y2 - y1) * f;
      for (let i = 0; i < activeObs.length; i++) {
        if (pointNearObstacle(px, py, activeObs[i], SNOWBALL_RADIUS + 2)) {
          return true;
        }
      }
    }
    return false;
  }

  // ==================== ITEMS UPDATE & PICKUP ====================
  function updateItems(dt) {
    const t = window.SnowI18N ? window.SnowI18N.t : (k) => k;
    const localHero = getMyChar();

    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      if (it.fallOffset > 0) {
        it.fallOffset = Math.max(0, it.fallOffset - dt * 155);
        continue;
      }
      it.age += dt;

      // Check pickup: in BOTH Single and Multi, ONLY human-controlled players (role === 'PLAYER') can pick up items!
      // AIs move freely past items without ever picking them up.
      let pickedBy = null;
      for (let k = 0; k < chars.length; k++) {
        const ch = chars[k];
        if (!ch.alive || ch.team !== it.side || ch.role !== 'PLAYER') continue;
        if (Math.hypot(ch.x - it.x, ch.y - it.y) < CHAR_RADIUS + ITEM_RADIUS) {
          pickedBy = ch;
          break;
        }
      }

      if (pickedBy) {
        const isInv = it.type === 'invincible';
        if (isInv) {
          pickedBy.invincibleTimer = ITEM_DURATION;
          spawnBurst(pickedBy.x, pickedBy.y, '#ffd43b', 20);
        } else {
          pickedBy.rapidFireTimer = ITEM_DURATION;
          pickedBy.hasSnowball = true;
          pickedBy.isPacking = false;
          pickedBy.packing = 0;
          spawnBurst(pickedBy.x, pickedBy.y, '#38bdf8', 20);
        }

        if (window.SnowAudio.itemPickup) window.SnowAudio.itemPickup(isInv);
        if (pickedBy === localHero) {
          itemBannerText = isInv ? t('bannerGotInvincible') : t('bannerGotRapid');
          itemBannerTimer = 2.2;
        }
        items.splice(i, 1);
      }
    }
  }

  // ==================== SNOWBALLS & EFFECTS ====================
  function throwSnowball(ch, targetX, targetY, speed) {
    ch.hasSnowball = false;
    ch.throwAnim = 1;

    const dx = targetX - ch.x;
    const dy = targetY - ch.y;
    const dist = Math.hypot(dx, dy) || 1;
    const ndx = dx / dist;
    const ndy = dy / dist;
    ch.throwDirX = ndx;
    ch.throwDirY = ndy;
    const vx = ndx * speed;
    const vy = ndy * speed;

    snowballs.push({
      id: nextSnowballId++,
      team: ch.team,
      x: ch.x + ndx * 20,
      y: ch.y + ndy * 20,
      vx,
      vy,
      life: 2.8,
      whizzed: false
    });

    // Crisp snow puff burst from throwing hand on release!
    for (let i = 0; i < 6; i++) {
      const spread = (Math.random() - 0.5) * 1.1;
      const cos = Math.cos(spread);
      const sin = Math.sin(spread);
      const rvx = (ndx * cos - ndy * sin) * (55 + Math.random() * 55);
      const rvy = (ndx * sin + ndy * cos) * (55 + Math.random() * 55);
      particles.push({
        x: ch.x + ndx * 16,
        y: ch.y + ndy * 16,
        vx: rvx,
        vy: rvy,
        g: 65,
        r: 2.2 + Math.random() * 2.2,
        color: i % 2 === 0 ? '#ffffff' : '#93d5ff',
        life: 0.28,
        maxLife: 0.28
      });
    }

    window.SnowAudio.throwSnow(ch === getMyChar(), ch.rapidFireTimer > 0);
  }

  function updateSnowballs(dt) {
    const activeObs = getActiveObstacles();

    for (let i = snowballs.length - 1; i >= 0; i--) {
      const sb = snowballs[i];
      sb.x += sb.vx * dt;
      sb.y += sb.vy * dt;
      sb.life -= dt;

      if (Math.random() < 0.45) {
        particles.push({
          x: sb.x + (Math.random() - 0.5) * 4,
          y: sb.y + (Math.random() - 0.5) * 4,
          vx: (Math.random() - 0.5) * 16,
          vy: (Math.random() - 0.5) * 16,
          g: 0,
          r: 2 + Math.random() * 2.2,
          color: 'rgba(255,255,255,0.85)',
          life: 0.22
        });
      }

      if (sb.x < -20 || sb.x > W + 20 || sb.y < -20 || sb.y > H + 20 || sb.life <= 0) {
        snowballs.splice(i, 1);
        continue;
      }

      // 1. Check Active Obstacles (vanish after 2:30!)
      let hitObs = false;
      for (let j = 0; j < activeObs.length; j++) {
        const o = activeObs[j];
        if (pointNearObstacle(sb.x, sb.y, o, SNOWBALL_RADIUS * 0.85)) {
          spawnBurst(sb.x, sb.y, '#e8f6ff', 12);
          window.SnowAudio.hitObstacle();
          snowballs.splice(i, 1);
          hitObs = true;
          break;
        }
      }
      if (hitObs) continue;

      // 2. Check Enemy Characters & Invincible Shield & Near-Miss Tension!
      if (matchEnded) continue;
      const localHero = getMyChar();
      const myTeam = isGuestView() ? 'B' : 'A';
      for (let k = 0; k < chars.length; k++) {
        const ch = chars[k];
        if (!ch.alive || ch.team === sb.team) continue;
        const d = Math.hypot(ch.x - sb.x, ch.y - sb.y);
        if (d < CHAR_RADIUS + SNOWBALL_RADIUS - 1) {
          if (ch.invincibleTimer > 0) {
            // Invincible Shield blocks the snowball harmlessly!
            spawnBurst(sb.x, sb.y, '#ffd43b', 16);
            spawnBurst(sb.x, sb.y, '#ffffff', 8);
            spawnPopText(ch.x, ch.y - 26, '🛡️ BLOCK!', '#fbbf24', '#713f12');
            if (window.SnowAudio.shieldBlock) window.SnowAudio.shieldBlock();
            snowballs.splice(i, 1);
            break;
          }
          ch.alive = false;
          ch.hasSnowball = false;
          ch.isPacking = false;
          spawnBurst(ch.x, ch.y, '#ffffff', 22);
          spawnBurst(ch.x, ch.y - 6, ch.team === myTeam ? '#ff8fab' : '#74c0fc', 11);
          const isEnemyHit = ch.team !== myTeam;
          if (isEnemyHit) {
            const nowMs = Date.now();
            enemyKoStreak = (nowMs - lastKoTimeMs <= 4200) ? enemyKoStreak + 1 : 1;
            lastKoTimeMs = nowMs;
            const koTxt = enemyKoStreak >= 2 ? `🔥 ${enemyKoStreak}x KO!` : '💥 KO!';
            spawnPopText(ch.x, ch.y - 24, koTxt, enemyKoStreak >= 2 ? '#fbbf24' : '#38bdf8', '#0f294a');
            triggerScreenShake(enemyKoStreak >= 2 ? 4.5 : 3.0, 0.16);
          } else if (ch === localHero) {
            spawnPopText(ch.x, ch.y - 24, '💫 OUT!', '#ff5964', '#4a0d19');
            triggerScreenShake(6.0, 0.26);
          } else {
            spawnPopText(ch.x, ch.y - 24, '❄️ OUT', '#ff8fab', '#4a0d19');
          }
          window.SnowAudio.hitChar(isEnemyHit, ch === localHero, enemyKoStreak);
          // Clutch 1-vs-N alert when the user becomes the last survivor on their team!
          if (!isEnemyHit && ch !== localHero && localHero && localHero.alive && !lastHeroAlerted) {
            const remainAlly = chars.filter((c) => c.team === myTeam && c.alive).length;
            if (remainAlly === 1) {
              lastHeroAlerted = true;
              if (window.SnowAudio.lastHeroStanding) window.SnowAudio.lastHeroStanding();
              if (window.SnowAudio.setBgmIntensity && !obstaclesCleared) window.SnowAudio.setBgmIntensity(1);
            }
          }
          snowballs.splice(i, 1);
          emitHud();
          break;
        } else if (ch === localHero && !sb.whizzed && d < CHAR_RADIUS + SNOWBALL_RADIUS + 26) {
          sb.whizzed = true;
          if (window.SnowAudio.nearMiss) window.SnowAudio.nearMiss();
        }
      }
    }
  }

  function triggerScreenShake(mag = 3.5, dur = 0.16) {
    if (mag >= screenShakeMag || screenShakeTimer <= 0) {
      screenShakeMag = mag;
      screenShakeTimer = dur;
    }
  }

  function spawnPopText(x, y, text, fillColor = '#38bdf8', strokeColor = '#152b4a') {
    popTexts.push({
      x,
      y,
      vy: isGuestView() ? 36 : -36,
      text,
      fillColor,
      strokeColor,
      life: 0.95,
      maxLife: 0.95
    });
  }

  function spawnBurst(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 145;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 20,
        g: 160,
        r: 2.5 + Math.random() * 3.8,
        color,
        life: 0.35 + Math.random() * 0.34
      });
    }
  }

  // ==================== HUD UPDATE ====================
  function emitHud() {
    if (!callbacks.onHudUpdate) return;
    const teamA = chars.filter((c) => c.team === 'A');
    const teamB = chars.filter((c) => c.team === 'B');
    const aliveA = teamA.filter((c) => c.alive).length;
    const aliveB = teamB.filter((c) => c.alive).length;
    const myAlive = isGuestView() ? aliveB : aliveA;
    const myTotal = isGuestView() ? teamB.length : teamA.length;
    const enemyAlive = isGuestView() ? aliveA : aliveB;
    const enemyTotal = isGuestView() ? teamA.length : teamB.length;
    callbacks.onHudUpdate({
      timeLeft: Math.ceil(timeLeft),
      myAlive,
      myTotal,
      enemyAlive,
      enemyTotal
    });
  }

  // ==================== RENDERING ====================
  function worldToScreenY(wy) {
    return isGuestView() ? H - wy : wy;
  }

  function render() {
    if (!ctx) return;

    ctx.save();
    if (screenShakeTimer > 0) {
      const sMag = screenShakeMag * Math.min(1, screenShakeTimer * 5);
      ctx.translate((Math.random() - 0.5) * 2 * sMag, (Math.random() - 0.5) * 2 * sMag);
    }

    // 1. Crisp Snowy Winter Ground
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#d8efff');
    bgGrad.addColorStop(0.49, '#edf8ff');
    bgGrad.addColorStop(0.51, '#f3faff');
    bgGrad.addColorStop(1, '#dff1ff');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Soft snowdrifts
    ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
    ctx.beginPath();
    ctx.ellipse(90, 120, 110, 42, -0.1, 0, Math.PI * 2);
    ctx.ellipse(450, 260, 120, 48, 0.12, 0, Math.PI * 2);
    ctx.ellipse(110, 620, 130, 50, 0.1, 0, Math.PI * 2);
    ctx.ellipse(430, 720, 115, 44, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Territory subtle tint
    ctx.fillStyle = 'rgba(255, 107, 152, 0.045)';
    ctx.fillRect(0, 0, W, MID_Y);
    ctx.fillStyle = 'rgba(45, 156, 255, 0.045)';
    ctx.fillRect(0, MID_Y, W, H - MID_Y);

    // Final 30s Showdown pulsing border glow!
    if (obstaclesCleared && !matchEnded) {
      const pulse = 0.22 + Math.sin(Date.now() * 0.008) * 0.12;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 75, 105, ${pulse})`;
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, W - 10, H - 10);
      ctx.restore();
    }

    // Footprints
    footprints.forEach((fp) => {
      ctx.fillStyle = `rgba(118, 168, 214, ${Math.min(0.28, fp.life * 0.2)})`;
      ctx.beginPath();
      ctx.ellipse(fp.x, worldToScreenY(fp.y), 4.8, 2.9, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Midline divider
    ctx.save();
    ctx.strokeStyle = obstaclesCleared ? 'rgba(255, 89, 100, 0.55)' : 'rgba(65, 138, 214, 0.45)';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(18, MID_Y);
    ctx.lineTo(W - 18, MID_Y);
    ctx.stroke();
    ctx.setLineDash([]);

    [14, W - 14].forEach((mx) => {
      ctx.fillStyle = '#ff6b98';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(mx, MID_Y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    const t = window.SnowI18N ? window.SnowI18N.t : (k) => k;
    ctx.font = '700 11px "Noto Sans KR", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(220, 75, 110, 0.46)';
    ctx.fillText(obstaclesCleared ? t('canvasEnemyShowdown') : t('canvasEnemyZone'), W - 18, MID_Y - 10);
    ctx.fillStyle = 'rgba(34, 118, 204, 0.48)';
    ctx.fillText(t('canvasMyZone'), W - 18, MID_Y + 20);
    ctx.restore();

    // Move destination ripple
    if (moveIndicator) {
      const p = 1 - moveIndicator.life / 0.45;
      ctx.save();
      ctx.strokeStyle = `rgba(45, 156, 255, ${(1 - p) * 0.7})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(moveIndicator.x, moveIndicator.y, 8 + p * 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Depth-sorted Obstacles & Characters (~1.2x enlarged!)
    const drawList = [];

    if (obstacleFadeAlpha > 0.01) {
      obstacles.forEach((obs) => {
        const sy = worldToScreenY(obs.y);
        drawList.push({
          sortY: sy + obs.h * 0.35,
          draw: () => window.SnowChars.drawObstacle(ctx, { ...obs, y: sy, alpha: obstacleFadeAlpha })
        });
      });
    }

    // Power-up items on snowfield
    items.forEach((it) => {
      const sy = worldToScreenY(it.y);
      drawList.push({
        sortY: sy + 12,
        draw: () => drawItemOrb(ctx, it, sy)
      });
    });

    const myTeam = isGuestView() ? 'B' : 'A';
    chars.forEach((ch) => {
      if (!ch.alive && ch.deadAlpha <= 0.01) return;
      const sy = worldToScreenY(ch.y);
      const isMe = ch === getMyChar();
      const isMySide = ch.team === myTeam;
      const spec = ch.role === 'PLAYER'
        ? window.SnowChars.getProtagonist(ch.gender)
        : (isMySide ? stageCharAllySpec : stageCharEnemySpec);

      const charScale = ch.role === 'PLAYER' ? 1.32 : 1.2;

      drawList.push({
        sortY: sy + 22,
        draw: () => {
          window.SnowChars.drawCharacter(ctx, ch.x, sy, {
            spec,
            scale: charScale,
            team: isMySide ? 'mine' : 'enemy',
            isPlayer: isMe,
            walkPhase: ch.walkPhase,
            speedRatio: ch.speedRatio,
            lean: ch.lean,
            facingX: ch.facingX || 0,
            packing: ch.packing,
            hasSnowball: ch.hasSnowball || ch.rapidFireTimer > 0,
            throwAnim: ch.throwAnim,
            throwDirX: ch.throwDirX || 0,
            throwDirY: isGuestView() ? -(ch.throwDirY || 1) : (ch.throwDirY || -1),
            deadAlpha: ch.deadAlpha
          });

          // Active Power-Up Auras & Countdowns!
          if (ch.alive) {
            if (ch.invincibleTimer > 0) {
              drawInvincibleAura(ctx, ch.x, sy, ch.invincibleTimer);
            }
            if (ch.rapidFireTimer > 0) {
              drawRapidFireAura(ctx, ch.x, sy, ch.rapidFireTimer, ch.invincibleTimer > 0);
            }
          }

          if (ch.alive && ch.packing > 0.02 && !ch.hasSnowball && ch.rapidFireTimer <= 0) {
            drawPackingRing(ctx, ch.x, sy, ch.packing, isMe);
          }

          if (isMe && ch.alive && (ch.hasSnowball || ch.rapidFireTimer > 0)) {
            const pulse = 0.72 + Math.sin(Date.now() * 0.012) * 0.28;
            const labelKey = ch.rapidFireTimer > 0 ? 'canvasRapidFire' : 'canvasReadyThrow';
            const readyLabel = window.SnowI18N ? window.SnowI18N.t(labelKey) : '❄️ 던지기 준비!';
            ctx.save();
            ctx.font = '800 11.5px "Noto Sans KR", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = ch.rapidFireTimer > 0
              ? `rgba(14, 165, 233, ${pulse})`
              : `rgba(22, 110, 218, ${pulse})`;
            ctx.fillText(readyLabel, ch.x, sy + 44);
            ctx.restore();
          } else if (isMe && ch.alive && noSnowHintTimer > 0 && ch.packing <= 0.02) {
            const alpha = Math.min(1, noSnowHintTimer * 1.6);
            const hintLbl = window.SnowI18N ? window.SnowI18N.t('canvasNeedPack') : '❄️ 길게 눌러 눈 뭉치기!';
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.font = '800 11px "Noto Sans KR", sans-serif';
            ctx.textAlign = 'center';
            const tw = ctx.measureText(hintLbl).width + 14;
            ctx.fillStyle = 'rgba(21, 43, 74, 0.86)';
            ctx.beginPath();
            ctx.roundRect(ch.x - tw / 2, sy + 32, tw, 20, 10);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.fillText(hintLbl, ch.x, sy + 45.5);
            ctx.restore();
          }
        }
      });
    });

    drawList.sort((a, b) => a.sortY - b.sortY);
    drawList.forEach((item) => item.draw());

    // 3. Flying Snowballs (with subtle ice-comet motion trail for crystal-clear dodge tracking!)
    snowballs.forEach((sb) => {
      const sy = worldToScreenY(sb.y);
      const isMineTeam = sb.team === myTeam;
      const spd = Math.hypot(sb.vx, sb.vy) || 1;
      const dirX = sb.vx / spd;
      const dirY = (isGuestView() ? -sb.vy : sb.vy) / spd;
      ctx.save();
      for (let tIdx = 1; tIdx <= 2; tIdx++) {
        ctx.fillStyle = isMineTeam
          ? `rgba(116, 192, 252, ${0.34 - tIdx * 0.11})`
          : `rgba(255, 117, 143, ${0.36 - tIdx * 0.11})`;
        ctx.beginPath();
        ctx.arc(sb.x - dirX * (tIdx * 8.5), sy - dirY * (tIdx * 8.5), SNOWBALL_RADIUS * (1 - tIdx * 0.22), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = 'rgba(26, 65, 112, 0.16)';
      ctx.beginPath();
      ctx.ellipse(sb.x, sy + 15, SNOWBALL_RADIUS * 0.85, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      const grad = ctx.createRadialGradient(sb.x - 3, sy - 3, 1.5, sb.x, sy, SNOWBALL_RADIUS);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.7, isMineTeam ? '#dff2ff' : '#ffe3ec');
      grad.addColorStop(1, isMineTeam ? '#74c0fc' : '#ff8fab');
      ctx.fillStyle = grad;
      ctx.strokeStyle = isMineTeam ? '#2b8eff' : '#ff4d6d';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(sb.x, sy, SNOWBALL_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // 4. Particles & Floating Combat Pop-Text (KO! / BLOCK!)
    particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2.2));
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, worldToScreenY(p.y), p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    popTexts.forEach((pt) => {
      const sy = worldToScreenY(pt.y);
      const prog = 1 - pt.life / pt.maxLife;
      const scalePop = prog < 0.18 ? (0.7 + (prog / 0.18) * 0.45) : (1.15 - Math.min(0.15, (prog - 0.18) * 0.3));
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, pt.life * 2.1));
      ctx.translate(pt.x, sy);
      ctx.scale(scalePop, scalePop);
      ctx.font = '900 15px "Jua", "Noto Sans KR", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = pt.strokeColor;
      ctx.strokeText(pt.text, 0, 0);
      ctx.fillStyle = pt.fillColor;
      ctx.fillText(pt.text, 0, 0);
      ctx.restore();
    });

    // 5. Gentle Falling Snowflakes
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    snowFlakes.forEach((f) => {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
    ctx.restore();
  }

  function drawItemOrb(ctx, it, sy) {
    const isInv = it.type === 'invincible';
    const now = Date.now();
    const bob = Math.sin(now * 0.006 + it.id) * 4.5;
    const drawY = sy - it.fallOffset + bob;

    ctx.save();
    // Ground target shadow (stays on snowfield while item drops in!)
    const shadowScale = Math.max(0.35, 1 - it.fallOffset / 150);
    ctx.fillStyle = isInv ? 'rgba(255, 183, 3, 0.28)' : 'rgba(14, 165, 233, 0.28)';
    ctx.beginPath();
    ctx.ellipse(it.x, sy + 16, 18 * shadowScale, 7 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cute mini parachute while falling
    if (it.fallOffset > 4) {
      ctx.strokeStyle = 'rgba(80, 110, 145, 0.6)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(it.x - 14, drawY - 22); ctx.lineTo(it.x - 4, drawY - 6);
      ctx.moveTo(it.x + 14, drawY - 22); ctx.lineTo(it.x + 4, drawY - 6);
      ctx.stroke();
      ctx.fillStyle = isInv ? '#ffd43b' : '#38bdf8';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(it.x, drawY - 22, 15, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Outer radiant pulse halo
    const pulse = 0.88 + Math.sin(now * 0.009) * 0.14;
    const halo = ctx.createRadialGradient(it.x, drawY, 4, it.x, drawY, 27 * pulse);
    if (isInv) {
      halo.addColorStop(0, 'rgba(255, 230, 100, 0.72)');
      halo.addColorStop(1, 'rgba(255, 183, 3, 0)');
    } else {
      halo.addColorStop(0, 'rgba(100, 225, 255, 0.75)');
      halo.addColorStop(1, 'rgba(56, 189, 248, 0)');
    }
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(it.x, drawY, 27 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Glossy orb core
    const orbGrad = ctx.createRadialGradient(it.x - 5, drawY - 5, 2, it.x, drawY, ITEM_RADIUS);
    if (isInv) {
      orbGrad.addColorStop(0, '#fff9db');
      orbGrad.addColorStop(0.55, '#ffd43b');
      orbGrad.addColorStop(1, '#f59f00');
    } else {
      orbGrad.addColorStop(0, '#e0f7ff');
      orbGrad.addColorStop(0.55, '#38bdf8');
      orbGrad.addColorStop(1, '#6366f1');
    }
    ctx.fillStyle = orbGrad;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(it.x, drawY, ITEM_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Crisp icon inside orb
    ctx.font = '18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isInv ? '⭐' : '⚡', it.x, drawY + 1);

    // Compact pill label below orb
    const t = window.SnowI18N ? window.SnowI18N.t : (k) => k;
    const lbl = isInv ? t('itemInvincibleShort') : t('itemRapidShort');
    ctx.font = '800 9.5px "Noto Sans KR", sans-serif';
    const tw = ctx.measureText(lbl).width + 10;
    ctx.fillStyle = isInv ? 'rgba(180, 100, 0, 0.88)' : 'rgba(29, 78, 216, 0.88)';
    ctx.beginPath();
    ctx.roundRect(it.x - tw / 2, drawY + 20, tw, 14, 7);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(lbl, it.x, drawY + 27.5);
    ctx.restore();
  }

  function drawInvincibleAura(ctx, x, y, timeRem) {
    const now = Date.now();
    const blink = timeRem < 1.5 && Math.floor(now / 120) % 2 === 0 ? 0.45 : 1;
    ctx.save();
    ctx.globalAlpha = blink;
    // Shimmering Golden Shield Bubble
    const grad = ctx.createRadialGradient(x, y - 4, 14, x, y - 4, 38);
    grad.addColorStop(0, 'rgba(255, 232, 120, 0.08)');
    grad.addColorStop(0.78, 'rgba(255, 212, 59, 0.28)');
    grad.addColorStop(1, 'rgba(255, 183, 3, 0.62)');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#ffd43b';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(x, y - 4, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 2 orbiting gold stars
    for (let i = 0; i < 2; i++) {
      const a = now * 0.005 + i * Math.PI;
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * 36, y - 4 + Math.sin(a) * 36, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Countdown pill
    ctx.fillStyle = 'rgba(180, 100, 0, 0.9)';
    ctx.beginPath();
    ctx.roundRect(x - 20, y - 50, 40, 14, 7);
    ctx.fill();
    ctx.fillStyle = '#fff9db';
    ctx.font = '900 9.5px "Noto Sans KR", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`⭐ ${Math.ceil(timeRem)}s`, x, y - 43);
    ctx.restore();
  }

  function drawRapidFireAura(ctx, x, y, timeRem, stackAboveInv = false) {
    const now = Date.now();
    const blink = timeRem < 1.5 && Math.floor(now / 120) % 2 === 0 ? 0.45 : 1;
    ctx.save();
    ctx.globalAlpha = blink;
    // Electric Cyan-Blue Dashed Turbo Ring
    ctx.translate(x, y - 2);
    ctx.rotate(now * 0.004);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.8;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Countdown pill (neatly stacked above shield badge if both buffs are active!)
    ctx.save();
    ctx.globalAlpha = blink;
    const badgeY = stackAboveInv ? y - 66 : y - 50;
    ctx.fillStyle = 'rgba(29, 78, 216, 0.9)';
    ctx.beginPath();
    ctx.roundRect(x - 20, badgeY, 40, 14, 7);
    ctx.fill();
    ctx.fillStyle = '#e0f7ff';
    ctx.font = '900 9.5px "Noto Sans KR", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`⚡ ${Math.ceil(timeRem)}s`, x, badgeY + 7);
    ctx.restore();
  }

  function drawPackingRing(ctx, x, y, progress, highlight) {
    ctx.save();
    const r = 34;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, progress));
    ctx.strokeStyle = highlight ? '#ffb703' : '#74c0fc';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  return {
    W,
    H,
    MATCH_DURATION,
    FINAL_SHOWDOWN_SEC,
    ITEM_DROP_CHANCE,
    ITEM_DURATION,
    toBaseStage,
    getEnemyCountForStage,
    getAiConfig,
    getSingleAllyAiConfig,
    computeThrowTargetTowardOpponent,
    init,
    handleResize,
    startMatch,
    stop,
    applyGuestInputFromNetwork,
    applyHostSnapshot
  };
})();
