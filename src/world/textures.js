import * as THREE from 'three';

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function configureTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true, maxAnisotropy = 8 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const pbrCache = new Map();

// =========================================================================
// 1. AUTHENTIC WEATHERED BOGOTÁ PRESSED TERRACOTTA BRICK (PBR)
// =========================================================================
export function createBrickTextures(maxAnisotropy = 8, tint = null) {
  const key = `brick_${tint || 'std'}_${maxAnisotropy}`;
  if (pbrCache.has(key)) return pbrCache.get(key);

  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  ctx.fillStyle = tint ? '#6f221d' : '#9c9285';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#242424';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#f5f5f5';
  rCtx.fillRect(0, 0, size, size);

  const rand = seededRand(tint ? 44019 : 196206);
  const rows = 24;
  const cols = 10;
  const mortar = 2.6;
  const rowH = size / rows;
  const colW = size / cols;

  const tones = tint
    ? [
        [156, 44, 36],
        [146, 38, 32],
        [166, 52, 42],
        [134, 34, 29],
      ]
    : [
        [154, 68, 48],
        [166, 76, 52],
        [136, 58, 41],
        [174, 84, 58],
        [124, 52, 37],
        [158, 76, 53],
        [144, 66, 48],
      ];

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 1 ? colW * 0.5 : 0;
    for (let c = -1; c <= cols; c++) {
      const base = tones[Math.floor(rand() * tones.length)];
      const j = (rand() - 0.5) * 24;
      const cr = Math.min(255, Math.max(0, Math.round(base[0] + j)));
      const cg = Math.min(255, Math.max(0, Math.round(base[1] + j * 0.62)));
      const cb = Math.min(255, Math.max(0, Math.round(base[2] + j * 0.48)));

      const x = c * colW + offset + mortar * 0.5;
      const y = r * rowH + mortar * 0.5;
      const w = colW - mortar;
      const h = rowH - mortar;

      ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
      ctx.fillRect(x, y, w, h);

      // Kiln-fired top bevel & bottom mortar cast shadow
      const grad = ctx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, 'rgba(255,225,195,0.10)');
      grad.addColorStop(0.55, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(28,10,6,0.22)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);

      for (let s = 0; s < 4; s++) {
        ctx.fillStyle = rand() > 0.45 ? 'rgba(48,16,10,0.20)' : 'rgba(232,188,152,0.11)';
        ctx.fillRect(x + rand() * (w - 3), y + rand() * (h - 2), 2 + rand() * 3.5, 1 + rand() * 1.8);
      }

      const bv = Math.round(182 + rand() * 64);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x, y, w, h);

      const rv = Math.round(180 + rand() * 62);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x, y, w, h);
    }
  }

  // Bogotan rain weathering & subtle vertical soot streaks
  for (let i = 0; i < 75; i++) {
    const sx = rand() * size;
    const sw = 3 + rand() * 18;
    ctx.fillStyle = rand() > 0.32 ? 'rgba(36, 26, 20, 0.055)' : 'rgba(214, 204, 190, 0.03)';
    ctx.fillRect(sx, 0, sw, size);
  }

  const res = {
    map: configureTexture(albedoCanvas, { repeatX: 1, repeatY: 1, srgb: true, maxAnisotropy }),
    bumpMap: configureTexture(bumpCanvas, { repeatX: 1, repeatY: 1, srgb: false, maxAnisotropy }),
    roughnessMap: configureTexture(roughCanvas, { repeatX: 1, repeatY: 1, srgb: false, maxAnisotropy }),
  };
  pbrCache.set(key, res);
  return res;
}

// =========================================================================
// 2. PAINTED MASONRY / STUCCO WITH BOGOTÁ RAIN WEATHERING (PBR)
// =========================================================================
export function createStuccoTexture(baseHex, seed = 101, maxAnisotropy = 8) {
  const key = `stucco_${baseHex}_${seed}_${maxAnisotropy}`;
  if (pbrCache.has(key)) return pbrCache.get(key);

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const rand = seededRand(seed);
  for (let i = 0; i < 3600; i++) {
    const bright = rand() > 0.5;
    ctx.fillStyle = bright ? 'rgba(255,255,255,0.038)' : 'rgba(0,0,0,0.048)';
    const s = 1 + rand() * 3;
    ctx.fillRect(rand() * size, rand() * size, s, s);

    const bv = Math.round(104 + rand() * 48);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(rand() * size, rand() * size, 2, 2);
  }

  for (let y = 0; y < size; y += 64) {
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    ctx.fillRect(0, y, size, 1.5);
  }
  for (let i = 0; i < 38; i++) {
    ctx.fillStyle = 'rgba(22,24,28,0.05)';
    ctx.fillRect(rand() * size, 0, 3 + rand() * 14, size);
  }

  const topGrad = ctx.createLinearGradient(0, 0, 0, 46);
  topGrad.addColorStop(0, 'rgba(0,0,0,0.16)');
  topGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, size, 46);

  const botGrad = ctx.createLinearGradient(0, size - 40, 0, size);
  botGrad.addColorStop(0, 'rgba(0,0,0,0)');
  botGrad.addColorStop(1, 'rgba(0,0,0,0.17)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, size - 40, size, 40);

  const res = {
    map: configureTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true, maxAnisotropy }),
    bumpMap: configureTexture(bumpCanvas, { repeatX: 1, repeatY: 1, srgb: false, maxAnisotropy }),
  };
  pbrCache.set(key, res);
  return res;
}

// =========================================================================
// 3. WEATHERED ETERNIT & CLAY TILE ROOFS + CONCRETE ROOF SLAB (PBR)
// =========================================================================
export function createEternitRoofTexture(maxAnisotropy = 8) {
  const key = `eternit_${maxAnisotropy}`;
  if (pbrCache.has(key)) return pbrCache.get(key);

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  ctx.fillStyle = '#737470';
  ctx.fillRect(0, 0, size, size);

  const rand = seededRand(88211);
  for (let x = 0; x < size; x += 8) {
    const g = ctx.createLinearGradient(x, 0, x + 8, 0);
    g.addColorStop(0, 'rgba(255,255,255,0.14)');
    g.addColorStop(0.5, 'rgba(0,0,0,0.20)');
    g.addColorStop(1, 'rgba(255,255,255,0.09)');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 8, size);

    const bg = bCtx.createLinearGradient(x, 0, x + 8, 0);
    bg.addColorStop(0, '#cfcfcf');
    bg.addColorStop(0.5, '#333333');
    bg.addColorStop(1, '#cfcfcf');
    bCtx.fillStyle = bg;
    bCtx.fillRect(x, 0, 8, size);
  }

  for (let y = 0; y < size; y += 64) {
    ctx.fillStyle = 'rgba(22,22,20,0.32)';
    ctx.fillRect(0, y, size, 2.5);
  }

  for (let i = 0; i < 48; i++) {
    const mx = rand() * size;
    const my = rand() * size;
    const r = 10 + rand() * 34;
    const grd = ctx.createRadialGradient(mx, my, 2, mx, my, r);
    grd.addColorStop(0, rand() > 0.45 ? 'rgba(54,58,48,0.20)' : 'rgba(155,152,144,0.18)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(mx, my, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const res = {
    map: configureTexture(canvas, { repeatX: 2.5, repeatY: 2.5, srgb: true, maxAnisotropy }),
    bumpMap: configureTexture(bumpCanvas, { repeatX: 2.5, repeatY: 2.5, srgb: false, maxAnisotropy }),
  };
  pbrCache.set(key, res);
  return res;
}

