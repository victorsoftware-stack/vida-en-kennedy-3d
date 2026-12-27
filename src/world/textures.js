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

// Authentic weathered Bogotá pressed terracotta brick (24 rows × 10 cols, high realism)
export function createBrickTextures(maxAnisotropy = 8, tint = null) {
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

  ctx.fillStyle = tint ? '#7a2520' : '#aba193';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#363636';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#f2f2f2';
  rCtx.fillRect(0, 0, size, size);

  const rand = seededRand(tint ? 44019 : 196206);
  const rows = 24;
  const cols = 10;
  const mortar = 2.4;
  const rowH = size / rows;
  const colW = size / cols;

  const tones = tint
    ? [
        [156, 44, 36],
        [146, 38, 32],
        [164, 50, 40],
        [138, 34, 29],
      ]
    : [
        [152, 68, 48],
        [162, 74, 52],
        [138, 60, 42],
        [170, 82, 57],
        [128, 55, 39],
        [158, 76, 53],
        [144, 66, 48],
      ];

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 1 ? colW * 0.5 : 0;
    for (let c = -1; c <= cols; c++) {
      const base = tones[Math.floor(rand() * tones.length)];
      const j = (rand() - 0.5) * 20;
      const cr = Math.min(255, Math.max(0, Math.round(base[0] + j)));
      const cg = Math.min(255, Math.max(0, Math.round(base[1] + j * 0.62)));
      const cb = Math.min(255, Math.max(0, Math.round(base[2] + j * 0.48)));

      const x = c * colW + offset + mortar * 0.5;
      const y = r * rowH + mortar * 0.5;
      const w = colW - mortar;
      const h = rowH - mortar;

      ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
      ctx.fillRect(x, y, w, h);

      const grad = ctx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, 'rgba(255,220,190,0.06)');
      grad.addColorStop(0.55, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(32,12,8,0.16)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);

      for (let s = 0; s < 3; s++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(52,18,12,0.18)' : 'rgba(225,180,145,0.09)';
        ctx.fillRect(x + rand() * (w - 3), y + rand() * (h - 2), 2 + rand() * 3, 1 + rand() * 1.6);
      }

      const bv = Math.round(175 + rand() * 62);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x, y, w, h);

      const rv = Math.round(192 + rand() * 50);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x, y, w, h);
    }
  }

  // Bogotan rain weathering & subtle vertical soot streaks
  for (let i = 0; i < 65; i++) {
    const sx = rand() * size;
    const sw = 3 + rand() * 16;
    ctx.fillStyle = rand() > 0.35 ? 'rgba(42, 30, 24, 0.045)' : 'rgba(210, 200, 185, 0.025)';
    ctx.fillRect(sx, 0, sw, size);
  }

  return {
    map: configureTexture(albedoCanvas, { repeatX: 1, repeatY: 1, srgb: true, maxAnisotropy }),
    bumpMap: configureTexture(bumpCanvas, { repeatX: 1, repeatY: 1, srgb: false, maxAnisotropy }),
    roughnessMap: configureTexture(roughCanvas, { repeatX: 1, repeatY: 1, srgb: false, maxAnisotropy }),
  };
}

// Painted masonry/stucco with subtle weathering & micro-grain (blue, terracotta, green, yellow, white)
export function createStuccoTexture(baseHex, seed = 101, maxAnisotropy = 8) {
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
  // Micro plaster noise
  for (let i = 0; i < 3200; i++) {
    const bright = rand() > 0.5;
    ctx.fillStyle = bright ? 'rgba(255,255,255,0.032)' : 'rgba(0,0,0,0.042)';
    const s = 1 + rand() * 3;
    ctx.fillRect(rand() * size, rand() * size, s, s);

    const bv = Math.round(110 + rand() * 40);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(rand() * size, rand() * size, 2, 2);
  }

  // Subtle horizontal concrete form lines & rain streaks
  for (let y = 0; y < size; y += 64) {
    ctx.fillStyle = 'rgba(0,0,0,0.05)';
    ctx.fillRect(0, y, size, 1.5);
  }
  for (let i = 0; i < 32; i++) {
    ctx.fillStyle = 'rgba(24,26,30,0.045)';
    ctx.fillRect(rand() * size, 0, 3 + rand() * 14, size);
  }
  // Darker damp edge near top/bottom
  const topGrad = ctx.createLinearGradient(0, 0, 0, 44);
  topGrad.addColorStop(0, 'rgba(0,0,0,0.14)');
  topGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, size, 44);

  const botGrad = ctx.createLinearGradient(0, size - 36, 0, size);
  botGrad.addColorStop(0, 'rgba(0,0,0,0)');
  botGrad.addColorStop(1, 'rgba(0,0,0,0.14)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, size - 36, size, 36);

  return {
    map: configureTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true, maxAnisotropy }),
    bumpMap: configureTexture(bumpCanvas, { repeatX: 1, repeatY: 1, srgb: false, maxAnisotropy }),
  };
}

