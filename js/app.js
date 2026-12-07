/**
 * Crazy Snowball — Main Application Controller
 * Handles Main Screen (ID, Gender live preview, Rank Badge), Ambient Snow,
 * Single 30-Stage Challenge (starts from highest recorded stage), Rules Modal,
 * and bridges Multiplayer UI.
 */
document.addEventListener('DOMContentLoaded', () => {
  const $ = (id) => document.getElementById(id);

  // Screens
  const screenMain = $('screen-main');
  const screenLobby = $('screen-lobby');
  const screenGame = $('screen-game');

  // Main Screen Controls
  const inputPlayerId = $('input-player-id');
  const mainRankBadge = $('main-rank-badge');
  const mainRankName = $('main-rank-name');
  const mainRecordText = $('main-record-text');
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

  // Modals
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
  let activeMode = 'IDLE'; // 'IDLE' | 'SINGLE' | 'MULTI'
  let currentSingleStage = profile.highestStage;
  let singleGameActive = false;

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
    }, 3000);
  }

  // ==================== SCREEN ROUTING ====================
  function showScreen(name) {
    [screenMain, screenLobby, screenGame].forEach((s) => s.classList.remove('active'));
    if (name === 'main') screenMain.classList.add('active');
    else if (name === 'lobby') screenLobby.classList.add('active');
    else if (name === 'game') {
      screenGame.classList.add('active');
      requestAnimationFrame(() => window.SnowEngine.handleResize());
    }
  }

  function closeAllModals() {
    [modalCreateRoom, modalWaitingRoom, modalResult, modalGuide].forEach((m) => m.classList.add('hidden'));
  }

  // ==================== PROFILE & CHARACTER PREVIEWS ====================
  function refreshProfileUI() {
    const rank = window.SnowStorage.getRankInfo(profile.highestStage, profile.cleared30);
    const badgeSvg = window.SnowStorage.getRankBadgeSvg(profile.highestStage, profile.cleared30);
    const recText = window.SnowStorage.formatRecord(profile);

    mainRankBadge.innerHTML = badgeSvg;
    mainRankBadge.title = `${rank.name} (최고 ${profile.highestStage}단계)`;
    mainRankName.textContent = profile.cleared30
      ? `👑 ${rank.name} · 30단계 정복!`
      : `${rank.name} · 최고 ${profile.highestStage}단계`;
    mainRecordText.textContent = recText;
    const curStageChar = window.SnowChars.getStageChar(profile.highestStage);
    singleStartDesc.textContent = profile.cleared30
      ? `최고 난이도 30단계 (${curStageChar.name}) 도전! · 총 30단계`
      : `최고 기록 ${profile.highestStage}단계 (${curStageChar.name})부터 시작 · 총 30단계`;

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

  // Animated cute showcase on Main Screen (Protagonist + Current Stage AI Character!)
  function startHeroShowcaseAnimation() {
    const ctx = heroPreviewCanvas.getContext('2d');
    const drawFrame = (ts) => {
      if (screenMain.classList.contains('active')) {
        ctx.clearRect(0, 0, heroPreviewCanvas.width, heroPreviewCanvas.height);

        // Snow mound ground (fitted cleanly to 220x104 compact showcase)
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(110, 94, 96, 18, 0, 0, Math.PI * 2);
        ctx.fill();

        const t = ts * 0.003;
        const protag = window.SnowChars.getProtagonist(profile.gender);
        const stageAi = window.SnowChars.getStageChar(profile.highestStage);

        // Cute mini snowman in middle-back
        ctx.save();
        ctx.translate(110, 62);
        ctx.scale(0.84, 0.84);
        window.SnowChars.drawObstacle(ctx, { x: 0, y: 0, w: 44, h: 44, type: 'snowman' });
        ctx.restore();

        // Left: Selected Protagonist (Male or Female)
        window.SnowChars.drawCharacter(ctx, 56, 67, {
          spec: protag,
          scale: 1.04,
          walkPhase: t * 2,
          speedRatio: 0,
          hasSnowball: true,
          showMeTag: false
        });

        // Right: Current Highest Stage AI Character
        window.SnowChars.drawCharacter(ctx, 164, 67, {
          spec: stageAi,
          scale: 0.98,
          walkPhase: t * 2 + 1.5,
          speedRatio: 0,
          hasSnowball: true,
          showMeTag: false
        });

        // Floating sparkle snowball arc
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

  // Ambient falling snow behind screens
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
  function renderLifePips(container, aliveCount) {
    container.innerHTML = '';
    for (let i = 0; i < 3; i++) {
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

  function updateHud({ timeLeft, myAlive, enemyAlive }) {
    hudTimerText.textContent = formatTimer(timeLeft);
    hudTimerPill.classList.toggle('urgent', timeLeft <= 30);
    renderLifePips(hudMyLives, myAlive);
    renderLifePips(hudEnemyLives, enemyAlive);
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

  // ==================== SINGLE PLAYER 30-STAGE FLOW ====================
  function startSingleStage(stage) {
    activeMode = 'SINGLE';
    currentSingleStage = Math.max(1, Math.min(30, stage));
    singleGameActive = true;
    window.SnowStorage.setActiveGameSession('SINGLE');
    try { history.pushState({ inGame: true }, ''); } catch {}

    closeAllModals();
    showScreen('game');

    const stgChar = window.SnowChars.getStageChar(currentSingleStage);
    hudStageTitle.textContent = `싱글 ${currentSingleStage}단계 · ${stgChar.name}`;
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

    const prevRank = window.SnowStorage.getRankInfo(profile.highestStage, profile.cleared30);
    const isWin = outcome.winnerTeam === 'A';
    const isDraw = outcome.winnerTeam === 'draw';
    const resultKey = isWin ? 'win' : isDraw ? 'draw' : 'lose';

    window.SnowStorage.recordOutcome(profile, resultKey);

    let unlockHtml = '';
    if (isWin) {
      window.SnowAudio.win();
      window.SnowStorage.advanceStageIfHigher(profile, currentSingleStage);
      const newRank = window.SnowStorage.getRankInfo(profile.highestStage, profile.cleared30);
      if (newRank.tier > prevRank.tier) {
        const newSvg = window.SnowStorage.getRankBadgeSvg(profile.highestStage, profile.cleared30);
        unlockHtml = `<span class="inline-badge">${newSvg}</span> <span>새 계급 승급! <b>${newRank.name}</b> 마크 획득!</span>`;
      }
    } else if (isDraw) {
      window.SnowAudio.draw();
    } else {
      window.SnowAudio.lose();
    }

    refreshProfileUI();

    const reasonLine = outcome.reason === 'time'
      ? `제한시간 3분 종료! (아군 ${outcome.aliveA}명 vs 상대 ${outcome.aliveB}명)`
      : isWin
      ? `${currentSingleStage}단계 상대편 캐릭터를 모두 처치했습니다!`
      : isDraw
      ? '양 팀이 동시에 모두 쓰러져 무승부입니다!'
      : '우리 팀 캐릭터가 모두 쓰러졌습니다. 다시 도전해 보세요!';

    const buttons = [];

    if (isWin) {
      if (currentSingleStage < 30) {
        const nextStage = currentSingleStage + 1;
        const nextChar = window.SnowChars.getStageChar(nextStage);
        const btnNext = document.createElement('button');
        btnNext.className = 'btn-primary-snow';
        btnNext.textContent = `➡️ 다음 단계로 진행 (${nextStage}단계 · ${nextChar.name})`;
        btnNext.onclick = () => {
          window.SnowAudio.click();
          startSingleStage(nextStage);
        };
        buttons.push(btnNext);
      } else {
        // Stage 30 Grand Victory!
        const btnReplay30 = document.createElement('button');
        btnReplay30.className = 'btn-primary-snow';
        btnReplay30.textContent = '👑 30단계 최고 난이도 다시 도전';
        btnReplay30.onclick = () => {
          window.SnowAudio.click();
          startSingleStage(30);
        };
        const btnFrom1 = document.createElement('button');
        btnFrom1.className = 'btn-pink-snow';
        btnFrom1.textContent = '❄️ 1단계부터 다시 즐기기';
        btnFrom1.onclick = () => {
          window.SnowAudio.click();
          startSingleStage(1);
        };
        buttons.push(btnReplay30, btnFrom1);
      }
    } else {
      // Loss or Draw -> Retry current stage!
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
      showScreen('main');
    };
    buttons.push(btnHome);

    showResultModal({
      icon: isWin ? (currentSingleStage === 30 ? '👑' : '🏆') : isDraw ? '🤝' : '⛄',
      tag: currentSingleStage === 30 && isWin ? 'ALL 30 STAGES CONQUERED!' : `STAGE ${currentSingleStage} / 30`,
      title: isWin
        ? (currentSingleStage === 30 ? '30단계 눈의 여왕 정복!' : `${currentSingleStage}단계 승리!`)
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
        const badgeSvg = window.SnowStorage.getRankBadgeSvg(r.hostStage || 1, Boolean(r.hostCleared30));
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
    openWaitingRoom({ title, isHost, host, guest, statusMsg, showStartBtn, startSec }) {
      waitRoomTitle.textContent = title;
      waitHostBadge.innerHTML = window.SnowStorage.getRankBadgeSvg(host.highestStage, host.cleared30);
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
      waitGuestBadge.innerHTML = window.SnowStorage.getRankBadgeSvg(guest.highestStage, guest.cleared30);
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
      ctx.font = '34px sans-serif';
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

  // Main Menu: Single -> starts right at user's highest recorded stage!
  btnMenuSingle.addEventListener('click', () => {
    window.SnowAudio.init();
    if (!validateNickname()) return;
    window.SnowAudio.click();
    startSingleStage(profile.highestStage);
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

  // Browser Back Button Protection During Active Match (matches jump2you!)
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

  // Single-mode abrupt close recovery (multi abrupt close also recorded if session existed)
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