export function createClayTileTexture(maxAnisotropy = 8) {
  const key = `clay_${maxAnisotropy}`;
  if (pbrCache.has(key)) return pbrCache.get(key);

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#9c3a22';
  ctx.fillRect(0, 0, size, size);
  const rand = seededRand(55123);

  const cols = 12;
  const rows = 8;
  const cw = size / cols;
  const rh = size / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cw;
      const y = r * rh;
      const g = ctx.createLinearGradient(x, y, x + cw, y);
      const shift = Math.round((rand() - 0.5) * 28);
      g.addColorStop(0, `rgb(${110 + shift},${36 + shift * 0.4},${22})`);
      g.addColorStop(0.5, `rgb(${186 + shift},${74 + shift * 0.5},${44})`);
      g.addColorStop(1, `rgb(${96 + shift},${28 + shift * 0.3},${16})`);
      ctx.fillStyle = g;
      ctx.fillRect(x, y, cw, rh - 1);
      ctx.fillStyle = 'rgba(36,10,6,0.48)';
      ctx.fillRect(x, y + rh - 2.5, cw, 2.5);
    }
  }
  const tex = configureTexture(canvas, { repeatX: 4, repeatY: 1.5, srgb: true, maxAnisotropy });
  pbrCache.set(key, tex);
  return tex;
}

export function createBogotaRoofPBR(style = 'concrete', maxAnisotropy = 8) {
  const key = `roof_${style}_${maxAnisotropy}`;
  if (pbrCache.has(key)) return pbrCache.get(key);

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  const rand = seededRand(style === 'clay' ? 77112 : 66109);

  if (style === 'clay') {
    ctx.fillStyle = '#9a4028';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#606060';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#d8d8d8';
    rCtx.fillRect(0, 0, size, size);
    const cols = 12;
    const rows = 8;
    const cw = size / cols;
    const rh = size / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * cw;
        const y = r * rh;
        const shift = Math.round((rand() - 0.5) * 26);
        const g = ctx.createLinearGradient(x, y, x + cw, y);
        g.addColorStop(0, `rgb(${114 + shift},${42 + shift * 0.4},${25})`);
        g.addColorStop(0.5, `rgb(${182 + shift},${76 + shift * 0.5},${46})`);
        g.addColorStop(1, `rgb(${100 + shift},${34 + shift * 0.3},${20})`);
        ctx.fillStyle = g;
        ctx.fillRect(x, y, cw, rh - 1);
        ctx.fillStyle = 'rgba(38,14,8,0.45)';
        ctx.fillRect(x, y + rh - 2.5, cw, 2.5);

        const bg = bCtx.createLinearGradient(x, y, x + cw, y);
        bg.addColorStop(0, '#444444');
        bg.addColorStop(0.5, '#e2e2e2');
        bg.addColorStop(1, '#444444');
        bCtx.fillStyle = bg;
        bCtx.fillRect(x, y, cw, rh - 1);
      }
    }
  } else {
    // Weathered Bogotá flat concrete terrace with waterproofing membrane & parapet rim
    ctx.fillStyle = '#757470';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#dedede';
    rCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 3600; i++) {
      const v = 96 + Math.floor(rand() * 44);
      ctx.fillStyle = `rgba(${v},${v},${v - 4},0.35)`;
      ctx.fillRect(rand() * size, rand() * size, 2 + rand() * 3, 2 + rand() * 3);
    }
    // Bituminous waterproofing roll seams
    for (let x = 0; x < size; x += 64) {
      ctx.fillStyle = 'rgba(35,36,38,0.34)';
      ctx.fillRect(x, 0, 2, size);
      bCtx.fillStyle = '#404040';
      bCtx.fillRect(x, 0, 2, size);
    }
    // Moss / rainwater weathering spots
    for (let i = 0; i < 24; i++) {
      const mx = rand() * size;
      const my = rand() * size;
      const rad = 14 + rand() * 36;
      const g = ctx.createRadialGradient(mx, my, 2, mx, my, rad);
      g.addColorStop(0, rand() > 0.4 ? 'rgba(46,48,42,0.28)' : 'rgba(130,126,118,0.22)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(mx, my, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    // Parapet concrete border edge
    ctx.strokeStyle = '#9c968c';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, size - 10, size - 10);
    ctx.strokeStyle = 'rgba(24,24,26,0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(11, 11, size - 22, size - 22);
    bCtx.strokeStyle = '#e5e5e5';
    bCtx.lineWidth = 10;
    bCtx.strokeRect(5, 5, size - 10, size - 10);
  }

  const res = {
    map: configureTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true, maxAnisotropy }),
    bumpMap: configureTexture(bumpCanvas, { repeatX: 1, repeatY: 1, srgb: false, maxAnisotropy }),
    roughnessMap: configureTexture(roughCanvas, { repeatX: 1, repeatY: 1, srgb: false, maxAnisotropy }),
  };
  pbrCache.set(key, res);
  return res;
}

