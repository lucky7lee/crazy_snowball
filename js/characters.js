/**
 * Crazy Snowball — Cute Chibi Protagonists (Male & Female),
 * 30 Distinct Adorable Stage AI Characters, and Winter Obstacles.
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
    { stage: 16, name: '눈꽃 요정',       kind: 'human',   hair: '#a2d2ff', hairStyle: 'bob',      skin: '#ffe5d9', coat: '#bde0fe', scarf: '#ffffff', hat: 'tiara',    cheek: '#ff8fab', accent: '#4ea8de' },
    { stage: 17, name: '꼬마 산타',       kind: 'human',   hair: '#6c4f3d', hairStyle: 'short',    skin: '#ffe5d9', coat: '#e63946', scarf: '#ffffff', hat: 'santa',    cheek: '#ff758f', accent: '#ffd166' },
    { stage: 18, name: '루돌프 소녀',     kind: 'human',   hair: '#8d5524', hairStyle: 'pigtails', skin: '#ffe5d9', coat: '#c8553d', scarf: '#52b788', hat: 'antler',   cheek: '#ff758f', accent: '#ff4d6d' },
    { stage: 19, name: '스키 소년',       kind: 'human',   hair: '#2b2d42', hairStyle: 'spiky',    skin: '#ffe5d9', coat: '#0096c7', scarf: '#ffd166', hat: 'goggles',  cheek: '#ff8fa3', accent: '#ff9f1c' },
    { stage: 20, name: '피겨 요정',       kind: 'human',   hair: '#f4c95d', hairStyle: 'long',     skin: '#ffece4', coat: '#ff758f', scarf: '#ffffff', hat: 'ribbon',   cheek: '#ff8fab', accent: '#ffd43b' },
    { stage: 21, name: '설원 눈표범',     kind: 'cat',     body: '#e6ecf2', head: '#f0f5fa', belly: '#ffffff', cheek: '#ff8fab', accent: '#6c7a89', hat: 'goggles',  coat: '#457b9d', scarf: '#a8dadc' },
    { stage: 22, name: '허스키 대장',     kind: 'puppy',   body: '#8d99ae', head: '#edf2f4', belly: '#ffffff', cheek: '#ff8fa3', accent: '#4a5568', hat: 'aviator',  coat: '#3d5a80', scarf: '#ee6c4d' },
    { stage: 23, name: '포근 알파카',     kind: 'alpaca',  body: '#fff3e6', head: '#fff9f2', belly: '#ffffff', cheek: '#ff8fab', accent: '#f4a261', hat: 'beret',    coat: '#e07a5f', scarf: '#81b29a' },
    { stage: 24, name: '눈나라 코알라',   kind: 'koala',   body: '#adb5bd', head: '#ced4da', belly: '#f8f9fa', cheek: '#ff8fab', accent: '#495057', hat: 'earmuff',  coat: '#7209b7', scarf: '#4cc9f0' },
    { stage: 25, name: '눈꽃 마법사',     kind: 'human',   hair: '#9d4edd', hairStyle: 'long',     skin: '#ffece4', coat: '#5a189a', scarf: '#c77dff', hat: 'wizard',   cheek: '#ff8fab', accent: '#ffd166' },
    { stage: 26, name: '얼음 기사',       kind: 'human',   hair: '#4cc9f0', hairStyle: 'spiky',    skin: '#ffe5d9', coat: '#1d4ed8', scarf: '#93c5fd', hat: 'knight',   cheek: '#ff8fa3', accent: '#38bdf8' },
    { stage: 27, name: '오로라 공주',     kind: 'human',   hair: '#ff99c8', hairStyle: 'long',     skin: '#fff0eb', coat: '#72efdd', scarf: '#e0aaff', hat: 'tiara',    cheek: '#ff758f', accent: '#ffd43b' },
    { stage: 28, name: '북극곰 선장',     kind: 'bear',    body: '#f8fbff', head: '#ffffff', belly: '#e3f2fd', cheek: '#ff8fab', accent: '#90caf9', hat: 'captain',  coat: '#1e3a8a', scarf: '#fbbf24' },
    { stage: 29, name: '서리 드래곤',     kind: 'dragon',  body: '#56cfe1', head: '#72efdd', belly: '#e0fbfc', cheek: '#ff8fab', accent: '#5e60ce', hat: 'horns',    coat: '#4ea8de', scarf: '#ffd166' },
    { stage: 30, name: '눈의 여왕',       kind: 'human',   hair: '#e0f7ff', hairStyle: 'queen',    skin: '#fff1ed', coat: '#3a86ff', scarf: '#bde0fe', hat: 'crown',    cheek: '#ff85a1', accent: '#ffd43b' }
  ];

  // Protagonist presets (Super cute & pretty Boy / Girl)
  const PROTAGONISTS = {
    male: {
      name: '스노우 보이',
      kind: 'human',
      hair: '#3a2d28',
      hairStyle: 'boy_cute',
      skin: '#ffe3d5',
      coat: '#2b8eff',
      coatTrim: '#ffffff',
      scarf: '#ff5c7a',
      hat: 'boy_beanie',
      hatColor: '#1d6ce0',
      pomColor: '#ffffff',
      cheek: '#ff8fa3',
      eyeColor: '#1d3557',
      accent: '#74c0fc'
    },
    female: {
      name: '스노우 걸',
      kind: 'human',
      hair: '#6b3e2e',
      hairStyle: 'girl_cute',
      skin: '#ffebe2',
      coat: '#ff6b98',
      coatTrim: '#ffffff',
      scarf: '#ffe066',
      hat: 'girl_earmuff',
      hatColor: '#ff9ebb',
      pomColor: '#fff0f5',
      cheek: '#ff758f',
      eyeColor: '#3c2338',
      accent: '#ffc2d4'
    }
  };

  function getStageChar(stageNum) {
    const idx = Math.max(0, Math.min(STAGE_CHARACTERS.length - 1, (Number(stageNum) || 1) - 1));
    return STAGE_CHARACTERS[idx];
  }

  function getProtagonist(gender) {
    return gender === 'female' ? PROTAGONISTS.female : PROTAGONISTS.male;
  }

  /**
   * Draws a cute chibi character centered at (x, y) with radius ~22 at scale=1.
   * opts: {
   *   spec, scale, team ('mine'|'enemy'|null), isPlayer, walkPhase,
   *   packing (0..1), hasSnowball, throwAnim (0..1), deadAlpha (1..0), facingDir (1 down, -1 up)
   * }
   */
  function drawCharacter(ctx, x, y, opts = {}) {
    const spec = opts.spec || PROTAGONISTS.male;
    const scale = opts.scale || 1;
    const walkPhase = opts.walkPhase || 0;
    const packing = opts.packing || 0;
    const hasSnowball = Boolean(opts.hasSnowball);
    const throwAnim = opts.throwAnim || 0;
    const deadAlpha = opts.deadAlpha !== undefined ? opts.deadAlpha : 1;
    const isMoving = Boolean(opts.isMoving);
    const team = opts.team || null;
    const isPlayer = Boolean(opts.isPlayer);

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, deadAlpha));
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Dying spin / float-away effect
    if (deadAlpha < 1) {
      const t = 1 - deadAlpha;
      ctx.translate(0, -t * 18);
      ctx.rotate(t * 0.45);
      ctx.scale(1 - t * 0.18, 1 - t * 0.18);
    }

    // Team ground ring & soft shadow
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 21, 18, 7.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(26, 65, 112, 0.18)';
    ctx.fill();

    if (team) {
      ctx.beginPath();
      ctx.ellipse(0, 20.5, 21, 9, 0, 0, Math.PI * 2);
      ctx.lineWidth = isPlayer ? 3 : 2.2;
      ctx.strokeStyle = isPlayer
        ? '#ffd43b'
        : team === 'mine'
        ? 'rgba(45, 156, 255, 0.85)'
        : 'rgba(255, 89, 100, 0.85)';
      ctx.stroke();

      if (isPlayer) {
        // Soft golden player aura
        ctx.beginPath();
        ctx.ellipse(0, 20.5, 25, 11, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 212, 59, 0.22)';
        ctx.fill();
      }
    }
    ctx.restore();

    // Cute bobbing & crouch while packing
    const bobY = isMoving ? Math.abs(Math.sin(walkPhase)) * -3.5 : Math.sin(Date.now() * 0.004 + x) * 1.1;
    const crouchY = packing > 0 ? 4 : 0;
    const tilt = isMoving ? Math.sin(walkPhase) * 0.07 : 0;
    ctx.translate(0, bobY + crouchY);
    ctx.rotate(tilt);

    // Little Boots / Feet
    const footSwing = isMoving ? Math.sin(walkPhase) * 3.5 : 0;
    ctx.fillStyle = '#3b4a66';
    ctx.beginPath();
    ctx.ellipse(-6.5, 17 + footSwing * 0.5, 5.2, 3.6, 0, 0, Math.PI * 2);
    ctx.ellipse(6.5, 17 - footSwing * 0.5, 5.2, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Chibi Winter Coat / Body
    const coatColor = spec.coat || spec.body || '#4ea8de';
    ctx.fillStyle = coatColor;
    ctx.strokeStyle = '#1f3554';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-13, 0, 26, 17, [8, 8, 9, 9]);
    ctx.fill();
    ctx.stroke();

    // Fluffy white coat trim / belly patch
    ctx.fillStyle = spec.coatTrim || spec.belly || '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-12, 12.5, 24, 4.5, 3);
    ctx.fill();

    // Center coat buttons / zipper sparkle
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 5.5, 1.8, 0, Math.PI * 2);
    ctx.arc(0, 10, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Cozy Scarf
    if (spec.scarf) {
      ctx.fillStyle = spec.scarf;
      ctx.strokeStyle = '#1f3554';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-11.5, -2.5, 23, 5.5, 3);
      ctx.fill();
      ctx.stroke();
      // Scarf tail
      ctx.beginPath();
      ctx.roundRect(4.5, 1.5, 5.2, 8.5, 2.5);
      ctx.fill();
      ctx.stroke();
    }

    // Arms (animated for packing / holding / throwing)
    const armAngleL = packing > 0 ? 0.55 : isMoving ? Math.sin(walkPhase) * 0.25 : 0.15;
    const armAngleR = throwAnim > 0 ? -1.4 : packing > 0 ? -0.55 : hasSnowball ? -0.65 : -0.15;

    // Left Arm + Mitten
    ctx.save();
    ctx.translate(-12.5, 4);
    ctx.rotate(armAngleL);
    ctx.fillStyle = coatColor;
    ctx.strokeStyle = '#1f3554';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-3.5, 0, 6.5, 10, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-0.2, 9.5, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Right Arm + Mitten
    ctx.save();
    ctx.translate(12.5, 4);
    ctx.rotate(armAngleR);
    ctx.fillStyle = coatColor;
    ctx.strokeStyle = '#1f3554';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-3, 0, 6.5, 10, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0.2, 9.5, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Snowball held in hand!
    if (hasSnowball) {
      drawMiniSnowball(ctx, 2, 11.5, 6.2);
    }
    ctx.restore();

    // If packing snowball in front of character
    if (packing > 0 && !hasSnowball) {
      drawMiniSnowball(ctx, 0, 12, 2.5 + packing * 4.2);
    }

    // ---- HEAD & EARS / HAIR / ACCESSORIES ----
    ctx.save();
    ctx.translate(0, -13);

    if (spec.kind === 'human') {
      drawHumanHead(ctx, spec, deadAlpha < 1);
    } else {
      drawAnimalHead(ctx, spec, deadAlpha < 1);
    }

    drawHat(ctx, spec);
    ctx.restore();

    // Small "ME" crown tag above player protagonist
    if (isPlayer && opts.showMeTag !== false && deadAlpha >= 1) {
      ctx.save();
      ctx.translate(0, -37);
      ctx.fillStyle = '#ffd43b';
      ctx.strokeStyle = '#996500';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-7, 4);
      ctx.lineTo(-5, -3);
      ctx.lineTo(-1.5, 1);
      ctx.lineTo(0, -5);
      ctx.lineTo(1.5, 1);
      ctx.lineTo(5, -3);
      ctx.lineTo(7, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawMiniSnowball(ctx, x, y, r) {
    ctx.save();
    const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.15, x, y, r);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.72, '#e6f5ff');
    grad.addColorStop(1, '#a9d6ff');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#5da4e8';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawCuteFace(ctx, cheekColor, eyeColor, isDizzy, beakColor = null, noseColor = null) {
    // Rosy cheeks
    ctx.save();
    ctx.fillStyle = cheekColor || '#ff8fab';
    ctx.globalAlpha *= 0.65;
    ctx.beginPath();
    ctx.ellipse(-8.2, 3.6, 3.4, 2.1, 0, 0, Math.PI * 2);
    ctx.ellipse(8.2, 3.6, 3.4, 2.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (isDizzy) {
      // Cute X_X dizzy eyes when hit!
      ctx.strokeStyle = '#1f3554';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      [-5.5, 5.5].forEach((ex) => {
        ctx.beginPath();
        ctx.moveTo(ex - 2.4, -2.2);
        ctx.lineTo(ex + 2.4, 2.2);
        ctx.moveTo(ex + 2.4, -2.2);
        ctx.lineTo(ex - 2.4, 2.2);
        ctx.stroke();
      });
      // O mouth
      ctx.beginPath();
      ctx.arc(0, 5.4, 2.3, 0, Math.PI * 2);
      ctx.stroke();
      return;
    }

    // Sparkling anime chibi eyes
    [-5.6, 5.6].forEach((ex) => {
      ctx.fillStyle = eyeColor || '#1e2c44';
      ctx.beginPath();
      ctx.ellipse(ex, 0.2, 2.6, 3.1, 0, 0, Math.PI * 2);
      ctx.fill();
      // Big sparkle highlight
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 0.9, -1.0, 1.15, 0, Math.PI * 2);
      ctx.arc(ex + 0.9, 1.2, 0.55, 0, Math.PI * 2);
      ctx.fill();
    });

    if (beakColor) {
      ctx.fillStyle = beakColor;
      ctx.strokeStyle = '#a85a00';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-3, 2.2);
      ctx.lineTo(3, 2.2);
      ctx.lineTo(0, 6.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (noseColor) {
      ctx.fillStyle = noseColor;
      ctx.beginPath();
      ctx.ellipse(0, 2.5, 2.3, 1.7, 0, 0, Math.PI * 2);
      ctx.fill();
      // Cute cat/animal 'w' smile
      ctx.strokeStyle = '#2d3a4b';
      ctx.lineWidth = 1.3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-1.8, 4.6, 1.8, 0.15, Math.PI - 0.15);
      ctx.arc(1.8, 4.6, 1.8, 0.15, Math.PI - 0.15);
      ctx.stroke();
    } else {
      // Cute happy smile
      ctx.strokeStyle = '#d95d79';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 3.6, 2.6, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
  }

  function drawHumanHead(ctx, spec, isDizzy) {
    const hair = spec.hair || '#4a352a';
    const style = spec.hairStyle || 'short';

    // Back hair (pigtails / long / queen / girl_cute)
    ctx.fillStyle = hair;
    ctx.strokeStyle = '#1f3554';
    ctx.lineWidth = 1.7;

    if (style === 'girl_cute' || style === 'pigtails') {
      // Cute twin pigtails with ribbons!
      ctx.beginPath();
      ctx.ellipse(-15, 2, 5.5, 8.5, 0.25, 0, Math.PI * 2);
      ctx.ellipse(15, 2, 5.5, 8.5, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Little hair ribbons
      ctx.fillStyle = spec.accent || '#ff758f';
      ctx.beginPath();
      ctx.arc(-13.5, -4, 3, 0, Math.PI * 2);
      ctx.arc(13.5, -4, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = hair;
    } else if (style === 'long' || style === 'queen') {
      ctx.beginPath();
      ctx.roundRect(-15.5, -9, 31, 23, 12);
      ctx.fill();
      ctx.stroke();
    } else if (style === 'bob') {
      ctx.beginPath();
      ctx.roundRect(-15, -10, 30, 19, 12);
      ctx.fill();
      ctx.stroke();
    }

    // Cute round face
    ctx.fillStyle = spec.skin || '#ffe5d9';
    ctx.strokeStyle = '#1f3554';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 13.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Front bangs / hair cap
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.arc(0, -2.5, 13.8, Math.PI * 1.03, Math.PI * 1.97);
    if (style === 'spiky' || style === 'boy_cute') {
      ctx.lineTo(11, -3);
      ctx.lineTo(7, -7);
      ctx.lineTo(3, -3.2);
      ctx.lineTo(0, -7.2);
      ctx.lineTo(-4, -3.2);
      ctx.lineTo(-9, -6.5);
      ctx.lineTo(-13, -2.5);
    } else {
      ctx.quadraticCurveTo(7, -4.5, 3, -6.5);
      ctx.quadraticCurveTo(0, -3.5, -4, -6.2);
      ctx.quadraticCurveTo(-9, -4.5, -13.4, -2.2);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cute eyelashes for female/girl styles
    if (style === 'girl_cute' || style === 'pigtails' || style === 'long' || style === 'queen' || style === 'bob') {
      ctx.strokeStyle = '#2b1d2e';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-8.5, -1.8); ctx.lineTo(-7.2, -1);
      ctx.moveTo(8.5, -1.8);  ctx.lineTo(7.2, -1);
      ctx.stroke();
    }

    drawCuteFace(ctx, spec.cheek, spec.eyeColor || '#1e2c44', isDizzy);
  }

  function drawAnimalHead(ctx, spec, isDizzy) {
    const kind = spec.kind;
    const headCol = spec.head || '#ffffff';
    const accent = spec.accent || '#ffb703';

    ctx.strokeStyle = '#1f3554';
    ctx.lineWidth = 1.8;

    // Ears / Horns behind head
    if (kind === 'bunny') {
      [-6.5, 6.5].forEach((ex, i) => {
        ctx.save();
        ctx.translate(ex, -13);
        ctx.rotate(i === 0 ? -0.18 : 0.18);
        ctx.fillStyle = headCol;
        ctx.beginPath();
        ctx.ellipse(0, -4, 4.3, 10.5, 0, 0, Math.PI * 2);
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
        ctx.fillStyle = kind === 'fox' ? headCol : headCol;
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

    // Main Chibi Animal Head
    ctx.fillStyle = headCol;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Special face markings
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
    drawCuteFace(ctx, spec.cheek, '#1e2c44', isDizzy, isBeak ? '#ff9f1c' : null, isBeak ? null : noseCol);
  }

  function drawHat(ctx, spec) {
    const hat = spec.hat;
    if (!hat) return;
    ctx.save();
    ctx.strokeStyle = '#1f3554';
    ctx.lineWidth = 1.5;

    if (hat === 'boy_beanie' || hat === 'beanie') {
      const col = spec.hatColor || spec.coat || '#2b8eff';
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, -7, 13.5, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Ribbed cuff
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(-14.2, -10.5, 28.4, 4.8, 2.4);
      ctx.fill();
      ctx.stroke();
      // Fluffy pom-pom
      ctx.fillStyle = spec.pomColor || '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -21, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (hat === 'girl_earmuff' || hat === 'earmuff') {
      const col = spec.hatColor || '#ff9ebb';
      // Headband
      ctx.strokeStyle = col;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, -1, 14.5, Math.PI * 1.06, Math.PI * 1.94);
      ctx.stroke();
      // Fluffy earmuffs
      ctx.fillStyle = spec.pomColor || '#fff0f5';
      ctx.strokeStyle = '#d6688c';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(-14.5, 0, 5.2, 0, Math.PI * 2);
      ctx.arc(14.5, 0, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cute mini bow on headband
      ctx.fillStyle = '#ff5c8a';
      ctx.beginPath();
      ctx.ellipse(-3, -15, 3.6, 2.2, -0.25, 0, Math.PI * 2);
      ctx.ellipse(3, -15, 3.6, 2.2, 0.25, 0, Math.PI * 2);
      ctx.fill();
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
      ctx.arc(0, -14.8, 2.1, 0, Math.PI * 2);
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
   */
  const OBSTACLE_TYPES = ['snow_wall', 'snowman', 'igloo', 'pine_tree', 'ice_rock', 'log_fence'];

  function drawObstacle(ctx, obs) {
    const { x, y, w, h, type } = obs;
    ctx.save();
    ctx.translate(x, y);

    // Ground shadow
    ctx.fillStyle = 'rgba(26, 75, 130, 0.17)';
    ctx.beginPath();
    ctx.ellipse(0, h * 0.44, w * 0.54, h * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();

    if (type === 'snow_wall') {
      // Cute stacked snow fort wall!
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

      // Puffy snow mounds on top
      ctx.fillStyle = '#ffffff';
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.arc(i * (w * 0.26), -h / 2 + 8, h * 0.34, Math.PI, 0);
        ctx.fill();
      }
      // Subtle snow brick seams
      ctx.strokeStyle = 'rgba(109, 174, 230, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-w * 0.38, 2); ctx.lineTo(w * 0.38, 2);
      ctx.moveTo(-w * 0.15, -h * 0.15); ctx.lineTo(-w * 0.15, 2);
      ctx.moveTo(w * 0.18, 2); ctx.lineTo(w * 0.18, h * 0.38);
      ctx.stroke();
    } else if (type === 'snowman') {
      // Adorable Snowman with carrot nose, top hat & red scarf!
      ctx.strokeStyle = '#5c9cd4';
      ctx.lineWidth = 2.2;
      // Bottom snowball
      ctx.fillStyle = '#f5fbff';
      ctx.beginPath();
      ctx.arc(0, 8, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Twig arms
      ctx.strokeStyle = '#7f4f24';
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-18, 3); ctx.lineTo(-30, -7);
      ctx.moveTo(18, 3);  ctx.lineTo(30, -7);
      ctx.stroke();
      // Scarf
      ctx.fillStyle = '#ff5964';
      ctx.strokeStyle = '#b02834';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-14, -7, 28, 6.5, 3);
      ctx.fill();
      ctx.stroke();
      // Head snowball
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#5c9cd4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -17, 14.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Eyes & Carrot Nose
      ctx.fillStyle = '#1f3554';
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
      // Cute mini bucket hat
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
      // Cute dome Mini Igloo!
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
      // Entrance arch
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
      // Snowy Christmas Pine Tree!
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
        // Snow cap on branches
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(0, L.y - L.h + 1);
        ctx.lineTo(L.w * 0.52, L.y - L.h * 0.45);
        ctx.quadraticCurveTo(0, L.y - L.h * 0.25, -L.w * 0.52, L.y - L.h * 0.45);
        ctx.closePath();
        ctx.fill();
      });
      // Golden star on top
      ctx.fillStyle = '#ffd43b';
      ctx.beginPath();
      ctx.arc(0, -31, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'ice_rock') {
      // Glowing Crystal Ice Cluster!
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
      // Facet highlight
      ctx.fillStyle = 'rgba(255,255,255,0.58)';
      ctx.beginPath();
      ctx.moveTo(-w * 0.08, -h * 0.46);
      ctx.lineTo(-w * 0.26, -h * 0.14);
      ctx.lineTo(0, h * 0.12);
      ctx.lineTo(w * 0.12, -h * 0.22);
      ctx.closePath();
      ctx.fill();
    } else {
      // Winter Log Fence with snow pillows on top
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
        // Snow cap
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(px, -h * 0.42, 8.5, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    ctx.restore();
  }

  /**
   * Helper to render a single portrait preview onto a small UI canvas.
   */
  function renderPortraitCanvas(canvas, spec, scale = 1.15) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawCharacter(ctx, canvas.width / 2, canvas.height * 0.62, {
      spec,
      scale,
      showMeTag: false,
      hasSnowball: true
    });
  }

  return {
    STAGE_CHARACTERS,
    PROTAGONISTS,
    OBSTACLE_TYPES,
    getStageChar,
    getProtagonist,
    drawCharacter,
    drawObstacle,
    renderPortraitCanvas
  };
})();
