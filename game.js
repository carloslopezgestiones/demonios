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
  const HERO_SCALE = 1.4; // ~30% más pequeño que 2x (31x34)
  const WORLD_W = 3712;   // Isla el doble de ancha (~16 pantallas)
  const WORLD_H = 1024;
  const ISLAND_PAD = 24;
  const MAX_ENEMIES = 38;
  const MAX_PARTICLES = 120;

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

  const TEXT_CACHE = new Map();
  const TEXT_CACHE_MAX = 360;

  function drawPixelText(text, x, y, opts = {}) {
    const str = String(text).toUpperCase();
    if (!str.length) return;
    const scale = Math.max(1, Math.round(opts.scale || 1));
    const spacing = opts.spacing !== undefined ? opts.spacing : 1;
    const color = opts.color || '#e9dcc4';
    const align = opts.align || 'left';
    const totalW = measurePixelText(str, scale, spacing);

    let startX = Math.round(x);
    if (align === 'center') startX = Math.round(x - totalW / 2);
    else if (align === 'right') startX = Math.round(x - totalW);
    const startY = Math.round(y);

    const outline = opts.outline || '';
    const shadow = opts.shadow || '';
    const sx = shadow ? (opts.shadowX !== undefined ? opts.shadowX : scale) : 0;
    const sy = shadow ? (opts.shadowY !== undefined ? opts.shadowY : scale) : 0;
    const colorKey = Array.isArray(color) ? color.join(',') : color;
    const cacheKey = `${str}|${scale}|${spacing}|${colorKey}|${outline}|${shadow}|${sx},${sy}`;

    let entry = TEXT_CACHE.get(cacheKey);
    if (!entry) {
      const o = outline ? Math.max(1, Math.floor(scale / 2)) : 0;
      const padL = Math.max(o, sx < 0 ? -sx : 0);
      const padT = Math.max(o, sy < 0 ? -sy : 0);
      const padR = Math.max(o, sx > 0 ? sx : 0);
      const padB = Math.max(o, sy > 0 ? sy : 0);
      const cw = Math.max(1, totalW + padL + padR);
      const ch = Math.max(1, 7 * scale + padT + padB);

      const off = document.createElement('canvas');
      off.width = cw;
      off.height = ch;
      const g = off.getContext('2d');

      const paintPass = (ox, oy, fill) => {
        let cx = padL + ox;
        for (let i = 0; i < str.length; i++) {
          const chChar = str[i];
          if (chChar === ' ') {
            cx += (3 + spacing) * scale;
            continue;
          }
          const glyph = PIXEL_FONT[chChar] || PIXEL_FONT[' '];
          for (let row = 0; row < 7; row++) {
            const line = glyph[row];
            g.fillStyle = Array.isArray(fill) ? fill[row] : fill;
            for (let col = 0; col < 5; col++) {
              if (line[col] === '1') {
                g.fillRect(cx + col * scale, padT + oy + row * scale, scale, scale);
              }
            }
          }
          cx += (5 + spacing) * scale;
        }
      };

      if (outline) {
        paintPass(-o, 0, outline);
        paintPass(o, 0, outline);
        paintPass(0, -o, outline);
        paintPass(0, o, outline);
      }
      if (shadow) {
        paintPass(sx, sy, shadow);
      }
      paintPass(0, 0, color);

      if (TEXT_CACHE.size >= TEXT_CACHE_MAX) {
        const oldestKey = TEXT_CACHE.keys().next().value;
        TEXT_CACHE.delete(oldestKey);
      }
      entry = { canvas: off, padL, padT };
      TEXT_CACHE.set(cacheKey, entry);
    }

    ctx.drawImage(entry.canvas, startX - entry.padL, startY - entry.padT);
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
    pause: [
      '.MM...MM.',
      '.MM...MM.',
      '.MM...MM.',
      '.MM...MM.',
      '.MM...MM.',
      '.MM...MM.',
      '.MM...MM.',
      '.MM...MM.',
    ],
    play: [
      '.MM......',
      '.MMMM....',
      '.MMMMMM..',
      '.MMMMMMMM',
      '.MMMMMMMM',
      '.MMMMMM..',
      '.MMMM....',
      '.MM......',
    ],
    gemSmall: [
      '.....kkkkk.....',
      '....kcCCCck....',
      '...kcCcccCck...',
      '..kccCcccCcck..',
      '..kcccccccccK..',
      '...kcccccccK...',
      '....kcccccK....',
      '.....kcccK.....',
      '......kck......',
      '.......k.......',
      '...............',
      '...............',
      '...............',
      '...............',
      '...............',
    ],
    gemMed: [
      '....kkkkkkk....',
      '...kvVVVVVvk...',
      '..kvVvvvvvVvk..',
      '.kvvVvvvvvVvvk.',
      '.kvvvvvvvvvvvK.',
      '.kvvnnnnnnnvvK.',
      '..kvvnnnnnvvK..',
      '...kvvnnnvvK...',
      '....kvvnvvK....',
      '.....kvvvK.....',
      '......kvK......',
      '.......k.......',
      '...............',
      '...............',
      '...............',
    ],
    gemBig: [
      '....kkkkkkk....',
      '...kRYYYYYRk...',
      '..kRYRRRRRYRk..',
      '.kRYRYYYYRYRRk.',
      'kRYRRYYYYRRYRRk',
      'kRRRRRRRRRRRRRk',
      'kRRrrrrrrrrrRRk',
      '.kRRrrrrrrrRRk.',
      '..kRRrrrrrRRk..',
      '...kRRrrrRRk...',
      '....kRRrRRk....',
      '.....kRRRk.....',
      '......kRk......',
      '.......k.......',
      '...............',
    ],
    nuke: [
      '.....kkkkk.....',
      '....kccYcck....',
      '...kccYYYcck...',
      '...kkkkkkkkk...',
      '..kwwMMMMMwwk..',
      '..kwyyyyyyywk..',
      '..kwykkykkywk..',
      '..kwyykkkyywk..',
      '..kwykkykkywk..',
      '..kwyyyyyyywk..',
      '..kwwmmmmmwwk..',
      '...kwwmmmwwk...',
      '..kkwwmmmwwkk..',
      '.kwwkkwwwkkwwk.',
      '.kkkkk...kkkkk.',
    ],
    freeze: [
      '......kkk......',
      '......kVk......',
      '..kk..kvk..kk..',
      '.kVk.kVVVk.kVk.',
      '..kvkkVnvkkvk..',
      '...kVVnnnVVk...',
      'kk.kVnVVVnVk.kk',
      'kVVVnVVVVVnVVVk',
      'kk.kVnVVVnVk.kk',
      '...kVVnnnVVk...',
      '..kvkkVnvkkvk..',
      '.kVk.kVVVk.kVk.',
      '..kk..kvk..kk..',
      '......kVk......',
      '......kkk......',
    ],
    invis: [
      '....kkkkkkk....',
      '...kqqqqqqqk...',
      '..kqPPPPPPPqk..',
      '.kqPPqqqqqPPqk.',
      '.kqPqkkPkkqPqk.',
      '.kqPqkkPkkqPqk.',
      '.kqPPPPPPPPPqk.',
      '.kqPPqPPPqPPqk.',
      '.kqPPqqqqqPPqk.',
      '.kqPPPPPPPPPqk.',
      '.kquuPPPPPuuqk.',
      '.kquPquPuPqPuk.',
      '.kk.kk.k.kk.kk.',
      '...............',
      '...............',
    ],
    gemini: [
      '....kk...kk....',
      '...kGGk.kVVk...',
      '..kGVVGkVvvVk..',
      '..kggggkvvvvk..',
      '...kddk..knk...',
      '..kGGGGkVVVVk..',
      '.kggGGgkVvvvVk.',
      '.kgggggkvvvvvk.',
      '..kdddk..knnk..',
      '..kgggk..kvvk..',
      '..kdddk..knnk..',
      '..kKKKk..kKKk..',
      '..kkkk....kkk..',
      '...............',
      '...............',
    ],
    horse: [
      '........kk.....',
      '.......kSkk....',
      '......kssSkk...',
      '.....kssssSSk..',
      '....ksskssSSSk.',
      '....kssssssSSk.',
      '...ksssssssskk.',
      '..kSssssssSk...',
      '..kSSssssSk....',
      '..kSSsssSk.....',
      '..kSSsssSk.....',
      '..kSSssSSk.....',
      '..kSSssSSk.....',
      '..kkkkkkkk.....',
      '...............',
    ],
    giant: [
      '....kkkkkkk....',
      '..kkRRRRRRRkk..',
      '.kRRYYRRRYYRRk.',
      '.kRYYYYRYYYYRk.',
      'kRRRYYRRRYYRRRk',
      'kRRRRRRRRRRRRRk',
      'kRRYYRRRRRYYRRk',
      '.kkkkkkkkkkkkk.',
      '...kbbbbbbbk...',
      '...kbkbbkbkk...',
      '...kbbbbbbbk...',
      '...kBBbbbBBk...',
      '....kkkkkkk....',
      '...............',
      '...............',
    ],
    magnet: [
      '...............',
      '..kkk.....kkk..',
      '.kRRRk...kRRRk.',
      '.kRMMRk.kRMMRk.',
      '.kRMRRk.kRRMRk.',
      '.kRRRk...kRRRk.',
      '.kRRRk...kRRRk.',
      '.kRRRkkkkkRRRk.',
      '.kRRRRRRRRRRRk.',
      '.kRRRRRRRRRRRk.',
      '..kRRRRRRRRRk..',
      '..kRRRkkkRRRk..',
      '..kMMMk.kMMMk..',
      '..kkkkk.kkkkk..',
      '...............',
    ],
    orbit: [
      '...............',
      '.......k.......',
      '......kyk......',
      '......kyk......',
      '.....kYYYk.....',
      'kkkkkYYYYYkkkkk',
      '.kYYYYYYYYYYYk.',
      '..kYYYYYYYYYk..',
      '...kYYYYYYYk...',
      '...kYYYYYYYk...',
      '..kYYYYkYYYYk..',
      '..kYYYk.kYYYk..',
      '.kYYYk...kYYYk.',
      '.kYk.......kYk.',
      '.kk.........kk.',
    ],
    turret: [
      '...............',
      '....kkkkkkk....',
      '...kmmmmmmmk...',
      '..kmMMMMMMMmk..',
      '..kmMkkkkkMmk..',
      '..kmMkYYYkMmk..',
      '..kmMkkkkkMmk..',
      '..kmMMMMMMMmk..',
      '...kmmmmmmmk...',
      '....kkkkkkk....',
      '.......k.......',
      '.......k.......',
      '......kkk......',
      '.....kkkkk.....',
      '...............',
    ],
    homing: [
      '...............',
      '.......kk......',
      '......kRRk.....',
      '.....kRRRk.....',
      '....kRRRRk.....',
      '....kRRRRRk....',
      '...kRRRRRRk....',
      '...kRRRRRkk....',
      '...kYYYYYk.....',
      '...kYkkkYk.....',
      '..kYYkkkYYk....',
      '..kYk...kYk....',
      '..kk.....kk....',
      '...............',
      '...............',
    ],
    flame: [
      '...............',
      '.......k.......',
      '......kyk......',
      '.....kyYk......',
      '....kyYYyk.....',
      '...kyYYYYyk....',
      '...kyYhhYyk....',
      '..kyYYhhYYyk...',
      '..kyYhhhhYyk...',
      '.kyYYhhhhYYyk..',
      '.kyYhhhhhhYyk..',
      '.kyYYhhhhYYyk..',
      '..kyYYhhYYyk...',
      '...kkkkkkkk....',
      '...............',
    ],
    explosive: [
      '...............',
      '.....kkkkk.....',
      '...kkRRRRRkk...',
      '..kRRRRRRRRRk..',
      '.kRRRRkkkRRRRk.',
      '.kRRRkYYYkRRRk.',
      'kRRRkYYYYYkRRRk',
      'kRRRkYYYYYkRRRk',
      'kRRRkYYYYYkRRRk',
      '.kRRRkYYYkRRRk.',
      '.kRRRRkkkRRRRk.',
      '..kRRRRRRRRRk..',
      '...kkRRRRRkk...',
      '.....kkkkk.....',
      '...............',
    ],
    blackhole: [
      '...............',
      '....kkkkkkk....',
      '..kkPPPPPPPkk..',
      '.kPPqqqqqqqPPk.',
      '.kPqqqqqqqqqPk.',
      'kPqqqkkkkkqqqPk',
      'kPqqk.....kqqPk',
      'kPqk...k...kqPk',
      'kPqqk.....kqqPk',
      'kPqqqkkkkkqqqPk',
      '.kPqqqqqqqqqPk.',
      '.kPPqqqqqqqPPk.',
      '..kkPPPPPPPkk..',
      '....kkkkkkk....',
      '...............',
    ],
    fireworks: [
      '...............',
      '...k.......k...',
      '..kyk.....kyk..',
      '..kYk..k..kYk..',
      '...k..kyk..k...',
      '......kYk......',
      '...k..kYk..k...',
      '..kyk.kYk.kyk..',
      '..kYk.kYk.kYk..',
      '...k..kYk..k...',
      '......kYk......',
      '.....kkkkk.....',
      '....kYyYyYk....',
      '.....kkkkk.....',
      '...............',
    ],
    double: [
      '...............',
      '..kkkkkkkkkkk..',
      '..kMMMMMMMMMk..',
      '..kMkkkkkkkMk..',
      '...kMkkkkkMk...',
      '....kMkkkMk....',
      '.....kMkMk.....',
      '......kMk......',
      '.....kMkMk.....',
      '....kMkkkMk....',
      '...kMkkkkkMk...',
      '..kMkkkkkkkMk..',
      '..kMMMMMMMMMk..',
      '..kkkkkkkkkkk..',
      '...............',
    ],
    shield: [
      '...............',
      '...kkkkkkkkk...',
      '..kVVVVVVVVVk..',
      '.kVVvVVVVVvVVk.',
      '.kVvVVVVVVVvVk.',
      '.kVVVVVVVVVVVk.',
      '.kVVVVVVVVVVVk.',
      '.kVVVVVVVVVVVk.',
      '..kVVVVVVVVVk..',
      '..kVVVVVVVVVk..',
      '...kVVVVVVVk...',
      '....kVVVVVk....',
      '.....kVVVk.....',
      '......kVk......',
      '.......k.......',
    ],
    ghost: [
      '...............',
      '.....kkkkk.....',
      '...kkMMMMMkk...',
      '..kMMMMMMMMMk..',
      '.kMMkMMMkMMMMk.',
      '.kMkkMMMkkMMMk.',
      '.kMMMMMMMMMMMk.',
      '.kMMMMMMMMMMMk.',
      '.kMMMMMMMMMMMk.',
      '.kMMkMMMMkMMMk.',
      '.kMkkMMMMkkMMk.',
      '.kMMMMMMMMMMMk.',
      '.kMMMMMMMMMMMk.',
      '.kMk.kMk.kMk.k.',
      '.kk..kk..kk..kk',
    ],
    slow: [
      '...............',
      '.....kkkkk.....',
      '...kkMMMMMkk...',
      '..kMMYYYYYMMk..',
      '.kMMYYkkkYYMMk.',
      '.kMYYkkkkkYYMk.',
      '.kMYkkMkMkkYMk.',
      '.kMYkkMkMkkYMk.',
      '.kMYKkkkkkKYMk.',
      '.kMMYYkkkYYMMk.',
      '..kMMYYYYYMMk..',
      '...kkMMMMMkk...',
      '.....kkkkk.....',
      '...............',
      '...............',
    ],
    decoy: [
      '...............',
      '....kkkkkk.....',
      '...kssssssk....',
      '...ksKssKsk....',
      '...kssssssk....',
      '....kRRRRk.....',
      '...kkRRRRkk....',
      '..kRkRRRRkRk...',
      '..kRkRRRRkRk...',
      '..kkkRRRRkkk...',
      '....kRRRRk.....',
      '....kRkkRk.....',
      '....kRkkRk.....',
      '...kkk..kkk....',
      '...............',
    ],
    boxoffice: [
      '...............',
      '..kkkkkkkkkkk..',
      '..kMMMMMMMMMk..',
      '..kMkMkMkMkMk..',
      '..kkkkkkkkkkk..',
      '..kBBBBBBBBBk..',
      '..kBbBbBbBbBk..',
      '..kBbBbBbBbBk..',
      '..kBbBbBbBbBk..',
      '..kBbBbBbBbBk..',
      '..kBbBbBbBbBk..',
      '..kBBBBBBBBBk..',
      '..kkkkkkkkkkk..',
      '...............',
      '...............',
    ],
    vacuum: [
      '...............',
      '......kkkk.....',
      '.....kVVVVk....',
      '....kVvvvvVk...',
      '....kVvvvvVk...',
      '....kVvvvvVk...',
      '...kkVvvvvVk...',
      '..kmmkkkkkkk...',
      '.kmmk..kwwk....',
      '.kMk...kwwk....',
      'kMMk..kwwwwk...',
      'kMMk..kwwwwk...',
      '.kk...kwwwwk...',
      '.......kkkk....',
      '...............',
    ],
  };

  // Caballo pixel art 24x16 (2 frames de galope para montar 20s)
  const HORSE_FRAMES = [
    [
      '................kk......',
      '...............kSkk.....',
      '..............kssSkk....',
      '.............ksskssSk...',
      '..kkk.......ksssssssSk..',
      '.kKKk..kkkkksssssssSkk..',
      'kKKk..ksssssSsssssskk...',
      'kKk..kssSSssssssSSk.....',
      '.kk.kssssSSsssssSk......',
      '....kssSSSSSSSSSSk......',
      '....kSssssssssSSSk......',
      '....kSSk....kSSk........',
      '...kSSk......kSSk.......',
      '..kSSk........kSSk......',
      '..kKKk........kKKk......',
      '..kkk..........kkk......',
    ],
    [
      '........................',
      '................kk......',
      '...............kSkk.....',
      '..............kssSkk....',
      '.kkk.........ksskssSk...',
      'kKKk...kkkkkksssssssSk..',
      'kKk...ksssssSssssssSkk..',
      '.kk..kssSSssssssSSkk....',
      '....kssssSSsssssSk......',
      '....kssSSSSSSSSSSk......',
      '....kSssssssssSSSk......',
      '.....kSSk..kSSk.........',
      '......kSSkkSSk..........',
      '.....kSSk..kSSk.........',
      '.....kKKk..kKKk.........',
      '.....kkk....kkk.........',
    ],
  ];

  function bakeSprite(grid, flipX = false, flashWhite = false, palette = PALETTE) {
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
        const col = palette[ch];
        if (!col) continue;
        g.fillStyle = flashWhite ? '#ffffff' : col;
        g.fillRect(flipX ? w - 1 - x : x, y, 1, 1);
      }
    }
    return c;
  }

  function buildSet(frames, palette = PALETTE) {
    return frames.map((grid) => ({
      right: bakeSprite(grid, false, false, palette),
      left: bakeSprite(grid, true, false, palette),
      rightHit: bakeSprite(grid, false, true, palette),
      leftHit: bakeSprite(grid, true, true, palette),
    }));
  }

  const SPRITES = {
    hero: buildSet(HERO_FRAMES),
    horse: buildSet(HORSE_FRAMES),
  };

  // --- Armas desbloqueables por gemas recogidas (0 / 35 / 85 / 170) ---
  const WEAPONS = [
    { reels: 0, id: 'pistol', name: 'PISTOLA', color: '#ffd24a' },
    { reels: 35, id: 'shotgun', name: 'ESCOPETA', color: '#ff7b1c' },
    { reels: 85, id: 'plasma', name: 'PLASMA DOBLE', color: '#4fd8ff' },
    { reels: 170, id: 'bfg', name: 'BFG ESTELAR', color: '#69ff6b' },
  ];

  function getWeaponForReels(reels) {
    let w = WEAPONS[0];
    for (const candidate of WEAPONS) {
      if (reels >= candidate.reels) w = candidate;
    }
    return w;
  }

  // --- Criaturas pixel art MTG × El Señor de los Anillos (creatures.js) ---
  const CREATURE_ROSTER = window.CREATURE_ROSTER || [];
  const CREATURES_BY_ID = Object.fromEntries(CREATURE_ROSTER.map((c) => [c.id, c]));
  const CREATURE_WAVES = [
    { time: 0, title: 'GOBLINS Y TRASGOS', ids: ['goblin', 'forge_goblin', 'trasgo'] },
    { time: 20, title: 'ORCOS Y HUARGOS', ids: ['orco', 'uruk', 'warg', 'forge_wolf_rider'] },
    { time: 45, title: 'ELFOS, ESPECTROS Y DIABLOS', ids: ['elfo', 'espectro', 'nazgul', 'forge_devil'] },
    { time: 75, title: 'TROLLS Y BESTIAS', ids: ['troll_caverna', 'olog_hai', 'forge_troll', 'ucorno', 'arana'] },
    { time: 110, title: 'DEMONIOS Y HORDA', ids: ['forge_demon', 'forge_demon2', 'uruk', 'nazgul', 'olog_hai', 'forge_troll'] },
  ];
  const BOSS_ORDER = ['shelob', 'guardian', 'fell_beast', 'rey_brujo', 'balrog', 'mumakil'];
  if (typeof window.buildCreatureSprites === 'function') {
    Object.assign(SPRITES, window.buildCreatureSprites());
  }

  // Barril explosivo rojo con franja de peligro (12x15, se dibuja a 2x)
  const BARREL_GRID = [
    '..kkkkkkkk..',
    '.kxooooooxk.',
    '.kRRhRRRrok.',
    'kRRhRRRRrrok',
    'kkkkkkkkkkkk',
    'kyykyykyykyk',
    'kkkkkkkkkkkk',
    'kRRhRRRRrrok',
    'kRRhRRRRrrok',
    'kRRhRRRRrrok',
    'kkkkkkkkkkkk',
    'kRRhRRRRrrok',
    '.kRhRRRRrok.',
    '.kxooooooxk.',
    '..kkkkkkkk..',
  ];

  // Barril de residuos nucleares (verde ácido + franja amarilla)
  const BARREL_TOXIC_GRID = [
    '..kkkkkkkk..',
    '.kddddddddk.',
    '.kGGLGGGGgk.',
    'kGGLGGGGgggk',
    'kkkkkkkkkkkk',
    'kyykyykyykyk',
    'kkkkkkkkkkkk',
    'kGGLGGGGgggk',
    'kGGLGGGGgggk',
    'kGGLGGGGgggk',
    'kkkkkkkkkkkk',
    'kGGLGGGGgggk',
    '.kGLGGGGggk.',
    '.kddddddddk.',
    '..kkkkkkkk..',
  ];

  // Barril de agujero/abismo (oscuro metálico + franja cian/morada)
  const BARREL_PIT_GRID = [
    '..kkkkkkkk..',
    '.kKKKKKKKKk.',
    '.kwwmwwwwKk.',
    'kwwmwwwwKKKk',
    'kkkkkkkkkkkk',
    'kVVkvvkvvkVk',
    'kkkkkkkkkkkk',
    'kwwmwwwwKKKk',
    'kwwmwwwwKKKk',
    'kwwmwwwwKKKk',
    'kkkkkkkkkkkk',
    'kwwmwwwwKKKk',
    '.kwmwwwwKKk.',
    '.kKKKKKKKKk.',
    '..kkkkkkkk..',
  ];

  const ICONS = {
    skull: bakeSprite(ICON_GRIDS.skull),
    soundOn: bakeSprite(ICON_GRIDS.soundOn),
    soundOff: bakeSprite(ICON_GRIDS.soundOff),
    restart: bakeSprite(ICON_GRIDS.restart),
    menu: bakeSprite(ICON_GRIDS.menu),
    pause: bakeSprite(ICON_GRIDS.pause),
    play: bakeSprite(ICON_GRIDS.play),
    gemSmall: bakeSprite(ICON_GRIDS.gemSmall),
    gemMed: bakeSprite(ICON_GRIDS.gemMed),
    gemBig: bakeSprite(ICON_GRIDS.gemBig),
    nuke: bakeSprite(ICON_GRIDS.nuke),
    freeze: bakeSprite(ICON_GRIDS.freeze),
    invis: bakeSprite(ICON_GRIDS.invis),
    gemini: bakeSprite(ICON_GRIDS.gemini),
    horse: bakeSprite(ICON_GRIDS.horse),
    giant: bakeSprite(ICON_GRIDS.giant),
    magnet: bakeSprite(ICON_GRIDS.magnet),
    orbit: bakeSprite(ICON_GRIDS.orbit),
    turret: bakeSprite(ICON_GRIDS.turret),
    homing: bakeSprite(ICON_GRIDS.homing),
    flame: bakeSprite(ICON_GRIDS.flame),
    explosive: bakeSprite(ICON_GRIDS.explosive),
    blackhole: bakeSprite(ICON_GRIDS.blackhole),
    fireworks: bakeSprite(ICON_GRIDS.fireworks),
    double: bakeSprite(ICON_GRIDS.double),
    shield: bakeSprite(ICON_GRIDS.shield),
    ghost: bakeSprite(ICON_GRIDS.ghost),
    slow: bakeSprite(ICON_GRIDS.slow),
    decoy: bakeSprite(ICON_GRIDS.decoy),
    boxoffice: bakeSprite(ICON_GRIDS.boxoffice),
    vacuum: bakeSprite(ICON_GRIDS.vacuum),
    barrel: bakeSprite(BARREL_GRID),
    barrelToxic: bakeSprite(BARREL_TOXIC_GRID),
    barrelPit: bakeSprite(BARREL_PIT_GRID),
    barrelHit: bakeSprite(BARREL_GRID, false, true),
  };

  // --- Isla de ~16 pantallas + mini-muros marrones estilo mazmorra (transitables) ---
  const ISLAND_OBSTACLES = [];

  function generateIslandObstacles() {
    ISLAND_OBSTACLES.length = 0;
    const tile = 32;
    const hash = (a, b, salt) => {
      let n = (a * 374761393 + b * 668265263 + salt * 1442695041) | 0;
      n = (n ^ (n >>> 13)) * 1274126177;
      return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
    };
    const centerX = WORLD_W / 2;
    const centerY = WORLD_H / 2;

    for (let i = 0; i < 130; i++) {
      const shapeRoll = hash(i, 7, 1);
      const w = shapeRoll < 0.55 ? tile : (shapeRoll < 0.8 ? tile * 2 : tile);
      const h = shapeRoll < 0.55 ? tile : (shapeRoll < 0.8 ? tile : tile * 2);
      const cols = Math.floor((WORLD_W - tile * 4) / tile);
      const rows = Math.floor((WORLD_H - tile * 4) / tile);
      const gx = 2 + Math.floor(hash(i, 13, 2) * cols);
      const gy = 2 + Math.floor(hash(i, 19, 3) * rows);
      const x = gx * tile;
      const y = gy * tile;

      // Dejar despejado el centro inicial
      if (Math.hypot(x + w / 2 - centerX, y + h / 2 - centerY) < 120) continue;

      // Evitar solapamiento con otros mini-muros
      let overlaps = false;
      for (const ob of ISLAND_OBSTACLES) {
        if (x < ob.x + ob.w + 16 && x + w + 16 > ob.x && y < ob.y + ob.h + 16 && y + h + 16 > ob.y) {
          overlaps = true;
          break;
        }
      }
      if (!overlaps) {
        ISLAND_OBSTACLES.push({ x, y, w, h, seed: i });
      }
    }
  }

  function drawDungeonMiniWall(g, ob) {
    const { x, y, w, h, seed } = ob;
    const hash = (a, b) => {
      let n = (a * 374761393 + b * 668265263 + seed * 1442695041) | 0;
      n = (n ^ (n >>> 13)) * 1274126177;
      return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
    };

    // Sombra proyectada en el suelo
    g.fillStyle = 'rgba(6, 3, 4, 0.55)';
    g.fillRect(x + 4, y + 5, w, h);

    // Contorno oscuro de piedra
    g.fillStyle = '#1b110d';
    g.fillRect(x, y, w, h);

    // Base marrón mazmorra con textura de ladrillos/bloques
    const brickH = 8;
    const brickW = 16;
    for (let by = 2; by < h - 2; by += brickH) {
      const rowIdx = Math.floor(by / brickH);
      const offset = (rowIdx % 2) * 8;
      for (let bx = 2 - offset; bx < w - 2; bx += brickW) {
        const rx = Math.max(2, bx);
        const rw = Math.min(w - 2, bx + brickW) - rx;
        const rh = Math.min(h - 2, by + brickH) - by;
        if (rw <= 1 || rh <= 1) continue;

        const tone = hash(rx, by);
        g.fillStyle = tone > 0.66 ? '#5e3d2b' : (tone > 0.33 ? '#4f3223' : '#43291d');
        g.fillRect(x + rx, y + by, rw, rh);

        // Luz superior del bloque
        g.fillStyle = tone > 0.5 ? '#754e37' : '#66422e';
        g.fillRect(x + rx, y + by, rw, 1);

        // Mortero oscuro entre ladrillos
        g.fillStyle = '#261711';
        g.fillRect(x + rx, y + by + rh - 1, rw, 1);
        g.fillRect(x + rx + rw - 1, y + by, 1, rh);

        // Mota de desgaste o musgo sutil
        if (hash(rx + 5, by + 9) > 0.72 && rw > 4 && rh > 3) {
          g.fillStyle = hash(rx, by + 3) > 0.5 ? '#352017' : '#7f573e';
          g.fillRect(x + rx + 2, y + by + 2, 2, 1);
        }
      }
    }

    // Bisel superior e izquierdo y sombra inferior del mini-muro
    g.fillStyle = '#855a40';
    g.fillRect(x + 1, y + 1, w - 2, 2);
    g.fillRect(x + 1, y + 1, 2, h - 2);
    g.fillStyle = '#2a1811';
    g.fillRect(x + 1, y + h - 3, w - 2, 2);
    g.fillRect(x + w - 3, y + 1, 2, h - 2);
  }

  // --- Piscinas de ácido verde tóxico (dañan al protagonista y a los bichos que las pisan) ---
  const TOXIC_POOLS = [];

  function generateToxicPools() {
    TOXIC_POOLS.length = 0;
    const hash = (a, b, salt) => {
      let n = (a * 374761393 + b * 668265263 + salt * 1442695041) | 0;
      n = (n ^ (n >>> 13)) * 1274126177;
      return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
    };
    const centerX = WORLD_W / 2;
    const centerY = WORLD_H / 2;
    const target = 16;
    for (let i = 0; i < 500 && TOXIC_POOLS.length < target; i++) {
      const rx = 28 + Math.round(hash(i, 3, 11) * 20);
      const ry = 24 + Math.round(hash(i, 5, 12) * 16);
      const x = Math.round(80 + rx + hash(i, 7, 13) * (WORLD_W - 160 - rx * 2));
      const y = Math.round(80 + ry + hash(i, 9, 14) * (WORLD_H - 160 - ry * 2));
      // Zona inicial despejada
      if (Math.hypot(x - centerX, y - centerY) < 240) continue;
      let blocked = false;
      for (const ob of ISLAND_OBSTACLES) {
        if (x - rx - 20 < ob.x + ob.w && x + rx + 20 > ob.x && y - ry - 20 < ob.y + ob.h && y + ry + 20 > ob.y) {
          blocked = true;
          break;
        }
      }
      if (!blocked) {
        for (const pl of TOXIC_POOLS) {
          if (Math.abs(x - pl.x) < rx + pl.rx + 90 && Math.abs(y - pl.y) < ry + pl.ry + 60) {
            blocked = true;
            break;
          }
        }
      }
      if (!blocked) TOXIC_POOLS.push({ x, y, rx, ry, seed: i });
    }
  }

  // Devuelve la laguna si el punto está dentro del rectángulo redondeado tóxico
  function isInsidePool(x, y, pad = 0) {
    for (let i = 0; i < TOXIC_POOLS.length; i++) {
      const pl = TOXIC_POOLS[i];
      const ax = pl.rx + pad;
      const ay = pl.ry + pad;
      const dx = Math.abs(x - pl.x);
      const dy = Math.abs(y - pl.y);
      if (dx > ax || dy > ay) continue;
      const cr = Math.min(10, ax * 0.35, ay * 0.35);
      const cx = ax - cr;
      const cy = ay - cr;
      if (dx <= cx || dy <= cy) return pl;
      const ex = dx - cx;
      const ey = dy - cy;
      if (ex * ex + ey * ey <= cr * cr) return pl;
    }
    return null;
  }

  function fillPixelRoundedRect(g, cx, cy, rx, ry, cr, color) {
    rx = Math.max(2, Math.round(rx));
    ry = Math.max(2, Math.round(ry));
    cr = Math.max(0, Math.min(Math.round(cr), rx - 1, ry - 1));
    g.fillStyle = color;
    const x0 = Math.round(cx - rx);
    const y0 = Math.round(cy - ry);
    const w = rx * 2;
    const h = ry * 2;
    if (cr <= 1) {
      g.fillRect(x0, y0, w, h);
      return;
    }
    // Centro sin esquinas
    g.fillRect(x0, y0 + cr, w, h - cr * 2);
    g.fillRect(x0 + cr, y0, w - cr * 2, h);
    // Esquinas redondeadas en píxeles de 2x2
    for (let dy = 0; dy < cr; dy += 2) {
      const t = (cr - dy - 1) / cr;
      const inset = Math.round((cr - cr * Math.sqrt(Math.max(0, 1 - t * t))) / 2) * 2;
      g.fillRect(x0 + inset, y0 + dy, w - inset * 2, 2);
      g.fillRect(x0 + inset, y0 + h - dy - 2, w - inset * 2, 2);
    }
  }

  function paintToxicPool(g, pl) {
    const { x, y, rx, ry, seed } = pl;
    const hash = (a, b) => {
      let n = (a * 374761393 + b * 668265263 + seed * 1442695041) | 0;
      n = (n ^ (n >>> 13)) * 1274126177;
      return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
    };
    const cr = 10;
    fillPixelRoundedRect(g, x + 3, y + 4, rx + 5, ry + 4, cr + 2, 'rgba(6, 3, 4, 0.5)'); // sombra
    fillPixelRoundedRect(g, x, y, rx + 5, ry + 4, cr + 2, '#1d2a12');                   // borde oscuro
    fillPixelRoundedRect(g, x, y, rx + 3, ry + 2, cr + 1, '#3b5a1c');                   // lodo del borde
    fillPixelRoundedRect(g, x, y, rx, ry, cr, '#2f9e1f');                               // ácido
    fillPixelRoundedRect(g, x, y + 2, rx * 0.78, ry * 0.72, cr * 0.7, '#227a17');       // profundidad
    fillPixelRoundedRect(g, x - rx * 0.08, y + 3, rx * 0.48, ry * 0.42, cr * 0.5, '#1a5e12');
    fillPixelRoundedRect(g, x - rx * 0.34, y - ry * 0.52, rx * 0.36, Math.max(2, ry * 0.14), 2, '#6fe83a'); // reflejo
    // Burbujas fijas y destellos
    for (let i = 0; i < 6; i++) {
      const bx = Math.round(x + (hash(i, 1) * 2 - 1) * rx * 0.7);
      const by = Math.round(y + (hash(i, 2) * 2 - 1) * ry * 0.65);
      const sz = hash(i, 3) < 0.4 ? 3 : 2;
      g.fillStyle = '#9dff5e';
      g.fillRect(bx, by, sz, sz);
      g.fillStyle = '#e6ffc8';
      g.fillRect(bx, by, 1, 1);
    }
    // Huesecillo en la orilla
    const boneX = Math.round(x + rx * (hash(9, 4) < 0.5 ? -0.75 : 0.58));
    const boneY = Math.round(y + ry * 0.62);
    g.fillStyle = '#e8dcc0';
    g.fillRect(boneX, boneY, 6, 2);
    g.fillRect(boneX - 1, boneY - 1, 2, 2);
    g.fillRect(boneX - 1, boneY + 1, 2, 2);
    g.fillRect(boneX + 5, boneY - 1, 2, 2);
    g.fillRect(boneX + 5, boneY + 1, 2, 2);
  }

  // --- Círculos con pinchos giratorios (dañan y hacen rebotar a los bichos que se acercan) ---
  const SPIKED_WHEELS = [];

  function generateSpikedWheels() {
    SPIKED_WHEELS.length = 0;
    const hash = (a, b, salt) => {
      let n = (a * 374761393 + b * 668265263 + salt * 1442695041) | 0;
      n = (n ^ (n >>> 13)) * 1274126177;
      return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
    };
    const centerX = WORLD_W / 2;
    const centerY = WORLD_H / 2;
    const target = 12;
    for (let i = 0; i < 400 && SPIKED_WHEELS.length < target; i++) {
      const r = 18;
      const x = Math.round(90 + hash(i, 11, 21) * (WORLD_W - 180));
      const y = Math.round(90 + hash(i, 17, 22) * (WORLD_H - 180));
      if (Math.hypot(x - centerX, y - centerY) < 220) continue;
      if (isInsidePool(x, y, r + 14)) continue;
      let blocked = false;
      for (const ob of ISLAND_OBSTACLES) {
        if (x - r - 18 < ob.x + ob.w && x + r + 18 > ob.x && y - r - 18 < ob.y + ob.h && y + r + 18 > ob.y) {
          blocked = true;
          break;
        }
      }
      if (!blocked) {
        for (const wh of SPIKED_WHEELS) {
          if (Math.hypot(x - wh.x, y - wh.y) < 180) { blocked = true; break; }
        }
      }
      if (!blocked) {
        SPIKED_WHEELS.push({
          x,
          y,
          r,
          dir: hash(i, 23, 24) < 0.5 ? 1 : -1,
          speed: 3.6 + hash(i, 29, 25) * 2.2,
          seed: i,
        });
      }
    }
  }

  let islandCanvas = null;

  function buildIslandCanvas() {
    generateIslandObstacles();
    generateToxicPools();
    generateSpikedWheels();
    const fc = document.createElement('canvas');
    fc.width = WORLD_W;
    fc.height = WORLD_H;
    const g = fc.getContext('2d');

    const tile = 32;
    const hash = (tx, ty, salt) => {
      let n = (tx * 374761393 + ty * 668265263 + salt * 1442695041) | 0;
      n = (n ^ (n >>> 13)) * 1274126177;
      return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
    };

    for (let ty = 0; ty < Math.ceil(WORLD_H / tile); ty++) {
      for (let tx = 0; tx < Math.ceil(WORLD_W / tile); tx++) {
        const x = tx * tile;
        const y = ty * tile;
        const alt = (tx + ty) % 2 === 0;
        const tone = hash(tx, ty, 1);

        if (alt) {
          g.fillStyle = tone > 0.65 ? '#23191c' : '#1f1619';
        } else {
          g.fillStyle = tone > 0.65 ? '#1b1316' : '#181113';
        }
        g.fillRect(x, y, tile, tile);

        g.fillStyle = alt ? '#2c1f23' : '#24191d';
        g.fillRect(x + 1, y + 1, tile - 2, 1);
        g.fillRect(x + 1, y + 1, 1, tile - 2);

        g.fillStyle = '#110b0d';
        g.fillRect(x, y + tile - 1, tile, 1);
        g.fillRect(x + tile - 1, y, 1, tile);

        for (let s = 0; s < 3; s++) {
          const sx = x + 3 + Math.floor(hash(tx, ty, 10 + s * 2) * (tile - 6));
          const sy = y + 3 + Math.floor(hash(tx, ty, 11 + s * 2) * (tile - 6));
          g.fillStyle = s === 0 ? '#2d2024' : '#140d10';
          g.fillRect(sx, sy, 2, 1);
        }

        if (hash(tx, ty, 30) > 0.72) {
          g.fillStyle = '#302226';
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

    // Borde de piedra/acantilado alrededor de toda la isla
    g.fillStyle = '#3d2820';
    g.fillRect(0, 0, WORLD_W, 10);
    g.fillRect(0, WORLD_H - 10, WORLD_W, 10);
    g.fillRect(0, 0, 10, WORLD_H);
    g.fillRect(WORLD_W - 10, 0, 10, WORLD_H);

    g.fillStyle = '#634333';
    g.fillRect(2, 2, WORLD_W - 4, 3);
    g.fillRect(2, 2, 3, WORLD_H - 4);
    g.fillStyle = '#1a100c';
    g.fillRect(0, 0, WORLD_W, 2);
    g.fillRect(0, WORLD_H - 2, WORLD_W, 2);
    g.fillRect(0, 0, 2, WORLD_H);
    g.fillRect(WORLD_W - 2, 0, 2, WORLD_H);

    // Piscinas de ácido verde tóxico
    for (const pl of TOXIC_POOLS) {
      paintToxicPool(g, pl);
    }

    // Pintar mini-muros marrones estilo mazmorra sobre la isla (el jugador puede caminar por encima)
    for (const ob of ISLAND_OBSTACLES) {
      drawDungeonMiniWall(g, ob);
    }

    return fc;
  }

  islandCanvas = buildIslandCanvas();

  // Rejilla espacial 128x128 para colisiones O(1) contra los 130 muros (en vez de O(N*130) cada frame)
  const WALL_CELL = 128;
  const WALL_COLS = Math.ceil(WORLD_W / WALL_CELL);
  const WALL_ROWS = Math.ceil(WORLD_H / WALL_CELL);
  const WALL_GRID = new Array(WALL_COLS * WALL_ROWS);
  for (let i = 0; i < WALL_GRID.length; i++) WALL_GRID[i] = [];
  for (const ob of ISLAND_OBSTACLES) {
    const c0 = Math.max(0, Math.floor(ob.x / WALL_CELL));
    const c1 = Math.min(WALL_COLS - 1, Math.floor((ob.x + ob.w) / WALL_CELL));
    const r0 = Math.max(0, Math.floor(ob.y / WALL_CELL));
    const r1 = Math.min(WALL_ROWS - 1, Math.floor((ob.y + ob.h) / WALL_CELL));
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        WALL_GRID[r * WALL_COLS + c].push(ob);
      }
    }
  }

  function isInsideWall(x, y, pad = 12) {
    const c0 = Math.max(0, Math.floor((x - pad) / WALL_CELL));
    const c1 = Math.min(WALL_COLS - 1, Math.floor((x + pad) / WALL_CELL));
    const r0 = Math.max(0, Math.floor((y - pad) / WALL_CELL));
    const r1 = Math.min(WALL_ROWS - 1, Math.floor((y + pad) / WALL_CELL));
    for (let r = r0; r <= r1; r++) {
      const rowOff = r * WALL_COLS;
      for (let c = c0; c <= c1; c++) {
        const cell = WALL_GRID[rowOff + c];
        for (let k = 0; k < cell.length; k++) {
          const ob = cell[k];
          if (x + pad > ob.x && x - pad < ob.x + ob.w && y + pad > ob.y && y - pad < ob.y + ob.h) {
            return true;
          }
        }
      }
    }
    return false;
  }

  function resolveWallCollisions(entity, radius) {
    const c0 = Math.max(0, Math.floor((entity.x - radius) / WALL_CELL));
    const c1 = Math.min(WALL_COLS - 1, Math.floor((entity.x + radius) / WALL_CELL));
    const r0 = Math.max(0, Math.floor((entity.y - radius) / WALL_CELL));
    const r1 = Math.min(WALL_ROWS - 1, Math.floor((entity.y + radius) / WALL_CELL));
    const rSq = radius * radius;
    for (let r = r0; r <= r1; r++) {
      const rowOff = r * WALL_COLS;
      for (let c = c0; c <= c1; c++) {
        const cell = WALL_GRID[rowOff + c];
        for (let k = 0; k < cell.length; k++) {
          const ob = cell[k];
          const nearestX = Math.max(ob.x, Math.min(entity.x, ob.x + ob.w));
          const nearestY = Math.max(ob.y, Math.min(entity.y, ob.y + ob.h));
          const dx = entity.x - nearestX;
          const dy = entity.y - nearestY;
          const distSq = dx * dx + dy * dy;
          if (distSq < rSq) {
            const dist = Math.sqrt(distSq);
            if (dist > 0.0001) {
              const push = radius - dist;
              entity.x += (dx / dist) * push;
              entity.y += (dy / dist) * push;
            } else {
              // Centro exactamente dentro del bloque: empujar hacia el borde más cercano
              const left = entity.x - ob.x;
              const right = ob.x + ob.w - entity.x;
              const top = entity.y - ob.y;
              const bottom = ob.y + ob.h - entity.y;
              const m = Math.min(left, right, top, bottom);
              if (m === left) entity.x = ob.x - radius;
              else if (m === right) entity.x = ob.x + ob.w + radius;
              else if (m === top) entity.y = ob.y - radius;
              else entity.y = ob.y + ob.h + radius;
            }
          }
        }
      }
    }
    entity.x = Math.max(ISLAND_PAD, Math.min(WORLD_W - ISLAND_PAD, entity.x));
    entity.y = Math.max(ISLAND_PAD, Math.min(WORLD_H - ISLAND_PAD, entity.y));
  }

  // --- Layout dinámico de botones pixel art (se recalcula en cada resize) ---
  const MENU_START_BTN = { id: 'start', label: 'INICIAR', x: 0, y: 0, w: 224, h: 54, scale: 3 };
  const PAUSE_RESUME_BTN = { id: 'resume', label: 'CONTINUAR', x: 0, y: 0, w: 204, h: 44, scale: 2 };
  const GAMEOVER_RETRY_BTN = { id: 'retry', label: 'REINICIAR', x: 0, y: 0, w: 180, h: 44, scale: 2 };
  const GAMEOVER_MENU_BTN = { id: 'menu', label: 'MENU', x: 0, y: 0, w: 150, h: 44, scale: 2 };
  const HUD_BUTTONS = {
    pause: { id: 'hud_pause', x: 0, y: 5, w: 24, h: 24 },
    menu: { id: 'hud_menu', x: 0, y: 5, w: 24, h: 24 },
    restart: { id: 'hud_restart', x: 0, y: 5, w: 24, h: 24 },
    mute: { id: 'hud_mute', x: 0, y: 5, w: 24, h: 24 },
  };

  function updateLayout() {
    HUD_BUTTONS.mute.x = W - 30;
    HUD_BUTTONS.restart.x = W - 58;
    HUD_BUTTONS.menu.x = W - 86;
    HUD_BUTTONS.pause.x = W - 114;

    const compact = W < 440;
    MENU_START_BTN.scale = compact ? 2 : 3;
    MENU_START_BTN.w = compact ? 168 : 224;
    MENU_START_BTN.h = compact ? 44 : 54;
    MENU_START_BTN.x = Math.round((W - MENU_START_BTN.w) / 2);
    MENU_START_BTN.y = Math.round(H * 0.5 - MENU_START_BTN.h / 2 + 12);

    PAUSE_RESUME_BTN.w = compact ? 168 : 204;
    PAUSE_RESUME_BTN.h = compact ? 38 : 44;
    PAUSE_RESUME_BTN.x = Math.round((W - PAUSE_RESUME_BTN.w) / 2);
    PAUSE_RESUME_BTN.y = Math.round(H / 2 - 6);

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
    const cssW = Math.max(1, window.innerWidth || 640);
    const cssH = Math.max(1, window.innerHeight || 360);

    // El canvas usa directamente la resolución lógica pixel art (~560x320+) y la GPU lo escala con image-rendering: pixelated.
    // Esto reduce entre 9x y 25x los píxeles rellenados por frame frente a renderizar a resolución Retina/4K en CPU.
    const cssScale = Math.max(1, Math.floor(Math.min(cssW / 560, cssH / 320)));
    S = 1;
    W = Math.ceil(cssW / cssScale);
    H = Math.ceil(cssH / cssScale);

    canvas.width = W;
    canvas.height = H;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;

    updateLayout();

    if (state && state.player) {
      state.player.x = Math.max(ISLAND_PAD, Math.min(WORLD_W - ISLAND_PAD, state.player.x));
      state.player.y = Math.max(ISLAND_PAD, Math.min(WORLD_H - ISLAND_PAD, state.player.y));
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
    if (state.screen === 'paused') return [PAUSE_RESUME_BTN, HUD_BUTTONS.pause, HUD_BUTTONS.menu, HUD_BUTTONS.restart, HUD_BUTTONS.mute];
    if (state.screen === 'gameOver') return [GAMEOVER_RETRY_BTN, GAMEOVER_MENU_BTN, HUD_BUTTONS.mute];
    return [HUD_BUTTONS.pause, HUD_BUTTONS.menu, HUD_BUTTONS.restart, HUD_BUTTONS.mute];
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

  // --- Audio retro mínimo (Web Audio API) + música de fondo suave ---
  let audioCtx = null;
  let muted = false;
  let musicTimer = null;
  let musicStep = 0;
  const BGM_BASS = [110, 0, 110, 130.81, 98, 0, 98, 123.47, 87.31, 0, 87.31, 110, 82.41, 0, 98, 103.83];
  const BGM_LEAD = [220, 261.63, 329.63, 261.63, 196, 246.94, 293.66, 246.94, 174.61, 220, 261.63, 220, 164.81, 196, 246.94, 207.65];

  function playMusicNote(freq, dur, type, vol) {
    if (!audioCtx || muted || !freq) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  function startBgMusic() {
    if (musicTimer !== null) return;
    const stepMusic = () => {
      let stepMs = 185;
      if (state && state.weaponId) {
        if (state.weaponId === 'shotgun') stepMs = 170;
        else if (state.weaponId === 'plasma') stepMs = 156;
        else if (state.weaponId === 'bfg') stepMs = 144;
      }
      if (!muted && audioCtx && audioCtx.state === 'running' && state && state.screen === 'playing') {
        const idx = musicStep % BGM_BASS.length;
        const bass = BGM_BASS[idx];
        const lead = BGM_LEAD[idx];
        if (bass) playMusicNote(bass, 0.19, 'triangle', 0.022);
        if (lead && (musicStep % 2 === 0 || musicStep % 4 === 3)) {
          playMusicNote(lead, 0.13, 'square', 0.009);
        }
        musicStep += 1;
      }
      musicTimer = setTimeout(stepMusic, stepMs);
    };
    musicTimer = setTimeout(stepMusic, 185);
  }

  function ensureAudio() {
    if (!audioCtx && !muted) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    if (audioCtx) startBgMusic();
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

  function playPickupSfx() {
    beep(580, 880, 0.06, 'square', 0.05);
    setTimeout(() => beep(880, 1180, 0.08, 'triangle', 0.05), 55);
  }

  function playHealSfx() {
    beep(440, 660, 0.07, 'triangle', 0.06);
    setTimeout(() => beep(660, 990, 0.1, 'triangle', 0.06), 65);
  }

  function playWeaponUnlockSfx() {
    beep(392, 523, 0.07, 'square', 0.06);
    setTimeout(() => beep(523, 659, 0.07, 'square', 0.06), 65);
    setTimeout(() => beep(659, 1046, 0.14, 'square', 0.07), 130);
  }

  function playNukeSfx() {
    beep(150, 42, 0.35, 'sawtooth', 0.12);
    setTimeout(() => beep(95, 40, 0.42, 'square', 0.09), 70);
    setTimeout(() => beep(220, 55, 0.25, 'triangle', 0.07), 140);
  }

  // Ruido blanco filtrado (golpes secos, chisporroteo de ácido)
  let noiseBuffer = null;
  function noiseBurst(duration, vol = 0.1, filterFreq = 1200) {
    if (muted || !audioCtx) return;
    if (!noiseBuffer) {
      const len = Math.floor(audioCtx.sampleRate * 0.5);
      noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    const now = audioCtx.currentTime;
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(80, filterFreq * 0.15), now + duration);
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    src.start(now);
    src.stop(now + duration);
  }

  // Sonido de perder vida: golpe seco + "¡AY!" de dos notas descendentes, muy reconocible
  function playHurtSfx(source) {
    noiseBurst(0.13, 0.24, 2600);
    beep(120, 45, 0.2, 'square', 0.14);
    beep(900, 560, 0.09, 'square', 0.1);
    setTimeout(() => beep(640, 300, 0.16, 'square', 0.11), 90);
    if (source === 'toxic') {
      setTimeout(() => {
        noiseBurst(0.3, 0.09, 5200);
        beep(240, 900, 0.18, 'sine', 0.06);
      }, 60);
    }
  }

  function playDeathSfx() {
    beep(340, 120, 0.18, 'sawtooth', 0.15);
    setTimeout(() => beep(240, 90, 0.22, 'square', 0.14), 120);
    setTimeout(() => beep(165, 58, 0.28, 'sawtooth', 0.15), 260);
    setTimeout(() => beep(95, 40, 0.45, 'sawtooth', 0.14), 420);
  }

  function playPowerupSfx(kind) {
    if (kind === 'freeze') {
      beep(920, 1480, 0.08, 'triangle', 0.06);
      setTimeout(() => beep(1200, 640, 0.12, 'sine', 0.06), 70);
    } else if (kind === 'invis') {
      beep(640, 260, 0.14, 'sine', 0.06);
      setTimeout(() => beep(480, 760, 0.1, 'triangle', 0.05), 80);
    } else if (kind === 'magnet' || kind === 'orbit') {
      beep(300, 900, 0.1, 'sine', 0.06);
      setTimeout(() => beep(600, 1200, 0.08, 'triangle', 0.05), 75);
    } else if (kind === 'flash') {
      beep(1400, 220, 0.09, 'square', 0.07);
      setTimeout(() => beep(900, 120, 0.12, 'sine', 0.05), 55);
    } else if (kind === 'turret') {
      beep(1200, 380, 0.06, 'sawtooth', 0.05);
      setTimeout(() => beep(760, 1500, 0.07, 'square', 0.05), 60);
    } else if (kind === 'homing' || kind === 'explosive') {
      beep(300, 620, 0.09, 'sawtooth', 0.06);
      setTimeout(() => beep(520, 980, 0.08, 'square', 0.05), 70);
    } else if (kind === 'flame') {
      beep(220, 700, 0.16, 'sawtooth', 0.05);
      setTimeout(() => beep(600, 240, 0.12, 'triangle', 0.04), 90);
    } else if (kind === 'blackhole') {
      beep(420, 90, 0.28, 'sine', 0.07);
      setTimeout(() => beep(180, 700, 0.16, 'triangle', 0.05), 90);
    } else if (kind === 'fireworks' || kind === 'double') {
      beep(520, 1040, 0.08, 'square', 0.06);
      setTimeout(() => beep(1040, 1560, 0.1, 'square', 0.05), 70);
      setTimeout(() => beep(780, 1560, 0.12, 'triangle', 0.05), 150);
    } else if (kind === 'shield' || kind === 'ghost') {
      beep(520, 1040, 0.09, 'sine', 0.06);
      setTimeout(() => beep(700, 1040, 0.1, 'triangle', 0.05), 80);
    } else if (kind === 'slow' || kind === 'decoy') {
      beep(700, 240, 0.14, 'triangle', 0.06);
      setTimeout(() => beep(360, 200, 0.14, 'sine', 0.05), 90);
    } else if (kind === 'boxoffice') {
      beep(660, 990, 0.07, 'square', 0.05);
      setTimeout(() => beep(990, 1320, 0.1, 'square', 0.05), 80);
    } else {
      beep(440, 660, 0.07, 'square', 0.05);
      setTimeout(() => beep(660, 880, 0.09, 'square', 0.05), 65);
    }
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

    if (state.screen === 'paused') {
      if (k === 'p' || k === 'enter' || k === ' ' || k === 'escape') togglePause();
      else if (k === 'r') startGame();
      return;
    }

    if (k === 'p') {
      togglePause();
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
  window.addEventListener('load', resizeCanvas);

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

    if (state.screen === 'playing' || state.screen === 'paused') {
      if (pointInRect(pos.x, pos.y, HUD_BUTTONS.pause)) {
        togglePause();
        ui.pressedId = null;
        return;
      }
      if (pointInRect(pos.x, pos.y, HUD_BUTTONS.restart)) {
        startGame();
        return;
      }
      if (pointInRect(pos.x, pos.y, HUD_BUTTONS.menu)) {
        returnToMenu();
        return;
      }
    }

    if (state.screen === 'playing') {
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
    } else if (state.screen === 'paused') {
      if (pointInRect(pos.x, pos.y, PAUSE_RESUME_BTN) || pressed === 'resume') {
        togglePause();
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
    const startX = WORLD_W / 2;
    const startY = WORLD_H / 2;
    return {
      screen,
      time: 0,
      kills: 0,
      reelsCollected: 0,
      spawnedCount: 0,
      waveIndex: 0,
      bossIndex: 0,
      spawnTimer: 0.45,
      bossTimer: 26 + Math.random() * 8,
      heartTimer: 32 + Math.random() * 14,
      nukeTimer: 55 + Math.random() * 20,
      barrelTimer: 8 + Math.random() * 4,
      powerupTimer: 11 + Math.random() * 6,
      nukeFlash: 0,
      deathFlash: 0,
      hurtFlash: 0,
      deathRing: null,
      shake: 0,
      freezeTimer: 0,
      invisTimer: 0,
      geminiTimer: 0,
      horseTimer: 0,
      horseFireCooldown: 0,
      giantTimer: 0,
      magnetTimer: 0,
      orbitTimer: 0,
      orbitAngle: 0,
      turretTimer: 0,
      turret: null,
      homingTimer: 0,
      missileCooldown: 0,
      flameTimer: 0,
      explosiveTimer: 0,
      blackholeTimer: 0,
      blackhole: null,
      doubleTimer: 0,
      shieldTimer: 0,
      shieldHits: 0,
      ghostTimer: 0,
      slowTimer: 0,
      decoyTimer: 0,
      decoy: null,
      boxOfficeTimer: 0,
      vacuumTimer: 0,
      shockwave: null,
      blasts: [],
      fireworks: [],
      weaponId: WEAPONS[0].id,
      weaponBanner: null,
      cam: {
        x: startX - W / 2,
        y: startY - H / 2,
      },
      player: {
        x: startX,
        y: startY,
        speed: 138,
        hp: 5,
        maxHp: 5,
        invuln: 0,
        facing: 1,
        walkAnim: 0,
        moving: false,
        fireCooldown: 0,
        fireRate: 0.32,
        range: 360,
        muzzle: 0,
        aimAngle: 0,
        kbx: 0,
        kby: 0,
        spikeCd: 0,
      },
      twin: null,
      enemies: [],
      bullets: [],
      particles: [],
      reels: [],
      hearts: [],
      nukes: [],
      powerups: [],
      barrels: [],
      wasteSquares: [],
      pits: [],
      flyers: [],
      corpses: [],
    };
  }

  const POWERUP_KINDS = [
    'freeze', 'invis', 'gemini', 'horse',
    'magnet', 'orbit', 'turret', 'homing', 'flame',
    'explosive', 'blackhole', 'fireworks', 'shield', 'ghost',
    'slow', 'decoy', 'boxoffice', 'double', 'vacuum',
  ];

  function isNearAnyItem(x, y, minDist = 36) {
    const d2 = minDist * minDist;
    for (const pu of state.powerups) {
      const dx = x - pu.x, dy = y - pu.y;
      if (dx * dx + dy * dy < d2) return true;
    }
    for (const nk of state.nukes) {
      const dx = x - nk.x, dy = y - nk.y;
      if (dx * dx + dy * dy < d2) return true;
    }
    for (const h of state.hearts) {
      const dx = x - h.x, dy = y - h.y;
      if (dx * dx + dy * dy < d2) return true;
    }
    for (const r of state.reels) {
      const dx = x - r.x, dy = y - r.y;
      if (dx * dx + dy * dy < d2) return true;
    }
    return false;
  }

  function spawnPowerup(forcedKind, nearPlayer = false) {
    if (state.powerups.length >= 26) return;
    const kind = forcedKind || POWERUP_KINDS[Math.floor(Math.random() * POWERUP_KINDS.length)];
    const margin = 80;
    for (let tries = 0; tries < 26; tries++) {
      // A veces aparece relativamente cerca del jugador para ir encontrándolos al explorar
      let x, y;
      if (nearPlayer) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 170 + Math.random() * 560;
        x = Math.max(margin, Math.min(WORLD_W - margin, state.player.x + Math.cos(ang) * dist));
        y = Math.max(margin, Math.min(WORLD_H - margin, state.player.y + Math.sin(ang) * dist));
      } else if (!forcedKind && tries < 6 && Math.random() < 0.65) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 140 + Math.random() * 260;
        x = Math.max(margin, Math.min(WORLD_W - margin, state.player.x + Math.cos(ang) * dist));
        y = Math.max(margin, Math.min(WORLD_H - margin, state.player.y + Math.sin(ang) * dist));
      } else {
        x = margin + Math.random() * (WORLD_W - margin * 2);
        y = margin + Math.random() * (WORLD_H - margin * 2);
      }
      if (Math.hypot(x - state.player.x, y - state.player.y) < 110) continue;
      if (isInsideWall(x, y, 22) || isInsidePool(x, y, 22)) continue;
      if (isNearAnyItem(x, y, 42)) continue;
      let tooClose = false;
      for (const pu of state.powerups) {
        if (Math.hypot(x - pu.x, y - pu.y) < (forcedKind ? 95 : 150)) { tooClose = true; break; }
      }
      if (!tooClose) {
        state.powerups.push({ kind, x, y, age: Math.random() * 6 });
        return;
      }
    }
  }

  function spawnNuke() {
    if (state.nukes.length >= 3) return;
    const margin = 80;
    for (let tries = 0; tries < 12; tries++) {
      const x = margin + Math.random() * (WORLD_W - margin * 2);
      const y = margin + Math.random() * (WORLD_H - margin * 2);
      if (Math.hypot(x - state.player.x, y - state.player.y) < 160) continue;
      if (isInsideWall(x, y, 22) || isInsidePool(x, y, 22)) continue;
      if (isNearAnyItem(x, y, 48)) continue;
      let tooClose = false;
      for (const nk of state.nukes) {
        if (Math.hypot(x - nk.x, y - nk.y) < 220) { tooClose = true; break; }
      }
      if (!tooClose) {
        state.nukes.push({ x, y, age: Math.random() * 6 });
        return;
      }
    }
  }

  const MAX_BARRELS = 26;
  function spawnBarrel() {
    if (state.barrels.length >= MAX_BARRELS) return;
    const margin = 70;
    for (let tries = 0; tries < 18; tries++) {
      const x = margin + Math.random() * (WORLD_W - margin * 2);
      const y = margin + Math.random() * (WORLD_H - margin * 2);
      if (Math.hypot(x - state.player.x, y - state.player.y) < 180) continue;
      if (isInsideWall(x, y, 20) || isInsidePool(x, y, 20)) continue;
      let tooClose = false;
      for (const br of state.barrels) {
        if (Math.hypot(x - br.x, y - br.y) < 95) { tooClose = true; break; }
      }
      if (tooClose) continue;
      for (const nk of state.nukes) {
        if (Math.hypot(x - nk.x, y - nk.y) < 60) { tooClose = true; break; }
      }
      if (!tooClose) {
        const roll = Math.random();
        const kind = roll < 0.42 ? 'explosive' : (roll < 0.72 ? 'toxic' : 'pit');
        state.barrels.push({ x, y, kind, hp: 2, maxHp: 2, hitFlash: 0, fuse: null, dead: false });
        return;
      }
    }
  }

  function resetGame(screen = 'playing') {
    keys.clear();
    clearTouchMove();
    ui.pressedId = null;
    state = createGameState(screen);
    for (let i = 0; i < 1; i++) spawnNuke();
    for (let i = 0; i < 26; i++) spawnBarrel();
    for (let i = 0; i < 6; i++) {
      spawnPowerup(undefined, i < 3);
    }
    for (let i = 0; i < 8; i++) {
      spawnEnemy();
    }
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

  function togglePause() {
    if (!state || (state.screen !== 'playing' && state.screen !== 'paused')) return;
    ensureAudio();
    playUiSfx();
    if (state.screen === 'playing') {
      state.screen = 'paused';
      keys.clear();
      clearTouchMove();
    } else {
      state.screen = 'playing';
    }
    updateHover(ui.pointerX, ui.pointerY);
  }

  function spawnEnemy(forcedTier) {
    if (CREATURE_ROSTER.length === 0) return;
    if (forcedTier !== 'boss' && state.enemies.length >= MAX_ENEMIES) return;

    const p = state.player;
    const minOffX = W / 2 + 120;
    const minOffY = H / 2 + 120;
    const minDistPlayer = Math.max(340, Math.hypot(W / 2, H / 2) + 90);
    let x = p.x;
    let y = p.y;
    let placed = false;
    for (let tries = 0; tries < 20; tries++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = minDistPlayer + Math.random() * 220;
      const tx = Math.max(ISLAND_PAD, Math.min(WORLD_W - ISLAND_PAD, p.x + Math.cos(ang) * dist));
      const ty = Math.max(ISLAND_PAD, Math.min(WORLD_H - ISLAND_PAD, p.y + Math.sin(ang) * dist));
      const inScreen = Math.abs(tx - p.x) < minOffX && Math.abs(ty - p.y) < minOffY;
      if (!inScreen && Math.hypot(tx - p.x, ty - p.y) >= 320 && !isInsideWall(tx, ty, 16)) {
        x = tx;
        y = ty;
        placed = true;
        break;
      }
    }
    if (!placed) {
      // Fallback lejos del jugador en la mitad opuesta de la isla
      const farX = p.x < WORLD_W / 2 ? WORLD_W - ISLAND_PAD - 80 : ISLAND_PAD + 80;
      const farY = p.y < WORLD_H / 2 ? WORLD_H - ISLAND_PAD - 80 : ISLAND_PAD + 80;
      x = farX + (Math.random() * 2 - 1) * 120;
      y = farY + (Math.random() * 2 - 1) * 120;
      x = Math.max(ISLAND_PAD, Math.min(WORLD_W - ISLAND_PAD, x));
      y = Math.max(ISLAND_PAD, Math.min(WORLD_H - ISLAND_PAD, y));
    }

    let creature;
    if (forcedTier === 'boss') {
      const bossId = BOSS_ORDER[state.bossIndex % BOSS_ORDER.length];
      state.bossIndex += 1;
      creature = CREATURES_BY_ID[bossId] || CREATURE_ROSTER[0];
    } else {
      // Elegir la oleada actual según el tiempo (primero goblins, luego orcos, elfos/espectros, trolls, demonios)
      let wIdx = 0;
      for (let i = 0; i < CREATURE_WAVES.length; i++) {
        if (state.time >= CREATURE_WAVES[i].time) wIdx = i;
      }
      if (wIdx > state.waveIndex) {
        state.waveIndex = wIdx;
        state.weaponBanner = {
          text: `OLEADA ${wIdx + 1}: ${CREATURE_WAVES[wIdx].title}!`,
          color: '#ffd24a',
          life: 2.2,
        };
      }
      // 85% de la oleada actual, 15% de la oleada anterior para transición suave
      const pickWave = (wIdx > 0 && Math.random() < 0.15) ? CREATURE_WAVES[wIdx - 1] : CREATURE_WAVES[wIdx];
      const cid = pickWave.ids[Math.floor(Math.random() * pickWave.ids.length)];
      creature = CREATURES_BY_ID[cid] || CREATURE_ROSTER[0];
    }
    state.spawnedCount += 1;

    const speedBoost = 1 + Math.min(0.22, state.time * 0.0016);
    const hpBonus = Math.floor(state.time / 55) * (creature.tier === 'boss' ? 4 : (creature.tier === 'large' ? 2 : 1));
    const maxHp = creature.hp + hpBonus;

    const tierSpeedMult = creature.tier === 'boss' ? 1.22 : (creature.tier === 'large' ? 1.15 : 1);
    const enemy = {
      kind: creature.id,
      creature,
      tier: creature.tier,
      scale: creature.scale,
      x,
      y,
      speed: (creature.speed + Math.random() * 10) * speedBoost * tierSpeedMult,
      hp: maxHp,
      maxHp,
      gems: creature.gems,
      r: creature.r,
      hitFlash: 0,
      anim: Math.random() * 10,
      facing: 1,
      stun: 0,
      orbitCd: 0,
      flameCd: 0,
      bhCd: 0,
      toxicCd: 0,
      spikeCd: 0,
      dead: false,
    };
    resolveWallCollisions(enemy, enemy.r);
    state.enemies.push(enemy);

    if (creature.tier === 'boss') {
      state.weaponBanner = { text: `JEFE: ${creature.name.toUpperCase()}!`, color: '#ff7a59', life: 2.2 };
      beep(130, 65, 0.22, 'sawtooth', 0.09);
    }
  }

  function spawnHeart(x, y) {
    if (state.hearts.length >= 2) return;
    const p = state.player;
    let px = x;
    let py = y;
    if (px === undefined || py === undefined) {
      for (let tries = 0; tries < 10; tries++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 90 + Math.random() * 220;
        const tx = Math.max(ISLAND_PAD + 10, Math.min(WORLD_W - ISLAND_PAD - 10, p.x + Math.cos(ang) * dist));
        const ty = Math.max(ISLAND_PAD + 10, Math.min(WORLD_H - ISLAND_PAD - 10, p.y + Math.sin(ang) * dist));
        if (!isInsideWall(tx, ty, 16) && !isInsidePool(tx, ty, 16) && !isNearAnyItem(tx, ty, 38)) {
          px = tx;
          py = ty;
          break;
        }
      }
      if (px === undefined) return;
    } else if (isNearAnyItem(px, py, 28)) {
      const ang = Math.random() * Math.PI * 2;
      px += Math.cos(ang) * 28;
      py += Math.sin(ang) * 28;
    }
    state.hearts.push({
      x: Math.max(ISLAND_PAD + 10, Math.min(WORLD_W - ISLAND_PAD - 10, px)),
      y: Math.max(ISLAND_PAD + 10, Math.min(WORLD_H - ISLAND_PAD - 10, py)),
      life: 20,
      age: 0,
    });
  }

  function addParticles(x, y, color, count = 6, sizeMax = 4) {
    if (state.particles.length >= MAX_PARTICLES) return;
    const allowed = Math.min(count, MAX_PARTICLES - state.particles.length);
    for (let i = 0; i < allowed; i++) {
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

  // Daña a un actor y gestiona su muerte/drops. No elimina del array:
  // el barrido final de cada frame retira los enemigos con `dead = true`.
  function damageEnemy(e, dmg, opts = {}) {
    if (!e || e.dead) return false;
    e.hp -= dmg;
    e.hitFlash = 0.085;
    if (e.hp <= 0) {
      e.dead = true;
      if (!opts.noCorpse) {
        if (state.corpses.length >= 90) state.corpses.shift();
        state.corpses.push({
          kind: e.kind,
          frame: Math.floor(e.anim),
          x: e.x,
          y: e.y,
          facing: e.facing,
          scale: e.scale || 1,
          tilt: e.facing >= 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        });
      }
      const mainCol = e.creature ? e.creature.c1 : '#69ff6b';
      const darkCol = e.creature ? e.creature.c2 : '#ffd24a';
      addParticles(e.x, e.y, mainCol, e.tier === 'boss' ? 18 : 10, 4);
      addParticles(e.x, e.y, darkCol, e.tier === 'boss' ? 10 : 5, 3);
      if (!opts.noDrops && e.gems > 0) {
        state.reels.push({
          x: Math.max(ISLAND_PAD + 10, Math.min(WORLD_W - ISLAND_PAD - 10, e.x)),
          y: Math.max(ISLAND_PAD + 10, Math.min(WORLD_H - ISLAND_PAD - 10, e.y)),
          value: e.gems,
          tier: e.tier || 'normal',
          life: 18,
          age: 0,
        });
      }
      if (!opts.noDrops && state.player.hp < state.player.maxHp && Math.random() < 0.03) {
        spawnHeart(e.x, e.y);
      }
      state.kills += 1;
      beep(210, 75, 0.09, 'sawtooth', 0.05);
      return true;
    }
    if (!opts.silent) beep(320, 240, 0.03, 'triangle', 0.03);
    return false;
  }

  // El protagonista pierde 1 vida (contacto con bicho o piscina tóxica)
  function hurtPlayer(source = 'enemy') {
    const p = state.player;
    p.hp -= 1;
    p.invuln = 2.0;
    addParticles(p.x, p.y, source === 'toxic' ? '#7dff4a' : '#ff4040', 14, 4);
    if (p.hp <= 0) {
      state.screen = 'gameOver';
      state.deathFlash = 0.65;
      state.shake = 0.45;
      state.deathRing = { x: p.x, y: p.y, life: 0.6, maxLife: 0.6, maxR: 130 };
      addParticles(p.x, p.y, '#ff2a2a', 26, 5);
      addParticles(p.x, p.y, '#ff9c2a', 16, 4);
      addParticles(p.x, p.y, '#ffffff', 10, 3);
      playDeathSfx();
      clearTouchMove();
      updateHover(ui.pointerX, ui.pointerY);
    } else {
      state.hurtFlash = 0.4;
      state.shake = Math.max(state.shake, 0.2);
      addParticles(p.x, p.y, '#ffffff', 6, 3);
      playHurtSfx(source);
    }
  }

  // Daño al protagonista que respeta escudo, fantasma e invulnerabilidad
  function hitPlayer(source) {
    const p = state.player;
    if (p.invuln > 0 || state.screen !== 'playing') return;
    if (state.shieldHits > 0) {
      state.shieldHits -= 1;
      if (state.shieldHits <= 0) state.shieldTimer = 0;
      p.invuln = 0.7;
      addParticles(p.x, p.y, '#8ef0ff', 12, 4);
      beep(880, 220, 0.1, 'square', 0.06);
      return;
    }
    hurtPlayer(source);
  }

  // --- Barriles explosivos: revientan al dispararles y encadenan explosiones ---
  function damageBarrel(br, dmg) {
    if (br.dead) return;
    br.hp -= dmg;
    br.hitFlash = 0.08;
    addParticles(br.x, br.y, '#ffd24a', 3, 2);
    if (br.hp <= 0) explodeBarrel(br);
    else beep(260, 180, 0.04, 'square', 0.04);
  }

  function isInsideWaste(x, y) {
    const arr = state.wasteSquares;
    for (let i = 0; i < arr.length; i++) {
      const sq = arr[i];
      const dx = Math.abs(x - sq.x);
      const dy = Math.abs(y - sq.y);
      if (dx <= sq.rx && dy <= sq.ry) return sq;
    }
    return null;
  }

  function spawnNuclearWaste(cx, cy) {
    const offsets = [
      [0, 0, 26, 22],
      [20, -4, 22, 18],
      [-20, 4, 22, 18],
      [4, 18, 20, 17],
      [-6, -18, 20, 17],
      [(Math.random() < 0.5 ? 1 : -1) * 16, (Math.random() < 0.5 ? 1 : -1) * 14, 18, 16],
    ];
    for (const [ox, oy, rx, ry] of offsets) {
      const x = Math.max(ISLAND_PAD + rx, Math.min(WORLD_W - ISLAND_PAD - rx, cx + ox));
      const y = Math.max(ISLAND_PAD + ry, Math.min(WORLD_H - ISLAND_PAD - ry, cy + oy));
      if (isInsideWall(x, y, 4)) continue;
      if (state.wasteSquares.length >= 48) state.wasteSquares.shift();
      state.wasteSquares.push({ x, y, rx, ry, life: 32, maxLife: 32, seed: Math.random() * 10 });
    }
  }

  function explodeBarrel(br) {
    if (br.dead) return;
    br.dead = true;
    const p = state.player;
    if (br.kind === 'toxic') {
      const radius = 78;
      addParticles(br.x, br.y, '#69ff6b', 18, 5);
      addParticles(br.x, br.y, '#ffd24a', 10, 4);
      explodeAt(br.x, br.y, radius, 2, '#69ff6b');
      spawnNuclearWaste(br.x, br.y);
      state.shockwave = { x: br.x, y: br.y, life: 0.28, maxLife: 0.28, maxR: radius };
      state.shake = Math.max(state.shake, 0.24);
      noiseBurst(0.35, 0.22, 3400);
      beep(240, 80, 0.28, 'sawtooth', 0.1);
      if (state.ghostTimer <= 0 && Math.hypot(p.x - br.x, p.y - br.y) < 48) {
        hitPlayer('toxic');
      }
      return;
    }
    if (br.kind === 'pit') {
      const radius = 64;
      addParticles(br.x, br.y, '#8ef0ff', 14, 4);
      addParticles(br.x, br.y, '#2a2226', 16, 5);
      explodeAt(br.x, br.y, radius, 1.5, '#8ef0ff');
      if (state.pits.length >= 10) state.pits.shift();
      state.pits.push({ x: br.x, y: br.y, r: 36, armDelay: 0.45, life: 44, maxLife: 44 });
      state.shockwave = { x: br.x, y: br.y, life: 0.3, maxLife: 0.3, maxR: radius };
      state.shake = Math.max(state.shake, 0.28);
      noiseBurst(0.4, 0.26, 900);
      beep(180, 42, 0.35, 'sawtooth', 0.12);
      return;
    }
    // Barril explosivo clásico (muy potente contra monstruos + los lanza volando a la cámara)
    const radius = 140;
    addParticles(br.x, br.y, '#ff7b1c', 20, 5);
    addParticles(br.x, br.y, '#3a2a24', 12, 4);
    addParticles(br.x, br.y, '#fff7b2', 10, 3);
    // Lanzar hacia la cámara a los enemigos que mueran en la explosión
    for (const e of state.enemies) {
      if (e.dead) continue;
      if (Math.hypot(e.x - br.x, e.y - br.y) < radius) {
        const wasAlive = !e.dead;
        damageEnemy(e, 12, { silent: true, noCorpse: true });
        if (wasAlive && e.dead && state.flyers.length < 18) {
          const ang = Math.atan2(e.y - br.y, e.x - br.x) + (Math.random() * 0.6 - 0.3);
          const spd = 140 + Math.random() * 160;
          state.flyers.push({
            kind: e.kind,
            frame: Math.floor(e.anim),
            facing: e.facing,
            x: e.x - state.cam.x,
            y: e.y - state.cam.y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 90,
            rot: 0,
            vrot: (Math.random() < 0.5 ? -1 : 1) * (10 + Math.random() * 10),
            baseScale: e.scale || 1,
            life: 0.68,
            maxLife: 0.68,
          });
        }
      }
    }
    explodeAt(br.x, br.y, radius, 0, '#ff7b1c');
    state.shockwave = { x: br.x, y: br.y, life: 0.35, maxLife: 0.35, maxR: radius };
    state.shake = Math.max(state.shake, 0.35);
    noiseBurst(0.45, 0.3, 1800);
    beep(120, 40, 0.38, 'sawtooth', 0.12);
    setTimeout(() => beep(70, 40, 0.3, 'square', 0.08), 50);
    // La onda también alcanza al protagonista si está muy cerca
    if (state.ghostTimer <= 0 && Math.hypot(p.x - br.x, p.y - br.y) < 58) {
      hitPlayer('barrel');
    }
  }

  // Si el protagonista o un bicho toca un barril, explota al instante
  function pushFromBarrels(ent, r) {
    const barrels = state.barrels;
    for (let i = 0; i < barrels.length; i++) {
      const br = barrels[i];
      if (br.dead) continue;
      const dx = ent.x - br.x;
      const dy = ent.y - br.y;
      const minD = r + 12;
      if (dx > minD || dx < -minD || dy > minD || dy < -minD) continue;
      if (dx * dx + dy * dy < minD * minD) {
        explodeBarrel(br);
      }
    }
  }

  // Explosión de área reutilizable (balas explosivas, misiles, fuegos artificiales).
  function explodeAt(x, y, radius, dmg, color = '#ff9c2a') {
    addParticles(x, y, color, 9, 4);
    addParticles(x, y, '#ffe885', 5, 3);
    if (state.blasts.length >= 24) state.blasts.shift();
    state.blasts.push({ x, y, life: 0.24, maxLife: 0.24, r: radius });
    // Reacción en cadena: otros barriles cercanos se encienden con una mecha corta
    for (const br of state.barrels) {
      if (br.dead || br.fuse !== null) continue;
      if (Math.hypot(br.x - x, br.y - y) < radius) br.fuse = 0.12 + Math.random() * 0.12;
    }
    for (const e of state.enemies) {
      if (e.dead) continue;
      if (Math.hypot(e.x - x, e.y - y) < radius) {
        damageEnemy(e, dmg, { silent: true });
      }
    }
  }

  // Fuegos artificiales de estreno: lluvia intensa de 18 misiles alrededor del jugador.
  function launchFireworks() {
    const p = state.player;
    for (let i = 0; i < 18; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = 65 + Math.random() * 270;
      state.fireworks.push({
        x: Math.max(ISLAND_PAD + 20, Math.min(WORLD_W - ISLAND_PAD - 20, p.x + Math.cos(ang) * dist)),
        y: Math.max(ISLAND_PAD + 20, Math.min(WORLD_H - ISLAND_PAD - 20, p.y + Math.sin(ang) * dist)),
        delay: 0.08 + i * 0.06 + Math.random() * 0.14,
      });
    }
    beep(600, 1100, 0.08, 'triangle', 0.05);
    setTimeout(() => beep(900, 400, 0.1, 'square', 0.04), 90);
  }

  // El doble de riesgo explota al terminar su tiempo.
  function explodeDecoy() {
    if (!state.decoy) return;
    const { x, y } = state.decoy;
    state.decoy = null;
    state.decoyTimer = 0;
    const radius = 145;
    addParticles(x, y, '#ff9c2a', 20, 5);
    addParticles(x, y, '#ffe885', 14, 4);
    addParticles(x, y, '#8b5a2b', 10, 4);
    state.shockwave = { x, y, life: 0.45, maxLife: 0.45, maxR: radius };
    state.shake = 0.3;
    beep(150, 42, 0.3, 'sawtooth', 0.1);
    for (const e of state.enemies) {
      if (e.dead) continue;
      if (Math.hypot(e.x - x, e.y - y) < radius) {
        damageEnemy(e, 4, { silent: true });
      }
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
    if (state.screen === 'gameOver') {
      if (state.deathFlash > 0) state.deathFlash = Math.max(0, state.deathFlash - dt);
      if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);
      if (state.deathRing) {
        state.deathRing.life -= dt;
        if (state.deathRing.life <= 0) state.deathRing = null;
      }
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const pt = state.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= 0.9;
        pt.vy *= 0.9;
        pt.life -= dt;
        if (pt.life <= 0) state.particles.splice(i, 1);
      }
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
      const moveSpeed = state.horseTimer > 0 ? p.speed * 1.28 : p.speed;
      p.x = Math.max(ISLAND_PAD, Math.min(WORLD_W - ISLAND_PAD, p.x + dx * moveSpeed * dt));
      p.y = Math.max(ISLAND_PAD, Math.min(WORLD_H - ISLAND_PAD, p.y + dy * moveSpeed * dt));
      if (state.ghostTimer <= 0) {
        resolveWallCollisions(p, state.giantTimer > 0 ? 18 : 11);
        pushFromBarrels(p, state.giantTimer > 0 ? 18 : 11);
      }
      if (dx !== 0) p.facing = dx > 0 ? 1 : -1;
      p.walkAnim += dt * (state.horseTimer > 0 ? 12 : 9);
      p.moving = true;
    } else {
      p.walkAnim = 0;
      p.moving = false;
    }

    if (p.kbx || p.kby) {
      p.x = Math.max(ISLAND_PAD, Math.min(WORLD_W - ISLAND_PAD, p.x + p.kbx * dt));
      p.y = Math.max(ISLAND_PAD, Math.min(WORLD_H - ISLAND_PAD, p.y + p.kby * dt));
      if (state.ghostTimer <= 0) {
        resolveWallCollisions(p, state.giantTimer > 0 ? 18 : 11);
        pushFromBarrels(p, state.giantTimer > 0 ? 18 : 11);
      }
      const kbDecay = Math.pow(0.015, dt);
      p.kbx *= kbDecay;
      p.kby *= kbDecay;
      if (Math.abs(p.kbx) < 8 && Math.abs(p.kby) < 8) {
        p.kbx = 0;
        p.kby = 0;
      }
    }

    // Círculos con pinchos giratorios: lanzan despedido al protagonista sin hacer daño
    if (p.spikeCd > 0) {
      p.spikeCd -= dt;
    } else if (state.ghostTimer <= 0) {
      for (let wi = 0; wi < SPIKED_WHEELS.length; wi++) {
        const wh = SPIKED_WHEELS[wi];
        const dxW = p.x - wh.x;
        const dyW = p.y - wh.y;
        const hitD = wh.r + 12;
        if (dxW > hitD || dxW < -hitD || dyW > hitD || dyW < -hitD) continue;
        const d2 = dxW * dxW + dyW * dyW;
        if (d2 < hitD * hitD) {
          const d = Math.sqrt(d2) || 1;
          const nx = dxW / d;
          const ny = dyW / d;
          p.x = Math.max(ISLAND_PAD, Math.min(WORLD_W - ISLAND_PAD, wh.x + nx * (hitD + 2)));
          p.y = Math.max(ISLAND_PAD, Math.min(WORLD_H - ISLAND_PAD, wh.y + ny * (hitD + 2)));
          resolveWallCollisions(p, 11);
          p.kbx = nx * 520;
          p.kby = ny * 520;
          p.spikeCd = 0.35;
          state.shake = Math.max(state.shake, 0.14);
          addParticles(p.x, p.y, '#ffe885', 8, 3);
          addParticles(p.x, p.y, '#c9d6e0', 5, 2);
          beep(580, 240, 0.06, 'square', 0.05);
          break;
        }
      }
    }

    // Cámara suave siguiendo al protagonista por toda la isla
    const targetCamX = p.x - W / 2;
    const targetCamY = p.y - H / 2;
    const camLerp = Math.min(1, dt * 10);
    state.cam.x += (targetCamX - state.cam.x) * camLerp;
    state.cam.y += (targetCamY - state.cam.y) * camLerp;

    if (p.invuln > 0) p.invuln -= dt;
    if (p.muzzle > 0) p.muzzle -= dt;
    if (state.nukeFlash > 0) state.nukeFlash = Math.max(0, state.nukeFlash - dt);
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);
    if (state.hurtFlash > 0) state.hurtFlash = Math.max(0, state.hurtFlash - dt);

    // Piscinas tóxicas y residuos nucleares: el protagonista pierde vida si los pisa (en modo fantasma flota)
    if (state.ghostTimer <= 0 && (isInsidePool(p.x, p.y) || isInsideWaste(p.x, p.y))) {
      if (Math.random() < dt * 14) {
        addParticles(p.x + (Math.random() * 2 - 1) * 8, p.y + 10, Math.random() < 0.5 ? '#7dff4a' : '#b6ff7a', 1, 2);
      }
      if (p.invuln <= 0) {
        hitPlayer('toxic');
      }
    }

    // Actualizar monstruos volando hacia la cámara
    for (let i = state.flyers.length - 1; i >= 0; i--) {
      const fl = state.flyers[i];
      fl.x += fl.vx * dt;
      fl.y += fl.vy * dt;
      fl.rot += fl.vrot * dt;
      fl.life -= dt;
      if (fl.life <= 0) {
        const lastIdx = state.flyers.length - 1;
        if (i !== lastIdx) state.flyers[i] = state.flyers[lastIdx];
        state.flyers.pop();
      }
    }

    // Actualizar residuos nucleares derramados
    for (let i = state.wasteSquares.length - 1; i >= 0; i--) {
      state.wasteSquares[i].life -= dt;
      if (state.wasteSquares[i].life <= 0) {
        const lastIdx = state.wasteSquares.length - 1;
        if (i !== lastIdx) state.wasteSquares[i] = state.wasteSquares[lastIdx];
        state.wasteSquares.pop();
      }
    }

    // Actualizar hoyos: si el protagonista cae dentro (sin fantasma), muere al instante
    for (let i = state.pits.length - 1; i >= 0; i--) {
      const pit = state.pits[i];
      if (pit.armDelay > 0) pit.armDelay = Math.max(0, pit.armDelay - dt);
      pit.life -= dt;
      if (pit.life <= 0) {
        const lastIdx = state.pits.length - 1;
        if (i !== lastIdx) state.pits[i] = state.pits[lastIdx];
        state.pits.pop();
        continue;
      }
      if (pit.armDelay <= 0 && state.ghostTimer <= 0 && state.screen === 'playing') {
        const dxP = p.x - pit.x;
        const dyP = p.y - pit.y;
        const fallR = pit.r - 4;
        if (dxP * dxP + dyP * dyP < fallR * fallR) {
          p.hp = 1;
          p.invuln = 0;
          hurtPlayer('pit');
          break;
        }
      }
    }
    // "Doble o nada": durante 8s el resto de efectos duran el doble (bajan a mitad de velocidad)
    const buffDt = state.doubleTimer > 0 ? dt * 0.5 : dt;
    if (state.freezeTimer > 0) state.freezeTimer = Math.max(0, state.freezeTimer - buffDt);
    if (state.invisTimer > 0) state.invisTimer = Math.max(0, state.invisTimer - buffDt);
    if (state.horseTimer > 0) state.horseTimer = Math.max(0, state.horseTimer - buffDt);
    if (state.giantTimer > 0) state.giantTimer = Math.max(0, state.giantTimer - buffDt);
    if (state.magnetTimer > 0) state.magnetTimer = Math.max(0, state.magnetTimer - buffDt);
    if (state.homingTimer > 0) state.homingTimer = Math.max(0, state.homingTimer - buffDt);
    if (state.flameTimer > 0) state.flameTimer = Math.max(0, state.flameTimer - buffDt);
    if (state.explosiveTimer > 0) state.explosiveTimer = Math.max(0, state.explosiveTimer - buffDt);
    if (state.ghostTimer > 0) state.ghostTimer = Math.max(0, state.ghostTimer - buffDt);
    if (state.slowTimer > 0) state.slowTimer = Math.max(0, state.slowTimer - buffDt);
    if (state.boxOfficeTimer > 0) state.boxOfficeTimer = Math.max(0, state.boxOfficeTimer - buffDt);
    if (state.vacuumTimer > 0) state.vacuumTimer = Math.max(0, state.vacuumTimer - buffDt);
    if (state.doubleTimer > 0) state.doubleTimer = Math.max(0, state.doubleTimer - dt);
    if (state.orbitTimer > 0) {
      state.orbitTimer = Math.max(0, state.orbitTimer - buffDt);
      state.orbitAngle += dt * 3.6;
    }
    if (state.turretTimer > 0) {
      state.turretTimer = Math.max(0, state.turretTimer - buffDt);
      if (state.turretTimer <= 0) state.turret = null;
    }
    if (state.blackholeTimer > 0) {
      state.blackholeTimer = Math.max(0, state.blackholeTimer - buffDt);
      if (state.blackholeTimer <= 0) state.blackhole = null;
    }
    if (state.shieldTimer > 0) {
      state.shieldTimer = Math.max(0, state.shieldTimer - buffDt);
      if (state.shieldTimer <= 0) state.shieldHits = 0;
    }
    if (state.decoyTimer > 0) {
      state.decoyTimer = Math.max(0, state.decoyTimer - buffDt);
      if (state.decoyTimer <= 0) explodeDecoy();
    }
    if (state.shockwave) {
      state.shockwave.life -= dt;
      if (state.shockwave.life <= 0) state.shockwave = null;
    }
    for (let i = state.blasts.length - 1; i >= 0; i--) {
      state.blasts[i].life -= dt;
      if (state.blasts[i].life <= 0) state.blasts.splice(i, 1);
    }
    for (let i = state.fireworks.length - 1; i >= 0; i--) {
      const fw = state.fireworks[i];
      fw.delay -= dt;
      if (fw.delay <= 0) {
        explodeAt(fw.x, fw.y, 82, 2, '#ffd24a');
        state.shake = Math.max(state.shake, 0.22);
        beep(520, 180, 0.08, 'square', 0.04);
        state.fireworks.splice(i, 1);
      }
    }
    if (state.geminiTimer > 0) {
      state.geminiTimer = Math.max(0, state.geminiTimer - buffDt);
      if (state.geminiTimer <= 0) state.twin = null;
    }
    if (state.weaponBanner) {
      state.weaponBanner.life -= dt;
      if (state.weaponBanner.life <= 0) state.weaponBanner = null;
    }

    const activeWeapon = getWeaponForReels(state.reelsCollected);

    const tryAutoFire = (shooter, fireRate, withAudio) => {
      shooter.fireCooldown -= dt;
      if (shooter.fireCooldown > 0 || state.enemies.length === 0) return;

      let nearest = null;
      let bestDist = p.range;
      for (const e of state.enemies) {
        if (e.dead) continue;
        const d = Math.hypot(e.x - shooter.x, e.y - shooter.y);
        if (d < bestDist) {
          bestDist = d;
          nearest = e;
        }
      }
      if (!nearest) return;

      const angle = Math.atan2(nearest.y - shooter.y, nearest.x - shooter.x);
      shooter.facing = Math.cos(angle) >= 0 ? 1 : -1;
      shooter.aimAngle = angle;
      const muzzleX = shooter.x + shooter.facing * 16;
      const muzzleY = shooter.y + 1;

      const dmgMult = ((shooter === p && state.giantTimer > 0) ? 1.45 : 1) * (state.doubleTimer > 0 ? 2 : 1);
      const sizeBonus = (shooter === p && state.giantTimer > 0) ? 2 : 0;

      const fireBullet = (ang, opts = {}) => {
        const spd = opts.speed || 410;
        const pierce = opts.pierce || 0;
        state.bullets.push({
          x: opts.x !== undefined ? opts.x : muzzleX,
          y: opts.y !== undefined ? opts.y : muzzleY,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          angle: ang,
          life: opts.life || 1.2,
          dmg: (opts.dmg || 1) * dmgMult,
          pierce,
          hitSet: pierce > 0 ? new Set() : null,
          style: opts.style || activeWeapon.id,
          size: (opts.size || 6) + sizeBonus,
        });
      };

      if (activeWeapon.id === 'pistol') {
        fireBullet(angle, { dmg: 0.85 });
        if (withAudio) beep(520, 180, 0.06, 'square', 0.05);
      } else if (activeWeapon.id === 'shotgun') {
        for (const spread of [-0.21, 0, 0.21]) {
          fireBullet(angle + spread, { speed: 400, dmg: 0.6, life: 0.72, size: 5 });
        }
        if (withAudio) beep(260, 85, 0.09, 'sawtooth', 0.06);
      } else if (activeWeapon.id === 'plasma') {
        const perpX = -Math.sin(angle) * 5;
        const perpY = Math.cos(angle) * 5;
        fireBullet(angle, { x: muzzleX + perpX, y: muzzleY + perpY, speed: 470, dmg: 0.7, pierce: 1, size: 6 });
        fireBullet(angle, { x: muzzleX - perpX, y: muzzleY - perpY, speed: 470, dmg: 0.7, pierce: 1, size: 6 });
        if (withAudio) beep(760, 320, 0.06, 'triangle', 0.05);
      } else {
        fireBullet(angle, { speed: 370, dmg: 1.2, pierce: 1.5, size: 11, life: 1.3, style: 'bfg' });
        for (const spread of [-0.22, 0.22]) {
          fireBullet(angle + spread, { speed: 440, dmg: 0.4, pierce: 0, size: 5, life: 0.85, style: 'plasma' });
        }
        if (withAudio) beep(190, 60, 0.13, 'sawtooth', 0.07);
      }

      shooter.fireCooldown = fireRate * (shooter === p && state.doubleTimer > 0 ? 0.5 : 1);
      shooter.muzzle = 0.065;
      addParticles(muzzleX, muzzleY, activeWeapon.color, 3, 2);
    };

    // Auto-disparo del protagonista
    tryAutoFire(p, p.fireRate, true);

    // Misiles teledirigidos (10s): lanzan un proyectil que persigue al actor más cercano
    if (state.homingTimer > 0) {
      state.missileCooldown -= dt;
      if (state.missileCooldown <= 0 && state.enemies.length > 0) {
        let nearest = null;
        let bestD2 = 520 * 520;
        for (const e of state.enemies) {
          if (e.dead) continue;
          const dxE = e.x - p.x;
          const dyE = e.y - p.y;
          const d2 = dxE * dxE + dyE * dyE;
          if (d2 < bestD2) {
            bestD2 = d2;
            nearest = e;
          }
        }
        if (nearest) {
          const ang = Math.atan2(nearest.y - p.y, nearest.x - p.x);
          const mx = p.x + p.facing * 14;
          const my = p.y - 2;
          state.bullets.push({
            x: mx,
            y: my,
            vx: Math.cos(ang) * 290,
            vy: Math.sin(ang) * 290,
            angle: ang,
            life: 3.4,
            dmg: 1.1 * (state.doubleTimer > 0 ? 2 : 1),
            pierce: 0,
            homing: true,
            explodeRadius: 58,
            explodeDmg: 0.9,
            hitSet: null,
            style: 'missile',
            size: 8,
          });
          state.missileCooldown = 0.55;
          addParticles(mx, my, '#ff8a2b', 4, 3);
          beep(480, 260, 0.06, 'sawtooth', 0.04);
        }
      }
    }

    // Caballo (20s): también dispara proyectiles propios al enemigo más cercano
    if (state.horseTimer > 0 && state.enemies.length > 0) {
      state.horseFireCooldown -= dt;
      if (state.horseFireCooldown <= 0) {
        let nearest = null;
        let bestD2 = p.range * p.range;
        for (const e of state.enemies) {
          if (e.dead) continue;
          const dxE = e.x - p.x;
          const dyE = e.y - p.y;
          const d2 = dxE * dxE + dyE * dyE;
          if (d2 < bestD2) {
            bestD2 = d2;
            nearest = e;
          }
        }
        if (nearest) {
          const ang = Math.atan2(nearest.y - (p.y + 4), nearest.x - p.x);
          const hx = p.x + p.facing * 18;
          const hy = p.y + 4;
          state.bullets.push({
            x: hx,
            y: hy,
            vx: Math.cos(ang) * 430,
            vy: Math.sin(ang) * 430,
            angle: ang,
            life: 1.0,
            dmg: 0.9,
            pierce: 0,
            hitSet: null,
            style: 'shotgun',
            size: 6,
          });
          addParticles(hx, hy, '#ff9c2a', 2, 2);
          state.horseFireCooldown = Math.max(0.24, p.fireRate * 1.05);
        }
      }
    }

    // Gemelo Gemini: acompaña al protagonista 10s y dispara igual que tú
    if (state.twin) {
      const tw = state.twin;
      const targetX = p.x - p.facing * 26;
      const targetY = p.y + 8;
      const tvx = targetX - tw.x;
      const tvy = targetY - tw.y;
      const tdist = Math.hypot(tvx, tvy);
      if (tdist > 3) {
        const step = Math.min(tdist, p.speed * 1.15 * dt);
        tw.x += (tvx / tdist) * step;
        tw.y += (tvy / tdist) * step;
        resolveWallCollisions(tw, 11);
        tw.walkAnim += dt * 9;
        tw.moving = true;
        if (Math.abs(tvx) > 1) tw.facing = tvx > 0 ? 1 : -1;
      } else {
        tw.moving = false;
        tw.walkAnim = 0;
        tw.facing = p.facing;
      }
      if (tw.muzzle > 0) tw.muzzle -= dt;
      tryAutoFire(tw, p.fireRate, false);
    }

    // Cañón de alfombra roja (torreta 10s): dispara solo al actor más cercano
    if (state.turret && state.turretTimer > 0) {
      const tu = state.turret;
      if (tu.muzzle > 0) tu.muzzle -= dt;
      tu.fireCooldown -= dt;
      if (tu.fireCooldown <= 0 && state.enemies.length > 0) {
        let nearest = null;
        let bestD2 = 330 * 330;
        for (const e of state.enemies) {
          if (e.dead) continue;
          const dxE = e.x - tu.x;
          const dyE = e.y - tu.y;
          const d2 = dxE * dxE + dyE * dyE;
          if (d2 < bestD2) {
            bestD2 = d2;
            nearest = e;
          }
        }
        if (nearest) {
          const ang = Math.atan2(nearest.y - (tu.y - 10), nearest.x - tu.x);
          const bx = tu.x + Math.cos(ang) * 13;
          const by = tu.y - 10 + Math.sin(ang) * 13;
          state.bullets.push({
            x: bx,
            y: by,
            vx: Math.cos(ang) * 440,
            vy: Math.sin(ang) * 440,
            angle: ang,
            life: 1.0,
            dmg: 1.0,
            pierce: 0,
            hitSet: null,
            style: 'plasma',
            size: 6,
          });
          tu.angle = ang;
          tu.muzzle = 0.07;
          tu.fireCooldown = state.doubleTimer > 0 ? p.fireRate * 0.5 : p.fireRate;
          addParticles(bx, by, '#8ef0ff', 2, 2);
        }
      }
    }

    // Lanzallamas (6s): cono continuo que quema a los actores cercanos
    if (state.flameTimer > 0) {
      const aim = p.aimAngle || (p.facing > 0 ? 0 : Math.PI);
      for (const e of state.enemies) {
        if (e.dead || e.flameCd > 0) continue;
        const dxE = e.x - p.x;
        const dyE = e.y - p.y;
        const dist = Math.hypot(dxE, dyE);
        if (dist > 165) continue;
        const angE = Math.atan2(dyE, dxE);
        const diff = Math.atan2(Math.sin(angE - aim), Math.cos(angE - aim));
        if (Math.abs(diff) < 0.62) {
          e.flameCd = 0.22;
          e.burnTimer = 3.6;
          if (!e.burnCd || e.burnCd <= 0) e.burnCd = 0.55;
          addParticles(e.x, e.y, '#ff8a2b', 4, 3);
          damageEnemy(e, 0.6, { silent: true });
        }
      }
      if (Math.random() < 0.85) {
        const t = 18 + Math.random() * 135;
        const spread = (Math.random() * 2 - 1) * (6 + t * 0.34);
        const fx = p.x + Math.cos(aim) * t - Math.sin(aim) * spread;
        const fy = p.y + Math.sin(aim) * t + Math.cos(aim) * spread;
        addParticles(fx, fy, Math.random() < 0.5 ? '#ff8a2b' : '#ffd24a', 1, 3);
      }
    }

    // Aspiradora (7s): aspira y traga a los bichos cercanos sin soltar ítems.
    // Los últimos 1.4s deja de succionar para no lanzar bichos al protagonista al terminar.
    if (state.vacuumTimer > 0) {
      const isSucking = state.vacuumTimer > 1.4;
      const vx = p.x + p.facing * 20;
      const vy = p.y;
      for (const e of state.enemies) {
        if (e.dead) continue;
        // Solo aspirar bichos que estén delante del protagonista (nunca los de su espalda)
        if ((e.x - p.x) * p.facing < 4) continue;
        const dxE = vx - e.x;
        const dyE = vy - e.y;
        const dist = Math.hypot(dxE, dyE);
        if (dist > 225 || dist < 0.001) continue;
        if (isSucking) {
          const pull = 310 * dt * (0.6 + 0.6 * (1 - dist / 225));
          e.x += (dxE / dist) * pull;
          e.y += (dyE / dist) * pull;
          resolveWallCollisions(e, e.r);
        }
        const eatDist = isSucking ? 30 : 36;
        if (dist < eatDist) {
          addParticles(vx, vy, '#8ef0ff', 6, 3);
          damageEnemy(e, 999, { silent: true, noDrops: true, noCorpse: true });
          beep(520, 160, 0.05, 'triangle', 0.04);
        }
      }
      if (isSucking && Math.random() < 0.6) {
        const a = (Math.random() - 0.5) * 1.3;
        const dirX = p.facing * Math.cos(a);
        const dirY = Math.sin(a);
        const rr = 38 + Math.random() * 95;
        addParticles(vx + dirX * rr, vy + dirY * rr, '#bff4ff', 1, 2);
      }
    }

    // Agujero negro (5s): atrae y desgasta a los actores cercanos
    if (state.blackhole) {
      const bh = state.blackhole;
      for (const e of state.enemies) {
        if (e.dead) continue;
        const dxE = bh.x - e.x;
        const dyE = bh.y - e.y;
        const dist = Math.hypot(dxE, dyE);
        if (dist > 330 || dist < 0.001) continue;
        const pull = 230 * dt * (0.55 + 0.45 * (1 - dist / 330));
        e.x += (dxE / dist) * pull;
        e.y += (dyE / dist) * pull;
        resolveWallCollisions(e, e.r);
        if (dist < 36) {
          addParticles(bh.x, bh.y, '#dd8cff', 8, 3);
          addParticles(bh.x, bh.y, '#120d10', 5, 3);
          damageEnemy(e, 999, { silent: true, noDrops: true, noCorpse: true });
          beep(220, 70, 0.06, 'sine', 0.04);
          continue;
        }
        if (dist < 95 && e.bhCd <= 0) {
          e.bhCd = 0.25;
          addParticles(e.x, e.y, '#dd8cff', 3, 3);
          damageEnemy(e, 1, { silent: true, noDrops: true });
        }
      }
      if (Math.random() < 0.5) {
        const a = Math.random() * Math.PI * 2;
        const rr = 50 + Math.random() * 90;
        addParticles(bh.x + Math.cos(a) * rr, bh.y + Math.sin(a) * rr, '#ad4ed6', 1, 2);
      }
    }
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      if (state.enemies.length < MAX_ENEMIES) {
        const count = (state.time > 55 && Math.random() < 0.4) ? 2 : 1;
        for (let k = 0; k < count; k++) spawnEnemy();
      }
      state.spawnTimer = Math.max(0.52, 1.15 - state.time * 0.0055);
    }

    state.bossTimer -= dt;
    if (state.bossTimer <= 0) {
      spawnEnemy('boss');
      state.bossTimer = 24 + Math.random() * 10;
    }

    // Aparición periódica de corazones de vida
    state.heartTimer -= dt;
    if (state.heartTimer <= 0) {
      if (p.hp < p.maxHp) {
        spawnHeart();
      }
      state.heartTimer = 32 + Math.random() * 14;
    }

    // Actualizar balas
    for (let i = state.bullets.length - 1; i >= 0; i--) {
      const b = state.bullets[i];

      if (b.homing) {
        let target = null;
        let bestD2 = 460 * 460;
        for (const e of state.enemies) {
          if (e.dead) continue;
          const dxE = e.x - b.x;
          const dyE = e.y - b.y;
          const d2 = dxE * dxE + dyE * dyE;
          if (d2 < bestD2) {
            bestD2 = d2;
            target = e;
          }
        }
        if (target) {
          const cur = Math.atan2(b.vy, b.vx);
          const desired = Math.atan2(target.y - b.y, target.x - b.x);
          const diff = Math.atan2(Math.sin(desired - cur), Math.cos(desired - cur));
          const maxTurn = 7.5 * dt;
          const na = cur + Math.max(-maxTurn, Math.min(maxTurn, diff));
          const spd = Math.hypot(b.vx, b.vy);
          b.vx = Math.cos(na) * spd;
          b.vy = Math.sin(na) * spd;
          b.angle = na;
        }
        if (Math.random() < 0.5) addParticles(b.x, b.y, '#ff8a2b', 1, 2);
      }

      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      let consumed = false;

      for (let j = state.enemies.length - 1; j >= 0; j--) {
        const e = state.enemies[j];
        if (e.dead) continue;
        if (b.hitSet && b.hitSet.has(e)) continue;
        const hitR = e.r + Math.max(5, b.size * 0.6);
        const dxB = e.x - b.x;
        const dyB = e.y - b.y;
        if (dxB * dxB + dyB * dyB < hitR * hitR) {
          if (b.hitSet) b.hitSet.add(e);
          addParticles(b.x, b.y, '#ffd24a', 4, 3);
          damageEnemy(e, b.dmg || 1);
          if (b.explodeRadius) {
            explodeAt(b.x, b.y, b.explodeRadius, b.explodeDmg || 0.8, '#ff8a2b');
          } else if (state.explosiveTimer > 0) {
            explodeAt(b.x, b.y, 48, 0.8, '#ff9c2a');
          }

          if (b.pierce > 0) {
            b.pierce -= 1;
          } else {
            consumed = true;
            break;
          }
        }
      }

      // Las balas que impactan en un barril lo dañan (2 impactos -> explosión)
      if (!consumed) {
        for (const br of state.barrels) {
          if (br.dead) continue;
          const dxR = br.x - b.x;
          const dyR = br.y - b.y;
          const rr = 11 + b.size * 0.4;
          if (dxR * dxR + dyR * dyR < rr * rr) {
            damageBarrel(br, b.dmg || 1);
            if (b.explodeRadius) explodeAt(b.x, b.y, b.explodeRadius, b.explodeDmg || 0.8, '#ff8a2b');
            consumed = true;
            break;
          }
        }
      }

      if (consumed || b.life <= 0 || b.x < -24 || b.x > WORLD_W + 24 || b.y < -24 || b.y > WORLD_H + 24) {
        const lastIdx = state.bullets.length - 1;
        if (i !== lastIdx) state.bullets[i] = state.bullets[lastIdx];
        state.bullets.pop();
      }
    }

    // Actualizar actores enemigos (respetando congelación, aturdimiento, slow-mo y señuelo)
    const frozen = state.freezeTimer > 0;
    const invisible = state.invisTimer > 0;
    const slowFactor = state.slowTimer > 0 ? 0.35 : 1;
    const decoy = (state.decoy && state.decoyTimer > 0) ? state.decoy : null;
    for (const e of state.enemies) {
      if (e.dead) continue;
      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.burnTimer > 0) {
        e.burnTimer -= dt;
        e.burnCd = (e.burnCd || 0) - dt;
        if (Math.random() < dt * 9) {
          addParticles(e.x + (Math.random() * 2 - 1) * 7, e.y - 4 + (Math.random() * 2 - 1) * 5, Math.random() < 0.5 ? '#ff6a1a' : '#ffd24a', 1, 2);
        }
        if (e.burnCd <= 0) {
          e.burnCd = 0.55;
          damageEnemy(e, 0.5, { silent: true });
          if (e.dead) continue;
        }
      }
      if (e.orbitCd > 0) e.orbitCd = Math.max(0, e.orbitCd - dt);
      if (e.flameCd > 0) e.flameCd = Math.max(0, e.flameCd - dt);
      if (e.bhCd > 0) e.bhCd = Math.max(0, e.bhCd - dt);

      if (e.stun > 0) {
        e.stun = Math.max(0, e.stun - dt);
      } else if (!frozen) {
        let ang;
        let spd = e.speed * slowFactor;
        if (invisible) {
          if (e.wanderAngle === undefined || Math.random() < dt * 1.4) {
            e.wanderAngle = Math.random() * Math.PI * 2;
          }
          ang = e.wanderAngle;
          spd = e.speed * 0.45 * slowFactor;
        } else {
          const target = decoy || p;
          ang = Math.atan2(target.y - e.y, target.x - e.x);
        }
        // Solo los jefes rodean agujeros de barril y líquidos tóxicos
        if (e.tier === 'boss') {
          const isHazardAt = (hx, hy) => {
            if (isInsidePool(hx, hy, 12) || isInsideWaste(hx, hy, 12)) return true;
            for (let pi = 0; pi < state.pits.length; pi++) {
              const pit = state.pits[pi];
              const dxH = hx - pit.x;
              const dyH = hy - pit.y;
              const avoidR = pit.r + e.r + 10;
              if (dxH * dxH + dyH * dyH < avoidR * avoidR) return true;
            }
            return false;
          };
          const look = 34;
          if (isHazardAt(e.x + Math.cos(ang) * look, e.y + Math.sin(ang) * look)) {
            const leftFree = !isHazardAt(e.x + Math.cos(ang - 1.15) * look, e.y + Math.sin(ang - 1.15) * look);
            const rightFree = !isHazardAt(e.x + Math.cos(ang + 1.15) * look, e.y + Math.sin(ang + 1.15) * look);
            if (leftFree && !rightFree) ang -= 1.15;
            else if (rightFree && !leftFree) ang += 1.15;
            else ang += ((e.x + e.y) % 2 > 1 ? 1.15 : -1.15);
          }
        }
        e.x += Math.cos(ang) * spd * dt;
        e.y += Math.sin(ang) * spd * dt;
        resolveWallCollisions(e, e.r);
        pushFromBarrels(e, e.r);
        e.facing = Math.cos(ang) >= 0 ? 1 : -1;
        e.anim += dt * (state.slowTimer > 0 ? 3 : 6);
      }

      // Bichos que caen en un hoyo mueren al instante
      let fellInPit = false;
      for (let pi = 0; pi < state.pits.length; pi++) {
        const pit = state.pits[pi];
        if (pit.armDelay > 0) continue;
        const dxP = e.x - pit.x;
        const dyP = e.y - pit.y;
        if (dxP * dxP + dyP * dyP < pit.r * pit.r) {
          e.dead = true;
          state.kills += 1;
          addParticles(e.x, e.y, '#120d10', 8, 4);
          addParticles(e.x, e.y, '#8ef0ff', 4, 2);
          beep(190, 60, 0.09, 'sine', 0.04);
          fellInPit = true;
          break;
        }
      }
      if (fellInPit) continue;

      // Empuje suave por golpe de círculos con pinchos
      if (e.kbx || e.kby) {
        e.x = Math.max(ISLAND_PAD, Math.min(WORLD_W - ISLAND_PAD, e.x + e.kbx * dt));
        e.y = Math.max(ISLAND_PAD, Math.min(WORLD_H - ISLAND_PAD, e.y + e.kby * dt));
        resolveWallCollisions(e, e.r);
        const kbDecay = Math.pow(0.015, dt);
        e.kbx *= kbDecay;
        e.kby *= kbDecay;
        if (Math.abs(e.kbx) < 8 && Math.abs(e.kby) < 8) {
          e.kbx = 0;
          e.kby = 0;
        }
      }

      // Círculos con pinchos giratorios: los bichos salen despedidos una distancia sin recibir daño
      if (e.spikeCd > 0) {
        e.spikeCd -= dt;
      } else {
        for (let wi = 0; wi < SPIKED_WHEELS.length; wi++) {
          const wh = SPIKED_WHEELS[wi];
          const dxW = e.x - wh.x;
          const dyW = e.y - wh.y;
          const hitD = wh.r + e.r + 3;
          if (dxW > hitD || dxW < -hitD || dyW > hitD || dyW < -hitD) continue;
          const d2 = dxW * dxW + dyW * dyW;
          if (d2 < hitD * hitD) {
            const d = Math.sqrt(d2) || 1;
            const nx = dxW / d;
            const ny = dyW / d;
            e.x = Math.max(ISLAND_PAD, Math.min(WORLD_W - ISLAND_PAD, wh.x + nx * (hitD + 2)));
            e.y = Math.max(ISLAND_PAD, Math.min(WORLD_H - ISLAND_PAD, wh.y + ny * (hitD + 2)));
            resolveWallCollisions(e, e.r);
            e.kbx = nx * 560;
            e.kby = ny * 560;
            e.spikeCd = 0.35;
            addParticles(e.x, e.y, '#ffe885', 6, 3);
            addParticles(e.x, e.y, '#c9d6e0', 4, 2);
            damageEnemy(e, 0.5, { silent: true });
            beep(640, 260, 0.05, 'square', 0.04);
            break;
          }
        }
      }

      // Bichos que pisan la piscina tóxica o residuos nucleares también pierden vida
      if (e.toxicCd > 0) {
        e.toxicCd -= dt;
      } else if (isInsidePool(e.x, e.y) || isInsideWaste(e.x, e.y)) {
        e.toxicCd = 0.5;
        addParticles(e.x, e.y + 6, '#7dff4a', 4, 3);
        damageEnemy(e, 2, { silent: true });
        if (e.dead) continue;
      }

      if (!invisible && p.invuln <= 0 && Math.hypot(e.x - p.x, e.y - p.y) < e.r + 10) {
        if (state.shieldHits > 0) {
          state.shieldHits -= 1;
          if (state.shieldHits <= 0) state.shieldTimer = 0;
          p.invuln = 0.7;
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          e.x = Math.max(ISLAND_PAD, Math.min(WORLD_W - ISLAND_PAD, e.x + Math.cos(ang) * 72));
          e.y = Math.max(ISLAND_PAD, Math.min(WORLD_H - ISLAND_PAD, e.y + Math.sin(ang) * 72));
          resolveWallCollisions(e, e.r);
          addParticles(p.x, p.y, '#8ef0ff', 16, 4);
          addParticles(p.x, p.y, '#ffffff', 8, 3);
          beep(880, 220, 0.1, 'square', 0.06);
        } else {
          hurtPlayer('enemy');
        }
      }
    }

    // Separación entre monstruos para que no se amontonen y cada uno mantenga su espacio
    const enCount = state.enemies.length;
    for (let i = 0; i < enCount; i++) {
      const a = state.enemies[i];
      if (a.dead) continue;
      for (let j = i + 1; j < enCount; j++) {
        const b = state.enemies[j];
        if (b.dead) continue;
        const minSep = (a.r + b.r) * 0.92;
        const dxS = b.x - a.x;
        const dyS = b.y - a.y;
        if (dxS > minSep || dxS < -minSep || dyS > minSep || dyS < -minSep) continue;
        const d2 = dxS * dxS + dyS * dyS;
        if (d2 < minSep * minSep) {
          const d = Math.sqrt(d2) || 0.01;
          const push = (minSep - d) * 0.5;
          const nx = dxS / d;
          const ny = dyS / d;
          a.x = Math.max(ISLAND_PAD, Math.min(WORLD_W - ISLAND_PAD, a.x - nx * push));
          a.y = Math.max(ISLAND_PAD, Math.min(WORLD_H - ISLAND_PAD, a.y - ny * push));
          b.x = Math.max(ISLAND_PAD, Math.min(WORLD_W - ISLAND_PAD, b.x + nx * push));
          b.y = Math.max(ISLAND_PAD, Math.min(WORLD_H - ISLAND_PAD, b.y + ny * push));
        }
      }
    }

    // Óscars orbitando (12s): cortan a los actores que se acercan
    if (state.orbitTimer > 0) {
      const orbCount = 4;
      const orbRadius = 46;
      for (let oi = 0; oi < orbCount; oi++) {
        const oa = state.orbitAngle + (Math.PI * 2 * oi) / orbCount;
        const ox = p.x + Math.cos(oa) * orbRadius;
        const oy = p.y + Math.sin(oa) * orbRadius;
        for (const e of state.enemies) {
          if (e.dead || e.orbitCd > 0) continue;
          if (Math.hypot(e.x - ox, e.y - oy) < e.r + 14) {
            e.orbitCd = 0.42;
            addParticles(e.x, e.y, '#ffd24a', 6, 3);
            addParticles(e.x, e.y, '#fff7b2', 3, 2);
            damageEnemy(e, 1, { silent: true });
            beep(1040, 620, 0.04, 'triangle', 0.04);
          }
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
      if (pt.life <= 0) {
        const lastIdx = state.particles.length - 1;
        if (i !== lastIdx) state.particles[i] = state.particles[lastIdx];
        state.particles.pop();
      }
    }

    // Corazones de vida recogibles
    for (let i = state.hearts.length - 1; i >= 0; i--) {
      const h = state.hearts[i];
      h.age += dt;
      h.life -= dt;

      const dist = Math.hypot(p.x - h.x, p.y - h.y);
      const heartRange = state.magnetTimer > 0 ? 320 : 52;
      if (dist < heartRange && dist > 1) {
        const pull = (state.magnetTimer > 0 ? 480 : 120) * dt;
        h.x += ((p.x - h.x) / dist) * pull;
        h.y += ((p.y - h.y) / dist) * pull;
      }

      if (dist < 22) {
        if (p.hp < p.maxHp) p.hp += 1;
        addParticles(h.x, h.y, '#ff4d6d', 10, 3);
        addParticles(h.x, h.y, '#ffffff', 4, 2);
        playHealSfx();
        state.hearts.splice(i, 1);
        continue;
      }

      if (h.life <= 0) {
        state.hearts.splice(i, 1);
      }
    }

    // Carretes de película (drop de actores -> aumenta velocidad de disparo)
    for (let i = state.reels.length - 1; i >= 0; i--) {
      const reel = state.reels[i];
      reel.age += dt;
      reel.life -= dt;

      const dist = Math.hypot(p.x - reel.x, p.y - reel.y);
      const reelRange = state.magnetTimer > 0 ? 320 : 56;
      if (dist < reelRange && dist > 1) {
        const pull = (state.magnetTimer > 0 ? 500 : 120) * dt;
        reel.x += ((p.x - reel.x) / dist) * pull;
        reel.y += ((p.y - reel.y) / dist) * pull;
      }

      if (dist < 28) {
        const baseVal = reel.value || 1;
        const mult = state.boxOfficeTimer > 0 ? 2 : 1;
        const gained = baseVal * mult;
        p.fireRate = Math.max(0.14, p.fireRate * Math.pow(0.992, gained));
        state.reelsCollected += gained;
        addParticles(reel.x, reel.y, '#69ff6b', 10, 3);
        addParticles(reel.x, reel.y, '#ffffff', 4, 2);
        const nextWeapon = getWeaponForReels(state.reelsCollected);
        if (nextWeapon.id !== state.weaponId) {
          state.weaponId = nextWeapon.id;
          state.weaponBanner = {
            text: `NUEVA ARMA: ${nextWeapon.name}!`,
            color: nextWeapon.color,
            life: 2.6,
          };
          playWeaponUnlockSfx();
        } else {
          playPickupSfx();
        }
        state.reels.splice(i, 1);
        continue;
      }

      if (reel.life <= 0) {
        state.reels.splice(i, 1);
      }
    }

    // Reaparición lenta de bombas nucleares en la isla
    state.nukeTimer -= dt;
    if (state.nukeTimer <= 0) {
      spawnNuke();
      state.nukeTimer = 55 + Math.random() * 20;
    }

    // Barriles explosivos: mechas de reacción en cadena, destellos y reaparición
    for (const br of state.barrels) {
      if (br.dead) continue;
      if (br.hitFlash > 0) br.hitFlash -= dt;
      if (br.fuse !== null) {
        br.fuse -= dt;
        if (br.fuse <= 0) explodeBarrel(br);
      }
    }
    for (let i = state.barrels.length - 1; i >= 0; i--) {
      if (state.barrels[i].dead) {
        const lastIdx = state.barrels.length - 1;
        if (i !== lastIdx) state.barrels[i] = state.barrels[lastIdx];
        state.barrels.pop();
      }
    }
    state.barrelTimer -= dt;
    if (state.barrelTimer <= 0) {
      spawnBarrel();
      state.barrelTimer = 8 + Math.random() * 4;
    }

    // Bombas nucleares -> explotan a TODOS los enemigos a la vista
    for (let i = state.nukes.length - 1; i >= 0; i--) {
      const nk = state.nukes[i];
      nk.age += dt;
      const dist = Math.hypot(p.x - nk.x, p.y - nk.y);
      if (dist < 26) {
        state.nukes.splice(i, 1);
        state.nukeFlash = 0.45;
        state.shake = 0.35;
        playNukeSfx();
        addParticles(nk.x, nk.y, '#ffe885', 22, 5);
        addParticles(nk.x, nk.y, '#ff6a1a', 18, 5);

        const viewLeft = state.cam.x - 36;
        const viewRight = state.cam.x + W + 36;
        const viewTop = state.cam.y - 36;
        const viewBottom = state.cam.y + H + 36;

        for (let j = state.enemies.length - 1; j >= 0; j--) {
          const e = state.enemies[j];
          if (e.dead) continue;
          if (e.x >= viewLeft && e.x <= viewRight && e.y >= viewTop && e.y <= viewBottom) {
            addParticles(e.x, e.y, '#ff7b1c', 12, 4);
            addParticles(e.x, e.y, '#ffe885', 8, 3);
            state.enemies.splice(j, 1);
            state.kills += 1;
          }
        }
      }
    }

    // Reaparición aleatoria periódica de power-ups en la isla
    state.powerupTimer -= dt;
    if (state.powerupTimer <= 0) {
      spawnPowerup();
      state.powerupTimer = 10 + Math.random() * 6;
    }

    // Recogida de ítems especiales
    for (let i = state.powerups.length - 1; i >= 0; i--) {
      const pu = state.powerups[i];
      pu.age += dt;
      if (Math.hypot(p.x - pu.x, p.y - pu.y) < 28) {
        state.powerups.splice(i, 1);
        playPowerupSfx(pu.kind);
        if (pu.kind === 'freeze') {
          state.freezeTimer = 5;
          addParticles(pu.x, pu.y, '#8ef0ff', 12, 4);
          state.weaponBanner = { text: 'CONGELAR 5S!', color: '#8ef0ff', life: 1.8 };
        } else if (pu.kind === 'invis') {
          state.invisTimer = 5;
          addParticles(pu.x, pu.y, '#dd8cff', 12, 4);
          state.weaponBanner = { text: 'INVISIBLE 5S!', color: '#dd8cff', life: 1.8 };
        } else if (pu.kind === 'gemini') {
          state.geminiTimer = 10;
          state.twin = {
            x: p.x - p.facing * 24,
            y: p.y + 6,
            facing: p.facing,
            walkAnim: 0,
            moving: false,
            fireCooldown: 0.1,
            muzzle: 0,
            aimAngle: 0,
          };
          resolveWallCollisions(state.twin, 11);
          addParticles(pu.x, pu.y, '#69ff6b', 12, 4);
          state.weaponBanner = { text: 'GEMELO 10S!', color: '#69ff6b', life: 1.8 };
        } else if (pu.kind === 'horse') {
          state.horseTimer = 20;
          state.horseFireCooldown = 0.15;
          addParticles(pu.x, pu.y, '#d9a477', 12, 4);
          state.weaponBanner = { text: 'CABALLO 20S!', color: '#f0b878', life: 1.8 };
        } else if (pu.kind === 'giant') {
          state.giantTimer = 12;
          addParticles(pu.x, pu.y, '#ff5c5c', 14, 4);
          state.weaponBanner = { text: 'GIGANTE 2X!', color: '#ff6b6b', life: 1.8 };
        } else if (pu.kind === 'magnet') {
          state.magnetTimer = 10;
          addParticles(pu.x, pu.y, '#ff5c5c', 14, 4);
          state.weaponBanner = { text: 'IMAN DE GEMAS 10S!', color: '#ff8a8a', life: 1.9 };
        } else if (pu.kind === 'orbit') {
          state.orbitTimer = 12;
          state.orbitAngle = 0;
          addParticles(pu.x, pu.y, '#ffd24a', 16, 4);
          state.weaponBanner = { text: 'OSCARS ORBITANDO 12S!', color: '#ffd24a', life: 1.9 };
        } else if (pu.kind === 'turret') {
          state.turretTimer = 10;
          state.turret = {
            x: p.x - p.facing * 20,
            y: p.y,
            fireCooldown: 0.12,
            muzzle: 0,
            angle: 0,
          };
          resolveWallCollisions(state.turret, 10);
          addParticles(pu.x, pu.y, '#8ef0ff', 14, 4);
          state.weaponBanner = { text: 'TORRETA ALFOMBRA ROJA 10S!', color: '#8ef0ff', life: 1.9 };
        } else if (pu.kind === 'homing') {
          state.homingTimer = 10;
          state.missileCooldown = 0.05;
          addParticles(pu.x, pu.y, '#ff8a2b', 14, 4);
          state.weaponBanner = { text: 'MISILES TELEDIRIGIDOS 10S!', color: '#ff8a2b', life: 1.9 };
        } else if (pu.kind === 'flame') {
          state.flameTimer = 6;
          addParticles(pu.x, pu.y, '#ff8a2b', 16, 4);
          state.weaponBanner = { text: 'LANZALLAMAS 6S!', color: '#ff8a2b', life: 1.8 };
        } else if (pu.kind === 'explosive') {
          state.explosiveTimer = 10;
          addParticles(pu.x, pu.y, '#ff9c2a', 14, 4);
          state.weaponBanner = { text: 'BALAS EXPLOSIVAS 10S!', color: '#ff9c2a', life: 1.9 };
        } else if (pu.kind === 'blackhole') {
          state.blackholeTimer = 5;
          const bhx = p.x + p.facing * 80;
          state.blackhole = {
            x: Math.max(ISLAND_PAD + 20, Math.min(WORLD_W - ISLAND_PAD - 20, bhx)),
            y: p.y,
          };
          addParticles(pu.x, pu.y, '#ad4ed6', 16, 4);
          state.weaponBanner = { text: 'AGUJERO NEGRO 5S!', color: '#dd8cff', life: 1.9 };
        } else if (pu.kind === 'fireworks') {
          launchFireworks();
          state.weaponBanner = { text: 'BOMBARDEO!', color: '#ffd24a', life: 1.9 };
        } else if (pu.kind === 'double') {
          state.doubleTimer = 8;
          addParticles(pu.x, pu.y, '#ffd24a', 18, 4);
          addParticles(pu.x, pu.y, '#dd8cff', 10, 3);
          state.weaponBanner = { text: 'DOBLE O NADA 8S!', color: '#ffe885', life: 2.1 };
        } else if (pu.kind === 'shield') {
          state.shieldHits = 2;
          state.shieldTimer = 8;
          addParticles(pu.x, pu.y, '#8ef0ff', 14, 4);
          state.weaponBanner = { text: 'ESCUDO 2 GOLPES!', color: '#8ef0ff', life: 1.8 };
        } else if (pu.kind === 'ghost') {
          state.ghostTimer = 8;
          addParticles(pu.x, pu.y, '#8ef0ff', 14, 4);
          state.weaponBanner = { text: 'FANTASMA 8S!', color: '#bff4ff', life: 1.8 };
        } else if (pu.kind === 'slow') {
          state.slowTimer = 6;
          addParticles(pu.x, pu.y, '#6fb6ff', 14, 4);
          state.weaponBanner = { text: 'CAMARA LENTA 6S!', color: '#6fb6ff', life: 1.8 };
        } else if (pu.kind === 'decoy') {
          state.decoyTimer = 8;
          state.decoy = {
            x: p.x - p.facing * 30,
            y: p.y,
            bob: 0,
          };
          resolveWallCollisions(state.decoy, 10);
          addParticles(pu.x, pu.y, '#d9a477', 14, 4);
          state.weaponBanner = { text: 'DOBLE DE RIESGO 8S!', color: '#f0b878', life: 1.9 };
        } else if (pu.kind === 'boxoffice') {
          state.boxOfficeTimer = 15;
          addParticles(pu.x, pu.y, '#ffd24a', 14, 4);
          state.weaponBanner = { text: 'TAQUILLA X2 15S!', color: '#ffe885', life: 1.8 };
        } else if (pu.kind === 'vacuum') {
          state.vacuumTimer = 7;
          addParticles(pu.x, pu.y, '#8ef0ff', 16, 4);
          state.weaponBanner = { text: 'ASPIRADORA 7S!', color: '#8ef0ff', life: 1.8 };
        }
      }
    }

    // Retirar enemigos marcados como muertos por cualquier fuente de daño
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      if (state.enemies[i].dead) state.enemies.splice(i, 1);
    }
  }

  // --- Dibujo de sprites, efectos y UI pixel art ---
  function getScaledSprite(f, key, src, dw, dh) {
    if (dw === src.width && dh === src.height) return src;
    let cache = f._scaled;
    if (!cache) {
      cache = {};
      f._scaled = cache;
    }
    const ck = `${key}_${dw}x${dh}`;
    let scaled = cache[ck];
    if (!scaled) {
      scaled = document.createElement('canvas');
      scaled.width = dw;
      scaled.height = dh;
      const g = scaled.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.drawImage(src, 0, 0, dw, dh);
      cache[ck] = scaled;
    }
    return scaled;
  }

  function drawSprite(set, frameIdx, x, y, facing, flash = false, scale = HERO_SCALE) {
    if (!set || !set.length) return;
    const idx = ((Math.floor(frameIdx) % set.length) + set.length) % set.length;
    const f = set[idx];
    const key = facing >= 0 ? (flash ? 'rh' : 'r') : (flash ? 'lh' : 'l');
    const src = facing >= 0
      ? (flash ? f.rightHit : f.right)
      : (flash ? f.leftHit : f.left);

    const dw = Math.round(src.width * scale);
    const dh = Math.round(src.height * scale);
    const rx = Math.round(x);
    const ry = Math.round(y);
    const halfW = Math.floor(dw / 2);
    const halfH = Math.floor(dh / 2);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.fillRect(rx - halfW + Math.round(4 * scale), ry + halfH - Math.round(3 * scale), Math.max(4, dw - Math.round(8 * scale)), Math.max(2, Math.round(4 * scale)));
    ctx.fillRect(rx - halfW + Math.round(2 * scale), ry + halfH - Math.round(2 * scale), Math.max(4, dw - Math.round(4 * scale)), Math.max(2, Math.round(2 * scale)));

    const img = getScaledSprite(f, key, src, dw, dh);
    ctx.drawImage(img, rx - halfW, ry - halfH);
  }

  function drawMuzzleFlash(p) {
    const mx = Math.round(p.x + p.facing * 16);
    const my = Math.round(p.y + 1);
    ctx.fillStyle = 'rgba(255, 136, 36, 0.65)';
    ctx.fillRect(mx - 4, my - 4, 9, 9);
    ctx.fillStyle = '#ffe46b';
    ctx.fillRect(mx - 2, my - 6, 5, 13);
    ctx.fillRect(mx - 6, my - 2, 13, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(mx - 2, my - 2, 5, 5);
  }

  function drawHearts(viewL, viewR, viewT, viewB) {
    for (const h of state.hearts) {
      if (h.x < viewL || h.x > viewR || h.y < viewT || h.y > viewB) continue;
      if (h.life < 3 && Math.floor(h.life * 8) % 2 === 0) continue;
      const bob = Math.round(Math.sin(h.age * 5.5) * 2);
      const hx = Math.round(h.x);
      const hy = Math.round(h.y + bob);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.fillRect(hx - 8, Math.round(h.y) + 9, 16, 3);
      ctx.fillStyle = 'rgba(255, 70, 95, 0.25)';
      ctx.fillRect(hx - 12, hy - 11, 24, 22);

      drawHeart(hx - 11, hy - 10, true, 2);
    }
  }

  function drawReels(viewL, viewR, viewT, viewB) {
    const icon = ICONS.gemSmall;
    const iw = Math.round(icon.width * 1.35);
    const ih = Math.round(icon.height * 1.35);
    for (const reel of state.reels) {
      if (reel.x < viewL || reel.x > viewR || reel.y < viewT || reel.y > viewB) continue;
      if (reel.life < 3 && Math.floor(reel.life * 8) % 2 === 0) continue;
      const bob = Math.round(Math.sin(reel.age * 5.2) * 2);
      const rx = Math.round(reel.x);
      const ry = Math.round(reel.y + bob);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.fillRect(rx - 8, Math.round(reel.y) + 9, 16, 3);
      ctx.fillStyle = 'rgba(105, 255, 107, 0.18)';
      ctx.beginPath();
      ctx.arc(rx, ry, Math.floor(iw * 0.62), 0, Math.PI * 2);
      ctx.fill();

      ctx.drawImage(icon, rx - Math.floor(iw / 2), ry - Math.floor(ih / 2), iw, ih);

      if ((reel.value || 1) >= 2) {
        drawPixelText(`+${reel.value}`, rx, ry + Math.floor(ih / 2) + 2, {
          scale: 1,
          align: 'center',
          color: '#9dff9e',
          shadow: '#12080a',
          shadowX: 1,
          shadowY: 1,
        });
      }
    }
  }

  function drawBullets(viewL, viewR, viewT, viewB) {
    for (const b of state.bullets) {
      if (b.x < viewL || b.x > viewR || b.y < viewT || b.y > viewB) continue;
      const bx = Math.round(b.x);
      const by = Math.round(b.y);
      const nx = Math.cos(b.angle);
      const ny = Math.sin(b.angle);

      if (b.style === 'missile') {
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(b.angle);
        ctx.fillStyle = 'rgba(255, 138, 43, 0.45)';
        ctx.fillRect(-14, -2, 7, 4);
        ctx.fillStyle = '#ffd24a';
        ctx.fillRect(-10, -1, 5, 2);
        ctx.fillStyle = '#c9242b';
        ctx.fillRect(-5, -3, 10, 6);
        ctx.fillStyle = '#e8d8b5';
        ctx.fillRect(2, -2, 4, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(6, -1, 2, 2);
        ctx.restore();
      } else if (b.style === 'plasma') {
        ctx.fillStyle = 'rgba(46, 168, 217, 0.45)';
        ctx.fillRect(Math.round(bx - nx * 7) - 2, Math.round(by - ny * 7) - 2, 4, 4);
        ctx.fillStyle = '#2ea8d9';
        ctx.fillRect(bx - 3, by - 3, 6, 6);
        ctx.fillStyle = '#8ef0ff';
        ctx.fillRect(bx - 2, by - 2, 4, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx - 1, by - 1, 2, 2);
      } else if (b.style === 'bfg') {
        ctx.fillStyle = 'rgba(82, 242, 94, 0.35)';
        ctx.fillRect(Math.round(bx - nx * 8) - 4, Math.round(by - ny * 8) - 4, 8, 8);
        ctx.fillStyle = '#2fa83a';
        ctx.fillRect(bx - 6, by - 6, 12, 12);
        ctx.fillStyle = '#69ff6b';
        ctx.fillRect(bx - 4, by - 4, 8, 8);
        ctx.fillStyle = '#fffbe0';
        ctx.fillRect(bx - 2, by - 2, 4, 4);
      } else if (b.style === 'shotgun') {
        ctx.fillStyle = 'rgba(224, 72, 56, 0.45)';
        ctx.fillRect(Math.round(bx - nx * 5) - 1, Math.round(by - ny * 5) - 1, 3, 3);
        ctx.fillStyle = '#e04838';
        ctx.fillRect(bx - 3, by - 3, 6, 6);
        ctx.fillStyle = '#ffd24a';
        ctx.fillRect(bx - 1, by - 1, 3, 3);
      } else {
        ctx.fillStyle = 'rgba(255, 122, 24, 0.45)';
        ctx.fillRect(Math.round(bx - nx * 7) - 1, Math.round(by - ny * 7) - 1, 3, 3);
        ctx.fillStyle = '#ff7b1c';
        ctx.fillRect(bx - 3, by - 3, 6, 6);
        ctx.fillStyle = '#ffd24a';
        ctx.fillRect(bx - 2, by - 2, 4, 4);
        ctx.fillStyle = '#fffbe0';
        ctx.fillRect(bx - 1, by - 1, 2, 2);
      }
    }
  }

  function bakeHeartSprite(filled) {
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
    const c = document.createElement('canvas');
    c.width = 11;
    c.height = 10;
    const g = c.getContext('2d');
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        const ch = shape[row][col];
        if (ch === '.') continue;
        if (ch === 'k') g.fillStyle = '#140a0c';
        else if (!filled) g.fillStyle = ch === 'r' ? '#2c191c' : '#3d2428';
        else if (ch === 'h') g.fillStyle = '#ff9c8a';
        else if (ch === 'R') g.fillStyle = '#e03c31';
        else g.fillStyle = '#991b1e';
        g.fillRect(col, row, 1, 1);
      }
    }
    return c;
  }
  const HEART_FULL_CANVAS = bakeHeartSprite(true);
  const HEART_EMPTY_CANVAS = bakeHeartSprite(false);

  function drawHeart(x, y, filled, scale = 2) {
    const img = filled ? HEART_FULL_CANVAS : HEART_EMPTY_CANVAS;
    ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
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

    // Bajas con calavera pixel art 2x y películas recogidas con carrete
    const killsStr = String(state.kills);
    const killsW = measurePixelText(killsStr, 2);
    const killsRight = HUD_BUTTONS.pause.x - 14;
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
    const skullX = killsRight - killsW - skW - 6;
    ctx.drawImage(ICONS.skull, skullX, 8, skW, skH);

    // Contador de gemas recogidas (desbloquea armas en 35 / 85 / 170)
    const reelsStr = String(state.reelsCollected);
    const reelsW = measurePixelText(reelsStr, 2);
    const reelsRight = skullX - 14;
    drawPixelText(reelsStr, reelsRight, 10, {
      scale: 2,
      align: 'right',
      color: '#ffe885',
      shadow: '#140a0c',
      shadowX: 1,
      shadowY: 1,
    });
    ctx.drawImage(ICONS.gemSmall, reelsRight - reelsW - 18, 9, 15, 15);

    // Botones HUD pixel art
    drawHudIconButton(HUD_BUTTONS.pause, state.screen === 'paused' ? ICONS.play : ICONS.pause, state.screen === 'paused');
    drawHudIconButton(HUD_BUTTONS.menu, ICONS.menu, false);
    drawHudIconButton(HUD_BUTTONS.restart, ICONS.restart, false);
    drawHudIconButton(HUD_BUTTONS.mute, muted ? ICONS.soundOff : ICONS.soundOn, muted);

    // Indicadores de efectos activos
    const activeBadges = [];
    if (state.freezeTimer > 0) activeBadges.push({ label: `HIELO ${Math.ceil(state.freezeTimer)}S`, color: '#8ef0ff' });
    if (state.invisTimer > 0) activeBadges.push({ label: `INVIS ${Math.ceil(state.invisTimer)}S`, color: '#dd8cff' });
    if (state.geminiTimer > 0) activeBadges.push({ label: `GEMELO ${Math.ceil(state.geminiTimer)}S`, color: '#69ff6b' });
    if (state.horseTimer > 0) activeBadges.push({ label: `CABALLO ${Math.ceil(state.horseTimer)}S`, color: '#f0b878' });
    if (state.giantTimer > 0) activeBadges.push({ label: `GIGANTE ${Math.ceil(state.giantTimer)}S`, color: '#ff6b6b' });
    if (state.magnetTimer > 0) activeBadges.push({ label: `IMAN ${Math.ceil(state.magnetTimer)}S`, color: '#ff8a8a' });
    if (state.orbitTimer > 0) activeBadges.push({ label: `ORBIT ${Math.ceil(state.orbitTimer)}S`, color: '#ffd24a' });
    if (state.turretTimer > 0) activeBadges.push({ label: `TORRETA ${Math.ceil(state.turretTimer)}S`, color: '#8ef0ff' });
    if (state.homingTimer > 0) activeBadges.push({ label: `MISILES ${Math.ceil(state.homingTimer)}S`, color: '#ff8a2b' });
    if (state.flameTimer > 0) activeBadges.push({ label: `FUEGO ${Math.ceil(state.flameTimer)}S`, color: '#ff8a2b' });
    if (state.explosiveTimer > 0) activeBadges.push({ label: `EXPLOSIVO ${Math.ceil(state.explosiveTimer)}S`, color: '#ff9c2a' });
    if (state.blackholeTimer > 0) activeBadges.push({ label: `AGUJERO ${Math.ceil(state.blackholeTimer)}S`, color: '#dd8cff' });
    if (state.doubleTimer > 0) activeBadges.push({ label: `DOBLE ${Math.ceil(state.doubleTimer)}S`, color: '#ffe885' });
    if (state.shieldHits > 0) activeBadges.push({ label: `ESCUDO x${state.shieldHits}`, color: '#8ef0ff' });
    if (state.ghostTimer > 0) activeBadges.push({ label: `FANTASMA ${Math.ceil(state.ghostTimer)}S`, color: '#bff4ff' });
    if (state.slowTimer > 0) activeBadges.push({ label: `SLOW ${Math.ceil(state.slowTimer)}S`, color: '#6fb6ff' });
    if (state.decoyTimer > 0) activeBadges.push({ label: `DESPISTAR ${Math.ceil(state.decoyTimer)}S`, color: '#f0b878' });
    if (state.boxOfficeTimer > 0) activeBadges.push({ label: `TAQUILLA X2 ${Math.ceil(state.boxOfficeTimer)}S`, color: '#ffe885' });
    if (state.vacuumTimer > 0) activeBadges.push({ label: `ASPIRADORA ${Math.ceil(state.vacuumTimer)}S`, color: '#8ef0ff' });
    let badgeX = 10;
    let badgeRow = 0;
    const badgeY = HUD_TOP_H + 8;
    for (const b of activeBadges) {
      const bw = measurePixelText(b.label, 1) + 10;
      if (badgeX + bw > W - 8 && badgeX > 10) {
        badgeX = 10;
        badgeRow += 1;
      }
      const by = badgeY + badgeRow * 16;
      ctx.fillStyle = 'rgba(12, 7, 10, 0.85)';
      ctx.fillRect(badgeX, by, bw, 13);
      ctx.fillStyle = b.color;
      ctx.fillRect(badgeX, by, bw, 1);
      ctx.fillRect(badgeX, by + 12, bw, 1);
      drawPixelText(b.label, badgeX + 5, by + 3, {
        scale: 1,
        color: b.color,
        shadow: '#0c0506',
        shadowX: 1,
        shadowY: 1,
      });
      badgeX += bw + 6;
    }

    // Barra inferior de controles 100% pixel art
    ctx.fillStyle = 'rgba(10, 6, 7, 0.82)';
    ctx.fillRect(0, H - HUD_BOTTOM_H, W, HUD_BOTTOM_H);
    ctx.fillStyle = '#331e21';
    ctx.fillRect(0, H - HUD_BOTTOM_H, W, 1);

    const activeWeapon = getWeaponForReels(state.reelsCollected);
    const hint = usedTouch
      ? `ARMA: ${activeWeapon.name}   ARRASTRA PARA MOVER`
      : (W < 480
        ? `ARMA: ${activeWeapon.name}  WASD  M  R`
        : `ARMA: ${activeWeapon.name}   WASD: MOVER   M: SONIDO   R: REINICIAR   ESC: MENU`);
    drawPixelText(hint, W / 2, H - HUD_BOTTOM_H + 7, {
      scale: 1,
      align: 'center',
      color: '#c2b19f',
      shadow: '#0c0506',
      shadowX: 1,
      shadowY: 1,
    });

    if (state.weaponBanner) {
      const bw = measurePixelText(state.weaponBanner.text, 2) + 24;
      const bx = Math.round((W - bw) / 2);
      const by = HUD_TOP_H + 10;
      ctx.fillStyle = 'rgba(14, 7, 9, 0.9)';
      ctx.fillRect(bx, by, bw, 26);
      ctx.fillStyle = state.weaponBanner.color;
      ctx.fillRect(bx, by, bw, 2);
      ctx.fillRect(bx, by + 24, bw, 2);
      drawPixelText(state.weaponBanner.text, W / 2, by + 6, {
        scale: 2,
        align: 'center',
        color: state.weaponBanner.color,
        shadow: '#0c0506',
        shadowX: 1,
        shadowY: 1,
      });
    }
  }

  function drawNukes(viewL, viewR, viewT, viewB) {
    const icon = ICONS.nuke;
    const iw = icon.width * 2;
    const ih = icon.height * 2;

    for (const nk of state.nukes) {
      if (nk.x < viewL || nk.x > viewR || nk.y < viewT || nk.y > viewB) continue;
      const bob = Math.round(Math.sin(nk.age * 4.5) * 2);
      const nx = Math.round(nk.x);
      const ny = Math.round(nk.y + bob);
      const pulse = 0.18 + 0.14 * Math.sin(nk.age * 7);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.fillRect(nx - 11, Math.round(nk.y) + 12, 22, 4);
      ctx.fillStyle = `rgba(255, 224, 64, ${pulse.toFixed(2)})`;
      ctx.fillRect(nx - 16, ny - 16, 32, 32);

      ctx.drawImage(icon, nx - Math.floor(iw / 2), ny - Math.floor(ih / 2), iw, ih);
    }
  }

  const POWERUP_RENDER_META = {
    freeze: { icon: ICONS.freeze, halo: 'rgba(110, 225, 255,', label: 'FREEZE', color: '#8ef0ff' },
    invis: { icon: ICONS.invis, halo: 'rgba(205, 130, 255,', label: 'INVIS', color: '#dd8cff' },
    gemini: { icon: ICONS.gemini, halo: 'rgba(105, 255, 107,', label: 'GEMELO', color: '#69ff6b' },
    horse: { icon: ICONS.horse, halo: 'rgba(235, 165, 95,', label: 'CABALLO', color: '#f0b878' },
    giant: { icon: ICONS.giant, halo: 'rgba(255, 90, 90,', label: '2X', color: '#ff6b6b' },
    magnet: { icon: ICONS.magnet, halo: 'rgba(255, 90, 90,', label: 'IMAN', color: '#ff8a8a' },
    orbit: { icon: ICONS.orbit, halo: 'rgba(255, 210, 74,', label: 'ORBIT', color: '#ffd24a' },
    turret: { icon: ICONS.turret, halo: 'rgba(110, 225, 255,', label: 'TORRETA', color: '#8ef0ff' },
    homing: { icon: ICONS.homing, halo: 'rgba(255, 138, 43,', label: 'MISILES', color: '#ff8a2b' },
    flame: { icon: ICONS.flame, halo: 'rgba(255, 138, 43,', label: 'FUEGO', color: '#ff8a2b' },
    explosive: { icon: ICONS.explosive, halo: 'rgba(255, 156, 42,', label: 'EXPLOSIVO', color: '#ff9c2a' },
    blackhole: { icon: ICONS.blackhole, halo: 'rgba(173, 78, 214,', label: 'AGUJERO', color: '#dd8cff' },
    fireworks: { icon: ICONS.fireworks, halo: 'rgba(255, 210, 74,', label: 'BOMBARDEO', color: '#ffd24a' },
    double: { icon: ICONS.double, halo: 'rgba(255, 232, 133,', label: 'DOBLE', color: '#ffe885' },
    shield: { icon: ICONS.shield, halo: 'rgba(110, 225, 255,', label: 'ESCUDO', color: '#8ef0ff' },
    ghost: { icon: ICONS.ghost, halo: 'rgba(150, 240, 255,', label: 'FANTASMA', color: '#bff4ff' },
    slow: { icon: ICONS.slow, halo: 'rgba(90, 150, 255,', label: 'SLOW', color: '#6fb6ff' },
    decoy: { icon: ICONS.decoy, halo: 'rgba(220, 170, 120,', label: 'DESPISTAR', color: '#f0b878' },
    boxoffice: { icon: ICONS.boxoffice, halo: 'rgba(255, 220, 90,', label: 'X2', color: '#ffe885' },
    vacuum: { icon: ICONS.vacuum, halo: 'rgba(142, 240, 255,', label: 'ASPIRADORA', color: '#8ef0ff' },
  };

  function drawPowerups(viewL, viewR, viewT, viewB) {
    for (const pu of state.powerups) {
      if (pu.x < viewL || pu.x > viewR || pu.y < viewT || pu.y > viewB) continue;
      const m = POWERUP_RENDER_META[pu.kind];
      const iw = m.icon.width * 2;
      const ih = m.icon.height * 2;
      const bob = Math.round(Math.sin(pu.age * 4.8) * 2);
      const px = Math.round(pu.x);
      const py = Math.round(pu.y + bob);
      const pulse = (0.18 + 0.14 * Math.sin(pu.age * 6.5)).toFixed(2);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
      ctx.fillRect(px - 10, Math.round(pu.y) + 12, 20, 4);
      ctx.fillStyle = `${m.halo} ${pulse})`;
      ctx.fillRect(px - 15, py - 15, 30, 30);

      ctx.drawImage(m.icon, px - Math.floor(iw / 2), py - Math.floor(ih / 2), iw, ih);

      drawPixelText(m.label, px, py + 17, {
        scale: 1,
        align: 'center',
        color: m.color,
        shadow: '#0c0506',
        shadowX: 1,
        shadowY: 1,
      });
    }
  }

  function drawBlasts() {
    for (const bl of state.blasts) {
      const t = 1 - Math.max(0, bl.life / bl.maxLife);
      const r = bl.r * (0.45 + 0.55 * t);
      const a = Math.max(0, bl.life / bl.maxLife);
      ctx.fillStyle = `rgba(255, 156, 42, ${(a * 0.18).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(Math.round(bl.x), Math.round(bl.y), r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(255, 232, 133, ${(a * 0.8).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function drawFireworks() {
    for (const fw of state.fireworks) {
      const ry = Math.round(fw.y - Math.max(0, fw.delay) * 300);
      const rx = Math.round(fw.x);
      ctx.fillStyle = 'rgba(255, 210, 74, 0.35)';
      ctx.fillRect(rx - 1, ry, 2, 10);
      ctx.fillStyle = '#ffd24a';
      ctx.fillRect(rx - 2, ry - 4, 4, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(rx - 1, ry - 3, 2, 2);
    }
  }

  function drawFlame() {
    if (state.flameTimer <= 0) return;
    const p = state.player;
    const aim = p.aimAngle || (p.facing > 0 ? 0 : Math.PI);
    const ca = Math.cos(aim);
    const sa = Math.sin(aim);
    ctx.globalAlpha = 0.75;
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const dist = 16 + t * 150;
      const half = 4 + t * 44;
      const steps = 1 + Math.floor(t * 2);
      ctx.fillStyle = t < 0.3 ? '#fff7b2' : (t < 0.65 ? '#ffd24a' : '#ff7b1c');
      for (let k = -steps; k <= steps; k++) {
        const off = (k / steps) * half + (Math.random() * 2 - 1) * 4;
        const fx = Math.round(p.x + ca * dist - sa * off);
        const fy = Math.round(p.y + sa * dist + ca * off);
        const sz = 2 + Math.round((1 - t) * 4);
        ctx.fillRect(fx, fy, sz, sz);
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawBlackhole() {
    const bh = state.blackhole;
    if (!bh) return;
    const bx = Math.round(bh.x);
    const by = Math.round(bh.y);
    const pulse = Math.sin(state.time * 8) * 3;
    ctx.fillStyle = 'rgba(8, 3, 14, 0.82)';
    ctx.beginPath();
    ctx.arc(bx, by, 50 + pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(173, 78, 214, 0.9)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(221, 140, 255, 0.85)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(bx, by, 38 + pulse, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const a = state.time * 3 + (Math.PI * 2 * i) / 7;
      const rr = 20 + Math.sin(state.time * 6 + i) * 8;
      ctx.fillStyle = i % 2 === 0 ? '#dd8cff' : '#ad4ed6';
      ctx.fillRect(Math.round(bx + Math.cos(a) * rr) - 2, Math.round(by + Math.sin(a) * rr) - 2, 4, 4);
    }
  }

  function drawOrbit() {
    if (state.orbitTimer <= 0) return;
    const p = state.player;
    const orbCount = 4;
    const orbRadius = 46;
    for (let oi = 0; oi < orbCount; oi++) {
      const oa = state.orbitAngle + (Math.PI * 2 * oi) / orbCount;
      const ox = Math.round(p.x + Math.cos(oa) * orbRadius);
      const oy = Math.round(p.y + Math.sin(oa) * orbRadius);
      const spark = 0.35 + 0.35 * Math.sin(state.orbitAngle * 4 + oi);
      ctx.fillStyle = `rgba(255, 210, 74, ${(0.18 + spark * 0.2).toFixed(2)})`;
      ctx.fillRect(ox - 9, oy - 9, 18, 18);
      ctx.drawImage(ICONS.orbit, ox - 8, oy - 8, 16, 16);
    }
  }

  function drawTurret() {
    if (!state.turret || state.turretTimer <= 0) return;
    const tu = state.turret;
    const tx = Math.round(tu.x);
    const ty = Math.round(tu.y);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(tx - 14, ty + 8, 28, 5);
    ctx.fillStyle = `rgba(110, 225, 255, ${(0.12 + 0.08 * Math.sin(state.time * 8)).toFixed(2)})`;
    ctx.fillRect(tx - 18, ty - 26, 36, 36);
    ctx.drawImage(ICONS.turret, tx - 15, ty - 26, 30, 30);
    if (tu.muzzle > 0) {
      const mx = tx + Math.cos(tu.angle) * 17;
      const my = ty - 11 + Math.sin(tu.angle) * 17;
      ctx.fillStyle = '#8ef0ff';
      ctx.fillRect(Math.round(mx) - 3, Math.round(my) - 3, 6, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(mx) - 1, Math.round(my) - 1, 3, 3);
    }
  }

  function drawDecoy() {
    if (!state.decoy || state.decoyTimer <= 0) return;
    const d = state.decoy;
    const dx = Math.round(d.x);
    const dy = Math.round(d.y + Math.round(Math.sin(state.time * 5) * 2));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(dx - 14, Math.round(d.y) + 8, 28, 5);
    ctx.drawImage(ICONS.decoy, dx - 15, dy - 26, 30, 30);

    // Anillo de cuenta atrás
    const frac = Math.max(0, state.decoyTimer / 8);
    ctx.strokeStyle = `rgba(255, 210, 74, ${(0.35 + 0.3 * Math.sin(state.time * 10)).toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(dx, dy - 3, 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
    ctx.stroke();
  }

  function drawShield() {
    if (state.shieldHits <= 0) return;
    const p = state.player;
    const r = (state.giantTimer > 0 ? 34 : 23) + Math.sin(state.time * 9) * 1.5;
    ctx.fillStyle = 'rgba(110, 225, 255, 0.13)';
    ctx.beginPath();
    ctx.arc(Math.round(p.x), Math.round(p.y), r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(142, 240, 255, 0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(Math.round(p.x), Math.round(p.y), r - 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawShockwave() {
    const sw = state.shockwave;
    if (!sw) return;
    const t = 1 - Math.max(0, sw.life / sw.maxLife);
    const r = 12 + t * sw.maxR;
    const alpha = Math.max(0, sw.life / sw.maxLife);
    ctx.fillStyle = `rgba(255, 250, 210, ${(alpha * 0.16).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(Math.round(sw.x), Math.round(sw.y), r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 247, 178, ${(alpha * 0.85).toFixed(2)})`;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 255, 255, ${(alpha * 0.9).toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(Math.round(sw.x), Math.round(sw.y), Math.max(1, r - 4), 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawBarrel(br) {
    const bx = Math.round(br.x);
    const by = Math.round(br.y);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(bx - 11, by + 12, 22, 4);
    const fuseBlink = br.fuse !== null && Math.floor(state.time * 30) % 2 === 0;
    const baseIcon = br.kind === 'toxic'
      ? ICONS.barrelToxic
      : (br.kind === 'pit' ? ICONS.barrelPit : ICONS.barrel);
    const img = (br.hitFlash > 0 || fuseBlink) ? ICONS.barrelHit : baseIcon;
    const jitter = br.fuse !== null ? Math.round(Math.random() * 2 - 1) : 0;
    ctx.drawImage(img, bx - 12 + jitter, by - 15, 24, 30);
    // Barril dañado: chispas y humo
    if (br.hp < br.maxHp) {
      if (Math.floor(state.time * 12 + br.x) % 3 === 0) {
        ctx.fillStyle = br.kind === 'toxic' ? '#9dff5e' : (br.kind === 'pit' ? '#8ef0ff' : '#ffd24a');
        ctx.fillRect(bx + 3, by - 18, 2, 2);
      }
      ctx.fillStyle = 'rgba(60, 50, 48, 0.55)';
      const sm = Math.round((state.time * 14 + br.y) % 10);
      ctx.fillRect(bx - 2, by - 20 - sm, 3, 3);
    }
  }

  function drawWasteSquares(viewL, viewR, viewT, viewB) {
    const t = state.time;
    const vis = [];
    for (const sq of state.wasteSquares) {
      if (sq.x + sq.rx + 4 < viewL || sq.x - sq.rx - 4 > viewR || sq.y + sq.ry + 4 < viewT || sq.y - sq.ry - 4 > viewB) continue;
      if (sq.life < 2.5 && Math.floor(sq.life * 8) % 2 === 0) continue;
      vis.push(sq);
    }
    if (!vis.length) return;
    // 1) Borde oscuro continuo
    for (const sq of vis) {
      fillPixelRoundedRect(ctx, sq.x, sq.y, sq.rx + 3, sq.ry + 3, 10, '#1b3310');
    }
    // 2) Relleno verde ácido continuo
    for (const sq of vis) {
      fillPixelRoundedRect(ctx, sq.x, sq.y, sq.rx, sq.ry, 8, '#38b522');
    }
    // 3) Brillo interior y burbujas animadas
    for (const sq of vis) {
      fillPixelRoundedRect(ctx, sq.x - 2, sq.y - 3, sq.rx * 0.65, sq.ry * 0.55, 5, '#59d934');
      const bx = Math.round(sq.x + Math.sin(t * 2.5 + sq.seed) * (sq.rx * 0.5));
      const by = Math.round(sq.y + Math.cos(t * 2.1 + sq.seed) * (sq.ry * 0.45));
      ctx.fillStyle = '#d9ffb3';
      ctx.fillRect(bx, by, 3, 3);
    }
  }

  function drawVacuum() {
    if (state.vacuumTimer <= 0) return;
    const p = state.player;
    const dir = p.facing;
    const isSucking = state.vacuumTimer > 1.4;
    const vx = Math.round(p.x + dir * 18);
    const vy = Math.round(p.y);
    const t = state.time;

    if (isSucking) {
      // Cono de succión translúcido hacia delante
      const coneLen = 112;
      const mouthX = vx + dir * 6;
      ctx.fillStyle = 'rgba(142, 240, 255, 0.13)';
      ctx.beginPath();
      ctx.moveTo(mouthX, vy - 5);
      ctx.lineTo(mouthX + dir * coneLen, vy - 46);
      ctx.lineTo(mouthX + dir * coneLen, vy + 46);
      ctx.lineTo(mouthX, vy + 5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(210, 252, 255, 0.16)';
      ctx.beginPath();
      ctx.moveTo(mouthX, vy - 3);
      ctx.lineTo(mouthX + dir * (coneLen * 0.65), vy - 22);
      ctx.lineTo(mouthX + dir * (coneLen * 0.65), vy + 22);
      ctx.lineTo(mouthX, vy + 3);
      ctx.closePath();
      ctx.fill();

      // Líneas de viento entrando hacia la boquilla
      ctx.strokeStyle = 'rgba(190, 248, 255, 0.72)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const phase = (t * 2.8 + i / 6) % 1;
        const dist = (1 - phase) * coneLen + 10;
        const spread = ((i % 3) - 1) * 26 * (dist / coneLen);
        const sx = mouthX + dir * dist;
        const sy = vy + spread + Math.sin(t * 9 + i) * 3;
        const ex = mouthX + dir * Math.max(4, dist - 18);
        const ey = vy + spread * 0.72;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      }

      // Vórtice giratorio en la boca
      ctx.strokeStyle = 'rgba(142, 240, 255, 0.78)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 2; i++) {
        const r = 8 + ((1 - ((t * 3 + i * 0.5) % 1)) * 14);
        ctx.beginPath();
        ctx.arc(mouthX + dir * 4, vy, r, t * 7 + i * Math.PI, t * 7 + i * Math.PI + 1.4);
        ctx.stroke();
      }
    }

    // Dibujo pixel-art de la boquilla/aspiradora acoplada al protagonista
    ctx.save();
    if (!isSucking && Math.floor(t * 10) % 2 === 0) {
      ctx.globalAlpha = 0.55;
    }
    // Manguera / cuerpo metálico
    ctx.fillStyle = '#1b2633';
    ctx.fillRect(dir > 0 ? vx - 12 : vx + 2, vy - 4, 10, 8);
    ctx.fillStyle = '#4e6782';
    ctx.fillRect(dir > 0 ? vx - 10 : vx + 3, vy - 2, 7, 4);
    // Campana de succión
    ctx.fillStyle = '#1b2633';
    ctx.fillRect(dir > 0 ? vx - 2 : vx - 7, vy - 7, 9, 14);
    ctx.fillStyle = isSucking ? '#8ef0ff' : '#ffd24a';
    ctx.fillRect(dir > 0 ? vx : vx - 5, vy - 5, 5, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(dir > 0 ? vx + 3 : vx - 6, vy - 4, 3, 8);
    ctx.restore();
  }

  function drawSpikedWheels(viewL, viewR, viewT, viewB) {
    const t = state.time;
    for (const wh of SPIKED_WHEELS) {
      if (wh.x + wh.r + 10 < viewL || wh.x - wh.r - 10 > viewR || wh.y + wh.r + 10 < viewT || wh.y - wh.r - 10 > viewB) continue;
      const wx = Math.round(wh.x);
      const wy = Math.round(wh.y);
      const ang = t * wh.speed * wh.dir + wh.seed;

      // Sombra en el suelo
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.arc(wx + 2, wy + 4, wh.r + 3, 0, Math.PI * 2);
      ctx.fill();

      // 8 pinchos de hierro forjado medievales con borde oscuro y filo brillante
      for (let i = 0; i < 8; i++) {
        const a = ang + (Math.PI * 2 * i) / 8;
        const tipX = Math.round(wx + Math.cos(a) * (wh.r + 8));
        const tipY = Math.round(wy + Math.sin(a) * (wh.r + 8));
        const b1X = Math.round(wx + Math.cos(a - 0.25) * (wh.r - 2));
        const b1Y = Math.round(wy + Math.sin(a - 0.25) * (wh.r - 2));
        const b2X = Math.round(wx + Math.cos(a + 0.25) * (wh.r - 2));
        const b2Y = Math.round(wy + Math.sin(a + 0.25) * (wh.r - 2));
        const midX = Math.round(wx + Math.cos(a) * (wh.r - 1));
        const midY = Math.round(wy + Math.sin(a) * (wh.r - 1));

        // Base oscura del pincho
        ctx.fillStyle = '#1a171c';
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(b1X, b1Y);
        ctx.lineTo(b2X, b2Y);
        ctx.closePath();
        ctx.fill();

        // Cara sombreada (acero medio)
        ctx.fillStyle = '#737e8c';
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(b1X, b1Y);
        ctx.lineTo(midX, midY);
        ctx.closePath();
        ctx.fill();

        // Filo iluminado (acero claro)
        ctx.fillStyle = '#d4dee8';
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(midX, midY);
        ctx.lineTo(b2X, b2Y);
        ctx.closePath();
        ctx.fill();
      }

      // Aro exterior de hierro forjado
      ctx.fillStyle = '#1a171c';
      ctx.beginPath();
      ctx.arc(wx, wy, wh.r + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#48505c';
      ctx.beginPath();
      ctx.arc(wx, wy, wh.r - 1, 0, Math.PI * 2);
      ctx.fill();

      // Madera medieval envejecida interior
      ctx.fillStyle = '#3b2314';
      ctx.beginPath();
      ctx.arc(wx, wy, wh.r - 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5c3921';
      ctx.beginPath();
      ctx.arc(wx, wy, wh.r - 6, 0, Math.PI * 2);
      ctx.fill();

      // 4 radios de madera y hierro giratorios (textura pixel)
      ctx.strokeStyle = '#2b180d';
      ctx.lineWidth = 4;
      for (let i = 0; i < 4; i++) {
        const a = ang + (Math.PI * i) / 2;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(Math.round(wx + Math.cos(a) * (wh.r - 4)), Math.round(wy + Math.sin(a) * (wh.r - 4)));
        ctx.stroke();
      }
      ctx.strokeStyle = '#784c2c';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const a = ang + (Math.PI * i) / 2;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(Math.round(wx + Math.cos(a) * (wh.r - 5)), Math.round(wy + Math.sin(a) * (wh.r - 5)));
        ctx.stroke();
      }

      // Remaches metálicos pixelados alrededor del aro
      for (let i = 0; i < 8; i++) {
        const a = ang + (Math.PI * 2 * i) / 8 + Math.PI / 8;
        const rx = Math.round(wx + Math.cos(a) * (wh.r - 2.5));
        const ry = Math.round(wy + Math.sin(a) * (wh.r - 2.5));
        ctx.fillStyle = '#1a171c';
        ctx.fillRect(rx - 1, ry - 1, 3, 3);
        ctx.fillStyle = '#b9c6d4';
        ctx.fillRect(rx - 1, ry - 1, 2, 2);
      }

      // Eje central de hierro forjado con perno rojo medieval
      ctx.fillStyle = '#1a171c';
      ctx.fillRect(wx - 6, wy - 6, 12, 12);
      ctx.fillStyle = '#606b78';
      ctx.fillRect(wx - 5, wy - 5, 10, 10);
      ctx.fillStyle = '#a3b0bf';
      ctx.fillRect(wx - 4, wy - 4, 4, 4);
      ctx.fillStyle = '#a82822';
      ctx.fillRect(wx - 2, wy - 2, 4, 4);
      ctx.fillStyle = '#eb5949';
      ctx.fillRect(wx - 2, wy - 2, 2, 2);
    }
  }

  function drawCorpses(viewL, viewR, viewT, viewB) {
    if (!state.corpses.length) return;
    ctx.save();
    ctx.globalAlpha = 0.28;
    for (const cp of state.corpses) {
      if (cp.x < viewL || cp.x > viewR || cp.y < viewT || cp.y > viewB) continue;
      const set = SPRITES[cp.kind];
      if (!set || !set.length) continue;
      const f = set[((cp.frame % set.length) + set.length) % set.length];
      const key = cp.facing >= 0 ? 'r' : 'l';
      const src = cp.facing >= 0 ? f.right : f.left;
      const dw = Math.round(src.width * cp.scale);
      const dh = Math.round(src.height * cp.scale);
      const img = getScaledSprite(f, key, src, dw, dh);
      ctx.save();
      ctx.translate(Math.round(cp.x), Math.round(cp.y) + 4);
      ctx.rotate(cp.tilt);
      ctx.drawImage(img, -Math.floor(dw / 2), -Math.floor(dh / 2));
      ctx.restore();
    }
    ctx.restore();
  }

  function drawFlyers() {
    if (!state.flyers.length) return;
    for (const fl of state.flyers) {
      const set = SPRITES[fl.kind];
      if (!set || !set.length) continue;
      const f = set[((fl.frame % set.length) + set.length) % set.length];
      const img = fl.facing >= 0 ? f.right : f.left;
      const prog = 1 - Math.max(0, fl.life / fl.maxLife);
      const zoom = fl.baseScale * (1 + prog * prog * 6.5);
      const alpha = prog > 0.72 ? Math.max(0, 1 - (prog - 0.72) / 0.28) : 1;
      const dw = Math.round(img.width * zoom);
      const dh = Math.round(img.height * zoom);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(Math.round(fl.x), Math.round(fl.y));
      ctx.rotate(fl.rot);
      ctx.drawImage(img, -Math.floor(dw / 2), -Math.floor(dh / 2), dw, dh);
      ctx.restore();
    }
  }

  function drawPits(viewL, viewR, viewT, viewB) {
    const t = state.time;
    const drawRRect = (cx, cy, half, rad) => {
      const x = cx - half;
      const y = cy - half;
      const s = half * 2;
      const rr = Math.min(rad, half);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.lineTo(x + s - rr, y);
      ctx.quadraticCurveTo(x + s, y, x + s, y + rr);
      ctx.lineTo(x + s, y + s - rr);
      ctx.quadraticCurveTo(x + s, y + s, x + s - rr, y + s);
      ctx.lineTo(x + rr, y + s);
      ctx.quadraticCurveTo(x, y + s, x, y + s - rr);
      ctx.lineTo(x, y + rr);
      ctx.quadraticCurveTo(x, y, x + rr, y);
      ctx.closePath();
    };
    for (const pit of state.pits) {
      if (pit.x + pit.r < viewL || pit.x - pit.r > viewR || pit.y + pit.r < viewT || pit.y - pit.r > viewB) continue;
      const px = Math.round(pit.x);
      const py = Math.round(pit.y);
      const openFrac = pit.armDelay > 0 ? (1 - pit.armDelay / 0.45) : 1;
      const r = Math.max(6, Math.round(pit.r * (0.4 + 0.6 * openFrac)));
      const corner = Math.max(4, Math.round(r * 0.28));
      // Borde agrietado (cuadrado redondeado)
      ctx.fillStyle = '#3a2b28';
      drawRRect(px, py, r + 4, corner + 2);
      ctx.fill();
      ctx.fillStyle = '#1b1315';
      drawRRect(px, py, r + 2, corner + 1);
      ctx.fill();
      // Abismo negro (cuadrado negro redondeado)
      ctx.fillStyle = '#050305';
      drawRRect(px, py, r, corner);
      ctx.fill();
      // Borde sutil de peligro (parpadea mientras se abre)
      ctx.strokeStyle = pit.armDelay > 0
        ? '#8ef0ff'
        : `rgba(142, 240, 255, ${(0.25 + 0.15 * Math.sin(t * 5)).toFixed(2)})`;
      ctx.lineWidth = 1;
      drawRRect(px, py, r - 2, Math.max(3, corner - 1));
      ctx.stroke();
    }
  }

  // Burbujas animadas y brillo ondulante sobre las piscinas tóxicas (solo las visibles)
  function drawToxicPools(viewL, viewR, viewT, viewB) {
    const t = state.time;
    for (const pl of TOXIC_POOLS) {
      if (pl.x + pl.rx < viewL || pl.x - pl.rx > viewR || pl.y + pl.ry < viewT || pl.y - pl.ry > viewB) continue;
      const shimmer = Math.round(Math.sin(t * 2.4 + pl.seed) * pl.rx * 0.25);
      ctx.fillStyle = 'rgba(160, 255, 110, 0.35)';
      ctx.fillRect(Math.round(pl.x - pl.rx * 0.3 + shimmer), Math.round(pl.y + pl.ry * 0.15), Math.round(pl.rx * 0.5), 2);
      for (let i = 0; i < 3; i++) {
        const phase = t * 0.9 + i * 0.37 + pl.seed * 0.13;
        const cycle = Math.floor(phase);
        const frac = phase - cycle;
        const ang = pl.seed * 2.3 + i * 2.1 + cycle * 1.7;
        const bx = Math.round(pl.x + Math.sin(ang) * pl.rx * 0.6);
        const by = Math.round(pl.y + Math.cos(ang * 1.3) * pl.ry * 0.5);
        if (frac < 0.8) {
          const sz = 1 + Math.floor(frac * 4);
          ctx.fillStyle = '#b6ff7a';
          ctx.fillRect(bx - (sz >> 1), by - (sz >> 1), sz, sz);
          ctx.fillStyle = '#e6ffc8';
          ctx.fillRect(bx - (sz >> 1), by - (sz >> 1), 1, 1);
        } else {
          // Burbuja que revienta
          ctx.fillStyle = 'rgba(182, 255, 122, 0.7)';
          ctx.fillRect(bx - 3, by, 2, 1);
          ctx.fillRect(bx + 2, by, 2, 1);
          ctx.fillRect(bx, by - 3, 1, 2);
        }
      }
    }
  }

  const MINIMAP_W = 92;
  const MINIMAP_H = Math.round(MINIMAP_W * (WORLD_H / WORLD_W));
  const MINIMAP_PU_COLORS = {
    freeze: '#8ef0ff',
    invis: '#dd8cff',
    gemini: '#69ff6b',
    horse: '#f0b878',
    giant: '#ff6b6b',
    magnet: '#ff8a8a',
    orbit: '#ffd24a',
    turret: '#8ef0ff',
    homing: '#ff8a2b',
    flame: '#ff8a2b',
    explosive: '#ff9c2a',
    blackhole: '#dd8cff',
    fireworks: '#ffd24a',
    double: '#ffe885',
    shield: '#8ef0ff',
    ghost: '#bff4ff',
    slow: '#6fb6ff',
    decoy: '#f0b878',
    boxoffice: '#ffe885',
    vacuum: '#8ef0ff',
  };

  function buildMinimapBgCanvas() {
    const c = document.createElement('canvas');
    c.width = MINIMAP_W + 4;
    c.height = MINIMAP_H + 4;
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(10, 6, 8, 0.78)';
    g.fillRect(0, 0, MINIMAP_W + 4, MINIMAP_H + 4);
    g.fillStyle = '#5a3a2c';
    g.fillRect(0, 0, MINIMAP_W + 4, 1);
    g.fillRect(0, MINIMAP_H + 3, MINIMAP_W + 4, 1);
    g.fillRect(0, 0, 1, MINIMAP_H + 4);
    g.fillRect(MINIMAP_W + 3, 0, 1, MINIMAP_H + 4);

    g.fillStyle = '#3fae22';
    for (const pl of TOXIC_POOLS) {
      const ox = 2 + Math.floor(((pl.x - pl.rx) / WORLD_W) * MINIMAP_W);
      const oy = 2 + Math.floor(((pl.y - pl.ry) / WORLD_H) * MINIMAP_H);
      const ow = Math.max(2, Math.round(((pl.rx * 2) / WORLD_W) * MINIMAP_W));
      const oh = Math.max(2, Math.round(((pl.ry * 2) / WORLD_H) * MINIMAP_H));
      g.fillRect(ox, oy, ow, oh);
    }

    g.fillStyle = '#c9d6e0';
    for (const wh of SPIKED_WHEELS) {
      const ox = 2 + Math.floor((wh.x / WORLD_W) * MINIMAP_W);
      const oy = 2 + Math.floor((wh.y / WORLD_H) * MINIMAP_H);
      g.fillRect(ox - 1, oy - 1, 2, 2);
    }

    g.fillStyle = '#5e3d2b';
    for (const ob of ISLAND_OBSTACLES) {
      const ox = 2 + Math.floor((ob.x / WORLD_W) * MINIMAP_W);
      const oy = 2 + Math.floor((ob.y / WORLD_H) * MINIMAP_H);
      const ow = Math.max(2, Math.round((ob.w / WORLD_W) * MINIMAP_W));
      const oh = Math.max(2, Math.round((ob.h / WORLD_H) * MINIMAP_H));
      g.fillRect(ox, oy, ow, oh);
    }
    return c;
  }
  const MINIMAP_BG_CANVAS = buildMinimapBgCanvas();

  function drawMinimap() {
    const mapW = MINIMAP_W;
    const mapH = MINIMAP_H;
    const mx = W - mapW - 8;
    const my = H - HUD_BOTTOM_H - mapH - 8;

    ctx.drawImage(MINIMAP_BG_CANVAS, mx - 2, my - 2);

    // Bombas nucleares (amarillo brillante)
    ctx.fillStyle = '#ffe84a';
    for (const nk of state.nukes) {
      ctx.fillRect(mx + Math.floor((nk.x / WORLD_W) * mapW) - 1, my + Math.floor((nk.y / WORLD_H) * mapH) - 1, 3, 3);
    }

    // Barriles explosivos (rojo/naranja, verde tóxico, cian hoyo)
    for (const br of state.barrels) {
      ctx.fillStyle = br.kind === 'toxic' ? '#69ff6b' : (br.kind === 'pit' ? '#8ef0ff' : '#ff7b1c');
      ctx.fillRect(mx + Math.floor((br.x / WORLD_W) * mapW), my + Math.floor((br.y / WORLD_H) * mapH), 2, 2);
    }

    // Hoyos abiertos (negro con borde claro)
    ctx.fillStyle = '#8ef0ff';
    for (const pit of state.pits) {
      ctx.fillRect(mx + Math.floor((pit.x / WORLD_W) * mapW) - 1, my + Math.floor((pit.y / WORLD_H) * mapH) - 1, 3, 3);
    }

    // Ítems especiales en minimapa
    for (const pu of state.powerups) {
      ctx.fillStyle = MINIMAP_PU_COLORS[pu.kind] || '#ffffff';
      ctx.fillRect(mx + Math.floor((pu.x / WORLD_W) * mapW), my + Math.floor((pu.y / WORLD_H) * mapH), 2, 2);
    }

    // Corazones (rosa/rojo)
    ctx.fillStyle = '#ff4d6d';
    for (const h of state.hearts) {
      ctx.fillRect(mx + Math.floor((h.x / WORLD_W) * mapW), my + Math.floor((h.y / WORLD_H) * mapH), 2, 2);
    }

    // Enemigos (naranja)
    ctx.fillStyle = '#e04838';
    for (const e of state.enemies) {
      ctx.fillRect(mx + Math.floor((e.x / WORLD_W) * mapW), my + Math.floor((e.y / WORLD_H) * mapH), 1, 1);
    }

    // Jugador (verde brillante)
    const px = mx + Math.floor((state.player.x / WORLD_W) * mapW);
    const py = my + Math.floor((state.player.y / WORLD_H) * mapH);
    ctx.fillStyle = '#69ff6b';
    ctx.fillRect(px - 1, py - 1, 3, 3);
  }

  function drawMenu() {
    ctx.fillStyle = '#0a0507';
    ctx.fillRect(0, 0, W, H);
    const sx = Math.max(0, Math.floor((WORLD_W - W) / 2));
    const sy = Math.max(0, Math.floor((WORLD_H - H) / 2));
    const sw = Math.min(W, WORLD_W - sx);
    const sh = Math.min(H, WORLD_H - sy);
    ctx.drawImage(islandCanvas, sx, sy, sw, sh, 0, 0, sw, sh);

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

    // Sprites decorativos en el menú (protagonista + criaturas MTG/LOTR rotando)
    const decoScale = W < 480 ? 1.6 : 2.1;
    const bobHero = Math.round(Math.sin(ui.menuTime * 3.5) * 2);
    const bobA = Math.round(Math.sin(ui.menuTime * 4.2 + 1.2) * 2);
    const bobB = Math.round(Math.sin(ui.menuTime * 5.6 + 2.4) * 2);
    const heroFrame = 1 + (Math.floor(ui.menuTime * 5) % 2);
    const sideY = MENU_START_BTN.y + MENU_START_BTN.h / 2 + 8;

    drawSprite(SPRITES.hero, heroFrame, Math.round(W * 0.16), sideY + bobHero, 1, false, decoScale);
    if (CREATURE_ROSTER.length > 0) {
      const idx1 = Math.floor(ui.menuTime * 0.6) % CREATURE_ROSTER.length;
      const idx2 = (idx1 + 5) % CREATURE_ROSTER.length;
      const c1 = CREATURE_ROSTER[idx1];
      const c2 = CREATURE_ROSTER[idx2];
      drawSprite(SPRITES[c1.id], Math.floor(ui.menuTime * 4.5), Math.round(W * 0.80), sideY - 14 + bobA, -1, false, c1.scale);
      drawSprite(SPRITES[c2.id], Math.floor(ui.menuTime * 5), Math.round(W * 0.89), sideY + 30 + bobB, -1, false, c2.scale);
    }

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

  function drawPauseOverlay() {
    ctx.fillStyle = 'rgba(10, 4, 5, 0.72)';
    ctx.fillRect(0, 0, W, H);

    const bw = Math.min(340, W - 40);
    const bh = 160;
    const bx = Math.round((W - bw) / 2);
    const by = Math.round((H - bh) / 2);

    ctx.fillStyle = '#180e10';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#6b282c';
    ctx.fillRect(bx, by, bw, 3);
    ctx.fillRect(bx, by + bh - 3, bw, 3);
    ctx.fillRect(bx, by, 3, bh);
    ctx.fillRect(bx + bw - 3, by, 3, bh);

    drawPixelText('PAUSA', W / 2, by + 22, {
      scale: 4,
      align: 'center',
      color: '#ffe885',
      outline: '#140608',
      shadow: '#080203',
      shadowX: 3,
      shadowY: 3,
    });

    drawPixelButton(PAUSE_RESUME_BTN, 'primary');

    drawPixelText('P / ENTER: CONTINUAR', W / 2, by + bh - 22, {
      scale: 1,
      align: 'center',
      color: '#b8a694',
      shadow: '#0e0506',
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

    // Fondo oscuro fuera de la isla (abismo / borde)
    ctx.fillStyle = '#090406';
    ctx.fillRect(0, 0, W, H);

    const shakeX = state.shake > 0 ? Math.round((Math.random() * 2 - 1) * 6 * (state.shake / 0.35)) : 0;
    const shakeY = state.shake > 0 ? Math.round((Math.random() * 2 - 1) * 6 * (state.shake / 0.35)) : 0;
    const camX = Math.round(state.cam.x) + shakeX;
    const camY = Math.round(state.cam.y) + shakeY;

    const viewL = camX - 64;
    const viewR = camX + W + 64;
    const viewT = camY - 64;
    const viewB = camY + H + 64;

    ctx.save();
    ctx.translate(-camX, -camY);

    // Dibujar solo la porción visible de la isla (mucho más eficiente)
    const sx = Math.max(0, camX);
    const sy = Math.max(0, camY);
    const ex = Math.min(WORLD_W, camX + W);
    const ey = Math.min(WORLD_H, camY + H);
    if (ex > sx && ey > sy) {
      ctx.drawImage(islandCanvas, sx, sy, ex - sx, ey - sy, sx, sy, ex - sx, ey - sy);
    }

    drawToxicPools(viewL, viewR, viewT, viewB);
    drawWasteSquares(viewL, viewR, viewT, viewB);
    drawPits(viewL, viewR, viewT, viewB);
    drawSpikedWheels(viewL, viewR, viewT, viewB);
    drawCorpses(viewL, viewR, viewT, viewB);
    drawReels(viewL, viewR, viewT, viewB);
    drawHearts(viewL, viewR, viewT, viewB);
    drawNukes(viewL, viewR, viewT, viewB);
    drawPowerups(viewL, viewR, viewT, viewB);

    for (const pt of state.particles) {
      if (pt.x < viewL || pt.x > viewR || pt.y < viewT || pt.y > viewB) continue;
      const ratio = pt.life / pt.maxLife;
      const sz = Math.max(1, Math.round(pt.size * (0.4 + 0.6 * ratio)));
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x - sz / 2), Math.round(pt.y - sz / 2), sz, sz);
    }

    const p = state.player;
    const drawList = [];
    for (const e of state.enemies) {
      if (e.x >= viewL && e.x <= viewR && e.y >= viewT && e.y <= viewB) {
        drawList.push({ y: e.y, type: 'enemy', ref: e });
      }
    }
    for (const br of state.barrels) {
      if (br.x >= viewL && br.x <= viewR && br.y >= viewT && br.y <= viewB) {
        drawList.push({ y: br.y, type: 'barrel', ref: br });
      }
    }
    drawList.push({ y: p.y, type: 'player', ref: p });
    if (state.twin) drawList.push({ y: state.twin.y, type: 'twin', ref: state.twin });
    drawList.sort((a, b) => a.y - b.y);

    for (const item of drawList) {
      if (item.type === 'barrel') {
        drawBarrel(item.ref);
        continue;
      }
      if (item.type === 'enemy') {
        const e = item.ref;
        drawSprite(SPRITES[e.kind], Math.floor(e.anim), e.x, e.y, e.facing, e.hitFlash > 0, e.scale || 1);
        if (e.burnTimer > 0) {
          const fx = Math.round(e.x);
          const fy = Math.round(e.y);
          const fl = Math.floor(state.time * 14 + e.x) % 3;
          ctx.fillStyle = '#ff5a14';
          ctx.fillRect(fx - 5, fy - 4 - fl, 4, 6);
          ctx.fillRect(fx + 2, fy - 6 + fl, 4, 6);
          ctx.fillStyle = '#ffd24a';
          ctx.fillRect(fx - 3, fy - 3 - fl, 3, 4);
          ctx.fillRect(fx + 3, fy - 4 + fl, 2, 4);
        }
        // Barra de vida pixel art sobre jefes y trolls dañados
        if (e.maxHp && (e.tier === 'boss' || (e.tier === 'large' && e.hp < e.maxHp))) {
          const barW = e.tier === 'boss' ? 42 : 28;
          const bx = Math.round(e.x - barW / 2);
          const by = Math.round(e.y - e.r - 18);
          ctx.fillStyle = '#120a0c';
          ctx.fillRect(bx - 1, by - 1, barW + 2, 5);
          ctx.fillStyle = e.tier === 'boss' ? '#ff5938' : '#ffd24a';
          ctx.fillRect(bx, by, Math.max(1, Math.round((Math.max(0, e.hp) / e.maxHp) * barW)), 3);
        }
        if (state.freezeTimer > 0) {
          ctx.fillStyle = 'rgba(120, 230, 255, 0.28)';
          ctx.fillRect(Math.round(e.x - 16), Math.round(e.y - 19), 32, 38);
          ctx.strokeStyle = '#8ef0ff';
          ctx.lineWidth = 1;
          ctx.strokeRect(Math.round(e.x - 16) + 0.5, Math.round(e.y - 19) + 0.5, 31, 37);
        }
        if (e.stun > 0) {
          const spin = state.time * 8;
          for (let s = 0; s < 3; s++) {
            const a = spin + (Math.PI * 2 * s) / 3;
            const sx = Math.round(e.x + Math.cos(a) * 14);
            const sy = Math.round(e.y - 22 + Math.sin(a) * 4);
            ctx.fillStyle = s % 2 === 0 ? '#ffd24a' : '#fff7b2';
            ctx.fillRect(sx - 2, sy, 4, 2);
            ctx.fillRect(sx, sy - 2, 2, 6);
          }
        }
      } else if (item.type === 'twin') {
        const tw = item.ref;
        ctx.fillStyle = 'rgba(105, 255, 107, 0.24)';
        ctx.fillRect(Math.round(tw.x - 14), Math.round(tw.y + 10), 28, 7);
        ctx.save();
        ctx.globalAlpha = 0.85;
        const twinFrame = tw.moving ? 1 + (Math.floor(tw.walkAnim) % 2) : 0;
        drawSprite(SPRITES.hero, twinFrame, tw.x, tw.y, tw.facing, false, HERO_SCALE);
        ctx.restore();
        if (tw.muzzle > 0) drawMuzzleFlash(tw);
      } else {
        const blink = p.invuln > 0 && Math.floor(p.invuln * 16) % 2 === 0;
        if (!blink) {
          const heroScale = state.giantTimer > 0 ? HERO_SCALE * 2 : HERO_SCALE;
          ctx.save();
          if (state.invisTimer > 0) ctx.globalAlpha = 0.35;
          else if (state.ghostTimer > 0) ctx.globalAlpha = 0.55;
          if (state.horseTimer > 0) {
            const horseScale = state.giantTimer > 0 ? 2.6 : 1.7;
            const horseFrame = p.moving ? Math.floor(p.walkAnim) : 0;
            drawSprite(SPRITES.horse, horseFrame, p.x, p.y + Math.round(7 * (heroScale / HERO_SCALE)), p.facing, false, horseScale);
            const rideOffsetY = Math.round(9 * (heroScale / HERO_SCALE));
            drawSprite(SPRITES.hero, 0, p.x - p.facing * 2, p.y - rideOffsetY, p.facing, false, heroScale);
          } else {
            const heroFrame = p.moving ? 1 + (Math.floor(p.walkAnim) % 2) : 0;
            drawSprite(SPRITES.hero, heroFrame, p.x, p.y, p.facing, false, heroScale);
          }
          ctx.restore();
        }
        if (p.muzzle > 0) {
          drawMuzzleFlash(p);
        }
      }
    }

    drawBullets(viewL, viewR, viewT, viewB);
    drawBlasts();
    drawFireworks();
    drawBlackhole();
    drawVacuum();
    drawFlame();
    drawTurret();
    drawDecoy();
    drawOrbit();
    drawShield();
    drawShockwave();

    // Onda expansiva roja al morir
    if (state.deathRing) {
      const dr = state.deathRing;
      const prog = 1 - dr.life / dr.maxLife;
      const r = Math.round(12 + prog * dr.maxR);
      const alpha = Math.max(0, (1 - prog) * 0.9);
      ctx.strokeStyle = `rgba(255, 55, 45, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(Math.round(dr.x), Math.round(dr.y), r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255, 220, 120, ${(alpha * 0.7).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(Math.round(dr.x), Math.round(dr.y), Math.max(4, r - 6), 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();

    // Tinte azul de cámara lenta
    if (state.slowTimer > 0) {
      ctx.fillStyle = `rgba(70, 120, 255, ${(0.1 + 0.03 * Math.sin(state.time * 6)).toFixed(2)})`;
      ctx.fillRect(0, 0, W, H);
    }

    // Destello nuclear en pantalla completa
    if (state.nukeFlash > 0) {
      const alpha = Math.min(0.85, (state.nukeFlash / 0.45) * 0.85);
      ctx.fillStyle = `rgba(255, 245, 190, ${alpha.toFixed(2)})`;
      ctx.fillRect(0, 0, W, H);
    }

    // Destello rojo en los bordes al perder vida (muy visible)
    if (state.hurtFlash > 0) {
      const a = Math.min(1, state.hurtFlash / 0.4);
      ctx.fillStyle = `rgba(230, 30, 30, ${(a * 0.16).toFixed(2)})`;
      ctx.fillRect(0, 0, W, H);
      const edge = Math.round(6 + a * 10);
      ctx.fillStyle = `rgba(255, 40, 40, ${(a * 0.6).toFixed(2)})`;
      ctx.fillRect(0, 0, W, edge);
      ctx.fillRect(0, H - edge, W, edge);
      ctx.fillRect(0, edge, edge, H - edge * 2);
      ctx.fillRect(W - edge, edge, edge, H - edge * 2);
    }

    // Destello rojo dramático al morir
    if (state.deathFlash > 0) {
      const alpha = Math.min(0.7, (state.deathFlash / 0.65) * 0.7);
      ctx.fillStyle = `rgba(220, 25, 25, ${alpha.toFixed(2)})`;
      ctx.fillRect(0, 0, W, H);
    }

    drawFlyers();
    drawTouchStick();
    drawMinimap();
    drawHud();

    if (state.screen === 'paused') {
      drawPauseOverlay();
    } else if (state.screen === 'gameOver') {
      drawGameOver();
    }
  }

  let last = null;
  function loop(now) {
    const dt = last === null ? 0 : Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  resizeCanvas();
  initMenuEmbers();
  resetGame('menu');
  render();
  requestAnimationFrame(loop);
})();