// =========================================================================
// 4. BOGOTÁ IDU SIDEWALK LOSETAS (MODULAR CONCRETE TILES — PBR)
// =========================================================================
export function createSidewalkLosetaPBR(maxAnisotropy = 8) {
  const key = `loseta_${maxAnisotropy}`;
  if (pbrCache.has(key)) return pbrCache.get(key);

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  // Dark sandy joints between IDU concrete pavers
  ctx.fillStyle = '#5c5a55';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#1e1e1e';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#f2f2f2';
  rCtx.fillRect(0, 0, size, size);

  const rand = seededRand(42071);
  const grid = 8; // 8x8 modular 40cm Bogotá sidewalk losetas
  const step = size / grid;
  const gap = 3;

  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      const x = c * step + gap * 0.5;
      const y = r * step + gap * 0.5;
      const w = step - gap;
      const h = step - gap;
      const base = 182 + Math.floor((rand() - 0.5) * 20);
      const warm = Math.floor((rand() - 0.5) * 6);

      ctx.fillStyle = `rgb(${base + warm},${base},${base - 4})`;
      ctx.fillRect(x, y, w, h);

      // Subtle bevel edge lighting per loseta
      ctx.fillStyle = 'rgba(255,255,250,0.14)';
      ctx.fillRect(x, y, w, 2);
      ctx.fillRect(x, y, 2, h);
      ctx.fillStyle = 'rgba(42,40,36,0.16)';
      ctx.fillRect(x, y + h - 2.5, w, 2.5);
      ctx.fillRect(x + w - 2.5, y, 2.5, h);

      // Brushed cement micro-speckle
      for (let i = 0; i < 42; i++) {
        const sp = base + (rand() > 0.5 ? 18 : -22);
        ctx.fillStyle = `rgba(${sp},${sp},${sp - 2},0.35)`;
        ctx.fillRect(x + rand() * (w - 2), y + rand() * (h - 2), 2, 2);
      }

      const bv = Math.round(196 + rand() * 34);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x + 1, y + 1, w - 2, h - 2);

      const rv = Math.round(186 + rand() * 42);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x, y, w, h);
    }
  }

  // Realistic urban foot-traffic & rain weathering blotches
  for (let i = 0; i < 24; i++) {
    const mx = rand() * size;
    const my = rand() * size;
    const rad = 20 + rand() * 54;
    const g = ctx.createRadialGradient(mx, my, 4, mx, my, rad);
    g.addColorStop(0, rand() > 0.45 ? 'rgba(60,58,52,0.14)' : 'rgba(235,232,224,0.10)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(mx, my, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  const res = {
    map: configureTexture(canvas, { repeatX: 3, repeatY: 3, srgb: true, maxAnisotropy }),
    bumpMap: configureTexture(bumpCanvas, { repeatX: 3, repeatY: 3, srgb: false, maxAnisotropy }),
    roughnessMap: configureTexture(roughCanvas, { repeatX: 3, repeatY: 3, srgb: false, maxAnisotropy }),
  };
  pbrCache.set(key, res);
  return res;
}

export function createConcreteTexture(maxAnisotropy = 8) {
  return createSidewalkLosetaPBR(maxAnisotropy).map;
}

// =========================================================================
// 5. BOGOTÁ ANTEJARDÍN ADOQUÍN DE LADRILLO (PBR)
// =========================================================================
export function createBogotaAdoquinPBR(maxAnisotropy = 8) {
  const key = `adoquin_${maxAnisotropy}`;
  if (pbrCache.has(key)) return pbrCache.get(key);

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  ctx.fillStyle = '#524b43';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#202020';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#f0f0f0';
  rCtx.fillRect(0, 0, size, size);

  const rand = seededRand(7806);
  const rows = 18;
  const cols = 10;
  const rw = size / cols;
  const rh = size / rows;
  const palette = ['#b26850', '#9f5d47', '#b9775e', '#a38d7c', '#988b7f', '#aa6b54'];

  for (let r = 0; r < rows; r++) {
    const off = r % 2 === 0 ? 0 : rw * 0.5;
    for (let c = -1; c <= cols; c++) {
      const col = palette[Math.floor(rand() * palette.length)];
      const x = c * rw + off + 2;
      const y = r * rh + 2;
      const w = rw - 4;
      const h = rh - 4;
      ctx.fillStyle = col;
      ctx.fillRect(x, y, w, h);

      ctx.fillStyle = 'rgba(255,244,230,0.12)';
      ctx.fillRect(x, y, w, 2.5);
      ctx.fillStyle = 'rgba(30,18,12,0.18)';
      ctx.fillRect(x, y + h - 2.5, w, 2.5);

      const bv = Math.round(188 + rand() * 50);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x, y, w, h);

      const rv = Math.round(184 + rand() * 52);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x, y, w, h);
    }
  }

  const res = {
    map: configureTexture(canvas, { repeatX: 4, repeatY: 12, srgb: true, maxAnisotropy }),
    bumpMap: configureTexture(bumpCanvas, { repeatX: 4, repeatY: 12, srgb: false, maxAnisotropy }),
    roughnessMap: configureTexture(roughCanvas, { repeatX: 4, repeatY: 12, srgb: false, maxAnisotropy }),
  };
  pbrCache.set(key, res);
  return res;
}

export function createCobbleTexture(maxAnisotropy = 8) {
  return createBogotaAdoquinPBR(maxAnisotropy).map;
}

// =========================================================================
// 6. WORN BOGOTÁ ASPHALT (PATCHES, TIRE TRACKS, CRACKS — PBR)
// =========================================================================
function drawWornAsphaltBase(ctx, bCtx, rCtx, size, seed) {
  ctx.fillStyle = '#404347';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#7e7e7e';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#dedede';
  rCtx.fillRect(0, 0, size, size);

  const rand = seededRand(seed);

  // Subtle longitudinal tire wear bands (darker & slightly smoother where wheels roll)
  const tracks = [size * 0.24, size * 0.36, size * 0.64, size * 0.76];
  tracks.forEach((tx) => {
    const g = ctx.createLinearGradient(tx - 26, 0, tx + 26, 0);
    g.addColorStop(0, 'rgba(26,28,32,0)');
    g.addColorStop(0.5, 'rgba(26,28,32,0.22)');
    g.addColorStop(1, 'rgba(26,28,32,0)');
    ctx.fillStyle = g;
    ctx.fillRect(tx - 26, 0, 52, size);

    const rg = rCtx.createLinearGradient(tx - 24, 0, tx + 24, 0);
    rg.addColorStop(0, 'rgba(155,155,155,0)');
    rg.addColorStop(0.5, 'rgba(155,155,155,0.45)');
    rg.addColorStop(1, 'rgba(155,155,155,0)');
    rCtx.fillStyle = rg;
    rCtx.fillRect(tx - 24, 0, 48, size);
  });

  // Authentic Bogotá repaired utility/asphalt patches with darker tar seal border
  for (let i = 0; i < 10; i++) {
    const px = rand() * (size - 80);
    const py = rand() * (size - 80);
    const pw = 36 + rand() * 84;
    const ph = 32 + rand() * 96;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(46,49,53,0.52)' : 'rgba(84,87,90,0.34)';
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = 'rgba(22,23,26,0.58)';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(px, py, pw, ph);

    bCtx.strokeStyle = '#383838';
    bCtx.lineWidth = 2.2;
    bCtx.strokeRect(px, py, pw, ph);
    rCtx.strokeStyle = '#929292'; // Glossy tar seam catches evening light!
    rCtx.lineWidth = 3;
    rCtx.strokeRect(px, py, pw, ph);
  }

  // Multi-scale mineral aggregate grit
  for (let i = 0; i < 14500; i++) {
    const v = 46 + Math.floor(rand() * 58);
    ctx.fillStyle = `rgba(${v},${v + 1},${v + 2},0.56)`;
    const sz = rand() > 0.85 ? 2.5 : 1.6;
    const gx = rand() * size;
    const gy = rand() * size;
    ctx.fillRect(gx, gy, sz, sz);

    if (i % 3 === 0) {
      const bv = Math.round(90 + rand() * 110);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(gx, gy, 2, 2);
    }
  }

  // Organic branching pavement hairline cracks
  for (let i = 0; i < 9; i++) {
    let cx = rand() * size;
    let cy = rand() * size;
    ctx.strokeStyle = 'rgba(18,19,22,0.48)';
    ctx.lineWidth = 1.4;
    bCtx.strokeStyle = '#181818';
    bCtx.lineWidth = 1.8;
    ctx.beginPath();
    bCtx.beginPath();
    ctx.moveTo(cx, cy);
    bCtx.moveTo(cx, cy);
    for (let s = 0; s < 6; s++) {
      cx += (rand() - 0.5) * 34;
      cy += rand() * 30;
      ctx.lineTo(cx, cy);
      bCtx.lineTo(cx, cy);
    }
    ctx.stroke();
    bCtx.stroke();
  }
}

