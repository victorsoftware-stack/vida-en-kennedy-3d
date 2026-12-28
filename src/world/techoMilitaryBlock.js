import * as THREE from 'three';
import {
  createAsphaltPBR,
  createBrickTextures,
  createContactShadowTexture,
  createGrassTexture,
  createParkingMarkingTexture,
  createSidewalkLosetaPBR,
  createSignTexture,
  createStuccoTexture,
  createWindowMaterials,
} from './textures.js';

const FLOOR_H = 2.75;
const FLOORS = 4; // 4-5 story Techo I & II walk-ups
const EAVE_H = FLOOR_H * FLOORS; // 11.0 m
const RIDGE_H = 1.25;

function buildGableRoofGeometry(width, depth, ridgeH) {
  const hw = width / 2 + 0.14;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(0, ridgeH);
  shape.lineTo(hw, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: depth + 0.16, bevelEnabled: false });
  geo.translate(0, 0, -(depth + 0.16) / 2);
  geo.computeVertexNormals();
  return geo;
}

export function buildTechoMilitaryBlock(siteGroup, maxAnisotropy = 8) {
  const blocks = [];
  const moduleFootprints = [];
  const colliders = [];
  const windowEntries = [];
  const clickableMeshes = [];
  const lampGlobeMats = [];
  const lampPointLights = [];
  const vehicleHeadlights = [];

  const redBrick = createBrickTextures(maxAnisotropy);
  const creamStucco = createStuccoTexture('#dad3c2', 1201, maxAnisotropy);
  const darkRoofStucco = createStuccoTexture('#4a4946', 1202, maxAnisotropy);
  const losetaPbr = createSidewalkLosetaPBR(maxAnisotropy);
  const asphaltPbr = createAsphaltPBR(maxAnisotropy);
  const grassMap = createGrassTexture(maxAnisotropy);
  const contactShadowTex = createContactShadowTexture();
  const windowMats = createWindowMaterials(maxAnisotropy);

  const brickMat = new THREE.MeshStandardMaterial({
    map: redBrick.map.clone(),
    bumpMap: redBrick.bumpMap.clone(),
    bumpScale: 0.035,
    color: '#a86452',
    roughness: 0.88,
  });
  brickMat.map.repeat.set(2, 2);
  brickMat.bumpMap.repeat.set(2, 2);
  brickMat.map.needsUpdate = true;
  brickMat.bumpMap.needsUpdate = true;

  const creamMat = new THREE.MeshStandardMaterial({ map: creamStucco.map, bumpMap: creamStucco.bumpMap, bumpScale: 0.02, roughness: 0.84 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#e8e5dd', roughness: 0.78 });
  const darkRoofMat = new THREE.MeshStandardMaterial({ map: darkRoofStucco.map, roughness: 0.92 });
  const facBlueRoofMat = new THREE.MeshStandardMaterial({ color: '#1b4fb8', roughness: 0.56, metalness: 0.18 });
  const terraRoofMat = new THREE.MeshStandardMaterial({ color: '#a84733', roughness: 0.82 });
  const concreteMat = new THREE.MeshStandardMaterial({ map: losetaPbr.map, bumpMap: losetaPbr.bumpMap, bumpScale: 0.03, roughnessMap: losetaPbr.roughnessMap, roughness: 0.88 });
  const asphaltMat = new THREE.MeshStandardMaterial({ map: asphaltPbr.map, bumpMap: asphaltPbr.bumpMap, bumpScale: 0.035, roughnessMap: asphaltPbr.roughnessMap, roughness: 0.92, metalness: 0.04 });
  const grassMat = new THREE.MeshStandardMaterial({ map: grassMap, roughness: 0.96 });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#1b1e21', roughness: 0.45, metalness: 0.72 });
  const frameMat = new THREE.MeshStandardMaterial({ color: '#e0ddd6', roughness: 0.65 });
  const awningDarkMat = new THREE.MeshStandardMaterial({ color: '#202428', roughness: 0.72 });
  const wallMat = new THREE.MeshStandardMaterial({ color: '#d7d0c3', roughness: 0.86 });
  const lineMat = new THREE.MeshBasicMaterial({ color: '#f2ece1' });
  const shMat = new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, depthWrite: false });

  const addLocalCollider = (minU, maxU, minV, maxV, minY = 0, maxY = 14) => {
    colliders.push({ minX: minU, maxX: maxU, minZ: minV, maxZ: maxV, minY, maxY });
  };

  function applyWindowMaterial(entry) {
    if (entry.isLit) {
      entry.mesh.material = entry.isWarm ? windowMats.litWarmMat : windowMats.litCoolMat;
    } else {
      entry.mesh.material = entry.hasGrille ? windowMats.dayGrilleWindowMat : windowMats.dayWindowMat;
    }
  }

  function registerWindow({ mesh, block, floor, aptNumber, isWarm, hasGrille }) {
    const entry = {
      mesh,
      blockId: block.id,
      blockName: block.name,
      floor,
      aptNumber,
      isWarm,
      hasGrille,
      isLit: false,
    };
    mesh.userData = { type: 'window', windowEntry: entry };
    clickableMeshes.push(mesh);
    windowEntries.push(entry);
    block.windows.push(entry);
  }

  function buildWalkupRow({ id, unit, name, interiors, desc, modW, modD, modules, entranceU, entranceV }) {
    const rowGroup = new THREE.Group();
    const rowBlock = {
      id,
      unit,
      name,
      interiors,
      desc,
      floors: FLOORS,
      apartments: modules.length * FLOORS * 2,
      windows: [],
      entranceU,
      entranceV,
    };

    const bodyGeo = new THREE.BoxGeometry(modW, EAVE_H, modD);
    const gableGeo = buildGableRoofGeometry(modW, modD, RIDGE_H);
    const slopeLen = Math.hypot(modW / 2 + 0.14, RIDGE_H) + 0.12;
    const roofSlope = Math.atan2(RIDGE_H, modW / 2 + 0.14);
    const roofSlopeGeo = new THREE.BoxGeometry(slopeLen, 0.12, modD + 0.22);
    const winGeo = new THREE.PlaneGeometry(1.5, 1.1);
    const frameGeo = new THREE.BoxGeometry(0.14, 1.22, 1.64);
    const slabBandGeo = new THREE.BoxGeometry(modW + 0.12, 0.18, modD + 0.12);

    modules.forEach((mod, mIdx) => {
      const body = new THREE.Mesh(bodyGeo, mIdx % 3 === 1 ? creamMat : brickMat);
      body.position.set(mod.u, EAVE_H / 2, mod.v);
      body.castShadow = true;
      body.receiveShadow = true;
      body.userData = { type: 'block', block: rowBlock };
      clickableMeshes.push(body);
      rowGroup.add(body);

      addLocalCollider(mod.u - modW / 2, mod.u + modW / 2, mod.v - modD / 2, mod.v + modD / 2, 0, EAVE_H);
      moduleFootprints.push({
        rowId: id,
        unit,
        u: mod.u,
        v: mod.v,
        w: modW,
        d: modD,
      });

      for (let f = 1; f <= FLOORS; f++) {
        const band = new THREE.Mesh(slabBandGeo, whiteMat);
        band.position.set(mod.u, f * FLOOR_H, mod.v);
        rowGroup.add(band);
      }

      for (let f = 0; f < FLOORS; f++) {
        const wy = f * FLOOR_H + 1.48;
        const floorNum = f + 1;
        for (const uSign of [-1, 1]) {
          const wx = mod.u + uSign * (modW / 2 + 0.02);
          for (const vOff of [-modD * 0.27, modD * 0.27]) {
            const wz = mod.v + vOff;
            const frame = new THREE.Mesh(frameGeo, frameMat);
            frame.position.set(wx, wy, wz);
            rowGroup.add(frame);

            const hasGrille = f === 0;
            const winMesh = new THREE.Mesh(winGeo, hasGrille ? windowMats.dayGrilleWindowMat : windowMats.dayWindowMat);
            winMesh.position.set(wx + uSign * 0.08, wy, wz);
            winMesh.rotation.y = uSign === 1 ? Math.PI / 2 : -Math.PI / 2;
            rowGroup.add(winMesh);

            registerWindow({
              mesh: winMesh,
              block: rowBlock,
              floor: floorNum,
              aptNumber: `${floorNum}0${(mIdx % 4) + 1}`,
              isWarm: (mIdx + floorNum + id.length) % 3 !== 0,
              hasGrille,
            });
          }
        }
      }

      const gable = new THREE.Mesh(gableGeo, brickMat);
      gable.position.set(mod.u, EAVE_H, mod.v);
      rowGroup.add(gable);

      const slopeL = new THREE.Mesh(roofSlopeGeo, darkRoofMat);
      slopeL.position.set(mod.u - (modW / 4 + 0.04), EAVE_H + RIDGE_H / 2 + 0.03, mod.v);
      slopeL.rotation.z = roofSlope;
      rowGroup.add(slopeL);

      const slopeR = new THREE.Mesh(roofSlopeGeo, darkRoofMat);
      slopeR.position.set(mod.u + (modW / 4 + 0.04), EAVE_H + RIDGE_H / 2 + 0.03, mod.v);
      slopeR.rotation.z = -roofSlope;
      rowGroup.add(slopeR);

      const tank = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.45, 2.2), whiteMat);
      tank.position.set(mod.u + (mIdx % 2 === 0 ? 0.5 : -0.5), EAVE_H + RIDGE_H + 0.52, mod.v);
      tank.castShadow = true;
      rowGroup.add(tank);
    });

    siteGroup.add(rowGroup);
    blocks.push(rowBlock);
  }

  function addTree(u, v, scale = 1, seed = 0) {
    const g = new THREE.Group();
    g.position.set(u, 0, v);
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16 * scale, 0.24 * scale, 2.5 * scale, 6),
      new THREE.MeshStandardMaterial({ color: '#533b2c', roughness: 0.94 })
    );
    trunk.position.y = 1.25 * scale;
    trunk.castShadow = true;
    g.add(trunk);

    const greens = ['#23492b', '#2d5c35', '#376c3d', '#437c41'];
    const crownMat = new THREE.MeshStandardMaterial({ color: greens[seed % greens.length], roughness: 0.9 });
    const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.65 * scale, 1), crownMat);
    c1.position.y = 3.2 * scale;
    c1.scale.set(1.08, 0.84, 1.04);
    c1.castShadow = true;
    g.add(c1);
    siteGroup.add(g);
  }

  function makeCar(col) {
    const g = new THREE.Group();
    const bm = new THREE.MeshStandardMaterial({ color: col, roughness: 0.36, metalness: 0.42 });
    const gm = new THREE.MeshStandardMaterial({ color: '#1f2b36', roughness: 0.16, metalness: 0.68 });
    const wm = new THREE.MeshStandardMaterial({ color: '#181a1d', roughness: 0.85 });
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 4.6), shMat);
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.03;
    g.add(sh);
    const c = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.56, 3.8), bm);
    c.position.y = 0.55;
    c.castShadow = true;
    g.add(c);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.52, 1.94), bm);
    cab.position.set(0, 1.06, -0.15);
    g.add(cab);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.4, 1.6), gm);
    gl.position.set(0, 1.06, -0.15);
    g.add(gl);
    for (const wz of [-1.15, 1.15]) {
      for (const wx of [-0.84, 0.84]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 8), wm);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.28, wz);
        g.add(w);
      }
    }
    return g;
  }

  // =========================================================================
  // EXPANDED SURROUNDING ROADS: Av. Calle 3 ext., Calle 26 Sur ext., Cra. 78k
  // =========================================================================
  const avCalle3Ext = new THREE.Mesh(new THREE.PlaneGeometry(180, 14.0), asphaltMat);
  avCalle3Ext.rotation.x = -Math.PI / 2;
  avCalle3Ext.position.set(-205, 0.014, -55);
  avCalle3Ext.receiveShadow = true;
  siteGroup.add(avCalle3Ext);

  const calle26Ext = new THREE.Mesh(new THREE.PlaneGeometry(180, 12.5), asphaltMat);
  calle26Ext.rotation.x = -Math.PI / 2;
  calle26Ext.position.set(-210, 0.015, 128);
  calle26Ext.receiveShadow = true;
  siteGroup.add(calle26Ext);

  const cra78k = new THREE.Mesh(new THREE.PlaneGeometry(12.5, 290), asphaltMat);
  cra78k.rotation.x = -Math.PI / 2;
  cra78k.position.set(-268, 0.013, 34);
  cra78k.receiveShadow = true;
  siteGroup.add(cra78k);

  const dashMat = new THREE.MeshBasicMaterial({ color: '#e6dcc8', opacity: 0.8, transparent: true });
  for (let u = -290; u <= -100; u += 8) {
    const d1 = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.2), dashMat);
    d1.rotation.x = -Math.PI / 2;
    d1.position.set(u, 0.026, -55);
    siteGroup.add(d1);
    const d2 = d1.clone();
    d2.position.z = 128;
    siteGroup.add(d2);
  }
  for (let v = -100; v <= 165; v += 8) {
    const dk = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 3.6), dashMat);
    dk.rotation.x = -Math.PI / 2;
    dk.position.set(-268, 0.025, v);
    siteGroup.add(dk);
  }

  // Sidewalk pad enclosing the whole new manzana (`u = -261..-139, v = -47..+121`)
  const manzanaPad = new THREE.Mesh(new THREE.BoxGeometry(123, 0.07, 169), concreteMat);
  manzanaPad.position.set(-200, -0.005, 37);
  manzanaPad.receiveShadow = true;
  siteGroup.add(manzanaPad);

  // =========================================================================
  // TECHO UNIDAD 1 (`AGRUPACION URBANIZACION TECHO · Cra. 78f #1-22`)
  // NE residential sector (`u = -196..-142, v = -44..+12`)
  // =========================================================================
  const u1Rows = [
    { u: -148.5, id: 'u1-fila-1', name: 'Unidad 1 · Fila 1', interiors: 'Bloques 1–2 (Cra. 78f)' },
    { u: -162.5, id: 'u1-fila-2', name: 'Unidad 1 · Fila 2', interiors: 'Bloques 3–4 (Central)' },
    { u: -176.5, id: 'u1-fila-3', name: 'Unidad 1 · Fila 3', interiors: 'Bloques 5–6 (Central)' },
    { u: -190.5, id: 'u1-fila-4', name: 'Unidad 1 · Fila 4', interiors: 'Bloque 7 (Gimnasio FAC)' },
  ];
  u1Rows.forEach((r) => {
    buildWalkupRow({
      id: r.id,
      unit: 'unidad-1',
      name: r.name,
      interiors: r.interiors,
      desc: 'Bloques multifamiliares de 4 pisos en ladrillo rojizo con cubiertas gris oscuro de Techo Unidad 1, entre Av. Calle 3, Cra. 78f y la pista atlética del Gimnasio Militar FAC.',
      modW: 7.8,
      modD: 9.2,
      entranceU: r.u,
      entranceV: 12.0,
      modules: [
        { u: r.u, v: -36.5 },
        { u: r.u, v: -26.5 },
        { u: r.u, v: -16.5 },
        { u: r.u, v: -6.5 },
        { u: r.u, v: 3.5 },
      ],
    });
  });

  // Shared central NW-SE parking lot between Unidad 1 & Unidad 2
  const sharedLot = new THREE.Mesh(new THREE.PlaneGeometry(56, 14.5), asphaltMat);
  sharedLot.rotation.x = -Math.PI / 2;
  sharedLot.position.set(-169, 0.04, 21.0);
  siteGroup.add(sharedLot);

  const bayTex = createParkingMarkingTexture();
  const bayMat = new THREE.MeshBasicMaterial({ map: bayTex, transparent: true, opacity: 0.68 });
  for (let pu = -192; pu <= -146; pu += 4.6) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.4), bayMat);
    b.rotation.x = -Math.PI / 2;
    b.position.set(pu, 0.052, 16.4);
    siteGroup.add(b);
    const b2 = b.clone();
    b2.position.z = 25.6;
    siteGroup.add(b2);
  }
  const carColors = ['#b9b6ae', '#2e4e73', '#9c2c24', '#33383e', '#d6d2c9', '#5a6369', '#c49b34'];
  for (let i = 0; i < 8; i++) {
    const c = makeCar(carColors[i % carColors.length]);
    c.position.set(-191 + i * 6.4, 0.02, i % 2 === 0 ? 16.4 : 25.6);
    siteGroup.add(c);
  }

  // Gatehouse plaque facing Cra. 78f (`Techo Unidad 1-2 / CRA 78F Nº 0-33`)
  const p12 = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.9, 9.0), brickMat);
  p12.position.set(-140.5, 1.45, 21.0);
  p12.castShadow = true;
  siteGroup.add(p12);
  const p12SignTex = createSignTexture('TECHO UNIDAD 1 - 2', 'CRA. 78F Nº 0-33 · KENNEDY', {
    width: 420,
    height: 92,
    bgColor: '#25292d',
    fgColor: '#f2ece1',
    accentColor: '#b85234',
    subColor: '#d9c6b8',
    maxAnisotropy,
  });
  const p12Sign = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 1.1),
    new THREE.MeshStandardMaterial({ map: p12SignTex, roughness: 0.44 })
  );
  p12Sign.position.set(-138.62, 2.2, 21.0);
  p12Sign.rotation.y = Math.PI / 2;
  siteGroup.add(p12Sign);

  // =========================================================================
  // TECHO UNIDAD 2 (`AGRUPACION TECHO II BLOQUES 8-14`)
  // Central-SE residential sector (`u = -196..-142, v = +32..+100`)
  // =========================================================================
  const u2Rows = [
    { u: -148.5, id: 'u2-fila-1', name: 'Unidad 2 · Fila 1', interiors: 'Bloques 8–9 (Cra. 78f)' },
    { u: -162.5, id: 'u2-fila-2', name: 'Unidad 2 · Fila 2', interiors: 'Bloques 10–11 (Central)' },
    { u: -176.5, id: 'u2-fila-3', name: 'Unidad 2 · Fila 3', interiors: 'Bloques 12–13 (Central)' },
    { u: -190.5, id: 'u2-fila-4', name: 'Unidad 2 · Fila 4', interiors: 'Bloque 14 (Gimnasio FAC)' },
  ];
  u2Rows.forEach((r) => {
    buildWalkupRow({
      id: r.id,
      unit: 'unidad-2',
      name: r.name,
      interiors: r.interiors,
      desc: 'Bloques residenciales de 4 pisos en ladrillo rojizo con cubiertas gris oscuro de Techo Unidad 2 (Bloques 8–14), frente a la Carrera 78f y el Parque de Techo.',
      modW: 7.8,
      modD: 9.2,
      entranceU: r.u,
      entranceV: 30.0,
      modules: [
        { u: r.u, v: 36.0 },
        { u: r.u, v: 46.0 },
        { u: r.u, v: 56.0 },
        { u: r.u, v: 66.0 },
        { u: r.u, v: 76.0 },
        { u: r.u, v: 86.0 },
      ],
    });
  });

  // Ground-floor Cra. 78f shops along Unidad 2
  const u2Shops = [
    { v: 40, title: 'PANADERÍA LA ESPIGUITA', sub: 'TECHO II · CRA. 78F', bg: '#6b3e26' },
    { v: 56, title: 'DROGUERÍA SUPERNOBEL', sub: '24 HORAS', bg: '#8a231e' },
    { v: 72, title: 'SUPERMERCADO BOYACOMAN', sub: 'CRA. 78F', bg: '#1e4e7a' },
  ];
  u2Shops.forEach((s) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.9, 10.6), awningDarkMat);
    base.position.set(-141.6, 1.45, s.v);
    base.castShadow = true;
    siteGroup.add(base);
    const sTex = createSignTexture(s.title, s.sub, {
      width: 360,
      height: 82,
      bgColor: s.bg,
      fgColor: '#f2ece1',
      accentColor: null,
      subColor: '#d9d4cb',
      maxAnisotropy,
    });
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 1.12),
      new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.45 })
    );
    sign.position.set(-139.72, 2.45, s.v);
    sign.rotation.y = Math.PI / 2;
    siteGroup.add(sign);
  });

  // South-west residential apron / parking beside Unidad 2 towards Calle 26 Sur
  const u2SouthLot = new THREE.Mesh(new THREE.PlaneGeometry(56, 22), asphaltMat);
  u2SouthLot.rotation.x = -Math.PI / 2;
  u2SouthLot.position.set(-169, 0.04, 107);
  siteGroup.add(u2SouthLot);
  for (let i = 0; i < 6; i++) {
    const c = makeCar(carColors[(i + 3) % carColors.length]);
    c.position.set(-190 + i * 7.8, 0.02, 107);
    siteGroup.add(c);
  }

  // =========================================================================
  // GIMNASIO MILITAR FAC (`u = -258..-199, v = -45..+78`)
  // Iconic royal-blue pitched roofs, oval running track, central concrete
  // courtyard, terracotta wing & 3 outdoor sports courts
  // =========================================================================
  const facGroup = new THREE.Group();
  const facLawn = new THREE.Mesh(new THREE.PlaneGeometry(59, 122), grassMat);
  facLawn.rotation.x = -Math.PI / 2;
  facLawn.position.set(-228.5, 0.042, 16);
  facLawn.receiveShadow = true;
  facGroup.add(facLawn);

  // North corner green athletic field encircled by dark gray oval running track
  const trackOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(16.5, 16.5, 0.08, 32),
    new THREE.MeshStandardMaterial({ color: '#45484c', roughness: 0.92 })
  );
  trackOuter.scale.set(1.3, 1, 0.95);
  trackOuter.position.set(-228.5, 0.06, -24.0);
  facGroup.add(trackOuter);

  const trackInner = new THREE.Mesh(new THREE.CylinderGeometry(12.8, 12.8, 0.1, 32), grassMat);
  trackInner.scale.set(1.3, 1, 0.95);
  trackInner.position.set(-228.5, 0.07, -24.0);
  facGroup.add(trackInner);

  // Gridded light-gray concrete central courtyard / patio
  const facPatio = new THREE.Mesh(new THREE.PlaneGeometry(24, 34), concreteMat);
  facPatio.rotation.x = -Math.PI / 2;
  facPatio.position.set(-234, 0.06, 20.0);
  facGroup.add(facPatio);

  // Iconic bright royal-blue pitched-roof classroom & gymnasium wings
  function addFacWing(u, v, w, d, h, roofMat) {
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), creamMat);
    body.position.set(u, h / 2, v);
    body.castShadow = true;
    body.receiveShadow = true;
    facGroup.add(body);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.55, d + 0.8), roofMat);
    roof.position.set(u, h + 0.28, v);
    roof.castShadow = true;
    facGroup.add(roof);
    addLocalCollider(u - w / 2, u + w / 2, v - d / 2, v + d / 2, 0, h + 1);
  }

  addFacWing(-218, 4.0, 29, 11.5, 7.6, facBlueRoofMat);
  addFacWing(-242, 4.0, 18, 10.5, 6.8, facBlueRoofMat);
  addFacWing(-214, 24.5, 23, 12.0, 8.2, facBlueRoofMat);
  addFacWing(-230, 18.0, 8.5, 8.0, 5.2, terraRoofMat);
  addFacWing(-212, 46.0, 16, 11.0, 6.0, terraRoofMat);

  // 3 Outdoor Multi-Sport Courts (Tennis, Basketball, Futsal)
  const addCourt = (u, v, w, d, color) => {
    const pad = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshStandardMaterial({ color, roughness: 0.9 })
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(u, 0.068, v);
    facGroup.add(pad);
    const border = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.2, 4), lineMat);
    border.visible = false;
    const mid = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.8, 0.14), lineMat);
    mid.rotation.x = -Math.PI / 2;
    mid.position.set(u, 0.075, v);
    facGroup.add(mid);
    const c = new THREE.Mesh(new THREE.RingGeometry(1.4, 1.56, 20), lineMat);
    c.rotation.x = -Math.PI / 2;
    c.position.set(u, 0.076, v);
    facGroup.add(c);
  };
  addCourt(-247, 46.0, 11.0, 17.0, '#3e5466'); // Tennis court
  addCourt(-242, 66.0, 12.5, 16.0, '#44494e'); // Basketball court
  addCourt(-214, 66.0, 13.5, 17.0, '#2f5f4e'); // Futsal / multi-sport court

  // Perimeter sign facing Cra. 78k
  const facSignTex = createSignTexture('GIMNASIO MILITAR FAC', 'FUERZA AEROESPACIAL · KENNEDY', {
    width: 480,
    height: 98,
    bgColor: '#163c8a',
    fgColor: '#ffffff',
    accentColor: '#e5be3b',
    subColor: '#d9e6ff',
    maxAnisotropy,
  });
  const facSign = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 1.45),
    new THREE.MeshStandardMaterial({ map: facSignTex, roughness: 0.42 })
  );
  facSign.position.set(-259.6, 2.3, 18.0);
  facSign.rotation.y = -Math.PI / 2;
  facGroup.add(facSign);

  siteGroup.add(facGroup);

  // =========================================================================
  // DISTRITO MILITAR No. 3 (`Ejército Nacional · Calle 26 Sur #78K`)
  // SW corner (`u = -258..-202, v = +82..+119`)
  // =========================================================================
  const dmGroup = new THREE.Group();
  const dmLawn = new THREE.Mesh(new THREE.PlaneGeometry(56, 37), grassMat);
  dmLawn.rotation.x = -Math.PI / 2;
  dmLawn.position.set(-230, 0.044, 100.5);
  dmGroup.add(dmLawn);

  // Open paved military courtyard / plaza
  const dmPlaza = new THREE.Mesh(new THREE.PlaneGeometry(28, 22), concreteMat);
  dmPlaza.rotation.x = -Math.PI / 2;
  dmPlaza.position.set(-218, 0.06, 102);
  dmGroup.add(dmPlaza);

  // Main flat light-gray concrete hall + terracotta pitched-roof wings
  const dmMain = new THREE.Mesh(new THREE.BoxGeometry(20, 6.2, 13), creamMat);
  dmMain.position.set(-238, 3.1, 102);
  dmMain.castShadow = true;
  dmGroup.add(dmMain);
  const dmMainRoof = new THREE.Mesh(new THREE.BoxGeometry(20.6, 0.35, 13.6), concreteMat);
  dmMainRoof.position.set(-238, 6.35, 102);
  dmGroup.add(dmMainRoof);
  addLocalCollider(-248, -228, 95.5, 108.5, 0, 7);

  const dmWingNW = new THREE.Mesh(new THREE.BoxGeometry(9.0, 4.6, 26), creamMat);
  dmWingNW.position.set(-251.5, 2.3, 101);
  dmWingNW.castShadow = true;
  dmGroup.add(dmWingNW);
  const dmRoofNW = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.45, 26.8), terraRoofMat);
  dmRoofNW.position.set(-251.5, 4.82, 101);
  dmGroup.add(dmRoofNW);
  addLocalCollider(-256, -247, 88, 114, 0, 5.5);

  const dmWingSW = new THREE.Mesh(new THREE.BoxGeometry(24, 4.2, 8.2), creamMat);
  dmWingSW.position.set(-228, 2.1, 113.5);
  dmWingSW.castShadow = true;
  dmGroup.add(dmWingSW);
  const dmRoofSW = new THREE.Mesh(new THREE.BoxGeometry(24.8, 0.45, 9.0), terraRoofMat);
  dmRoofSW.position.set(-228, 4.42, 113.5);
  dmGroup.add(dmRoofSW);
  addLocalCollider(-240, -216, 109.4, 117.6, 0, 5);

  // Low perimeter wall along Cra. 78k & Calle 26 Sur
  const wWest = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.1, 36), wallMat);
  wWest.position.set(-258.5, 1.05, 100.5);
  dmGroup.add(wWest);
  const wSouth = new THREE.Mesh(new THREE.BoxGeometry(55, 2.1, 0.45), wallMat);
  wSouth.position.set(-231, 1.05, 118.5);
  dmGroup.add(wSouth);

  const dmSignTex = createSignTexture('DISTRITO MILITAR No. 3', 'EJÉRCITO NACIONAL · CALLE 26 SUR', {
    width: 480,
    height: 98,
    bgColor: '#254328',
    fgColor: '#f2ece1',
    accentColor: '#e5be3b',
    subColor: '#d9e3d8',
    maxAnisotropy,
  });
  const dmSign = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 1.38),
    new THREE.MeshStandardMaterial({ map: dmSignTex, roughness: 0.44 })
  );
  dmSign.position.set(-228, 2.4, 118.88);
  dmGroup.add(dmSign);

  siteGroup.add(dmGroup);

  // Perimeter trees along Cra. 78k, Av. Calle 3 & Distrito Militar
  [
    [-254, -40, 1.15], [-255, -14, 1.2], [-254, 86, 1.1], [-248, 115, 1.05],
    [-204, -36, 1.1], [-202, 74, 1.05], [-210, 88, 1.1], [-226, 86, 1.0],
  ].forEach(([u, v, s], idx) => addTree(u, v, s, idx));

  // =========================================================================
  // NEW PARADEROS DEL SITP (Verified Google Maps positions)
  // =========================================================================
  const sitpBlueMat = new THREE.MeshStandardMaterial({ color: '#0d4a96', roughness: 0.38, metalness: 0.35 });
  const sitpYellowMat = new THREE.MeshStandardMaterial({ color: '#f2c12e', roughness: 0.42 });
  const shelterGlassMat = new THREE.MeshStandardMaterial({
    color: '#c9dfef',
    transparent: true,
    opacity: 0.45,
    roughness: 0.14,
    metalness: 0.25,
    side: THREE.DoubleSide,
  });

  function buildSitpStop(u, v, rotY, labelText, subText) {
    const g = new THREE.Group();
    g.position.set(u, 0, v);
    g.rotation.y = rotY;

    const pad = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 5.2), concreteMat);
    pad.position.y = 0.06;
    g.add(pad);

    for (const pz of [-2.1, 2.1]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.55, 8), sitpBlueMat);
      post.position.set(-0.78, 1.32, pz);
      g.add(post);
    }

    const glass = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 1.9), shelterGlassMat);
    glass.position.set(-0.78, 1.32, 0);
    glass.rotation.y = Math.PI / 2;
    g.add(glass);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 4.9), sitpBlueMat);
    roof.position.set(-0.08, 2.58, 0);
    g.add(roof);

    const yellowBand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 4.9), sitpYellowMat);
    yellowBand.position.set(0.92, 2.58, 0);
    g.add(yellowBand);

    const ledMat = new THREE.MeshStandardMaterial({
      color: '#fff6de',
      emissive: new THREE.Color('#ffd07f'),
      emissiveIntensity: 0.18,
    });
    lampGlobeMats.push(ledMat);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 3.0), ledMat);
    led.position.set(-0.1, 2.5, 0);
    g.add(led);

    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 2.4), ironMat);
    bench.position.set(-0.35, 0.5, 0);
    g.add(bench);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.1, 8), sitpBlueMat);
    pole.position.set(0.75, 1.55, 2.55);
    g.add(pole);

    const signTex = createSignTexture(labelText, subText, {
      width: 240,
      height: 112,
      bgColor: '#0d4a96',
      fgColor: '#f2c12e',
      accentColor: '#f2c12e',
      subColor: '#ffffff',
      maxAnisotropy,
    });
    const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.36 });
    const signFront = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.48), signMat);
    signFront.position.set(0.75, 2.82, 2.61);
    g.add(signFront);
    const signBack = signFront.clone();
    signBack.position.z = 2.49;
    signBack.rotation.y = Math.PI;
    g.add(signBack);

    siteGroup.add(g);
  }

  buildSitpStop(-261.2, 18.0, 0, 'SITP', 'Gim. Militar FAC');
  buildSitpStop(-274.8, 4.0, Math.PI, 'SITP', 'Kennedy Norte');
  buildSitpStop(-274.8, 98.0, Math.PI, 'SITP', 'Distrito Militar');
  buildSitpStop(-210.0, 121.0, -Math.PI / 2, 'SITP', 'Distrito · Cll 26S');
  buildSitpStop(-205.0, -62.5, Math.PI / 2, 'SITP', 'Kr 78H · Cll 3');
  buildSitpStop(-139.0, 18.0, Math.PI, 'SITP', 'Cra. 78f · U1/U2');

  // Animated blue SITP urban bus cruising along Carrera 78k
  const sitpBus78k = new THREE.Group();
  sitpBus78k.userData.isDynamic = true;
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.45, 9.2), sitpBlueMat);
  hull.position.y = 1.62;
  hull.castShadow = true;
  sitpBus78k.add(hull);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.28, 9.22), sitpYellowMat);
  stripe.position.y = 0.85;
  sitpBus78k.add(stripe);
  const winBand = new THREE.Mesh(
    new THREE.BoxGeometry(2.46, 0.96, 8.4),
    new THREE.MeshStandardMaterial({ color: '#1b2833', roughness: 0.16, metalness: 0.65 })
  );
  winBand.position.y = 1.98;
  sitpBus78k.add(winBand);
  const hm = new THREE.MeshStandardMaterial({
    color: '#fff4d4',
    emissive: new THREE.Color('#ffda8e'),
    emissiveIntensity: 0.2,
  });
  vehicleHeadlights.push(hm);
  for (const hx of [-0.82, 0.82]) {
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.08), hm);
    head.position.set(hx, 0.82, 4.61);
    sitpBus78k.add(head);
  }
  const wm = new THREE.MeshStandardMaterial({ color: '#181a1d', roughness: 0.86 });
  for (const wz of [-3.0, 3.0]) {
    for (const wx of [-1.18, 1.18]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.26, 12), wm);
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, 0.45, wz);
      sitpBus78k.add(w);
    }
  }
  sitpBus78k.position.set(-265.2, 0.02, 20);
  siteGroup.add(sitpBus78k);

  function setNightWindowsPattern(nightFactor, forceRatio = null) {
    const activeRatio = forceRatio !== null ? forceRatio : nightFactor > 0.45 ? 0.44 : nightFactor > 0.15 ? 0.16 : 0.0;
    windowEntries.forEach((entry, idx) => {
      const hash = ((idx * 31 + entry.floor * 17 + entry.blockId.charCodeAt(1) * 11) % 100) / 100;
      entry.isLit = hash < activeRatio;
      applyWindowMaterial(entry);
    });
  }

  function toggleWindow(entry) {
    entry.isLit = !entry.isLit;
    applyWindowMaterial(entry);
    return entry.isLit;
  }

  function toggleBlockLights(blockId) {
    const blk = blocks.find((b) => b.id === blockId);
    if (!blk) return false;
    const litCount = blk.windows.filter((w) => w.isLit).length;
    const turnOn = litCount < blk.windows.length * 0.5;
    blk.windows.forEach((entry) => {
      entry.isLit = turnOn;
      applyWindowMaterial(entry);
    });
    return turnOn;
  }

  function update(dt, elapsed, nightFactor) {
    sitpBus78k.position.z += dt * 7.0;
    if (sitpBus78k.position.z > 135) sitpBus78k.position.z = -95;

    for (const mat of lampGlobeMats) mat.emissiveIntensity = 0.18 + nightFactor * 1.45;
    for (const pt of lampPointLights) pt.intensity = nightFactor * 3.8;
    for (const hm of vehicleHeadlights) hm.emissiveIntensity = 0.2 + nightFactor * 2.2;
  }

  return {
    blocks,
    moduleFootprints,
    colliders,
    windowEntries,
    clickableMeshes,
    toggleWindow,
    toggleBlockLights,
    setNightWindowsPattern,
    update,
  };
}
