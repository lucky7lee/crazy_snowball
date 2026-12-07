/**
 * Crazy Snowball — 3:3 Real-Time Snowball Arena Engine
 * Supports:
 * - Single Mode: 3 Enemy AI vs 2 Allied AI + 1 Player (all 5 AIs share identical AI difficulty!)
 * - Multi Mode: Host-Authoritative 3:3 (Host 1+2AI vs Guest 1+2AI) with vertical mirroring for Guest
 * - Random 1~2 cover obstacles per side that shatter snowballs & protect characters
 * - 3-minute timer & alive-count tiebreaker
 * - Full PC (Keyboard Arrows/WASD + Right-Click Hold + Left-Click Move/Throw) & Touch support
 */
window.SnowEngine = (() => {
  const W = 540;
  const H = 820;
  const MID_Y = H / 2; // 410
  const MATCH_DURATION = 180; // 3 minutes
  const CHAR_RADIUS = 19;
  const SNOWBALL_RADIUS = 8.5;
  const PLAYER_SPEED = 225;
  const PLAYER_PACK_TIME = 0.54; // seconds to pack a snowball
  const PLAYER_THROW_SPEED = 560;

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let lastTs = 0;

  // Engine mode & callbacks
  let running = false;
  let matchEnded = false;
  let endDelayTimer = 0;
  let pendingOutcome = null; // { winnerTeam: 'A'|'B'|'draw', reason: 'ko'|'time' }
  let mode = 'SINGLE'; // 'SINGLE' | 'MULTI_HOST' | 'MULTI_GUEST'
  let stageNum = 1;
  let aiConfig = null;
  let timeLeft = MATCH_DURATION;
  let startCountdown = 0; // brief 1.6s "READY -> START!" intro

  let callbacks = {
    onHudUpdate: null,
    onMatchEnd: null,
    onBanner: null,
    onGuestInput: null,
    onHostSync: null
  };

  // Entities (always stored in canonical Host world space: Team A = bottom, Team B = top)
  let chars = []; // 6 characters: indices 0..2 Team A, 3..5 Team B
  let obstacles = [];
  let snowballs = [];
  let particles = [];
  let footprints = [];
  let snowFlakes = [];
  let moveIndicator = null; // { x, y, life }
  let nextSnowballId = 1;
  let lastSyncSentAt = 0;
  let lastGuestInputAt = 0;

  // Visual specs
  let hostGender = 'male';
  let guestGender = 'female';
  let stageCharSpec = null;

  // Local player input state (in canonical world coords)
  const keys = { up: false, down: false, left: false, right: false, space: false };
  const localInput = {
    moveTarget: null, // { x, y }
    packing: false,
    throwTarget: null // one-shot { x, y }
  };

  // Remote Guest input state (used on MULTI_HOST)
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

  // ==================== AI DIFFICULTY CURVE (Stages 1 ~ 30) ====================
  // All 5 AIs in single mode (and all 4 AIs in multi mode) use the EXACT same parameters!
  function getAiConfig(stage) {
    const s = Math.max(1, Math.min(30, Number(stage) || 1));
    const t = (s - 1) / 29; // 0.0 -> 1.0
    // Smooth curve with strong climb into Stage 20+ (challenging) and Stage 30 (supreme!)
    const curve = Math.pow(t, 0.82);
    const eliteBoost = s >= 20 ? 0.18 + Math.pow((s - 20) / 10, 1.15) * 0.82 : 0;

    return {
      stage: s,
      moveSpeed: 112 + curve * 96 + eliteBoost * 42,                  // S1:112, S20:201, S30:250
      packTime: Math.max(0.34, 1.18 - curve * 0.58 - eliteBoost * 0.26), // S1:1.18, S20:0.57, S30:0.34
      throwSpeed: 365 + curve * 170 + eliteBoost * 105,               // S1:365, S20:540, S30:640
      aimSpread: Math.max(0.012, 0.30 - curve * 0.21 - eliteBoost * 0.078), // S1:0.30, S20:0.075, S30:0.012
      leadFactor: Math.min(1.0, 0.05 + curve * 0.68 + eliteBoost * 0.27),   // S1:0.05, S20:0.75, S30:1.00
      dodgeSkill: Math.min(0.98, 0.14 + curve * 0.56 + eliteBoost * 0.28),  // S1:0.14, S20:0.73, S30:0.98
      dodgeDetectDist: 145 + curve * 125 + eliteBoost * 80,           // S1:145, S20:275, S30:350
      coverSkill: Math.min(0.96, 0.12 + curve * 0.58 + eliteBoost * 0.26),  // S1:0.12, S20:0.72, S30:0.96
      thinkInterval: Math.max(0.10, 0.56 - curve * 0.34 - eliteBoost * 0.12),
      postThrowCooldown: Math.max(0.16, 1.35 - curve * 0.88 - eliteBoost * 0.31),
      losCheck: s >= 8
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
      const count = Math.random() < 0.38 ? 1 : 2; // 1~2 random obstacles per side!
      const usedX = [];
      for (let i = 0; i < count; i++) {
        const type = types[Math.floor(Math.random() * types.length)];
        const isWide = type === 'snow_wall' || type === 'log_fence' || type === 'igloo';
        const w = isWide ? 82 + Math.random() * 20 : 54 + Math.random() * 10;
        const h = isWide ? 36 + Math.random() * 6 : 48 + Math.random() * 8;

        let x = W / 2;
        if (count === 1) {
          x = 135 + Math.random() * (W - 270);
        } else {
          // Left slot or Right slot with natural variation
          const base = i === 0 ? 125 : W - 125;
          x = base + (Math.random() - 0.5) * 95;
          // Ensure comfortable gap between the 2 obstacles
          if (usedX.length > 0 && Math.abs(x - usedX[0]) < 155) {
            x = usedX[0] < W / 2 ? usedX[0] + 175 : usedX[0] - 175;
          }
          x = Math.max(76, Math.min(W - 76, x));
        }
        usedX.push(x);

        const yOffset = 105 + Math.random() * 78;
        const y = isTop ? MID_Y - yOffset : MID_Y + yOffset;
        list.push({ id: list.length + 1, x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), type });
      }
    };

    makeSide(true);
    makeSide(false);
    return list;
  }

  // ==================== START MATCH ====================
  function createChar(id, team, role, x, y, gender = null) {
    return {
      id,
      team,        // 'A' (bottom canonical) | 'B' (top canonical)
      role,        // 'PLAYER' | 'AI'
      gender,
      x,
      y,
      vx: 0,
      vy: 0,
      alive: true,
      deadAlpha: 1,
      hasSnowball: false,
      packing: 0,  // 0..1 progress
      isPacking: false,
      throwAnim: 0,
      walkPhase: Math.random() * Math.PI * 2,
      // AI internal state
      aiGoalX: x,
      aiGoalY: y,
      aiThinkTimer: 0.2 + Math.random() * 0.4,
      aiCooldown: 0.5 + Math.random() * 0.7,
      aiState: 'ROAM', // 'ROAM' | 'COVER_PACK' | 'PEEK_ATTACK' | 'DODGE'
      aiPackSoundTick: 0
    };
  }

  function startMatch(options) {
    stop();
    mode = options.mode || 'SINGLE';
    stageNum = options.stage || 1;
    hostGender = options.hostGender || 'male';
    guestGender = options.guestGender || 'female';
    stageCharSpec = window.SnowChars.getStageChar(stageNum);
    aiConfig = getAiConfig(mode === 'SINGLE' ? stageNum : 13); // Balanced lively AI for Multi!

    timeLeft = MATCH_DURATION;
    startCountdown = 1.5;
    matchEnded = false;
    pendingOutcome = null;
    endDelayTimer = 0;
    snowballs = [];
    particles = [];
    footprints = [];
    moveIndicator = null;
    nextSnowballId = 1;

    resetInputs();

    // Obstacles: Host/Single generates randomly; Guest receives from Host
    obstacles = options.obstacles ? options.obstacles.map((o) => ({ ...o })) : generateRandomObstacles();

    // 6 Characters:
    // Team A (Bottom canonical): [0]=Host/Single Player, [1]=AI, [2]=AI
    // Team B (Top canonical): [3]=Guest Player (Multi) or AI (Single), [4]=AI, [5]=AI
    chars = [
      createChar('A0', 'A', 'PLAYER', W * 0.5, H - 90, hostGender),
      createChar('A1', 'A', 'AI',     W * 0.22, H - 120),
      createChar('A2', 'A', 'AI',     W * 0.78, H - 120),
      createChar('B0', 'B', mode === 'SINGLE' ? 'AI' : 'PLAYER', W * 0.5, 90, mode === 'SINGLE' ? null : guestGender),
      createChar('B1', 'B', 'AI',     W * 0.22, 120),
      createChar('B2', 'B', 'AI',     W * 0.78, 120)
    ];

    // Push any character out if somehow overlapping an obstacle
    chars.forEach(resolveCharObstacles);

    running = true;
    handleResize();
    emitHud();
    if (callbacks.onBanner) callbacks.onBanner('❄️ 눈싸움 시작 준비! ❄️');

    lastTs = performance.now();
    rafId = requestAnimationFrame(loop);

    return { obstacles };
  }

  function stop() {
    running = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    clearPointerTimer();
    resetInputs();
    if (callbacks.onBanner) callbacks.onBanner('');
  }

  function resetInputs() {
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

  function bindInputEvents() {
    if (!canvas) return;

    // Disable right-click context menu on the snowfield
    canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
    });

    // Keyboard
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
      keys.up = keys.down = keys.left = keys.right = keys.space = false;
      localInput.packing = false;
    });

    // Unified Pointer Events (works seamlessly for Mouse & Touch!)
    canvas.addEventListener('pointerdown', (e) => {
      if (!running || matchEnded) return;
      window.SnowAudio.init();
      e.preventDefault();

      const pos = screenToWorld(e.clientX, e.clientY);
      const myChar = getMyChar();
      if (!myChar || !myChar.alive) return;

      const isMouse = e.pointerType === 'mouse';
      const isRightBtn = isMouse && e.button === 2;

      // Case 1: Desktop Right-Click Hold -> Pack Snowball!
      if (isRightBtn) {
        pointerState.active = true;
        pointerState.pointerId = e.pointerId;
        pointerState.isRightButton = true;
        localInput.packing = true;
        localInput.moveTarget = null;
        try { canvas.setPointerCapture(e.pointerId); } catch {}
        return;
      }

      // Case 2: Left-Click or Touch on OPPONENT side (top half on screen)
      if (pos.sy < MID_Y) {
        if (myChar.hasSnowball) {
          // Throw snowball directly at tapped/clicked target!
          localInput.throwTarget = { x: pos.wx, y: pos.wy };
          localInput.packing = false;
          if (isGuestView() && callbacks.onGuestInput) {
            callbacks.onGuestInput(buildGuestInputPacket(true));
          }
          return;
        }
        // If touch (mobile) and NOT holding snowball, allow long-press anywhere to pack!
        if (!isMouse) {
          startTouchHoldWatch(e, pos);
        }
        return;
      }

      // Case 3: Left-Click or Touch on MY side (bottom half on screen)
      if (isMouse) {
        // Desktop left click/drag moves player cleanly in own half
        pointerState.active = true;
        pointerState.pointerId = e.pointerId;
        pointerState.isRightButton = false;
        localInput.packing = false;
        setLocalMoveTarget(pos.wx, pos.wy, pos.sx, pos.sy);
        try { canvas.setPointerCapture(e.pointerId); } catch {}
      } else {
        // Touch: tap/drag moves; holding still (~200ms) packs a snowball!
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
      if (e.pointerType === 'mouse') {
        if (pos.sy >= MID_Y) {
          setLocalMoveTarget(pos.wx, pos.wy, pos.sx, pos.sy);
        }
      } else {
        // Touch drag
        if (!pointerState.isLongPressPacking && dist > 16) {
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
        // Quick tap on own snowfield -> move there!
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
    let dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    // In Guest view, screen UP is canonical DOWN (+y)
    let dy = (keys.up ? 1 : 0) - (keys.down ? 1 : 0);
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
      c: chars.map((ch) => [
        Math.round(ch.x),
        Math.round(ch.y),
        ch.alive ? 1 : 0,
        Math.round(ch.deadAlpha * 100),
        ch.hasSnowball ? 1 : 0,
        Math.round(ch.packing * 100),
        Math.round(ch.throwAnim * 100)
      ]),
      s: snowballs.map((sb) => [
        sb.id,
        sb.team === 'A' ? 0 : 1,
        Math.round(sb.x),
        Math.round(sb.y),
        Math.round(sb.vx),
        Math.round(sb.vy)
      ])
    };
  }

  function applyHostSnapshot(snap) {
    if (!snap || mode !== 'MULTI_GUEST') return;
    timeLeft = snap.t;
    startCountdown = snap.sc;

    if (Array.isArray(snap.c) && snap.c.length === chars.length) {
      snap.c.forEach((arr, idx) => {
        const ch = chars[idx];
        const prevAlive = ch.alive;
        const prevHas = ch.hasSnowball;
        const nx = arr[0];
        const ny = arr[1];
        ch.vx = (nx - ch.x) * 14;
        ch.vy = (ny - ch.y) * 14;
        // Smooth blend on Guest (faster snap if far)
        const dist = Math.hypot(nx - ch.x, ny - ch.y);
        const lerp = dist > 60 ? 1 : 0.45;
        ch.x += (nx - ch.x) * lerp;
        ch.y += (ny - ch.y) * lerp;
        ch.alive = arr[2] === 1;
        ch.deadAlpha = arr[3] / 100;
        ch.hasSnowball = arr[4] === 1;
        ch.packing = arr[5] / 100;
        ch.throwAnim = arr[6] / 100;

        if (prevAlive && !ch.alive) {
          spawnBurst(ch.x, ch.y, '#ffffff', 16);
          window.SnowAudio.hitChar();
        }
        if (!prevHas && ch.hasSnowball && idx === 3) {
          window.SnowAudio.snowReady();
        }
      });
    }

    if (Array.isArray(snap.s)) {
      const incomingIds = new Set(snap.s.map((a) => a[0]));
      // Spawn snow puff where old snowballs disappeared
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

    emitHud();
  }

  // ==================== MAIN SIMULATION LOOP ====================
  function loop(ts) {
    if (!running) return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    updateAmbient(dt);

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
      p.vy += p.g * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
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

  function updateGuestClient(dt, ts) {
    // Clear moveTarget on Guest once arrived or when using keyboard arrows
    const myChar = chars[3];
    if (keys.up || keys.down || keys.left || keys.right) {
      localInput.moveTarget = null;
    } else if (myChar && localInput.moveTarget) {
      if (Math.hypot(localInput.moveTarget.x - myChar.x, localInput.moveTarget.y - myChar.y) < 14) {
        localInput.moveTarget = null;
      }
    }

    // Predict local guest movement lightly & animate snowballs between host snapshots
    if (startCountdown > 0) {
      if (callbacks.onBanner) {
        callbacks.onBanner(startCountdown > 0.5 ? '❄️ 눈싸움 시작 준비! ❄️' : '🎯 START! 🎯');
      }
    } else {
      if (myChar && !myChar.alive && !matchEnded) {
        if (callbacks.onBanner) callbacks.onBanner('💫 탈락! 아군 AI 응원 중...');
      } else if (callbacks.onBanner) {
        callbacks.onBanner('');
      }
    }

    // Extrapolate snowballs smoothly between snapshots
    snowballs.forEach((sb) => {
      sb.x += sb.vx * dt;
      sb.y += sb.vy * dt;
    });

    chars.forEach((ch) => {
      if (Math.hypot(ch.vx, ch.vy) > 12) {
        ch.walkPhase += dt * 11;
      }
    });

    // Send Guest input to Host at ~18Hz
    if (ts - lastGuestInputAt >= 55 && callbacks.onGuestInput) {
      lastGuestInputAt = ts;
      const hasThrow = Boolean(localInput.throwTarget);
      callbacks.onGuestInput(buildGuestInputPacket(hasThrow));
    }
  }

  function updateAuthoritative(dt, ts) {
    if (startCountdown > 0) {
      startCountdown = Math.max(0, startCountdown - dt);
      if (callbacks.onBanner) {
        if (startCountdown > 0.45) callbacks.onBanner('❄️ 눈싸움 시작 준비! ❄️');
        else if (startCountdown > 0) callbacks.onBanner('🎯 START! 🎯');
        else callbacks.onBanner('');
      }
      if (mode === 'MULTI_HOST' && ts - lastSyncSentAt >= 60 && callbacks.onHostSync) {
        lastSyncSentAt = ts;
        callbacks.onHostSync(exportStateSnapshot());
      }
      return;
    }

    if (!matchEnded) {
      const prevSec = Math.ceil(timeLeft);
      timeLeft = Math.max(0, timeLeft - dt);
      const curSec = Math.ceil(timeLeft);
      if (curSec !== prevSec) {
        emitHud();
        if (curSec <= 10 && curSec > 0) {
          window.SnowAudio.tick(curSec <= 5);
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
        ch.throwAnim = Math.max(0, ch.throwAnim - dt * 3.5);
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
        updateAiChar(ch, dt);
      }
    });

    // Update spectating banner if local player is eliminated while match continues
    if (!matchEnded) {
      const myChar = chars[0];
      if (!myChar.alive) {
        if (callbacks.onBanner) callbacks.onBanner('💫 탈락! 아군 AI 응원 중...');
      } else if (callbacks.onBanner) {
        callbacks.onBanner('');
      }
    }

    // Update Snowballs & Collisions
    updateSnowballs(dt);

    // Check Match End Conditions
    if (!matchEnded) {
      const aliveA = chars.slice(0, 3).filter((c) => c.alive).length;
      const aliveB = chars.slice(3, 6).filter((c) => c.alive).length;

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

    // Host broadcasts compact state snapshot at ~17Hz
    if (mode === 'MULTI_HOST' && ts - lastSyncSentAt >= 58 && callbacks.onHostSync) {
      lastSyncSentAt = ts;
      callbacks.onHostSync(exportStateSnapshot());
    }
  }

  function triggerEnd(winnerTeam, reason) {
    matchEnded = true;
    pendingOutcome = {
      winnerTeam,
      reason,
      aliveA: chars.slice(0, 3).filter((c) => c.alive).length,
      aliveB: chars.slice(3, 6).filter((c) => c.alive).length
    };
    endDelayTimer = 0.95;
    emitHud();
  }

  // ==================== HUMAN CHARACTER UPDATE ====================
  function updateHumanChar(ch, dt, inp, clearThrowFn, playLocalAudio) {
    // Handle Throw First
    if (inp.throwTarget && ch.hasSnowball) {
      throwSnowball(ch, inp.throwTarget.x, inp.throwTarget.y, PLAYER_THROW_SPEED);
      clearThrowFn();
    } else if (inp.throwTarget) {
      clearThrowFn();
    }

    // Packing snowball?
    if (inp.packing && !ch.hasSnowball) {
      ch.isPacking = true;
      ch.vx = 0;
      ch.vy = 0;
      ch.packing += dt / PLAYER_PACK_TIME;
      ch.aiPackSoundTick += dt;
      if (playLocalAudio && ch.aiPackSoundTick >= 0.16) {
        ch.aiPackSoundTick = 0;
        window.SnowAudio.packTick();
      }
      if (ch.packing >= 1) {
        ch.packing = 0;
        ch.isPacking = false;
        ch.hasSnowball = true;
        spawnBurst(ch.x, ch.y + 8, '#ffffff', 8);
        if (playLocalAudio) window.SnowAudio.snowReady();
      }
      return;
    } else {
      ch.isPacking = false;
      ch.packing = Math.max(0, ch.packing - dt * 2.5);
    }

    // Movement: Keyboard overrides click/touch target
    let vx = 0;
    let vy = 0;
    if (inp.dx !== 0 || inp.dy !== 0) {
      const len = Math.hypot(inp.dx, inp.dy);
      vx = (inp.dx / len) * PLAYER_SPEED;
      vy = (inp.dy / len) * PLAYER_SPEED;
      if (ch.id === 'A0') localInput.moveTarget = null;
      else guestInput.moveTarget = null;
    } else if (inp.moveTarget) {
      const dx = inp.moveTarget.x - ch.x;
      const dy = inp.moveTarget.y - ch.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        const spd = Math.min(PLAYER_SPEED, dist / dt);
        vx = (dx / dist) * spd;
        vy = (dy / dist) * spd;
      } else {
        if (ch.id === 'A0') localInput.moveTarget = null;
        else guestInput.moveTarget = null;
      }
    }

    moveCharacter(ch, vx, vy, dt);
  }

  // ==================== AI CHARACTER BRAIN (Identical for all 5 AIs!) ====================
  function updateAiChar(ch, dt) {
    const cfg = aiConfig;
    const enemies = chars.filter((c) => c.alive && c.team !== ch.team);
    if (enemies.length === 0) return;

    ch.aiCooldown = Math.max(0, ch.aiCooldown - dt);
    ch.aiThinkTimer -= dt;

    // 1. Incoming Snowball Threat Detection & Dodge Reflex!
    const threat = findIncomingThreat(ch, cfg.dodgeDetectDist);
    if (threat && Math.random() < cfg.dodgeSkill) {
      // Cancel packing if dodge is urgent!
      if (threat.ttc < 0.42 || cfg.stage >= 16) {
        ch.isPacking = false;
        ch.packing = Math.max(0, ch.packing - dt * 2);
      }
      if (!ch.isPacking) {
        // Dodge perpendicular to snowball trajectory, preferring open space away from walls/obstacles
        const sLen = Math.hypot(threat.sb.vx, threat.sb.vy) || 1;
        const px = -threat.sb.vy / sLen;
        const py = threat.sb.vx / sLen;

        // Evaluate +perp vs -perp side
        const scoreSide = (dir) => {
          const tx = ch.x + px * dir * 68;
          const ty = ch.y + py * dir * 68;
          let sc = 0;
          if (tx < 36 || tx > W - 36) sc -= 120;
          const bounds = getTerritoryBounds(ch.team);
          if (ty < bounds.minY + 12 || ty > bounds.maxY - 12) sc -= 120;
          obstacles.forEach((o) => {
            if (pointNearObstacle(tx, ty, o, CHAR_RADIUS + 8)) sc -= 90;
          });
          // Slight bonus for moving behind cover!
          return sc;
        };

        const bestDir = scoreSide(1) >= scoreSide(-1) ? 1 : -1;
        const vx = px * bestDir * cfg.moveSpeed;
        const vy = py * bestDir * cfg.moveSpeed;
        moveCharacter(ch, vx, vy, dt);
        return;
      }
    }

    // 2. Currently packing a snowball?
    if (ch.isPacking) {
      ch.vx = 0;
      ch.vy = 0;
      ch.packing += dt / cfg.packTime;
      if (ch.packing >= 1) {
        ch.packing = 0;
        ch.isPacking = false;
        ch.hasSnowball = true;
      }
      return;
    }

    // 3. Has snowball -> Aim, Peek around cover if needed, and Throw!
    if (ch.hasSnowball) {
      // Pick target (closer or stationary/packing enemy preferred at high stages)
      const target = pickBestTarget(ch, enemies, cfg);
      const dist = Math.hypot(target.x - ch.x, target.y - ch.y);
      const flightTime = dist / cfg.throwSpeed;

      // Predictive aiming (leading target velocity)
      let aimX = target.x + target.vx * flightTime * cfg.leadFactor;
      let aimY = target.y + target.vy * flightTime * cfg.leadFactor;
      aimX = Math.max(24, Math.min(W - 24, aimX));
      const enemyBounds = getTerritoryBounds(target.team);
      aimY = Math.max(enemyBounds.minY, Math.min(enemyBounds.maxY, aimY));

      // Check if an obstacle blocks the shot (for smart AIs stage 10+)
      const blocked = cfg.losCheck && isLineBlockedByObstacle(ch.x, ch.y, aimX, aimY);

      if (blocked) {
        // Sidestep smoothly out of cover to get a clean shot!
        const sideDir = (ch.x < W / 2) ? 1 : -1;
        const stepX = ch.x + sideDir * 70;
        const stepY = ch.team === 'A' ? Math.max(MID_Y + 45, ch.y - 30) : Math.min(MID_Y - 45, ch.y + 30);
        steerToward(ch, stepX, stepY, cfg.moveSpeed, dt);
        return;
      }

      if (ch.aiCooldown <= 0) {
        // Apply stage-scaled angular spread
        const baseAngle = Math.atan2(aimY - ch.y, aimX - ch.x);
        const spread = (Math.random() - 0.5) * 2 * cfg.aimSpread;
        const finalAngle = baseAngle + spread;
        const tx = ch.x + Math.cos(finalAngle) * 300;
        const ty = ch.y + Math.sin(finalAngle) * 300;
        throwSnowball(ch, tx, ty, cfg.throwSpeed);
        ch.aiCooldown = cfg.postThrowCooldown * (0.75 + Math.random() * 0.5);
        ch.aiThinkTimer = 0; // immediately pick next move
        return;
      } else {
        // Strafe while waiting for throw cooldown
        steerToward(ch, ch.aiGoalX, ch.aiGoalY, cfg.moveSpeed * 0.85, dt);
        return;
      }
    }

    // 4. Needs snowball -> Decide whether to take cover behind an obstacle first or pack right away!
    if (ch.aiThinkTimer <= 0) {
      ch.aiThinkTimer = cfg.thinkInterval * (0.8 + Math.random() * 0.45);

      const mySideObs = obstacles.filter((o) => (ch.team === 'A' ? o.y > MID_Y : o.y < MID_Y));
      const useCover = mySideObs.length > 0 && Math.random() < cfg.coverSkill;

      if (useCover) {
        // Choose nearest obstacle on own side and stand safely behind it!
        let bestObs = mySideObs[0];
        let bestD = Infinity;
        mySideObs.forEach((o) => {
          const d = Math.hypot(o.x - ch.x, o.y - ch.y);
          if (d < bestD) { bestD = d; bestObs = o; }
        });
        ch.aiGoalX = bestObs.x + (Math.random() - 0.5) * (bestObs.w * 0.45);
        ch.aiGoalY = ch.team === 'A'
          ? Math.min(H - 36, bestObs.y + bestObs.h * 0.5 + CHAR_RADIUS + 14)
          : Math.max(36, bestObs.y - bestObs.h * 0.5 - CHAR_RADIUS - 14);
        ch.aiState = 'COVER_PACK';
      } else {
        // Pick a smart open spot in own territory
        const bounds = getTerritoryBounds(ch.team);
        ch.aiGoalX = 48 + Math.random() * (W - 96);
        ch.aiGoalY = bounds.minY + 32 + Math.random() * (bounds.maxY - bounds.minY - 64);
        ch.aiState = 'ROAM';
      }
    }

    const distToGoal = Math.hypot(ch.aiGoalX - ch.x, ch.aiGoalY - ch.y);
    if (distToGoal < 22 || (ch.aiState === 'ROAM' && distToGoal < 48 && Math.random() < 0.08 + cfg.stage * 0.006)) {
      // Safe enough -> start packing snowball!
      ch.isPacking = true;
      ch.packing = 0;
    } else {
      steerToward(ch, ch.aiGoalX, ch.aiGoalY, cfg.moveSpeed, dt);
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
      if (missDist < CHAR_RADIUS + SNOWBALL_RADIUS + 18) {
        if (!best || ttc < best.ttc) {
          best = { sb, ttc };
        }
      }
    }
    return best;
  }

  function pickBestTarget(ch, enemies, cfg) {
    if (cfg.stage < 8) {
      return enemies[Math.floor(Math.random() * enemies.length)];
    }
    let best = enemies[0];
    let bestScore = -Infinity;
    enemies.forEach((e) => {
      const d = Math.hypot(e.x - ch.x, e.y - ch.y);
      let score = -d;
      if (e.isPacking) score += 110; // Punish stationary packers!
      if (!isLineBlockedByObstacle(ch.x, ch.y, e.x, e.y)) score += 140;
      if (score > bestScore) { bestScore = score; best = e; }
    });
    return best;
  }

  function steerToward(ch, gx, gy, speed, dt) {
    const dx = gx - ch.x;
    const dy = gy - ch.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 4) {
      ch.vx = 0;
      ch.vy = 0;
      return;
    }
    const spd = Math.min(speed, dist / dt);
    moveCharacter(ch, (dx / dist) * spd, (dy / dist) * spd, dt);
  }

  // ==================== MOVEMENT & COLLISION PHYSICS ====================
  function getTerritoryBounds(team) {
    if (team === 'A') {
      return { minX: 26, maxX: W - 26, minY: MID_Y + 28, maxY: H - 28 };
    }
    return { minX: 26, maxX: W - 26, minY: 28, maxY: MID_Y - 28 };
  }

  function moveCharacter(ch, vx, vy, dt) {
    ch.vx = vx;
    ch.vy = vy;
    ch.x += vx * dt;
    ch.y += vy * dt;

    // Clamp to own territory
    const b = getTerritoryBounds(ch.team);
    ch.x = Math.max(b.minX, Math.min(b.maxX, ch.x));
    ch.y = Math.max(b.minY, Math.min(b.maxY, ch.y));

    // Smooth push-out from obstacles
    resolveCharObstacles(ch);

    // Soft separation between living teammates so they don't stack
    chars.forEach((other) => {
      if (other === ch || !other.alive || other.team !== ch.team) return;
      const dx = ch.x - other.x;
      const dy = ch.y - other.y;
      const d = Math.hypot(dx, dy);
      const minSep = CHAR_RADIUS * 2.1;
      if (d > 0.1 && d < minSep) {
        const push = (minSep - d) * 0.45;
        ch.x += (dx / d) * push;
        ch.y += (dy / d) * push;
      }
    });

    // Re-clamp after separation
    ch.x = Math.max(b.minX, Math.min(b.maxX, ch.x));
    ch.y = Math.max(b.minY, Math.min(b.maxY, ch.y));

    const speed = Math.hypot(vx, vy);
    if (speed > 15) {
      ch.walkPhase += dt * (speed * 0.065);
      if (Math.random() < dt * 7) {
        footprints.push({ x: ch.x + (Math.random() - 0.5) * 8, y: ch.y + 18, life: 1.4 });
        if (footprints.length > 70) footprints.shift();
      }
    }
  }

  function resolveCharObstacles(ch) {
    obstacles.forEach((o) => {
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
          // Inside box center fallback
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
    const steps = 14;
    for (let s = 1; s < steps; s++) {
      const f = s / steps;
      const px = x1 + (x2 - x1) * f;
      const py = y1 + (y2 - y1) * f;
      for (let i = 0; i < obstacles.length; i++) {
        if (pointNearObstacle(px, py, obstacles[i], SNOWBALL_RADIUS + 2)) {
          return true;
        }
      }
    }
    return false;
  }

  // ==================== SNOWBALLS & EFFECTS ====================
  function throwSnowball(ch, targetX, targetY, speed) {
    ch.hasSnowball = false;
    ch.throwAnim = 1;

    const dx = targetX - ch.x;
    const dy = targetY - ch.y;
    const dist = Math.hypot(dx, dy) || 1;
    const vx = (dx / dist) * speed;
    const vy = (dy / dist) * speed;

    snowballs.push({
      id: nextSnowballId++,
      team: ch.team,
      x: ch.x + (dx / dist) * 18,
      y: ch.y + (dy / dist) * 18,
      vx,
      vy,
      life: 2.8
    });

    window.SnowAudio.throwSnow();
  }

  function updateSnowballs(dt) {
    for (let i = snowballs.length - 1; i >= 0; i--) {
      const sb = snowballs[i];
      sb.x += sb.vx * dt;
      sb.y += sb.vy * dt;
      sb.life -= dt;

      // Trail snow sparkle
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

      // Out of bounds
      if (sb.x < -20 || sb.x > W + 20 || sb.y < -20 || sb.y > H + 20 || sb.life <= 0) {
        snowballs.splice(i, 1);
        continue;
      }

      // 1. Check Obstacles FIRST (Obstacles block snowballs & protect characters behind!)
      let hitObs = false;
      for (let j = 0; j < obstacles.length; j++) {
        const o = obstacles[j];
        if (pointNearObstacle(sb.x, sb.y, o, SNOWBALL_RADIUS * 0.85)) {
          spawnBurst(sb.x, sb.y, '#e8f6ff', 12);
          window.SnowAudio.hitObstacle();
          snowballs.splice(i, 1);
          hitObs = true;
          break;
        }
      }
      if (hitObs) continue;

      // 2. Check Enemy Characters
      for (let k = 0; k < chars.length; k++) {
        const ch = chars[k];
        if (!ch.alive || ch.team === sb.team) continue;
        const d = Math.hypot(ch.x - sb.x, ch.y - sb.y);
        if (d < CHAR_RADIUS + SNOWBALL_RADIUS - 1) {
          ch.alive = false;
          ch.hasSnowball = false;
          ch.isPacking = false;
          spawnBurst(ch.x, ch.y, '#ffffff', 20);
          spawnBurst(ch.x, ch.y - 6, '#74c0fc', 10);
          window.SnowAudio.hitChar();
          snowballs.splice(i, 1);
          emitHud();
          break;
        }
      }
    }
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
        life: 0.35 + Math.random() * 0.32
      });
    }
  }

  // ==================== HUD UPDATE ====================
  function emitHud() {
    if (!callbacks.onHudUpdate) return;
    const aliveA = chars.slice(0, 3).filter((c) => c.alive).length;
    const aliveB = chars.slice(3, 6).filter((c) => c.alive).length;
    const myAlive = isGuestView() ? aliveB : aliveA;
    const enemyAlive = isGuestView() ? aliveA : aliveB;
    callbacks.onHudUpdate({
      timeLeft: Math.ceil(timeLeft),
      myAlive,
      enemyAlive
    });
  }

  // ==================== RENDERING ====================
  function worldToScreenY(wy) {
    return isGuestView() ? H - wy : wy;
  }

  function render() {
    if (!ctx) return;

    // 1. Crisp Snowy Winter Ground
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#d8efff');
    bgGrad.addColorStop(0.49, '#edf8ff');
    bgGrad.addColorStop(0.51, '#f3faff');
    bgGrad.addColorStop(1, '#dff1ff');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle snowy hills/drifts texture
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.ellipse(90, 120, 110, 42, -0.1, 0, Math.PI * 2);
    ctx.ellipse(450, 260, 120, 48, 0.12, 0, Math.PI * 2);
    ctx.ellipse(110, 620, 130, 50, 0.1, 0, Math.PI * 2);
    ctx.ellipse(430, 720, 115, 44, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Subtle territory zone tinting (Top = Enemy soft coral glow, Bottom = My soft sky glow)
    ctx.fillStyle = 'rgba(255, 107, 152, 0.045)';
    ctx.fillRect(0, 0, W, MID_Y);
    ctx.fillStyle = 'rgba(45, 156, 255, 0.045)';
    ctx.fillRect(0, MID_Y, W, H - MID_Y);

    // Footprints in snow
    footprints.forEach((fp) => {
      ctx.fillStyle = `rgba(118, 168, 214, ${Math.min(0.28, fp.life * 0.2)})`;
      ctx.beginPath();
      ctx.ellipse(fp.x, worldToScreenY(fp.y), 4.5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Center Midline Divider (Snowy dashed line + cute side flags)
    ctx.save();
    ctx.strokeStyle = 'rgba(65, 138, 214, 0.45)';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(18, MID_Y);
    ctx.lineTo(W - 18, MID_Y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Cute side snow-line markers
    [14, W - 14].forEach((mx) => {
      ctx.fillStyle = '#ff6b98';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(mx, MID_Y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Territory subtle labels
    ctx.font = '700 11px "Noto Sans KR", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(220, 75, 110, 0.45)';
    ctx.fillText('상대 진영 · 클릭/터치로 눈덩이 투척 🎯', W - 18, MID_Y - 10);
    ctx.fillStyle = 'rgba(34, 118, 204, 0.48)';
    ctx.fillText('우리 진영 · 이동 및 눈덩이 뭉치기 ❄️', W - 18, MID_Y + 20);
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

    // 2. Depth-sorted Obstacles & Characters (by screen Y!)
    const drawList = [];

    obstacles.forEach((obs) => {
      const sy = worldToScreenY(obs.y);
      drawList.push({
        sortY: sy + obs.h * 0.35,
        draw: () => window.SnowChars.drawObstacle(ctx, { ...obs, y: sy })
      });
    });

    const myTeam = isGuestView() ? 'B' : 'A';
    chars.forEach((ch) => {
      if (!ch.alive && ch.deadAlpha <= 0.01) return;
      const sy = worldToScreenY(ch.y);
      const isMe = ch === getMyChar();
      const spec = ch.role === 'PLAYER'
        ? window.SnowChars.getProtagonist(ch.gender)
        : stageCharSpec;

      drawList.push({
        sortY: sy + 18,
        draw: () => {
          window.SnowChars.drawCharacter(ctx, ch.x, sy, {
            spec,
            scale: ch.role === 'PLAYER' ? 1.08 : 1.0,
            team: ch.team === myTeam ? 'mine' : 'enemy',
            isPlayer: isMe,
            walkPhase: ch.walkPhase,
            isMoving: Math.hypot(ch.vx, ch.vy) > 12,
            packing: ch.packing,
            hasSnowball: ch.hasSnowball,
            throwAnim: ch.throwAnim,
            deadAlpha: ch.deadAlpha
          });

          // Packing progress ring around character!
          if (ch.alive && ch.packing > 0.02 && !ch.hasSnowball) {
            drawPackingRing(ctx, ch.x, sy, ch.packing, isMe);
          }

          // Glowing "READY!" indicator ring for local player when holding snowball
          if (isMe && ch.alive && ch.hasSnowball) {
            const pulse = 0.65 + Math.sin(Date.now() * 0.01) * 0.35;
            ctx.save();
            ctx.font = '800 11px "Noto Sans KR", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = `rgba(29, 122, 229, ${pulse})`;
            ctx.fillText('❄️ 던지기 준비!', ch.x, sy + 36);
            ctx.restore();
          }
        }
      });
    });

    drawList.sort((a, b) => a.sortY - b.sortY);
    drawList.forEach((item) => item.draw());

    // 3. Flying Snowballs
    snowballs.forEach((sb) => {
      const sy = worldToScreenY(sb.y);
      const isMineTeam = sb.team === myTeam;
      ctx.save();
      // Ground shadow under flying snowball
      ctx.fillStyle = 'rgba(26, 65, 112, 0.16)';
      ctx.beginPath();
      ctx.ellipse(sb.x, sy + 14, SNOWBALL_RADIUS * 0.85, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Snowball body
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

    // 4. Impact / Burst Particles
    particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2.2));
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, worldToScreenY(p.y), p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 5. Gentle Falling Ambient Snowflakes
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    snowFlakes.forEach((f) => {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawPackingRing(ctx, x, y, progress, highlight) {
    ctx.save();
    const r = 28;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 4.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, progress));
    ctx.strokeStyle = highlight ? '#2d9cff' : '#74c0fc';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  return {
    W,
    H,
    MATCH_DURATION,
    getAiConfig,
    init,
    handleResize,
    startMatch,
    stop,
    applyGuestInputFromNetwork,
    applyHostSnapshot
  };
})();