export function createAsphaltPBR(maxAnisotropy = 8) {
  const key = `asphalt_pbr_${maxAnisotropy}`;
  if (pbrCache.has(key)) return pbrCache.get(key);

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  drawWornAsphaltBase(ctx, bCtx, rCtx, size, 90125);

  const res = {
    map: configureTexture(canvas, { repeatX: 2, repeatY: 12, srgb: true, maxAnisotropy }),
    bumpMap: configureTexture(bumpCanvas, { repeatX: 2, repeatY: 12, srgb: false, maxAnisotropy }),
    roughnessMap: configureTexture(roughCanvas, { repeatX: 2, repeatY: 12, srgb: false, maxAnisotropy }),
  };
  pbrCache.set(key, res);
  return res;
}

export function createAsphaltTexture(maxAnisotropy = 8) {
  return createAsphaltPBR(maxAnisotropy).map;
}

// =========================================================================
// 7. BOGOTÁ ARTERIAL AVENUE PBR (DOUBLE YELLOW + DASHED LANES + CICLORRUTA)
// =========================================================================
export function createAvenueRoadPBR(maxAnisotropy = 8, { withCycleLane = true } = {}) {
  const key = `avenue_pbr_${withCycleLane ? 'cyc' : 'std'}_${maxAnisotropy}`;
  if (pbrCache.has(key)) return pbrCache.get(key);

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  drawWornAsphaltBase(ctx, bCtx, rCtx, size, 94511);

  // Outer sidewalk curb shoulders
  ctx.fillStyle = '#9e9b93';
  ctx.fillRect(0, 0, 18, size);
  ctx.fillRect(size - 18, 0, 18, size);

  // Bogotá red/terracotta Ciclorruta lane strip along east/north edge
  if (withCycleLane) {
    ctx.fillStyle = 'rgba(156, 54, 42, 0.84)';
    ctx.fillRect(20, 0, 42, size);
    ctx.fillStyle = 'rgba(238, 232, 220, 0.86)';
    ctx.fillRect(62, 0, 4, size);
    // Subtle painted bike lane direction tick
    ctx.strokeStyle = 'rgba(245, 240, 230, 0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(41, size * 0.56);
    ctx.lineTo(41, size * 0.44);
    ctx.moveTo(33, size * 0.50);
    ctx.lineTo(41, size * 0.44);
    ctx.lineTo(49, size * 0.50);
    ctx.stroke();
  }

  // Double solid yellow Colombian median lines (separador)
  ctx.fillStyle = 'rgba(235, 188, 42, 0.88)';
  ctx.fillRect(size * 0.5 - 7, 0, 5, size);
  ctx.fillRect(size * 0.5 + 2, 0, 5, size);

  // Dashed white lane dividers (two lanes per direction)
  ctx.fillStyle = 'rgba(236, 232, 222, 0.80)';
  const laneXs = [size * 0.30, size * 0.72];
  laneXs.forEach((lx) => {
    for (let y = 24; y < size; y += 128) {
      ctx.fillRect(lx - 2.5, y, 5, 64);
    }
  });

  // Painted markings are slightly smoother in roughnessMap
  rCtx.fillStyle = '#b4b4b4';
  rCtx.fillRect(size * 0.5 - 8, 0, 16, size);

  const res = {
    map: configureTexture(canvas, { repeatX: 1, repeatY: 16, srgb: true, maxAnisotropy }),
    bumpMap: configureTexture(bumpCanvas, { repeatX: 1, repeatY: 16, srgb: false, maxAnisotropy }),
    roughnessMap: configureTexture(roughCanvas, { repeatX: 1, repeatY: 16, srgb: false, maxAnisotropy }),
  };
  pbrCache.set(key, res);
  return res;
}

// =========================================================================
// 8. BOGOTÁ CURB (SARDINEL AMARILLO/NEGRO) & ROAD STENCILS / MANHOLES
// =========================================================================
export function createCurbPBR(maxAnisotropy = 8) {
  const key = `curb_${maxAnisotropy}`;
  if (pbrCache.has(key)) return pbrCache.get(key);

  const w = 256;
  const h = 64;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d');

  const rand = seededRand(31204);
  // Alternating weathered yellow & dark charcoal Bogotá curb blocks
  ctx.fillStyle = '#d9ae2c';
  ctx.fillRect(0, 0, w / 2, h);
  ctx.fillStyle = '#2c2f34';
  ctx.fillRect(w / 2, 0, w / 2, h);

  bCtx.fillStyle = '#b8b8b8';
  bCtx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#252525';
  bCtx.fillRect(0, 0, 3, h);
  bCtx.fillRect(w / 2 - 1.5, 0, 3, h);

  // Concrete paint chips & tire scuff grime
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(170,165,156,0.28)' : 'rgba(20,22,24,0.25)';
    ctx.fillRect(rand() * w, rand() * h, 2 + rand() * 4, 2 + rand() * 3);
  }
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, 'rgba(255,255,255,0.14)');
  g.addColorStop(0.7, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const res = {
    map: configureTexture(canvas, { repeatX: 28, repeatY: 1, srgb: true, maxAnisotropy }),
    bumpMap: configureTexture(bumpCanvas, { repeatX: 28, repeatY: 1, srgb: false, maxAnisotropy }),
  };
  pbrCache.set(key, res);
  return res;
}