// Weathered corrugated gray fiber-cement roof sheets (Eternit style seen on Satellite!)
export function createEternitRoofTexture(maxAnisotropy = 8) {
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
  // Corrugation ribs
  for (let x = 0; x < size; x += 8) {
    const g = ctx.createLinearGradient(x, 0, x + 8, 0);
    g.addColorStop(0, 'rgba(255,255,255,0.13)');
    g.addColorStop(0.5, 'rgba(0,0,0,0.18)');
    g.addColorStop(1, 'rgba(255,255,255,0.08)');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 8, size);

    const bg = bCtx.createLinearGradient(x, 0, x + 8, 0);
    bg.addColorStop(0, '#c8c8c8');
    bg.addColorStop(0.5, '#3a3a3a');
    bg.addColorStop(1, '#c8c8c8');
    bCtx.fillStyle = bg;
    bCtx.fillRect(x, 0, 8, size);
  }

  // Sheet horizontal overlaps
  for (let y = 0; y < size; y += 64) {
    ctx.fillStyle = 'rgba(25,25,22,0.28)';
    ctx.fillRect(0, y, size, 2.5);
  }

  // Weathered moss/dust mottling
  for (let i = 0; i < 45; i++) {
    const mx = rand() * size;
    const my = rand() * size;
    const r = 10 + rand() * 34;
    const grd = ctx.createRadialGradient(mx, my, 2, mx, my, r);
    grd.addColorStop(0, rand() > 0.45 ? 'rgba(54,58,48,0.18)' : 'rgba(155,152,144,0.16)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(mx, my, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return {
    map: configureTexture(canvas, { repeatX: 2.5, repeatY: 2.5, srgb: true, maxAnisotropy }),
    bumpMap: configureTexture(bumpCanvas, { repeatX: 2.5, repeatY: 2.5, srgb: false, maxAnisotropy }),
  };
}

// Red Spanish clay barrel tile texture for Portería roof overhang
export function createClayTileTexture(maxAnisotropy = 8) {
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
      const shift = Math.round((rand() - 0.5) * 26);
      g.addColorStop(0, `rgb(${112 + shift},${38 + shift * 0.4},${24})`);
      g.addColorStop(0.5, `rgb(${182 + shift},${72 + shift * 0.5},${44})`);
      g.addColorStop(1, `rgb(${98 + shift},${30 + shift * 0.3},${18})`);
      ctx.fillStyle = g;
      ctx.fillRect(x, y, cw, rh - 1);
      ctx.fillStyle = 'rgba(40,12,8,0.45)';
      ctx.fillRect(x, y + rh - 2.5, cw, 2.5);
    }
  }
  return configureTexture(canvas, { repeatX: 4, repeatY: 1.5, srgb: true, maxAnisotropy });
}

export function createConcreteTexture(maxAnisotropy = 8) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#cbc6bc';
  ctx.fillRect(0, 0, size, size);

  const rand = seededRand(42071);
  for (let i = 0; i < 3200; i++) {
    const v = 168 + Math.floor(rand() * 52);
    ctx.fillStyle = `rgba(${v},${v - 3},${v - 8},0.22)`;
    ctx.fillRect(rand() * size, rand() * size, 2 + rand() * 3, 2 + rand() * 3);
  }
  ctx.strokeStyle = 'rgba(95,90,82,0.18)';
  ctx.lineWidth = 1.2;
  for (let y = 0; y < size; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  for (let x = 0; x < size; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }
  return configureTexture(canvas, { repeatX: 3, repeatY: 3, srgb: true, maxAnisotropy });
}

export function createCobbleTexture(maxAnisotropy = 8) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#6c665d';
  ctx.fillRect(0, 0, size, size);

  const rand = seededRand(7806);
  const rows = 16;
  const cols = 10;
  const rw = size / cols;
  const rh = size / rows;
  const palette = ['#aba194', '#9e9488', '#b5aa9c', '#92877c', '#a98a79', '#9b9187'];

  for (let r = 0; r < rows; r++) {
    const off = r % 2 === 0 ? 0 : rw * 0.5;
    for (let c = -1; c <= cols; c++) {
      const col = palette[Math.floor(rand() * palette.length)];
      const x = c * rw + off + 2;
      const y = r * rh + 2;
      ctx.fillStyle = col;
      ctx.fillRect(x, y, rw - 4, rh - 4);
      ctx.fillStyle = 'rgba(255,250,240,0.06)';
      ctx.fillRect(x, y, rw - 4, 2.5);
    }
  }
  return configureTexture(canvas, { repeatX: 4, repeatY: 12, srgb: true, maxAnisotropy });
}

