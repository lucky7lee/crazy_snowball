/**
 * Crazy Snowball — Full Trilingual Localization Engine (KO / EN / ES)
 * Auto-detects device language on first visit:
 * - Korean ('ko*') -> 'ko'
 * - Spanish ('es*') -> 'es'
 * - All other locales -> 'en'
 */
window.SnowI18N = (() => {
  const LANG_KEY = 'crazy_snowball_lang_v1';
  const SUPPORTED = ['ko', 'en', 'es'];

  function detectDeviceLang() {
    try {
      if (window.CrazySnowballAndroid && typeof window.CrazySnowballAndroid.getDeviceLanguage === 'function') {
        const nativeLang = String(window.CrazySnowballAndroid.getDeviceLanguage() || '').toLowerCase();
        if (nativeLang.startsWith('ko')) return 'ko';
        if (nativeLang.startsWith('es')) return 'es';
        if (nativeLang.startsWith('en')) return 'en';
      }
    } catch { /* ignore */ }
    const langs = Array.isArray(navigator.languages) && navigator.languages.length
      ? navigator.languages
      : [navigator.language || navigator.userLanguage || 'en'];
    for (let i = 0; i < langs.length; i++) {
      const code = String(langs[i] || '').toLowerCase();
      if (code.startsWith('ko')) return 'ko';
      if (code.startsWith('es')) return 'es';
      if (code.startsWith('en')) return 'en';
    }
    return 'en';
  }

  function loadInitialLang() {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved && SUPPORTED.includes(saved)) return saved;
    } catch { /* ignore */ }
    return detectDeviceLang();
  }

  let currentLang = loadInitialLang();

  const STRINGS = {
    ko: {
      pageTitle: '크레이지 스노우볼 - 실시간 눈싸움 배틀',
      winterPill: '❄️ WINTER ARENA',
      soundTitle: '사운드 켜기/끄기',
      titleMain: '크레이지',
      titleAccent: '스노우볼',
      subtitle: '실시간 눈싸움 서바이벌 · 120단계 & 온라인 대전',
      labelIdStage: '아이디 & 도전 단계 선택',
      idPlaceholder: '아이디 입력 (최대 10자)',
      stageBtn: '{n}단계',
      stageBtnTitle: '달성한 최고 단계 이하에서 도전 단계 선택',
      rankMetaHighest: '{rank} · 최고 {n}단계',
      rankMetaCleared: '👑 {rank} · 120단계 정복!',
      recordFmt: '{w}승 {l}패 {d}무',
      labelGender: '캐릭터 성별 선택',
      genderMale: '남자 캐릭터',
      genderMaleSub: '씩씩한 스노우 보이',
      genderFemale: '여자 캐릭터',
      genderFemaleSub: '상큼한 스노우 걸',
      menuSingle: '싱글게임',
      menuMulti: '멀티게임',
      menuMultiSub: '온라인 대기실 · 실시간 3:3 (유저1+AI2) 대전',
      menuGuide: '게임설명',
      menuGuideSub: '조작법 · 2분 결전 · 120단계 & 멀티 규칙',
      singleDescSelected: '선택 {stage}단계 ({char} · 적 {cnt}명) 시작',
      singleDescCleared: '최종 120단계 ({char} · 적 9명) 도전!',
      singleDescHighest: '최고 {stage}단계 ({char} · 적 {cnt}명) · 총 120단계',
      // Lobby
      btnBackMain: '← 메인',
      lobbyTitle: '❄️ 멀티게임 대기실',
      connConnecting: '서버 연결 중...',
      connOnline: '온라인 연결됨',
      connLocal: '로컬 탭 모드',
      connOffline: '연결 끊김 · 재연결',
      btnCreateRoom: '➕ 방 만들기',
      btnRefresh: '🔄 새로고침',
      roomListLabel: '개설된 눈싸움 방 목록',
      emptyRoomHtml: '현재 열려있는 방이 없습니다.<br />직접 방을 만들어 상대방을 기다려 보세요!',
      roomHostPrefix: '방장: {nick}',
      btnJoinRoom: '입장 ▶',
      toastRefreshed: '방 목록을 새로고침했습니다.',
      defaultRoomTitle: '{nick}님의 눈싸움방',
      // Create room modal
      createRoomTitle: '눈싸움 방 만들기',
      createRoomSub: '상대방이 알아볼 수 있는 방 제목을 입력해 주세요.',
      createRoomPlaceholder: '방 제목을 입력하세요',
      btnCreateConfirm: '방 생성하기',
      btnCancel: '취소',
      // Waiting room
      waitRoomTag: 'WAITING ROOM',
      roleHost: '방장',
      roleGuest: '참가자',
      teamDesc: '본인 1 + 아군 AI 2',
      guestWaiting: '대기 중...',
      guestWaitSub: '입장 대기 중',
      waitOtherPlayer: '다른 플레이어의 입장을 기다리고 있습니다...',
      waitGuestJoined: '입장 완료! 방장이 게임을 시작하기를 기다리고 있습니다...',
      waitHostCountdown: '상대방 입장 완료! 시작 버튼을 누르거나 {sec}초 후 자동 시작됩니다.',
      waitGuestCountdown: '방장이 게임을 시작할 예정입니다... ({sec}초 후 자동 시작)',
      btnHostStart: '❄️ 게임 시작 ({sec}초)',
      btnLeaveRoom: '방 나가기',
      toastGuestLeftWait: '참가자가 방을 나갔습니다. 새 상대를 기다립니다.',
      toastRoomClosed: '방장이 방을 닫아 대기실로 이동합니다.',
      // Game HUD & Canvas
      btnExit: '← 나가기',
      hudSingleTitle: '싱글 {stage}단계 · {char} (적 {cnt}명)',
      hudMultiTitle: '멀티 vs {opp} (AI: {char})',
      teamEnemy: '상대',
      teamAlly: '아군',
      hintMove: '🏃 이동: 내 진영 터치 / 방향키',
      hintPack: '❄️ 뭉치기: 길게 터치 / 우클릭 길게',
      hintThrow: '🎯 던지기: 상대 진영 터치·클릭',
      canvasEnemyZone: '상대 진영 · 터치/클릭으로 눈덩이 투척 🎯',
      canvasEnemyShowdown: '🔥 결전! 상대 진영 터치·클릭 투척 🎯',
      canvasMyZone: '우리 진영 · 터치로 이동 / 길게 눌러 뭉치기 ❄️',
      canvasMeTag: '★나',
      canvasReadyThrow: '❄️ 던지기 준비!',
      canvasNeedPack: '❄️ 길게 눌러 눈 뭉치기!',
      canvasRapidFire: '⚡ 무제한 투척!',
      canvasInvincible: '⭐ 무적!',
      itemInvincibleShort: '무적 10초',
      itemRapidShort: '무제한 10초',
      bannerItemInvincible: '🎁 아이템 낙하! ⭐ 10초 무적 방패!',
      bannerItemRapid: '🎁 아이템 낙하! ⚡ 10초 무제한 눈덩이!',
      bannerGotInvincible: '⭐ 10초 무적 발동! 눈덩이 방어!',
      bannerGotRapid: '⚡ 10초 무제한 투척 발동! 마음껏 던지세요!',
      bannerReady: '❄️ 눈싸움 시작 준비! ❄️',
      bannerStart: '🎯 START! 🎯',
      bannerShowdown: '🔥 최후의 30초 결전! 모든 장애물 소멸! 🔥',
      bannerSpectate: '💫 탈락! 아군 AI 응원 중...',
      // Stage Select Modal
      stageModalTitle: '🎯 도전 단계 선택',
      stageModalHint: '달성한 최고 단계(<strong>{max}단계</strong>) 이하에서만 선택할 수 있습니다. (미달성 잠금 🔒)',
      tierTabEnemy: '적 {cnt}명',
      stageCellHighest: '★최고',
      stageCellLocked: '{n}단계',
      btnJumpHighest: '최고 단계 ({n}단계)',
      btnClose: '닫기',
      toastStageSelected: '{stage}단계 ({char} · 적 {cnt}명)가 선택되었습니다.',
      toastStageHighest: '최고 단계({stage}단계)로 설정되었습니다.',
      // Results
      resWinTitle: '{stage}단계 승리!',
      resLoseTitle: '{stage}단계 패배',
      resDrawTitle: '{stage}단계 무승부',
      resTimeDesc: '제한시간 2분 종료! (아군 {my}명 vs 상대 {opp}명)',
      resSingleWinDesc: '{stage}단계 상대편 캐릭터를 모두 처치했습니다!',
      resSingleLoseDesc: '우리 팀 캐릭터가 모두 쓰러졌습니다. 다시 도전해 보세요!',
      resDrawDesc: '양 팀이 동시에 모두 쓰러져 무승부가 되었습니다!',
      resRankUnlock: '새 계급 승급! <b>{rank}</b> 마크 획득!',
      btnNextStage: '➡️ 다음 단계 ({stage}단계 · {char} / 적 {cnt}명)',
      btnRetryStage: '🔄 {stage}단계 재도전',
      btnRewardBoostRetry: '🎁 무료 보너스: 5초 무적 / 무제한 랜덤 재도전',
      btnRewardBoostMain: '🎁 무료 보너스: 다음 판 5초 무적 or 무제한 (랜덤)',
      btnRewardBoostActiveInv: '⭐ 당첨! 다음 판 [5초 무적 방패] 준비 완료!',
      btnRewardBoostActiveRapid: '⚡ 당첨! 다음 판 [5초 무제한 던지기] 준비 완료!',
      toastRewardEarnedInv: '⭐ 무료 보너스 당첨! 다음 싱글 게임 시작 시 5초 무적 방패가 발동됩니다!',
      toastRewardEarnedRapid: '⚡ 무료 보너스 당첨! 다음 싱글 게임 시작 시 5초 무제한 던지기가 발동됩니다!',
      toastRewardNotReady: '잠시 후 다시 시도해 주세요.',
      toastRewardCanceled: '보너스 적용이 취소되었습니다.',
      bannerStarterInvincible: '🎁 무료 보너스 당첨! ⭐ 5초 무적 방패 발동!',
      bannerStarterRapid: '🎁 무료 보너스 당첨! ⚡ 5초 무제한 던지기 발동!',
      btnHome: '🏠 메인메뉴로 돌아가기',
      // Multi Results
      multiTag: 'MULTIPLAYER BATTLE',
      multiWinTitle: '멀티 대전 승리!',
      multiLoseTitle: '멀티 대전 패배',
      multiDrawTitle: '무승부!',
      multiTimeDesc: '2분 제한시간 종료! 남은 인원 (아군 {my}명 vs 상대 {opp}명)',
      multiWinDesc: '{opp}님 팀의 모든 캐릭터를 눈덩이로 쓰러뜨렸습니다!',
      multiLoseDesc: '{opp}님 팀에게 아쉽게 패배했습니다.',
      btnRematch: '🔄 재대결 ({sec}초)',
      btnRematchWait: '재대결 대기 중... ({sec}초)',
      btnRematchAccept: '🔥 재대결 수락하기! ({sec}초)',
      rematchWaitingPeer: '상대방의 재대결 수락을 기다리고 있습니다...',
      rematchIncoming: '{nick}님이 재대결을 신청했습니다!',
      btnToLobby: '대기실로 돌아가기',
      toastPeerLeftPost: '{nick}님이 방을 나가 대기실로 이동합니다.',
      // Forfeit & Alerts
      toastNeedId: '아이디를 먼저 입력해 주세요!',
      toastMidExitLoss: '게임 중 나가기로 1패가 기록되었습니다.',
      toastAbruptLoss: '이전 게임이 비정상 종료되어 1패가 기록되었습니다.',
      toastForfeitWin: '{reason} 부전승(1승)을 획득했습니다! 대기실로 이동합니다.',
      reasonDisconnect: '상대방의 연결이 끊어져',
      reasonGuestLeft: '{nick}님이 게임 중 나가서',
      reasonHostLeft: '방장이 게임 중 나가서',
      reasonForfeit: '{nick}님이 기권하여',
      confirmSingleExit: '게임 도중 나가면 1패가 기록됩니다. 정말 나가시겠습니까?',
      confirmMultiExit: '경기 도중 나가면 1패가 기록되고 상대방은 부전승을 얻습니다. 나가시겠습니까?',
      confirmBackSingle: '게임 중 뒤로가기를 누르면 1패가 기록됩니다. 나가시겠습니까?',
      confirmBackMulti: '멀티 경기 중 뒤로가기를 누르면 1패가 기록됩니다. 나가시겠습니까?',
      // Champion 120 Screen
      champTitle: '싱글 게임 최종 우승!',
      champDesc: '{nick}님, 120단계의 모든 적들을 물리치고 전설의 눈싸움 챔피언에 등극하셨습니다!',
      champNoteBurst: '🎆 화려한 우승 축하 폭죽이 터지고 있습니다! 🎆',
      champNoteDone: '🏆 120단계 그랜드 우승을 진심으로 축하합니다! 🏆',
      // Guide Modal
      guideTitle: '📖 크레이지 스노우볼 게임설명',
      guideCloseBtn: '확인하고 게임하기 ❄️',
      guideH1: '🎯 게임 목표 (2분 제한시간 눈싸움 서바이벌)',
      guideP1: '우리 편 <strong>3명 (나 + 아군 AI 2명)</strong>과 상대 편이 눈밭에서 대결합니다. 제한시간 <strong>2분</strong> 안에 상대편 캐릭터를 모두 눈덩이로 맞혀 쓰러뜨리면 승리! 2분이 지나면 <strong>남은 캐릭터 수</strong>가 많은 팀이 승리합니다.',
      guideH2: '🎮 조작 방법 (스마트폰 & PC)',
      guideL1: '<strong>이동 (내 영역에서만 이동 가능):</strong> 스마트폰은 <b>내 진영 화면 터치</b>, PC는 <b>방향키(↑↓←→ / WASD)</b> 또는 내 진영 좌클릭/드래그!',
      guideL2: '<strong>눈덩이 뭉치기:</strong> 스마트폰은 <b>화면을 길게 터치</b>, PC는 <b>마우스 오른쪽 버튼 길게 누르기</b>(또는 <b>Space 키</b>)로 눈덩이를 뭉칩니다!',
      guideL3: '<strong>눈덩이 던지기:</strong> 눈덩이를 들고 있는 상태(또는 10초 무제한 발동 중)에서 <b>상대방 캐릭터나 상대 진영을 터치/클릭</b>하면 그 방향으로 힘껏 던집니다! (내 진영을 터치·클릭하면 이동합니다.)',
      guideH3: '⛄ 장애물 · 랜덤 아이템 & 최후의 30초 결전',
      guideP3: '매 경기 양쪽 진영에 1~2개의 장애물이 생성되며, <b>1분 30초(남은 30초)가 되면 모든 장애물이 소멸</b>합니다. 또한 약 <b>30% 확률</b>로 <b>⭐ 10초 무적 방패</b> 또는 <b>⚡ 10초 무제한 눈덩이</b> 아이템이 1~2개 낙하하며(<b>오직 유저만 획득 가능</b>), 싱글 모드에서는 <b>🎁 무료 보너스</b>로 다음 판 랜덤 <b>5초 무적 방패 또는 5초 무제한 던지기</b>를 받을 수 있습니다!',
      guideH4: '🏆 싱글게임 (총 120단계 & 4티어 계급 아이콘)',
      guideP4: '• <b>1~30단계 (아이스):</b> 적 3명 vs 아군 3명<br />• <b>31~60단계 (골드):</b> 적 5명 vs 아군 3명<br />• <b>61~90단계 (로얄):</b> 적 7명 vs 아군 3명<br />• <b>91~120단계 (레전드):</b> 적 9명 vs 아군 3명<br />아군 AI 2명은 민트 겨울복으로 구분되며 상대 AI보다 5단계 낮게 설정되어 유저의 활약이 승부를 가릅니다. 티어가 오를수록 계급 아이콘 색깔과 광채가 화려해지며, <b>120단계 우승</b> 시 화려한 우승 축하가 펼쳐집니다!',
      guideH5: '🌐 멀티게임 규칙',
      guideP5: '상대 유저(1명+AI 2명) vs 나(1명+AI 2명)로 실시간 3:3 대전을 펼칩니다. 방장이 입장 후 시작하거나 30초 후 자동 시작되며, <b>경기 중 나가거나 연결을 끊으면 1패가 기록되고 남은 상대방은 부전승(1승)</b>을 얻습니다.',
      // Tier & Rank labels
      tierShort1: '1티어 · 3인전',
      tierShort2: '2티어 · 5인전',
      tierShort3: '3티어 · 7인전',
      tierShort4: '4티어 · 9인전',
      tierPrefix: { 1: '', 2: '골드 ', 3: '로얄 ', 4: '레전드 ' },
      rankNames: {
        pvt: '이병', pfc: '일병', cpl: '상병', sgt: '병장',
        ssgt: '하사', sfc: '중사', msgt: '상사', sgtmaj: '원사',
        lt2: '소위', lt1: '중위', cpt: '대위',
        maj: '소령', ltcol: '중령', col: '대령',
        star1: '준장', star2: '소장', star3: '중장', star4: '대장', star5: '원수',
        emperor120: '눈싸움 그랜드 황제'
      },
      charNames: [
        '아기 병아리', '솜사탕 토끼', '꼬마 다람쥐', '모찌 햄스터', '복슬 강아지',
        '눈꽃 고양이', '뒤뚱 아기오리', '아기 펭귄', '말랑 아기물개', '코코아 곰돌이',
        '레서판다', '대나무 팬더', '북극여우', '겨울 아기사슴', '눈부엉이',
        '눈꽃 요정', '꼬마 산타', '루돌프 소녀', '스키 소년', '피겨 요정',
        '설원 눈표범', '허스키 대장', '포근 알파카', '눈나라 코알라', '눈꽃 마법사',
        '얼음 기사', '오로라 공주', '북극곰 선장', '서리 드래곤', '눈의 여왕'
      ]
    },

    en: {
      pageTitle: 'Crazy Snowball - Realtime Snowball Battle',
      winterPill: '❄️ WINTER ARENA',
      soundTitle: 'Toggle Sound',
      titleMain: 'CRAZY',
      titleAccent: 'SNOWBALL',
      subtitle: 'Realtime Snowball Survival · 120 Stages & Online PvP',
      labelIdStage: 'Nickname & Stage Select',
      idPlaceholder: 'Enter ID (max 10 chars)',
      stageBtn: 'Lv.{n}',
      stageBtnTitle: 'Select any unlocked stage up to your best',
      rankMetaHighest: '{rank} · Best Lv.{n}',
      rankMetaCleared: '👑 {rank} · All 120 Cleared!',
      recordFmt: '{w}W {l}L {d}D',
      labelGender: 'Choose Character',
      genderMale: 'Snow Boy',
      genderMaleSub: 'Brave Winter Hero',
      genderFemale: 'Snow Girl',
      genderFemaleSub: 'Bright Winter Hero',
      menuSingle: 'Single Play',
      menuMulti: 'Multiplayer',
      menuMultiSub: 'Online Lobby · Live 3v3 (1 Player + 2 AI)',
      menuGuide: 'How to Play',
      menuGuideSub: 'Controls · 2-Min Battle · 120 Stages & Rules',
      singleDescSelected: 'Start Lv.{stage} ({char} · {cnt} Enemies)',
      singleDescCleared: 'Challenge Final Lv.120 ({char} · 9 Enemies)!',
      singleDescHighest: 'Best Lv.{stage} ({char} · {cnt} Enemies) · 120 Total',
      // Lobby
      btnBackMain: '← Home',
      lobbyTitle: '❄️ Multiplayer Lobby',
      connConnecting: 'Connecting...',
      connOnline: 'Online',
      connLocal: 'Local Tab Mode',
      connOffline: 'Reconnecting...',
      btnCreateRoom: '➕ Create Room',
      btnRefresh: '🔄 Refresh',
      roomListLabel: 'Open Snowball Rooms',
      emptyRoomHtml: 'No open rooms right now.<br />Create a room and invite a challenger!',
      roomHostPrefix: 'Host: {nick}',
      btnJoinRoom: 'Join ▶',
      toastRefreshed: 'Room list refreshed.',
      defaultRoomTitle: "{nick}'s Snow Arena",
      // Create room modal
      createRoomTitle: 'Create Snowball Room',
      createRoomSub: 'Enter a room title for other players to see.',
      createRoomPlaceholder: 'Enter room title',
      btnCreateConfirm: 'Create Room',
      btnCancel: 'Cancel',
      // Waiting room
      waitRoomTag: 'WAITING ROOM',
      roleHost: 'Host',
      roleGuest: 'Guest',
      teamDesc: '1 Player + 2 AI',
      guestWaiting: 'Waiting...',
      guestWaitSub: 'Waiting for player',
      waitOtherPlayer: 'Waiting for another player to join...',
      waitGuestJoined: 'Joined! Waiting for host to start the match...',
      waitHostCountdown: 'Challenger joined! Press Start or auto-start in {sec}s.',
      waitGuestCountdown: 'Host will start soon... (Auto-start in {sec}s)',
      btnHostStart: '❄️ Start Game ({sec}s)',
      btnLeaveRoom: 'Leave Room',
      toastGuestLeftWait: 'Guest left the room. Waiting for a new challenger.',
      toastRoomClosed: 'Host closed the room. Returning to lobby.',
      // Game HUD & Canvas
      btnExit: '← Exit',
      hudSingleTitle: 'Lv.{stage} · {char} ({cnt} Enemies)',
      hudMultiTitle: 'PvP vs {opp} (AI: {char})',
      teamEnemy: 'Enemy',
      teamAlly: 'Ally',
      hintMove: '🏃 Move: Tap Side / Arrows',
      hintPack: '❄️ Pack: Long-Press / Right-Hold',
      hintThrow: '🎯 Throw: Tap/Click Enemy Side',
      canvasEnemyZone: 'Enemy Side · Tap/Click to Throw 🎯',
      canvasEnemyShowdown: '🔥 Showdown! Tap Enemy Side to Throw 🎯',
      canvasMyZone: 'Your Side · Tap to Move / Hold to Pack ❄️',
      canvasMeTag: '★ME',
      canvasReadyThrow: '❄️ READY!',
      canvasNeedPack: '❄️ Long-Press to Pack!',
      canvasRapidFire: '⚡ UNLIMITED!',
      canvasInvincible: '⭐ SHIELD!',
      itemInvincibleShort: 'Shield 10s',
      itemRapidShort: 'Rapid 10s',
      bannerItemInvincible: '🎁 Item Drop! ⭐ 10s Invincible Shield!',
      bannerItemRapid: '🎁 Item Drop! ⚡ 10s Unlimited Snowballs!',
      bannerGotInvincible: '⭐ 10s Invincibility Active!',
      bannerGotRapid: '⚡ 10s Unlimited Rapid-Fire Active!',
      bannerReady: '❄️ GET READY! ❄️',
      bannerStart: '🎯 START! 🎯',
      bannerShowdown: '🔥 FINAL 30s SHOWDOWN! COVER GONE! 🔥',
      bannerSpectate: '💫 KO! Cheering for Ally AI...',
      // Stage Select Modal
      stageModalTitle: '🎯 Select Stage',
      stageModalHint: 'Choose any unlocked stage up to <strong>Lv.{max}</strong>. (Locked 🔒)',
      tierTabEnemy: '{cnt} Foes',
      stageCellHighest: '★Best',
      stageCellLocked: 'Lv.{n}',
      btnJumpHighest: 'Best Stage (Lv.{n})',
      btnClose: 'Close',
      toastStageSelected: 'Selected Lv.{stage} ({char} · {cnt} Enemies).',
      toastStageHighest: 'Set to your best stage (Lv.{stage}).',
      // Results
      resWinTitle: 'Stage {stage} Clear!',
      resLoseTitle: 'Stage {stage} Defeat',
      resDrawTitle: 'Stage {stage} Draw',
      resTimeDesc: "Time's up (2 min)! Survivors (Ally {my} vs Enemy {opp})",
      resSingleWinDesc: 'You eliminated every enemy on Stage {stage}!',
      resSingleLoseDesc: 'Your whole team was knocked out. Try again!',
      resDrawDesc: 'Both teams went down together — it is a draw!',
      resRankUnlock: 'Rank Up! Unlocked <b>{rank}</b> Badge!',
      btnNextStage: '➡️ Next Stage (Lv.{stage} · {char} / {cnt} Foes)',
      btnRetryStage: '🔄 Retry Stage {stage}',
      btnRewardBoostRetry: '🎁 Free Bonus: Retry w/ Random 5s Boost!',
      btnRewardBoostMain: '🎁 Free Bonus: Random 5s Shield or Rapid Fire',
      btnRewardBoostActiveInv: '⭐ Ready! Next Match: [5s Invincible Shield]',
      btnRewardBoostActiveRapid: '⚡ Ready! Next Match: [5s Unlimited Throw]',
      toastRewardEarnedInv: '⭐ Bonus Rolled! Next Single match starts with 5s Invincible Shield!',
      toastRewardEarnedRapid: '⚡ Bonus Rolled! Next Single match starts with 5s Unlimited Throw!',
      toastRewardNotReady: 'Please try again in a moment.',
      toastRewardCanceled: 'Bonus canceled.',
      bannerStarterInvincible: '🎁 Free Bonus! ⭐ 5s Invincible Shield Active!',
      bannerStarterRapid: '🎁 Free Bonus! ⚡ 5s Unlimited Throw Active!',
      btnHome: '🏠 Back to Main Menu',
      // Multi Results
      multiTag: 'MULTIPLAYER BATTLE',
      multiWinTitle: 'Multiplayer Victory!',
      multiLoseTitle: 'Multiplayer Defeat',
      multiDrawTitle: 'Draw Match!',
      multiTimeDesc: "2-min time's up! Survivors (Ally {my} vs Enemy {opp})",
      multiWinDesc: "You defeated {opp}'s entire snowball team!",
      multiLoseDesc: "{opp}'s team won this round.",
      btnRematch: '🔄 Rematch ({sec}s)',
      btnRematchWait: 'Waiting for Rematch... ({sec}s)',
      btnRematchAccept: '🔥 Accept Rematch! ({sec}s)',
      rematchWaitingPeer: 'Waiting for opponent to accept rematch...',
      rematchIncoming: '{nick} requested a rematch!',
      btnToLobby: 'Return to Lobby',
      toastPeerLeftPost: '{nick} left the room. Returning to lobby.',
      // Forfeit & Alerts
      toastNeedId: 'Please enter your nickname first!',
      toastMidExitLoss: '1 loss recorded for leaving mid-game.',
      toastAbruptLoss: 'Previous match ended abruptly (+1 loss recorded).',
      toastForfeitWin: '{reason} You win by forfeit (+1 Win)! Returning to lobby.',
      reasonDisconnect: 'Opponent disconnected.',
      reasonGuestLeft: '{nick} left mid-game.',
      reasonHostLeft: 'Host left mid-game.',
      reasonForfeit: '{nick} forfeited.',
      confirmSingleExit: 'Leaving mid-game counts as 1 loss. Exit anyway?',
      confirmMultiExit: 'Leaving mid-match gives you 1 loss and opponent a forfeit win. Exit?',
      confirmBackSingle: 'Going back mid-game counts as 1 loss. Leave match?',
      confirmBackMulti: 'Going back mid-match counts as 1 loss. Leave match?',
      // Champion 120 Screen
      champTitle: 'GRAND CHAMPION!',
      champDesc: 'Congratulations, {nick}! You conquered all 120 stages and claimed the legendary Snowball Crown!',
      champNoteBurst: '🎆 Grand Victory Fireworks in Progress! 🎆',
      champNoteDone: '🏆 Hail the 120-Stage Snowball Legend! 🏆',
      // Guide Modal
      guideTitle: '📖 How to Play Crazy Snowball',
      guideCloseBtn: 'Got it — Let’s Play! ❄️',
      guideH1: '🎯 Objective (2-Min Snowball Survival)',
      guideP1: 'Lead your squad of <strong>3 (You + 2 Ally AI)</strong> against the opposing team. Knock out all enemies within <strong>2 minutes</strong> to win! If time expires, the team with <strong>more survivors</strong> wins.',
      guideH2: '🎮 Controls (Mobile & PC)',
      guideL1: '<strong>Move (Own Territory):</strong> <b>Tap/Drag your half</b> on mobile, or use <b>Arrow Keys / WASD</b> or Left-Click/Drag on PC.',
      guideL2: '<strong>Pack Snowball:</strong> <b>Long-Press</b> on mobile, or hold <b>Right-Click</b> (or <b>Space</b>) on PC until the snow ring fills!',
      guideL3: '<strong>Throw Snowball:</strong> While holding a snowball (or during 10s Rapid Fire), <b>Tap or Click the enemy side</b> to fire! (Tap your own side to keep moving freely.)',
      guideH3: '⛄ Obstacles, Power-Up Items & Final 30s Showdown',
      guideP3: 'Each side spawns 1–2 cover obstacles that vanish at <b>1:30 (30s left)</b>. In ~<b>30% of matches</b>, 1–2 power-ups drop: <b>⭐ 10s Invincible Shield</b> or <b>⚡ 10s Unlimited Throw</b> (<b>human players only</b>). In Single mode, tap <b>🎁 Free Bonus</b> for a random <b>5s Shield or 5s Rapid Fire</b> starter boost!',
      guideH4: '🏆 Single Mode (120 Stages & 4-Tier Badges)',
      guideP4: '• <b>Lv.1–30 (Ice):</b> 3 Enemies vs 3 Allies<br />• <b>Lv.31–60 (Gold):</b> 5 Enemies vs 3 Allies<br />• <b>Lv.61–90 (Royal):</b> 7 Enemies vs 3 Allies<br />• <b>Lv.91–120 (Legend):</b> 9 Enemies vs 3 Allies<br />Your 2 Ally AIs wear mint-green coats and are 5 tiers gentler so YOU shine as the hero! Clear higher tiers to evolve your badge colors, and beat <b>Stage 120</b> for the Grand Fireworks Celebration!',
      guideH5: '🌐 Multiplayer Rules',
      guideP5: 'Battle live 3v3 (1 Player + 2 AI per side). Host starts manually or auto-starts in 30s. <b>Leaving or disconnecting mid-match counts as 1 loss and grants the remaining player a forfeit win (+1 Win).</b>',
      tierShort1: 'Tier 1 · 3 Foes',
      tierShort2: 'Tier 2 · 5 Foes',
      tierShort3: 'Tier 3 · 7 Foes',
      tierShort4: 'Tier 4 · 9 Foes',
      tierPrefix: { 1: '', 2: 'Gold ', 3: 'Royal ', 4: 'Legend ' },
      rankNames: {
        pvt: 'Private', pfc: 'PFC', cpl: 'Corporal', sgt: 'Sergeant',
        ssgt: 'Staff Sgt', sfc: 'Sgt 1st', msgt: 'Master Sgt', sgtmaj: 'Sgt Major',
        lt2: '2nd Lt', lt1: '1st Lt', cpt: 'Captain',
        maj: 'Major', ltcol: 'Lt Col', col: 'Colonel',
        star1: 'Brig Gen', star2: 'Maj Gen', star3: 'Lt Gen', star4: 'General', star5: 'Marshal',
        emperor120: 'Grand Snow Emperor'
      },
      charNames: [
        'Baby Chick', 'Cotton Bunny', 'Tiny Squirrel', 'Mochi Hamster', 'Fluffy Puppy',
        'Snow Kitten', 'Winter Duck', 'Baby Penguin', 'Soft Seal', 'Cocoa Bear',
        'Red Panda', 'Bamboo Panda', 'Arctic Fox', 'Winter Fawn', 'Snowy Owl',
        'Frost Fairy', 'Mini Santa', 'Rudolph Girl', 'Ski Boy', 'Ice Skater',
        'Snow Leopard', 'Husky Chief', 'Cozy Alpaca', 'Snow Koala', 'Frost Mage',
        'Ice Knight', 'Aurora Girl', 'Polar Captain', 'Frost Dragon', 'Snow Queen'
      ]
    },

    es: {
      pageTitle: 'Crazy Snowball - Batalla de Bolas de Nieve',
      winterPill: '❄️ ARENA INVIERNO',
      soundTitle: 'Sonido Sí/No',
      titleMain: 'CRAZY',
      titleAccent: 'SNOWBALL',
      subtitle: 'Batalla de Nieve en Vivo · 120 Niveles y Online',
      labelIdStage: 'Apodo y Selección de Nivel',
      idPlaceholder: 'Tu apodo (máx. 10)',
      stageBtn: 'Nv.{n}',
      stageBtnTitle: 'Elige cualquier nivel desbloqueado',
      rankMetaHighest: '{rank} · Máx. Nv.{n}',
      rankMetaCleared: '👑 {rank} · ¡120 Superados!',
      recordFmt: '{w}V {l}D {d}E',
      labelGender: 'Elige tu Personaje',
      genderMale: 'Chico Nieve',
      genderMaleSub: 'Héroe Valiente',
      genderFemale: 'Chica Nieve',
      genderFemaleSub: 'Heroína Alegre',
      menuSingle: 'Un Jugador',
      menuMulti: 'Multijugador',
      menuMultiSub: 'Sala Online · 3 vs 3 (1 Jugador + 2 IA)',
      menuGuide: 'Cómo Jugar',
      menuGuideSub: 'Controles · 2 Min · 120 Niveles y Reglas',
      singleDescSelected: 'Iniciar Nv.{stage} ({char} · {cnt} Rivales)',
      singleDescCleared: '¡Desafío Final Nv.120 ({char} · 9 Rivales)!',
      singleDescHighest: 'Máx. Nv.{stage} ({char} · {cnt} Rivales) · 120 Niveles',
      // Lobby
      btnBackMain: '← Inicio',
      lobbyTitle: '❄️ Sala Multijugador',
      connConnecting: 'Conectando...',
      connOnline: 'En línea',
      connLocal: 'Modo Local',
      connOffline: 'Reconectando...',
      btnCreateRoom: '➕ Crear Sala',
      btnRefresh: '🔄 Actualizar',
      roomListLabel: 'Salas Disponibles',
      emptyRoomHtml: 'No hay salas abiertas ahora.<br />¡Crea una sala y espera a un rival!',
      roomHostPrefix: 'Anfitrión: {nick}',
      btnJoinRoom: 'Entrar ▶',
      toastRefreshed: 'Lista de salas actualizada.',
      defaultRoomTitle: 'Sala de {nick}',
      // Create room modal
      createRoomTitle: 'Crear Sala de Nieve',
      createRoomSub: 'Escribe un título para tu sala.',
      createRoomPlaceholder: 'Título de la sala',
      btnCreateConfirm: 'Crear Sala',
      btnCancel: 'Cancelar',
      // Waiting room
      waitRoomTag: 'SALA DE ESPERA',
      roleHost: 'Anfitrión',
      roleGuest: 'Invitado',
      teamDesc: '1 Jugador + 2 IA',
      guestWaiting: 'Esperando...',
      guestWaitSub: 'Esperando rival',
      waitOtherPlayer: 'Esperando a que entre otro jugador...',
      waitGuestJoined: '¡Listo! Esperando a que el anfitrión inicie...',
      waitHostCountdown: '¡Rival listo! Inicia ahora o auto-inicio en {sec}s.',
      waitGuestCountdown: 'La partida iniciará pronto... (Auto en {sec}s)',
      btnHostStart: '❄️ Iniciar ({sec}s)',
      btnLeaveRoom: 'Salir de la Sala',
      toastGuestLeftWait: 'El invitado salió. Esperando nuevo rival.',
      toastRoomClosed: 'El anfitrión cerró la sala. Volviendo al lobby.',
      // Game HUD & Canvas
      btnExit: '← Salir',
      hudSingleTitle: 'Nv.{stage} · {char} ({cnt} Rivales)',
      hudMultiTitle: 'PvP vs {opp} (IA: {char})',
      teamEnemy: 'Rival',
      teamAlly: 'Aliado',
      hintMove: '🏃 Mover: Tocar Zona / Flechas',
      hintPack: '❄️ Bola: Mantener / Clic Der.',
      hintThrow: '🎯 Lanzar: Tocar/Clic Zona Rival',
      canvasEnemyZone: 'Zona Rival · Toca para Lanzar 🎯',
      canvasEnemyShowdown: '🔥 ¡Duelo Final! Toca Zona Rival 🎯',
      canvasMyZone: 'Tu Zona · Toca para Mover / Mantén para Bola ❄️',
      canvasMeTag: '★YO',
      canvasReadyThrow: '❄️ ¡LISTO!',
      canvasNeedPack: '❄️ ¡Mantén para Bola!',
      canvasRapidFire: '⚡ ¡ILIMITADO!',
      canvasInvincible: '⭐ ¡ESCUDO!',
      itemInvincibleShort: 'Escudo 10s',
      itemRapidShort: 'Rápido 10s',
      bannerItemInvincible: '🎁 ¡Objeto! ⭐ ¡Escudo Invencible 10s!',
      bannerItemRapid: '🎁 ¡Objeto! ⚡ ¡Bolas Ilimitadas 10s!',
      bannerGotInvincible: '⭐ ¡Invencible por 10 segundos!',
      bannerGotRapid: '⚡ ¡Lanzamiento Ilimitado por 10s!',
      bannerReady: '❄️ ¡PREPÁRATE! ❄️',
      bannerStart: '🎯 ¡YA! 🎯',
      bannerShowdown: '🔥 ¡ÚLTIMOS 30s! ¡SIN OBSTÁCULOS! 🔥',
      bannerSpectate: '💫 ¡KO! Animando a tus IA...',
      // Stage Select Modal
      stageModalTitle: '🎯 Elegir Nivel',
      stageModalHint: 'Solo niveles desbloqueados hasta <strong>Nv.{max}</strong>. (Bloqueado 🔒)',
      tierTabEnemy: '{cnt} Riv.',
      stageCellHighest: '★Máx',
      stageCellLocked: 'Nv.{n}',
      btnJumpHighest: 'Nivel Máx. (Nv.{n})',
      btnClose: 'Cerrar',
      toastStageSelected: 'Nivel {stage} ({char} · {cnt} Rivales) seleccionado.',
      toastStageHighest: 'Ajustado al nivel máximo (Nv.{stage}).',
      // Results
      resWinTitle: '¡Nivel {stage} Superado!',
      resLoseTitle: 'Derrota en Nivel {stage}',
      resDrawTitle: 'Empate en Nivel {stage}',
      resTimeDesc: '¡Tiempo (2 min)! Restantes (Aliados {my} vs Rivales {opp})',
      resSingleWinDesc: '¡Derrotaste a todos los rivales del Nivel {stage}!',
      resSingleLoseDesc: 'Todo tu equipo fue eliminado. ¡Inténtalo de nuevo!',
      resDrawDesc: '¡Ambos equipos cayeron a la vez — Empate!',
      resRankUnlock: '¡Ascenso! Nueva insignia <b>{rank}</b>',
      btnNextStage: '➡️ Siguiente (Nv.{stage} · {char} / {cnt} Riv.)',
      btnRetryStage: '🔄 Reintentar Nivel {stage}',
      btnRewardBoostRetry: '🎁 Bono Gratis: Reintentar (5s Aleatorio)',
      btnRewardBoostMain: '🎁 Bono Gratis: 5s Escudo o Infinito (Azar)',
      btnRewardBoostActiveInv: '⭐ ¡Listo! Próxima partida: [Escudo 5s]',
      btnRewardBoostActiveRapid: '⚡ ¡Listo! Próxima partida: [Bolas Infinitas 5s]',
      toastRewardEarnedInv: '⭐ ¡Bono ganado! Próxima partida inicia con 5s Escudo Invencible.',
      toastRewardEarnedRapid: '⚡ ¡Bono ganado! Próxima partida inicia con 5s Bolas Ilimitadas.',
      toastRewardNotReady: 'Inténtalo de nuevo en un momento.',
      toastRewardCanceled: 'Bono cancelado.',
      bannerStarterInvincible: '🎁 ¡Bono Gratis! ⭐ ¡Escudo Invencible 5s!',
      bannerStarterRapid: '🎁 ¡Bono Gratis! ⚡ ¡Bolas Ilimitadas 5s!',
      btnHome: '🏠 Volver al Menú',
      // Multi Results
      multiTag: 'BATALLA MULTIJUGADOR',
      multiWinTitle: '¡Victoria Multijugador!',
      multiLoseTitle: 'Derrota Multijugador',
      multiDrawTitle: '¡Empate!',
      multiTimeDesc: '¡Tiempo (2 min)! Restantes (Aliados {my} vs Rivales {opp})',
      multiWinDesc: '¡Derrotaste a todo el equipo de {opp}!',
      multiLoseDesc: 'El equipo de {opp} ganó esta ronda.',
      btnRematch: '🔄 Revancha ({sec}s)',
      btnRematchWait: 'Esperando revancha... ({sec}s)',
      btnRematchAccept: '🔥 ¡Aceptar Revancha! ({sec}s)',
      rematchWaitingPeer: 'Esperando a que el rival acepte la revancha...',
      rematchIncoming: '¡{nick} pidió una revancha!',
      btnToLobby: 'Volver a la Sala',
      toastPeerLeftPost: '{nick} salió de la sala. Volviendo al lobby.',
      // Forfeit & Alerts
      toastNeedId: '¡Primero escribe tu apodo!',
      toastMidExitLoss: '1 derrota registrada por salir en medio de la partida.',
      toastAbruptLoss: 'La partida anterior cerró mal (+1 derrota).',
      toastForfeitWin: '{reason} ¡Victoria por abandono (+1V)! Volviendo al lobby.',
      reasonDisconnect: 'El rival se desconectó.',
      reasonGuestLeft: '{nick} salió de la partida.',
      reasonHostLeft: 'El anfitrión salió de la partida.',
      reasonForfeit: '{nick} se rindió.',
      confirmSingleExit: 'Salir en medio cuenta como 1 derrota. ¿Salir?',
      confirmMultiExit: 'Salir te da 1 derrota y victoria al rival. ¿Salir?',
      confirmBackSingle: 'Volver atrás cuenta como 1 derrota. ¿Salir?',
      confirmBackMulti: 'Volver atrás cuenta como 1 derrota. ¿Salir?',
      // Champion 120 Screen
      champTitle: '¡CAMPEÓN TOTAL!',
      champDesc: '¡Felicidades, {nick}! ¡Superaste los 120 niveles y conquistaste la Corona de Nieve!',
      champNoteBurst: '🎆 ¡Celebración con Fuegos Artificiales! 🎆',
      champNoteDone: '🏆 ¡Honor al Campeón de los 120 Niveles! 🏆',
      // Guide Modal
      guideTitle: '📖 Cómo Jugar Crazy Snowball',
      guideCloseBtn: '¡Entendido, a Jugar! ❄️',
      guideH1: '🎯 Objetivo (Supervivencia de 2 Minutos)',
      guideP1: 'Lidera a tu equipo de <strong>3 (Tú + 2 IA aliadas)</strong> contra los rivales. ¡Derrota a todos en <strong>2 minutos</strong> para ganar! Si se acaba el tiempo, gana el equipo con <strong>más sobrevivientes</strong>.',
      guideH2: '🎮 Controles (Móvil y PC)',
      guideL1: '<strong>Moverte (Tu zona):</strong> <b>Toca tu zona</b> en móvil, o usa <b>Flechas / WASD</b> o clic izquierdo/arrastre en PC.',
      guideL2: '<strong>Hacer Bola de Nieve:</strong> <b>Mantén pulsado</b> en móvil, o mantén <b>Clic Derecho</b> (o <b>Espacio</b>) en PC hasta llenar el aro.',
      guideL3: '<strong>Lanzar Bola:</strong> Con la bola lista (o en modo 10s Ilimitado), <b>toca o haz clic en la zona rival</b> para lanzar. (Toca tu zona para moverte libremente.)',
      guideH3: '⛄ Obstáculos, Objetos y Duelo Final de 30s',
      guideP3: 'Hay 1–2 obstáculos por bando que desaparecen a <b>1:30 (30s restantes)</b>. En ~<b>30% de partidas</b> caen 1–2 objetos: <b>⭐ Escudo 10s</b> o <b>⚡ Bolas Ilimitadas 10s</b> (<b>solo jugadores humanos</b>). En Individual, usa el <b>🎁 Bono Gratis</b> para iniciar con <b>5s de Escudo o Bolas Ilimitadas</b> al azar.',
      guideH4: '🏆 Un Jugador (120 Niveles e Insignias)',
      guideP4: '• <b>Nv.1–30 (Hielo):</b> 3 Rivales vs 3 Aliados<br />• <b>Nv.31–60 (Oro):</b> 5 Rivales vs 3 Aliados<br />• <b>Nv.61–90 (Real):</b> 7 Rivales vs 3 Aliados<br />• <b>Nv.91–120 (Leyenda):</b> 9 Rivales vs 3 Aliados<br />Tus 2 IA aliadas visten abrigos verdes y son 5 niveles más suaves para que TÚ brilles. ¡Supera los <b>120 niveles</b> para ver los fuegos artificiales!',
      guideH5: '🌐 Reglas Multijugador',
      guideP5: 'Batalla 3v3 en tiempo real (1 Jugador + 2 IA por bando). El anfitrión inicia o arranca en 30s. <b>Salir o desconectarse en partida da 1 derrota y victoria automática al rival.</b>',
      tierShort1: 'Nivel 1 · 3 Riv.',
      tierShort2: 'Nivel 2 · 5 Riv.',
      tierShort3: 'Nivel 3 · 7 Riv.',
      tierShort4: 'Nivel 4 · 9 Riv.',
      tierPrefix: { 1: '', 2: 'Oro ', 3: 'Real ', 4: 'Leyenda ' },
      rankNames: {
        pvt: 'Recluta', pfc: 'Soldado', cpl: 'Cabo', sgt: 'Sargento',
        ssgt: 'Sgto. 2°', sfc: 'Sgto. 1°', msgt: 'Suboficial', sgtmaj: 'Sgto. Mayor',
        lt2: 'Alférez', lt1: 'Teniente', cpt: 'Capitán',
        maj: 'Mayor', ltcol: 'Tte. Cnel.', col: 'Coronel',
        star1: 'Gral. Brig.', star2: 'Gral. Div.', star3: 'Tte. Gral.', star4: 'General', star5: 'Mariscal',
        emperor120: 'Gran Emperador Nieve'
      },
      charNames: [
        'Pollito', 'Conejito', 'Ardillita', 'Hámster', 'Cachorro',
        'Gatito Nieve', 'Patito', 'Pingüino', 'Foca Bebé', 'Osito Cacao',
        'Panda Rojo', 'Panda Bambú', 'Zorro Ártico', 'Cervatillo', 'Búho Nieve',
        'Hada Nieve', 'Mini Santa', 'Chica Reno', 'Chico Esquí', 'Patinadora',
        'Leopardo', 'Capitán Husky', 'Alpaca', 'Koala Nieve', 'Maga Nieve',
        'Caballero Hielo', 'Princesa Aurora', 'Oso Capitán', 'Dragón Hielo', 'Reina Nieve'
      ]
    }
  };

  function getLang() {
    return currentLang;
  }

  function syncNativeLang(lang) {
    try {
      if (window.CrazySnowballAndroid && typeof window.CrazySnowballAndroid.setAppLanguage === 'function') {
        window.CrazySnowballAndroid.setAppLanguage(lang);
      }
    } catch { /* ignore */ }
  }

  function setLang(lang, persist = true) {
    if (!SUPPORTED.includes(lang)) return;
    currentLang = lang;
    document.documentElement.lang = lang;
    syncNativeLang(lang);
    if (persist) {
      try { localStorage.setItem(LANG_KEY, lang); } catch { /* ignore */ }
    }
  }

  function t(key, vars = null) {
    const dict = STRINGS[currentLang] || STRINGS.en;
    let str = dict[key] !== undefined ? dict[key] : (STRINGS.en[key] !== undefined ? STRINGS.en[key] : key);
    if (vars && typeof str === 'string') {
      Object.keys(vars).forEach((k) => {
        str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(vars[k]));
      });
    }
    return str;
  }

  function getCharName(stageNum) {
    const idx = (Math.max(1, Number(stageNum) || 1) - 1) % 30;
    const dict = STRINGS[currentLang] || STRINGS.en;
    return (dict.charNames && dict.charNames[idx]) || STRINGS.en.charNames[idx];
  }

  function getRankName(id, tierGroup = 1) {
    const dict = STRINGS[currentLang] || STRINGS.en;
    const base = (dict.rankNames && dict.rankNames[id]) || id;
    if (id === 'emperor120') return base;
    const pref = (dict.tierPrefix && dict.tierPrefix[tierGroup]) || '';
    return `${pref}${base}`;
  }

  function getTierShortLabel(tier) {
    return t(`tierShort${Math.max(1, Math.min(4, tier))}`);
  }

  // Apply initial <html lang=""> and sync native Android bridge
  document.documentElement.lang = currentLang;
  syncNativeLang(currentLang);

  return {
    getLang,
    setLang,
    t,
    getCharName,
    getRankName,
    getTierShortLabel
  };
})();