export function createRoadStencilTexture(kind = 'speed30', maxAnisotropy = 8) {
  const key = `stencil_${kind}_${maxAnisotropy}`;
  if (pbrCache.has(key)) return pbrCache.get(key);

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  if (kind === 'speed30') {
    // Classic Bogotá yellow/white painted "30" road marking
    ctx.strokeStyle = 'rgba(240, 206, 68, 0.82)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 102, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(242, 236, 224, 0.86)';
    ctx.font = '900 112px "Inter", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('30', size / 2, size / 2 + 5);
  } else if (kind === 'arrow') {
    ctx.fillStyle = 'rgba(238, 233, 222, 0.78)';
    ctx.beginPath();
    ctx.moveTo(size / 2, 24);
    ctx.lineTo(size / 2 + 56, 110);
    ctx.lineTo(size / 2 + 22, 110);
    ctx.lineTo(size / 2 + 22, 232);
    ctx.lineTo(size / 2 - 22, 232);
    ctx.lineTo(size / 2 - 22, 110);
    ctx.lineTo(size / 2 - 56, 110);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'manhole') {
    // Circular weathered cast-iron Bogotá EAAB alcantarilla cover
    ctx.fillStyle = '#5c5a55';
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 118, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#33363b';
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 100, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#4e5259';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 86, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 54, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(22,24,28,0.75)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(size / 2 + Math.cos(a) * 20, size / 2 + Math.sin(a) * 20);
      ctx.lineTo(size / 2 + Math.cos(a) * 96, size / 2 + Math.sin(a) * 96);
      ctx.stroke();
    }
  }

  // Subtle asphalt wear abrasion on painted stencils
  if (kind !== 'manhole') {
    const rand = seededRand(kind === 'speed30' ? 3030 : 4040);
    ctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.fillRect(rand() * size, rand() * size, 2 + rand() * 5, 2 + rand() * 4);
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = maxAnisotropy;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  pbrCache.set(key, tex);
  return tex;
}

