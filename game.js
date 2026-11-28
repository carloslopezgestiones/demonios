'use strict';

(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const W = canvas.width;   // 640
  const H = canvas.height;  // 360
  const HUD_H = 26;

  // --- Paleta y sprites pixel art de alta definición retro ---
  const PALETTE = {
    '.': null,
    // Contornos y neutros
    'k': '#120d10', // contorno oscuro / botas
    'K': '#2a2226', // gris oscuro / detalles botas y cinturón
    // Protagonista (marine)
    'd': '#1c3814', // sombra armadura
    'g': '#366b26', // armadura verde media
    'G': '#63a33e', // luz armadura
    'L': '#93cf63', // brillo especular casco/hombreras
    'n': '#154c6b', // borde visor
    'v': '#2ea8d9', // visor medio
    'V': '#8ef0ff', // reflejo visor
    's': '#d9a477', // piel / guante claro
    'S': '#a36d45', // sombra piel
    'w': '#47515c', // metal arma oscuro
    'm': '#7c8894', // metal arma medio
    'M': '#c9d6e0', // brillo metal arma
    'e': '#ff8a2b', // indicador energía arma
    't': '#5c4938', // cinturón / cartucheras
    // Bicho 1 (imp rojo)
    'o': '#4f1014', // sombra roja profunda
    'r': '#9e2022', // rojo medio
    'R': '#db4132', // rojo claro
    'h': '#ff7a59', // brillo muscular
    'y': '#ffd24a', // ojos amarillos
    'Y': '#fff7b2', // brillo ojo
    'b': '#e8d8b5', // cuernos / colmillos / garras
    'B': '#a89372', // sombra cuerno
    'x': '#2b080b', // boca interior
    // Bicho 2 (bicho morado rápido)
    'u': '#331047', // sombra morada
    'p': '#6f2591', // morado medio
    'P': '#ad4ed6', // morado claro
    'q': '#dd8cff', // brillo caparazón
    'a': '#56206e', // articulaciones patas
    'c': '#52f25e', // ojos verdes veneno
    'C': '#c8ffbd', // brillo ojo verde
  };

  // Marine 22x24 (idle, paso izq, paso der)
  const HERO_FRAMES = [
    [
      '......kkkkkkkk........',
      '.....kGGLLLLGGk.......',
      '....kGLLGGGGLLGk......',
      '....kGGggggggGGk......',
      '...kGgnnVVVVVnnk......',
      '...kGgnVvvvvVVnk......',
      '...kgggnvvvvvnnk......',
      '....kggddddddggk......',
      '.....kddddddddk.......',
      '...kkkddGGGGddkkk.....',
      '..kGGgddGGGGddgGGk....',
      '..kGggGGGGGGGGggGkkkkk',
      '.kggdgGGGGGGGGgkwMMMMk',
      '.kssdgGGggggGGkmmeMMMk',
      '.kSsdgggggggggskwwmmwk',
      '..kkddddtKKtddddkkkkk.',
      '...kddddttttddddk.....',
      '...kggggddddggggk.....',
      '...kGgggk..kGgggk.....',
      '...kggggk..kggggk.....',
      '...kddddk..kddddk.....',
      '...kKKKkk..kKKKkk.....',
      '...kKKKKk..kKKKKk.....',
      '...kkkkk....kkkkk.....',
    ],
    [
      '......................',
      '......kkkkkkkk........',
      '.....kGGLLLLGGk.......',
      '....kGLLGGGGLLGk......',
      '....kGGggggggGGk......',
      '...kGgnnVVVVVnnk......',
      '...kGgnVvvvvVVnk......',
      '...kgggnvvvvvnnk......',
      '....kggddddddggk......',
      '.....kddddddddk.......',
      '...kkkddGGGGddkkk.....',
      '..kGGgddGGGGddgGGk....',
      '..kGggGGGGGGGGggGkkkkk',
      '.kggdgGGGGGGGGgkwMMMMk',
      '.kssdgGGggggGGkmmeMMMk',
      '.kSsdgggggggggskwwmmwk',
      '..kkddddtKKtddddkkkkk.',
      '...kddddttttddddk.....',
      '..kGgggk....kGgggk....',
      '..kggggk....kggggk....',
      '.kddddk......kddddk...',
      '.kKKKkk......kKKKKk...',
      '.kKKKKk.......kkkkk...',
      '.kkkkk................',
    ],
    [
      '......................',
      '......kkkkkkkk........',
      '.....kGGLLLLGGk.......',
      '....kGLLGGGGLLGk......',
      '....kGGggggggGGk......',
      '...kGgnnVVVVVnnk......',
      '...kGgnVvvvvVVnk......',
      '...kgggnvvvvvnnk......',
      '....kggddddddggk......',
      '.....kddddddddk.......',
      '...kkkddGGGGddkkk.....',
      '..kGGgddGGGGddgGGk....',
      '..kGggGGGGGGGGggGkkkkk',
      '.kggdgGGGGGGGGgkwMMMMk',
      '.kssdgGGggggGGkmmeMMMk',
      '.kSsdgggggggggskwwmmwk',
      '..kkddddtKKtddddkkkkk.',
      '...kddddttttddddk.....',
      '....kGgggk..kGgggk....',
      '....kggggk...kggggk...',
      '...kddddk.....kddddk..',
      '...kKKKKk.....kKKKkk..',
      '...kkkkk......kKKKKk..',
      '..............kkkkk...',
    ],
  ];

  // Imp rojo 22x22 (2 frames de marcha)
  const IMP_FRAMES = [
    [
      '.kb................bk.',
      '.kBb..............bBk.',
      '..kBb..kkkkkkkk..bBk..',
      '..kBBkkRRRRRRRRkkBBk..',
      '...kkRRhhRRRRhhRRkk...',
      '...kRRrrrrrrrrrrRRk...',
      '..kRrryYrrrrrrYyrrRk..',
      '..kRrrryrrrrrryrrrRk..',
      '..krrrrrroororrrrrrk..',
      '...krrrxbbxxbbxrrrk...',
      '....koorxxxxxxrook....',
      '..kkkrrRRRRRRRRrrkkk..',
      '.kRRrrRhhRRRRhhRrrRRk.',
      'kRrrrRrrrrrrrrrrRrrrRk',
      'kbrrkrroorrrroorrkrrbk',
      '.kbbk.koorrrrook.kbbk.',
      '..kk..koorrrrook..kk..',
      '.....krrrroorrrrk.....',
      '....krrrrk..krrrrk....',
      '....koorok..korook....',
      '...koorok....korook...',
      '...kbbkk......kkbbk...',
    ],
    [
      '......................',
      '.kb................bk.',
      '.kBb...kkkkkkkk...bBk.',
      '..kBBkkRRRRRRRRkkBBk..',
      '...kkRRhhRRRRhhRRkk...',
      '...kRRrrrrrrrrrrRRk...',
      '..kRrryYrrrrrrYyrrRk..',
      '..kRrrryrrrrrryrrrRk..',
      '..krrrrrroororrrrrrk..',
      '...krrrxbbxxbbxrrrk...',
      '....koorxxxxxxrook....',
      '..kkkrrRRRRRRRRrrkkk..',
      'kRRrrrRhhRRRRhhRrrrRRk',
      'kbrrrRrrrrrrrrrrRrrrbk',
      '.kbbkrroorrrroorrkbbk.',
      '..kk..koorrrrook..kk..',
      '.....koorrrrrrook.....',
      '....krrrrk..krrrrk....',
      '...krrrrk....krrrrk...',
      '...koorok....korook...',
      '..kbbkk........kkbbk..',
      '......................',
    ],
  ];

  // Bicho morado rápido 22x16 (2 frames de correteo)
  const BUG_FRAMES = [
    [
      '...kk............kk...',
      '....kk..........kk....',
      '.....kk.kkkkkk.kk.....',
      '......kPPqqqqPPk......',
      '....kkPPqqPPqqPPkk....',
      '...kPPppPPPPPPppPPk...',
      '..kPppcCppppppCcppPk..',
      '..kPppccppppppccppPk..',
      '..kpppppppuupppppppk..',
      '...kppuuuuuuuuuuppk...',
      '..kakkpuuppppuupkkak..',
      '.kppk.kuuukkuuuk.kppk.',
      'kppk..kpk.kk.kpk..kppk',
      'kpk..kpk......kpk..kpk',
      'kk...kk........kk...kk',
      '......................',
    ],
    [
      '....kk..........kk....',
      '...kk............kk...',
      '....kk..kkkkkk..kk....',
      '......kPPqqqqPPk......',
      '....kkPPqqPPqqPPkk....',
      '...kPPppPPPPPPppPPk...',
      '..kPppcCppppppCcppPk..',
      '..kPppccppppppccppPk..',
      '..kpppppppuupppppppk..',
      '...kppuuuuuuuuuuppk...',
      '.kakk.puuppppuup.kkak.',
      'kppk..kuuukkuuuk..kppk',
      '.kpk.kpk..kk..kpk.kpk.',
      '..kk.kpk......kpk.kk..',
      '.....kk........kk.....',
      '......................',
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
      const row = grid[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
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

  // --- Suelo pre-renderizado con baldosas detalladas y grietas sutiles ---
  function buildFloorCanvas() {
    const fc = document.createElement('canvas');
    fc.width = W;
    fc.height = H;
    const g = fc.getContext('2d');

    const tile = 32;
    // Hash determinista simple por baldosa
    const hash = (tx, ty, salt) => {
      let n = (tx * 374761393 + ty * 668265263 + salt * 1442695041) | 0;
      n = (n ^ (n >>> 13)) * 1274126177;
      return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
    };

    for (let ty = 0; ty < Math.ceil(H / tile); ty++) {
      for (let tx = 0; tx < Math.ceil(W / tile); tx++) {
        const x = tx * tile;
        const y = ty * tile;
        const alt = (tx + ty) % 2 === 0;
        const tone = hash(tx, ty, 1);

        // Color base con ligera variación entre baldosas
        if (alt) {
          g.fillStyle = tone > 0.65 ? '#21171a' : '#1e1518';
        } else {
          g.fillStyle = tone > 0.65 ? '#1a1114' : '#171012';
        }
        g.fillRect(x, y, tile, tile);

        // Bisel superior e izquierdo sutil
        g.fillStyle = alt ? '#2a1d21' : '#23181c';
        g.fillRect(x + 1, y + 1, tile - 2, 1);
        g.fillRect(x + 1, y + 1, 1, tile - 2);

        // Junta / mortero oscuro en los bordes
        g.fillStyle = '#110b0d';
        g.fillRect(x, y + tile - 1, tile, 1);
        g.fillRect(x + tile - 1, y, 1, tile);

        // Motas sutiles de textura en la piedra
        for (let s = 0; s < 3; s++) {
          const sx = x + 3 + Math.floor(hash(tx, ty, 10 + s * 2) * (tile - 6));
          const sy = y + 3 + Math.floor(hash(tx, ty, 11 + s * 2) * (tile - 6));
          g.fillStyle = s === 0 ? '#2b1e22' : '#140d10';
          g.fillRect(sx, sy, 2, 1);
        }

        // Remaches discretos en algunas baldosas metálicas/piedra
        if (hash(tx, ty, 30) > 0.72) {
          g.fillStyle = '#2d2024';
          g.fillRect(x + 3, y + 3, 2, 2);
          g.fillRect(x + tile - 6, y + tile - 6, 2, 2);
          g.fillStyle = '#110b0d';
          g.fillRect(x + 4, y + 4, 1, 1);
          g.fillRect(x + tile - 5, y + tile - 5, 1, 1);
        }

        // Grietas sutiles en ~22% de las baldosas
        const crackRoll = hash(tx, ty, 40);
        if (crackRoll > 0.78) {
          const cx = x + 6 + Math.floor(hash(tx, ty, 41) * 14);
          const cy = y + 6 + Math.floor(hash(tx, ty, 42) * 14);
          const dir = hash(tx, ty, 43) > 0.5 ? 1 : -1;
          g.fillStyle = '#100a0c';
          g.fillRect(cx, cy, 3, 1);
          g.fillRect(cx + 2 * dir, cy + 1, 3, 1);
          g.fillRect(cx + 4 * dir, cy + 2, 2, 1);
          g.fillRect(cx + 5 * dir, cy + 3, 2, 1);
          // Pequeño borde iluminado junto a la grieta
          g.fillStyle = '#281b1f';
          g.fillRect(cx, cy + 1, 2, 1);
          g.fillRect(cx + 3 * dir, cy + 2, 1, 1);
        }
      }
    }

    // Viñeta muy suave en los bordes de la arena
    const grad = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.65);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    grad.addColorStop(1, 'rgba(5, 2, 3, 0.38)');
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);

    return fc;
  }

  const floorCanvas = buildFloorCanvas();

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
        y: H / 2 + 8,
        speed: 124,
        hp: 5,
        maxHp: 5,
        invuln: 0,
        facing: 1,
        walkAnim: 0,
        moving: false,
        fireCooldown: 0,
        fireRate: 0.42,
        range: 300,
        muzzle: 0,
        aimAngle: 0,
      },
      enemies: [],
      bullets: [],
      particles: [],
    };
  }

  function spawnEnemy() {
    const edge = Math.floor(Math.random() * 4);
    let x, y;
    const margin = 20;
    if (edge === 0) { x = Math.random() * W; y = HUD_H - margin; }
    else if (edge === 1) { x = W + margin; y = HUD_H + Math.random() * (H - HUD_H); }
    else if (edge === 2) { x = Math.random() * W; y = H + margin; }
    else { x = -margin; y = HUD_H + Math.random() * (H - HUD_H); }

    const isBug = Math.random() < 0.35;
    state.enemies.push({
      kind: isBug ? 'bug' : 'imp',
      x,
      y,
      speed: isBug ? 68 + Math.random() * 20 : 44 + Math.random() * 16,
      hp: isBug ? 2 : 3,
      r: isBug ? 8 : 10,
      hitFlash: 0,
      anim: Math.random() * 10,
      facing: 1,
    });
  }

  function addParticles(x, y, color, count = 6, sizeMax = 3) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 36 + Math.random() * 88;
      const maxLife = 0.22 + Math.random() * 0.24;
      state.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: maxLife,
        maxLife,
        size: 2 + Math.floor(Math.random() * sizeMax),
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
      p.x = Math.max(14, Math.min(W - 14, p.x + dx * p.speed * dt));
      p.y = Math.max(HUD_H + 14, Math.min(H - 14, p.y + dy * p.speed * dt));
      if (dx !== 0) p.facing = dx > 0 ? 1 : -1;
      p.walkAnim += dt * 9;
      p.moving = true;
    } else {
      p.walkAnim = 0;
      p.moving = false;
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
        p.aimAngle = angle;
        const speed = 340;
        const muzzleX = p.x + p.facing * 11;
        const muzzleY = p.y + 1;
        state.bullets.push({
          x: muzzleX,
          y: muzzleY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          angle,
          life: 1.1,
        });
        p.fireCooldown = p.fireRate;
        p.muzzle = 0.065;
        addParticles(muzzleX, muzzleY, '#ffe066', 2, 2);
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
        if (Math.hypot(e.x - b.x, e.y - b.y) < e.r + 5) {
          e.hp -= 1;
          e.hitFlash = 0.085;
          hit = true;
          addParticles(b.x, b.y, '#ffd24a', 4, 2);
          if (e.hp <= 0) {
            const mainCol = e.kind === 'bug' ? '#b95ce0' : '#e04838';
            const darkCol = e.kind === 'bug' ? '#52f25e' : '#ff944d';
            addParticles(e.x, e.y, mainCol, 9, 3);
            addParticles(e.x, e.y, darkCol, 4, 2);
            state.enemies.splice(j, 1);
            state.kills += 1;
            beep(210, 75, 0.09, 'sawtooth', 0.05);
          } else {
            beep(320, 240, 0.03, 'triangle', 0.03);
          }
          break;
        }
      }

      if (hit || b.life <= 0 || b.x < -16 || b.x > W + 16 || b.y < -16 || b.y > H + 16) {
        state.bullets.splice(i, 1);
      }
    }

    // Actualizar bichos
    for (const e of state.enemies) {
      const ang = Math.atan2(p.y - e.y, p.x - e.x);
      e.x += Math.cos(ang) * e.speed * dt;
      e.y += Math.sin(ang) * e.speed * dt;
      e.facing = Math.cos(ang) >= 0 ? 1 : -1;
      e.anim += dt * (e.kind === 'bug' ? 9 : 6);
      if (e.hitFlash > 0) e.hitFlash -= dt;

      if (p.invuln <= 0 && Math.hypot(e.x - p.x, e.y - p.y) < e.r + 9) {
        p.hp -= 1;
        p.invuln = 0.85;
        addParticles(p.x, p.y, '#ff4040', 12, 3);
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
      pt.vx *= 0.9;
      pt.vy *= 0.9;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
  }

  function drawSprite(set, frameIdx, x, y, facing, flash = false) {
    const f = set[frameIdx % set.length];
    const img = facing >= 0
      ? (flash ? f.rightHit : f.right)
      : (flash ? f.leftHit : f.left);

    const rx = Math.round(x);
    const ry = Math.round(y);
    const halfW = Math.floor(img.width / 2);
    const halfH = Math.floor(img.height / 2);

    // Sombra pixel art ovalada en el suelo
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.fillRect(rx - halfW + 4, ry + halfH - 3, img.width - 8, 4);
    ctx.fillRect(rx - halfW + 2, ry + halfH - 2, img.width - 4, 2);

    ctx.drawImage(img, rx - halfW, ry - halfH);
  }

  function drawMuzzleFlash(p) {
    const mx = Math.round(p.x + p.facing * 12);
    const my = Math.round(p.y + 1);
    // Halo naranja exterior
    ctx.fillStyle = 'rgba(255, 136, 36, 0.65)';
    ctx.fillRect(mx - 4, my - 4, 9, 9);
    // Cruz amarilla brillante
    ctx.fillStyle = '#ffe46b';
    ctx.fillRect(mx - 2, my - 5, 5, 11);
    ctx.fillRect(mx - 5, my - 2, 11, 5);
    // Núcleo blanco
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(mx - 2, my - 2, 5, 5);
  }

  function drawBullets() {
    for (const b of state.bullets) {
      const bx = Math.round(b.x);
      const by = Math.round(b.y);
      const nx = Math.cos(b.angle);
      const ny = Math.sin(b.angle);

      // Estela corta detrás de la bala
      ctx.fillStyle = 'rgba(255, 122, 24, 0.45)';
      ctx.fillRect(Math.round(bx - nx * 5) - 1, Math.round(by - ny * 5) - 1, 3, 3);
      ctx.fillStyle = 'rgba(255, 170, 50, 0.7)';
      ctx.fillRect(Math.round(bx - nx * 3) - 1, Math.round(by - ny * 3) - 1, 3, 3);

      // Cuerpo energético de la bala
      ctx.fillStyle = '#ff7b1c';
      ctx.fillRect(bx - 3, by - 3, 6, 6);
      ctx.fillStyle = '#ffd24a';
      ctx.fillRect(bx - 2, by - 2, 4, 4);
      ctx.fillStyle = '#fffbe0';
      ctx.fillRect(bx - 1, by - 1, 2, 2);
    }
  }

  function drawHeart(x, y, filled) {
    // Corazón pixel art 11x10
    const shape = [
      '..kk...kk..',
      '.kRRk.kRRk.',
      'kRhhRkRRrRk',
      'kRhRRRRrrRk',
      'kRRRRRRRRrk',
      '.kRRRRRRrk.',
      '..kRRRRrk..',
      '...kRRrk...',
      '....krk....',
      '.....k.....',
    ];
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        const ch = shape[row][col];
        if (ch === '.') continue;
        if (ch === 'k') ctx.fillStyle = '#140a0c';
        else if (!filled) ctx.fillStyle = ch === 'r' ? '#2c191c' : '#3d2428';
        else if (ch === 'h') ctx.fillStyle = '#ff9c8a';
        else if (ch === 'R') ctx.fillStyle = '#e03c31';
        else ctx.fillStyle = '#991b1e';
        ctx.fillRect(x + col, y + row, 1, 1);
      }
    }
  }

  function drawHud() {
    ctx.fillStyle = 'rgba(10, 6, 7, 0.82)';
    ctx.fillRect(0, 0, W, HUD_H);
    ctx.fillStyle = '#472c2f';
    ctx.fillRect(0, HUD_H - 1, W, 1);

    // Corazones de vida
    for (let i = 0; i < state.player.maxHp; i++) {
      drawHeart(10 + i * 15, 8, i < state.player.hp);
    }

    ctx.fillStyle = '#f0e2c8';
    ctx.font = 'bold 13px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    const mins = Math.floor(state.time / 60);
    const secs = String(Math.floor(state.time % 60)).padStart(2, '0');
    ctx.fillText(`${mins}:${secs}`, W / 2, HUD_H / 2);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#f0e2c8';
    ctx.fillText(`KILLS: ${state.kills}${muted ? '  [MUTE]' : ''}`, W - 12, HUD_H / 2);
    ctx.textAlign = 'left';
  }

  function render() {
    ctx.drawImage(floorCanvas, 0, 0);

    // Partículas con tamaño decreciente
    for (const pt of state.particles) {
      const ratio = pt.life / pt.maxLife;
      const sz = Math.max(1, Math.round(pt.size * (0.4 + 0.6 * ratio)));
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x - sz / 2), Math.round(pt.y - sz / 2), sz, sz);
    }

    // Ordenar entidades por Y para solapamiento natural
    const p = state.player;
    const drawList = state.enemies.map((e) => ({ y: e.y, type: 'enemy', ref: e }));
    drawList.push({ y: p.y, type: 'player', ref: p });
    drawList.sort((a, b) => a.y - b.y);

    for (const item of drawList) {
      if (item.type === 'enemy') {
        const e = item.ref;
        drawSprite(SPRITES[e.kind], Math.floor(e.anim), e.x, e.y, e.facing, e.hitFlash > 0);
      } else {
        const blink = p.invuln > 0 && Math.floor(p.invuln * 16) % 2 === 0;
        if (!blink) {
          const heroFrame = p.moving ? 1 + (Math.floor(p.walkAnim) % 2) : 0;
          drawSprite(SPRITES.hero, heroFrame, p.x, p.y, p.facing, false);
        }
        if (p.muzzle > 0) {
          drawMuzzleFlash(p);
        }
      }
    }

    drawBullets();
    drawHud();

    if (state.gameOver) {
      ctx.fillStyle = 'rgba(8, 3, 4, 0.72)';
      ctx.fillRect(0, 0, W, H);

      const boxW = 300;
      const boxH = 124;
      const bx = Math.round((W - boxW) / 2);
      const by = Math.round((H - boxH) / 2);
      ctx.fillStyle = '#180f11';
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.strokeStyle = '#6b3235';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx + 1, by + 1, boxW - 2, boxH - 2);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#e84838';
      ctx.font = 'bold 28px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillText('HAS MUERTO', W / 2, by + 36);

      const mins = Math.floor(state.time / 60);
      const secs = String(Math.floor(state.time % 60)).padStart(2, '0');
      ctx.fillStyle = '#f0e2c8';
      ctx.font = '14px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillText(`Bichos eliminados: ${state.kills}  ·  ${mins}:${secs}`, W / 2, by + 72);

      ctx.fillStyle = '#a8998a';
      ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillText('Pulsa R o haz clic para reiniciar', W / 2, by + 100);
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
