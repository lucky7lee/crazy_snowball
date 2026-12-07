/**
 * Crazy Snowball — Device Persistence & 30-Stage Progressive Rank Badge System
 * Starts with 이병 (Private) and unlocks richer military/royal icons up to Stage 30 Clear!
 */
window.SnowStorage = (() => {
  const PROFILE_KEY = 'crazy_snowball_profile_v1';
  const ACTIVE_GAME_KEY = 'crazy_snowball_active_game_v1';

  const DEFAULT_PROFILE = () => ({
    nickname: '',
    gender: 'male', // 'male' | 'female'
    highestStage: 1, // 1..30 (starts single play here!)
    cleared30: false,
    wins: 0,
    losses: 0,
    draws: 0
  });

  function loadProfile() {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      if (!raw) return DEFAULT_PROFILE();
      const d = JSON.parse(raw);
      return {
        nickname: typeof d.nickname === 'string' ? d.nickname.slice(0, 10) : '',
        gender: d.gender === 'female' ? 'female' : 'male',
        highestStage: Math.max(1, Math.min(30, Number(d.highestStage) || 1)),
        cleared30: Boolean(d.cleared30),
        wins: Math.max(0, Number(d.wins) || 0),
        losses: Math.max(0, Number(d.losses) || 0),
        draws: Math.max(0, Number(d.draws) || 0)
      };
    } catch {
      return DEFAULT_PROFILE();
    }
  }

  function saveProfile(profile) {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch { /* ignore */ }
    return profile;
  }

  function recordOutcome(profile, outcome) {
    if (outcome === 'win') profile.wins += 1;
    else if (outcome === 'lose') profile.losses += 1;
    else if (outcome === 'draw') profile.draws += 1;
    return saveProfile(profile);
  }

  function advanceStageIfHigher(profile, clearedStage) {
    if (clearedStage >= 30) {
      profile.highestStage = 30;
      profile.cleared30 = true;
    } else if (clearedStage + 1 > profile.highestStage) {
      profile.highestStage = Math.min(30, clearedStage + 1);
    }
    return saveProfile(profile);
  }

  function formatRecord(profile) {
    return `${profile.wins}승 ${profile.losses}패 ${profile.draws}무`;
  }

  function setActiveGameSession(mode) {
    try {
      localStorage.setItem(ACTIVE_GAME_KEY, JSON.stringify({ mode, startedAt: Date.now() }));
    } catch { /* ignore */ }
  }

  function clearActiveGameSession() {
    try {
      localStorage.removeItem(ACTIVE_GAME_KEY);
    } catch { /* ignore */ }
  }

  function consumeAbruptSession() {
    try {
      const raw = localStorage.getItem(ACTIVE_GAME_KEY);
      if (raw) {
        localStorage.removeItem(ACTIVE_GAME_KEY);
        return JSON.parse(raw);
      }
    } catch { /* ignore */ }
    return null;
  }

  /**
   * 21 progressive rank badges from Stage 1 (이병) up to Stage 30 Clear (눈싸움 황제).
   */
  function getRankInfo(highestStage, cleared30 = false) {
    const s = Math.max(1, Math.min(30, Number(highestStage) || 1));
    if (cleared30) {
      return { id: 'emperor', name: '눈싸움 황제', type: 'crown', count: 1, bg: '#3b1566', border: '#ffd43b', fg: '#ffd43b', tier: 20 };
    }
    if (s >= 30) return { id: 'star5', name: '원수 (★5)', type: 'star', count: 5, bg: '#261447', border: '#ffd43b', fg: '#ffd43b', tier: 19 };
    if (s >= 29) return { id: 'star4', name: '대장 (★4)', type: 'star', count: 4, bg: '#1e1b4b', border: '#ffd43b', fg: '#ffd43b', tier: 18 };
    if (s >= 28) return { id: 'star3', name: '중장 (★3)', type: 'star', count: 3, bg: '#1b2454', border: '#ffd43b', fg: '#ffd43b', tier: 17 };
    if (s >= 27) return { id: 'star2', name: '소장 (★2)', type: 'star', count: 2, bg: '#192a56', border: '#ffd43b', fg: '#ffd43b', tier: 16 };
    if (s >= 26) return { id: 'star1', name: '준장 (★1)', type: 'star', count: 1, bg: '#183059', border: '#ffd43b', fg: '#ffd43b', tier: 15 };
    if (s >= 25) return { id: 'col', name: '대령', type: 'flower', count: 3, bg: '#1e3a5f', border: '#ff9ebb', fg: '#ffb3c6', tier: 14 };
    if (s >= 23) return { id: 'ltcol', name: '중령', type: 'flower', count: 2, bg: '#1e3a5f', border: '#ff9ebb', fg: '#ffb3c6', tier: 13 };
    if (s >= 21) return { id: 'maj', name: '소령', type: 'flower', count: 1, bg: '#1e3a5f', border: '#ff9ebb', fg: '#ffb3c6', tier: 12 };
    if (s >= 19) return { id: 'cpt', name: '대위', type: 'diamond', count: 3, bg: '#13405c', border: '#72efdd', fg: '#80ffdb', tier: 11 };
    if (s >= 17) return { id: 'lt1', name: '중위', type: 'diamond', count: 2, bg: '#13405c', border: '#72efdd', fg: '#80ffdb', tier: 10 };
    if (s >= 15) return { id: 'lt2', name: '소위', type: 'diamond', count: 1, bg: '#13405c', border: '#72efdd', fg: '#80ffdb', tier: 9 };
    if (s >= 13) return { id: 'sgtmaj', name: '원사', type: 'chevron_star', count: 3, bg: '#1d3557', border: '#a8dadc', fg: '#ffe066', tier: 8 };
    if (s >= 11) return { id: 'msgt', name: '상사', type: 'chevron', count: 3, bg: '#1d3557', border: '#a8dadc', fg: '#a5f3fc', tier: 7 };
    if (s >= 9) return { id: 'sfc', name: '중사', type: 'chevron', count: 2, bg: '#1d3557', border: '#a8dadc', fg: '#a5f3fc', tier: 6 };
    if (s >= 7) return { id: 'ssgt', name: '하사', type: 'chevron', count: 1, bg: '#1d3557', border: '#a8dadc', fg: '#a5f3fc', tier: 5 };
    if (s >= 5) return { id: 'sgt', name: '병장', type: 'bar', count: 4, bg: '#1b3155', border: '#74c0fc', fg: '#74c0fc', tier: 4 };
    if (s >= 3) return { id: 'cpl', name: '상병', type: 'bar', count: 3, bg: '#1b3155', border: '#74c0fc', fg: '#74c0fc', tier: 3 };
    if (s >= 2) return { id: 'pfc', name: '일병', type: 'bar', count: 2, bg: '#1b3155', border: '#74c0fc', fg: '#74c0fc', tier: 2 };
    return { id: 'pvt', name: '이병', type: 'bar', count: 1, bg: '#1b3155', border: '#74c0fc', fg: '#74c0fc', tier: 1 };
  }

  function starPolygon(cx, cy, outerR, innerR) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (Math.PI / 5) * i - Math.PI / 2;
      pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
    }
    return pts.join(' ');
  }

  function getRankBadgeSvg(highestStage, cleared30 = false) {
    const info = getRankInfo(highestStage, cleared30);
    let inner = '';

    if (info.type === 'bar') {
      const n = info.count;
      const barH = 4.2;
      const gap = 3.2;
      const totalH = n * barH + (n - 1) * gap;
      const startY = (44 - totalH) / 2;
      for (let i = 0; i < n; i++) {
        const y = startY + i * (barH + gap);
        inner += `<rect x="11" y="${y.toFixed(1)}" width="26" height="${barH}" rx="2.1" fill="${info.fg}"/>`;
      }
    } else if (info.type === 'chevron' || info.type === 'chevron_star') {
      const n = info.count;
      const offsetY = info.type === 'chevron_star' ? 5 : 0;
      const startY = 23 + offsetY - (n - 1) * 4;
      for (let i = 0; i < n; i++) {
        const y = startY + i * 7.5;
        inner += `<polyline points="11,${(y - 5).toFixed(1)} 24,${(y + 3).toFixed(1)} 37,${(y - 5).toFixed(1)}" fill="none" stroke="${info.fg}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
      if (info.type === 'chevron_star') {
        inner += `<polygon points="${starPolygon(24, 13.5, 5.5, 2.4)}" fill="#ffd43b"/>`;
      }
    } else if (info.type === 'diamond') {
      const xs = info.count === 1 ? [24] : info.count === 2 ? [16.5, 31.5] : [12, 24, 36];
      xs.forEach((cx) => {
        inner += `<polygon points="${cx},13 ${cx + 5.2},22 ${cx},31 ${cx - 5.2},22" fill="${info.fg}" stroke="#0b2538" stroke-width="1"/>`;
      });
    } else if (info.type === 'flower') {
      const xs = info.count === 1 ? [24] : info.count === 2 ? [16.5, 31.5] : [12.5, 24, 35.5];
      xs.forEach((cx) => {
        for (let p = 0; p < 5; p++) {
          const a = (Math.PI * 2 * p) / 5 - Math.PI / 2;
          const px = cx + Math.cos(a) * 3.8;
          const py = 22 + Math.sin(a) * 3.8;
          inner += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2.7" fill="${info.fg}"/>`;
        }
        inner += `<circle cx="${cx}" cy="22" r="2.2" fill="#ffe066"/>`;
      });
    } else if (info.type === 'star') {
      let coords = [];
      if (info.count === 1) coords = [[24, 22, 9]];
      else if (info.count === 2) coords = [[16, 22, 7.2], [32, 22, 7.2]];
      else if (info.count === 3) coords = [[12, 22, 6], [24, 22, 6], [36, 22, 6]];
      else if (info.count === 4) coords = [[16.5, 16, 5.4], [31.5, 16, 5.4], [16.5, 29, 5.4], [31.5, 29, 5.4]];
      else coords = [[24, 13.5, 5], [13.5, 21, 5], [34.5, 21, 5], [17.5, 31.5, 5], [30.5, 31.5, 5]];
      coords.forEach(([cx, cy, r]) => {
        inner += `<polygon points="${starPolygon(cx, cy, r, r * 0.44)}" fill="#ffd43b" stroke="#9e6d00" stroke-width="0.9"/>`;
      });
    } else if (info.type === 'crown') {
      inner += `
        <path d="M9 31 L12 15 L19 22 L24 11 L29 22 L36 15 L39 31 Z" fill="#ffd43b" stroke="#b57c00" stroke-width="1.3" stroke-linejoin="round"/>
        <rect x="9.5" y="31" width="29" height="4.2" rx="2" fill="#ff9f1c"/>
        <polygon points="24,18 27.5,23 24,28 20.5,23" fill="#64dfdf"/>
      `;
    }

    return `
      <svg viewBox="0 0 48 44" xmlns="http://www.w3.org/2000/svg" aria-label="${info.name}">
        <rect x="2" y="2" width="44" height="40" rx="10" fill="${info.bg}" stroke="${info.border}" stroke-width="2.4"/>
        <rect x="4.5" y="4.5" width="39" height="35" rx="7.5" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1"/>
        ${inner}
      </svg>
    `;
  }

  return {
    loadProfile,
    saveProfile,
    recordOutcome,
    advanceStageIfHigher,
    formatRecord,
    setActiveGameSession,
    clearActiveGameSession,
    consumeAbruptSession,
    getRankInfo,
    getRankBadgeSvg
  };
})();