// =========================================================================
// 9. FIVE BOGOTÁ / KENNEDY ARCHITECTURAL PBR FACADE FAMILIES (+ NIGHT GLOW)
//    1) ladrillo   - Classic pressed terracotta brick (Techo, Marsella, Castilla)
//    2) crema      - Weathered cream stucco + dark zócalo + green iron rejas
//    3) arena      - Modern concrete bands + reflective blue glass curtain wall
//    4) terracota  - Barrio masonry + santamaría roller shutter + iron balconies
//    5) comercio   - Illuminated ground-floor shop vitrines + upper apartments
// =========================================================================
export function createKennedyFacadePBR(family = 'ladrillo', maxAnisotropy = 8) {
  const key = `kfacade_${family}_${maxAnisotropy}`;
  if (pbrCache.has(key)) return pbrCache.get(key);

  const size = 512;
  const albedo = document.createElement('canvas');
  albedo.width = size;
  albedo.height = size;
  const ctx = albedo.getContext('2d');

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bCtx = bump.getContext('2d');

  const rough = document.createElement('canvas');
  rough.width = size;
  rough.height = size;
  const rCtx = rough.getContext('2d');

  const emissive = document.createElement('canvas');
  emissive.width = size;
  emissive.height = size;
  const eCtx = emissive.getContext('2d');

  // Emissive starts pitch black (unlit)
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, size, size);

  const seedMap = { ladrillo: 1101, crema: 2202, arena: 3303, terracota: 4404, comercio: 5505 };
  const rand = seededRand(seedMap[family] || 1101);

  // Wall base texture per family
  if (family === 'ladrillo' || family === 'terracota') {
    const isTerra = family === 'terracota';
    ctx.fillStyle = isTerra ? '#9c7862' : '#9c9286';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#404040';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#ececec';
    rCtx.fillRect(0, 0, size, size);

    const bRows = 40;
    const bCols = 14;
    const rh = size / bRows;
    const cw = size / bCols;
    const tones = isTerra
      ? [[166, 92, 66], [154, 80, 56], [174, 102, 72], [142, 74, 52]]
      : [[154, 68, 48], [164, 76, 52], [138, 60, 42], [148, 66, 46]];

    for (let r = 0; r < bRows; r++) {
      const off = r % 2 === 1 ? cw * 0.5 : 0;
      for (let c = -1; c <= bCols; c++) {
        const t = tones[Math.floor(rand() * tones.length)];
        const j = (rand() - 0.5) * 18;
        ctx.fillStyle = `rgb(${Math.round(t[0] + j)},${Math.round(t[1] + j * 0.65)},${Math.round(t[2] + j * 0.5)})`;
        ctx.fillRect(c * cw + off + 1, r * rh + 1, cw - 2, rh - 2);
        const bv = Math.round(165 + rand() * 50);
        bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bCtx.fillRect(c * cw + off + 1, r * rh + 1, cw - 2, rh - 2);
      }
    }
  } else if (family === 'crema') {
    ctx.fillStyle = '#dad0bc';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#909090';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#e6e6e6';
    rCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 4200; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,250,240,0.06)' : 'rgba(60,52,40,0.06)';
      ctx.fillRect(rand() * size, rand() * size, 2 + rand() * 3, 2 + rand() * 3);
    }
  } else if (family === 'arena') {
    // Modern smooth architectural concrete (Av. Américas / Tintal / Alsacia)
    ctx.fillStyle = '#c8c3b8';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#9a9a9a';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#d6d6d6';
    rCtx.fillRect(0, 0, size, size);
    for (let i = 0; i < 2800; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(40,42,46,0.045)';
      ctx.fillRect(rand() * size, rand() * size, 3, 2);
    }
  } else {
    // 'comercio' — Warm sandstone/brick upper floors
    ctx.fillStyle = '#c68766';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#8a8a8a';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#e4e4e4';
    rCtx.fillRect(0, 0, size, size);
    for (let i = 0; i < 3600; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,235,215,0.05)' : 'rgba(45,24,18,0.06)';
      ctx.fillRect(rand() * size, rand() * size, 3, 2);
    }
  }

  // Subtle vertical Bogotan rain streaks across whole facade
  for (let i = 0; i < 42; i++) {
    ctx.fillStyle = 'rgba(24, 24, 26, 0.05)';
    ctx.fillRect(rand() * size, 0, 4 + rand() * 14, size);
  }

  // 4 stories vertically × 4 bays horizontally
  const floors = 4;
  const bays = 4;
  const floorH = size / floors; // 128px per floor
  const bayW = size / bays;     // 128px per bay

  // Horizontal concrete slab bands (losas) & parapet top cornice
  ctx.fillStyle = family === 'arena' ? '#b2aea4' : '#c6bfb2';
  ctx.fillRect(0, 0, size, 12);
  bCtx.fillStyle = '#e0e0e0';
  bCtx.fillRect(0, 0, size, 12);

  for (let f = 0; f < floors; f++) {
    const fy = f * floorH;
    // Floor slab band
    ctx.fillStyle = family === 'arena' ? '#aba79e' : 'rgba(182,175,164,0.72)';
    ctx.fillRect(0, fy, size, family === 'arena' ? 14 : 9);
    ctx.fillStyle = 'rgba(20,18,16,0.22)';
    ctx.fillRect(0, fy + (family === 'arena' ? 14 : 9), size, 3);
    bCtx.fillStyle = '#dcdcdc';
    bCtx.fillRect(0, fy, size, 10);

    const isGround = f === floors - 1;

    // Ground floor treatments (zócalo, santamaría roller shutters, illuminated vitrines)
    if (isGround && (family === 'comercio' || family === 'terracota')) {
      // Dark commercial plinth / fascia bar
      ctx.fillStyle = family === 'comercio' ? '#1e252e' : '#3a3734';
      ctx.fillRect(0, fy + 8, size, floorH - 8);
      // Colored commercial fascia strip
      ctx.fillStyle = family === 'comercio' ? '#b8422b' : '#2c6b4f';
      ctx.fillRect(0, fy + 8, size, 16);

      for (let b = 0; b < bays; b++) {
        const bx = b * bayW;
        const isShutter = family === 'terracota' && b % 2 === 1;
        const wx = bx + 10;
        const wy = fy + 28;
        const ww = bayW - 20;
        const wh = floorH - 36;

        if (isShutter) {
          // Corrugated metal Bogotá "Santamaría" roller shutter
          ctx.fillStyle = '#68717a';
          ctx.fillRect(wx, wy, ww, wh);
          for (let sy = wy; sy < wy + wh; sy += 6) {
            ctx.fillStyle = 'rgba(255,255,255,0.14)';
            ctx.fillRect(wx, sy, ww, 2);
            ctx.fillStyle = 'rgba(15,18,22,0.34)';
            ctx.fillRect(wx, sy + 3, ww, 2.5);
            bCtx.fillStyle = '#dcdcdc';
            bCtx.fillRect(wx, sy, ww, 2.5);
            bCtx.fillStyle = '#303030';
            bCtx.fillRect(wx, sy + 3, ww, 2.5);
          }
          rCtx.fillStyle = '#888888';
          rCtx.fillRect(wx, wy, ww, wh);
        } else {
          // Illuminated shopfront display window (vitrina con interior cálido)
          const vg = ctx.createLinearGradient(wx, wy, wx, wy + wh);
          vg.addColorStop(0, '#5a4a36');
          vg.addColorStop(0.35, '#2b3440');
          vg.addColorStop(1, '#1a2028');
          ctx.fillStyle = vg;
          ctx.fillRect(wx, wy, ww, wh);

          // Interior shop shelves & warm ceiling fluorescent tube
          ctx.fillStyle = 'rgba(255, 224, 160, 0.72)';
          ctx.fillRect(wx + 8, wy + 5, ww - 16, 5);
          ctx.fillStyle = 'rgba(186, 138, 92, 0.36)';
          ctx.fillRect(wx + 8, wy + wh * 0.45, ww - 16, 6);
          ctx.fillRect(wx + 8, wy + wh * 0.72, ww - 16, 6);

          // Diagonal glass reflection
          ctx.fillStyle = 'rgba(210, 232, 250, 0.16)';
          ctx.beginPath();
          ctx.moveTo(wx + 12, wy + wh);
          ctx.lineTo(wx + ww * 0.55, wy);
          ctx.lineTo(wx + ww * 0.72, wy);
          ctx.lineTo(wx + 32, wy + wh);
          ctx.closePath();
          ctx.fill();

          // Frame & mullions
          ctx.strokeStyle = '#d4cec2';
          ctx.lineWidth = 4;
          ctx.strokeRect(wx, wy, ww, wh);
          ctx.fillStyle = '#d4cec2';
          ctx.fillRect(wx + ww * 0.5 - 2, wy, 4, wh);

          // Smooth glossy glass in roughnessMap + recessed bump
          bCtx.fillStyle = '#242424';
          bCtx.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
          rCtx.fillStyle = '#282828';
          rCtx.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);

          // Warm inviting nighttime shop glow in emissiveMap!
          const eg = eCtx.createLinearGradient(wx, wy, wx, wy + wh);
          eg.addColorStop(0, '#ffe3a3');
          eg.addColorStop(0.45, '#f0aa4c');
          eg.addColorStop(1, '#8c531e');
          eCtx.fillStyle = eg;
          eCtx.fillRect(wx + 3, wy + 3, ww - 6, wh - 6);
          eCtx.fillStyle = '#000000';
          eCtx.fillRect(wx + ww * 0.5 - 2, wy, 4, wh);
        }
      }
      continue;
    }

    // Ground floor dark waterproof zócalo for crema/ladrillo
    if (isGround && (family === 'crema' || family === 'ladrillo')) {
      ctx.fillStyle = family === 'crema' ? '#46494e' : '#584e48';
      ctx.fillRect(0, fy + floorH - 36, size, 36);
    }

    // Upper & residential windows
    for (let b = 0; b < bays; b++) {
      const bx = b * bayW;
      const isRibbon = family === 'arena';
      const wx = isRibbon ? bx + 4 : bx + 16;
      const wy = fy + (isRibbon ? 22 : 26);
      const ww = isRibbon ? bayW - 8 : bayW - 32;
      const wh = isRibbon ? floorH - 36 : floorH - 46;

      // Recessed shadow lintel
      ctx.fillStyle = 'rgba(18, 18, 22, 0.35)';
      ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);

      // Glass gradient (deep reflective Bogotá sky-blue/slate)
      const gg = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      if (isRibbon) {
        gg.addColorStop(0, '#3e6380');
        gg.addColorStop(0.5, '#223a4f');
        gg.addColorStop(1, '#152534');
      } else {
        gg.addColorStop(0, '#445a6b');
        gg.addColorStop(0.48, '#283642');
        gg.addColorStop(1, '#182129');
      }
      ctx.fillStyle = gg;
      ctx.fillRect(wx, wy, ww, wh);

      // Subtle curtains & sky reflection
      if (!isRibbon && rand() > 0.35) {
        ctx.fillStyle = 'rgba(224, 218, 204, 0.24)';
        ctx.fillRect(wx + 3, wy + 3, ww * 0.22, wh - 6);
        ctx.fillRect(wx + ww * 0.78 - 3, wy + 3, ww * 0.22, wh - 6);
      }
      ctx.fillStyle = 'rgba(205, 228, 246, 0.18)';
      ctx.beginPath();
      ctx.moveTo(wx + 10, wy + wh - 4);
      ctx.lineTo(wx + ww * 0.56, wy + 4);
      ctx.lineTo(wx + ww * 0.76, wy + 4);
      ctx.lineTo(wx + 28, wy + wh - 4);
      ctx.closePath();
      ctx.fill();

      // Mullions & window frame
      const frameCol = isRibbon ? '#252b32' : family === 'crema' ? '#2c543e' : '#ddd6c8';
      ctx.strokeStyle = frameCol;
      ctx.lineWidth = 4;
      ctx.strokeRect(wx, wy, ww, wh);
      ctx.fillStyle = frameCol;
      ctx.fillRect(wx + ww * 0.33, wy, 3, wh);
      ctx.fillRect(wx + ww * 0.66, wy, 3, wh);
      ctx.fillRect(wx, wy + wh * 0.32, ww, 3);

      // Projecting concrete windowsill (alféizar) or balcony rail
      ctx.fillStyle = '#d6cfc2';
      ctx.fillRect(wx - 4, wy + wh, ww + 8, 6);
      bCtx.fillStyle = '#f0f0f0';
      bCtx.fillRect(wx - 4, wy + wh, ww + 8, 6);

      // Authentic Bogotá wrought-iron security grille (reja) on lower floors or crema/terracota
      if (isGround || (family === 'crema' && f >= 2) || (family === 'terracota' && b % 2 === 0)) {
        ctx.strokeStyle = family === 'crema' ? 'rgba(34, 72, 50, 0.85)' : 'rgba(28, 30, 34, 0.78)';
        ctx.lineWidth = 2;
        const railTop = family === 'terracota' && !isGround ? wy + wh * 0.55 : wy + 3;
        for (let rx = wx + 8; rx < wx + ww - 4; rx += 10) {
          ctx.beginPath();
          ctx.moveTo(rx, railTop);
          ctx.lineTo(rx, wy + wh);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(wx, railTop);
        ctx.lineTo(wx + ww, railTop);
        ctx.stroke();
      }

      // Bump (recessed glass) + Roughness (glossy reflective glass!)
      bCtx.fillStyle = '#222222';
      bCtx.fillRect(wx + 3, wy + 3, ww - 6, wh - 6);
      rCtx.fillStyle = isRibbon ? '#1c1c1c' : '#2e2e2e';
      rCtx.fillRect(wx + 3, wy + 3, ww - 6, wh - 6);

      // Selective realistic warm amber / soft white night lighting (~42% of apartments lit!)
      if (rand() < 0.42) {
        const warm = rand() < 0.78;
        const eg = eCtx.createRadialGradient(
          wx + ww * 0.5,
          wy + wh * 0.4,
          4,
          wx + ww * 0.5,
          wy + wh * 0.45,
          ww * 0.65
        );
        if (warm) {
          eg.addColorStop(0, '#ffe09c');
          eg.addColorStop(0.65, '#e89e3c');
          eg.addColorStop(1, '#7a4518');
        } else {
          eg.addColorStop(0, '#fff2d8');
          eg.addColorStop(0.7, '#d8c59e');
          eg.addColorStop(1, '#6e624c');
        }
        eCtx.fillStyle = eg;
        eCtx.fillRect(wx + 3, wy + 3, ww - 6, wh - 6);
        // Dark mullions silhouette over lit window
        eCtx.fillStyle = '#000000';
        eCtx.fillRect(wx + ww * 0.33, wy, 3, wh);
        eCtx.fillRect(wx + ww * 0.66, wy, 3, wh);
        eCtx.fillRect(wx, wy + wh * 0.32, ww, 3);
      }
    }
  }

  const res = {
    map: configureTexture(albedo, { repeatX: 1, repeatY: 1, srgb: true, maxAnisotropy }),
    bumpMap: configureTexture(bump, { repeatX: 1, repeatY: 1, srgb: false, maxAnisotropy }),
    roughnessMap: configureTexture(rough, { repeatX: 1, repeatY: 1, srgb: false, maxAnisotropy }),
    emissiveMap: configureTexture(emissive, { repeatX: 1, repeatY: 1, srgb: true, maxAnisotropy }),
  };
  pbrCache.set(key, res);
  return res;
}