export function createAsphaltTexture(maxAnisotropy = 8) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#4c4e50';
  ctx.fillRect(0, 0, size, size);

  const rand = seededRand(90125);
  // Subtle repaired asphalt patches matching Street View
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(62,64,66,0.35)' : 'rgba(96,98,98,0.28)';
    ctx.fillRect(rand() * size, rand() * size, 40 + rand() * 90, 30 + rand() * 80);
  }
  // Fine aggregate grain
  for (let i = 0; i < 11000; i++) {
    const v = 54 + Math.floor(rand() * 52);
    ctx.fillStyle = `rgba(${v},${v + 1},${v + 2},0.55)`;
    ctx.fillRect(rand() * size, rand() * size, 2, 2);
  }
  // Faint hairline cracks
  ctx.strokeStyle = 'rgba(28,28,30,0.28)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 7; i++) {
    let cx = rand() * size;
    let cy = rand() * size;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    for (let s = 0; s < 5; s++) {
      cx += (rand() - 0.5) * 32;
      cy += rand() * 28;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }
  return configureTexture(canvas, { repeatX: 2, repeatY: 12, srgb: true, maxAnisotropy });
}

export function createGrassTexture(maxAnisotropy = 8) {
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
  return configureTexture(canvas, { repeatX: 16, repeatY: 16, srgb: true, maxAnisotropy });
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
    g.addColorStop(0, '#445968');
    g.addColorStop(0.45, '#2b3944');
    g.addColorStop(1, '#1a232b');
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
    // Realistic curtains behind glass
    ctx.fillStyle = 'rgba(220, 214, 200, 0.28)';
    ctx.fillRect(8, 8, 28, h - 16);
    ctx.fillRect(w - 36, 8, 28, h - 16);
    // Subtle sky reflection
    ctx.fillStyle = 'rgba(215, 232, 245, 0.16)';
    ctx.beginPath();
    ctx.moveTo(22, h - 8);
    ctx.lineTo(74, 8);
    ctx.lineTo(96, 8);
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
    // Classic Bogotan white/gray lower-floor security grille (reja)
    ctx.strokeStyle = 'rgba(232, 228, 220, 0.72)';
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
  const dayTex = configureTexture(drawWindowCanvas('day', false), { srgb: true, maxAnisotropy });
  const dayGrilleTex = configureTexture(drawWindowCanvas('day', true), { srgb: true, maxAnisotropy });
  const warmTex = configureTexture(drawWindowCanvas('warm', false), { srgb: true, maxAnisotropy });
  const coolTex = configureTexture(drawWindowCanvas('cool', false), { srgb: true, maxAnisotropy });

  const dayWindowMat = new THREE.MeshStandardMaterial({
    map: dayTex,
    roughness: 0.14,
    metalness: 0.42,
    emissive: new THREE.Color('#18242e'),
    emissiveIntensity: 0.04,
  });

  const dayGrilleWindowMat = new THREE.MeshStandardMaterial({
    map: dayGrilleTex,
    roughness: 0.22,
    metalness: 0.35,
    emissive: new THREE.Color('#18242e'),
    emissiveIntensity: 0.04,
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

  return { dayWindowMat, dayGrilleWindowMat, litWarmWindowMat, litCoolWindowMat };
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

  if (subtitle) {
    ctx.font = `800 ${Math.round(height * 0.31)}px "Inter", "Segoe UI", sans-serif`;
    ctx.fillText(title, width / 2, height * 0.43);
    ctx.font = `700 ${Math.round(height * 0.165)}px "Inter", "Segoe UI", sans-serif`;
    ctx.fillStyle = subColor;
    ctx.fillText(subtitle, width / 2, height * 0.74);
  } else {
    ctx.font = `800 ${Math.round(height * 0.38)}px "Inter", "Segoe UI", sans-serif`;
    ctx.fillText(title, width / 2, height * 0.52);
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
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  const step = 32;
  // Dark core steel wire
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

  // Subtle galvanized highlight wire edge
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
  return tex;
}

