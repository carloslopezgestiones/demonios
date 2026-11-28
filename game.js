'use strict';

(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const W = canvas.width;   // 320
  const H = canvas.height;  // 180

  // --- Paleta y sprites pixel art (matrices de texto, igual que doom.gimeno.dev) ---
  const PALETTE = {
    '.': null,
    // Protagonista (marine)
    'g': '#3b6e28', // armadura verde
    'G': '#6ca843', // luz armadura
    'd': '#1f3b16', // sombra armadura
    'v': '#4fd8ff', // visor
    's': '#d4a373', // piel/guante
    'k': '#141114', // contorno/botas
    'm': '#8b959e', // metal arma
    'M': '#d5dfe6', // brillo arma
    // Bicho 1 (imp rojo)
    'r': '#a82626',
    'R': '#e04838',
    'o': '#5c1214',
    'y': '#ffd24a', // ojos
    'b': '#e8d8b5', // cuernos
    // Bicho 2 (bicho morado rápido)
    'p': '#7c2d9c',
    'P': '#b95ce0',
    'u': '#3e1454',
    'c': '#69ff6b', // ojos verdes
  };

  const HERO_FRAMES = [
    [
      '....kkkk....',
      '...kGGGGk...',
      '..kGvvvvGk..',
      '..kggggggk..',
      '...kddddk...',
      '..kgGGGGgk..',
      '.kggGGGGmmM.',
      '.ksgggggmmk.',
      '..kddddddk..',
      '...kggkggk..',
      '...kddkddk..',
      '...kk..kk...',
    ],
    [
      '....kkkk....',
      '...kGGGGk...',
      '..kGvvvvGk..',
      '..kggggggk..',
      '...kddddk...',
      '..kgGGGGgk..',
      '.kggGGGGmmM.',
      '.ksgggggmmk.',
      '..kddddddk..',
      '..kggk..kggk',
      '..kddk..kddk',
      '..kk......kk',
    ],
  ];

  const IMP_FRAMES = [
    [
      '.b........b.',
      '.kb.kkkk.bk.',
      '..kRRRRRRk..',
      '.kRryRRyrRk.',
      '.krrrrrrrrk.',
      '..korrrrok..',
      '.krRRRRRRrk.',
      'krrrooooorrk',
      '..koorrook..',
      '..krr..rrk..',
      '..koo..ook..',
    ],
    [
      '.b........b.',
      '.kb.kkkk.bk.',
      '..kRRRRRRk..',
      '.kRryRRyrRk.',
      '.krrrrrrrrk.',
      '..korrrrok..',
      '.krRRRRRRrk.',
      '.krrrooorrk.',
      '..koorrook..',
      '.krr....rrk.',
      '.koo....ook.',
    ],
  ];

  const BUG_FRAMES = [
    [
      '..k......k..',
      '...k.kk.k...',
      '..kPPPPPPk..',
      '.kPpcPPcpPk.',
      '.kppppppppk.',
      '..kuuuuuuk..',
      '.kpp.uu.ppk.',
      'kk........kk',
    ],
    [
      '...k....k...',
      '..k..kk..k..',
      '..kPPPPPPk..',
      '.kPpcPPcpPk.',
      '.kppppppppk.',
      '..kuuuuuuk..',
      'kpp..uu..ppk',
      '.kk......kk.',
    ],
  ];

  function bakeSprite(grid, flipX = false, flashWhite = false) {
    const h = grid.length;
    const w = grid[0].length;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const ch = grid[y][x];
        const col = PALETTE[ch];
        if (!col) continue;
        g.fillStyle = flashWhite ? '#ffffff' : col;
        g.fillRect(flipX ? w - 1 - x : x, y, 1, 1);
      }
    }
    return c;
  }

  function buildSet(frames) {
    return frames.map((grid) => ({
      right: bakeSprite(grid, false, false),
      left: bakeSprite(grid, true, false),
      rightHit: bakeSprite(grid, false, true),
      leftHit: bakeSprite(grid, true, true),
    }));
  }

  const SPRITES = {
    hero: buildSet(HERO_FRAMES),
    imp: buildSet(IMP_FRAMES),
    bug: buildSet(BUG_FRAMES),
  };

  // --- Audio retro mínimo (Web Audio API) ---
  let audioCtx = null;
  let muted = false;

  function ensureAudio() {
    if (!audioCtx && !muted) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  function beep(freq, endFreq, duration, type = 'square', vol = 0.06) {
    if (muted || !audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  // --- Entrada WASD / Flechas ---
  const keys = new Set();
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
      e.preventDefault();
    }
    ensureAudio();
    keys.add(k);
    if (k === 'm') muted = !muted;
    if (k === 'r' && state.gameOver) resetGame();
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  canvas.addEventListener('click', () => {
    ensureAudio();
    if (state.gameOver) resetGame();
  });

  // --- Estado del juego ---
  let state;

  function resetGame() {
    state = {
      time: 0,
      kills: 0,
      gameOver: false,
      spawnTimer: 0.4,
      player: {
        x: W / 2,
        y: H / 2,
        speed: 62,
        hp: 5,
        maxHp: 5,
        invuln: 0,
        facing: 1,
        walkAnim: 0,
        fireCooldown: 0,
        fireRate: 0.42,
        range: 150,
        muzzle: 0,
      },
      enemies: [],
      bullets: [],
      particles: [],
    };
  }

  function spawnEnemy() {
    const edge = Math.floor(Math.random() * 4);
    let x, y;
    if (edge === 0) { x = Math.random() * W; y = -10; }
    else if (edge === 1) { x = W + 10; y = Math.random() * H; }
    else if (edge === 2) { x = Math.random() * W; y = H + 10; }
    else { x = -10; y = Math.random() * H; }

    const isBug = Math.random() < 0.35;
    state.enemies.push({
      kind: isBug ? 'bug' : 'imp',
      x,
      y,
      speed: isBug ? 34 + Math.random() * 10 : 22 + Math.random() * 8,
      hp: isBug ? 2 : 3,
      r: isBug ? 4 : 5,
      hitFlash: 0,
      anim: Math.random() * 10,
      facing: 1,
    });
  }

  function addParticles(x, y, color, count = 6) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 18 + Math.random() * 42;
      state.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0.25 + Math.random() * 0.2,
        color,
      });
    }
  }

  function update(dt) {
    if (state.gameOver) return;
    state.time += dt;

    const p = state.player;
    let dx = 0;
    let dy = 0;
    if (keys.has('w') || keys.has('arrowup')) dy -= 1;
    if (keys.has('s') || keys.has('arrowdown')) dy += 1;
    if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
    if (keys.has('d') || keys.has('arrowright')) dx += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
      p.x = Math.max(8, Math.min(W - 8, p.x + dx * p.speed * dt));
      p.y = Math.max(18, Math.min(H - 8, p.y + dy * p.speed * dt));
      if (dx !== 0) p.facing = dx > 0 ? 1 : -1;
      p.walkAnim += dt * 8;
    } else {
      p.walkAnim = 0;
    }

    if (p.invuln > 0) p.invuln -= dt;
    if (p.muzzle > 0) p.muzzle -= dt;

    // Auto-disparo al bicho más cercano dentro del rango
    p.fireCooldown -= dt;
    if (p.fireCooldown <= 0 && state.enemies.length > 0) {
      let nearest = null;
      let bestDist = p.range;
      for (const e of state.enemies) {
        const d = Math.hypot(e.x - p.x, e.y - p.y);
        if (d < bestDist) {
          bestDist = d;
          nearest = e;
        }
      }
      if (nearest) {
        const angle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
        p.facing = Math.cos(angle) >= 0 ? 1 : -1;
        state.bullets.push({
          x: p.x + p.facing * 5,
          y: p.y,
          vx: Math.cos(angle) * 165,
          vy: Math.sin(angle) * 165,
          life: 1.1,
        });
        p.fireCooldown = p.fireRate;
        p.muzzle = 0.06;
        beep(520, 180, 0.06, 'square', 0.05);
      }
    }

    // Aparición de bichos (un poco más rápido con el tiempo)
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnEnemy();
      const interval = Math.max(0.35, 1.15 - state.time * 0.012);
      state.spawnTimer = interval;
    }

    // Actualizar balas
    for (let i = state.bullets.length - 1; i >= 0; i--) {
      const b = state.bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      let hit = false;

      for (let j = state.enemies.length - 1; j >= 0; j--) {
        const e = state.enemies[j];
        if (Math.hypot(e.x - b.x, e.y - b.y) < e.r + 2.5) {
          e.hp -= 1;
          e.hitFlash = 0.08;
          hit = true;
          addParticles(b.x, b.y, '#ffd24a', 3);
          if (e.hp <= 0) {
            addParticles(e.x, e.y, e.kind === 'bug' ? '#b95ce0' : '#e04838', 8);
            state.enemies.splice(j, 1);
            state.kills += 1;
            beep(210, 75, 0.09, 'sawtooth', 0.05);
          } else {
            beep(320, 240, 0.03, 'triangle', 0.03);
          }
          break;
        }
      }

      if (hit || b.life <= 0 || b.x < -8 || b.x > W + 8 || b.y < -8 || b.y > H + 8) {
        state.bullets.splice(i, 1);
      }
    }

    // Actualizar bichos
    for (const e of state.enemies) {
      const ang = Math.atan2(p.y - e.y, p.x - e.x);
      e.x += Math.cos(ang) * e.speed * dt;
      e.y += Math.sin(ang) * e.speed * dt;
      e.facing = Math.cos(ang) >= 0 ? 1 : -1;
      e.anim += dt * 6;
      if (e.hitFlash > 0) e.hitFlash -= dt;

      if (p.invuln <= 0 && Math.hypot(e.x - p.x, e.y - p.y) < e.r + 4.5) {
        p.hp -= 1;
        p.invuln = 0.85;
        addParticles(p.x, p.y, '#ff4040', 8);
        beep(140, 55, 0.16, 'sawtooth', 0.08);
        if (p.hp <= 0) {
          state.gameOver = true;
        }
      }
    }

    // Partículas
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.92;
      pt.vy *= 0.92;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
  }

  function drawFloor() {
    ctx.fillStyle = '#191113';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#22171a';
    const tile = 16;
    for (let y = 0; y < H; y += tile) {
      for (let x = 0; x < W; x += tile) {
        if (((x + y) / tile) % 2 === 0) {
          ctx.fillRect(x, y, tile, tile);
        }
      }
    }
    // Detalles sutiles de baldosas
    ctx.fillStyle = '#2b1c20';
    for (let y = 8; y < H; y += 32) {
      for (let x = 8; x < W; x += 32) {
        ctx.fillRect(x, y, 2, 1);
      }
    }
  }

  function drawSprite(set, frameIdx, x, y, facing, flash = false) {
    const f = set[frameIdx % set.length];
    const img = facing >= 0
      ? (flash ? f.rightHit : f.right)
      : (flash ? f.leftHit : f.left);
    // Sombra en el suelo
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(Math.round(x - img.width / 2 + 1), Math.round(y + img.height / 2 - 2), img.width - 2, 3);
    ctx.drawImage(img, Math.round(x - img.width / 2), Math.round(y - img.height / 2));
  }

  function drawHud() {
    ctx.fillStyle = 'rgba(10, 6, 7, 0.72)';
    ctx.fillRect(0, 0, W, 14);

    // Corazones / bloques de vida
    for (let i = 0; i < state.player.maxHp; i++) {
      ctx.fillStyle = i < state.player.hp ? '#e03c31' : '#3a2325';
      ctx.fillRect(5 + i * 9, 4, 7, 6);
    }

    ctx.fillStyle = '#e9dcc4';
    ctx.font = '8px monospace';
    ctx.textBaseline = 'top';
    ctx.textAlign = 'center';
    const mins = Math.floor(state.time / 60);
    const secs = String(Math.floor(state.time % 60)).padStart(2, '0');
    ctx.fillText(`${mins}:${secs}`, W / 2, 3);

    ctx.textAlign = 'right';
    ctx.fillText(`KILLS: ${state.kills}${muted ? ' [MUTE]' : ''}`, W - 5, 3);
    ctx.textAlign = 'left';
  }

  function render() {
    drawFloor();

    // Partículas
    for (const pt of state.particles) {
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 2, 2);
    }

    // Bichos
    for (const e of state.enemies) {
      drawSprite(SPRITES[e.kind], Math.floor(e.anim), e.x, e.y, e.facing, e.hitFlash > 0);
    }

    // Protagonista
    const p = state.player;
    const blink = p.invuln > 0 && Math.floor(p.invuln * 16) % 2 === 0;
    if (!blink) {
      drawSprite(SPRITES.hero, Math.floor(p.walkAnim), p.x, p.y, p.facing, false);
    }

    // Destello del disparo
    if (p.muzzle > 0) {
      ctx.fillStyle = '#fff099';
      ctx.fillRect(Math.round(p.x + p.facing * 6), Math.round(p.y - 1), 3, 3);
    }

    // Balas
    for (const b of state.bullets) {
      ctx.fillStyle = '#ff9c2a';
      ctx.fillRect(Math.round(b.x - 1), Math.round(b.y - 1), 3, 3);
      ctx.fillStyle = '#fff7b2';
      ctx.fillRect(Math.round(b.x), Math.round(b.y), 1, 1);
    }

    drawHud();

    if (state.gameOver) {
      ctx.fillStyle = 'rgba(10, 4, 5, 0.72)';
      ctx.fillRect(0, 0, W, H);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e04838';
      ctx.font = 'bold 16px monospace';
      ctx.fillText('HAS MUERTO', W / 2, H / 2 - 18);
      ctx.fillStyle = '#e9dcc4';
      ctx.font = '9px monospace';
      ctx.fillText(`Bichos eliminados: ${state.kills}`, W / 2, H / 2 + 2);
      ctx.fillStyle = '#a8998a';
      ctx.fillText('Pulsa R o haz clic para reiniciar', W / 2, H / 2 + 18);
      ctx.textAlign = 'left';
    }
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  resetGame();
  requestAnimationFrame(loop);
})();
