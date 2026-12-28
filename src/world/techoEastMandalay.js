import * as THREE from 'three';
import {
  createAsphaltPBR,
  createBogotaRoofPBR,
  createGrassTexture,
  createKennedyFacadePBR,
  createSidewalkLosetaPBR,
  createSignTexture,
  createStuccoTexture,
  createWindowMaterials,
} from './textures.js';

const FLOOR_H = 2.75;
const FLOORS = 4;
const EAVE_H = FLOOR_H * FLOORS;

export function buildTechoEastMandalay(siteGroup, maxAnisotropy = 8) {
  const blocks = [];
  const moduleFootprints = [];
  const colliders = [];
  const windowEntries = [];
  const clickableMeshes = [];
  const lampGlobeMats = [];
  const lampPointLights = [];

  const creamStucco = createStuccoTexture('#dad2c0', 8101, maxAnisotropy);
  const brickStucco = createStuccoTexture('#a85b46', 8102, maxAnisotropy);
  const greenStucco = createStuccoTexture('#33734a', 8103, maxAnisotropy);
  const yellowStucco = createStuccoTexture('#e2cf72', 8104, maxAnisotropy);
  const losetaPbr = createSidewalkLosetaPBR(maxAnisotropy);
  const asphaltPbr = createAsphaltPBR(maxAnisotropy);
  const roofPbr = createBogotaRoofPBR('concrete', maxAnisotropy);
  const comercioPbr = createKennedyFacadePBR('comercio', maxAnisotropy);
  const arenaPbr = createKennedyFacadePBR('arena', maxAnisotropy);
  const grassMap = createGrassTexture(maxAnisotropy);
  const windowMats = createWindowMaterials(maxAnisotropy);

  const creamMat = new THREE.MeshStandardMaterial({ map: creamStucco.map, bumpMap: creamStucco.bumpMap, bumpScale: 0.02, roughness: 0.85 });
  const brickMat = new THREE.MeshStandardMaterial({ map: brickStucco.map, bumpMap: brickStucco.bumpMap, bumpScale: 0.025, roughness: 0.86 });
  const greenMat = new THREE.MeshStandardMaterial({ map: greenStucco.map, bumpMap: greenStucco.bumpMap, bumpScale: 0.02, roughness: 0.85 });
  const yellowMat = new THREE.MeshStandardMaterial({ map: yellowStucco.map, bumpMap: yellowStucco.bumpMap, bumpScale: 0.02, roughness: 0.85 });
  const roofMat = new THREE.MeshStandardMaterial({ map: roofPbr.map, bumpMap: roofPbr.bumpMap, bumpScale: 0.035, roughnessMap: roofPbr.roughnessMap, roughness: 0.92 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#eae6de', roughness: 0.78 });
  const concreteMat = new THREE.MeshStandardMaterial({ map: losetaPbr.map, bumpMap: losetaPbr.bumpMap, bumpScale: 0.03, roughnessMap: losetaPbr.roughnessMap, roughness: 0.88 });
  const asphaltMat = new THREE.MeshStandardMaterial({ map: asphaltPbr.map, bumpMap: asphaltPbr.bumpMap, bumpScale: 0.035, roughnessMap: asphaltPbr.roughnessMap, roughness: 0.92, metalness: 0.04 });
  const grassMat = new THREE.MeshStandardMaterial({ map: grassMap, roughness: 0.96 });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    map: arenaPbr.map,
    bumpMap: arenaPbr.bumpMap,
    bumpScale: 0.04,
    roughnessMap: arenaPbr.roughnessMap,
    color: '#8899ab',
    roughness: 0.72,
    metalness: 0.28,
    emissive: new THREE.Color('#7cc8ff'),
    emissiveMap: arenaPbr.emissiveMap,
    emissiveIntensity: 0.14,
  });
  const coraFacadeMat = new THREE.MeshStandardMaterial({
    map: comercioPbr.map,
    bumpMap: comercioPbr.bumpMap,
    bumpScale: 0.04,
    roughnessMap: comercioPbr.roughnessMap,
    roughness: 0.82,
    emissive: new THREE.Color('#ffd082'),
    emissiveMap: comercioPbr.emissiveMap,
    emissiveIntensity: 0.15,
  });
  lampGlobeMats.push(darkSteelMat, coraFacadeMat);
  const glassBlueMat = new THREE.MeshStandardMaterial({
    color: '#2d6396',
    roughness: 0.14,
    metalness: 0.76,
    emissive: new THREE.Color('#2a5c8a'),
    emissiveIntensity: 0.18,
  });

  const addLocalCollider = (minU, maxU, minV, maxV, minY = 0, maxY = 14) => {
    colliders.push({ minX: minU, maxX: maxU, minZ: minV, maxZ: maxV, minY, maxY });
  };

  function applyWindowMaterial(entry) {
    if (entry.isLit) {
      entry.mesh.material = entry.isWarm ? windowMats.litWarmMat : windowMats.litCoolMat;
    } else {
      entry.mesh.material = windowMats.dayWindowMat;
    }
  }

  function registerWindow({ mesh, block, floor, aptNumber, isWarm }) {
    const entry = {
      mesh,
      blockId: block.id,
      blockName: block.name,
      floor,
      aptNumber,
      isWarm,
      hasGrille: false,
      isLit: false,
    };
    mesh.userData = { type: 'window', windowEntry: entry };
    clickableMeshes.push(mesh);
    windowEntries.push(entry);
    block.windows.push(entry);
  }

  function buildRow({ id, unit, name, interiors, desc, matA, matB, modW, modD, modules, entranceU, entranceV }) {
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
    const roofGeo = new THREE.BoxGeometry(modW + 0.4, 0.55, modD + 0.4);
    const winGeo = new THREE.PlaneGeometry(1.5, 1.05);

    modules.forEach((m, idx) => {
      const body = new THREE.Mesh(bodyGeo, idx % 2 === 0 ? matA : matB);
      body.position.set(m.u, EAVE_H / 2, m.v);
      body.castShadow = true;
      body.receiveShadow = true;
      body.userData = { type: 'block', block: rowBlock };
      clickableMeshes.push(body);
      rowGroup.add(body);

      const roof = new THREE.Mesh(roofGeo, roofMat);
      roof.position.set(m.u, EAVE_H + 0.27, m.v);
      rowGroup.add(roof);

      const tank = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.35, 2.0), whiteMat);
      tank.position.set(m.u, EAVE_H + 1.15, m.v);
      rowGroup.add(tank);

      addLocalCollider(m.u - modW / 2, m.u + modW / 2, m.v - modD / 2, m.v + modD / 2, 0, EAVE_H);
      moduleFootprints.push({ rowId: id, unit, u: m.u, v: m.v, w: modW, d: modD });

      // Two clickable windows per floor on NW & SE faces
      for (let f = 0; f < FLOORS; f++) {
        const wy = f * FLOOR_H + 1.5;
        for (const uSign of [-1, 1]) {
          const wx = m.u + uSign * (modW / 2 + 0.04);
          const win = new THREE.Mesh(winGeo, windowMats.dayWindowMat);
          win.position.set(wx, wy, m.v);
          win.rotation.y = uSign === 1 ? Math.PI / 2 : -Math.PI / 2;
          rowGroup.add(win);
          registerWindow({
            mesh: win,
            block: rowBlock,
            floor: f + 1,
            aptNumber: `${f + 1}0${(idx % 4) + 1}`,
            isWarm: (idx + f) % 3 !== 0,
          });
        }
      }
    });

    siteGroup.add(rowGroup);
    blocks.push(rowBlock);
  }

  // =========================================================================
  // TECHO UNIDAD 3 (Between Unidad 2, Distrito Militar No. 3 & Calle 26 Sur)
  // =========================================================================
  const u3Pad = new THREE.Mesh(new THREE.BoxGeometry(58, 0.08, 22), concreteMat);
  u3Pad.position.set(-170, 0.0, 108);
  u3Pad.receiveShadow = true;
  siteGroup.add(u3Pad);

  buildRow({
    id: 'u3-fila-1',
    unit: 'unidad-3',
    name: 'Unidad 3 · Calle 26 Sur',
    interiors: 'Bloques 15–18 (Calle 26 Sur)',
    desc: 'Agrupación Techo Unidad 3 junto a la Calle 26 Sur y el Distrito Militar No. 3, con bloques de 4 pisos en ladrillo y crema.',
    matA: brickMat,
    matB: creamMat,
    modW: 8.2,
    modD: 9.2,
    entranceU: -170,
    entranceV: 118,
    modules: [
      { u: -190, v: 108 },
      { u: -178, v: 108 },
      { u: -166, v: 108 },
      { u: -154, v: 108 },
    ],
  });

  // =========================================================================
  // EAST SECTOR PAD ACROSS CRA. 78 (Techo 8, Techo 9 & Mandalay)
  // =========================================================================
  const eastPad = new THREE.Mesh(new THREE.BoxGeometry(72, 0.08, 220), concreteMat);
  eastPad.position.set(88, 0.0, -8);
  eastPad.receiveShadow = true;
  siteGroup.add(eastPad);

  // Secondary parallel road (Cra. 75) on the east edge of Mandalay / U8 / U9
  const cra75 = new THREE.Mesh(new THREE.PlaneGeometry(11.0, 250), asphaltMat);
  cra75.rotation.x = -Math.PI / 2;
  cra75.position.set(129, 0.015, -8);
  cra75.receiveShadow = true;
  siteGroup.add(cra75);

  // =========================================================================
  // TECHO UNIDAD 8 (SE across Cra. 78, facing Unidad 6)
  // =========================================================================
  const u8Rows = [
    { u: 66, id: 'u8-fila-1', name: 'Unidad 8 · Fila 1', interiors: 'Bloques 50–52 (Cra. 78)' },
    { u: 84, id: 'u8-fila-2', name: 'Unidad 8 · Fila 2', interiors: 'Bloques 53–55 (Central)' },
    { u: 102, id: 'u8-fila-3', name: 'Unidad 8 · Fila 3', interiors: 'Bloque 56 (Cra. 75)' },
  ];
  u8Rows.forEach((r) => {
    buildRow({
      id: r.id,
      unit: 'unidad-8',
      name: r.name,
      interiors: r.interiors,
      desc: 'Conjunto Residencial Techo Unidad 8 al oriente de la Carrera 78, con bloques de 4 pisos en ladrillo prensado y estuco crema.',
      matA: brickMat,
      matB: creamMat,
      modW: 8.2,
      modD: 9.6,
      entranceU: 58,
      entranceV: -8,
      modules: [
        { u: r.u, v: -32 },
        { u: r.u, v: -16 },
        { u: r.u, v: 0 },
        { u: r.u, v: 16 },
      ],
    });
  });

  // =========================================================================
  // TECHO UNIDAD 9 (SE across Cra. 78, facing Unidad 7)
  // =========================================================================
  const u9Rows = [
    { u: 66, id: 'u9-fila-1', name: 'Unidad 9 · Fila 1', interiors: 'Bloques 57–59 (Cra. 78)' },
    { u: 84, id: 'u9-fila-2', name: 'Unidad 9 · Fila 2', interiors: 'Bloques 60–62 (Central)' },
    { u: 102, id: 'u9-fila-3', name: 'Unidad 9 · Fila 3', interiors: 'Bloque 63 (Cra. 75)' },
  ];
  u9Rows.forEach((r) => {
    buildRow({
      id: r.id,
      unit: 'unidad-9',
      name: r.name,
      interiors: r.interiors,
      desc: 'Conjunto Residencial Techo Unidad 9 al suroriente de la Carrera 78 frente a Unidad 7, con tonos verdes y amarillos característicos.',
      matA: greenMat,
      matB: yellowMat,
      modW: 8.2,
      modD: 9.6,
      entranceU: 58,
      entranceV: 60,
      modules: [
        { u: r.u, v: 36 },
        { u: r.u, v: 52 },
        { u: r.u, v: 68 },
        { u: r.u, v: 84 },
      ],
    });
  });

  // =========================================================================
  // MANDALAY: FX GYM, CORATIENDAS, COLEGIO MANDALAY & PARQUE EL TRIÁNGULO
  // =========================================================================
  // FX Gym (Modern dark-steel & blue glass commercial gym near Av. Calle 3 / Cra. 78)
  const fxGroup = new THREE.Group();
  fxGroup.position.set(66, 0, -68);
  const fxBody = new THREE.Mesh(new THREE.BoxGeometry(16, 8.6, 20), darkSteelMat);
  fxBody.position.y = 4.3;
  fxBody.castShadow = true;
  fxGroup.add(fxBody);
  const fxGlass = new THREE.Mesh(new THREE.PlaneGeometry(17.5, 5.2), glassBlueMat);
  fxGlass.position.set(-8.08, 4.6, 0);
  fxGlass.rotation.y = -Math.PI / 2;
  fxGroup.add(fxGlass);
  lampGlobeMats.push(glassBlueMat);

  const fxSignTex = createSignTexture('FX GYM', 'MANDALAY · ENTRENAMIENTO 24H', {
    width: 420,
    height: 98,
    bgColor: '#121820',
    fgColor: '#00d2ff',
    accentColor: '#e5be3b',
    subColor: '#f2ece1',
    maxAnisotropy,
  });
  const fxSign = new THREE.Mesh(
    new THREE.PlaneGeometry(9.2, 1.9),
    new THREE.MeshStandardMaterial({ map: fxSignTex, emissive: new THREE.Color('#004c66'), emissiveIntensity: 0.4 })
  );
  fxSign.position.set(-8.15, 7.6, 0);
  fxSign.rotation.y = -Math.PI / 2;
  fxGroup.add(fxSign);
  siteGroup.add(fxGroup);
  addLocalCollider(58, 74, -78, -58, 0, 9);

  // Coratiendas Supermarket & Plaza (near FX Gym & Mandalay)
  const coraGroup = new THREE.Group();
  coraGroup.position.set(96, 0, -68);
  const coraBody = new THREE.Mesh(new THREE.BoxGeometry(24, 6.2, 22), coraFacadeMat);
  coraBody.position.y = 3.1;
  coraBody.castShadow = true;
  coraGroup.add(coraBody);
  const coraBand = new THREE.Mesh(
    new THREE.BoxGeometry(24.4, 1.3, 22.4),
    new THREE.MeshStandardMaterial({ color: '#d42c24', roughness: 0.5 })
  );
  coraBand.position.y = 5.9;
  coraGroup.add(coraBand);

  const coraSignTex = createSignTexture('CORATIENDAS', 'SUPERMERCADO · MANDALAY', {
    width: 460,
    height: 100,
    bgColor: '#c9231d',
    fgColor: '#ffda47',
    accentColor: '#ffda47',
    subColor: '#ffffff',
    maxAnisotropy,
  });
  const coraSign = new THREE.Mesh(
    new THREE.PlaneGeometry(11.0, 2.1),
    new THREE.MeshStandardMaterial({ map: coraSignTex, roughness: 0.4 })
  );
  coraSign.position.set(0, 5.9, 11.28);
  coraGroup.add(coraSign);
  const coraSignFront = coraSign.clone();
  coraSignFront.position.set(-12.28, 5.9, 0);
  coraSignFront.rotation.y = -Math.PI / 2;
  coraGroup.add(coraSignFront);
  siteGroup.add(coraGroup);
  addLocalCollider(84, 108, -79, -57, 0, 7);

  // Parque El Triángulo (Green neighborhood plaza east of Unidad 8/9)
  const triLawn = new THREE.Mesh(new THREE.PlaneGeometry(24, 34), grassMat);
  triLawn.rotation.x = -Math.PI / 2;
  triLawn.position.set(82, 0.06, -99);
  siteGroup.add(triLawn);

  // Warm plaza light
  const mandalayLight = new THREE.PointLight('#ffd27a', 0.0, 32, 1.3);
  mandalayLight.position.set(82, 6, -68);
  siteGroup.add(mandalayLight);
  lampPointLights.push(mandalayLight);

  function setNightWindowsPattern(nightFactor, forceRatio = null) {
    const activeRatio = forceRatio !== null ? forceRatio : nightFactor > 0.45 ? 0.44 : nightFactor > 0.15 ? 0.16 : 0.0;
    windowEntries.forEach((entry, idx) => {
      const hash = ((idx * 29 + entry.floor * 13 + entry.blockId.charCodeAt(1) * 7) % 100) / 100;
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
    for (const mat of lampGlobeMats) mat.emissiveIntensity = 0.18 + nightFactor * 1.1;
    for (const pt of lampPointLights) pt.intensity = nightFactor * 3.8;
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
