'use strict';

(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d', { alpha: false });

  // Dimensiones lógicas dinámicas (100% pantalla completa, escala entera en píxeles físicos)
  let S = 2;
  let W = 640;
  let H = 360;
  const HUD_TOP_H = 34;
  const HUD_BOTTOM_H = 22;
  const SPRITE_SCALE = 2;

  // --- Fuente bitmap pixel art 5x7 (nítida píxel a píxel, sin ctx.fillText) ---
  const PIXEL_FONT = {
    ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
    'A': ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
    'B': ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
    'C': ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
    'D': ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
    'E': ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
    'F': ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
    'G': ['01111', '10000', '10000', '10111', '10001', '10001', '01110'],
    'H': ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
    'I': ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
    'J': ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
    'K': ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
    'L': ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
    'M': ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
    'N': ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
    'O': ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
    'P': ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
    'Q': ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
    'R': ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
    'S': ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
    'T': ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
    'U': ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
    'V': ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
    'W': ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
    'X': ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
    'Y': ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
    'Z': ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
    '0': ['01110', '10011', '10101', '10101', '11001', '10001', '01110'],
    '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
    '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
    '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
    '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
    '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
    '6': ['01110', '10000', '11110', '10001', '10001', '10001', '01110'],
    '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
    '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
    '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
    'Á': ['00010', '00100', '01110', '10001', '11111', '10001', '10001'],
    'É': ['00010', '00100', '11111', '10000', '11110', '10000', '11111'],
    'Í': ['00010', '00100', '01110', '00100', '00100', '00100', '01110'],
    'Ó': ['00010', '00100', '01110', '10001', '10001', '10001', '01110'],
    'Ú': ['00010', '00100', '10001', '10001', '10001', '10001', '01110'],
    'Ñ': ['01101', '10010', '10001', '11001', '10101', '10011', '10001'],
    ':': ['00000', '00100', '00100', '00000', '00100', '00100', '00000'],
    '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
    '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
    '[': ['01110', '01000', '01000', '01000', '01000', '01000', '01110'],
    ']': ['01110', '00010', '00010', '00010', '00010', '00010', '01110'],
    '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
    '.': ['00000', '00000', '00000', '00000', '00000', '00100', '00100'],
    ',': ['00000', '00000', '00000', '00000', '00100', '00100', '01000'],
    '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
    '?': ['01110', '10001', '00010', '00100', '00100', '00000', '00100'],
    '>': ['01000', '00100', '00010', '00001', '00010', '00100', '01000'],
    '<': ['00010', '00100', '01000', '10000', '01000', '00100', '00010'],
  };

  function measurePixelText(text, scale = 1, spacing = 1) {
    const str = String(text).toUpperCase();
    if (!str.length) return 0;
    const s = Math.max(1, Math.round(scale));
    let w = 0;
    for (let i = 0; i < str.length; i++) {
      w += (str[i] === ' ' ? 3 : 5) * s;
      if (i < str.length - 1) w += spacing * s;
    }
    return w;
  }

  function drawPixelText(text, x, y, opts = {}) {
    const str = String(text).toUpperCase();
    const scale = Math.max(1, Math.round(opts.scale || 1));
    const spacing = opts.spacing !== undefined ? opts.spacing : 1;
    const color = opts.color || '#e9dcc4';
    const align = opts.align || 'left';
    const totalW = measurePixelText(str, scale, spacing);

    let startX = Math.round(x);
    if (align === 'center') startX = Math.round(x - totalW / 2);
    else if (align === 'right') startX = Math.round(x - totalW);
    const startY = Math.round(y);

    const drawPass = (ox, oy, fill) => {
      let cx = startX + ox;
      for (let i = 0; i < str.length; i++) {
        const ch = str[i];
        if (ch === ' ') {
          cx += (3 + spacing) * scale;
          continue;
        }
        const glyph = PIXEL_FONT[ch] || PIXEL_FONT[' '];
        for (let row = 0; row < 7; row++) {
          const line = glyph[row];
          ctx.fillStyle = Array.isArray(fill) ? fill[row] : fill;
          for (let col = 0; col < 5; col++) {
            if (line[col] === '1') {
              ctx.fillRect(cx + col * scale, startY + oy + row * scale, scale, scale);
            }
          }
        }
        cx += (5 + spacing) * scale;
      }
    };

    if (opts.outline) {
      const o = Math.max(1, Math.floor(scale / 2));
      drawPass(-o, 0, opts.outline);
      drawPass(o, 0, opts.outline);
      drawPass(0, -o, opts.outline);
      drawPass(0, o, opts.outline);
    }
    if (opts.shadow) {
      const sx = opts.shadowX !== undefined ? opts.shadowX : scale;
      const sy = opts.shadowY !== undefined ? opts.shadowY : scale;
      drawPass(sx, sy, opts.shadow);
    }
    drawPass(0, 0, color);
  }

  // --- Paleta y sprites pixel art ---
  const PALETTE = {
    '.': null,
    'k': '#120d10',
    'K': '#2a2226',
    // Protagonista (marine)
    'd': '#1c3814',
    'g': '#366b26',
    'G': '#63a33e',
    'L': '#93cf63',
    'n': '#154c6b',
    'v': '#2ea8d9',
    'V': '#8ef0ff',
    's': '#d9a477',
    'S': '#a36d45',
    'w': '#47515c',
    'm': '#7c8894',
    'M': '#c9d6e0',
    'e': '#ff8a2b',
    't': '#5c4938',
    // Bicho 1 (imp rojo)
    'o': '#4f1014',
    'r': '#9e2022',
    'R': '#db4132',
    'h': '#ff7a59',
    'y': '#ffd24a',
    'Y': '#fff7b2',
    'b': '#e8d8b5',
    'B': '#a89372',
    'x': '#2b080b',
    // Bicho 2 (bicho morado rápido)
    'u': '#331047',
    'p': '#6f2591',
    'P': '#ad4ed6',
    'q': '#dd8cff',
    'a': '#56206e',
    'c': '#52f25e',
    'C': '#c8ffbd',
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

  // Imp rojo 22x22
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

  // Bicho morado rápido 22x16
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

  const ICON_GRIDS = {
    skull: [
      '..kkkkkkk..',
      '.kMMMMMMMk.',
      'kMMMMMMMMMk',
      'kMMkkMkkMMk',
      'kMMkkMkkMMk',
      'kMMMMkMMMMk',
      '.kMMkMkMMk.',
      '..kMkMkMk..',
      '...kkkkk...',
    ],
    soundOn: [
      '....kk.....',
      '...kMMk..m.',
      '.kkMMMk...m',
      'kMMMMMk.m.m',
      'kMMMMMk..mm',
      'kMMMMMk.m.m',
      '.kkMMMk...m',
      '...kMMk..m.',
      '....kk.....',
    ],
    soundOff: [
      '....kk.....',
      '...kMMk....',
      '.kkMMMkR..R',
      'kMMMMMk.RR.',
      'kMMMMMk.RR.',
      'kMMMMMkR..R',
      '.kkMMMk....',
      '...kMMk....',
      '....kk.....',
    ],
    restart: [
      '...MMMM.M',
      '..MM...MM',
      '.MM...MMM',
      '.M.......',
      '.M.......',
      '.M......M',
      '.MM....MM',
      '..MM..MM.',
      '...MMMM..',
    ],
    menu: [
      'MMMMMMMMM',
      'MMMMMMMMM',
      '.........',
      'MMMMMMMMM',
      'MMMMMMMMM',
      '.........',
      'MMMMMMMMM',
      'MMMMMMMMM',
    ],
  };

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

  const ICONS = {
    skull: bakeSprite(ICON_GRIDS.skull),
    soundOn: bakeSprite(ICON_GRIDS.soundOn),
    soundOff: bakeSprite(ICON_GRIDS.soundOff),
    restart: bakeSprite(ICON_GRIDS.restart),
    menu: bakeSprite(ICON_GRIDS.menu),
  };

  // --- Suelo pre-renderizado para cualquier tamaño de pantalla ---
  let floorCanvas = null;

  function buildFloorCanvas(width, height) {
    const fc = document.createElement('canvas');
    fc.width = width;
    fc.height = height;
    const g = fc.getContext('2d');

    const tile = 32;
    const hash = (tx, ty, salt) => {
      let n = (tx * 374761393 + ty * 668265263 + salt * 1442695041) | 0;
      n = (n ^ (n >>> 13)) * 1274126177;
      return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
    };

    for (let ty = 0; ty < Math.ceil(height / tile); ty++) {
      for (let tx = 0; tx < Math.ceil(width / tile); tx++) {
        const x = tx * tile;
        const y = ty * tile;
        const alt = (tx + ty) % 2 === 0;
        const tone = hash(tx, ty, 1);

        if (alt) {
          g.fillStyle = tone > 0.65 ? '#21171a' : '#1e1518';
        } else {
          g.fillStyle = tone > 0.65 ? '#1a1114' : '#171012';
        }
        g.fillRect(x, y, tile, tile);

        g.fillStyle = alt ? '#2a1d21' : '#23181c';
        g.fillRect(x + 1, y + 1, tile - 2, 1);
        g.fillRect(x + 1, y + 1, 1, tile - 2);

        g.fillStyle = '#110b0d';
        g.fillRect(x, y + tile - 1, tile, 1);
        g.fillRect(x + tile - 1, y, 1, tile);

        for (let s = 0; s < 3; s++) {
          const sx = x + 3 + Math.floor(hash(tx, ty, 10 + s * 2) * (tile - 6));
          const sy = y + 3 + Math.floor(hash(tx, ty, 11 + s * 2) * (tile - 6));
          g.fillStyle = s === 0 ? '#2b1e22' : '#140d10';
          g.fillRect(sx, sy, 2, 1);
        }

        if (hash(tx, ty, 30) > 0.72) {
          g.fillStyle = '#2d2024';
          g.fillRect(x + 3, y + 3, 2, 2);
          g.fillRect(x + tile - 6, y + tile - 6, 2, 2);
          g.fillStyle = '#110b0d';
          g.fillRect(x + 4, y + 4, 1, 1);
          g.fillRect(x + tile - 5, y + tile - 5, 1, 1);
        }

        if (hash(tx, ty, 40) > 0.78) {
          const cx = x + 6 + Math.floor(hash(tx, ty, 41) * 14);
          const cy = y + 6 + Math.floor(hash(tx, ty, 42) * 14);
          const dir = hash(tx, ty, 43) > 0.5 ? 1 : -1;
          g.fillStyle = '#100a0c';
          g.fillRect(cx, cy, 3, 1);
          g.fillRect(cx + 2 * dir, cy + 1, 3, 1);
          g.fillRect(cx + 4 * dir, cy + 2, 2, 1);
          g.fillRect(cx + 5 * dir, cy + 3, 2, 1);
          g.fillStyle = '#281b1f';
          g.fillRect(cx, cy + 1, 2, 1);
          g.fillRect(cx + 3 * dir, cy + 2, 1, 1);
        }
      }
    }

    const grad = g.createRadialGradient(
      width / 2,
      height / 2,
      Math.min(width, height) * 0.3,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.68
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    grad.addColorStop(1, 'rgba(5, 2, 3, 0.42)');
    g.fillStyle = grad;
    g.fillRect(0, 0, width, height);

    return fc;
  }

  // --- Layout dinámico de botones pixel art (se recalcula en cada resize) ---
  const MENU_START_BTN = { id: 'start', label: 'INICIAR', x: 0, y: 0, w: 224, h: 54, scale: 3 };
  const GAMEOVER_RETRY_BTN = { id: 'retry', label: 'REINICIAR', x: 0, y: 0, w: 180, h: 44, scale: 2 };
  const GAMEOVER_MENU_BTN = { id: 'menu', label: 'MENU', x: 0, y: 0, w: 150, h: 44, scale: 2 };
  const HUD_BUTTONS = {
    menu: { id: 'hud_menu', x: 0, y: 5, w: 24, h: 24 },
    restart: { id: 'hud_restart', x: 0, y: 5, w: 24, h: 24 },
    mute: { id: 'hud_mute', x: 0, y: 5, w: 24, h: 24 },
  };

  function updateLayout() {
    HUD_BUTTONS.mute.x = W - 30;
    HUD_BUTTONS.restart.x = W - 58;
    HUD_BUTTONS.menu.x = W - 86;

    const compact = W < 440;
    MENU_START_BTN.scale = compact ? 2 : 3;
    MENU_START_BTN.w = compact ? 168 : 224;
    MENU_START_BTN.h = compact ? 44 : 54;
    MENU_START_BTN.x = Math.round((W - MENU_START_BTN.w) / 2);
    MENU_START_BTN.y = Math.round(H * 0.5 - MENU_START_BTN.h / 2 + 12);

    const goBtnW1 = compact ? 148 : 180;
    const goBtnW2 = compact ? 116 : 150;
    const goGap = compact ? 12 : 20;
    const totalGoW = goBtnW1 + goGap + goBtnW2;
    GAMEOVER_RETRY_BTN.w = goBtnW1;
    GAMEOVER_RETRY_BTN.h = compact ? 38 : 44;
    GAMEOVER_RETRY_BTN.x = Math.round((W - totalGoW) / 2);
    GAMEOVER_RETRY_BTN.y = Math.round(H / 2 + 34);

    GAMEOVER_MENU_BTN.w = goBtnW2;
    GAMEOVER_MENU_BTN.h = compact ? 38 : 44;
    GAMEOVER_MENU_BTN.x = GAMEOVER_RETRY_BTN.x + goBtnW1 + goGap;
    GAMEOVER_MENU_BTN.y = GAMEOVER_RETRY_BTN.y;
  }

  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const physW = Math.max(1, Math.round(window.innerWidth * dpr));
    const physH = Math.max(1, Math.round(window.innerHeight * dpr));

    // Escala entera exacta a píxeles físicos -> nitidez 100%, cero borrosidad
    S = Math.max(1, Math.floor(Math.min(physW / 560, physH / 320)));
    if (S < 1) S = 1;

    canvas.width = physW;
    canvas.height = physH;
    W = Math.ceil(physW / S);
    H = Math.ceil(physH / S);

    ctx.setTransform(S, 0, 0, S, 0, 0);
    ctx.imageSmoothingEnabled = false;

    floorCanvas = buildFloorCanvas(W, H);
    updateLayout();

    if (state && state.player) {
      state.player.x = Math.max(24, Math.min(W - 24, state.player.x));
      state.player.y = Math.max(HUD_TOP_H + 24, Math.min(H - HUD_BOTTOM_H - 24, state.player.y));
    }
    if (ui.embers.length) {
      for (const em of ui.embers) {
        em.x = Math.random() * W;
        em.y = Math.random() * H;
      }
    }
  }

  const ui = {
    pointerX: -1,
    pointerY: -1,
    hoveredId: null,
    pressedId: null,
    menuTime: 0,
    embers: [],
  };

  function initMenuEmbers() {
    ui.embers = [];
    const colors = ['#ffd24a', '#ff9c2a', '#e04838', '#9e2320'];
    for (let i = 0; i < 48; i++) {
      ui.embers.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vy: 16 + Math.random() * 32,
        phase: Math.random() * Math.PI * 2,
        sway: 8 + Math.random() * 18,
        size: Math.random() < 0.4 ? 3 : 2,
        color: colors[i % colors.length],
      });
    }
  }

  function pointInRect(px, py, r) {
    return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
  }

  function clientToCanvas(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 0, y: 0 };
    return {
      x: ((clientX - rect.left) / rect.width) * (canvas.width / S),
      y: ((clientY - rect.top) / rect.height) * (canvas.height / S),
    };
  }

  function activeButtons() {
    if (!state) return [];
    if (state.screen === 'menu') return [MENU_START_BTN, HUD_BUTTONS.mute];
    if (state.screen === 'gameOver') return [GAMEOVER_RETRY_BTN, GAMEOVER_MENU_BTN, HUD_BUTTONS.mute];
    return [HUD_BUTTONS.menu, HUD_BUTTONS.restart, HUD_BUTTONS.mute];
  }

  function updateHover(px, py) {
    ui.pointerX = px;
    ui.pointerY = py;
    let found = null;
    for (const btn of activeButtons()) {
      if (pointInRect(px, py, btn)) {
        found = btn.id;
        break;
      }
    }
    ui.hoveredId = found;
    canvas.style.cursor = found ? 'pointer' : (state && state.screen === 'playing' ? 'crosshair' : 'default');
  }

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

  function playStartSfx() {
    beep(330, 520, 0.07, 'square', 0.06);
    setTimeout(() => beep(520, 780, 0.09, 'square', 0.06), 55);
  }

  function playUiSfx() {
    beep(280, 190, 0.06, 'square', 0.04);
  }

  // --- Entrada WASD / Flechas + táctil/puntero ---
  const keys = new Set();
  const touchMove = {
    active: false,
    pointerId: null,
    originX: 0,
    originY: 0,
    curX: 0,
    curY: 0,
    dx: 0,
    dy: 0,
  };
  let usedTouch = false;

  function clearTouchMove() {
    touchMove.active = false;
    touchMove.pointerId = null;
    touchMove.dx = 0;
    touchMove.dy = 0;
  }

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'enter'].includes(k)) {
      e.preventDefault();
    }
    usedTouch = false;
    ensureAudio();

    if (k === 'm') {
      muted = !muted;
      if (!muted) {
        ensureAudio();
        beep(440, 620, 0.05, 'square', 0.04);
      }
      return;
    }

    if (state.screen === 'menu') {
      if (k === 'enter' || k === ' ') startGame();
      return;
    }

    if (state.screen === 'gameOver') {
      if (k === 'r' || k === 'enter' || k === ' ') startGame();
      else if (k === 'escape') returnToMenu();
      return;
    }

    if (k === 'r') {
      startGame();
      return;
    }
    if (k === 'escape') {
      returnToMenu();
      return;
    }

    keys.add(k);
  });

  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur', () => {
    keys.clear();
    clearTouchMove();
  });
  window.addEventListener('resize', resizeCanvas);

  canvas.addEventListener('pointermove', (e) => {
    const pos = clientToCanvas(e.clientX, e.clientY);
    updateHover(pos.x, pos.y);

    if (touchMove.active && e.pointerId === touchMove.pointerId) {
      e.preventDefault();
      const vx = pos.x - touchMove.originX;
      const vy = pos.y - touchMove.originY;
      const dist = Math.hypot(vx, vy);
      const maxR = 40;
      if (dist > 4) {
        const clamped = Math.min(dist, maxR);
        touchMove.dx = vx / dist;
        touchMove.dy = vy / dist;
        touchMove.curX = touchMove.originX + touchMove.dx * clamped;
        touchMove.curY = touchMove.originY + touchMove.dy * clamped;
      } else {
        touchMove.dx = 0;
        touchMove.dy = 0;
        touchMove.curX = touchMove.originX;
        touchMove.curY = touchMove.originY;
      }
    }
  });

  canvas.addEventListener('pointerleave', () => {
    ui.hoveredId = null;
    ui.pressedId = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    ensureAudio();
    const pos = clientToCanvas(e.clientX, e.clientY);
    updateHover(pos.x, pos.y);
    ui.pressedId = ui.hoveredId;

    if (pointInRect(pos.x, pos.y, HUD_BUTTONS.mute)) {
      muted = !muted;
      if (!muted) {
        ensureAudio();
        beep(440, 620, 0.05, 'square', 0.04);
      }
      ui.pressedId = null;
      return;
    }

    if (state.screen === 'playing') {
      if (pointInRect(pos.x, pos.y, HUD_BUTTONS.restart)) {
        startGame();
        return;
      }
      if (pointInRect(pos.x, pos.y, HUD_BUTTONS.menu)) {
        returnToMenu();
        return;
      }
      if (e.pointerType === 'touch' || e.pointerType === 'pen') {
        usedTouch = true;
        touchMove.active = true;
        touchMove.pointerId = e.pointerId;
        touchMove.originX = pos.x;
        touchMove.originY = pos.y;
        touchMove.curX = pos.x;
        touchMove.curY = pos.y;
        touchMove.dx = 0;
        touchMove.dy = 0;
        if (canvas.setPointerCapture) {
          try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
        }
      }
    }
  });

  const endPointer = (e) => {
    const pos = clientToCanvas(e.clientX, e.clientY);
    updateHover(pos.x, pos.y);
    const pressed = ui.pressedId;
    ui.pressedId = null;

    if (touchMove.active && e.pointerId === touchMove.pointerId) {
      clearTouchMove();
    }

    if (state.screen === 'menu') {
      if (pointInRect(pos.x, pos.y, MENU_START_BTN) || pressed === 'start') {
        startGame();
      }
    } else if (state.screen === 'gameOver') {
      if (pointInRect(pos.x, pos.y, GAMEOVER_MENU_BTN)) {
        returnToMenu();
      } else if (pointInRect(pos.x, pos.y, GAMEOVER_RETRY_BTN) || pressed === 'retry') {
        startGame();
      }
    }
  };
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', (e) => {
    ui.pressedId = null;
    if (touchMove.active && e.pointerId === touchMove.pointerId) {
      clearTouchMove();
    }
  });

  // --- Estado del juego ---
  let state;

  function createGameState(screen = 'menu') {
    return {
      screen,
      time: 0,
      kills: 0,
      spawnTimer: 0.4,
      player: {
        x: W / 2,
        y: H / 2 + 4,
        speed: 148,
        hp: 5,
        maxHp: 5,
        invuln: 0,
        facing: 1,
        walkAnim: 0,
        moving: false,
        fireCooldown: 0,
        fireRate: 0.4,
        range: 360,
        muzzle: 0,
        aimAngle: 0,
      },
      enemies: [],
      bullets: [],
      particles: [],
    };
  }

  function resetGame(screen = 'playing') {
    keys.clear();
    clearTouchMove();
    ui.pressedId = null;
    state = createGameState(screen);
    updateHover(ui.pointerX, ui.pointerY);
  }

  function startGame() {
    ensureAudio();
    playStartSfx();
    resetGame('playing');
  }

  function returnToMenu() {
    ensureAudio();
    playUiSfx();
    resetGame('menu');
  }

  function spawnEnemy() {
    const edge = Math.floor(Math.random() * 4);
    let x, y;
    const margin = 32;
    const playTop = HUD_TOP_H;
    const playBottom = H - HUD_BOTTOM_H;
    if (edge === 0) { x = Math.random() * W; y = playTop - margin; }
    else if (edge === 1) { x = W + margin; y = playTop + Math.random() * (playBottom - playTop); }
    else if (edge === 2) { x = Math.random() * W; y = playBottom + margin; }
    else { x = -margin; y = playTop + Math.random() * (playBottom - playTop); }

    const isBug = Math.random() < 0.35;
    state.enemies.push({
      kind: isBug ? 'bug' : 'imp',
      x,
      y,
      speed: isBug ? 82 + Math.random() * 24 : 54 + Math.random() * 20,
      hp: isBug ? 2 : 3,
      r: isBug ? 14 : 18,
      hitFlash: 0,
      anim: Math.random() * 10,
      facing: 1,
    });
  }

  function addParticles(x, y, color, count = 6, sizeMax = 4) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 44 + Math.random() * 100;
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

  function updateMenu(dt) {
    ui.menuTime += dt;
    for (const em of ui.embers) {
      em.y -= em.vy * dt;
      em.x += Math.sin(ui.menuTime * 2.2 + em.phase) * em.sway * dt;
      if (em.y < -6) {
        em.y = H + 4;
        em.x = Math.random() * W;
      }
      if (em.x < -4) em.x = W + 4;
      if (em.x > W + 4) em.x = -4;
    }
  }

  function update(dt) {
    if (state.screen === 'menu') {
      updateMenu(dt);
      return;
    }
    if (state.screen !== 'playing') return;
    state.time += dt;

    const p = state.player;
    let dx = 0;
    let dy = 0;
    if (keys.has('w') || keys.has('arrowup')) dy -= 1;
    if (keys.has('s') || keys.has('arrowdown')) dy += 1;
    if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
    if (keys.has('d') || keys.has('arrowright')) dx += 1;

    if (dx === 0 && dy === 0 && touchMove.active) {
      dx = touchMove.dx;
      dy = touchMove.dy;
    }

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
      p.x = Math.max(24, Math.min(W - 24, p.x + dx * p.speed * dt));
      p.y = Math.max(HUD_TOP_H + 24, Math.min(H - HUD_BOTTOM_H - 24, p.y + dy * p.speed * dt));
      if (dx !== 0) p.facing = dx > 0 ? 1 : -1;
      p.walkAnim += dt * 9;
      p.moving = true;
    } else {
      p.walkAnim = 0;
      p.moving = false;
    }

    if (p.invuln > 0) p.invuln -= dt;
    if (p.muzzle > 0) p.muzzle -= dt;

    // Auto-disparo al bicho más cercano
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
        const speed = 410;
        const muzzleX = p.x + p.facing * 22;
        const muzzleY = p.y + 2;
        state.bullets.push({
          x: muzzleX,
          y: muzzleY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          angle,
          life: 1.2,
        });
        p.fireCooldown = p.fireRate;
        p.muzzle = 0.065;
        addParticles(muzzleX, muzzleY, '#ffe066', 3, 2);
        beep(520, 180, 0.06, 'square', 0.05);
      }
    }

    // Aparición de bichos
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnEnemy();
      state.spawnTimer = Math.max(0.35, 1.15 - state.time * 0.012);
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
        if (Math.hypot(e.x - b.x, e.y - b.y) < e.r + 7) {
          e.hp -= 1;
          e.hitFlash = 0.085;
          hit = true;
          addParticles(b.x, b.y, '#ffd24a', 4, 3);
          if (e.hp <= 0) {
            const mainCol = e.kind === 'bug' ? '#b95ce0' : '#e04838';
            const darkCol = e.kind === 'bug' ? '#52f25e' : '#ff944d';
            addParticles(e.x, e.y, mainCol, 10, 4);
            addParticles(e.x, e.y, darkCol, 5, 3);
            state.enemies.splice(j, 1);
            state.kills += 1;
            beep(210, 75, 0.09, 'sawtooth', 0.05);
          } else {
            beep(320, 240, 0.03, 'triangle', 0.03);
          }
          break;
        }
      }

      if (hit || b.life <= 0 || b.x < -24 || b.x > W + 24 || b.y < -24 || b.y > H + 24) {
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

      if (p.invuln <= 0 && Math.hypot(e.x - p.x, e.y - p.y) < e.r + 15) {
        p.hp -= 1;
        p.invuln = 0.85;
        addParticles(p.x, p.y, '#ff4040', 14, 4);
        beep(140, 55, 0.16, 'sawtooth', 0.08);
        if (p.hp <= 0) {
          state.screen = 'gameOver';
          clearTouchMove();
          updateHover(ui.pointerX, ui.pointerY);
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

  // --- Dibujo de sprites, efectos y UI pixel art ---
  function drawSprite(set, frameIdx, x, y, facing, flash = false, scale = SPRITE_SCALE) {
    const f = set[frameIdx % set.length];
    const img = facing >= 0
      ? (flash ? f.rightHit : f.right)
      : (flash ? f.leftHit : f.left);

    const dw = img.width * scale;
    const dh = img.height * scale;
    const rx = Math.round(x);
    const ry = Math.round(y);
    const halfW = Math.floor(dw / 2);
    const halfH = Math.floor(dh / 2);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.fillRect(rx - halfW + 4 * scale, ry + halfH - 3 * scale, dw - 8 * scale, 4 * scale);
    ctx.fillRect(rx - halfW + 2 * scale, ry + halfH - 2 * scale, dw - 4 * scale, 2 * scale);

    ctx.drawImage(img, rx - halfW, ry - halfH, dw, dh);
  }

  function drawMuzzleFlash(p) {
    const mx = Math.round(p.x + p.facing * 23);
    const my = Math.round(p.y + 2);
    ctx.fillStyle = 'rgba(255, 136, 36, 0.65)';
    ctx.fillRect(mx - 6, my - 6, 13, 13);
    ctx.fillStyle = '#ffe46b';
    ctx.fillRect(mx - 3, my - 8, 7, 17);
    ctx.fillRect(mx - 8, my - 3, 17, 7);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(mx - 3, my - 3, 7, 7);
  }

  function drawBullets() {
    for (const b of state.bullets) {
      const bx = Math.round(b.x);
      const by = Math.round(b.y);
      const nx = Math.cos(b.angle);
      const ny = Math.sin(b.angle);

      ctx.fillStyle = 'rgba(255, 122, 24, 0.45)';
      ctx.fillRect(Math.round(bx - nx * 8) - 2, Math.round(by - ny * 8) - 2, 4, 4);
      ctx.fillStyle = 'rgba(255, 170, 50, 0.7)';
      ctx.fillRect(Math.round(bx - nx * 4) - 2, Math.round(by - ny * 4) - 2, 5, 5);

      ctx.fillStyle = '#ff7b1c';
      ctx.fillRect(bx - 4, by - 4, 8, 8);
      ctx.fillStyle = '#ffd24a';
      ctx.fillRect(bx - 3, by - 3, 6, 6);
      ctx.fillStyle = '#fffbe0';
      ctx.fillRect(bx - 1, by - 1, 2, 2);
    }
  }

  function drawHeart(x, y, filled, scale = 2) {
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
        ctx.fillRect(x + col * scale, y + row * scale, scale, scale);
      }
    }
  }

  function drawHudIconButton(rect, icon, active = false) {
    const hovered = ui.hoveredId === rect.id;
    ctx.fillStyle = active ? '#4a1c20' : (hovered ? '#332024' : '#1e1316');
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

    ctx.fillStyle = active ? '#e04838' : (hovered ? '#ffd24a' : '#4a3135');
    ctx.fillRect(rect.x, rect.y, rect.w, 1);
    ctx.fillRect(rect.x, rect.y + rect.h - 1, rect.w, 1);
    ctx.fillRect(rect.x, rect.y, 1, rect.h);
    ctx.fillRect(rect.x + rect.w - 1, rect.y, 1, rect.h);

    const iw = icon.width * 2;
    const ih = icon.height * 2;
    const ix = Math.round(rect.x + (rect.w - iw) / 2);
    const iy = Math.round(rect.y + (rect.h - ih) / 2);
    ctx.drawImage(icon, ix, iy, iw, ih);
  }

  function drawPixelButton(btn, variant = 'primary') {
    const hovered = ui.hoveredId === btn.id;
    const pressed = ui.pressedId === btn.id && hovered;
    const yOff = pressed ? 2 : 0;
    const x = btn.x;
    const y = btn.y + yOff;
    const w = btn.w;
    const h = btn.h;

    const palette = variant === 'primary'
      ? {
          bg: hovered ? '#bf2d28' : '#8f1f22',
          hi: hovered ? '#ffd24a' : '#e0583c',
          lo: hovered ? '#6b1215' : '#4a0d11',
          border: hovered ? '#ffd24a' : '#14080a',
          text: hovered ? '#fff9e6' : '#f3e6cf',
        }
      : {
          bg: hovered ? '#4c3235' : '#2f1e21',
          hi: hovered ? '#b89882' : '#634347',
          lo: '#180d0f',
          border: hovered ? '#e9dcc4' : '#14080a',
          text: hovered ? '#fff3d6' : '#d8c7b0',
        };

    if (!pressed) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.fillRect(x + 4, y + h, w - 4, 4);
      ctx.fillRect(x + w, y + 4, 4, h - 4);
    }

    ctx.fillStyle = palette.border;
    ctx.fillRect(x + 2, y, w - 4, h);
    ctx.fillRect(x, y + 2, w, h - 4);

    ctx.fillStyle = palette.bg;
    ctx.fillRect(x + 4, y + 4, w - 8, h - 8);

    ctx.fillStyle = pressed ? palette.lo : palette.hi;
    ctx.fillRect(x + 4, y + 2, w - 8, 3);
    ctx.fillRect(x + 2, y + 4, 3, h - 8);

    ctx.fillStyle = pressed ? palette.hi : palette.lo;
    ctx.fillRect(x + 4, y + h - 5, w - 8, 3);
    ctx.fillRect(x + w - 5, y + 4, 3, h - 8);

    ctx.fillStyle = hovered ? '#fff099' : '#3a1417';
    ctx.fillRect(x + 6, y + 6, 2, 2);
    ctx.fillRect(x + w - 8, y + 6, 2, 2);
    ctx.fillRect(x + 6, y + h - 8, 2, 2);
    ctx.fillRect(x + w - 8, y + h - 8, 2, 2);

    const textH = 7 * btn.scale;
    const textY = y + Math.floor((h - textH) / 2);
    drawPixelText(btn.label, x + w / 2, textY, {
      scale: btn.scale,
      align: 'center',
      color: palette.text,
      shadow: '#140709',
      shadowX: 2,
      shadowY: 2,
    });

    return { hovered, pressed, yOff };
  }

  function formatTime(totalSec) {
    const mins = Math.floor(totalSec / 60);
    const secs = String(Math.floor(totalSec % 60)).padStart(2, '0');
    return `${mins}:${secs}`;
  }

  function drawTouchStick() {
    if (!touchMove.active || state.screen !== 'playing') return;
    const ox = Math.round(touchMove.originX);
    const oy = Math.round(touchMove.originY);
    const cx = Math.round(touchMove.curX);
    const cy = Math.round(touchMove.curY);

    ctx.fillStyle = 'rgba(233, 220, 196, 0.25)';
    ctx.fillRect(ox - 20, oy - 2, 41, 4);
    ctx.fillRect(ox - 2, oy - 20, 4, 41);
    ctx.fillStyle = 'rgba(233, 220, 196, 0.55)';
    ctx.fillRect(cx - 6, cy - 6, 13, 13);
    ctx.fillStyle = '#e04838';
    ctx.fillRect(cx - 2, cy - 2, 5, 5);
  }

  function drawHud() {
    ctx.fillStyle = 'rgba(10, 6, 7, 0.86)';
    ctx.fillRect(0, 0, W, HUD_TOP_H);
    ctx.fillStyle = '#472c2f';
    ctx.fillRect(0, HUD_TOP_H - 1, W, 1);

    // Corazones pixel art (2x -> 22x20)
    const heartStep = W < 420 ? 22 : 26;
    for (let i = 0; i < state.player.maxHp; i++) {
      drawHeart(10 + i * heartStep, 7, i < state.player.hp, 2);
    }

    // Reloj central en fuente bitmap 2x
    drawPixelText(formatTime(state.time), W / 2, 10, {
      scale: 2,
      align: 'center',
      color: '#f0e2c8',
      shadow: '#140a0c',
      shadowX: 1,
      shadowY: 1,
    });

    // Bajas con calavera pixel art 2x
    const killsStr = String(state.kills);
    const killsW = measurePixelText(killsStr, 2);
    const killsRight = HUD_BUTTONS.menu.x - 14;
    drawPixelText(killsStr, killsRight, 10, {
      scale: 2,
      align: 'right',
      color: '#ffd24a',
      shadow: '#140a0c',
      shadowX: 1,
      shadowY: 1,
    });
    const skW = ICONS.skull.width * 2;
    const skH = ICONS.skull.height * 2;
    ctx.drawImage(ICONS.skull, killsRight - killsW - skW - 6, 8, skW, skH);

    // Botones HUD pixel art
    drawHudIconButton(HUD_BUTTONS.menu, ICONS.menu, false);
    drawHudIconButton(HUD_BUTTONS.restart, ICONS.restart, false);
    drawHudIconButton(HUD_BUTTONS.mute, muted ? ICONS.soundOff : ICONS.soundOn, muted);

    // Barra inferior de controles 100% pixel art
    ctx.fillStyle = 'rgba(10, 6, 7, 0.82)';
    ctx.fillRect(0, H - HUD_BOTTOM_H, W, HUD_BOTTOM_H);
    ctx.fillStyle = '#331e21';
    ctx.fillRect(0, H - HUD_BOTTOM_H, W, 1);

    const hint = usedTouch
      ? 'ARRASTRA PARA MOVER   AUTO-DISPARO'
      : (W < 480
        ? 'WASD: MOVER  M: SONIDO  R: REINICIAR'
        : 'WASD / FLECHAS: MOVER   AUTO-DISPARO   M: SONIDO   R: REINICIAR   ESC: MENU');
    drawPixelText(hint, W / 2, H - HUD_BOTTOM_H + 7, {
      scale: 1,
      align: 'center',
      color: '#c2b19f',
      shadow: '#0c0506',
      shadowX: 1,
      shadowY: 1,
    });
  }

  function drawMenu() {
    ctx.drawImage(floorCanvas, 0, 0);

    ctx.fillStyle = 'rgba(10, 4, 6, 0.42)';
    ctx.fillRect(0, 0, W, H);

    for (const em of ui.embers) {
      ctx.fillStyle = em.color;
      ctx.fillRect(Math.round(em.x), Math.round(em.y), em.size, em.size);
    }

    // Marco pixel art
    ctx.fillStyle = '#3c2126';
    ctx.fillRect(8, 8, W - 16, 2);
    ctx.fillRect(8, H - 10, W - 16, 2);
    ctx.fillRect(8, 8, 2, H - 16);
    ctx.fillRect(W - 10, 8, 2, H - 16);
    ctx.fillStyle = '#b0282a';
    ctx.fillRect(8, 8, 12, 3);
    ctx.fillRect(8, 8, 3, 12);
    ctx.fillRect(W - 20, 8, 12, 3);
    ctx.fillRect(W - 11, 8, 3, 12);
    ctx.fillRect(8, H - 11, 12, 3);
    ctx.fillRect(8, H - 20, 3, 12);
    ctx.fillRect(W - 20, H - 11, 12, 3);
    ctx.fillRect(W - 11, H - 20, 3, 12);

    drawHudIconButton(HUD_BUTTONS.mute, muted ? ICONS.soundOff : ICONS.soundOn, muted);

    // Sprites decorativos grandes (3x)
    const decoScale = W < 480 ? 2 : 3;
    const bobHero = Math.round(Math.sin(ui.menuTime * 3.5) * 2);
    const bobImp = Math.round(Math.sin(ui.menuTime * 4.2 + 1.2) * 2);
    const bobBug = Math.round(Math.sin(ui.menuTime * 5.6 + 2.4) * 2);
    const heroFrame = 1 + (Math.floor(ui.menuTime * 5) % 2);
    const sideY = MENU_START_BTN.y + MENU_START_BTN.h / 2 + 8;

    drawSprite(SPRITES.hero, heroFrame, Math.round(W * 0.16), sideY + bobHero, 1, false, decoScale);
    drawSprite(SPRITES.imp, Math.floor(ui.menuTime * 4.5), Math.round(W * 0.81), sideY - 14 + bobImp, -1, false, decoScale);
    drawSprite(SPRITES.bug, Math.floor(ui.menuTime * 7), Math.round(W * 0.88), sideY + 34 + bobBug, -1, false, decoScale);

    // Título pixel art "DEMONIOS"
    const titleScale = W < 440 ? 4 : 6;
    const titleY = Math.max(24, MENU_START_BTN.y - 126);
    const titleGradient = [
      '#ffe885',
      '#ffc13b',
      '#f27424',
      '#e03c28',
      '#c42324',
      '#94161a',
      '#630d12',
    ];
    drawPixelText('DEMONIOS', W / 2, titleY, {
      scale: titleScale,
      align: 'center',
      color: titleGradient,
      outline: '#1a0608',
      shadow: '#090203',
      shadowX: 4,
      shadowY: 5,
    });

    const sepY = titleY + titleScale * 7 + 14;
    const sepW = Math.min(300, W - 120);
    ctx.fillStyle = '#5c191c';
    ctx.fillRect(Math.round((W - sepW) / 2), sepY, sepW, 3);
    ctx.fillStyle = '#ffd24a';
    ctx.fillRect(Math.round(W / 2 - 34), sepY, 68, 3);

    drawPixelText('PIXEL SURVIVOR', W / 2, sepY + 14, {
      scale: 2,
      align: 'center',
      color: '#e9dcc4',
      shadow: '#120507',
      shadowX: 2,
      shadowY: 2,
    });

    // Botón INICIAR
    const btnState = drawPixelButton(MENU_START_BTN, 'primary');

    const pulse = Math.round(Math.sin(ui.menuTime * 7) * 3);
    const arrowCol = btnState.hovered ? '#ffd24a' : '#e0583c';
    const arrowY = MENU_START_BTN.y + Math.floor((MENU_START_BTN.h - 14) / 2) + btnState.yOff;
    drawPixelText('>', MENU_START_BTN.x - 22 + pulse, arrowY, {
      scale: 2,
      color: arrowCol,
      shadow: '#140709',
      shadowX: 2,
      shadowY: 2,
    });
    drawPixelText('<', MENU_START_BTN.x + MENU_START_BTN.w + 12 - pulse, arrowY, {
      scale: 2,
      color: arrowCol,
      shadow: '#140709',
      shadowX: 2,
      shadowY: 2,
    });

    const blinkHint = Math.floor(ui.menuTime * 2.2) % 2 === 0;
    drawPixelText('ENTER / ESPACIO / CLIC', W / 2, MENU_START_BTN.y + MENU_START_BTN.h + 16, {
      scale: 2,
      align: 'center',
      color: blinkHint ? '#d9c2a3' : '#8a7665',
      shadow: '#120507',
      shadowX: 1,
      shadowY: 1,
    });

    // Panel inferior de controles
    const panelH = 48;
    const panelY = H - panelH - 18;
    ctx.fillStyle = 'rgba(12, 6, 8, 0.82)';
    ctx.fillRect(24, panelY, W - 48, panelH);
    ctx.fillStyle = '#3c2226';
    ctx.fillRect(24, panelY, W - 48, 2);
    ctx.fillRect(24, panelY + panelH - 2, W - 48, 2);

    drawPixelText('WASD / FLECHAS: MOVER   AUTO-DISPARO', W / 2, panelY + 10, {
      scale: W < 480 ? 1 : 2,
      align: 'center',
      color: '#e9dcc4',
      shadow: '#0c0506',
      shadowX: 1,
      shadowY: 1,
    });

    const muteLabel = muted ? 'M: SONIDO [OFF]' : 'M: SONIDO [ON]';
    drawPixelText(muteLabel, W / 2, panelY + 31, {
      scale: 1,
      align: 'center',
      color: muted ? '#e04838' : '#a8c98a',
      shadow: '#0c0506',
      shadowX: 1,
      shadowY: 1,
    });
  }

  function drawGameOver() {
    ctx.fillStyle = 'rgba(10, 4, 5, 0.78)';
    ctx.fillRect(0, 0, W, H);

    const bw = Math.min(460, W - 40);
    const bh = 236;
    const bx = Math.round((W - bw) / 2);
    const by = Math.round((H - bh) / 2);

    ctx.fillStyle = '#180e10';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#6b282c';
    ctx.fillRect(bx, by, bw, 3);
    ctx.fillRect(bx, by + bh - 3, bw, 3);
    ctx.fillRect(bx, by, 3, bh);
    ctx.fillRect(bx + bw - 3, by, 3, bh);

    const deadGradient = [
      '#ff9c59',
      '#f05a35',
      '#e03c28',
      '#cc2624',
      '#a81b1e',
      '#821216',
      '#590b0f',
    ];
    drawPixelText('HAS MUERTO', W / 2, by + 24, {
      scale: W < 440 ? 3 : 4,
      align: 'center',
      color: deadGradient,
      outline: '#140608',
      shadow: '#080203',
      shadowX: 3,
      shadowY: 3,
    });

    drawPixelText(`BICHOS ELIMINADOS: ${state.kills}`, W / 2, by + 84, {
      scale: 2,
      align: 'center',
      color: '#ffd24a',
      shadow: '#0e0506',
      shadowX: 1,
      shadowY: 1,
    });

    drawPixelText(`TIEMPO: ${formatTime(state.time)}`, W / 2, by + 112, {
      scale: 2,
      align: 'center',
      color: '#e9dcc4',
      shadow: '#0e0506',
      shadowX: 1,
      shadowY: 1,
    });

    drawPixelButton(GAMEOVER_RETRY_BTN, 'primary');
    drawPixelButton(GAMEOVER_MENU_BTN, 'secondary');

    drawPixelText('R / ENTER: REINICIAR   ESC: MENU', W / 2, by + bh - 24, {
      scale: 1,
      align: 'center',
      color: '#b8a694',
      shadow: '#0e0506',
      shadowX: 1,
      shadowY: 1,
    });
  }

  function render() {
    ctx.setTransform(S, 0, 0, S, 0, 0);
    ctx.imageSmoothingEnabled = false;

    if (state.screen === 'menu') {
      drawMenu();
      return;
    }

    ctx.drawImage(floorCanvas, 0, 0);

    for (const pt of state.particles) {
      const ratio = pt.life / pt.maxLife;
      const sz = Math.max(1, Math.round(pt.size * (0.4 + 0.6 * ratio)));
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x - sz / 2), Math.round(pt.y - sz / 2), sz, sz);
    }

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
    drawTouchStick();
    drawHud();

    if (state.screen === 'gameOver') {
      drawGameOver();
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

  resizeCanvas();
  initMenuEmbers();
  resetGame('menu');
  requestAnimationFrame(loop);
})();
