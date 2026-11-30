'use strict';

// Criaturas pixel art del universo Magic: The Gathering × El Señor de los Anillos
// 18 criaturas en 3 categorías: normal (8), grande/troll (4) y jefe ocasional (6).
(() => {
  const CREATURE_ROSTER = [
    // --- Normales (tamaño similar al protagonista) ---
    { id: 'orco', name: 'Orco de Mordor', tier: 'normal', hp: 3, speed: 60, r: 12, scale: 1.4, gems: 1, c1: '#5a6e4c', c2: '#2e292d' },
    { id: 'goblin', name: 'Goblin de Moria', tier: 'normal', hp: 2, speed: 78, r: 10, scale: 1.3, gems: 1, c1: '#6e8c3e', c2: '#b83c2a' },
    { id: 'uruk', name: 'Uruk-hai', tier: 'normal', hp: 4, speed: 58, r: 13, scale: 1.45, gems: 2, c1: '#5c3b34', c2: '#d9d4cc' },
    { id: 'elfo', name: 'Elfo del Bosque Negro', tier: 'normal', hp: 3, speed: 74, r: 11, scale: 1.4, gems: 1, c1: '#3a7a42', c2: '#e8c85a' },
    { id: 'nazgul', name: 'Nazgul', tier: 'normal', hp: 4, speed: 72, r: 12, scale: 1.45, gems: 2, c1: '#26232e', c2: '#8ef0ff' },
    { id: 'warg', name: 'Huargo', tier: 'normal', hp: 3, speed: 84, r: 12, scale: 1.4, gems: 1, c1: '#4a4347', c2: '#e04838' },
    { id: 'trasgo', name: 'Trasgo', tier: 'normal', hp: 2, speed: 72, r: 11, scale: 1.32, gems: 1, c1: '#8c6d46', c2: '#ffd24a' },
    { id: 'espectro', name: 'Muerto de los Senderos', tier: 'normal', hp: 3, speed: 66, r: 12, scale: 1.4, gems: 2, c1: '#72e0a8', c2: '#c8ffea' },
    { id: 'forge_devil', name: 'Diablo Carmesi', tier: 'normal', hp: 4, speed: 74, r: 12, scale: 1.85, gems: 2, c1: '#d92b2b', c2: '#ff9c2a', spriteSheet: 'assets/creatures/devil.png' },
    { id: 'forge_goblin', name: 'Goblin Saqueador', tier: 'normal', hp: 2, speed: 82, r: 10, scale: 1.75, gems: 1, c1: '#6e8c3e', c2: '#a6b2bd', spriteSheet: 'assets/creatures/goblin.png' },
    { id: 'forge_wolf_rider', name: 'Jinete de Lobo', tier: 'normal', hp: 4, speed: 88, r: 13, scale: 1.9, gems: 2, c1: '#7a7a85', c2: '#b84c3a', spriteSheet: 'assets/creatures/wolf_rider.png' },

    // --- Grandes / Trolls (un poco más grandes, más vida) ---
    { id: 'troll_caverna', name: 'Troll de las Cavernas', tier: 'large', hp: 9, speed: 44, r: 17, scale: 1.65, gems: 3, c1: '#737d75', c2: '#4f5952' },
    { id: 'olog_hai', name: 'Olog-hai', tier: 'large', hp: 12, speed: 42, r: 18, scale: 1.7, gems: 4, c1: '#52494d', c2: '#9ea8b0' },
    { id: 'ucorno', name: 'Ent Oscuro', tier: 'large', hp: 11, speed: 40, r: 17, scale: 1.68, gems: 3, c1: '#5c3c24', c2: '#ff9c2a' },
    { id: 'arana', name: 'Arana de Cirith Ungol', tier: 'large', hp: 8, speed: 58, r: 16, scale: 1.55, gems: 3, c1: '#2b2430', c2: '#e03c28' },
    { id: 'forge_demon', name: 'Demonio Abisal', tier: 'large', hp: 10, speed: 52, r: 15, scale: 2.0, gems: 3, c1: '#a84b3c', c2: '#ff8a47', spriteSheet: 'assets/creatures/demon.png' },
    { id: 'forge_demon2', name: 'Demonio Cornudo', tier: 'large', hp: 11, speed: 50, r: 15, scale: 2.0, gems: 3, c1: '#c46c3b', c2: '#ffd24a', spriteSheet: 'assets/creatures/demon_2.png' },
    { id: 'forge_troll', name: 'Troll Salvaje', tier: 'large', hp: 10, speed: 45, r: 16, scale: 2.1, gems: 3, c1: '#8c6252', c2: '#4a352e', spriteSheet: 'assets/creatures/troll.png' },

    // --- Jefes / Monstruos grandes ocasionales (mucha vida) ---
    { id: 'balrog', name: 'Balrog de Moria', tier: 'boss', hp: 26, speed: 46, r: 24, scale: 1.95, gems: 8, c1: '#ff6a1a', c2: '#ffe885' },
    { id: 'shelob', name: 'Ella-Larana', tier: 'boss', hp: 24, speed: 52, r: 23, scale: 1.9, gems: 7, c1: '#59236e', c2: '#e03c28' },
    { id: 'guardian', name: 'Guardian en el Agua', tier: 'boss', hp: 28, speed: 40, r: 24, scale: 1.95, gems: 8, c1: '#2f7a70', c2: '#7cf0d8' },
    { id: 'fell_beast', name: 'Bestia Alada', tier: 'boss', hp: 22, speed: 60, r: 22, scale: 1.9, gems: 7, c1: '#332d3b', c2: '#b83c3c' },
    { id: 'mumakil', name: 'Mumakil', tier: 'boss', hp: 34, speed: 36, r: 26, scale: 2.0, gems: 10, c1: '#6e645c', c2: '#e8d8b5' },
    { id: 'rey_brujo', name: 'Rey Brujo de Angmar', tier: 'boss', hp: 28, speed: 50, r: 23, scale: 1.95, gems: 9, c1: '#1f1c26', c2: '#7af0c8' },
  ];

  // Helper de dibujo pixel art con contorno automático de 1px
  function createPixelPainter(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;

    const px = (x, y, col, rw = 1, rh = 1) => {
      g.fillStyle = col;
      g.fillRect(Math.round(x), Math.round(y), Math.round(rw), Math.round(rh));
    };

    const finishOutline = (outlineColor = '#120d10') => {
      const img = g.getImageData(0, 0, w, h);
      const d = img.data;
      const out = new Uint8ClampedArray(d);
      const rO = parseInt(outlineColor.slice(1, 3), 16);
      const gO = parseInt(outlineColor.slice(3, 5), 16);
      const bO = parseInt(outlineColor.slice(5, 7), 16);

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          if (d[i + 3] > 0) continue;
          let near = false;
          if (x > 0 && d[i - 4 + 3] > 0) near = true;
          else if (x < w - 1 && d[i + 4 + 3] > 0) near = true;
          else if (y > 0 && d[i - w * 4 + 3] > 0) near = true;
          else if (y < h - 1 && d[i + w * 4 + 3] > 0) near = true;
          if (near) {
            out[i] = rO;
            out[i + 1] = gO;
            out[i + 2] = bO;
            out[i + 3] = 255;
          }
        }
      }
      img.data.set(out);
      g.putImageData(img, 0, 0);
      return c;
    };

    return { c, g, px, finishOutline };
  }

  function makeVariants(baseCanvas) {
    const w = baseCanvas.width;
    const h = baseCanvas.height;
    const make = (flipX, flashWhite) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.save();
      if (flipX) {
        g.translate(w, 0);
        g.scale(-1, 1);
      }
      g.drawImage(baseCanvas, 0, 0);
      g.restore();
      if (flashWhite) {
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = '#ffffff';
        g.fillRect(0, 0, w, h);
      }
      return c;
    };
    return {
      right: make(false, false),
      left: make(true, false),
      rightHit: make(false, true),
      leftHit: make(true, true),
    };
  }

  function drawCreatureFrame(id, step) {
    const s = step === 1 ? 1 : 0;
    const bob = s ? -1 : 0;

    // --- NORMALES ---
    if (id === 'orco') {
      const { px, finishOutline } = createPixelPainter(22, 24);
      // Casco/cabeza orco
      px(7, 3 + bob, '#3c4538', 8, 2);
      px(6, 5 + bob, '#5a6e4c', 10, 6);
      px(7, 6 + bob, '#788f64', 8, 2);
      px(8, 7 + bob, '#ffd24a', 2, 1); px(12, 7 + bob, '#ffd24a', 2, 1); // ojos
      px(8, 10 + bob, '#e8d8b5', 1, 1); px(13, 10 + bob, '#e8d8b5', 1, 1); // colmillos
      // Torso con armadura
      px(5, 11 + bob, '#2e292d', 12, 7);
      px(6, 12 + bob, '#4f484e', 10, 4);
      px(7, 15 + bob, '#6b492c', 8, 2); // cinturón
      // Cimitarra a la derecha
      px(17, 7 + bob, '#a6b2bd', 2, 7);
      px(18, 6 + bob, '#dce6ef', 2, 3);
      px(16, 13 + bob, '#6b492c', 3, 2);
      // Piernas
      px(6 - s, 18, '#3d3336', 4, 4);
      px(12 + s, 18, '#3d3336', 4, 4);
      return finishOutline();
    }

    if (id === 'goblin') {
      const { px, finishOutline } = createPixelPainter(20, 20);
      // Orejas puntiagudas + cabeza verde
      px(3, 5 + bob, '#6e8c3e', 3, 2); px(14, 5 + bob, '#6e8c3e', 3, 2);
      px(6, 3 + bob, '#597331', 8, 6);
      px(7, 4 + bob, '#85a84c', 6, 3);
      px(7, 6 + bob, '#ff5938', 2, 2); px(11, 6 + bob, '#ff5938', 2, 2);
      // Cuerpo encorvado
      px(6, 9 + bob, '#7a2b22', 8, 6);
      px(7, 10 + bob, '#a83c2e', 6, 3);
      // Daga
      px(14, 9 + bob, '#c9d6e0', 4, 2);
      // Piernas rápidas
      px(6 - s, 15, '#4c6129', 3, 4);
      px(11 + s, 15, '#4c6129', 3, 4);
      return finishOutline();
    }

    if (id === 'uruk') {
      const { px, finishOutline } = createPixelPainter(22, 24);
      // Yelmo Uruk-hai con cresta
      px(7, 2 + bob, '#3b3f45', 8, 5);
      px(9, 1 + bob, '#6b727a', 4, 2);
      px(6, 6 + bob, '#5c3b34', 10, 5);
      px(8, 7 + bob, '#ff9c2a', 2, 1); px(12, 7 + bob, '#ff9c2a', 2, 1);
      // Mano blanca en el yelmo/pecho
      px(10, 4 + bob, '#f2eee6', 2, 2);
      // Armadura pesada + escudo
      px(5, 11 + bob, '#2b2e33', 12, 7);
      px(6, 12 + bob, '#4d535c', 10, 5);
      px(9, 13 + bob, '#f2eee6', 4, 3); // mano blanca
      px(17, 6 + bob, '#b8c4cf', 2, 9); // espada ancha
      // Piernas
      px(6 - s, 18, '#2b2e33', 4, 5);
      px(12 + s, 18, '#2b2e33', 4, 5);
      return finishOutline();
    }

    if (id === 'elfo') {
      const { px, finishOutline } = createPixelPainter(22, 24);
      // Pelo dorado + orejas
      px(7, 2 + bob, '#e8c85a', 8, 4);
      px(6, 5 + bob, '#f0cba8', 10, 5);
      px(8, 7 + bob, '#2ea8d9', 2, 1); px(12, 7 + bob, '#2ea8d9', 2, 1);
      // Capa verde bosque
      px(5, 10 + bob, '#25522c', 12, 8);
      px(7, 11 + bob, '#3a7a42', 8, 6);
      px(9, 11 + bob, '#e8c85a', 4, 1); // broche dorado
      // Arco
      px(17, 7 + bob, '#8c5a32', 2, 9);
      px(16, 8 + bob, '#d9c8a9', 1, 7);
      // Piernas ágiles
      px(7 - s, 18, '#2b472e', 3, 5);
      px(12 + s, 18, '#2b472e', 3, 5);
      return finishOutline();
    }

    if (id === 'nazgul') {
      const { px, finishOutline } = createPixelPainter(22, 24);
      // Capucha negra
      px(7, 2 + bob, '#1f1c26', 8, 8);
      px(6, 5 + bob, '#2f2b3a', 10, 5);
      px(8, 6 + bob, '#0b090f', 6, 3);
      px(9, 7 + bob, '#8ef0ff', 1, 1); px(12, 7 + bob, '#8ef0ff', 1, 1); // ojos espectrales
      // Túnica flotante
      px(5, 10 + bob, '#1b1822', 12, 11);
      px(7, 11 + bob, '#2e2938', 8, 9);
      px(6 - s, 20, '#14111a', 4, 2); px(12 + s, 20, '#14111a', 4, 2);
      // Espada de Morgul
      px(17, 6 + bob, '#7ce8ff', 2, 10);
      px(16, 14 + bob, '#5a5f6b', 4, 2);
      return finishOutline();
    }

    if (id === 'warg') {
      const { px, finishOutline } = createPixelPainter(24, 18);
      // Cuerpo lobuno horizontal
      px(4, 6 + bob, '#3a3438', 14, 7);
      px(6, 7 + bob, '#544c52', 10, 4);
      // Cabeza y hocico a la derecha
      px(15, 4 + bob, '#4a4347', 7, 6);
      px(16, 2 + bob, '#3a3438', 2, 3); // oreja
      px(19, 6 + bob, '#e04838', 2, 1); // ojo rojo
      px(20, 8 + bob, '#e8d8b5', 2, 1); // colmillo
      // Cola
      px(2, 6 + bob, '#2e292c', 3, 3);
      // 4 patas galopando
      px(5 + s, 13, '#2b2629', 3, 4);
      px(9 - s, 13, '#2b2629', 3, 4);
      px(14 + s, 13, '#2b2629', 3, 4);
      px(18 - s, 13, '#2b2629', 3, 4);
      return finishOutline();
    }

    if (id === 'trasgo') {
      const { px, finishOutline } = createPixelPainter(22, 20);
      // Cabeza encorvada
      px(6, 4 + bob, '#755a3a', 9, 6);
      px(7, 5 + bob, '#96764d', 7, 3);
      px(8, 6 + bob, '#ffd24a', 2, 2); px(12, 6 + bob, '#ffd24a', 2, 2);
      // Cuerpo + harapos
      px(5, 10 + bob, '#4a3828', 11, 6);
      px(6, 11 + bob, '#634d37', 9, 4);
      // Lanza
      px(16, 3 + bob, '#6b492c', 2, 14);
      px(16, 1 + bob, '#c9d6e0', 2, 3);
      // Piernas
      px(6 - s, 16, '#59432d', 3, 3);
      px(12 + s, 16, '#59432d', 3, 3);
      return finishOutline();
    }

    if (id === 'espectro') {
      const { px, finishOutline } = createPixelPainter(22, 24);
      // Yelmo + cráneo espectral verde
      px(7, 3 + bob, '#45a87a', 8, 7);
      px(8, 4 + bob, '#94f7c8', 6, 5);
      px(9, 6 + bob, '#153b2b', 1, 2); px(12, 6 + bob, '#153b2b', 1, 2);
      // Armadura fantasmal
      px(5, 10 + bob, '#388c66', 12, 9);
      px(7, 11 + bob, '#72e0a8', 8, 6);
      // Cola etérea
      px(7 + s, 19, '#52c48e', 3, 3);
      px(12 - s, 19, '#52c48e', 3, 3);
      // Espada espectral
      px(17, 6 + bob, '#c8ffea', 2, 9);
      return finishOutline('#123325');
    }

    // --- GRANDES / TROLLS ---
    if (id === 'troll_caverna') {
      const { px, finishOutline } = createPixelPainter(26, 28);
      // Cabeza pequeña y hombros enormes
      px(9, 2 + bob, '#69736b', 8, 6);
      px(10, 4 + bob, '#ffd24a', 2, 1); px(14, 4 + bob, '#ffd24a', 2, 1);
      // Torso masivo
      px(4, 8 + bob, '#5b665d', 18, 12);
      px(6, 9 + bob, '#7c877e', 14, 8);
      px(7, 17 + bob, '#5c422c', 12, 3); // taparrabos
      // Garrote de piedra gigante
      px(21, 5 + bob, '#6b6661', 4, 13);
      px(22, 6 + bob, '#8f8881', 2, 9);
      // Piernas gruesas
      px(6 - s, 20, '#4f5952', 5, 7);
      px(15 + s, 20, '#4f5952', 5, 7);
      return finishOutline();
    }

    if (id === 'olog_hai') {
      const { px, finishOutline } = createPixelPainter(26, 28);
      // Casco de hierro
      px(8, 2 + bob, '#454c54', 10, 6);
      px(10, 5 + bob, '#ff6a1a', 2, 1); px(14, 5 + bob, '#ff6a1a', 2, 1);
      // Pecho blindado
      px(4, 8 + bob, '#343940', 18, 12);
      px(6, 9 + bob, '#5c646e', 14, 9);
      px(8, 11 + bob, '#8b959e', 10, 3); // placa metálica
      // Maza de hierro con púas
      px(21, 4 + bob, '#7c8894', 4, 7);
      px(22, 11 + bob, '#5c422c', 2, 8);
      // Piernas blindadas
      px(6 - s, 20, '#343940', 5, 7);
      px(15 + s, 20, '#343940', 5, 7);
      return finishOutline();
    }

    if (id === 'ucorno') {
      const { px, finishOutline } = createPixelPainter(26, 28);
      // Copa oscura con ramas
      px(4, 2 + bob, '#294726', 18, 8);
      px(6, 3 + bob, '#3d6938', 14, 5);
      // Tronco con rostro
      px(7, 9 + bob, '#4f331e', 12, 12);
      px(9, 10 + bob, '#6e492c', 8, 9);
      px(9, 12 + bob, '#ff9c2a', 2, 2); px(15, 12 + bob, '#ff9c2a', 2, 2); // ojos ámbar
      // Ramas-brazos
      px(2, 11 + bob, '#4f331e', 5, 3);
      px(19, 11 + bob, '#4f331e', 5, 3);
      // Raíces-piernas
      px(6 - s, 21, '#3d2515', 5, 6);
      px(15 + s, 21, '#3d2515', 5, 6);
      return finishOutline();
    }

    if (id === 'arana') {
      const { px, finishOutline } = createPixelPainter(28, 22);
      // Abdomen + cefalotórax
      px(6, 5 + bob, '#26202b', 16, 10);
      px(9, 6 + bob, '#42364a', 10, 6);
      // Ojos rojos múltiples
      px(10, 12 + bob, '#e03c28', 2, 2); px(13, 12 + bob, '#ff7a59', 2, 2); px(16, 12 + bob, '#e03c28', 2, 2);
      // 8 patas animadas
      for (let i = 0; i < 4; i++) {
        const yOff = (i % 2 === s) ? 0 : 2;
        px(1, 6 + i * 3 + yOff, '#332b38', 5, 2);
        px(22, 6 + i * 3 + (2 - yOff), '#332b38', 5, 2);
      }
      return finishOutline();
    }

    // --- JEFES / MONSTRUOS GRANDES ---
    if (id === 'balrog') {
      const { px, finishOutline } = createPixelPainter(34, 36);
      // Alas de sombra y fuego
      px(2, 8 + bob, '#261418', 7, 15); px(25, 8 + bob, '#261418', 7, 15);
      px(4, 10 + bob, '#9e2618', 4, 10); px(26, 10 + bob, '#9e2618', 4, 10);
      // Cuernos curvados
      px(8, 2 + bob, '#4a3d38', 3, 5); px(23, 2 + bob, '#4a3d38', 3, 5);
      px(10, 4 + bob, '#6e5c54', 2, 3); px(22, 4 + bob, '#6e5c54', 2, 3);
      // Cabeza y melena de fuego
      px(11, 5 + bob, '#291518', 12, 8);
      px(13, 4 + bob, '#ff6a1a', 8, 3);
      px(13, 8 + bob, '#ffe885', 2, 2); px(19, 8 + bob, '#ffe885', 2, 2);
      // Torso ardiente
      px(8, 13 + bob, '#261418', 18, 13);
      px(11, 15 + bob, '#e04820', 12, 8);
      px(13, 17 + bob, '#ffd24a', 8, 4);
      // Látigo de fuego
      px(26, 16 + bob, '#ff8a2b', 6, 2);
      px(29, 18 + bob, '#ffe885', 4, 2);
      // Piernas demoníacas
      px(9 - s, 26, '#261418', 6, 8);
      px(19 + s, 26, '#261418', 6, 8);
      return finishOutline();
    }

    if (id === 'shelob') {
      const { px, finishOutline } = createPixelPainter(34, 28);
      // Gran abdomen morado oscuro con marcas
      px(7, 3 + bob, '#2b1336', 20, 14);
      px(10, 5 + bob, '#59236e', 14, 9);
      px(13, 7 + bob, '#8f3ab0', 8, 4);
      // Cabeza y colmillos venenosos
      px(11, 16 + bob, '#1f1226', 12, 6);
      px(13, 18 + bob, '#ff3b30', 2, 2); px(16, 18 + bob, '#ff9c2a', 2, 2); px(19, 18 + bob, '#ff3b30', 2, 2);
      px(13, 22 + bob, '#69ff6b', 2, 3); px(19, 22 + bob, '#69ff6b', 2, 3);
      // Patas colosales
      for (let i = 0; i < 4; i++) {
        const yOff = (i % 2 === s) ? 0 : 2;
        px(1, 7 + i * 4 + yOff, '#3a1c47', 6, 3);
        px(27, 7 + i * 4 + (2 - yOff), '#3a1c47', 6, 3);
      }
      return finishOutline();
    }

    if (id === 'guardian') {
      const { px, finishOutline } = createPixelPainter(34, 32);
      // Cuerpo bulboso acuático
      px(8, 4 + bob, '#215952', 18, 16);
      px(11, 6 + bob, '#348c80', 12, 11);
      px(12, 10 + bob, '#ffd24a', 3, 2); px(19, 10 + bob, '#ffd24a', 3, 2);
      px(13, 15 + bob, '#122623', 8, 4);
      px(14, 15 + bob, '#e8d8b5', 2, 2); px(18, 15 + bob, '#e8d8b5', 2, 2);
      // Tentáculos ondulantes
      for (let i = 0; i < 5; i++) {
        const tx = 3 + i * 6 + (i % 2 === s ? 1 : -1);
        px(tx, 20, '#2c7369', 4, 10);
        px(tx + 1, 22, '#6be0cc', 2, 6);
      }
      return finishOutline();
    }

    if (id === 'fell_beast') {
      const { px, finishOutline } = createPixelPainter(34, 30);
      // Alas extendidas
      const wingY = s ? 4 : 9;
      px(1, wingY, '#26212e', 11, 10); px(22, wingY, '#26212e', 11, 10);
      px(3, wingY + 2, '#42394f', 7, 5); px(24, wingY + 2, '#42394f', 7, 5);
      // Cuello largo y cabeza dracónica
      px(13, 3 + bob, '#363040', 8, 10);
      px(14, 6 + bob, '#ff4d4d', 2, 2); px(18, 6 + bob, '#ff4d4d', 2, 2);
      // Cuerpo + cola
      px(11, 12 + bob, '#2b2633', 12, 11);
      px(14, 23 + bob, '#363040', 6, 5);
      return finishOutline();
    }

    if (id === 'mumakil') {
      const { px, finishOutline } = createPixelPainter(36, 34);
      // Plataforma de guerra encima
      px(10, 2 + bob, '#6e472b', 16, 6);
      px(12, 3 + bob, '#b8322a', 12, 3);
      // Cuerpo gigante gris-marrón
      px(4, 8 + bob, '#59514a', 26, 16);
      px(7, 10 + bob, '#756b62', 20, 11);
      // Cabeza, trompa y colmillos enormes
      px(25, 10 + bob, '#696058', 8, 11);
      px(29, 13 + bob, '#ffd24a', 2, 2);
      px(31, 17 + bob, '#59514a', 3, 9); // trompa
      px(27, 20 + bob, '#f0e6cc', 7, 3); // colmillos
      // 4 patas columna
      px(6 + s, 24, '#47403a', 5, 8);
      px(13 - s, 24, '#47403a', 5, 8);
      px(20 + s, 24, '#47403a', 5, 8);
      px(26 - s, 24, '#47403a', 5, 8);
      return finishOutline();
    }

    // rey_brujo (Rey Brujo de Angmar)
    const { px, finishOutline } = createPixelPainter(34, 36);
    // Corona de hierro con 5 púas
    px(10, 2 + bob, '#7c8894', 2, 6);
    px(13, 1 + bob, '#a3aeb8', 2, 7);
    px(16, 0 + bob, '#dce6ef', 2, 8);
    px(19, 1 + bob, '#a3aeb8', 2, 7);
    px(22, 2 + bob, '#7c8894', 2, 6);
    px(10, 7 + bob, '#47515c', 14, 4);
    px(13, 9 + bob, '#7af0c8', 2, 2); px(19, 9 + bob, '#7af0c8', 2, 2);
    // Túnica real oscura + aura
    px(7, 11 + bob, '#191621', 20, 21);
    px(10, 13 + bob, '#2e293d', 14, 17);
    px(14, 15 + bob, '#59c7a6', 6, 11);
    // Mangual gigante
    px(27, 10 + bob, '#8b959e', 5, 6);
    px(28, 16 + bob, '#47515c', 2, 10);
    // Base flotante
    px(9 - s, 31, '#120f17', 6, 3);
    px(19 + s, 31, '#120f17', 6, 3);
    return finishOutline();
  }

  function sliceSheetFrame(img, sx, sy, sw, sh) {
    const c = document.createElement('canvas');
    c.width = sw;
    c.height = sh;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    return c;
  }

  function buildCreatureSprites() {
    const out = {};
    for (const c of CREATURE_ROSTER) {
      if (c.spriteSheet) {
        const blank = document.createElement('canvas');
        blank.width = 16;
        blank.height = 16;
        const placeholder = makeVariants(blank);
        const pair = [placeholder, placeholder];
        out[c.id] = pair;

        const img = new Image();
        img.onload = () => {
          pair[0] = makeVariants(sliceSheetFrame(img, 0, 32, 16, 16));
          pair[1] = makeVariants(sliceSheetFrame(img, 16, 32, 16, 16));
        };
        img.src = c.spriteSheet;
      } else {
        out[c.id] = [
          makeVariants(drawCreatureFrame(c.id, 0)),
          makeVariants(drawCreatureFrame(c.id, 1)),
        ];
      }
    }
    return out;
  }

  window.CREATURE_ROSTER = CREATURE_ROSTER;
  window.buildCreatureSprites = buildCreatureSprites;
})();
