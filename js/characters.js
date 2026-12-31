/**
 * Crazy Snowball — Refined Cute Chibi Protagonists (Male & Female),
 * 30 Distinct Stylish Stage AI Characters, and Winter Obstacles.
 * Upgraded with rich gradients, smooth squash/lean animation, fluttering scarves,
 * and high-visibility Hero spotlight + indicator badge.
 */
window.SnowChars = (() => {
  // 30 Unique Cute & Stylish Stage Characters (Animals + Cute Humans + Winter Fantasy)
  const STAGE_CHARACTERS = [
    { stage: 1,  name: '아기 병아리',     kind: 'bird',    body: '#ffe066', head: '#ffea80', belly: '#fff6cc', cheek: '#ff8fa3', accent: '#ff9f1c', hat: 'sprout',   coat: '#ffca3a', scarf: '#ff6b6b' },
    { stage: 2,  name: '솜사탕 토끼',     kind: 'bunny',   body: '#ffffff', head: '#fff9fb', belly: '#ffe3ec', cheek: '#ff8fab', accent: '#ffccd5', hat: 'bow',      coat: '#ff9ebb', scarf: '#fff0f3' },
    { stage: 3,  name: '꼬마 다람쥐',     kind: 'bear',    body: '#d98c53', head: '#e49f6b', belly: '#fde7d2', cheek: '#ff758f', accent: '#a85d2d', hat: 'acorn',    coat: '#52b788', scarf: '#ffd166' },
    { stage: 4,  name: '모찌 햄스터',     kind: 'hamster', body: '#f7c59f', head: '#fbd5b8', belly: '#fff7ee', cheek: '#ff7b9c', accent: '#e89962', hat: 'beret',    coat: '#f48fb1', scarf: '#fff3b0' },
    { stage: 5,  name: '복슬 강아지',     kind: 'puppy',   body: '#f3d5b5', head: '#f8e2c9', belly: '#fff8ef', cheek: '#ff85a1', accent: '#c98a5b', hat: 'beanie',   coat: '#4ea8de', scarf: '#ff6b6b' },
    { stage: 6,  name: '눈꽃 고양이',     kind: 'cat',     body: '#f4f7fb', head: '#ffffff', belly: '#e9f2fa', cheek: '#ff8fab', accent: '#b8d4ee', hat: 'bell',     coat: '#74c0fc', scarf: '#ff758f' },
    { stage: 7,  name: '뒤뚱 아기오리',   kind: 'bird',    body: '#fff3b0', head: '#fff7cc', belly: '#ffffff', cheek: '#ff9ebb', accent: '#ff8800', hat: 'sailor',   coat: '#48bfe3', scarf: '#ff595e' },
    { stage: 8,  name: '아기 펭귄',       kind: 'penguin', body: '#3a506b', head: '#3a506b', belly: '#ffffff', cheek: '#ff8fa3', accent: '#ff9f1c', hat: 'earmuff',  coat: '#3a506b', scarf: '#ff6b6b' },
    { stage: 9,  name: '말랑 아기물개',   kind: 'seal',    body: '#e5eef7', head: '#f2f7fc', belly: '#ffffff', cheek: '#ff9ebb', accent: '#8fa9c4', hat: 'star',     coat: '#90e0ef', scarf: '#ff758f' },
    { stage: 10, name: '코코아 곰돌이',   kind: 'bear',    body: '#b07d62', head: '#c38e70', belly: '#f3d5b5', cheek: '#ff85a1', accent: '#8a5a44', hat: 'beanie',   coat: '#e76f51', scarf: '#ffe066' },
    { stage: 11, name: '레서판다',        kind: 'fox',     body: '#d96b38', head: '#e67e45', belly: '#3a2a24', cheek: '#fff2e6', accent: '#4a2c20', hat: 'scarfhat', coat: '#2a9d8f', scarf: '#ffd166' },
    { stage: 12, name: '대나무 팬더',     kind: 'panda',   body: '#ffffff', head: '#ffffff', belly: '#2d3142', cheek: '#ff8fab', accent: '#2b2d42', hat: 'leaf',     coat: '#52b788', scarf: '#ff6b6b' },
    { stage: 13, name: '북극여우',        kind: 'fox',     body: '#f1f7fe', head: '#ffffff', belly: '#d8ecff', cheek: '#ff9ebb', accent: '#72b4f5', hat: 'crystal',  coat: '#6ea8fe', scarf: '#c77dff' },
    { stage: 14, name: '겨울 아기사슴',   kind: 'deer',    body: '#d49a6a', head: '#dfa97c', belly: '#fff2e2', cheek: '#ff758f', accent: '#8c532c', hat: 'antler',   coat: '#d64550', scarf: '#52b788' },
    { stage: 15, name: '눈부엉이',        kind: 'owl',     body: '#eef4fa', head: '#ffffff', belly: '#dde8f3', cheek: '#ff9ebb', accent: '#f4a261', hat: 'wizard',   coat: '#6c63ff', scarf: '#ffd166' },
    { stage: 16, name: '눈꽃 요정',       kind: 'human',   hair: '#a2d2ff', hairStyle: 'bob',      skin: '#ffe7dc', coat: '#90c8ff', scarf: '#ffffff', hat: 'tiara',    cheek: '#ff8fab', accent: '#4ea8de' },
    { stage: 17, name: '꼬마 산타',       kind: 'human',   hair: '#6c4f3d', hairStyle: 'short',    skin: '#ffe7dc', coat: '#e63946', scarf: '#ffffff', hat: 'santa',    cheek: '#ff758f', accent: '#ffd166' },
    { stage: 18, name: '루돌프 소녀',     kind: 'human',   hair: '#8d5524', hairStyle: 'pigtails', skin: '#ffe7dc', coat: '#c8553d', scarf: '#52b788', hat: 'antler',   cheek: '#ff758f', accent: '#ff4d6d' },
    { stage: 19, name: '스키 소년',       kind: 'human',   hair: '#2b2d42', hairStyle: 'spiky',    skin: '#ffe7dc', coat: '#0096c7', scarf: '#ffd166', hat: 'goggles',  cheek: '#ff8fa3', accent: '#ff9f1c' },
    { stage: 20, name: '피겨 요정',       kind: 'human',   hair: '#f4c95d', hairStyle: 'long',     skin: '#ffede5', coat: '#ff758f', scarf: '#ffffff', hat: 'ribbon',   cheek: '#ff8fab', accent: '#ffd43b' },
    { stage: 21, name: '설원 눈표범',     kind: 'cat',     body: '#e6ecf2', head: '#f0f5fa', belly: '#ffffff', cheek: '#ff8fab', accent: '#6c7a89', hat: 'goggles',  coat: '#457b9d', scarf: '#a8dadc' },
    { stage: 22, name: '허스키 대장',     kind: 'puppy',   body: '#8d99ae', head: '#edf2f4', belly: '#ffffff', cheek: '#ff8fa3', accent: '#4a5568', hat: 'aviator',  coat: '#3d5a80', scarf: '#ee6c4d' },
    { stage: 23, name: '포근 알파카',     kind: 'alpaca',  body: '#fff3e6', head: '#fff9f2', belly: '#ffffff', cheek: '#ff8fab', accent: '#f4a261', hat: 'beret',    coat: '#e07a5f', scarf: '#81b29a' },
    { stage: 24, name: '눈나라 코알라',   kind: 'koala',   body: '#adb5bd', head: '#ced4da', belly: '#f8f9fa', cheek: '#ff8fab', accent: '#495057', hat: 'earmuff',  coat: '#7209b7', scarf: '#4cc9f0' },
    { stage: 25, name: '눈꽃 마법사',     kind: 'human',   hair: '#9d4edd', hairStyle: 'long',     skin: '#ffede5', coat: '#5a189a', scarf: '#c77dff', hat: 'wizard',   cheek: '#ff8fab', accent: '#ffd166' },
    { stage: 26, name: '얼음 기사',       kind: 'human',   hair: '#4cc9f0', hairStyle: 'spiky',    skin: '#ffe7dc', coat: '#1d4ed8', scarf: '#93c5fd', hat: 'knight',   cheek: '#ff8fa3', accent: '#38bdf8' },
    { stage: 27, name: '오로라 공주',     kind: 'human',   hair: '#ff99c8', hairStyle: 'long',     skin: '#fff0eb', coat: '#5ce1d0', scarf: '#e0aaff', hat: 'tiara',    cheek: '#ff758f', accent: '#ffd43b' },
    { stage: 28, name: '북극곰 선장',     kind: 'bear',    body: '#f8fbff', head: '#ffffff', belly: '#e3f2fd', cheek: '#ff8fab', accent: '#90caf9', hat: 'captain',  coat: '#1e3a8a', scarf: '#fbbf24' },
    { stage: 29, name: '서리 드래곤',     kind: 'dragon',  body: '#56cfe1', head: '#72efdd', belly: '#e0fbfc', cheek: '#ff8fab', accent: '#5e60ce', hat: 'horns',    coat: '#4ea8de', scarf: '#ffd166' },
    { stage: 30, name: '눈의 여왕',       kind: 'human',   hair: '#e0f7ff', hairStyle: 'queen',    skin: '#fff1ed', coat: '#3a86ff', scarf: '#bde0fe', hat: 'crown',    cheek: '#ff85a1', accent: '#ffd43b' }
  ];

  // Protagonist presets (Ultra-Cute, Pretty & Stylish Hero Boy / Girl)
  const PROTAGONISTS = {
    male: {
      name: '스노우 보이',
      kind: 'human',
      heroVariant: 'male',
      hair: '#382720',
      hairHighlight: '#7c5c4d',
      hairStyle: 'boy_cute',
      skin: '#ffe8dc',
      coat: '#2584f5',
      coatLight: '#68b8ff',
      coatTrim: '#fffdf9',
      scarf: '#ff4d6d',
      scarfStripe: '#fff0f3',
      hat: 'boy_beanie',
      hatColor: '#1a5ec9',
      hatStripe: '#74c0fc',
      pomColor: '#ffffff',
      cheek: '#ff8da3',
      eyeColor: '#1b3864',
      eyeGlow: '#6cc4ff',
      accent: '#ffd43b'
    },
    female: {
      name: '스노우 걸',
      kind: 'human',
      heroVariant: 'female',
      hair: '#6e3f2d',
      hairHighlight: '#b87a60',
      hairStyle: 'girl_cute',
      skin: '#ffefe8',
      coat: '#ff5d8f',
      coatLight: '#ff96b7',
      coatTrim: '#fffaf7',
      scarf: '#ffe57f',
      scarfStripe: '#ffffff',
      hat: 'girl_earmuff',
      hatColor: '#ff85a8',
      pomColor: '#fff5f8',
      cheek: '#ff7b9c',
      eyeColor: '#4a2348',
      eyeGlow: '#ff9ebb',
      accent: '#ffd43b'
    }
  };

  const INK = '#243a59';

  function getStageChar(stageNum) {
    const s = Math.max(1, Number(stageNum) || 1);
    const idx = (s - 1) % STAGE_CHARACTERS.length;
    return STAGE_CHARACTERS[idx];
  }

  /**
   * Returns a color-distinct variant of the stage character so Allied AIs (2)
   * share the exact same cute silhouette/species/hat as Enemy AIs,
   * while wearing an unmistakable Mint-Sky / Emerald-Cyan allied palette vs Enemy's warm Ruby/Coral palette!
   */
  function getTeamStageChar(stageNum, isAlly) {
    const base = getStageChar(stageNum);
    if (isAlly) {
      return {
        ...base,
        coat: '#10b981',        // Fresh Emerald-Mint allied winter parka!
        coatLight: '#34d399',
        coatTrim: '#ecfdf5',
        scarf: '#fef08a',       // Sunny butter-yellow scarf
        hatColor: '#059669',
        accent: '#34d399',
        // Soft mint-sky tint on animal/human accents for instant visual contrast
        ...(base.kind === 'human'
          ? { hair: '#1e3a5f', hairHighlight: '#60a5fa' }
          : { belly: '#e6fff7' })
      };
    }
    // Enemy AI: keeps stage character charm with distinct warm Coral/Crimson winter scarf & accents
    return {
      ...base,
      coat: base.coat === '#10b981' || base.coat === '#2a9d8f' || base.coat === '#52b788' ? '#ef476f' : base.coat,
      scarf: '#ff4d6d',
      hatColor: base.hatColor || '#e63946'
    };
  }

  function getProtagonist(gender) {
    return gender === 'female' ? PROTAGONISTS.female : PROTAGONISTS.male;
  }

  /**
   * Draws a refined, adorable chibi character centered at (x, y).
   * opts: {
   *   spec, scale, team ('mine'|'enemy'|null), isPlayer, walkPhase, speedRatio (0..1),
   *   lean (-0.2..0.2), packing (0..1), hasSnowball, throwAnim (0..1),
   *   deadAlpha (1..0), showMeTag
   * }
   */
  function drawCharacter(ctx, x, y, opts = {}) {
    const spec = opts.spec || PROTAGONISTS.male;
    const scale = opts.scale || 1;
    const walkPhase = opts.walkPhase || 0;
    const speedRatio = opts.speedRatio !== undefined ? opts.speedRatio : (opts.isMoving ? 1 : 0);
    const lean = opts.lean || 0;
    const facingX = opts.facingX || 0;
    const packing = opts.packing || 0;
    const hasSnowball = Boolean(opts.hasSnowball);
    const throwAnim = opts.throwAnim || 0;
    const throwDirX = opts.throwDirX || 0;
    const throwDirY = opts.throwDirY !== undefined ? opts.throwDirY : -1;
    const deadAlpha = opts.deadAlpha !== undefined ? opts.deadAlpha : 1;
    const team = opts.team || null;
    const isPlayer = Boolean(opts.isPlayer);
    const now = Date.now();

    const isThrowing = throwAnim > 0.04;
    const isPacking = !isThrowing && packing > 0.02 && !hasSnowball;
    const isRunning = !isPacking && speedRatio > 0.12;
    const mood = deadAlpha < 1
      ? 'dizzy'
      : isThrowing
      ? 'throw'
      : isPacking
      ? 'pack'
      : isRunning
      ? 'run'
      : 'idle';
    const gazeX = isThrowing
      ? throwDirX * 2.0
      : isRunning
      ? facingX * 1.9
      : 0;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, deadAlpha));
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Dying float-away spin
    if (deadAlpha < 1) {
      const t = 1 - deadAlpha;
      ctx.translate(0, -t * 20);
      ctx.rotate(t * 0.5);
      ctx.scale(1 - t * 0.18, 1 - t * 0.18);
    }

    // ---- Ground Shadow & Team / Hero Spotlight Ring ----
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 21.5, 18.5, 7.6, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(22, 58, 104, 0.18)';
    ctx.fill();

    if (team) {
      if (isPlayer) {
        // High-visibility Hero Spotlight Aura!
        const pulse = 0.88 + Math.sin(now * 0.007) * 0.12;
        const auraGrad = ctx.createRadialGradient(0, 20, 4, 0, 20, 30 * pulse);
        auraGrad.addColorStop(0, 'rgba(255, 226, 89, 0.55)');
        auraGrad.addColorStop(0.55, 'rgba(59, 178, 255, 0.25)');
        auraGrad.addColorStop(1, 'rgba(59, 178, 255, 0)');
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.ellipse(0, 20.5, 30 * pulse, 13.5 * pulse, 0, 0, Math.PI * 2);
        ctx.fill();

        // Crisp double golden-white ring
        ctx.beginPath();
        ctx.ellipse(0, 20.5, 23, 10, 0, 0, Math.PI * 2);
        ctx.lineWidth = 3.4;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(0, 20.5, 23, 10, 0, 0, Math.PI * 2);
        ctx.lineWidth = 2.1;
        ctx.strokeStyle = '#ffb703';
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.ellipse(0, 20.5, 20.5, 8.6, 0, 0, Math.PI * 2);
        ctx.lineWidth = 2.1;
        ctx.strokeStyle = team === 'mine'
          ? 'rgba(56, 158, 255, 0.78)'
          : 'rgba(255, 86, 106, 0.82)';
        ctx.stroke();
      }
    }
    ctx.restore();

    // ---- Organic Breathing, Lively Stride Hop, Packing Crouch, Throw Lunge & Squash ----
    const idleBreath = Math.sin(now * 0.0042 + x * 0.05);
    const packPat = Math.sin(now * 0.036);
    const runBob = isRunning ? Math.abs(Math.sin(walkPhase)) * -5.8 * speedRatio : 0;
    const idleBob = !isRunning && !isPacking && !isThrowing ? idleBreath * 1.3 : 0;
    const crouchY = isPacking ? 7.2 * Math.min(1, packing * 2.8) + Math.abs(packPat) * 0.9 : 0;

    // Punchy forward lunge during throw!
    const throwPulse = isThrowing ? Math.sin(throwAnim * Math.PI) : 0;
    const throwLungeX = throwDirX * throwPulse * 6.5;
    const throwLungeY = throwDirY * throwPulse * 5.2;

    // Expressive squash & stretch
    let sx = 1;
    let sy = 1;
    if (isPacking) {
      sx = 1.13 + packPat * 0.026;
      sy = 0.85 - packPat * 0.026;
    } else if (isThrowing) {
      sx = 0.90 + (1 - throwPulse) * 0.10;
      sy = 1.12 - (1 - throwPulse) * 0.12;
    } else if (isRunning) {
      const bounce = Math.sin(walkPhase * 2) * 0.062 * speedRatio;
      sx = 1 - bounce;
      sy = 1 + bounce;
    } else {
      sx = 1 + idleBreath * 0.016;
      sy = 1 - idleBreath * 0.016;
    }

    const totalTilt = isPacking
      ? packPat * 0.075
      : isThrowing
      ? lean + (throwDirX * 0.25 - 0.14) * throwPulse
      : lean * 1.18 + Math.sin(walkPhase) * 0.115 * speedRatio;

    ctx.translate(throwLungeX, runBob + idleBob + crouchY + throwLungeY);
    ctx.rotate(totalTilt);
    ctx.scale(sx, sy);

    // Subtle soft hero rim glow behind protagonist body/head
    if (isPlayer && deadAlpha >= 1) {
      ctx.save();
      ctx.shadowColor = 'rgba(255, 212, 59, 0.72)';
      ctx.shadowBlur = 12;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.01)';
      ctx.beginPath();
      ctx.arc(0, -4, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // ---- Lively Winter Boots (Alternating Running Stride / Squat Stance / Pitch Stance) ----
    const bootColor = spec.heroVariant === 'female' ? '#a63a62' : '#334461';
    let lx = -6.3;
    let ly = 17.0;
    let lRot = 0;
    let rx = 6.3;
    let ry = 17.0;
    let rRot = 0;

    if (isPacking) {
      // Wide stable squatting stance while packing snow
      lx = -8.4;
      ly = 16.4;
      lRot = -0.26;
      rx = 8.4;
      ry = 16.4;
      rRot = 0.26;
    } else if (isThrowing) {
      // Dynamic pitching stance: front foot plants, back foot kicks slightly
      lx = -7.6 - throwPulse * 1.4;
      ly = 16.6 - throwPulse * 1.6;
      lRot = -0.22 * throwPulse;
      rx = 7.8 + throwPulse * 2.4;
      ry = 17.6 + throwPulse * 1.5;
      rRot = 0.34 * throwPulse;
    } else if (isRunning) {
      // Crisp alternating running leg cycle!
      const sinL = Math.sin(walkPhase);
      const cosL = Math.cos(walkPhase);
      const sinR = -sinL;
      const cosR = -cosL;
      lx = -6.3 + cosL * 3.8 * speedRatio;
      ly = 17.2 - Math.max(0, sinL) * 6.8 * speedRatio + Math.max(0, -sinL) * 1.6 * speedRatio;
      lRot = sinL * 0.36 * speedRatio;
      rx = 6.3 + cosR * 3.8 * speedRatio;
      ry = 17.2 - Math.max(0, sinR) * 6.8 * speedRatio + Math.max(0, -sinR) * 1.6 * speedRatio;
      rRot = sinR * 0.36 * speedRatio;
    }

    const drawBoot = (bx, by, brot) => {
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(brot);
      ctx.fillStyle = bootColor;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.4, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, -1.9, 4.5, 2.0, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawBoot(lx, ly, lRot);
    drawBoot(rx, ry, rRot);

    // ---- Stylish Winter Parka / Princess Coat with Soft Shading ----
    const coatColor = spec.coat || spec.body || '#4ea8de';
    const coatGrad = ctx.createLinearGradient(-12, 0, 12, 17);
    coatGrad.addColorStop(0, spec.coatLight || coatColor);
    coatGrad.addColorStop(0.55, coatColor);
    coatGrad.addColorStop(1, coatColor);

    ctx.fillStyle = coatGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.65;
    if (spec.heroVariant === 'female') {
      // Pretty flared A-line winter princess coat for Snow Girl!
      ctx.beginPath();
      ctx.moveTo(-11.5, 0);
      ctx.lineTo(11.5, 0);
      ctx.quadraticCurveTo(15.2, 10, 15.6, 16.6);
      ctx.quadraticCurveTo(0, 18.6, -15.6, 16.6);
      ctx.quadraticCurveTo(-15.2, 10, -11.5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Plush ivory fur hem + cozy scalloped fur capelet
      ctx.fillStyle = spec.coatTrim || '#fffaf7';
      ctx.beginPath();
      ctx.roundRect(-14.6, 12.6, 29.2, 4.6, 2.5);
      ctx.fill();

      // Cute golden heart-clasp buttons
      ctx.fillStyle = '#ffd43b';
      ctx.beginPath();
      ctx.arc(0, 5.4, 2.1, 0, Math.PI * 2);
      ctx.arc(0, 9.8, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.roundRect(-13.4, -0.5, 26.8, 17.6, [9, 9, 10, 10]);
      ctx.fill();
      ctx.stroke();

      // Soft top highlight on coat shoulder
      ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.beginPath();
      ctx.roundRect(-10.5, 1.2, 21, 4.5, 3);
      ctx.fill();

      // Fluffy white fur hem trim
      ctx.fillStyle = spec.coatTrim || spec.belly || '#ffffff';
      ctx.beginPath();
      ctx.roundRect(-12.2, 12.2, 24.4, 4.8, 3);
      ctx.fill();

      if (spec.heroVariant === 'male') {
        // Stylish sporty puffer jacket details + golden star chest patch for Snow Boy!
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, 1.5); ctx.lineTo(0, 12);
        ctx.moveTo(-11.5, 7.2); ctx.lineTo(-2.5, 7.2);
        ctx.moveTo(2.5, 7.2); ctx.lineTo(11.5, 7.2);
        ctx.stroke();
        // Cute pocket patch
        ctx.fillStyle = '#ffd43b';
        ctx.beginPath();
        ctx.arc(-6.5, 4.6, 2.0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(0, 2); ctx.lineTo(0, 12);
        ctx.stroke();
      }

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 5.2, 1.7, 0, Math.PI * 2);
      ctx.arc(0, 9.6, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }

    // ---- Cozy Fluttering Scarf (with stylish knit stripes for Heroes!) ----
    if (spec.scarf) {
      const flutter = Math.sin(walkPhase * 1.2 + now * 0.005) * (0.12 + speedRatio * 0.22) - lean * 1.4;
      ctx.fillStyle = spec.scarf;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.roundRect(-12, -2.9, 24, 6.0, 3.2);
      ctx.fill();
      ctx.stroke();

      if (spec.scarfStripe) {
        ctx.fillStyle = spec.scarfStripe;
        ctx.fillRect(-7, -2.2, 2.2, 4.6);
        ctx.fillRect(1.5, -2.2, 2.2, 4.6);
      }

      // Fluttering tail
      ctx.save();
      ctx.translate(6.8, 1.6);
      ctx.rotate(flutter);
      ctx.fillStyle = spec.scarf;
      ctx.beginPath();
      ctx.roundRect(-2.6, 0, 5.5, 9.4, 2.6);
      ctx.fill();
      ctx.stroke();
      if (spec.scarfStripe) {
        ctx.fillStyle = spec.scarfStripe;
        ctx.fillRect(-2.1, 5.2, 4.4, 1.8);
      }
      ctx.restore();
    }

    // ---- Expressive Arms, Mittens, Snowball & Throw Swoosh Arc ----
    // Throw arc sweeps briskly from raised wind-up (-2.45 rad) forward into snappy follow-through (+0.85 rad)!
    const throwSwingAngle = isThrowing
      ? (-2.45 + (1 - throwAnim) * 3.35)
      : 0;

    const armAngleL = isPacking
      ? -0.82 + packPat * 0.24
      : isThrowing
      ? 0.25 + throwPulse * 0.85
      : hasSnowball
      ? 0.34 + Math.sin(walkPhase) * 0.48 * speedRatio
      : Math.sin(walkPhase) * 0.64 * speedRatio + 0.16;

    const armAngleR = isThrowing
      ? throwSwingAngle
      : isPacking
      ? 0.82 + packPat * 0.24
      : hasSnowball
      ? -2.18 + Math.sin(now * 0.01) * 0.08 + Math.sin(walkPhase) * 0.14 * speedRatio
      : -Math.sin(walkPhase) * 0.64 * speedRatio - 0.16;

    // Crisp motion swoosh arc tracing the right throwing arm!
    if (isThrowing && throwAnim > 0.20) {
      ctx.save();
      ctx.globalAlpha *= Math.min(1, (throwAnim - 0.16) * 1.45);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(11, 3, 17, -Math.PI * 0.42, Math.PI * 0.65);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(86, 198, 255, 0.80)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(11, 3, 21.5, -Math.PI * 0.35, Math.PI * 0.55);
      ctx.stroke();
      ctx.restore();
    }

    // Left arm
    ctx.save();
    ctx.translate(isPacking ? -10.8 : -12.6, isPacking ? 5.2 : 3.8);
    ctx.rotate(armAngleL);
    ctx.fillStyle = coatColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-3.4, 0, 6.4, 10.2, 3.4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-0.2, 9.8, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Right arm
    ctx.save();
    ctx.translate(isPacking ? 10.8 : 12.6, isPacking ? 5.2 : 3.8);
    ctx.rotate(armAngleR);
    ctx.fillStyle = coatColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-3.0, 0, 6.4, 10.2, 3.4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0.2, 9.8, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glossy snowball held proudly up in raised throwing hand!
    if (hasSnowball && !isThrowing) {
      drawMiniSnowball(ctx, 1.8, 12.2, 7.2);
    }
    ctx.restore();

    // Packing snowball right between the two patting mittens (visibly growing + glistening!)
    if (isPacking) {
      const packR = 3.8 + packing * 5.6 + Math.abs(packPat) * 0.5;
      drawMiniSnowball(ctx, 0, 12.8 + packPat * 0.7, packR);

      // Tiny sparkling snow-molding flecks around the hands!
      ctx.save();
      ctx.fillStyle = '#ffffff';
      for (let k = 0; k < 3; k++) {
        const a = now * 0.012 + k * ((Math.PI * 2) / 3);
        const fx = Math.cos(a) * (packR + 5.2);
        const fy = 12.5 + Math.sin(a) * (packR * 0.65 + 3.0);
        ctx.beginPath();
        ctx.arc(fx, fy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // ---- HEAD & HAIR / EARS / ACCESSORIES (with dynamic nod/tilt & mood expression!) ----
    ctx.save();
    const headDrop = isPacking ? 2.4 : isThrowing ? -1.4 * throwPulse : 0;
    const headTilt = isPacking
      ? packPat * 0.06
      : isThrowing
      ? throwDirX * 0.14 * throwPulse
      : facingX * 0.06;
    ctx.translate(gazeX * 0.45, -13.2 + headDrop);
    ctx.rotate(headTilt);

    if (spec.kind === 'human') {
      drawHumanHead(ctx, spec, mood, gazeX);
    } else {
      drawAnimalHead(ctx, spec, mood, gazeX);
    }

    drawHat(ctx, spec);
    ctx.restore();

    // ---- High-Visibility Floating "★ 나" Hero Marker above Protagonist ----
    if (isPlayer && opts.showMeTag !== false && deadAlpha >= 1) {
      const floatY = -40 + Math.sin(now * 0.008) * 2.4;
      ctx.save();
      ctx.translate(0, floatY);

      // Pill badge background
      ctx.fillStyle = '#ffbe0b';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-14, -7.5, 28, 13.5, 6.8);
      ctx.fill();
      ctx.stroke();

      // Tiny downward pointer triangle
      ctx.fillStyle = '#ffbe0b';
      ctx.beginPath();
      ctx.moveTo(-3.5, 5.5);
      ctx.lineTo(3.5, 5.5);
      ctx.lineTo(0, 9.8);
      ctx.closePath();
      ctx.fill();

      // Crisp localized label ("★나" / "★ME" / "★YO")
      const meText = window.SnowI18N ? window.SnowI18N.t('canvasMeTag') : '★나';
      ctx.fillStyle = '#1b2b48';
      ctx.font = '900 8.5px "Noto Sans KR", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(meText, 0, -0.4);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawMiniSnowball(ctx, x, y, r) {
    ctx.save();
    const grad = ctx.createRadialGradient(x - r * 0.32, y - r * 0.32, r * 0.12, x, y, r);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.7, '#e6f5ff');
    grad.addColorStop(1, '#9ad0ff');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#4e9ae3';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawCuteFace(ctx, cheekColor, eyeColor, mood, beakColor = null, noseColor = null, eyeGlow = null, isFemaleHero = false, gazeX = 0) {
    const isDizzy = mood === 'dizzy' || mood === true;
    const isPack = mood === 'pack';
    const isThrow = mood === 'throw';
    const isRun = mood === 'run';

    // Soft rosy cheeks with tiny anime highlight dot for extra cuteness!
    ctx.save();
    ctx.fillStyle = cheekColor || '#ff8fab';
    ctx.globalAlpha *= isPack || isThrow ? 0.78 : 0.62;
    ctx.beginPath();
    ctx.ellipse(-8.3 + gazeX * 0.25, 3.8, 3.7, 2.3, 0, 0, Math.PI * 2);
    ctx.ellipse(8.3 + gazeX * 0.25, 3.8, 3.7, 2.3, 0, 0, Math.PI * 2);
    ctx.fill();
    if (isFemaleHero) {
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.arc(-9.2 + gazeX * 0.25, 3.3, 0.85, 0, Math.PI * 2);
      ctx.arc(7.4 + gazeX * 0.25, 3.3, 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    if (isDizzy) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      [-5.5, 5.5].forEach((ex) => {
        ctx.beginPath();
        ctx.moveTo(ex - 2.3, -2.1);
        ctx.lineTo(ex + 2.3, 2.1);
        ctx.moveTo(ex + 2.3, -2.1);
        ctx.lineTo(ex - 2.3, 2.1);
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.arc(0, 5.4, 2.3, 0, Math.PI * 2);
      ctx.stroke();
      return;
    }

    // Occasional cute natural blink when idle!
    const blinkCycle = (Date.now() % 3600);
    const isBlinking = mood === 'idle' && blinkCycle > 3470;

    if (isPack) {
      // Cute focused "> <" effort eyes while packing snowball!
      ctx.strokeStyle = eyeColor || '#1e2c44';
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-7.6, -1.5); ctx.lineTo(-3.8, 0.3); ctx.lineTo(-7.6, 2.1);
      ctx.moveTo(7.6, -1.5);  ctx.lineTo(3.8, 0.3);  ctx.lineTo(7.6, 2.1);
      ctx.stroke();
    } else if (isBlinking) {
      ctx.strokeStyle = eyeColor || '#1e2c44';
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      [-5.5, 5.5].forEach((ex) => {
        ctx.beginPath();
        ctx.arc(ex, 0.8, 2.6, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      });
    } else {
      // Glossy sparkling anime eyes (with directional gaze while moving/throwing!)
      [-5.5, 5.5].forEach((ex) => {
        const px = ex + gazeX * 0.55;
        ctx.fillStyle = eyeColor || '#1e2c44';
        ctx.beginPath();
        ctx.ellipse(px, 0.2, isFemaleHero ? 2.95 : 2.8, isThrow ? 3.65 : (isFemaleHero ? 3.45 : 3.25), 0, 0, Math.PI * 2);
        ctx.fill();

        // Colorful lower iris glow
        ctx.fillStyle = eyeGlow || 'rgba(130, 195, 255, 0.42)';
        ctx.save();
        ctx.globalAlpha *= 0.55;
        ctx.beginPath();
        ctx.ellipse(px, 1.8, 1.85, 1.15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Twin / triple white starlight sparkles!
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(px - 0.95, -1.1, 1.28, 0, Math.PI * 2);
        ctx.arc(px + 1.0, 1.25, 0.6, 0, Math.PI * 2);
        if (isFemaleHero) {
          ctx.arc(px + 0.85, -1.5, 0.48, 0, Math.PI * 2);
        }
        ctx.fill();
      });
    }

    if (beakColor) {
      ctx.fillStyle = beakColor;
      ctx.strokeStyle = '#a85a00';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-3.1, 2.1);
      ctx.lineTo(3.1, 2.1);
      ctx.lineTo(0, isThrow ? 7.2 : 6.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (noseColor) {
      ctx.fillStyle = noseColor;
      ctx.beginPath();
      ctx.ellipse(0, 2.4, 2.3, 1.65, 0, 0, Math.PI * 2);
      ctx.fill();
      if (isThrow) {
        ctx.fillStyle = '#ff6b8b';
        ctx.beginPath();
        ctx.ellipse(0, 5.4, 2.2, 2.1, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = '#2d3a4b';
        ctx.lineWidth = 1.3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(-1.8, 4.5, 1.8, 0.15, Math.PI - 0.15);
        ctx.arc(1.8, 4.5, 1.8, 0.15, Math.PI - 0.15);
        ctx.stroke();
      }
    } else if (isThrow) {
      // Energetic happy "Hyaa!" open mouth when throwing!
      ctx.fillStyle = '#f25c7a';
      ctx.strokeStyle = '#b93654';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(gazeX * 0.25, 3.8, 2.9, 0.08, Math.PI - 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (isPack) {
      // Cute determined little "o" effort mouth while molding snow!
      ctx.fillStyle = '#e05780';
      ctx.beginPath();
      ctx.ellipse(0, 5.1, 1.6, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (isRun) {
      // Lively bright open smile while running!
      ctx.strokeStyle = isFemaleHero ? '#e05780' : '#d95d79';
      ctx.lineWidth = 1.75;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(gazeX * 0.25, 3.3, 3.0, 0.12, Math.PI - 0.12);
      ctx.stroke();
    } else {
      ctx.strokeStyle = isFemaleHero ? '#e05780' : '#d95d79';
      ctx.lineWidth = 1.65;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 3.6, 2.65, 0.18, Math.PI - 0.18);
      ctx.stroke();
    }
  }

  function drawHumanHead(ctx, spec, mood, gazeX = 0) {
    const isDizzy = mood === 'dizzy' || mood === true;
    const hair = spec.hair || '#4a352a';
    const style = spec.hairStyle || 'short';
    const isFemaleHero = spec.heroVariant === 'female';
    const isMaleHero = spec.heroVariant === 'male';

    ctx.fillStyle = hair;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.55;

    // Back hair
    if (style === 'girl_cute') {
      // Gorgeous layered wavy twin-tails + soft back hair + pastel satin bows with pearls!
      ctx.beginPath();
      ctx.roundRect(-14.5, -8, 29, 18.5, 11);
      ctx.fill();
      ctx.stroke();

      // Fluffy bouncy twin pigtails
      ctx.beginPath();
      ctx.ellipse(-15.8, 3.5, 5.8, 9.6, 0.24, 0, Math.PI * 2);
      ctx.ellipse(15.8, 3.5, 5.8, 9.6, -0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Satin hair bows with golden pearl centers!
      [-13.8, 13.8].forEach((bx, idx) => {
        const s = idx === 0 ? -1 : 1;
        ctx.fillStyle = '#ff5d8f';
        ctx.beginPath();
        ctx.ellipse(bx - 2.2 * s, -4.4, 3.2, 2.0, 0.3 * s, 0, Math.PI * 2);
        ctx.ellipse(bx + 2.2 * s, -3.2, 3.2, 2.0, -0.3 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff3b0';
        ctx.beginPath();
        ctx.arc(bx, -3.8, 1.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = hair;
    } else if (style === 'pigtails') {
      ctx.beginPath();
      ctx.ellipse(-15, 2.5, 5.6, 8.8, 0.25, 0, Math.PI * 2);
      ctx.ellipse(15, 2.5, 5.6, 8.8, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = spec.accent || '#ff758f';
      ctx.beginPath();
      ctx.arc(-13.5, -3.8, 3.1, 0, Math.PI * 2);
      ctx.arc(13.5, -3.8, 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = hair;
    } else if (style === 'long' || style === 'queen') {
      ctx.beginPath();
      ctx.roundRect(-15.6, -9, 31.2, 23.5, 12);
      ctx.fill();
      ctx.stroke();
    } else if (style === 'bob') {
      ctx.beginPath();
      ctx.roundRect(-15, -10, 30, 19.5, 12);
      ctx.fill();
      ctx.stroke();
    } else if (style === 'boy_cute') {
      // Cute fluffy side hair volume for Snow Boy
      ctx.beginPath();
      ctx.ellipse(-12.5, -1, 3.8, 6.5, 0.15, 0, Math.PI * 2);
      ctx.ellipse(12.5, -1, 3.8, 6.5, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Soft shaded face
    const skinGrad = ctx.createRadialGradient(-3, -4, 2, 0, 0, 14);
    skinGrad.addColorStop(0, '#fff7f2');
    skinGrad.addColorStop(0.7, spec.skin || '#ffe5d9');
    skinGrad.addColorStop(1, '#f6cfc0');
    ctx.fillStyle = skinGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 13.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Front bangs / hair cap
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.arc(0, -2.5, 13.9, Math.PI * 1.03, Math.PI * 1.97);
    if (style === 'boy_cute') {
      // Stylish soft anime boy layered fringe!
      ctx.lineTo(12.2, -1.2);
      ctx.quadraticCurveTo(9.5, -6.2, 6.4, -2.2);
      ctx.quadraticCurveTo(3.5, -6.8, 0.5, -2.0);
      ctx.quadraticCurveTo(-2.5, -7.2, -5.8, -2.5);
      ctx.quadraticCurveTo(-9.5, -6.2, -12.4, -1.2);
    } else if (style === 'spiky') {
      ctx.lineTo(11.2, -2.8);
      ctx.lineTo(7, -7);
      ctx.lineTo(3, -3.2);
      ctx.lineTo(0, -7.2);
      ctx.lineTo(-4, -3.2);
      ctx.lineTo(-9, -6.5);
      ctx.lineTo(-13.2, -2.5);
    } else if (style === 'girl_cute') {
      // Soft wispy curved side-framing bangs for Snow Girl!
      ctx.quadraticCurveTo(11, -1, 8.8, -4.6);
      ctx.quadraticCurveTo(5.2, -2.2, 2.2, -5.6);
      ctx.quadraticCurveTo(-0.5, -2.0, -3.8, -5.6);
      ctx.quadraticCurveTo(-7.2, -2.2, -10.5, -4.4);
      ctx.quadraticCurveTo(-12.5, -1.5, -13.5, -2.2);
    } else {
      ctx.quadraticCurveTo(7, -4.4, 3, -6.4);
      ctx.quadraticCurveTo(0, -3.4, -4, -6.2);
      ctx.quadraticCurveTo(-9, -4.4, -13.5, -2.2);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cute side face-framing strands for Snow Girl
    if (isFemaleHero) {
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.ellipse(-12.4, 3.2, 2.2, 5.4, 0.14, 0, Math.PI * 2);
      ctx.ellipse(12.4, 3.2, 2.2, 5.4, -0.14, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glossy anime hair halo highlight
    ctx.strokeStyle = spec.hairHighlight || 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -2.8, 10.6, Math.PI * 1.22, Math.PI * 1.48);
    ctx.stroke();
    if (isFemaleHero) {
      ctx.beginPath();
      ctx.arc(0, -2.8, 10.6, Math.PI * 1.56, Math.PI * 1.74);
      ctx.stroke();
    }

    // Cute eyebrows for Male Hero & Eyelashes for Female Hero/Girls
    if (isMaleHero && !isDizzy) {
      ctx.strokeStyle = hair;
      ctx.lineWidth = 1.45;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-7.8, -4.2); ctx.lineTo(-3.6, -4.7);
      ctx.moveTo(3.6, -4.7);  ctx.lineTo(7.8, -4.2);
      ctx.stroke();
    } else if (style === 'girl_cute' || style === 'pigtails' || style === 'long' || style === 'queen' || style === 'bob') {
      ctx.strokeStyle = '#2e182e';
      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-8.8, -2.1); ctx.lineTo(-7.2, -1.0);
      ctx.moveTo(-8.2, -3.2); ctx.lineTo(-6.9, -2.2);
      ctx.moveTo(8.8, -2.1);  ctx.lineTo(7.2, -1.0);
      ctx.moveTo(8.2, -3.2);  ctx.lineTo(6.9, -2.2);
      ctx.stroke();
    }

    drawCuteFace(ctx, spec.cheek, spec.eyeColor || '#1e2c44', mood, null, null, spec.eyeGlow, isFemaleHero, gazeX);
  }

  function drawAnimalHead(ctx, spec, mood, gazeX = 0) {
    const kind = spec.kind;
    const headCol = spec.head || '#ffffff';
    const accent = spec.accent || '#ffb703';

    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.65;

    // Ears
    if (kind === 'bunny') {
      [-6.5, 6.5].forEach((ex, i) => {
        ctx.save();
        ctx.translate(ex, -13);
        ctx.rotate(i === 0 ? -0.18 : 0.18);
        ctx.fillStyle = headCol;
        ctx.beginPath();
        ctx.ellipse(0, -4, 4.3, 10.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffb3c6';
        ctx.beginPath();
        ctx.ellipse(0, -3.5, 2.2, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    } else if (kind === 'bear' || kind === 'panda' || kind === 'hamster') {
      const earCol = kind === 'panda' ? '#2b2d42' : headCol;
      [-10.5, 10.5].forEach((ex) => {
        ctx.fillStyle = earCol;
        ctx.beginPath();
        ctx.arc(ex, -10, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = kind === 'panda' ? '#495057' : '#ffd5c2';
        ctx.beginPath();
        ctx.arc(ex, -10, 2.6, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (kind === 'koala') {
      [-12.5, 12.5].forEach((ex) => {
        ctx.fillStyle = headCol;
        ctx.beginPath();
        ctx.arc(ex, -5, 6.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex, -5, 3.8, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (kind === 'cat' || kind === 'fox' || kind === 'owl' || kind === 'dragon') {
      [-9.5, 9.5].forEach((ex, i) => {
        const s = i === 0 ? -1 : 1;
        ctx.fillStyle = headCol;
        ctx.beginPath();
        ctx.moveTo(ex - 4 * s, -9);
        ctx.lineTo(ex + 3 * s, -18.5);
        ctx.lineTo(ex + 6 * s, -5.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = kind === 'fox' ? accent : '#ffb3c6';
        ctx.beginPath();
        ctx.moveTo(ex - 1.5 * s, -9);
        ctx.lineTo(ex + 2.5 * s, -15);
        ctx.lineTo(ex + 4 * s, -7.5);
        ctx.closePath();
        ctx.fill();
      });
    } else if (kind === 'puppy') {
      [-13, 13].forEach((ex, i) => {
        ctx.save();
        ctx.translate(ex, -4);
        ctx.rotate(i === 0 ? 0.25 : -0.25);
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.ellipse(0, 3, 4.4, 8.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    } else if (kind === 'deer' || kind === 'alpaca') {
      [-11, 11].forEach((ex, i) => {
        ctx.save();
        ctx.translate(ex, -9.5);
        ctx.rotate(i === 0 ? -0.45 : 0.45);
        ctx.fillStyle = headCol;
        ctx.beginPath();
        ctx.ellipse(0, 0, 3.4, 6.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    }

    // Main Chibi Animal Head with subtle soft shading
    ctx.fillStyle = headCol;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14.1, 13.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soft forehead sheen
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.ellipse(-3.5, -6.8, 6.2, 3.2, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Face markings
    if (kind === 'penguin') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(-4.5, 2, 5.5, 7, 0, 0, Math.PI * 2);
      ctx.ellipse(4.5, 2, 5.5, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'panda') {
      ctx.fillStyle = '#2b2d42';
      ctx.beginPath();
      ctx.ellipse(-5.6, 0.3, 4.1, 4.6, -0.2, 0, Math.PI * 2);
      ctx.ellipse(5.6, 0.3, 4.1, 4.6, 0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'fox' || kind === 'hamster') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, 5.5, 11.5, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'owl') {
      ctx.fillStyle = '#f8fbff';
      ctx.beginPath();
      ctx.arc(-5.4, 0, 5.2, 0, Math.PI * 2);
      ctx.arc(5.4, 0, 5.2, 0, Math.PI * 2);
      ctx.fill();
    }

    const isBeak = kind === 'bird' || kind === 'penguin' || kind === 'owl';
    const noseCol = kind === 'koala' ? '#343a40' : kind === 'deer' ? '#e63946' : kind === 'bear' || kind === 'panda' || kind === 'puppy' || kind === 'seal' || kind === 'fox' ? '#3d2c2e' : null;
    drawCuteFace(ctx, spec.cheek, '#1e2c44', mood, isBeak ? '#ff9f1c' : null, isBeak ? null : noseCol, null, false, gazeX);
  }

  function drawHat(ctx, spec) {
    const hat = spec.hat;
    if (!hat) return;
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.45;

    if (hat === 'boy_beanie' || hat === 'beanie') {
      const col = spec.hatColor || spec.coat || '#2b8eff';
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, -7, 13.7, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Stylish accent knit band for Snow Boy
      if (spec.hatStripe) {
        ctx.fillStyle = spec.hatStripe;
        ctx.beginPath();
        ctx.roundRect(-12.2, -13.5, 24.4, 3.2, 1.6);
        ctx.fill();
      }
      // Ribbed cuff with knit lines
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(-14.6, -10.5, 29.2, 5.1, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#c8dff5';
      ctx.lineWidth = 1;
      for (let rx = -10; rx <= 10; rx += 5) {
        ctx.beginPath();
        ctx.moveTo(rx, -10); ctx.lineTo(rx, -6);
        ctx.stroke();
      }
      // Cute golden star emblem on cuff for Male Hero
      if (spec.heroVariant === 'male') {
        ctx.fillStyle = '#ffd43b';
        ctx.beginPath();
        ctx.arc(7.5, -8.0, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
      // Extra fluffy pom-pom
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.fillStyle = spec.pomColor || '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -21.5, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (hat === 'girl_earmuff' || hat === 'earmuff') {
      const col = spec.hatColor || '#ff9ebb';
      ctx.strokeStyle = col;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.arc(0, -1, 14.8, Math.PI * 1.06, Math.PI * 1.94);
      ctx.stroke();
      // Plush cloud-fluffy earmuffs
      ctx.fillStyle = spec.pomColor || '#fff5f8';
      ctx.strokeStyle = '#e06b95';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(-14.8, 0, 5.5, 0, Math.PI * 2);
      ctx.arc(14.8, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cute stylish twin-ribbon bow + crystal pearl on top!
      ctx.fillStyle = '#ff4d84';
      ctx.strokeStyle = '#a8224f';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(-4.0, -15.4, 4.4, 2.7, -0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(4.0, -15.4, 4.4, 2.7, 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.arc(0, -15.2, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (hat === 'santa') {
      ctx.fillStyle = '#e63946';
      ctx.beginPath();
      ctx.moveTo(-13, -9);
      ctx.quadraticCurveTo(0, -27, 14, -14);
      ctx.lineTo(13, -9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(-14, -11, 28, 4.5, 2.2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(14.5, -14, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (hat === 'crown' || hat === 'tiara') {
      ctx.fillStyle = '#ffd43b';
      ctx.beginPath();
      ctx.moveTo(-9, -11.5);
      ctx.lineTo(-7, -20.5);
      ctx.lineTo(-2.5, -15);
      ctx.lineTo(0, -22.5);
      ctx.lineTo(2.5, -15);
      ctx.lineTo(7, -20.5);
      ctx.lineTo(9, -11.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#64dfdf';
      ctx.beginPath();
      ctx.arc(0, -14.8, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (hat === 'wizard') {
      ctx.fillStyle = '#5a189a';
      ctx.beginPath();
      ctx.ellipse(0, -10.5, 16, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-10, -11);
      ctx.lineTo(2, -27);
      ctx.lineTo(10, -11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffd43b';
      ctx.beginPath();
      ctx.arc(0, -16, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (hat === 'antler') {
      ctx.strokeStyle = '#7f4f24';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      [-6, 6].forEach((ax, i) => {
        const s = i === 0 ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo(ax, -11);
        ctx.lineTo(ax + 5 * s, -21);
        ctx.moveTo(ax + 2.5 * s, -16);
        ctx.lineTo(ax + 8.5 * s, -17.5);
        ctx.stroke();
      });
    } else if (hat === 'goggles') {
      ctx.fillStyle = '#2b2d42';
      ctx.beginPath();
      ctx.roundRect(-12, -14.5, 24, 6.2, 3);
      ctx.fill();
      ctx.fillStyle = '#48cae4';
      ctx.beginPath();
      ctx.roundRect(-10, -13.5, 8.5, 4.2, 2);
      ctx.roundRect(1.5, -13.5, 8.5, 4.2, 2);
      ctx.fill();
    } else if (hat === 'beret' || hat === 'captain') {
      ctx.fillStyle = hat === 'captain' ? '#1e3a8a' : (spec.coat || '#f48fb1');
      ctx.beginPath();
      ctx.ellipse(0, -13, 13.5, 5.5, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (hat === 'captain') {
        ctx.fillStyle = '#ffd43b';
        ctx.beginPath();
        ctx.arc(0, -13, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (hat === 'bow' || hat === 'ribbon') {
      ctx.fillStyle = '#ff4d6d';
      ctx.beginPath();
      ctx.ellipse(-4.5, -13.5, 4.5, 2.8, -0.25, 0, Math.PI * 2);
      ctx.ellipse(4.5, -13.5, 4.5, 2.8, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffd43b';
      ctx.beginPath();
      ctx.arc(0, -13.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (hat === 'sprout' || hat === 'leaf') {
      ctx.strokeStyle = '#40916c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -12.5);
      ctx.quadraticCurveTo(0, -19, 3, -20);
      ctx.stroke();
      ctx.fillStyle = '#52b788';
      ctx.beginPath();
      ctx.ellipse(4.5, -19.5, 4.5, 2.4, -0.35, 0, Math.PI * 2);
      ctx.ellipse(-3.5, -18.5, 3.8, 2.1, 0.45, 0, Math.PI * 2);
      ctx.fill();
    } else if (hat === 'horns') {
      ctx.fillStyle = '#ffd166';
      [-7, 7].forEach((hx, i) => {
        const s = i === 0 ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo(hx - 2 * s, -11);
        ctx.lineTo(hx + 4 * s, -22);
        ctx.lineTo(hx + 3 * s, -11);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
    } else if (hat === 'crystal' || hat === 'star') {
      ctx.fillStyle = '#72efdd';
      ctx.beginPath();
      ctx.moveTo(0, -21);
      ctx.lineTo(4.2, -14.5);
      ctx.lineTo(0, -11);
      ctx.lineTo(-4.2, -14.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (hat === 'knight') {
      ctx.fillStyle = '#93c5fd';
      ctx.beginPath();
      ctx.arc(0, -8, 13.5, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff5964';
      ctx.beginPath();
      ctx.ellipse(0, -21, 3.2, 6, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (hat === 'sailor') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(-10, -17, 20, 7, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1d7ae5';
      ctx.fillRect(-10, -12.5, 20, 2.2);
    }

    ctx.restore();
  }

  /**
   * Renders cute winter cover obstacles (snow wall, snowman, mini igloo, snowy pine, ice rock, winter fence).
   * Supports fade-out alpha (`obs.alpha`) when obstacles dissolve at 2:30!
   */
  const OBSTACLE_TYPES = ['snow_wall', 'snowman', 'igloo', 'pine_tree', 'ice_rock', 'log_fence'];

  function drawObstacle(ctx, obs) {
    const { x, y, w, h, type } = obs;
    const alpha = obs.alpha !== undefined ? obs.alpha : 1;
    if (alpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.translate(x, y);
    if (alpha < 1) {
      const s = 0.72 + alpha * 0.28;
      ctx.scale(s, s);
    }

    // Ground shadow
    ctx.fillStyle = 'rgba(26, 75, 130, 0.17)';
    ctx.beginPath();
    ctx.ellipse(0, h * 0.44, w * 0.54, h * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();

    if (type === 'snow_wall') {
      const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.65, '#dff1ff');
      grad.addColorStop(1, '#b5dcff');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#6daee6';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2 + 4, w, h - 4, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.arc(i * (w * 0.26), -h / 2 + 8, h * 0.34, Math.PI, 0);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(109, 174, 230, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-w * 0.38, 2); ctx.lineTo(w * 0.38, 2);
      ctx.moveTo(-w * 0.15, -h * 0.15); ctx.lineTo(-w * 0.15, 2);
      ctx.moveTo(w * 0.18, 2); ctx.lineTo(w * 0.18, h * 0.38);
      ctx.stroke();
    } else if (type === 'snowman') {
      ctx.strokeStyle = '#5c9cd4';
      ctx.lineWidth = 2.2;
      ctx.fillStyle = '#f5fbff';
      ctx.beginPath();
      ctx.arc(0, 8, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#7f4f24';
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-18, 3); ctx.lineTo(-30, -7);
      ctx.moveTo(18, 3);  ctx.lineTo(30, -7);
      ctx.stroke();
      ctx.fillStyle = '#ff5964';
      ctx.strokeStyle = '#b02834';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-14, -7, 28, 6.5, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#5c9cd4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -17, 14.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(-5, -19, 2.2, 0, Math.PI * 2);
      ctx.arc(5, -19, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff8800';
      ctx.beginPath();
      ctx.moveTo(0, -16.5);
      ctx.lineTo(10, -14);
      ctx.lineTo(0, -12.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3b82f6';
      ctx.strokeStyle = '#1e3a8a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-11, -35, 22, 9, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffd43b';
      ctx.fillRect(-11, -29, 22, 2.6);
    } else if (type === 'igloo') {
      const grad = ctx.createRadialGradient(-8, -10, 4, 0, 2, w * 0.56);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.7, '#d8f0ff');
      grad.addColorStop(1, '#9fd0fb');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#5ea0dc';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, h * 0.34, w * 0.46, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2c537e';
      ctx.beginPath();
      ctx.arc(0, h * 0.34, w * 0.16, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, h * 0.34, w * 0.18, Math.PI, 0);
      ctx.stroke();
    } else if (type === 'pine_tree') {
      ctx.fillStyle = '#8c532c';
      ctx.fillRect(-5, 10, 10, 14);
      const layers = [
        { y: 12, w: 30, h: 20, col: '#2d936c' },
        { y: -1, w: 24, h: 19, col: '#38a87c' },
        { y: -13, w: 17, h: 16, col: '#48bd8e' }
      ];
      layers.forEach((L) => {
        ctx.fillStyle = L.col;
        ctx.strokeStyle = '#1e5f47';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, L.y - L.h);
        ctx.lineTo(L.w, L.y);
        ctx.lineTo(-L.w, L.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(0, L.y - L.h + 1);
        ctx.lineTo(L.w * 0.52, L.y - L.h * 0.45);
        ctx.quadraticCurveTo(0, L.y - L.h * 0.25, -L.w * 0.52, L.y - L.h * 0.45);
        ctx.closePath();
        ctx.fill();
      });
      ctx.fillStyle = '#ffd43b';
      ctx.beginPath();
      ctx.arc(0, -31, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'ice_rock') {
      const grad = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
      grad.addColorStop(0, '#d8f8ff');
      grad.addColorStop(0.5, '#7ad8ff');
      grad.addColorStop(1, '#4ca3f5');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#2b77c7';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-w * 0.46, h * 0.35);
      ctx.lineTo(-w * 0.34, -h * 0.22);
      ctx.lineTo(-w * 0.08, -h * 0.48);
      ctx.lineTo(w * 0.2, -h * 0.28);
      ctx.lineTo(w * 0.46, h * 0.05);
      ctx.lineTo(w * 0.4, h * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.58)';
      ctx.beginPath();
      ctx.moveTo(-w * 0.08, -h * 0.46);
      ctx.lineTo(-w * 0.26, -h * 0.14);
      ctx.lineTo(0, h * 0.12);
      ctx.lineTo(w * 0.12, -h * 0.22);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = '#a4683e';
      ctx.strokeStyle = '#5e361c';
      ctx.lineWidth = 2;
      const posts = [-w * 0.34, 0, w * 0.34];
      ctx.beginPath();
      ctx.roundRect(-w * 0.48, -4, w * 0.96, 9, 4);
      ctx.fill();
      ctx.stroke();
      posts.forEach((px) => {
        ctx.fillStyle = '#b97a4e';
        ctx.beginPath();
        ctx.roundRect(px - 6.5, -h * 0.42, 13, h * 0.82, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(px, -h * 0.42, 8.5, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    ctx.restore();
  }

  function renderPortraitCanvas(canvas, spec, scale = 1.05) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawCharacter(ctx, canvas.width * 0.46, canvas.height * 0.64, {
      spec,
      scale: scale * 0.94,
      showMeTag: false,
      hasSnowball: true
    });
  }

  return {
    STAGE_CHARACTERS,
    PROTAGONISTS,
    OBSTACLE_TYPES,
    getStageChar,
    getTeamStageChar,
    getProtagonist,
    drawCharacter,
    drawObstacle,
    renderPortraitCanvas
  };
})();
