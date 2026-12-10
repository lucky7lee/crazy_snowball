/**
 * Crazy Snowball — Device Persistence & 120-Stage 4-Tier Progressive Rank Badge System
 * - Stages 1~30   (Tier 1 - Silver Ice): 3 enemies
 * - Stages 31~60  (Tier 2 - Emerald Gold): 5 enemies
 * - Stages 61~90  (Tier 3 - Royal Ruby): 7 enemies
 * - Stages 91~120 (Tier 4 - Aurora Diamond): 9 enemies
 * Reuses the 1~30 icon shapes across 31~120 while evolving color palette & splendor per tier!
 */
window.SnowStorage = (() => {
  const PROFILE_KEY = 'crazy_snowball_profile_v1';
  const ACTIVE_GAME_KEY = 'crazy_snowball_active_game_v1';
  const MAX_STAGE = 120;

  const DEFAULT_PROFILE = () => ({
    nickname: '',
    gender: 'male', // 'male' | 'female'
    highestStage: 1, // 1..120
    cleared120: false,
    wins: 0,
    losses: 0,
    draws: 0
  });

  function loadProfile() {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      if (!raw) return DEFAULT_PROFILE();
      const d = JSON.parse(raw);
      // Graceful migration if user previously cleared 30 in v1
      const legacyCleared30 = Boolean(d.cleared30);
      let highest = Math.max(1, Math.min(MAX_STAGE, Number(d.highestStage) || 1));
      if (legacyCleared30 && highest === 30) {
        highest = 31; // Unlock Stage 31 for players who beat Stage 30 before expansion
      }
      return {
        nickname: typeof d.nickname === 'string' ? d.nickname.slice(0, 10) : '',
        gender: d.gender === 'female' ? 'female' : 'male',
        highestStage: highest,
        cleared120: Boolean(d.cleared120),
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
    if (clearedStage >= MAX_STAGE) {
      profile.highestStage = MAX_STAGE;
      profile.cleared120 = true;
    } else if (clearedStage + 1 > profile.highestStage) {
      profile.highestStage = Math.min(MAX_STAGE, clearedStage + 1);
    }
    return saveProfile(profile);
  }

  function formatRecord(profile) {
    if (window.SnowI18N) {
      return window.SnowI18N.t('recordFmt', { w: profile.wins, l: profile.losses, d: profile.draws });
    }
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
   * Returns tier info (1..4) and enemy count (3, 5, 7, 9) for any stage 1..120.
   */
  function getStageTierInfo(stage) {
    const s = Math.max(1, Math.min(MAX_STAGE, Number(stage) || 1));
    const baseStage = ((s - 1) % 30) + 1;
    const tier = s <= 30 ? 1 : s <= 60 ? 2 : s <= 90 ? 3 : 4;
    const enemyCount = tier === 1 ? 3 : tier === 2 ? 5 : tier === 3 ? 7 : 9;
    const shortLabel = window.SnowI18N
      ? window.SnowI18N.getTierShortLabel(tier)
      : `${tier}티어 · ${enemyCount}인전`;
    const labels = { 1: '아이스', 2: '골드', 3: '로얄', 4: '레전드' };
    return { tier, baseStage, enemyCount, label: labels[tier], shortLabel };
  }

  function getBaseIconShape(baseStage) {
    const s = Math.max(1, Math.min(30, Number(baseStage) || 1));
    if (s >= 30) return { id: 'star5', name: '원수', type: 'star', count: 5, rankOrder: 19 };
    if (s >= 29) return { id: 'star4', name: '대장', type: 'star', count: 4, rankOrder: 18 };
    if (s >= 28) return { id: 'star3', name: '중장', type: 'star', count: 3, rankOrder: 17 };
    if (s >= 27) return { id: 'star2', name: '소장', type: 'star', count: 2, rankOrder: 16 };
    if (s >= 26) return { id: 'star1', name: '준장', type: 'star', count: 1, rankOrder: 15 };
    if (s >= 25) return { id: 'col',   name: '대령', type: 'flower', count: 3, rankOrder: 14 };
    if (s >= 23) return { id: 'ltcol', name: '중령', type: 'flower', count: 2, rankOrder: 13 };
    if (s >= 21) return { id: 'maj',   name: '소령', type: 'flower', count: 1, rankOrder: 12 };
    if (s >= 19) return { id: 'cpt',   name: '대위', type: 'diamond', count: 3, rankOrder: 11 };
    if (s >= 17) return { id: 'lt1',   name: '중위', type: 'diamond', count: 2, rankOrder: 10 };
    if (s >= 15) return { id: 'lt2',   name: '소위', type: 'diamond', count: 1, rankOrder: 9 };
    if (s >= 13) return { id: 'sgtmaj', name: '원사', type: 'chevron_star', count: 3, rankOrder: 8 };
    if (s >= 11) return { id: 'msgt',  name: '상사', type: 'chevron', count: 3, rankOrder: 7 };
    if (s >= 9)  return { id: 'sfc',   name: '중사', type: 'chevron', count: 2, rankOrder: 6 };
    if (s >= 7)  return { id: 'ssgt',  name: '하사', type: 'chevron', count: 1, rankOrder: 5 };
    if (s >= 5)  return { id: 'sgt',   name: '병장', type: 'bar', count: 4, rankOrder: 4 };
    if (s >= 3)  return { id: 'cpl',   name: '상병', type: 'bar', count: 3, rankOrder: 3 };
    if (s >= 2)  return { id: 'pfc',   name: '일병', type: 'bar', count: 2, rankOrder: 2 };
    return { id: 'pvt', name: '이병', type: 'bar', count: 1, rankOrder: 1 };
  }

  // Distinct visual palettes per Tier (1~30 -> 31~60 -> 61~90 -> 91~120 -> 120 Clear)
  const TIER_PALETTES = {
    1: {
      bg1: '#1b3155', bg2: '#234272', border: '#74c0fc', innerBorder: 'rgba(255,255,255,0.18)',
      fg: '#74c0fc', fgAlt: '#ffd43b', sparkle: null, glow: null, prefix: ''
    },
    2: {
      bg1: '#0d4a42', bg2: '#157363', border: '#ffd166', innerBorder: 'rgba(255,232,150,0.45)',
      fg: '#ffe066', fgAlt: '#80ffdb', sparkle: '#fff3b0', glow: 'rgba(255, 209, 102, 0.35)', prefix: '골드 '
    },
    3: {
      bg1: '#4c1252', bg2: '#8a1c64', border: '#ff9ebb', innerBorder: 'rgba(255,212,59,0.65)',
      fg: '#ffd43b', fgAlt: '#ff70a6', sparkle: '#ffd6ff', glow: 'rgba(255, 112, 166, 0.48)', prefix: '로얄 '
    },
    4: {
      bg1: '#151952', bg2: '#481d8a', border: '#64dfdf', innerBorder: 'rgba(255,212,59,0.85)',
      fg: '#fff066', fgAlt: '#72efdd', sparkle: '#ffffff', glow: 'rgba(114, 239, 221, 0.65)', prefix: '레전드 '
    }
  };

  function getRankInfo(highestStage, cleared120 = false) {
    const s = Math.max(1, Math.min(MAX_STAGE, Number(highestStage) || 1));
    if (cleared120) {
      return {
        id: 'emperor120',
        name: window.SnowI18N ? window.SnowI18N.getRankName('emperor120', 5) : '눈싸움 그랜드 황제',
        type: 'crown',
        count: 1,
        tierGroup: 5,
        rankScore: 100
      };
    }
    const tierInfo = getStageTierInfo(s);
    const shape = getBaseIconShape(tierInfo.baseStage);
    const pal = TIER_PALETTES[tierInfo.tier];
    const localizedName = window.SnowI18N
      ? window.SnowI18N.getRankName(shape.id, tierInfo.tier)
      : `${pal.prefix}${shape.name}`;
    return {
      ...shape,
      name: localizedName,
      tierGroup: tierInfo.tier,
      palette: pal,
      rankScore: (tierInfo.tier - 1) * 20 + shape.rankOrder
    };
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

  function sparkle4(cx, cy, r, color) {
    return `<path d="M${cx} ${(cy - r).toFixed(1)} L${(cx + r * 0.28).toFixed(1)} ${(cy - r * 0.28).toFixed(1)} L${(cx + r).toFixed(1)} ${cy} L${(cx + r * 0.28).toFixed(1)} ${(cy + r * 0.28).toFixed(1)} L${cx} ${(cy + r).toFixed(1)} L${(cx - r * 0.28).toFixed(1)} ${(cy + r * 0.28).toFixed(1)} L${(cx - r).toFixed(1)} ${cy} L${(cx - r * 0.28).toFixed(1)} ${(cy - r * 0.28).toFixed(1)} Z" fill="${color}"/>`;
  }

  let svgGradSeq = 1;

  function getRankBadgeSvg(highestStage, cleared120 = false) {
    const info = getRankInfo(highestStage, cleared120);
    const gid = `rb_${svgGradSeq++}`;

    // Ultimate 120-Stage Grand Champion Crown Emblem!
    if (info.type === 'crown') {
      return `
        <svg viewBox="0 0 48 44" xmlns="http://www.w3.org/2000/svg" aria-label="${info.name}">
          <defs>
            <linearGradient id="${gid}_bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#3a0ca3"/>
              <stop offset="50%" stop-color="#7209b7"/>
              <stop offset="100%" stop-color="#f72585"/>
            </linearGradient>
            <linearGradient id="${gid}_br" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fff066"/>
              <stop offset="50%" stop-color="#72efdd"/>
              <stop offset="100%" stop-color="#ffd43b"/>
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="44" height="40" rx="10" fill="url(#${gid}_bg)" stroke="url(#${gid}_br)" stroke-width="2.8"/>
          <circle cx="24" cy="22" r="16" fill="rgba(255,240,120,0.18)"/>
          <path d="M8.5 31 L11.5 14 L18.5 21 L24 9.5 L29.5 21 L36.5 14 L39.5 31 Z" fill="#ffd43b" stroke="#fff3b0" stroke-width="1.3" stroke-linejoin="round"/>
          <rect x="9" y="31" width="30" height="4.4" rx="2.2" fill="#ff9f1c"/>
          <polygon points="24,17 28,22.5 24,28 20,22.5" fill="#72efdd" stroke="#ffffff" stroke-width="0.8"/>
          ${sparkle4(9.5, 9.5, 3.6, '#ffffff')}
          ${sparkle4(38.5, 9.5, 3.6, '#fff066')}
          ${sparkle4(24, 6.2, 2.8, '#72efdd')}
        </svg>
      `;
    }

    const pal = info.palette;
    const tGroup = info.tierGroup; // 1, 2, 3, 4
    const shapeColor = info.type === 'star' ? (tGroup >= 4 ? '#72efdd' : '#ffd43b') : pal.fg;
    const strokeAccent = tGroup >= 3 ? '#fff3b0' : '#0d223a';

    let inner = '';

    // Tier 2+: radial inner glow halo (richer as tier climbs!)
    if (pal.glow) {
      inner += `<circle cx="24" cy="22" r="${tGroup >= 4 ? 17 : tGroup === 3 ? 15 : 13}" fill="${pal.glow}"/>`;
    }

    // Tier 4: subtle prismatic rays behind insignia
    if (tGroup >= 4) {
      inner += `
        <g stroke="rgba(255,255,255,0.22)" stroke-width="1.3">
          <line x1="24" y1="5" x2="24" y2="39"/>
          <line x1="7" y1="22" x2="41" y2="22"/>
          <line x1="11" y1="9" x2="37" y2="35"/>
          <line x1="37" y1="9" x2="11" y2="35"/>
        </g>
      `;
    }

    // Same 1~30 icon shapes!
    if (info.type === 'bar') {
      const n = info.count;
      const barH = 4.2;
      const gap = 3.2;
      const totalH = n * barH + (n - 1) * gap;
      const startY = (44 - totalH) / 2;
      for (let i = 0; i < n; i++) {
        const y = startY + i * (barH + gap);
        inner += `<rect x="11" y="${y.toFixed(1)}" width="26" height="${barH}" rx="2.1" fill="${shapeColor}" ${tGroup >= 3 ? `stroke="${strokeAccent}" stroke-width="0.75"` : ''}/>`;
      }
    } else if (info.type === 'chevron' || info.type === 'chevron_star') {
      const n = info.count;
      const offsetY = info.type === 'chevron_star' ? 5 : 0;
      const startY = 23 + offsetY - (n - 1) * 4;
      for (let i = 0; i < n; i++) {
        const y = startY + i * 7.5;
        inner += `<polyline points="11,${(y - 5).toFixed(1)} 24,${(y + 3).toFixed(1)} 37,${(y - 5).toFixed(1)}" fill="none" stroke="${shapeColor}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
      if (info.type === 'chevron_star') {
        inner += `<polygon points="${starPolygon(24, 13.5, 5.5, 2.4)}" fill="${pal.fgAlt}"/>`;
      }
    } else if (info.type === 'diamond') {
      const xs = info.count === 1 ? [24] : info.count === 2 ? [16.5, 31.5] : [12, 24, 36];
      xs.forEach((cx) => {
        inner += `<polygon points="${cx},13 ${cx + 5.2},22 ${cx},31 ${cx - 5.2},22" fill="${shapeColor}" stroke="${strokeAccent}" stroke-width="1"/>`;
      });
    } else if (info.type === 'flower') {
      const xs = info.count === 1 ? [24] : info.count === 2 ? [16.5, 31.5] : [12.5, 24, 35.5];
      xs.forEach((cx) => {
        for (let p = 0; p < 5; p++) {
          const a = (Math.PI * 2 * p) / 5 - Math.PI / 2;
          const px = cx + Math.cos(a) * 3.8;
          const py = 22 + Math.sin(a) * 3.8;
          inner += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2.7" fill="${shapeColor}"/>`;
        }
        inner += `<circle cx="${cx}" cy="22" r="2.2" fill="${pal.fgAlt}"/>`;
      });
    } else if (info.type === 'star') {
      let coords = [];
      if (info.count === 1) coords = [[24, 22, 9]];
      else if (info.count === 2) coords = [[16, 22, 7.2], [32, 22, 7.2]];
      else if (info.count === 3) coords = [[12, 22, 6], [24, 22, 6], [36, 22, 6]];
      else if (info.count === 4) coords = [[16.5, 16, 5.4], [31.5, 16, 5.4], [16.5, 29, 5.4], [31.5, 29, 5.4]];
      else coords = [[24, 13.5, 5], [13.5, 21, 5], [34.5, 21, 5], [17.5, 31.5, 5], [30.5, 31.5, 5]];
      coords.forEach(([cx, cy, r]) => {
        inner += `<polygon points="${starPolygon(cx, cy, r, r * 0.44)}" fill="${shapeColor}" stroke="${tGroup >= 4 ? '#ffffff' : '#9e6d00'}" stroke-width="0.9"/>`;
      });
    }

    // Progressive Tier Ornaments & Sparkles!
    let ornaments = '';
    if (tGroup === 2) {
      // Gold Tier: 2 corner sparkles
      ornaments = `${sparkle4(9, 8.5, 3, pal.sparkle)}${sparkle4(39, 35.5, 3, pal.sparkle)}`;
    } else if (tGroup === 3) {
      // Royal Tier: 4 corner jewels + top mini-gem
      ornaments = `
        ${sparkle4(8.5, 8.5, 3.2, pal.sparkle)}
        ${sparkle4(39.5, 8.5, 3.2, pal.sparkle)}
        ${sparkle4(8.5, 35.5, 2.6, '#ffd43b')}
        ${sparkle4(39.5, 35.5, 2.6, '#ffd43b')}
      `;
    } else if (tGroup >= 4) {
      // Legend Tier: prismatic 4-corner starlight + top mini-crown accent
      ornaments = `
        <path d="M19 6.5 L21 3 L24 5.5 L27 3 L29 6.5 Z" fill="#ffd43b" stroke="#ffffff" stroke-width="0.6"/>
        ${sparkle4(8.2, 8.5, 3.6, '#ffffff')}
        ${sparkle4(39.8, 8.5, 3.6, '#72efdd')}
        ${sparkle4(8.2, 35.5, 3.2, '#ffd43b')}
        ${sparkle4(39.8, 35.5, 3.2, '#ff9ebb')}
      `;
    }

    const borderStroke = tGroup >= 4 ? `url(#${gid}_br)` : pal.border;

    return `
      <svg viewBox="0 0 48 44" xmlns="http://www.w3.org/2000/svg" aria-label="${info.name}">
        <defs>
          <linearGradient id="${gid}_bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${pal.bg1}"/>
            <stop offset="100%" stop-color="${pal.bg2}"/>
          </linearGradient>
          <linearGradient id="${gid}_br" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ffd43b"/>
            <stop offset="50%" stop-color="#72efdd"/>
            <stop offset="100%" stop-color="#ff758f"/>
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="44" height="40" rx="10" fill="url(#${gid}_bg)" stroke="${borderStroke}" stroke-width="${tGroup >= 3 ? 2.8 : 2.4}"/>
        <rect x="4.8" y="4.8" width="38.4" height="34.4" rx="7.2" fill="none" stroke="${pal.innerBorder}" stroke-width="${tGroup >= 3 ? 1.4 : 1}"/>
        ${inner}
        ${ornaments}
      </svg>
    `;
  }

  return {
    MAX_STAGE,
    loadProfile,
    saveProfile,
    recordOutcome,
    advanceStageIfHigher,
    formatRecord,
    setActiveGameSession,
    clearActiveGameSession,
    consumeAbruptSession,
    getStageTierInfo,
    getRankInfo,
    getRankBadgeSvg
  };
})();