// =========================================================================
// 10. SAVANNA GRASS & ENHANCED WINDOWS / SIGNS / MISC
// =========================================================================
export function createGrassTexture(maxAnisotropy = 8) {
  const key = `grass_${maxAnisotropy}`;
  if (pbrCache.has(key)) return pbrCache.get(key);

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#476a3f';
  ctx.fillRect(0, 0, size, size);

  const rand = seededRand(33419);
  for (let i = 0; i < 10000; i++) {
    const g = 86 + Math.floor(rand() * 56);
    const r = Math.floor(g * 0.68 + (rand() - 0.5) * 16);
    const b = Math.floor(g * 0.46 + (rand() - 0.5) * 10);
    ctx.fillStyle = `rgba(${r},${g},${b},0.46)`;
    ctx.fillRect(rand() * size, rand() * size, 2 + rand() * 3, 2 + rand() * 5);
  }
  for (let i = 0; i < 42; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 18 + rand() * 48;
    const grd = ctx.createRadialGradient(x, y, 2, x, y, rad);
    grd.addColorStop(0, rand() > 0.5 ? 'rgba(116,148,74,0.18)' : 'rgba(42,68,36,0.2)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = configureTexture(canvas, { repeatX: 16, repeatY: 16, srgb: true, maxAnisotropy });
  pbrCache.set(key, tex);
  return tex;
}

// Flush 3-pane horizontal metal/aluminum apartment window matching Street View Mar 2025
function drawWindowCanvas(mode, withGrille = false) {
  const w = 160;
  const h = 112;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Outer painted metal/concrete frame
  ctx.fillStyle = '#ddd7cb';
  ctx.fillRect(0, 0, w, h);

  const g = ctx.createLinearGradient(0, 0, 0, h);
  if (mode === 'day') {
    g.addColorStop(0, '#506d82');
    g.addColorStop(0.42, '#2d3f4d');
    g.addColorStop(1, '#17212a');
  } else if (mode === 'warm') {
    g.addColorStop(0, '#ffd894');
    g.addColorStop(0.55, '#e8a84c');
    g.addColorStop(1, '#b86c25');
  } else {
    g.addColorStop(0, '#f7efe0');
    g.addColorStop(0.6, '#e2d0ad');
    g.addColorStop(1, '#b59d76');
  }
  ctx.fillStyle = g;
  ctx.fillRect(6, 6, w - 12, h - 12);

  if (mode === 'day') {
    // Deep recessed lintel shadow
    ctx.fillStyle = 'rgba(10, 14, 18, 0.36)';
    ctx.fillRect(6, 6, w - 12, 7);
    // Realistic curtains behind glass
    ctx.fillStyle = 'rgba(226, 220, 206, 0.30)';
    ctx.fillRect(8, 10, 28, h - 18);
    ctx.fillRect(w - 36, 10, 28, h - 18);
    // Crisp diagonal Andean sky reflection
    ctx.fillStyle = 'rgba(215, 236, 252, 0.22)';
    ctx.beginPath();
    ctx.moveTo(18, h - 8);
    ctx.lineTo(72, 8);
    ctx.lineTo(98, 8);
    ctx.lineTo(44, h - 8);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(84, 48, 22, 0.34)';
    ctx.fillRect(6, 6, 26, h - 12);
    ctx.fillRect(w - 32, 6, 26, h - 12);
    const rad = ctx.createRadialGradient(w * 0.5, h * 0.35, 4, w * 0.5, h * 0.4, 58);
    rad.addColorStop(0, 'rgba(255, 250, 230, 0.65)');
    rad.addColorStop(1, 'rgba(255, 195, 100, 0)');
    ctx.fillStyle = rad;
    ctx.fillRect(6, 6, w - 12, h - 12);
  }

  // Authentic 3-pane vertical mullions + horizontal transom bar
  ctx.fillStyle = '#d6d0c4';
  ctx.fillRect(w * 0.34, 6, 4, h - 12);
  ctx.fillRect(w * 0.66, 6, 4, h - 12);
  ctx.fillRect(6, h * 0.3, w - 12, 3.5);

  if (withGrille) {
    ctx.strokeStyle = 'rgba(232, 228, 220, 0.76)';
    ctx.lineWidth = 2;
    for (let x = 18; x < w - 10; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, 7);
      ctx.lineTo(x, h - 7);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(7, h * 0.65);
    ctx.lineTo(w - 7, h * 0.65);
    ctx.stroke();
  }

  // Crisp outer frame
  ctx.strokeStyle = '#e6e1d7';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, w - 6, h - 6);
  return canvas;
}

export function createWindowMaterials(maxAnisotropy = 8) {
  const key = `winmats_${maxAnisotropy}`;
  if (pbrCache.has(key)) return pbrCache.get(key);

  const dayTex = configureTexture(drawWindowCanvas('day', false), { srgb: true, maxAnisotropy });
  const dayGrilleTex = configureTexture(drawWindowCanvas('day', true), { srgb: true, maxAnisotropy });
  const warmTex = configureTexture(drawWindowCanvas('warm', false), { srgb: true, maxAnisotropy });
  const coolTex = configureTexture(drawWindowCanvas('cool', false), { srgb: true, maxAnisotropy });

  const dayWindowMat = new THREE.MeshStandardMaterial({
    map: dayTex,
    roughness: 0.11,
    metalness: 0.50,
    emissive: new THREE.Color('#18242e'),
    emissiveIntensity: 0.05,
  });

  const dayGrilleWindowMat = new THREE.MeshStandardMaterial({
    map: dayGrilleTex,
    roughness: 0.18,
    metalness: 0.42,
    emissive: new THREE.Color('#18242e'),
    emissiveIntensity: 0.05,
  });

  const litWarmWindowMat = new THREE.MeshStandardMaterial({
    map: warmTex,
    roughness: 0.18,
    metalness: 0.1,
    emissive: new THREE.Color('#ffb95c'),
    emissiveMap: warmTex,
    emissiveIntensity: 1.15,
  });

  const litCoolWindowMat = new THREE.MeshStandardMaterial({
    map: coolTex,
    roughness: 0.18,
    metalness: 0.1,
    emissive: new THREE.Color('#ffe8bc'),
    emissiveMap: coolTex,
    emissiveIntensity: 1.0,
  });

  const res = {
    dayWindowMat,
    dayGrilleWindowMat,
    litWarmWindowMat,
    litCoolWindowMat,
    litWarmMat: litWarmWindowMat,
    litCoolMat: litCoolWindowMat,
  };
  pbrCache.set(key, res);
  return res;
}

export function createSignTexture(
  title,
  subtitle = '',
  {
    width = 640,
    height = 140,
    bgColor = '#d8d4ca',
    fgColor = '#1e2838',
    accentColor = '#9a2923',
    subColor = '#3f4754',
    maxAnisotropy = 8,
  } = {}
) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  if (accentColor) {
    ctx.fillStyle = accentColor;
    ctx.fillRect(0, 0, width, 10);
    ctx.fillRect(0, height - 8, width, 8);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fgColor;

  const maxTextW = Math.max(40, width - 28);
  if (subtitle) {
    ctx.font = `800 ${Math.round(height * 0.31)}px "Inter", "Segoe UI", sans-serif`;
    ctx.fillText(title, width / 2, height * 0.43, maxTextW);
    ctx.font = `700 ${Math.round(height * 0.165)}px "Inter", "Segoe UI", sans-serif`;
    ctx.fillStyle = subColor;
    ctx.fillText(subtitle, width / 2, height * 0.74, maxTextW);
  } else {
    ctx.font = `800 ${Math.round(height * 0.38)}px "Inter", "Segoe UI", sans-serif`;
    ctx.fillText(title, width / 2, height * 0.52, maxTextW);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = maxAnisotropy;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createParkingMarkingTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 128);
  ctx.fillStyle = 'rgba(235, 229, 212, 0.72)';
  ctx.fillRect(0, 0, 256, 5);
  ctx.fillRect(0, 123, 256, 5);
  ctx.fillRect(250, 0, 6, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createContactShadowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(10, 12, 14, 0.52)');
  g.addColorStop(0.65, 'rgba(10, 12, 14, 0.24)');
  g.addColorStop(1, 'rgba(10, 12, 14, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Procedural galvanized steel chain-link diamond wire mesh (malla eslabonada)
export function createChainLinkMeshTexture(maxAnisotropy = 8) {
  const key = `chainlink_${maxAnisotropy}`;
  if (pbrCache.has(key)) return pbrCache.get(key);

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  const step = 32;
  ctx.strokeStyle = 'rgba(28, 34, 38, 0.92)';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'square';
  for (let i = -size; i <= size * 2; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(i, size);
    ctx.lineTo(i + size, 0);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(182, 194, 200, 0.55)';
  ctx.lineWidth = 1.4;
  for (let i = -size; i <= size * 2; i += step) {
    ctx.beginPath();
    ctx.moveTo(i - 1, 0);
    ctx.lineTo(i + size - 1, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(i - 1, size);
    ctx.lineTo(i + size - 1, 0);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  pbrCache.set(key, tex);
  return tex;
}
