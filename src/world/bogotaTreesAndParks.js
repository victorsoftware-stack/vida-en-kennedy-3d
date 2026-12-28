import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import kennedyBarriosData from '../data/kennedyBarrios.json';

function createAlcorqueTexture(maxAnisotropy = 4) {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  // Concrete curb border (alcorque IDU)
  ctx.fillStyle = '#aba69c';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#6c6860';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, size - 4, size - 4);

  // Dark soil & grass pit interior
  ctx.fillStyle = '#3a2e22';
  ctx.fillRect(14, 14, size - 28, size - 28);
  for (let i = 0; i < 180; i++) {
    const x = 16 + ((i * 53) % 92);
    const y = 16 + ((i * 37) % 92);
    ctx.fillStyle = i % 3 === 0 ? '#4d6b38' : i % 2 === 0 ? '#2b2016' : '#52402e';
    ctx.fillRect(x, y, 4, 4);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = maxAnisotropy;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildPalmCrownGeometry() {
  const parts = [];
  const frondCount = 7;
  for (let i = 0; i < frondCount; i++) {
    const angle = (i / frondCount) * Math.PI * 2;
    const frond = new THREE.ConeGeometry(0.42, 2.75, 4);
    frond.scale(1.0, 1.0, 0.28);
    frond.rotateX(Math.PI / 2.65);
    frond.translate(0, 0.25, 1.25);
    frond.rotateY(angle);
    parts.push(frond.index ? frond.toNonIndexed() : frond);
  }
  const topCap = new THREE.DodecahedronGeometry(0.45, 0);
  topCap.translate(0, 0.25, 0);
  parts.push(topCap.index ? topCap.toNonIndexed() : topCap);

  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  merged.computeVertexNormals();
  return merged;
}

/**
 * Phase C — Authentic Bogotá SIGAU-Inspired Urban Forest (300+ trees in ~8 draw calls):
 * 1. Acacias & Urapanes bogotanos with concrete sidewalk alcorques (Techo & 94 urbanizaciones)
 * 2. Palmas de Cera / Palmas Bogotanas (Banderas, Castilla, Estadio, Timiza, Tintal, Parque Techo)
 * 3. Sauces Llorones / Falso Pimiento (Río Fucha, Río Tunjuelo, Río Bogotá, Parque Timiza)
 */
export function buildBogotaTreesAndParks(siteGroup, maxAnisotropy = 4) {
  const dummy = new THREE.Object3D();

  // =========================================================================
  // 1. ACACIAS & URAPANES WITH SIDEWALK ALCORQUES (Techo streets + 94 urbanizaciones)
  // =========================================================================
  const acaciaPts = [
    // Cra. 78B sidewalks (avoiding Unidad 6 gate v=24.5, crosswalks & SITP stops)
    [-34.6, -40], [-34.6, -22], [-34.6, -4], [-34.6, 12], [-34.6, 38], [-34.6, 56], [-34.6, 74], [-34.6, 92],
    [-50.2, -36], [-50.2, -16], [-50.2, 4], [-50.2, 44], [-50.2, 82],
    // Av. Calle 3 & Mandalay sidewalks
    [-26, -63.4], [-4, -63.4], [14, -63.4], [46, -63.4], [74, -63.4], [112, -63.4],
    // Cra. 78 sidewalks
    [36.8, -32], [36.8, -8], [36.8, 16], [36.8, 44], [36.8, 72],
    // Parque de Techo interior corners
    [-66, 14], [-86, 14], [-106, 14], [-66, 36], [-86, 36], [-106, 36],
  ];

  // Add 1–2 lush neighborhood trees with alcorques on every one of the 94 Kennedy urbanizaciones!
  kennedyBarriosData.forEach((urb, idx) => {
    // Central courtyard / corner sidewalk of each urbanización (clear of the 4 corner buildings)
    acaciaPts.push([urb.u, urb.v]);
    if (idx % 2 === 0) {
      acaciaPts.push([urb.u + (urb.w * 0.44), urb.v]);
    }
  });

  // Alcorques (concrete curb tree pits under every acacia/urapán)
  const alcorqueInst = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1.55, 1.55),
    new THREE.MeshStandardMaterial({
      map: createAlcorqueTexture(maxAnisotropy),
      roughness: 0.92,
    }),
    acaciaPts.length
  );
  alcorqueInst.receiveShadow = true;

  const acaciaTrunkInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.14, 0.24, 3.1, 7),
    new THREE.MeshStandardMaterial({ color: '#5c4734', roughness: 0.92 }),
    acaciaPts.length
  );
  const acaciaCrownInst = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1.72, 0),
    new THREE.MeshStandardMaterial({ roughness: 0.88 }),
    acaciaPts.length * 2
  );
  const acaciaGreens = [
    new THREE.Color('#2d6b38'),
    new THREE.Color('#3a7a42'),
    new THREE.Color('#47803d'),
    new THREE.Color('#265e32'),
    new THREE.Color('#538544'),
  ];

  acaciaPts.forEach(([u, v], idx) => {
    const sc = 0.84 + ((idx * 23) % 10) * 0.045;
    // Alcorque pit flush above loseta sidewalks/plazas
    dummy.position.set(u, 0.085, v);
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    alcorqueInst.setMatrixAt(idx, dummy.matrix);

    // Trunk
    dummy.position.set(u, 1.55 * sc, v);
    dummy.rotation.set(0, idx * 0.6, 0);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    acaciaTrunkInst.setMatrixAt(idx, dummy.matrix);

    // Layered 2-part natural Andean crown
    const colA = acaciaGreens[idx % acaciaGreens.length];
    const colB = acaciaGreens[(idx + 2) % acaciaGreens.length];
    dummy.position.set(u, 3.85 * sc, v);
    dummy.rotation.set(0.15, idx * 1.1, 0.1);
    dummy.scale.set(sc * 1.18, sc * 0.92, sc * 1.12);
    dummy.updateMatrix();
    acaciaCrownInst.setMatrixAt(idx * 2, dummy.matrix);
    acaciaCrownInst.setColorAt(idx * 2, colA);

    dummy.position.set(u + 0.55 * sc, 4.55 * sc, v - 0.35 * sc);
    dummy.rotation.set(-0.1, idx * 1.7, 0.18);
    dummy.scale.set(sc * 0.82, sc * 0.78, sc * 0.85);
    dummy.updateMatrix();
    acaciaCrownInst.setMatrixAt(idx * 2 + 1, dummy.matrix);
    acaciaCrownInst.setColorAt(idx * 2 + 1, colB);
  });

  if (acaciaCrownInst.instanceColor) acaciaCrownInst.instanceColor.needsUpdate = true;
  [alcorqueInst, acaciaTrunkInst, acaciaCrownInst].forEach((m) => {
    m.instanceMatrix.needsUpdate = true;
    m.matrixAutoUpdate = false;
    m.updateMatrix();
    siteGroup.add(m);
  });

  // =========================================================================
  // 2. PALMAS DE CERA / PALMAS BOGOTANAS (Civic Plazas & Parks)
  // =========================================================================
  const palmPts = [
    // Around Monumento a las Banderas & Estación Banderas
    [-64, -172], [-92, -172], [-64, -198], [-92, -198],
    [-112, -170], [-168, -170], [-112, -200], [-168, -200],
    // Parque de Techo centerpiece palms
    [-76, 25], [-96, 25], [-86, 20], [-86, 30],
    // Estadio de Techo plaza
    [98, -230], [98, -260], [182, -230], [182, -260],
    [122, -210], [158, -210],
    // Mundo Aventura / Plaza de las Américas
    [186, -72], [186, -108], [254, -72], [254, -108],
    // Hospital de Kennedy & Av. 1.º de Mayo
    [-42, 258], [12, 258], [-42, 290], [12, 290],
    // Biblioteca El Tintal plaza
    [-366, -20], [-366, -60], [-422, -20], [-422, -60],
    // Castilla & Timiza parks
    [-200, -256], [-250, -256], [-200, -304], [-250, -304],
    [92, 236], [140, 236], [92, 282], [140, 282],
    // Mandalay plaza
    [76, -86], [88, -86], [76, -110], [88, -110],
  ];

  const palmTrunkInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.11, 0.22, 7.2, 7),
    new THREE.MeshStandardMaterial({ color: '#9c968b', roughness: 0.88 }),
    palmPts.length
  );
  const palmCrownGeo = buildPalmCrownGeometry();
  const palmCrownInst = new THREE.InstancedMesh(
    palmCrownGeo,
    new THREE.MeshStandardMaterial({ color: '#397c40', roughness: 0.78 }),
    palmPts.length
  );

  palmPts.forEach(([u, v], idx) => {
    const hScale = 0.86 + ((idx * 19) % 8) * 0.06;
    dummy.position.set(u, 3.6 * hScale, v);
    dummy.rotation.set(0.03 * ((idx % 3) - 1), idx * 0.9, 0.03 * (((idx + 1) % 3) - 1));
    dummy.scale.set(1, hScale, 1);
    dummy.updateMatrix();
    palmTrunkInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(u, 7.1 * hScale, v);
    dummy.rotation.set(0, idx * 0.8, 0);
    dummy.scale.set(0.95, 0.95, 0.95);
    dummy.updateMatrix();
    palmCrownInst.setMatrixAt(idx, dummy.matrix);
  });

  [palmTrunkInst, palmCrownInst].forEach((m) => {
    m.instanceMatrix.needsUpdate = true;
    m.matrixAutoUpdate = false;
    m.updateMatrix();
    siteGroup.add(m);
  });

  // =========================================================================
  // 3. SAUCES LLORONES / FALSO PIMIENTO (River Corridors & Timiza Park)
  // =========================================================================
  const willowPts = [];
  // Along Río Fucha (North border v = -352)
  for (let u = -420; u <= 290; u += 42) {
    willowPts.push([u, -352]);
  }
  // Along Río Tunjuelo (South border v = 372)
  for (let u = -420; u <= 290; u += 42) {
    willowPts.push([u, 372]);
  }
  // Along Río Bogotá (West border u = -450)
  for (let v = -320; v <= 340; v += 44) {
    willowPts.push([-450, v]);
  }
  // Parque Timiza greenery cluster
  willowPts.push([84, 278], [102, 286], [132, 282], [148, 272], [126, 236], [96, 240]);

  const willowTrunkInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.18, 0.30, 3.4, 7),
    new THREE.MeshStandardMaterial({ color: '#4d3e2e', roughness: 0.94 }),
    willowPts.length
  );
  const willowCrownInst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(2.3, 8, 6),
    new THREE.MeshStandardMaterial({ color: '#588a50', roughness: 0.9 }),
    willowPts.length
  );

  willowPts.forEach(([u, v], idx) => {
    const sc = 0.9 + ((idx * 13) % 7) * 0.06;
    dummy.position.set(u, 1.7 * sc, v);
    dummy.rotation.set(0, idx * 0.5, 0);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    willowTrunkInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(u, 4.15 * sc, v);
    dummy.scale.set(sc * 1.25, sc * 0.95, sc * 1.25);
    dummy.updateMatrix();
    willowCrownInst.setMatrixAt(idx, dummy.matrix);
  });

  [willowTrunkInst, willowCrownInst].forEach((m) => {
    m.instanceMatrix.needsUpdate = true;
    m.matrixAutoUpdate = false;
    m.updateMatrix();
    siteGroup.add(m);
  });

  return {
    treeCount: acaciaPts.length + palmPts.length + willowPts.length,
  };
}
