/**
 * Crazy Snowball — Main Application Controller (120-Stage Edition)
 * Handles:
 * - Main Screen (ID, 4-Tier Progressive Rank Badge, Stage Selector <= highestStage, Gender Preview)
 * - 120-Stage Single Challenge (3 / 5 / 7 / 9 enemies per tier, 2-min match, 1:30 obstacle vanish)
 * - Grand 120-Stage Champion Celebration Screen with Fireworks & Confetti
 * - Multiplayer Lobby / Waiting Room / Real-Time Match Bridge
 */
document.addEventListener('DOMContentLoaded', () => {
  const $ = (id) => document.getElementById(id);

  // Screens
  const screenMain = $('screen-main');
  const screenLobby = $('screen-lobby');
  const screenGame = $('screen-game');
  const screenChampion = $('screen-champion');

  // Main Screen Controls
  const inputPlayerId = $('input-player-id');
  const mainRankBadge = $('main-rank-badge');
  const mainRankName = $('main-rank-name');
  const mainRecordText = $('main-record-text');
  const btnStageSelect = $('btn-stage-select');
  const btnStageSelectText = $('btn-stage-select-text');
  const singleStartDesc = $('single-start-desc');
  const btnGenderMale = $('btn-gender-male');
  const btnGenderFemale = $('btn-gender-female');
  const heroPreviewCanvas = $('hero-preview-canvas');
  const genderMaleCanvas = $('gender-male-canvas');
  const genderFemaleCanvas = $('gender-female-canvas');
  const btnMenuSingle = $('btn-menu-single');
  const btnMenuMulti = $('btn-menu-multi');
  const btnMenuGuide = $('btn-menu-guide');
  const btnSoundMain = $('btn-sound-main');

  // Lobby Controls
  const btnLobbyBack = $('btn-lobby-back');
  const lobbyRankBadge = $('lobby-rank-badge');
  const lobbyPlayerName = $('lobby-player-name');
  const lobbyPlayerRecord = $('lobby-player-record');
  const lobbyConnDot = $('lobby-conn-dot');
  const lobbyConnText = $('lobby-conn-text');
  const btnOpenCreateRoom = $('btn-open-create-room');
  const btnRefreshRooms = $('btn-refresh-rooms');
  const roomListContainer = $('room-list-container');
  const emptyRoomMsg = $('empty-room-msg');

  // Game HUD Controls
  const btnGameExit = $('btn-game-exit');
  const btnSoundGame = $('btn-sound-game');
  const hudStageTitle = $('hud-stage-title');
  const hudTimerPill = $('hud-timer-pill');
  const hudTimerText = $('hud-timer-text');
  const hudRankBadge = $('hud-rank-badge');
  const hudPlayerName = $('hud-player-name');
  const hudRecordText = $('hud-record-text');
  const hudEnemyLives = $('hud-enemy-lives');
  const hudMyLives = $('hud-my-lives');
  const gameCanvas = $('game-canvas');
  const arenaBanner = $('arena-banner');

  // Grand Champion 120 Screen Controls
  const celebrationCanvas = $('celebration-canvas');
  const championEmblem = $('champion-emblem');
  const championPlayerName = $('champion-player-name');
  const championCelebrateNote = $('champion-celebrate-note');
  const championActions = $('champion-actions');
  const btnChampionHome = $('btn-champion-home');

  // Stage Select Modal Controls
  const modalStageSelect = $('modal-stage-select');
  const btnCloseStageSelect = $('btn-close-stage-select');
  const btnCancelStageSelect = $('btn-cancel-stage-select');
  const btnJumpHighest = $('btn-jump-highest');
  const stageModalHint = $('stage-modal-hint');
  const stageTierTabs = $('stage-tier-tabs');
  const stageGrid = $('stage-grid');

  // Other Modals
  const modalCreateRoom = $('modal-create-room');
  const inputRoomTitle = $('input-room-title');
  const btnConfirmCreateRoom = $('btn-confirm-create-room');
  const btnCancelCreateRoom = $('btn-cancel-create-room');

  const modalWaitingRoom = $('modal-waiting-room');
  const waitRoomTitle = $('wait-room-title');
  const waitHostCanvas = $('wait-host-canvas');
  const waitHostBadge = $('wait-host-badge');
  const waitHostName = $('wait-host-name');
  const waitGuestSlot = $('wait-guest-slot');
  const waitGuestCanvas = $('wait-guest-canvas');
  const waitGuestBadge = $('wait-guest-badge');
  const waitGuestName = $('wait-guest-name');
  const waitGuestSub = $('wait-guest-sub');
  const waitStatusMsg = $('wait-status-msg');
  const btnHostStartGame = $('btn-host-start-game');
  const btnLeaveWaitingRoom = $('btn-leave-waiting-room');

  const modalResult = $('modal-result');
  const resultIcon = $('result-icon');
  const resultTag = $('result-tag');
  const resultTitle = $('result-title');
  const resultDesc = $('result-desc');
  const resultRankUnlock = $('result-rank-unlock');
  const resultActions = $('result-actions');

  const modalGuide = $('modal-guide');
  const btnCloseGuide = $('btn-close-guide');
  const btnCloseGuideX = $('btn-close-guide-x');

  const toastContainer = $('toast-container');

  // State
  let profile = window.SnowStorage.loadProfile();
  let selectedStage = profile.highestStage; // Defaults to highest achieved stage!
  let activeModalTier = window.SnowStorage.getStageTierInfo(selectedStage).tier;
  let activeMode = 'IDLE'; // 'IDLE' | 'SINGLE' | 'MULTI'
  let currentSingleStage = selectedStage;
  let singleGameActive = false;

  // Celebration fireworks animation state
  let celebrationRaf = null;
  let celebrationRevealTimer = null;

  // ==================== TOAST HELPER ====================
  function toast(message, type = 'info') {
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    toastContainer.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'opacity 0.25s ease';
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 260);
    }, 2800);
  }

  // ==================== SCREEN ROUTING ====================
  function showScreen(name) {
    if (name !== 'champion') stopCelebration();
    [screenMain, screenLobby, screenGame, screenChampion].forEach((s) => s.classList.remove('active'));
    if (name === 'main') {
      screenMain.classList.add('active');
    } else if (name === 'lobby') {
      screenLobby.classList.add('active');
    } else if (name === 'game') {
      screenGame.classList.add('active');
      requestAnimationFrame(() => window.SnowEngine.handleResize());
    } else if (name === 'champion') {
      screenChampion.classList.add('active');
    }
  }

  function closeAllModals() {
    [modalStageSelect, modalCreateRoom, modalWaitingRoom, modalResult, modalGuide].forEach((m) => m.classList.add('hidden'));
  }

  function clampSelectedStage(s) {
    return Math.max(1, Math.min(profile.highestStage, Number(s) || profile.highestStage));
  }

  // ==================== PROFILE & CHARACTER PREVIEWS ====================
  function refreshProfileUI() {
    selectedStage = clampSelectedStage(selectedStage);

    const rank = window.SnowStorage.getRankInfo(profile.highestStage, profile.cleared120);
    const badgeSvg = window.SnowStorage.getRankBadgeSvg(profile.highestStage, profile.cleared120);
    const recText = window.SnowStorage.formatRecord(profile);

    mainRankBadge.innerHTML = badgeSvg;
    mainRankBadge.title = `${rank.name} (최고 ${profile.highestStage}단계)`;
    mainRankName.textContent = profile.cleared120
      ? `👑 ${rank.name} · 120단계 정복!`
      : `${rank.name} · 최고 ${profile.highestStage}단계`;
    mainRecordText.textContent = recText;

    btnStageSelectText.textContent = `${selectedStage}단계`;

    const selTier = window.SnowStorage.getStageTierInfo(selectedStage);
    const selChar = window.SnowChars.getStageChar(selectedStage);
    if (selectedStage < profile.highestStage) {
      singleStartDesc.textContent = `선택한 ${selectedStage}단계 (${selChar.name} · 적 ${selTier.enemyCount}명) 시작`;
    } else if (profile.cleared120) {
      singleStartDesc.textContent = `최종 120단계 (${selChar.name} · 적 9명) 도전!`;
    } else {
      singleStartDesc.textContent = `최고 ${selectedStage}단계 (${selChar.name} · 적 ${selTier.enemyCount}명) 시작 · 총 120단계`;
    }

    // Lobby & Game HUD mirrors
    lobbyRankBadge.innerHTML = badgeSvg;
    lobbyPlayerName.textContent = profile.nickname || '-';
    lobbyPlayerRecord.textContent = recText;

    hudRankBadge.innerHTML = badgeSvg;
    hudPlayerName.textContent = profile.nickname || '-';
    hudRecordText.textContent = recText;

    // Gender selector highlight
    const isFemale = profile.gender === 'female';
    btnGenderMale.classList.toggle('active', !isFemale);
    btnGenderMale.setAttribute('aria-pressed', String(!isFemale));
    btnGenderFemale.classList.toggle('active', isFemale);
    btnGenderFemale.setAttribute('aria-pressed', String(isFemale));
  }

  function renderGenderMiniPreviews() {
    window.SnowChars.renderPortraitCanvas(genderMaleCanvas, window.SnowChars.getProtagonist('male'), 0.92);
    window.SnowChars.renderPortraitCanvas(genderFemaleCanvas, window.SnowChars.getProtagonist('female'), 0.92);
  }

  // ==================== STAGE SELECTOR MODAL (<= highestStage ONLY) ====================
  function openStageSelectModal() {
    activeModalTier = window.SnowStorage.getStageTierInfo(selectedStage).tier;
    stageModalHint.innerHTML = `달성한 최고 단계(<strong>${profile.highestStage}단계</strong>) 이하에서만 선택할 수 있습니다. (미달성 단계 잠금 🔒)`;
    btnJumpHighest.textContent = `최고 단계 (${profile.highestStage}단계)`;
    renderStageSelectTabsAndGrid();
    modalStageSelect.classList.remove('hidden');
  }

  function renderStageSelectTabsAndGrid() {
    stageTierTabs.querySelectorAll('.tier-tab').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.tier) === activeModalTier);
    });

    stageGrid.innerHTML = '';
    const startStg = (activeModalTier - 1) * 30 + 1;
    const endStg = activeModalTier * 30;

    for (let s = startStg; s <= endStg; s++) {
      const unlocked = s <= profile.highestStage;
      const isSelected = s === selectedStage;
      const isHighest = s === profile.highestStage;
      const ch = window.SnowChars.getStageChar(s);

      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'stage-cell';
      if (!unlocked) cell.classList.add('locked');
      if (isSelected) cell.classList.add('selected');
      if (isHighest) cell.classList.add('highest');
      cell.disabled = !unlocked;

      cell.innerHTML = unlocked
        ? `<span class="sc-num">${s}</span><span class="sc-sub">${isHighest ? '★최고' : ch.name.slice(0, 4)}</span>`
        : `<span class="sc-num">🔒</span><span class="sc-sub">${s}단계</span>`;

      if (unlocked) {
        cell.onclick = () => {
          window.SnowAudio.click();
          selectedStage = clampSelectedStage(s);
          refreshProfileUI();
          modalStageSelect.classList.add('hidden');
          const ti = window.SnowStorage.getStageTierInfo(selectedStage);
          toast(`${selectedStage}단계 (${ch.name} · 적 ${ti.enemyCount}명)가 선택되었습니다.`, 'info');
        };
      }
      stageGrid.appendChild(cell);
    }
  }

  // ==================== ANIMATED HERO SHOWCASE & BG SNOW ====================
  function startHeroShowcaseAnimation() {
    const ctx = heroPreviewCanvas.getContext('2d');
    const drawFrame = (ts) => {
      if (screenMain.classList.contains('active')) {
        ctx.clearRect(0, 0, heroPreviewCanvas.width, heroPreviewCanvas.height);

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(110, 94, 96, 18, 0, 0, Math.PI * 2);
        ctx.fill();

        const t = ts * 0.003;
        const protag = window.SnowChars.getProtagonist(profile.gender);
        const stageAi = window.SnowChars.getStageChar(selectedStage);

        ctx.save();
        ctx.translate(110, 62);
        ctx.scale(0.84, 0.84);
        window.SnowChars.drawObstacle(ctx, { x: 0, y: 0, w: 44, h: 44, type: 'snowman' });
        ctx.restore();

        window.SnowChars.drawCharacter(ctx, 56, 67, {
          spec: protag,
          scale: 1.04,
          walkPhase: t * 2,
          speedRatio: 0,
          hasSnowball: true,
          showMeTag: false
        });

        window.SnowChars.drawCharacter(ctx, 164, 67, {
          spec: stageAi,
          scale: 0.98,
          walkPhase: t * 2 + 1.5,
          speedRatio: 0,
          hasSnowball: true,
          showMeTag: false
        });

        const arcX = 76 + ((t * 28) % 68);
        const arcProg = (arcX - 76) / 68;
        const arcY = 48 - Math.sin(arcProg * Math.PI) * 20;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#6db8ff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(arcX, arcY, 4.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      requestAnimationFrame(drawFrame);
    };
    requestAnimationFrame(drawFrame);
  }

  function startBackgroundSnow() {
    const bgCanvas = $('bg-snow-canvas');
    const ctx = bgCanvas.getContext('2d');
    let flakes = [];

    const resize = () => {
      bgCanvas.width = window.innerWidth;
      bgCanvas.height = window.innerHeight;
      flakes = [];
      const count = Math.min(75, Math.floor((bgCanvas.width * bgCanvas.height) / 14000));
      for (let i = 0; i < count; i++) {
        flakes.push({
          x: Math.random() * bgCanvas.width,
          y: Math.random() * bgCanvas.height,
          r: 1.5 + Math.random() * 3.2,
          vy: 0.45 + Math.random() * 1.1,
          vx: -0.35 + Math.random() * 0.7,
          a: 0.35 + Math.random() * 0.55
        });
      }
    };
    resize();
    window.addEventListener('resize', resize);

    const tick = () => {
      ctx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
      flakes.forEach((f) => {
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.y * 0.015) * 0.25;
        if (f.y > bgCanvas.height + 6) { f.y = -6; f.x = Math.random() * bgCanvas.width; }
        if (f.x < -6) f.x = bgCanvas.width + 6;
        if (f.x > bgCanvas.width + 6) f.x = -6;
        ctx.fillStyle = `rgba(255, 255, 255, ${f.a})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // ==================== 120-STAGE GRAND CHAMPION CELEBRATION ====================
  function showGrandChampionCelebration() {
    closeAllModals();
    activeMode = 'IDLE';
    showScreen('champion');

    championPlayerName.textContent = profile.nickname || '챔피언';
    championEmblem.innerHTML = window.SnowStorage.getRankBadgeSvg(120, true);
    championCelebrateNote.textContent = '🎆 화려한 우승 축하 폭죽이 터지고 있습니다! 🎆';
    championCelebrateNote.classList.remove('hidden');
    championActions.classList.add('hidden');

    window.SnowAudio.grandChampion();
    startFireworksAnimation();

    if (celebrationRevealTimer) clearTimeout(celebrationRevealTimer);
    celebrationRevealTimer = setTimeout(() => {
      championCelebrateNote.textContent = '🏆 120단계 그랜드 우승을 진심으로 축하합니다! 🏆';
      championActions.classList.remove('hidden');
    }, 3400);
  }

  function startFireworksAnimation() {
    stopCelebration();
    const ctx = celebrationCanvas.getContext('2d');
    const resize = () => {
      celebrationCanvas.width = window.innerWidth;
      celebrationCanvas.height = window.innerHeight;
    };
    resize();

    const colors = ['#ffd43b', '#ff6b98', '#72efdd', '#56cfe1', '#c77dff', '#ffffff', '#ff9f1c'];
    const sparks = [];
    const confetti = [];
    let nextBurstAt = 0;

    // Seed joyful floating confetti
    for (let i = 0; i < 65; i++) {
      confetti.push({
        x: Math.random() * celebrationCanvas.width,
        y: Math.random() * celebrationCanvas.height - celebrationCanvas.height,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 4,
        vy: 1.8 + Math.random() * 2.4,
        vx: -1 + Math.random() * 2,
        rot: Math.random() * Math.PI * 2,
        vrot: -0.12 + Math.random() * 0.24,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }

    const launchBurst = () => {
      const bx = celebrationCanvas.width * (0.14 + Math.random() * 0.72);
      const by = celebrationCanvas.height * (0.14 + Math.random() * 0.42);
      const baseCol = colors[Math.floor(Math.random() * colors.length)];
      const count = 42;
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
        const spd = 2.2 + Math.random() * 5.2;
        sparks.push({
          x: bx,
          y: by,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          r: 2 + Math.random() * 2.4,
          life: 1,
          decay: 0.012 + Math.random() * 0.012,
          color: Math.random() < 0.7 ? baseCol : '#ffffff'
        });
      }
    };

    // Immediate opening salvo!
    launchBurst();
    setTimeout(launchBurst, 220);

    const frame = (ts) => {
      ctx.clearRect(0, 0, celebrationCanvas.width, celebrationCanvas.height);

      if (ts >= nextBurstAt) {
        launchBurst();
        nextBurstAt = ts + 420 + Math.random() * 380;
      }

      // Sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.06;
        s.vx *= 0.985;
        s.vy *= 0.985;
        s.life -= s.decay;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Confetti
      confetti.forEach((c) => {
        c.y += c.vy;
        c.x += c.vx + Math.sin(c.y * 0.03) * 0.6;
        c.rot += c.vrot;
        if (c.y > celebrationCanvas.height + 15) {
          c.y = -15;
          c.x = Math.random() * celebrationCanvas.width;
        }
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      });

      celebrationRaf = requestAnimationFrame(frame);
    };

    celebrationRaf = requestAnimationFrame(frame);
  }

  function stopCelebration() {
    if (celebrationRaf) {
      cancelAnimationFrame(celebrationRaf);
      celebrationRaf = null;
    }
    if (celebrationRevealTimer) {
      clearTimeout(celebrationRevealTimer);
      celebrationRevealTimer = null;
    }
  }

  function validateNickname() {
    const nick = inputPlayerId.value.trim();
    if (!nick) {
      toast('아이디를 먼저 입력해 주세요!', 'warn');
      inputPlayerId.focus();
      return false;
    }
    profile.nickname = nick;
    window.SnowStorage.saveProfile(profile);
    refreshProfileUI();
    return true;
  }

  // ==================== HUD HELPERS ====================
  function renderLifePips(container, aliveCount, totalCount = 3) {
    container.innerHTML = '';
    if (totalCount > 3) {
      const badge = document.createElement('span');
      badge.className = 'life-count-badge';
      badge.textContent = `🔴 ${aliveCount}/${totalCount}`;
      container.appendChild(badge);
      return;
    }
    for (let i = 0; i < totalCount; i++) {
      const pip = document.createElement('span');
      pip.className = `life-pip ${i < aliveCount ? 'alive' : 'dead'}`;
      container.appendChild(pip);
    }
  }

  function formatTimer(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function updateHud({ timeLeft, myAlive, myTotal = 3, enemyAlive, enemyTotal = 3 }) {
    hudTimerText.textContent = formatTimer(timeLeft);
    hudTimerPill.classList.toggle('urgent', timeLeft <= 30);
    renderLifePips(hudMyLives, myAlive, myTotal);
    renderLifePips(hudEnemyLives, enemyAlive, enemyTotal);
  }

  function setBanner(text) {
    if (!text) {
      arenaBanner.classList.add('hidden');
      arenaBanner.textContent = '';
    } else {
      arenaBanner.textContent = text;
      arenaBanner.classList.remove('hidden');
    }
  }

  // ==================== RESULT MODAL HELPER ====================
  function showResultModal({ icon, tag, title, titleClass, desc, rankUnlockHtml = '', buttons = [] }) {
    resultIcon.textContent = icon;
    resultTag.textContent = tag;
    resultTitle.textContent = title;
    resultTitle.className = `result-title ${titleClass || ''}`;
    resultDesc.textContent = desc;

    if (rankUnlockHtml) {
      resultRankUnlock.innerHTML = rankUnlockHtml;
      resultRankUnlock.classList.remove('hidden');
    } else {
      resultRankUnlock.innerHTML = '';
      resultRankUnlock.classList.add('hidden');
    }

    resultActions.innerHTML = '';
    buttons.forEach((btn) => resultActions.appendChild(btn));
    modalResult.classList.remove('hidden');
  }

  // ==================== SINGLE PLAYER 120-STAGE FLOW ====================
  function startSingleStage(stage) {
    // Hard safeguard: NEVER allow starting beyond highestStage!
    const safeStage = clampSelectedStage(stage);
    activeMode = 'SINGLE';
    currentSingleStage = safeStage;
    singleGameActive = true;
    window.SnowStorage.setActiveGameSession('SINGLE');
    try { history.pushState({ inGame: true }, ''); } catch {}

    closeAllModals();
    showScreen('game');

    const stgChar = window.SnowChars.getStageChar(currentSingleStage);
    const tierInfo = window.SnowStorage.getStageTierInfo(currentSingleStage);
    hudStageTitle.textContent = `싱글 ${currentSingleStage}단계 · ${stgChar.name} (적 ${tierInfo.enemyCount}명)`;
    refreshProfileUI();

    window.SnowEngine.startMatch({
      mode: 'SINGLE',
      stage: currentSingleStage,
      hostGender: profile.gender
    });
  }

  function handleSingleMatchEnd(outcome) {
    if (!singleGameActive) return;
    singleGameActive = false;
    window.SnowStorage.clearActiveGameSession();

    const prevRank = window.SnowStorage.getRankInfo(profile.highestStage, profile.cleared120);
    const isWin = outcome.winnerTeam === 'A';
    const isDraw = outcome.winnerTeam === 'draw';
    const resultKey = isWin ? 'win' : isDraw ? 'draw' : 'lose';

    window.SnowStorage.recordOutcome(profile, resultKey);

    let unlockHtml = '';
    if (isWin) {
      window.SnowStorage.advanceStageIfHigher(profile, currentSingleStage);
      // Reset default selectedStage to latest highestStage when returning to main
      selectedStage = profile.highestStage;
      refreshProfileUI();

      // FINAL STAGE 120 GRAND VICTORY CELEBRATION!
      if (currentSingleStage >= window.SnowStorage.MAX_STAGE) {
        showGrandChampionCelebration();
        return;
      }

      window.SnowAudio.win();
      const newRank = window.SnowStorage.getRankInfo(profile.highestStage, profile.cleared120);
      if (newRank.rankScore > prevRank.rankScore) {
        const newSvg = window.SnowStorage.getRankBadgeSvg(profile.highestStage, profile.cleared120);
        unlockHtml = `<span class="inline-badge">${newSvg}</span> <span>새 계급 승급! <b>${newRank.name}</b> 마크 획득!</span>`;
      }
    } else if (isDraw) {
      window.SnowAudio.draw();
      refreshProfileUI();
    } else {
      window.SnowAudio.lose();
      refreshProfileUI();
    }

    const reasonLine = outcome.reason === 'time'
      ? `제한시간 2분 종료! (아군 ${outcome.aliveA}명 vs 상대 ${outcome.aliveB}명)`
      : isWin
      ? `${currentSingleStage}단계 상대편 캐릭터를 모두 처치했습니다!`
      : isDraw
      ? '양 팀이 동시에 모두 쓰러져 무승부가 되었습니다!'
      : '우리 팀 캐릭터가 모두 쓰러졌습니다. 다시 도전해 보세요!';

    const buttons = [];

    if (isWin) {
      const nextStage = Math.min(window.SnowStorage.MAX_STAGE, currentSingleStage + 1);
      const nextChar = window.SnowChars.getStageChar(nextStage);
      const nextTier = window.SnowStorage.getStageTierInfo(nextStage);
      const btnNext = document.createElement('button');
      btnNext.className = 'btn-primary-snow';
      btnNext.textContent = `➡️ 다음 단계 (${nextStage}단계 · ${nextChar.name} / 적 ${nextTier.enemyCount}명)`;
      btnNext.onclick = () => {
        window.SnowAudio.click();
        startSingleStage(nextStage);
      };
      buttons.push(btnNext);
    } else {
      const btnRetry = document.createElement('button');
      btnRetry.className = 'btn-primary-snow';
      btnRetry.textContent = `🔄 ${currentSingleStage}단계 재도전`;
      btnRetry.onclick = () => {
        window.SnowAudio.click();
        startSingleStage(currentSingleStage);
      };
      buttons.push(btnRetry);
    }

    const btnHome = document.createElement('button');
    btnHome.className = 'btn-soft';
    btnHome.textContent = '🏠 메인메뉴로 돌아가기';
    btnHome.onclick = () => {
      window.SnowAudio.click();
      closeAllModals();
      activeMode = 'IDLE';
      selectedStage = profile.highestStage;
      refreshProfileUI();
      showScreen('main');
    };
    buttons.push(btnHome);

    const curTier = window.SnowStorage.getStageTierInfo(currentSingleStage);
    showResultModal({
      icon: isWin ? '🏆' : isDraw ? '🤝' : '⛄',
      tag: `STAGE ${currentSingleStage} / 120 · ${curTier.shortLabel}`,
      title: isWin
        ? `${currentSingleStage}단계 승리!`
        : isDraw
        ? `${currentSingleStage}단계 무승부`
        : `${currentSingleStage}단계 패배`,
      titleClass: resultKey,
      desc: reasonLine,
      rankUnlockHtml: unlockHtml,
      buttons
    });
  }

  function exitSingleMidGame() {
    if (!singleGameActive) return;
    singleGameActive = false;
    window.SnowEngine.stop();
    window.SnowStorage.recordOutcome(profile, 'lose');
    window.SnowStorage.clearActiveGameSession();
    selectedStage = profile.highestStage;
    refreshProfileUI();
    toast('게임 중 나가기로 1패가 기록되었습니다.', 'error');
    activeMode = 'IDLE';
    showScreen('main');
  }

  // ==================== MULTIPLAYER UI BRIDGE ====================
  const multiUiBridge = {
    getProfile: () => profile,
    refreshProfileUI,
    showScreen,
    closeAllModals,
    toast,
    setConnStatus(cls, text) {
      lobbyConnDot.className = `conn-dot ${cls}`;
      lobbyConnText.textContent = text;
    },
    renderRoomList(list, onJoin) {
      roomListContainer.innerHTML = '';
      if (!list || list.length === 0) {
        roomListContainer.appendChild(emptyRoomMsg);
        emptyRoomMsg.classList.remove('hidden');
        return;
      }
      list.forEach((r) => {
        const card = document.createElement('div');
        card.className = 'room-item-card';
        const badgeSvg = window.SnowStorage.getRankBadgeSvg(r.hostStage || 1, Boolean(r.hostCleared120));
        card.innerHTML = `
          <div class="room-item-info">
            <div class="room-item-title">${escapeHtml(r.title)}</div>
            <div class="room-item-meta">
              <span class="inline-badge">${badgeSvg}</span>
              <span>방장: ${escapeHtml(r.hostNick)}</span>
            </div>
          </div>
          <button class="room-join-btn">입장 ▶</button>
        `;
        card.querySelector('.room-join-btn').onclick = () => {
          window.SnowAudio.click();
          onJoin(r);
        };
        roomListContainer.appendChild(card);
      });
    },
    openWaitingRoom({ title, host, guest, statusMsg, showStartBtn, startSec }) {
      waitRoomTitle.textContent = title;
      waitHostBadge.innerHTML = window.SnowStorage.getRankBadgeSvg(host.highestStage, host.cleared120);
      waitHostName.textContent = host.nick;
      window.SnowChars.renderPortraitCanvas(waitHostCanvas, window.SnowChars.getProtagonist(host.gender), 1.05);

      if (guest) {
        this.setWaitingGuestJoined(guest);
      } else {
        this.resetWaitingGuestSlot();
      }

      waitStatusMsg.textContent = statusMsg;
      btnHostStartGame.classList.toggle('hidden', !showStartBtn);
      btnHostStartGame.textContent = `❄️ 게임 시작 (${startSec}초)`;
      modalWaitingRoom.classList.remove('hidden');
    },
    setWaitingGuestJoined(guest) {
      waitGuestSlot.classList.add('ready');
      waitGuestBadge.innerHTML = window.SnowStorage.getRankBadgeSvg(guest.highestStage, guest.cleared120);
      waitGuestName.textContent = guest.nick;
      waitGuestName.classList.remove('waiting-text');
      waitGuestSub.textContent = '본인 1 + 아군 AI 2';
      window.SnowChars.renderPortraitCanvas(waitGuestCanvas, window.SnowChars.getProtagonist(guest.gender), 1.05);
    },
    resetWaitingGuestSlot() {
      waitGuestSlot.classList.remove('ready');
      waitGuestBadge.innerHTML = '';
      waitGuestName.textContent = '대기 중...';
      waitGuestName.classList.add('waiting-text');
      waitGuestSub.textContent = '입장 대기 중';
      const ctx = waitGuestCanvas.getContext('2d');
      ctx.clearRect(0, 0, waitGuestCanvas.width, waitGuestCanvas.height);
      ctx.font = '32px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⏳', waitGuestCanvas.width / 2, waitGuestCanvas.height / 2);
      btnHostStartGame.classList.add('hidden');
      waitStatusMsg.textContent = '다른 플레이어의 입장을 기다리고 있습니다...';
    },
    updateWaitingCountdown(isHostFlag, sec) {
      if (isHostFlag) {
        btnHostStartGame.classList.remove('hidden');
        btnHostStartGame.textContent = `❄️ 게임 시작 (${sec}초)`;
        waitStatusMsg.textContent = `상대방 입장 완료! 시작 버튼을 누르거나 ${sec}초 후 자동 시작됩니다.`;
      } else {
        waitStatusMsg.textContent = `방장이 게임을 시작할 예정입니다... (${sec}초 후 자동 시작)`;
      }
    },
    closeWaitingRoom() {
      modalWaitingRoom.classList.add('hidden');
    },
    setGameHeaderForMulti(oppNick, aiStage) {
      activeMode = 'MULTI';
      const stgChar = window.SnowChars.getStageChar(aiStage);
      hudStageTitle.textContent = `멀티 대전 vs ${oppNick} (AI: ${stgChar.name})`;
      refreshProfileUI();
    },
    showResultModal,
    setResultDesc(txt) {
      resultDesc.textContent = txt;
    }
  };

  function escapeHtml(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // ==================== ENGINE & MULTI INIT ====================
  window.SnowEngine.init(gameCanvas, {
    onHudUpdate: updateHud,
    onBanner: setBanner,
    onGuestInput: (pkt) => window.SnowMulti.sendGuestInput(pkt),
    onHostSync: (snap) => window.SnowMulti.sendHostSnapshot(snap),
    onMatchEnd: (outcome) => {
      if (activeMode === 'SINGLE') {
        handleSingleMatchEnd(outcome);
      } else if (activeMode === 'MULTI') {
        window.SnowMulti.onHostMatchEnd(outcome);
      }
    }
  });

  window.SnowMulti.init(multiUiBridge);

  // ==================== EVENT LISTENERS ====================
  inputPlayerId.value = profile.nickname || '';
  inputPlayerId.addEventListener('input', () => {
    profile.nickname = inputPlayerId.value.trim();
    window.SnowStorage.saveProfile(profile);
    refreshProfileUI();
  });

  // Stage Select Modal next to ID input
  btnStageSelect.addEventListener('click', () => {
    window.SnowAudio.init();
    window.SnowAudio.click();
    openStageSelectModal();
  });

  stageTierTabs.querySelectorAll('.tier-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      window.SnowAudio.click();
      activeModalTier = Number(tab.dataset.tier) || 1;
      renderStageSelectTabsAndGrid();
    });
  });

  btnJumpHighest.addEventListener('click', () => {
    window.SnowAudio.click();
    selectedStage = profile.highestStage;
    refreshProfileUI();
    modalStageSelect.classList.add('hidden');
    toast(`최고 단계(${selectedStage}단계)로 설정되었습니다.`, 'info');
  });

  [btnCloseStageSelect, btnCancelStageSelect].forEach((b) => {
    b.addEventListener('click', () => {
      window.SnowAudio.click();
      modalStageSelect.classList.add('hidden');
    });
  });

  // Champion Screen Return to Main
  btnChampionHome.addEventListener('click', () => {
    window.SnowAudio.click();
    selectedStage = profile.highestStage;
    refreshProfileUI();
    showScreen('main');
  });

  [btnGenderMale, btnGenderFemale].forEach((btn) => {
    btn.addEventListener('click', () => {
      window.SnowAudio.init();
      window.SnowAudio.click();
      profile.gender = btn.dataset.gender;
      window.SnowStorage.saveProfile(profile);
      refreshProfileUI();
    });
  });

  const syncSoundIcons = () => {
    const icon = window.SnowAudio.isEnabled() ? '🔊' : '🔇';
    btnSoundMain.textContent = icon;
    btnSoundGame.textContent = icon;
  };
  [btnSoundMain, btnSoundGame].forEach((btn) => {
    btn.addEventListener('click', () => {
      window.SnowAudio.init();
      window.SnowAudio.toggle();
      syncSoundIcons();
    });
  });

  // Main Menu: Single -> starts from selectedStage (default = highestStage, strictly <= highestStage)
  btnMenuSingle.addEventListener('click', () => {
    window.SnowAudio.init();
    if (!validateNickname()) return;
    window.SnowAudio.click();
    startSingleStage(selectedStage);
  });

  // Main Menu: Multi
  btnMenuMulti.addEventListener('click', () => {
    window.SnowAudio.init();
    if (!validateNickname()) return;
    window.SnowAudio.click();
    activeMode = 'MULTI';
    window.SnowMulti.enterLobby();
  });

  // Main Menu: Game Guide
  btnMenuGuide.addEventListener('click', () => {
    window.SnowAudio.init();
    window.SnowAudio.click();
    modalGuide.classList.remove('hidden');
  });
  [btnCloseGuide, btnCloseGuideX].forEach((b) => {
    b.addEventListener('click', () => {
      window.SnowAudio.click();
      modalGuide.classList.add('hidden');
    });
  });

  // Lobby Actions
  btnLobbyBack.addEventListener('click', () => {
    window.SnowAudio.click();
    activeMode = 'IDLE';
    window.SnowMulti.leaveLobbyToMain();
  });

  btnOpenCreateRoom.addEventListener('click', () => {
    window.SnowAudio.click();
    inputRoomTitle.value = `${profile.nickname}님의 눈싸움방`;
    modalCreateRoom.classList.remove('hidden');
    inputRoomTitle.focus();
  });

  btnCancelCreateRoom.addEventListener('click', () => {
    window.SnowAudio.click();
    modalCreateRoom.classList.add('hidden');
  });

  btnConfirmCreateRoom.addEventListener('click', () => {
    window.SnowAudio.click();
    const title = inputRoomTitle.value.trim() || `${profile.nickname}님의 눈싸움방`;
    modalCreateRoom.classList.add('hidden');
    window.SnowMulti.createRoom(title);
  });

  btnRefreshRooms.addEventListener('click', () => {
    window.SnowAudio.click();
    window.SnowMulti.refreshRooms();
    toast('방 목록을 새로고침했습니다.', 'info');
  });

  // Waiting Room Actions
  btnHostStartGame.addEventListener('click', () => {
    window.SnowAudio.click();
    window.SnowMulti.triggerHostStartGame();
  });

  btnLeaveWaitingRoom.addEventListener('click', () => {
    window.SnowMulti.leaveWaitingRoomByUser();
  });

  // In-Game Exit Button
  btnGameExit.addEventListener('click', () => {
    window.SnowAudio.click();
    if (activeMode === 'SINGLE' && singleGameActive) {
      if (confirm('게임 도중 나가면 1패가 기록됩니다. 정말 나가시겠습니까?')) {
        exitSingleMidGame();
      }
    } else if (activeMode === 'MULTI' && window.SnowMulti.isActiveGame()) {
      if (confirm('경기 도중 나가면 1패가 기록되고 상대방은 부전승을 얻습니다. 나가시겠습니까?')) {
        window.SnowMulti.handleSelfSurrenderOrExit();
      }
    } else {
      window.SnowEngine.stop();
      showScreen(activeMode === 'MULTI' ? 'lobby' : 'main');
    }
  });

  // Browser Back Button Protection
  window.addEventListener('popstate', () => {
    if (activeMode === 'SINGLE' && singleGameActive) {
      if (confirm('게임 중 뒤로가기를 누르면 1패가 기록됩니다. 나가시겠습니까?')) {
        exitSingleMidGame();
      } else {
        try { history.pushState({ inGame: true }, ''); } catch {}
      }
    } else if (activeMode === 'MULTI' && window.SnowMulti.isActiveGame()) {
      if (confirm('멀티 경기 중 뒤로가기를 누르면 1패가 기록됩니다. 나가시겠습니까?')) {
        window.SnowMulti.handleSelfSurrenderOrExit();
      } else {
        try { history.pushState({ inGame: true }, ''); } catch {}
      }
    }
  });

  // Single-mode abrupt close recovery
  window.addEventListener('beforeunload', () => {
    if (activeMode === 'SINGLE' && singleGameActive) {
      singleGameActive = false;
      window.SnowStorage.recordOutcome(profile, 'lose');
      window.SnowStorage.clearActiveGameSession();
    }
  });

  const abrupt = window.SnowStorage.consumeAbruptSession();
  if (abrupt) {
    window.SnowStorage.recordOutcome(profile, 'lose');
    setTimeout(() => {
      toast('이전 게임이 비정상 종료되어 1패가 기록되었습니다.', 'error');
    }, 450);
  }

  // Boot UI
  refreshProfileUI();
  renderGenderMiniPreviews();
  startHeroShowcaseAnimation();
  startBackgroundSnow();
  showScreen('main');
});
