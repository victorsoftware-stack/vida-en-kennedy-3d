import * as THREE from 'three';
import { createSignTexture } from './textures.js';

function createSoftShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  g.addColorStop(0, 'rgba(0, 0, 0, 0.42)');
  g.addColorStop(0.55, 'rgba(0, 0, 0, 0.22)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createAwningStripeTexture(c1, c2) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const ctx = c.getContext('2d');
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? c1 : c2;
    ctx.fillRect(i * 16, 0, 16, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Adds rich Bogotá street-level life details (crosswalks, yellow/black bollards,
 * wooden park benches, flower planters, commerce awnings & outdoor cafe tables,
 * illuminated night shop signs, and soft contact shadows) using InstancedMesh
 * so 220+ props cost minimal WebGL draw calls.
 */
export function buildBogotaStreetDetails(siteGroup, maxAnisotropy = 4) {
  const dummy = new THREE.Object3D();

  // 1. Crisp white pedestrian crosswalk stripes (Cebras peatonales)
  const stripePositions = [];
  const addCrosswalk = (uCenter, vCenter, horizontal = true) => {
    for (let i = -3; i <= 3; i++) {
      if (horizontal) {
        stripePositions.push({ u: uCenter + i * 1.15, v: vCenter, rot: 0, sx: 0.55, sz: 3.1 });
      } else {
        stripePositions.push({ u: uCenter, v: vCenter + i * 1.15, rot: Math.PI / 2, sx: 0.55, sz: 3.1 });
      }
    }
  };
  addCrosswalk(-42.5, 25.0, true);
  addCrosswalk(-42.5, 63.0, true);
  addCrosswalk(-42.5, -46.0, true);
  addCrosswalk(-132.0, 38.0, true);
  addCrosswalk(44.5, 86.0, true);
  addCrosswalk(68.0, -55.0, false);

  const stripeMesh = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshStandardMaterial({ color: '#eceae2', roughness: 0.85 }),
    stripePositions.length
  );
  stripeMesh.receiveShadow = true;
  stripePositions.forEach((p, idx) => {
    dummy.position.set(p.u, 0.045, p.v);
    dummy.rotation.set(-Math.PI / 2, 0, p.rot);
    dummy.scale.set(p.sx, p.sz, 1);
    dummy.updateMatrix();
    stripeMesh.setMatrixAt(idx, dummy.matrix);
  });
  stripeMesh.matrixAutoUpdate = false;
  stripeMesh.updateMatrix();
  siteGroup.add(stripeMesh);

  // 2. Authentic Bogotá yellow-and-black sidewalk bollards (Bolardos)
  const bollardPts = [];
  for (let v = -22; v <= 92; v += 9.5) {
    if (Math.abs(v - 24.4) < 6.5) continue;
    bollardPts.push([-35.6, v]);
    bollardPts.push([-49.4, v]);
  }
  for (let u = 48; u <= 112; u += 10) {
    bollardPts.push([u, -61.8]);
  }

  const bollardBody = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.11, 0.13, 0.72, 8),
    new THREE.MeshStandardMaterial({ color: '#2b2f35', roughness: 0.72, metalness: 0.25 }),
    bollardPts.length
  );
  const bollardBand = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.116, 0.116, 0.16, 8),
    new THREE.MeshStandardMaterial({ color: '#f2c12e', roughness: 0.4 }),
    bollardPts.length
  );
  bollardPts.forEach(([u, v], idx) => {
    dummy.position.set(u, 0.36, v);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    bollardBody.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(u, 0.56, v);
    dummy.updateMatrix();
    bollardBand.setMatrixAt(idx, dummy.matrix);
  });
  bollardBody.matrixAutoUpdate = false;
  bollardBody.updateMatrix();
  bollardBand.matrixAutoUpdate = false;
  bollardBand.updateMatrix();
  siteGroup.add(bollardBody, bollardBand);

  // 3. Wooden Park Benches
  const benchPts = [
    [-76, 16, 0], [-76, 34, Math.PI], [-96, 16, 0], [-96, 34, Math.PI],
    [-64, 25, -Math.PI / 2], [-108, 25, Math.PI / 2],
    [-33.2, 16.5, Math.PI / 2], [-33.2, 33.5, Math.PI / 2],
    [66, -63.5, 0], [88, -63.5, 0], [130, -24, Math.PI / 2],
  ];
  const benchWood = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.75, 0.12, 0.55),
    new THREE.MeshStandardMaterial({ color: '#8f5934', roughness: 0.82 }),
    benchPts.length * 2
  );
  const benchLegs = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.5, 0.44, 0.45),
    new THREE.MeshStandardMaterial({ color: '#262b30', roughness: 0.6, metalness: 0.5 }),
    benchPts.length
  );
  benchWood.castShadow = true;
  benchPts.forEach(([u, v, rot], idx) => {
    dummy.position.set(u, 0.46, v);
    dummy.rotation.set(0, rot, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    benchWood.setMatrixAt(idx * 2, dummy.matrix);

    const backOffX = -Math.sin(rot) * 0.24;
    const backOffZ = -Math.cos(rot) * 0.24;
    dummy.position.set(u + backOffX, 0.78, v + backOffZ);
    dummy.rotation.set(0.18, rot, 0);
    dummy.scale.set(1, 0.9, 0.22);
    dummy.updateMatrix();
    benchWood.setMatrixAt(idx * 2 + 1, dummy.matrix);

    dummy.position.set(u, 0.22, v);
    dummy.rotation.set(0, rot, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    benchLegs.setMatrixAt(idx, dummy.matrix);
  });
  benchWood.matrixAutoUpdate = false;
  benchWood.updateMatrix();
  benchLegs.matrixAutoUpdate = false;
  benchLegs.updateMatrix();
  siteGroup.add(benchWood, benchLegs);

  // 4. Terracotta Flower Planters
  const planterPts = [
    [-33.4, 21.0], [-33.4, 28.8], [-33.4, 38.0],
    [-49.5, 61.5], [-49.5, 71.0],
    [-78.0, 21.0], [-94.0, 21.0], [-78.0, 29.0], [-94.0, 29.0],
    [-135.2, 36.5], [-135.2, 42.5],
    [52.0, -64.0], [77.0, -64.0], [85.0, -64.0],
    [134.5, -27.5], [134.5, -36.5],
  ];
  const potMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.1, 0.56, 1.1),
    new THREE.MeshStandardMaterial({ color: '#b55638', roughness: 0.86 }),
    planterPts.length
  );
  const bushMesh = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(0.56, 0),
    new THREE.MeshStandardMaterial({ color: '#2f7a44', roughness: 0.88 }),
    planterPts.length
  );
  const flowerColors = [
    new THREE.Color('#f7c948'),
    new THREE.Color('#e85353'),
    new THREE.Color('#f28538'),
    new THREE.Color('#f7edf0'),
  ];
  const flowerMesh = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(0.18, 0),
    new THREE.MeshStandardMaterial({ roughness: 0.65 }),
    planterPts.length * 3
  );

  planterPts.forEach(([u, v], idx) => {
    dummy.position.set(u, 0.28, v);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    potMesh.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(u, 0.78, v);
    dummy.rotation.set(0, idx * 0.7, 0);
    dummy.scale.set(1.05, 0.82, 1.05);
    dummy.updateMatrix();
    bushMesh.setMatrixAt(idx, dummy.matrix);

    for (let k = 0; k < 3; k++) {
      const ang = (k / 3) * Math.PI * 2 + idx;
      dummy.position.set(u + Math.cos(ang) * 0.28, 1.06 + (k % 2) * 0.08, v + Math.sin(ang) * 0.28);
      dummy.rotation.set(0, ang, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      flowerMesh.setMatrixAt(idx * 3 + k, dummy.matrix);
      flowerMesh.setColorAt(idx * 3 + k, flowerColors[(idx + k) % flowerColors.length]);
    }
  });
  if (flowerMesh.instanceColor) flowerMesh.instanceColor.needsUpdate = true;
  potMesh.matrixAutoUpdate = false;
  potMesh.updateMatrix();
  bushMesh.matrixAutoUpdate = false;
  bushMesh.updateMatrix();
  flowerMesh.matrixAutoUpdate = false;
  flowerMesh.updateMatrix();
  siteGroup.add(potMesh, bushMesh, flowerMesh);

  // =========================================================================
  // 5. COMMERCE AWNINGS & OUTDOOR CAFE TABLES (La Espiguita, Taquería, Coratiendas)
  // =========================================================================
  const awnings = [
    { u: -136.0, v: 39.5, rot: Math.PI / 2, w: 6.2, c1: '#c84b31', c2: '#f4efe6' }, // Panadería La Espiguita
    { u: -35.2, v: 81.5, rot: -Math.PI / 2, w: 6.4, c1: '#d62828', c2: '#fcbf49' }, // Taquería Juárez
    { u: -35.2, v: 51.5, rot: -Math.PI / 2, w: 5.4, c1: '#1d3557', c2: '#f1faee' }, // Japónico Sushi
    { u: 82.0, v: -64.2, rot: 0, w: 8.6, c1: '#2a9d8f', c2: '#f4f1de' },            // Coratiendas Mandalay
  ];
  awnings.forEach((a) => {
    const tex = createAwningStripeTexture(a.c1, a.c2);
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(a.w, 0.14, 2.2),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72 })
    );
    mesh.position.set(a.u, 3.05, a.v);
    mesh.rotation.y = a.rot;
    mesh.rotation.x = 0.28;
    mesh.castShadow = true;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    siteGroup.add(mesh);
  });

  // Outdoor cafe tables + chairs (instanced: 3 draw calls total!)
  const tablePts = [
    [-135.4, 37.8], [-135.4, 40.8],
    [-35.6, 79.8], [-35.6, 83.2],
    [-35.6, 50.2], [-35.6, 52.8],
    [79.2, -63.4], [84.8, -63.4],
  ];
  const tableTopMesh = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.55, 0.55, 0.08, 12),
    new THREE.MeshStandardMaterial({ color: '#e6dccb', roughness: 0.6 }),
    tablePts.length
  );
  const tableLegMesh = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.07, 0.18, 0.76, 8),
    new THREE.MeshStandardMaterial({ color: '#2b3038', roughness: 0.55, metalness: 0.5 }),
    tablePts.length
  );
  const chairMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.42, 0.48, 0.42),
    new THREE.MeshStandardMaterial({ color: '#b85234', roughness: 0.75 }),
    tablePts.length * 2
  );
  tablePts.forEach(([u, v], idx) => {
    dummy.position.set(u, 0.78, v);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    tableTopMesh.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(u, 0.38, v);
    dummy.updateMatrix();
    tableLegMesh.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(u - 0.75, 0.24, v);
    dummy.updateMatrix();
    chairMesh.setMatrixAt(idx * 2, dummy.matrix);

    dummy.position.set(u + 0.75, 0.24, v);
    dummy.updateMatrix();
    chairMesh.setMatrixAt(idx * 2 + 1, dummy.matrix);
  });
  tableTopMesh.matrixAutoUpdate = false;
  tableTopMesh.updateMatrix();
  tableLegMesh.matrixAutoUpdate = false;
  tableLegMesh.updateMatrix();
  chairMesh.matrixAutoUpdate = false;
  chairMesh.updateMatrix();
  siteGroup.add(tableTopMesh, tableLegMesh, chairMesh);

  // =========================================================================
  // 6. ILLUMINATED NIGHT COMMERCE & CAI SIGNS
  // =========================================================================
  const nightSignMats = [];
  const neonDefs = [
    { u: -136.4, v: 39.5, y: 3.9, rot: Math.PI / 2, w: 5.4, h: 1.05, t1: 'PANADERÍA LA ESPIGUITA', t2: 'PANDEBONO Y TINTO', bg: '#7a2518', ac: '#ffd447' },
    { u: -35.0, v: 81.5, y: 3.95, rot: -Math.PI / 2, w: 5.6, h: 1.05, t1: 'TAQUERÍA JUÁREZ · BAR', t2: 'TACOS Y MICHELADAS', bg: '#8a1414', ac: '#ffcc33' },
    { u: 82.0, v: -64.6, y: 4.3, rot: 0, w: 7.4, h: 1.25, t1: 'CORATIENDAS MANDALAY', t2: 'MERCADO FRESCO', bg: '#134e4a', ac: '#5ce08d' },
    { u: -49.2, v: 66.8, y: 4.2, rot: Math.PI / 2, w: 4.6, h: 1.0, t1: 'CAI DE TECHO · 123', t2: 'POLICÍA NACIONAL', bg: '#163b28', ac: '#5ce08d' },
  ];
  neonDefs.forEach((s) => {
    const tex = createSignTexture(s.t1, s.t2, {
      width: 400,
      height: 84,
      bgColor: s.bg,
      fgColor: '#ffffff',
      accentColor: s.ac,
      subColor: '#e6edf5',
      maxAnisotropy,
    });
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.12,
      roughness: 0.35,
    });
    nightSignMats.push(mat);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), mat);
    m.position.set(s.u, s.y, s.v);
    m.rotation.y = s.rot;
    m.userData.isDynamic = true;
    m.matrixAutoUpdate = false;
    m.updateMatrix();
    siteGroup.add(m);
  });

  // =========================================================================
  // 7. SOFT INSTANCED CONTACT SHADOWS (Fake AO — grounds props even in Ahorro mode!)
  // =========================================================================
  const shadowPts = [
    ...benchPts.map(([u, v]) => [u, v, 2.2, 1.1]),
    ...planterPts.map(([u, v]) => [u, v, 1.8, 1.8]),
    ...tablePts.map(([u, v]) => [u, v, 2.2, 1.5]),
    [-34.2, 24.5, 1.3, 1.3], // Don Jairo
    [-135.2, 39.0, 1.3, 1.3], // Doña Marta
    [-47.2, 64.5, 1.3, 1.3], // Patrullero Gómez
    [80.5, -64.5, 1.3, 1.3], // Don Carlos
    [134.5, -32.0, 1.3, 1.3], // Profe Camilo
  ];
  const shadowTex = createSoftShadowTexture();
  const shadowMesh = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    }),
    shadowPts.length
  );
  shadowPts.forEach(([u, v, sx, sz], idx) => {
    dummy.position.set(u, 0.055, v);
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.scale.set(sx, sz, 1);
    dummy.updateMatrix();
    shadowMesh.setMatrixAt(idx, dummy.matrix);
  });
  shadowMesh.matrixAutoUpdate = false;
  shadowMesh.updateMatrix();
  siteGroup.add(shadowMesh);

  function updateNight(nightFactor) {
    const e = 0.14 + nightFactor * 1.15;
    for (const m of nightSignMats) m.emissiveIntensity = e;
  }

  return { updateNight };
}
