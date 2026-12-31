/**
 * Crazy Snowball — Main Application Controller (120-Stage + Trilingual KO/EN/ES Edition)
 * Handles:
 * - Auto device language detection (ko -> 한글, es -> ESP, all others -> ENG) & live switcher
 * - Main Screen (ID, 4-Tier Progressive Rank Badge, Stage Selector <= highestStage, Gender Preview)
 * - 120-Stage Single Challenge (3 / 5 / 7 / 9 enemies, Allied AI distinct color & 3~5 stages lower)
 * - Grand 120-Stage Champion Celebration Screen with Fireworks & Confetti
 * - Multiplayer Lobby / Waiting Room / Real-Time Match Bridge
 */
document.addEventListener('DOMContentLoaded', () => {
  const $ = (id) => document.getElementById(id);
  const I18N = window.SnowI18N;
  const t = (key, vars) => I18N.t(key, vars);

  // Screens
  const screenMain = $('screen-main');
  const screenLobby = $('screen-lobby');
  const screenGame = $('screen-game');
  const screenChampion = $('screen-champion');

  // Main Screen Controls
  const langSwitcher = $('lang-switcher');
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
  const btnMainRewardBoost = $('btn-main-reward-boost');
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
  const arenaCanvasWrap = $('arena-canvas-wrap');
  const gameCanvas = $('game-canvas');
  const arenaBanner = $('arena-banner');

  // Grand Champion 120 Screen Controls
  const celebrationCanvas = $('celebration-canvas');
  const championEmblem = $('champion-emblem');
  const championDesc = $('champion-desc');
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
  let selectedStage = profile.highestStage;
  let activeModalTier = window.SnowStorage.getStageTierInfo(selectedStage).tier;
  let activeMode = 'IDLE'; // 'IDLE' | 'SINGLE' | 'MULTI'
  let currentSingleStage = selectedStage;
  let singleGameActive = false;

  let celebrationRaf = null;
  let celebrationRevealTimer = null;

  // ==================== FREE BONUS STARTER BOOST (RANDOM 5s INVINCIBLE OR 5s RAPID FIRE) ====================
  let pendingStarterBoost = null; // null | 'invincible' | 'rapid_fire'

  function rollRandomBonus() {
    return Math.random() < 0.5 ? 'invincible' : 'rapid_fire';
  }

  function refreshRewardBoostButton() {
    if (!btnMainRewardBoost) return;
    btnMainRewardBoost.classList.remove('hidden');
    btnMainRewardBoost.classList.toggle('boost-ready', Boolean(pendingStarterBoost));
    btnMainRewardBoost.classList.toggle('boost-invincible', pendingStarterBoost === 'invincible');
    btnMainRewardBoost.classList.toggle('boost-rapid', pendingStarterBoost === 'rapid_fire');
    if (pendingStarterBoost === 'invincible') {
      btnMainRewardBoost.textContent = t('btnRewardBoostActiveInv');
    } else if (pendingStarterBoost === 'rapid_fire') {
      btnMainRewardBoost.textContent = t('btnRewardBoostActiveRapid');
    } else {
      btnMainRewardBoost.textContent = t('btnRewardBoostMain');
    }
  }

  function grantFreeBonusBoost(onGranted) {
    const rolled = rollRandomBonus();
    if (window.SnowAudio.bonusRoll) window.SnowAudio.bonusRoll(rolled === 'invincible');
    else if (window.SnowAudio.itemPickup) window.SnowAudio.itemPickup(rolled === 'invincible');
    if (typeof onGranted === 'function') onGranted(rolled);
  }

  // ==================== TRILINGUAL UI APPLICATION ====================
  function applyLanguageUI(lang, persist = true) {
    I18N.setLang(lang, persist);
    document.title = t('pageTitle');

    // Static text elements
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      el.textContent = t(key);
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const key = el.getAttribute('data-i18n-html');
      el.innerHTML = t(key);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      el.placeholder = t(key);
    });

    // Update tooltips & tier tab enemy counts
    btnSoundMain.title = t('soundTitle');
    btnSoundGame.title = t('soundTitle');
    btnStageSelect.title = t('stageBtnTitle');
    [3, 5, 7, 9].forEach((cnt, idx) => {
      const subEl = $(`tier-tab-sub-${idx + 1}`);
      if (subEl) subEl.textContent = t('tierTabEnemy', { cnt });
    });

    // Active state on language pills
    if (langSwitcher) {
      langSwitcher.querySelectorAll('.lang-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.lang === I18N.getLang());
      });
    }

    refreshProfileUI();
    refreshRewardBoostButton();
    if (!modalStageSelect.classList.contains('hidden')) {
      openStageSelectModal();
    }
  }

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
      hudTimerPill.classList.remove('urgent', 'critical');
      if (arenaCanvasWrap) arenaCanvasWrap.classList.remove('showdown-glow');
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
    mainRankBadge.title = `${rank.name} (${t('stageBtn', { n: profile.highestStage })})`;
    mainRankName.textContent = profile.cleared120
      ? t('rankMetaCleared', { rank: rank.name })
      : t('rankMetaHighest', { rank: rank.name, n: profile.highestStage });
    mainRecordText.textContent = recText;

    btnStageSelectText.textContent = t('stageBtn', { n: selectedStage });

    const selTier = window.SnowStorage.getStageTierInfo(selectedStage);
    const selCharName = I18N.getCharName(selectedStage);
    if (selectedStage < profile.highestStage) {
      singleStartDesc.textContent = t('singleDescSelected', { stage: selectedStage, char: selCharName, cnt: selTier.enemyCount });
    } else if (profile.cleared120) {
      singleStartDesc.textContent = t('singleDescCleared', { char: selCharName });
    } else {
      singleStartDesc.textContent = t('singleDescHighest', { stage: selectedStage, char: selCharName, cnt: selTier.enemyCount });
    }

    lobbyRankBadge.innerHTML = badgeSvg;
    lobbyPlayerName.textContent = profile.nickname || '-';
    lobbyPlayerRecord.textContent = recText;

    hudRankBadge.innerHTML = badgeSvg;
    hudPlayerName.textContent = profile.nickname || '-';
    hudRecordText.textContent = recText;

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
    stageModalHint.innerHTML = t('stageModalHint', { max: profile.highestStage });
    btnJumpHighest.textContent = t('btnJumpHighest', { n: profile.highestStage });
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
      const charName = I18N.getCharName(s);
      const shortName = charName.length > 6 ? charName.slice(0, 6) : charName;

      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'stage-cell';
      if (!unlocked) cell.classList.add('locked');
      if (isSelected) cell.classList.add('selected');
      if (isHighest) cell.classList.add('highest');
      cell.disabled = !unlocked;

      cell.innerHTML = unlocked
        ? `<span class="sc-num">${s}</span><span class="sc-sub">${isHighest ? t('stageCellHighest') : escapeHtml(shortName)}</span>`
        : `<span class="sc-num">🔒</span><span class="sc-sub">${t('stageCellLocked', { n: s })}</span>`;

      if (unlocked) {
        cell.onclick = () => {
          window.SnowAudio.click();
          selectedStage = clampSelectedStage(s);
          refreshProfileUI();
          modalStageSelect.classList.add('hidden');
          const ti = window.SnowStorage.getStageTierInfo(selectedStage);
          toast(t('toastStageSelected', { stage: selectedStage, char: charName, cnt: ti.enemyCount }), 'info');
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

        const tSec = ts * 0.003;
        const protag = window.SnowChars.getProtagonist(profile.gender);
        const stageAi = window.SnowChars.getTeamStageChar(selectedStage, false);

        ctx.save();
        ctx.translate(110, 62);
        ctx.scale(0.84, 0.84);
        window.SnowChars.drawObstacle(ctx, { x: 0, y: 0, w: 44, h: 44, type: 'snowman' });
        ctx.restore();

        const arcPhase = (tSec * 0.85) % 2; // 0..1: hero throws right, 1..2: AI throws left
        const isHeroThrowing = arcPhase < 1;
        const arcProg = isHeroThrowing ? arcPhase : (arcPhase - 1);
        const heroThrowAnim = isHeroThrowing && arcProg < 0.35 ? (1 - arcProg / 0.35) : 0;
        const aiThrowAnim = !isHeroThrowing && arcProg < 0.35 ? (1 - arcProg / 0.35) : 0;

        window.SnowChars.drawCharacter(ctx, 56, 67, {
          spec: protag,
          scale: 1.04,
          walkPhase: tSec * 2.2,
          speedRatio: 0.22,
          hasSnowball: !isHeroThrowing,
          throwAnim: heroThrowAnim,
          throwDirX: 0.9,
          throwDirY: -0.35,
          showMeTag: false
        });

        window.SnowChars.drawCharacter(ctx, 164, 67, {
          spec: stageAi,
          scale: 0.98,
          walkPhase: tSec * 2.2 + 1.5,
          speedRatio: 0.22,
          hasSnowball: isHeroThrowing,
          throwAnim: aiThrowAnim,
          throwDirX: -0.9,
          throwDirY: -0.35,
          showMeTag: false
        });

        const arcX = isHeroThrowing ? (76 + arcProg * 68) : (144 - arcProg * 68);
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

    const nick = profile.nickname || 'Champion';
    championDesc.textContent = t('champDesc', { nick });
    championEmblem.innerHTML = window.SnowStorage.getRankBadgeSvg(120, true);
    championCelebrateNote.textContent = t('champNoteBurst');
    championCelebrateNote.classList.remove('hidden');
    championActions.classList.add('hidden');

    window.SnowAudio.grandChampion();
    startFireworksAnimation();

    if (celebrationRevealTimer) clearTimeout(celebrationRevealTimer);
    celebrationRevealTimer = setTimeout(() => {
      championCelebrateNote.textContent = t('champNoteDone');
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

    launchBurst();
    setTimeout(launchBurst, 220);

    const frame = (ts) => {
      ctx.clearRect(0, 0, celebrationCanvas.width, celebrationCanvas.height);

      if (ts >= nextBurstAt) {
        launchBurst();
        nextBurstAt = ts + 420 + Math.random() * 380;
      }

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
      toast(t('toastNeedId'), 'warn');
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
    hudTimerPill.classList.toggle('urgent', timeLeft <= 30 && timeLeft > 10);
    hudTimerPill.classList.toggle('critical', timeLeft <= 10);
    if (arenaCanvasWrap) {
      arenaCanvasWrap.classList.toggle('showdown-glow', timeLeft <= 30);
    }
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
  function startSingleStage(stage, forceStarterBoost = null) {
    const safeStage = clampSelectedStage(stage);
    const chosenBoost = forceStarterBoost || pendingStarterBoost || null;
    pendingStarterBoost = null;
    refreshRewardBoostButton();

    activeMode = 'SINGLE';
    currentSingleStage = safeStage;
    singleGameActive = true;
    window.SnowStorage.setActiveGameSession('SINGLE');
    try { history.pushState({ inGame: true }, ''); } catch {}

    closeAllModals();
    showScreen('game');

    const charName = I18N.getCharName(currentSingleStage);
    const tierInfo = window.SnowStorage.getStageTierInfo(currentSingleStage);
    hudStageTitle.textContent = t('hudSingleTitle', {
      stage: currentSingleStage,
      char: charName,
      cnt: tierInfo.enemyCount
    });
    refreshProfileUI();

    window.SnowEngine.startMatch({
      mode: 'SINGLE',
      stage: currentSingleStage,
      hostGender: profile.gender,
      starterBoost: chosenBoost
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
      selectedStage = profile.highestStage;
      refreshProfileUI();

      if (currentSingleStage >= window.SnowStorage.MAX_STAGE) {
        showGrandChampionCelebration();
        return;
      }

      window.SnowAudio.win();
      const newRank = window.SnowStorage.getRankInfo(profile.highestStage, profile.cleared120);
      if (newRank.rankScore > prevRank.rankScore) {
        const newSvg = window.SnowStorage.getRankBadgeSvg(profile.highestStage, profile.cleared120);
        unlockHtml = `<span class="inline-badge">${newSvg}</span> <span>${t('resRankUnlock', { rank: newRank.name })}</span>`;
      }
    } else if (isDraw) {
      window.SnowAudio.draw();
      refreshProfileUI();
    } else {
      window.SnowAudio.lose();
      refreshProfileUI();
    }

    const reasonLine = outcome.reason === 'time'
      ? t('resTimeDesc', { my: outcome.aliveA, opp: outcome.aliveB })
      : isWin
      ? t('resSingleWinDesc', { stage: currentSingleStage })
      : isDraw
      ? t('resDrawDesc')
      : t('resSingleLoseDesc');

    const buttons = [];

    if (isWin) {
      const nextStage = Math.min(window.SnowStorage.MAX_STAGE, currentSingleStage + 1);
      const nextCharName = I18N.getCharName(nextStage);
      const nextTier = window.SnowStorage.getStageTierInfo(nextStage);
      const btnNext = document.createElement('button');
      btnNext.className = 'btn-primary-snow';
      btnNext.textContent = t('btnNextStage', { stage: nextStage, char: nextCharName, cnt: nextTier.enemyCount });
      btnNext.onclick = () => {
        window.SnowAudio.click();
        startSingleStage(nextStage);
      };
      buttons.push(btnNext);
    } else {
      const btnRetry = document.createElement('button');
      btnRetry.className = 'btn-primary-snow';
      btnRetry.textContent = t('btnRetryStage', { stage: currentSingleStage });
      btnRetry.onclick = () => {
        window.SnowAudio.click();
        startSingleStage(currentSingleStage);
      };
      buttons.push(btnRetry);

      // Free Bonus Boost Retry (Randomly 5s Invincible Shield OR 5s Unlimited Snowballs!)
      const btnRewardRetry = document.createElement('button');
      btnRewardRetry.className = 'btn-reward-gold';
      btnRewardRetry.textContent = t('btnRewardBoostRetry');
      btnRewardRetry.onclick = () => {
        window.SnowAudio.click();
        grantFreeBonusBoost((rolled) => {
          startSingleStage(currentSingleStage, rolled);
        });
      };
      buttons.push(btnRewardRetry);
    }

    const btnHome = document.createElement('button');
    btnHome.className = 'btn-soft';
    btnHome.textContent = t('btnHome');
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
        ? t('resWinTitle', { stage: currentSingleStage })
        : isDraw
        ? t('resDrawTitle', { stage: currentSingleStage })
        : t('resLoseTitle', { stage: currentSingleStage }),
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
    toast(t('toastMidExitLoss'), 'error');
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
              <span>${escapeHtml(t('roomHostPrefix', { nick: r.hostNick }))}</span>
            </div>
          </div>
          <button class="room-join-btn">${escapeHtml(t('btnJoinRoom'))}</button>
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
      btnHostStartGame.textContent = t('btnHostStart', { sec: startSec });
      modalWaitingRoom.classList.remove('hidden');
    },
    setWaitingGuestJoined(guest) {
      waitGuestSlot.classList.add('ready');
      waitGuestBadge.innerHTML = window.SnowStorage.getRankBadgeSvg(guest.highestStage, guest.cleared120);
      waitGuestName.textContent = guest.nick;
      waitGuestName.classList.remove('waiting-text');
      waitGuestSub.textContent = t('teamDesc');
      window.SnowChars.renderPortraitCanvas(waitGuestCanvas, window.SnowChars.getProtagonist(guest.gender), 1.05);
    },
    resetWaitingGuestSlot() {
      waitGuestSlot.classList.remove('ready');
      waitGuestBadge.innerHTML = '';
      waitGuestName.textContent = t('guestWaiting');
      waitGuestName.classList.add('waiting-text');
      waitGuestSub.textContent = t('guestWaitSub');
      const ctx = waitGuestCanvas.getContext('2d');
      ctx.clearRect(0, 0, waitGuestCanvas.width, waitGuestCanvas.height);
      ctx.font = '32px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⏳', waitGuestCanvas.width / 2, waitGuestCanvas.height / 2);
      btnHostStartGame.classList.add('hidden');
      waitStatusMsg.textContent = t('waitOtherPlayer');
    },
    updateWaitingCountdown(isHostFlag, sec) {
      if (isHostFlag) {
        btnHostStartGame.classList.remove('hidden');
        btnHostStartGame.textContent = t('btnHostStart', { sec });
        waitStatusMsg.textContent = t('waitHostCountdown', { sec });
      } else {
        waitStatusMsg.textContent = t('waitGuestCountdown', { sec });
      }
    },
    closeWaitingRoom() {
      modalWaitingRoom.classList.add('hidden');
    },
    setGameHeaderForMulti(oppNick, aiStage) {
      activeMode = 'MULTI';
      const charName = I18N.getCharName(aiStage);
      hudStageTitle.textContent = t('hudMultiTitle', { opp: oppNick, char: charName });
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
  if (langSwitcher) {
    langSwitcher.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.SnowAudio.init();
        window.SnowAudio.click();
        applyLanguageUI(btn.dataset.lang, true);
      });
    });
  }

  inputPlayerId.value = profile.nickname || '';
  inputPlayerId.addEventListener('input', () => {
    profile.nickname = inputPlayerId.value.trim();
    window.SnowStorage.saveProfile(profile);
    refreshProfileUI();
  });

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
    toast(t('toastStageHighest', { stage: selectedStage }), 'info');
  });

  [btnCloseStageSelect, btnCancelStageSelect].forEach((b) => {
    b.addEventListener('click', () => {
      window.SnowAudio.click();
      modalStageSelect.classList.add('hidden');
    });
  });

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

  btnMenuSingle.addEventListener('click', () => {
    window.SnowAudio.init();
    if (!validateNickname()) return;
    window.SnowAudio.click();
    startSingleStage(selectedStage);
  });

  btnMenuMulti.addEventListener('click', () => {
    window.SnowAudio.init();
    if (!validateNickname()) return;
    window.SnowAudio.click();
    activeMode = 'MULTI';
    window.SnowMulti.enterLobby();
  });

  btnMenuGuide.addEventListener('click', () => {
    window.SnowAudio.init();
    window.SnowAudio.click();
    modalGuide.classList.remove('hidden');
  });
  if (btnMainRewardBoost) {
    btnMainRewardBoost.addEventListener('click', () => {
      window.SnowAudio.init();
      window.SnowAudio.click();
      if (pendingStarterBoost) {
        toast(pendingStarterBoost === 'invincible' ? t('toastRewardEarnedInv') : t('toastRewardEarnedRapid'), 'info');
        return;
      }
      grantFreeBonusBoost((rolled) => {
        pendingStarterBoost = rolled;
        refreshRewardBoostButton();
        toast(rolled === 'invincible' ? t('toastRewardEarnedInv') : t('toastRewardEarnedRapid'), 'info');
      });
    });
  }
  [btnCloseGuide, btnCloseGuideX].forEach((b) => {
    b.addEventListener('click', () => {
      window.SnowAudio.click();
      modalGuide.classList.add('hidden');
    });
  });

  btnLobbyBack.addEventListener('click', () => {
    window.SnowAudio.click();
    activeMode = 'IDLE';
    window.SnowMulti.leaveLobbyToMain();
  });

  btnOpenCreateRoom.addEventListener('click', () => {
    window.SnowAudio.click();
    inputRoomTitle.value = t('defaultRoomTitle', { nick: profile.nickname });
    modalCreateRoom.classList.remove('hidden');
    inputRoomTitle.focus();
  });

  btnCancelCreateRoom.addEventListener('click', () => {
    window.SnowAudio.click();
    modalCreateRoom.classList.add('hidden');
  });

  btnConfirmCreateRoom.addEventListener('click', () => {
    window.SnowAudio.click();
    const title = inputRoomTitle.value.trim() || t('defaultRoomTitle', { nick: profile.nickname });
    modalCreateRoom.classList.add('hidden');
    window.SnowMulti.createRoom(title);
  });

  btnRefreshRooms.addEventListener('click', () => {
    window.SnowAudio.click();
    window.SnowMulti.refreshRooms();
    toast(t('toastRefreshed'), 'info');
  });

  btnHostStartGame.addEventListener('click', () => {
    window.SnowAudio.click();
    window.SnowMulti.triggerHostStartGame();
  });

  btnLeaveWaitingRoom.addEventListener('click', () => {
    window.SnowMulti.leaveWaitingRoomByUser();
  });

  btnGameExit.addEventListener('click', () => {
    window.SnowAudio.click();
    if (activeMode === 'SINGLE' && singleGameActive) {
      if (confirm(t('confirmSingleExit'))) {
        exitSingleMidGame();
      }
    } else if (activeMode === 'MULTI' && window.SnowMulti.isActiveGame()) {
      if (confirm(t('confirmMultiExit'))) {
        window.SnowMulti.handleSelfSurrenderOrExit();
      }
    } else {
      window.SnowEngine.stop();
      showScreen(activeMode === 'MULTI' ? 'lobby' : 'main');
    }
  });

  window.addEventListener('popstate', () => {
    if (activeMode === 'SINGLE' && singleGameActive) {
      if (confirm(t('confirmBackSingle'))) {
        exitSingleMidGame();
      } else {
        try { history.pushState({ inGame: true }, ''); } catch {}
      }
    } else if (activeMode === 'MULTI' && window.SnowMulti.isActiveGame()) {
      if (confirm(t('confirmBackMulti'))) {
        window.SnowMulti.handleSelfSurrenderOrExit();
      } else {
        try { history.pushState({ inGame: true }, ''); } catch {}
      }
    }
  });

  window.addEventListener('beforeunload', () => {
    if (activeMode === 'SINGLE' && singleGameActive) {
      singleGameActive = false;
      window.SnowStorage.recordOutcome(profile, 'lose');
      window.SnowStorage.clearActiveGameSession();
    }
  });

  // Boot UI with auto-detected device language (KO / ES / EN) & persisted sound state
  applyLanguageUI(I18N.getLang(), false);
  syncSoundIcons();

  const abrupt = window.SnowStorage.consumeAbruptSession();
  if (abrupt) {
    window.SnowStorage.recordOutcome(profile, 'lose');
    refreshProfileUI();
    setTimeout(() => {
      toast(t('toastAbruptLoss'), 'error');
    }, 450);
  }

  // Android Hardware Back Button Bridge (called by MainActivity.java)
  window.handleAndroidBack = () => {
    if (!modalStageSelect.classList.contains('hidden')) {
      modalStageSelect.classList.add('hidden');
      return true;
    }
    if (!modalCreateRoom.classList.contains('hidden')) {
      modalCreateRoom.classList.add('hidden');
      return true;
    }
    if (!modalGuide.classList.contains('hidden')) {
      modalGuide.classList.add('hidden');
      return true;
    }
    if (!modalWaitingRoom.classList.contains('hidden')) {
      window.SnowMulti.leaveWaitingRoomByUser();
      return true;
    }
    if (!modalResult.classList.contains('hidden')) {
      if (activeMode === 'MULTI' && window.SnowMulti.exitPostMatch) {
        window.SnowMulti.exitPostMatch('lobby');
      } else {
        closeAllModals();
        window.SnowEngine.stop();
        activeMode = 'IDLE';
        showScreen('main');
      }
      return true;
    }
    if (screenChampion.classList.contains('active')) {
      if (!championActions.classList.contains('hidden')) {
        btnChampionHome.click();
      }
      return true;
    }
    if (screenGame.classList.contains('active')) {
      btnGameExit.click();
      return true;
    }
    if (screenLobby.classList.contains('active')) {
      btnLobbyBack.click();
      return true;
    }
    // On Main Screen with no modal open -> let native double-back exit handle it
    return false;
  };

  // Keyboard Enter & Escape + Backdrop click UX polish for inputs and modals
  inputPlayerId.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      inputPlayerId.blur();
    }
  });
  inputRoomTitle.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      btnConfirmCreateRoom.click();
    }
  });
  [modalStageSelect, modalCreateRoom, modalGuide].forEach((overlay) => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        window.SnowAudio.click();
        overlay.classList.add('hidden');
      }
    });
  });
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!modalStageSelect.classList.contains('hidden')) modalStageSelect.classList.add('hidden');
    else if (!modalCreateRoom.classList.contains('hidden')) modalCreateRoom.classList.add('hidden');
    else if (!modalGuide.classList.contains('hidden')) modalGuide.classList.add('hidden');
  });

  renderGenderMiniPreviews();
  startHeroShowcaseAnimation();
  startBackgroundSnow();
  showScreen('main');
});
