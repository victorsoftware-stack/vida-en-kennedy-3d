import * as THREE from 'three';
import { createSignTexture } from './textures.js';

function createTwoSidedPlane(tex, w, h, emissiveScale = 0.0) {
  const grp = new THREE.Group();
  const mat =
    emissiveScale > 0
      ? new THREE.MeshStandardMaterial({
          map: tex,
          emissiveMap: tex,
          emissive: new THREE.Color('#ffffff'),
          emissiveIntensity: emissiveScale,
          roughness: 0.45,
          side: THREE.FrontSide,
        })
      : new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.55,
          side: THREE.FrontSide,
        });
  const geo = new THREE.PlaneGeometry(w, h);

  const front = new THREE.Mesh(geo, mat);
  front.position.z = 0.06;
  grp.add(front);

  const back = new THREE.Mesh(geo, mat);
  back.position.z = -0.06;
  back.rotation.y = Math.PI;
  grp.add(back);

  return { group: grp, material: mat };
}

/**
 * Generates an authentic Bogotá ground-floor storefront interior showcase (albedo + emissive)
 * with glass reflections, interior shelving, warm ceiling bulbs, and door framing.
 */
function createStorefrontVitrinaTexture(kind, maxAnisotropy = 4) {
  const w = 512;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  const ec = document.createElement('canvas');
  ec.width = w;
  ec.height = h;
  const ectx = ec.getContext('2d');

  // Interior backdrop gradient by shop type
  const palettes = {
    panaderia: { top: '#5a3820', mid: '#8b5a2b', bot: '#3e2715', glow: '#ffcf7d', accent: '#e59a38' },
    drogueria: { top: '#d8f3ee', mid: '#edf9f7', bot: '#98c7be', glow: '#d8fff4', accent: '#1aa66e' },
    supermercado: { top: '#e8eff5', mid: '#cfdbe6', bot: '#7a8a98', glow: '#fff2d2', accent: '#e03127' },
    restaurante: { top: '#4a2318', mid: '#783622', bot: '#2e1610', glow: '#ffb861', accent: '#e85d26' },
    sushi: { top: '#1d1c22', mid: '#2f2928', bot: '#161419', glow: '#ffae52', accent: '#d63e2f' },
    gym: { top: '#142030', mid: '#1f334a', bot: '#101822', glow: '#54dcff', accent: '#00d2ff' },
  };
  const pal = palettes[kind] || palettes.restaurante;

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, pal.top);
  bg.addColorStop(0.55, pal.mid);
  bg.addColorStop(1, pal.bot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft interior lighting glow map
  const ebg = ectx.createLinearGradient(0, 0, 0, h);
  ebg.addColorStop(0, pal.glow);
  ebg.addColorStop(0.6, pal.glow);
  ebg.addColorStop(1, '#261e16');
  ectx.fillStyle = ebg;
  ectx.fillRect(0, 0, w, h);

  // Warm ceiling pendant lamps / fluorescent tubes inside shop
  const lampCount = kind === 'supermercado' || kind === 'drogueria' ? 5 : 4;
  for (let i = 0; i < lampCount; i++) {
    const lx = ((i + 0.5) / lampCount) * w;
    if (kind === 'supermercado' || kind === 'drogueria') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(lx - 34, 16, 68, 9);
      ectx.fillStyle = '#ffffff';
      ectx.fillRect(lx - 38, 14, 76, 14);
    } else {
      ctx.strokeStyle = '#241e1a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, 34);
      ctx.stroke();
      ctx.fillStyle = '#fff5d6';
      ctx.beginPath();
      ctx.arc(lx, 38, 10, 0, Math.PI * 2);
      ctx.fill();
      const lg = ectx.createRadialGradient(lx, 38, 2, lx, 38, 44);
      lg.addColorStop(0, '#ffffff');
      lg.addColorStop(0.45, pal.glow);
      lg.addColorStop(1, 'rgba(0,0,0,0)');
      ectx.fillStyle = lg;
      ectx.fillRect(lx - 44, 0, 88, 86);
    }
  }

  // Interior furniture & goods tailored per Colombian shop archetype
  if (kind === 'panaderia') {
    // Wooden bread shelves on back wall
    for (let sy = 64; sy <= 116; sy += 26) {
      ctx.fillStyle = '#6e4220';
      ctx.fillRect(26, sy, w - 52, 6);
      for (let bx = 36; bx < w - 48; bx += 28) {
        ctx.fillStyle = bx % 56 === 0 ? '#d99a44' : '#c67d2d';
        ctx.beginPath();
        ctx.ellipse(bx + 10, sy - 6, 10, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Illuminated pastry display case (vitrina de pandebonos y tortas)
    ctx.fillStyle = 'rgba(255, 240, 200, 0.25)';
    ctx.fillRect(36, 136, 260, 90);
    ctx.strokeStyle = '#e5c17b';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 136, 260, 90);
    for (let row = 0; row < 2; row++) {
      const py = 166 + row * 34;
      ctx.fillStyle = '#d4d8de';
      ctx.fillRect(42, py, 248, 4);
      for (let tx = 54; tx < 280; tx += 30) {
        ctx.fillStyle = row === 0 ? '#f0b84d' : '#c95c32';
        ctx.beginPath();
        ctx.arc(tx, py - 8, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Coffee / tinto counter on right
    ctx.fillStyle = '#4e2e18';
    ctx.fillRect(320, 148, 150, 82);
    ctx.fillStyle = '#b4bcc4';
    ctx.fillRect(344, 114, 48, 34); // greca / espresso machine
    ctx.fillStyle = '#ffdf78';
    ctx.font = '700 16px "Inter", sans-serif';
    ctx.fillText('TINTO · PANDEBONO · ALMOJÁBANA', 44, 52);
  } else if (kind === 'drogueria') {
    // Illuminated white pharmacy shelves with colorful medicine packs
    const medCols = ['#2a9d8f', '#e76f51', '#3b82f6', '#f4a261', '#ffffff'];
    for (let sy = 56; sy <= 146; sy += 30) {
      ctx.fillStyle = '#b8d8d2';
      ctx.fillRect(24, sy, 310, 5);
      for (let mx = 30; mx < 324; mx += 18) {
        ctx.fillStyle = medCols[(mx + sy) % medCols.length];
        ctx.fillRect(mx, sy - 16, 13, 16);
      }
    }
    // Glowing green pharmacy cross
    ctx.fillStyle = '#14b86a';
    ctx.fillRect(392, 62, 22, 68);
    ctx.fillRect(369, 85, 68, 22);
    ectx.fillStyle = '#3eff9a';
    ectx.fillRect(390, 60, 26, 72);
    ectx.fillRect(367, 83, 72, 26);
    // White counter
    ctx.fillStyle = '#e5f5f2';
    ctx.fillRect(24, 174, 464, 60);
    ctx.fillStyle = '#0e6b48';
    ctx.fillRect(24, 174, 464, 12);
  } else if (kind === 'supermercado') {
    // Supermarket shelves & colorful produce crates
    const prodCols = ['#e63946', '#f4a261', '#2a9d8f', '#f7c948', '#457b9d', '#7cb518'];
    for (let aisle = 0; aisle < 4; aisle++) {
      const ax = 28 + aisle * 116;
      ctx.fillStyle = '#5c6670';
      ctx.fillRect(ax, 66, 94, 118);
      for (let r = 0; r < 4; r++) {
        ctx.fillStyle = '#dfe5eb';
        ctx.fillRect(ax + 4, 86 + r * 24, 86, 4);
        for (let p = 0; p < 6; p++) {
          ctx.fillStyle = prodCols[(aisle + r + p) % prodCols.length];
          ctx.fillRect(ax + 8 + p * 13, 72 + r * 24, 10, 14);
        }
      }
    }
    // Yellow OFERTAS promotion badges on glass
    for (const ox of [75, 255, 425]) {
      ctx.fillStyle = '#ffd43b';
      ctx.fillRect(ox - 40, 194, 80, 34);
      ctx.fillStyle = '#c81e1e';
      ctx.font = '900 15px "Inter", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('OFERTAS', ox, 217);
    }
    ctx.textAlign = 'left';
  } else if (kind === 'restaurante') {
    // Glowing menu board on back wall
    ctx.fillStyle = '#1b1d20';
    ctx.fillRect(68, 52, 210, 56);
    ctx.strokeStyle = '#f2b84b';
    ctx.lineWidth = 3;
    ctx.strokeRect(68, 52, 210, 56);
    ctx.fillStyle = '#ffd978';
    ctx.font = '800 15px "Inter", sans-serif';
    ctx.fillText('MENÚ DEL DÍA · CORRIENTAZO', 78, 76);
    ctx.fillStyle = '#f2ece1';
    ctx.font = '600 12px "Inter", sans-serif';
    ctx.fillText('BANDEJA · AREPAS · JUGOS', 78, 96);
    ectx.fillStyle = '#ffc970';
    ectx.fillRect(72, 56, 202, 48);

    // Red soda cooler fridge (nevera de gaseosas)
    ctx.fillStyle = '#c8241e';
    ctx.fillRect(360, 62, 76, 152);
    ctx.fillStyle = '#d6ecf8';
    ctx.fillRect(368, 76, 60, 102);
    ectx.fillStyle = '#c4ecff';
    ectx.fillRect(368, 76, 60, 102);
    for (let r = 0; r < 4; r++) {
      ctx.fillStyle = '#252a30';
      ctx.fillRect(370, 96 + r * 22, 56, 3);
      for (let b = 0; b < 5; b++) {
        ctx.fillStyle = b % 2 === 0 ? '#e63946' : '#f4a261';
        ctx.fillRect(373 + b * 10, 82 + r * 22, 7, 14);
      }
    }
    // Dining tables silhouettes
    ctx.fillStyle = '#2a1610';
    for (const tx of [74, 186, 286]) {
      ctx.fillRect(tx - 32, 168, 64, 10);
      ctx.fillRect(tx - 5, 178, 10, 52);
    }
  } else if (kind === 'sushi') {
    // Warm wood slats + glowing red/amber Japanese lanterns
    ctx.fillStyle = '#4a3222';
    for (let sx = 24; sx < w - 24; sx += 18) {
      ctx.fillRect(sx, 48, 8, 128);
    }
    for (const lx of [100, 210, 320, 420]) {
      ctx.fillStyle = '#e6502e';
      ctx.beginPath();
      ctx.ellipse(lx, 76, 16, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ectx.fillStyle = '#ff8a4c';
      ectx.beginPath();
      ectx.ellipse(lx, 76, 18, 26, 0, 0, Math.PI * 2);
      ectx.fill();
    }
    ctx.fillStyle = '#1b1817';
    ctx.fillRect(24, 176, w - 48, 60);
  } else if (kind === 'gym') {
    // Illuminated cyan/amber strip + cardio treadmill & weight rack silhouettes
    ctx.fillStyle = '#00d2ff';
    ctx.fillRect(24, 48, w - 48, 7);
    ectx.fillStyle = '#38e8ff';
    ectx.fillRect(24, 46, w - 48, 12);
    // Gym equipment silhouettes
    ctx.fillStyle = '#0c131c';
    for (let tx = 44; tx < w - 60; tx += 74) {
      ctx.fillRect(tx, 162, 52, 14); // treadmill deck
      ctx.fillRect(tx + 38, 104, 10, 62); // console post
      ctx.fillRect(tx + 28, 96, 26, 12); // console screen
    }
    ctx.fillStyle = '#e5be3b';
    ctx.font = '900 22px "Inter", sans-serif';
    ctx.fillText('FX GYM · 24H · MANDALAY', 44, 84);
  }

  // Aluminum storefront window mullions, double glass entrance door & diagonal glass sheen
  const frameColor = kind === 'sushi' || kind === 'gym' ? '#1c2026' : '#c8ced4';
  ctx.strokeStyle = frameColor;
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, w - 10, h - 10);

  // Vertical glass bay dividers
  ctx.fillStyle = frameColor;
  for (const vx of [156, 356]) {
    ctx.fillRect(vx - 4, 0, 8, h);
    ectx.fillStyle = '#000000';
    ectx.fillRect(vx - 5, 0, 10, h);
  }
  // Transom horizontal bar
  ctx.fillRect(0, 40, w, 6);
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 39, w, 8);
  ectx.strokeStyle = '#000000';
  ectx.lineWidth = 14;
  ectx.strokeRect(5, 5, w - 10, h - 10);

  // Crisp subtle glass reflection streaks
  ctx.fillStyle = 'rgba(220, 240, 255, 0.14)';
  ctx.beginPath();
  ctx.moveTo(40, 0);
  ctx.lineTo(105, 0);
  ctx.lineTo(25, h);
  ctx.lineTo(-20, h);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(270, 0);
  ctx.lineTo(315, 0);
  ctx.lineTo(235, h);
  ctx.lineTo(190, h);
  ctx.closePath();
  ctx.fill();

  const map = new THREE.CanvasTexture(c);
  map.anisotropy = maxAnisotropy;
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const emissiveMap = new THREE.CanvasTexture(ec);
  emissiveMap.anisotropy = maxAnisotropy;
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.needsUpdate = true;

  return { map, emissiveMap };
}

/**
 * Generates authentic Bogotá green construction polisombra mesh texture with orange reflective safety band.
 */
function createPolisombraTexture(maxAnisotropy = 4, { withText = true } = {}) {
  const w = 256;
  const h = 128;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  // Deep emerald woven shade cloth
  ctx.fillStyle = '#18663a';
  ctx.fillRect(0, 0, w, h);

  // Subtle vertical & horizontal weave texture
  ctx.fillStyle = 'rgba(10, 38, 22, 0.34)';
  for (let x = 0; x < w; x += 6) ctx.fillRect(x, 0, 2, h);
  ctx.fillStyle = 'rgba(48, 152, 92, 0.22)';
  for (let y = 0; y < h; y += 6) ctx.fillRect(0, y, w, 2);

  // Dark steel mesh posts & top/bottom tension rails
  ctx.fillStyle = '#1e2624';
  ctx.fillRect(0, 0, w, 6);
  ctx.fillRect(0, h - 8, w, 8);
  ctx.fillRect(0, 0, 6, h);
  ctx.fillRect(w / 2 - 3, 0, 6, h);

  // High-visibility orange & white Metro de Bogotá safety stripe
  ctx.fillStyle = '#f26419';
  ctx.fillRect(0, h * 0.48, w, 18);
  ctx.fillStyle = '#ffffff';
  for (let x = -16; x < w + 16; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, h * 0.48);
    ctx.lineTo(x + 14, h * 0.48);
    ctx.lineTo(x + 4, h * 0.48 + 18);
    ctx.lineTo(x - 10, h * 0.48 + 18);
    ctx.closePath();
    ctx.fill();
  }

  // Metro Línea 1 branding badge on exterior face only (never mirrored on back!)
  if (withText) {
    ctx.fillStyle = 'rgba(18, 42, 32, 0.88)';
    ctx.fillRect(30, 16, 196, 30);
    ctx.fillStyle = '#ffd447';
    ctx.font = '800 14px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('METRO DE BOGOTÁ · LÍNEA 1', w / 2, 31);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(6, 1);
  tex.anisotropy = maxAnisotropy;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an A-frame Colombian sidewalk chalkboard sign texture ("ALMUERZO CORRIENTAZO / EMPANADAS").
 */
function createAFrameSignTexture(title, line2, price, maxAnisotropy = 4) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1b2024';
  ctx.fillRect(0, 0, 128, 192);
  ctx.strokeStyle = '#d99a38';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 120, 184);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd447';
  ctx.font = '800 18px "Inter", sans-serif';
  ctx.fillText(title, 64, 52, 108);
  ctx.fillStyle = '#f2ece1';
  ctx.font = '700 15px "Inter", sans-serif';
  ctx.fillText(line2, 64, 96, 108);
  ctx.fillStyle = '#5ce08d';
  ctx.font = '900 22px "Inter", sans-serif';
  ctx.fillText(price, 64, 144, 108);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = maxAnisotropy;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Phase D — Illuminated Bogotá Storefront Vitrinas, Street Vendors & Metro de Bogotá Línea 1 Construction Zone
 * - Live glowing shop vitrinas for all 11 Techo & Mandalay commercial storefronts (6 themed Canvas PBR sets)
 * - Authentic Bogotá street-food carts (carritos de tinto/arepas/empanadas) + sidewalk menu A-frames + night string lights
 * - Real-world Metro de Bogotá Línea 1 elevated viaduct work zone on Av. Primero de Mayo (v = 205):
 *   woven green polisombra enclosures, concrete viaduct T-piers, precast U-box viaduct girder spans,
 *   2 yellow tower cranes (one animated slewing jib!), orange/white Jersey barriers, blinking night beacons,
 *   site containers & two-sided Metro work banners.
 */
export function buildBogotaStorefrontsAndMetro(siteGroup, maxAnisotropy = 4) {
  const dummy = new THREE.Object3D();
  const vitrinaMats = [];
  const beaconMats = [];
  const craneJibs = [];

  // =========================================================================
  // 1. ILLUMINATED STOREFRONT VITRINAS (Techo U2, U5, U7 + Mandalay FX Gym & Coratiendas)
  // =========================================================================
  const vitrinaCache = {};
  const getVitrinaMat = (kind) => {
    if (vitrinaCache[kind]) return vitrinaCache[kind];
    const { map, emissiveMap } = createStorefrontVitrinaTexture(kind, maxAnisotropy);
    const mat = new THREE.MeshStandardMaterial({
      map,
      emissiveMap,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.28,
      roughness: 0.24,
      metalness: 0.18,
    });
    vitrinaCache[kind] = mat;
    vitrinaMats.push(mat);
    return mat;
  };

  const storefrontDefs = [
    // Unidad 7 — Cra. 78B gastronomic strip (facing -U)
    { u: -32.74, v: 51.5, y: 1.06, w: 11.2, h: 1.88, rotY: -Math.PI / 2, kind: 'sushi' },
    { u: -32.74, v: 66.5, y: 1.06, w: 10.6, h: 1.88, rotY: -Math.PI / 2, kind: 'restaurante' },
    { u: -32.74, v: 81.5, y: 1.06, w: 10.6, h: 1.88, rotY: -Math.PI / 2, kind: 'restaurante' },
    // Unidad 5 — Cra. 78B strip (facing +U)
    { u: -54.84, v: 88.0, y: 1.04, w: 9.4, h: 1.84, rotY: Math.PI / 2, kind: 'restaurante' },
    { u: -54.84, v: 101.0, y: 1.04, w: 9.4, h: 1.84, rotY: Math.PI / 2, kind: 'restaurante' },
    { u: -54.84, v: 114.0, y: 1.04, w: 9.4, h: 1.84, rotY: Math.PI / 2, kind: 'sushi' },
    // Unidad 2 — Cra. 78f strip (facing +U)
    { u: -139.74, v: 40.0, y: 1.02, w: 9.4, h: 1.82, rotY: Math.PI / 2, kind: 'panaderia' },
    { u: -139.74, v: 56.0, y: 1.02, w: 9.4, h: 1.82, rotY: Math.PI / 2, kind: 'drogueria' },
    { u: -139.74, v: 72.0, y: 1.02, w: 9.4, h: 1.82, rotY: Math.PI / 2, kind: 'supermercado' },
    // Mandalay — Coratiendas (South face +V & West face -U)
    { u: 96.0, v: -56.92, y: 2.1, w: 19.0, h: 3.85, rotY: 0, kind: 'supermercado' },
    { u: 83.92, v: -68.0, y: 2.1, w: 17.2, h: 3.85, rotY: -Math.PI / 2, kind: 'supermercado' },
    // Mandalay — FX Gym (Ground floor -U & South face +V)
    { u: 57.88, v: -68.0, y: 1.15, w: 14.6, h: 2.0, rotY: -Math.PI / 2, kind: 'gym' },
    { u: 66.0, v: -57.92, y: 2.45, w: 12.6, h: 4.1, rotY: 0, kind: 'gym' },
  ];

  storefrontDefs.forEach((s) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), getVitrinaMat(s.kind));
    mesh.position.set(s.u, s.y, s.v);
    mesh.rotation.y = s.rotY;
    mesh.userData.isDynamic = true; // keep material emissive live for night transitions
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    siteGroup.add(mesh);
  });

  // =========================================================================
  // 2. BOGOTÁ STREET CARTS (Carritos de Tinto, Arepas y Empanadas — Instanced!)
  // =========================================================================
  const cartPts = [
    [-34.6, 17.8, Math.PI / 2],     // Entrada Unidad 6 · Cra. 78B
    [-51.8, 56.5, -Math.PI / 2],    // Esquina Parque de Techo / CAI
    [-135.0, 33.8, Math.PI / 2],    // Frente a Panadería La Espiguita
    [77.5, -62.2, 0],               // Plazoleta Coratiendas / FX Gym
    [-86.0, -170.5, 0],             // Salida Puente Peatonal Banderas
    [-44.0, 191.5, 0],              // Esquina Hospital / Obra Metro Av. 1.º de Mayo
  ];

  const steelMat = new THREE.MeshStandardMaterial({ color: '#c4ccd4', roughness: 0.35, metalness: 0.72 });
  const warmGlassMat = new THREE.MeshStandardMaterial({
    color: '#ffe5a3',
    emissive: new THREE.Color('#ffbe55'),
    emissiveIntensity: 0.35,
    roughness: 0.25,
    transparent: true,
    opacity: 0.82,
  });
  vitrinaMats.push(warmGlassMat);

  const umbrellaRedMat = new THREE.MeshStandardMaterial({ color: '#d62828', roughness: 0.65 });
  const thermosBlueMat = new THREE.MeshStandardMaterial({ color: '#1d56a8', roughness: 0.45 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: '#2b3036', roughness: 0.6, metalness: 0.5 });

  const cartBodyInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.45, 0.85, 0.78), steelMat, cartPts.length);
  const cartGlassInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.68, 0.46, 0.58), warmGlassMat, cartPts.length);
  const cartThermosInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.11, 0.12, 0.42, 8), thermosBlueMat, cartPts.length * 2);
  const cartPoleInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 2.25, 6), darkMetalMat, cartPts.length);
  const cartUmbrellaInst = new THREE.InstancedMesh(new THREE.ConeGeometry(1.18, 0.42, 8), umbrellaRedMat, cartPts.length);
  cartGlassInst.userData.isDynamic = true;

  cartPts.forEach(([u, v, rot], idx) => {
    const cos = Math.cos(rot);
    const sin = Math.sin(rot);

    dummy.position.set(u, 0.54, v);
    dummy.rotation.set(0, rot, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    cartBodyInst.setMatrixAt(idx, dummy.matrix);

    // Glass empanada warmer box on left half of cart
    dummy.position.set(u - cos * 0.32, 1.18, v + sin * 0.32);
    dummy.updateMatrix();
    cartGlassInst.setMatrixAt(idx, dummy.matrix);

    // Two iconic Colombian coffee thermoses (termos de tinto & aromática)
    for (let t = 0; t < 2; t++) {
      const lx = 0.25 + t * 0.28;
      dummy.position.set(u + cos * lx, 1.16, v - sin * lx);
      dummy.updateMatrix();
      cartThermosInst.setMatrixAt(idx * 2 + t, dummy.matrix);
    }

    // Umbrella pole & red/yellow shade canopy
    dummy.position.set(u, 1.25, v);
    dummy.updateMatrix();
    cartPoleInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(u, 2.38, v);
    dummy.updateMatrix();
    cartUmbrellaInst.setMatrixAt(idx, dummy.matrix);
  });
  [cartBodyInst, cartGlassInst, cartThermosInst, cartPoleInst, cartUmbrellaInst].forEach((m) => {
    m.instanceMatrix.needsUpdate = true;
    m.matrixAutoUpdate = false;
    m.updateMatrix();
    siteGroup.add(m);
  });

  // Sidewalk A-frame chalkboard signs ("ALMUERZO CORRIENTAZO $14.000", "TINTO Y EMPANADAS")
  const aframeTex = createAFrameSignTexture('ALMUERZO', 'CORRIENTAZO', '$14.000', maxAnisotropy);
  const aframeMat = new THREE.MeshStandardMaterial({ map: aframeTex, roughness: 0.72 });
  const aframePts = [
    [-35.4, 65.5, -Math.PI / 2],
    [-35.4, 83.5, -Math.PI / 2],
    [-53.2, 100.5, Math.PI / 2],
    [-137.4, 41.8, Math.PI / 2],
    [88.5, -55.8, 0],
  ];
  const aframeGeo = new THREE.BoxGeometry(0.68, 0.96, 0.14);
  const aframeInst = new THREE.InstancedMesh(aframeGeo, aframeMat, aframePts.length);
  aframePts.forEach(([u, v, rot], idx) => {
    dummy.position.set(u, 0.5, v);
    dummy.rotation.set(0, rot, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    aframeInst.setMatrixAt(idx, dummy.matrix);
  });
  aframeInst.instanceMatrix.needsUpdate = true;
  aframeInst.matrixAutoUpdate = false;
  aframeInst.updateMatrix();
  siteGroup.add(aframeInst);

  // Warm overhead festoon string-light bulbs on Cra. 78B gastronomic strip (Unidad 7)
  const stringBulbMat = new THREE.MeshStandardMaterial({
    color: '#fff2cc',
    emissive: new THREE.Color('#ffbd54'),
    emissiveIntensity: 0.25,
    roughness: 0.2,
  });
  vitrinaMats.push(stringBulbMat);
  const bulbPts = [];
  for (let bv = 46; bv <= 87; bv += 3.2) {
    bulbPts.push([-34.6, 3.15 + Math.sin(bv * 0.45) * 0.16, bv]);
  }
  const bulbInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 6, 6), stringBulbMat, bulbPts.length);
  bulbInst.userData.isDynamic = true;
  bulbPts.forEach(([u, y, v], idx) => {
    dummy.position.set(u, y, v);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    bulbInst.setMatrixAt(idx, dummy.matrix);
  });
  bulbInst.instanceMatrix.needsUpdate = true;
  bulbInst.matrixAutoUpdate = false;
  bulbInst.updateMatrix();
  siteGroup.add(bulbInst);

  // =========================================================================
  // 3. FRENTE DE OBRA METRO DE BOGOTÁ · LÍNEA 1 (Av. Primero de Mayo, v = 205)
  // Two real construction stretches leaving Cra. 78B & Hospital IDU bridge clear:
  //   - Tramo Oeste (Kennedy Central / Hospital): u = -212 .. -64
  //   - Tramo Este (Carvajal / Plaza de las Américas): u = +26 .. +176
  // =========================================================================
  const metroConcreteMat = new THREE.MeshStandardMaterial({ color: '#b7b3aa', roughness: 0.88 });
  const metroCapMat = new THREE.MeshStandardMaterial({ color: '#9c988f', roughness: 0.86 });
  const craneYellowMat = new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.46, metalness: 0.35 });
  const containerBlueMat = new THREE.MeshStandardMaterial({ color: '#1d4d82', roughness: 0.62, metalness: 0.28 });
  const containerWhiteMat = new THREE.MeshStandardMaterial({ color: '#e6e8ec', roughness: 0.65, metalness: 0.2 });
  const jerseyOrangeMat = new THREE.MeshStandardMaterial({ color: '#ea580c', roughness: 0.55 });
  const jerseyWhiteMat = new THREE.MeshStandardMaterial({ color: '#f2f3f5', roughness: 0.55 });
  const polisombraTex = createPolisombraTexture(maxAnisotropy, { withText: true });
  const polisombraInnerTex = createPolisombraTexture(maxAnisotropy, { withText: false });
  const polisombraMat = new THREE.MeshStandardMaterial({
    map: polisombraTex,
    roughness: 0.85,
    side: THREE.FrontSide,
  });
  const polisombraInnerMat = new THREE.MeshStandardMaterial({
    map: polisombraInnerTex,
    roughness: 0.88,
    side: THREE.FrontSide,
  });

  const hazardAmberMat = new THREE.MeshStandardMaterial({
    color: '#ff9e1b',
    emissive: new THREE.Color('#ff8800'),
    emissiveIntensity: 0.4,
    roughness: 0.25,
  });
  const aviationRedMat = new THREE.MeshStandardMaterial({
    color: '#ff2b2b',
    emissive: new THREE.Color('#ff1c1c'),
    emissiveIntensity: 0.6,
    roughness: 0.2,
  });
  beaconMats.push(hazardAmberMat, aviationRedMat);

  const metroZones = [
    { uStart: -212, uEnd: -64, vCenter: 205, hasGirderSpan: true },
    { uStart: 26, uEnd: 176, vCenter: 205, hasGirderSpan: true },
  ];

  const pierPositions = [];
  const jerseyOrangePts = [];
  const jerseyWhitePts = [];
  const amberBeaconPts = [];

  metroZones.forEach((zone, zIdx) => {
    const len = zone.uEnd - zone.uStart;
    const uMid = (zone.uStart + zone.uEnd) / 2;
    const halfW = 4.35; // work corridor v ∈ [200.65, 209.35], leaving outer lanes open!

    // Gravel / raw concrete work pad inside the green polisombra enclosure
    const workPad = new THREE.Mesh(
      new THREE.PlaneGeometry(len, halfW * 2),
      new THREE.MeshStandardMaterial({ color: '#706c64', roughness: 0.96 })
    );
    workPad.rotation.x = -Math.PI / 2;
    workPad.position.set(uMid, 0.022, zone.vCenter);
    workPad.receiveShadow = true;
    siteGroup.add(workPad);

    // Woven green polisombra fence enclosure: exterior FrontSide branded left-to-right + interior text-free backing
    const fenceH = 2.35;
    const addFenceWall = (x, z, w, rotOutY) => {
      const outer = new THREE.Mesh(new THREE.PlaneGeometry(w, fenceH), polisombraMat);
      outer.position.set(x, fenceH / 2, z);
      outer.rotation.y = rotOutY;
      siteGroup.add(outer);

      const inner = new THREE.Mesh(new THREE.PlaneGeometry(w, fenceH), polisombraInnerMat);
      inner.position.set(x - Math.sin(rotOutY) * 0.04, fenceH / 2, z - Math.cos(rotOutY) * 0.04);
      inner.rotation.y = rotOutY + Math.PI;
      siteGroup.add(inner);
    };

    addFenceWall(uMid, zone.vCenter - halfW, len, Math.PI);      // North face (outward -Z)
    addFenceWall(uMid, zone.vCenter + halfW, len, 0);            // South face (outward +Z)
    addFenceWall(zone.uStart, zone.vCenter, halfW * 2, -Math.PI / 2); // West end (outward -X)
    addFenceWall(zone.uEnd, zone.vCenter, halfW * 2, Math.PI / 2);    // East end (outward +X)

    // Viaduct concrete T-piers every 26m along Av. Primero de Mayo
    const zonePiers = [];
    for (let pu = zone.uStart + 14; pu <= zone.uEnd - 12; pu += 26) {
      pierPositions.push([pu, zone.vCenter]);
      zonePiers.push(pu);
    }

    // Completed elevated precast U-box concrete viaduct girder spans across first 3 pier intervals!
    if (zone.hasGirderSpan && zonePiers.length >= 4) {
      const spanStart = zonePiers[0];
      const spanEnd = zonePiers[3];
      const spanLen = spanEnd - spanStart;
      const spanMid = (spanStart + spanEnd) / 2;

      // Main precast concrete viaduct deck (y = 9.55m)
      const deck = new THREE.Mesh(new THREE.BoxGeometry(spanLen + 3.2, 1.55, 8.8), metroConcreteMat);
      deck.position.set(spanMid, 9.65, zone.vCenter);
      deck.castShadow = true;
      siteGroup.add(deck);

      // Side acoustic concrete parapet walls of the Metro U-viaduct
      for (const dz of [-4.15, 4.15]) {
        const parapet = new THREE.Mesh(new THREE.BoxGeometry(spanLen + 3.2, 1.35, 0.46), metroCapMat);
        parapet.position.set(spanMid, 10.95, zone.vCenter + dz);
        siteGroup.add(parapet);
      }

      // Twin steel Metro rails laid on top of the viaduct deck
      for (const rz of [-1.9, 1.9]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(spanLen + 2.4, 0.16, 0.24), darkMetalMat);
        rail.position.set(spanMid, 10.52, zone.vCenter + rz);
        siteGroup.add(rail);
      }
    }

    // Site camp containers (campamento de obra Metro)
    const campU = zIdx === 0 ? zone.uEnd - 18 : zone.uStart + 20;
    const cont1 = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.6, 2.5), containerBlueMat);
    cont1.position.set(campU, 1.32, zone.vCenter - 1.6);
    siteGroup.add(cont1);
    const cont2 = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.6, 2.5), containerWhiteMat);
    cont2.position.set(campU, 3.92, zone.vCenter - 1.6);
    siteGroup.add(cont2);

    // Alternating orange/white Jersey barriers & flashing amber night beacons outside the polisombra
    let bIdx = 0;
    for (let bu = zone.uStart - 2; bu <= zone.uEnd + 2; bu += 4.6) {
      for (const side of [-1, 1]) {
        const bv = zone.vCenter + side * (halfW + 0.72);
        if ((bIdx + (side > 0 ? 1 : 0)) % 2 === 0) jerseyOrangePts.push([bu, bv]);
        else jerseyWhitePts.push([bu, bv]);
        if (bIdx % 4 === 0) amberBeaconPts.push([bu, bv]);
      }
      bIdx++;
    }
  });

  // Instanced Monumental Metro Viaduct Columns & Flared Hammerhead Capitals (3 draw calls total!)
  const pierColInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.1, 8.2, 2.6), metroConcreteMat, pierPositions.length);
  const pierFootInst = new THREE.InstancedMesh(new THREE.BoxGeometry(3.4, 0.85, 3.8), metroCapMat, pierPositions.length);
  const pierCapInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.6, 1.35, 9.2), metroCapMat, pierPositions.length);
  pierColInst.castShadow = true;
  pierPositions.forEach(([pu, pv], idx) => {
    dummy.position.set(pu, 0.42, pv);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    pierFootInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(pu, 4.5, pv);
    dummy.updateMatrix();
    pierColInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(pu, 8.55, pv);
    dummy.updateMatrix();
    pierCapInst.setMatrixAt(idx, dummy.matrix);
  });
  [pierFootInst, pierColInst, pierCapInst].forEach((m) => {
    m.instanceMatrix.needsUpdate = true;
    m.matrixAutoUpdate = false;
    m.updateMatrix();
    siteGroup.add(m);
  });

  // Instanced Orange & White Jersey Barriers + Flashing Amber Work-Zone Beacons (3 draw calls!)
  const jerseyGeo = new THREE.BoxGeometry(2.1, 0.82, 0.56);
  const jerseyOInst = new THREE.InstancedMesh(jerseyGeo, jerseyOrangeMat, jerseyOrangePts.length);
  const jerseyWInst = new THREE.InstancedMesh(jerseyGeo, jerseyWhiteMat, jerseyWhitePts.length);
  jerseyOrangePts.forEach(([u, v], idx) => {
    dummy.position.set(u, 0.42, v);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    jerseyOInst.setMatrixAt(idx, dummy.matrix);
  });
  jerseyWhitePts.forEach(([u, v], idx) => {
    dummy.position.set(u, 0.42, v);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    jerseyWInst.setMatrixAt(idx, dummy.matrix);
  });
  const beaconInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 6, 6), hazardAmberMat, amberBeaconPts.length);
  beaconInst.userData.isDynamic = true;
  amberBeaconPts.forEach(([u, v], idx) => {
    dummy.position.set(u, 0.96, v);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    beaconInst.setMatrixAt(idx, dummy.matrix);
  });
  [jerseyOInst, jerseyWInst, beaconInst].forEach((m) => {
    m.instanceMatrix.needsUpdate = true;
    m.matrixAutoUpdate = false;
    m.updateMatrix();
    siteGroup.add(m);
  });

  // 2 Yellow Tower Cranes (Grúas Torre Metro Línea 1) — Slewing slowly!
  function buildTowerCrane(u, v, height, baseAngle, speed) {
    const g = new THREE.Group();
    g.position.set(u, 0, v);

    // Concrete ballast foundation
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.4, 4.2), metroCapMat);
    base.position.y = 0.7;
    g.add(base);

    // Yellow lattice tower mast (4 corner chords + cross box)
    const mastCore = new THREE.Mesh(new THREE.BoxGeometry(1.55, height, 1.55), craneYellowMat);
    mastCore.position.y = height / 2 + 1.0;
    mastCore.castShadow = true;
    g.add(mastCore);

    // Rotating upper jib + operator cabin + concrete counterweights + hanging cable hook
    const jibGroup = new THREE.Group();
    jibGroup.position.y = height + 1.2;
    jibGroup.rotation.y = baseAngle;
    jibGroup.userData.isDynamic = true;

    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.2, 1.9), containerWhiteMat);
    cab.position.set(0.9, -0.4, 1.1);
    jibGroup.add(cab);

    const apex = new THREE.Mesh(new THREE.ConeGeometry(1.2, 4.6, 4), craneYellowMat);
    apex.position.y = 2.8;
    apex.rotation.y = Math.PI / 4;
    jibGroup.add(apex);

    // Forward boom + rear counter-jib
    const boom = new THREE.Mesh(new THREE.BoxGeometry(28.0, 1.15, 1.15), craneYellowMat);
    boom.position.set(9.0, 0.7, 0);
    jibGroup.add(boom);

    const counterWeight = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.8, 2.1), metroCapMat);
    counterWeight.position.set(-7.6, 0.7, 0);
    jibGroup.add(counterWeight);

    // Trolley & hanging steel cable hook
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 11.5, 5), darkMetalMat);
    cable.position.set(16.5, -5.2, 0);
    jibGroup.add(cable);
    const hookBlock = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.85, 0.6), craneYellowMat);
    hookBlock.position.set(16.5, -11.0, 0);
    jibGroup.add(hookBlock);

    // Red aviation warning beacon atop the crane apex
    const redBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), aviationRedMat);
    redBeacon.position.y = 5.25;
    jibGroup.add(redBeacon);

    g.add(jibGroup);
    siteGroup.add(g);
    craneJibs.push({ jibGroup, baseAngle, speed });
  }

  buildTowerCrane(-120, 205, 29, 0.35, 0.14);
  buildTowerCrane(106, 205, 33, -0.55, -0.11);

  // Two-sided landmark banners announcing the Metro de Bogotá Línea 1 construction zone
  const metroSignDefs = [
    { u: -138, v: 205, y: 16.5, t1: 'OBRA METRO DE BOGOTÁ · LÍNEA 1', t2: 'VIADUCTO ELEVADO · AV. 1.º DE MAYO' },
    { u: 96, v: 205, y: 16.5, t1: 'METRO DE BOGOTÁ · ESTACIÓN KENNEDY', t2: 'FRENTE DE OBRA · AV. 1.º DE MAYO' },
  ];
  metroSignDefs.forEach((sd) => {
    const tex = createSignTexture(sd.t1, sd.t2, {
      width: 520,
      height: 108,
      bgColor: '#134e2a',
      fgColor: '#ffd447',
      accentColor: '#f26419',
      subColor: '#f2f7f4',
      maxAnisotropy,
    });
    const { group } = createTwoSidedPlane(tex, 32, 6.8, 0.14);
    group.position.set(sd.u, sd.y, sd.v);
    siteGroup.add(group);
  });

  // =========================================================================
  // ANIMATION & NIGHT LIGHTING UPDATE
  // =========================================================================
  function update(dt, elapsed, nightFactor) {
    // Storefront vitrinas, empanada warmers & festoon lights glow warmly at dusk/night
    const vitGlow = 0.22 + nightFactor * 1.08;
    for (const mat of vitrinaMats) {
      mat.emissiveIntensity = vitGlow;
    }

    // Slow gentle oscillation of the two Metro Línea 1 tower cranes
    for (const c of craneJibs) {
      c.jibGroup.rotation.y = c.baseAngle + Math.sin(elapsed * c.speed) * 0.42;
    }

    // Pulsing amber barrier beacons & red crane aviation lights
    const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4.2);
    hazardAmberMat.emissiveIntensity = (0.25 + nightFactor * 1.45) * (0.35 + 0.65 * pulse);
    aviationRedMat.emissiveIntensity = (0.45 + nightFactor * 1.65) * (0.25 + 0.75 * (1 - pulse));
  }

  return { update };
}
