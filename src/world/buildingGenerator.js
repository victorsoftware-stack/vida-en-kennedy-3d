import * as THREE from 'three';
import {
  createBrickTextures,
  createConcreteTexture,
  createEternitRoofTexture,
  createSignTexture,
  createStuccoTexture,
  createWindowMaterials,
} from './textures.js';

const FLOOR_H = 2.75;
const FLOORS = 5;
const EAVE_H = FLOOR_H * FLOORS; // 13.75 m
const MOD_W = 9.0; // across u (NW -> SE)
const MOD_D = 10.2; // along v (NE -> SW)
const RIDGE_H = 1.45; // low-slope Eternit gable pitch matching Satellite

function buildGableRoofGeometry(width, depth, ridgeH) {
  const hw = width / 2 + 0.18;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(0, ridgeH);
  shape.lineTo(hw, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: depth + 0.2, bevelEnabled: false });
  geo.translate(0, 0, -(depth + 0.2) / 2);
  geo.computeVertexNormals();
  return geo;
}

export function buildApartmentBlocks(siteGroup, maxAnisotropy = 8) {
  const brickBase = createBrickTextures(maxAnisotropy);
  const concreteMap = createConcreteTexture(maxAnisotropy);
  const eternitTex = createEternitRoofTexture(maxAnisotropy);
  const blueTex = createStuccoTexture('#3d67bd', 7811, maxAnisotropy);
  const redTex = createStuccoTexture('#c84b3e', 7822, maxAnisotropy);
  const grayStuccoTex = createStuccoTexture('#b8b3aa', 7833, maxAnisotropy);
  const windowMats = createWindowMaterials(maxAnisotropy);

  // Materials
  const brickLongMat = new THREE.MeshStandardMaterial({
    map: brickBase.map.clone(),
    bumpMap: brickBase.bumpMap.clone(),
    bumpScale: 0.045,
    roughnessMap: brickBase.roughnessMap.clone(),
    roughness: 0.88,
    metalness: 0.02,
  });
  brickLongMat.map.repeat.set(2.2, 3.8);
  brickLongMat.bumpMap.repeat.set(2.2, 3.8);
  brickLongMat.roughnessMap.repeat.set(2.2, 3.8);
  brickLongMat.map.needsUpdate = true;
  brickLongMat.bumpMap.needsUpdate = true;
  brickLongMat.roughnessMap.needsUpdate = true;

  const brickPierMat = new THREE.MeshStandardMaterial({
    map: brickBase.map.clone(),
    bumpMap: brickBase.bumpMap.clone(),
    bumpScale: 0.04,
    roughness: 0.9,
  });
  brickPierMat.map.repeat.set(1.0, 3.8);
  brickPierMat.bumpMap.repeat.set(1.0, 3.8);
  brickPierMat.map.needsUpdate = true;
  brickPierMat.bumpMap.needsUpdate = true;

  const blueWallMat = new THREE.MeshStandardMaterial({
    map: blueTex.map,
    bumpMap: blueTex.bumpMap,
    bumpScale: 0.02,
    roughness: 0.82,
    metalness: 0.02,
  });

  const redWallMat = new THREE.MeshStandardMaterial({
    map: redTex.map,
    bumpMap: redTex.bumpMap,
    bumpScale: 0.02,
    roughness: 0.82,
    metalness: 0.02,
  });

  const grayTowerMat = new THREE.MeshStandardMaterial({
    map: grayStuccoTex.map,
    bumpMap: grayStuccoTex.bumpMap,
    bumpScale: 0.02,
    roughness: 0.86,
  });

  const concreteMat = new THREE.MeshStandardMaterial({
    map: concreteMap,
    color: '#d6d1c6',
    roughness: 0.84,
    metalness: 0.03,
  });

  const eternitMat = new THREE.MeshStandardMaterial({
    map: eternitTex.map,
    bumpMap: eternitTex.bumpMap,
    bumpScale: 0.05,
    roughness: 0.92,
    metalness: 0.04,
  });

  const whiteTrimMat = new THREE.MeshStandardMaterial({ color: '#e6e2d8', roughness: 0.72 });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#202428', roughness: 0.45, metalness: 0.68 });
  const doorMat = new THREE.MeshStandardMaterial({ color: '#473024', roughness: 0.65 });
  const shutterMat = new THREE.MeshStandardMaterial({ color: '#5c646b', roughness: 0.55, metalness: 0.5 });

  const stairwellGlassMat = new THREE.MeshStandardMaterial({
    color: '#5f7686',
    transparent: true,
    opacity: 0.58,
    roughness: 0.22,
    metalness: 0.28,
    emissive: new THREE.Color('#ffcb7e'),
    emissiveIntensity: 0.14,
  });

  const stairwellLampMat = new THREE.MeshStandardMaterial({
    color: '#fff4dc',
    emissive: new THREE.Color('#ffc773'),
    emissiveIntensity: 0.4,
    roughness: 0.3,
  });

  // Authentic 4 parallel stepped rows from Google Maps Satellite (`4.6265502, -74.1464006`)
  // Enclosed footprint: 4 hileras / 6 bloques / 22 interiores (23 módulos estructurales de 5 pisos)
  const rowDefs = [
    {
      id: 'fila-1',
      unit: 'unidad-6',
      number: 1,
      name: 'Unidad 6 · Fila 1',
      interiors: 'Bloques 1–2 · Int. 1–6 (Cra. 78B)',
      desc: 'Primera hilera paralela a la Carrera 78B dentro de la malla de cierre de Unidad 6. Fachadas en ladrillo a la vista, culatas azul cobalto y rojo terracota, cubierta Eternit y escalera abierta en el Bloque 1 hasta el mirador del piso 5.',
      modules: [
        { u: -20.5, v: 7.7, swAccent: 'blue', neAccent: 'red', tower: 'blue', isHeroWalkable: true },
        { u: -19.6, v: -2.5, swAccent: 'red', neAccent: 'brick', tower: 'red' },
        { u: -20.4, v: -12.7, swAccent: 'blue', neAccent: 'blue', tower: 'gray' },
        { u: -19.5, v: -22.9, swAccent: 'red', neAccent: 'brick', tower: 'blue' },
        { u: -20.3, v: -33.1, swAccent: 'blue', neAccent: 'red', tower: 'red' },
        { u: -19.4, v: -43.3, swAccent: 'brick', neAccent: 'blue', tower: 'gray' },
      ],
    },
    {
      id: 'fila-2',
      unit: 'unidad-6',
      number: 2,
      name: 'Unidad 6 · Fila 2',
      interiors: 'Bloques 3–4 · Int. 7–12 (Central Oeste)',
      desc: 'Segunda hilera escalonada de la Unidad 6 con senderos peatonales arbolados hacia ambos costados, ventanas rasantes de aluminio en tres cuerpos y torres cuadradas de tanques en cubierta.',
      modules: [
        { u: -5.4, v: 9.2, swAccent: 'red', neAccent: 'blue', tower: 'red' },
        { u: -6.3, v: -1.0, swAccent: 'blue', neAccent: 'brick', tower: 'gray' },
        { u: -5.3, v: -11.2, swAccent: 'brick', neAccent: 'red', tower: 'blue' },
        { u: -6.2, v: -21.4, swAccent: 'red', neAccent: 'blue', tower: 'red' },
        { u: -5.4, v: -31.6, swAccent: 'blue', neAccent: 'brick', tower: 'gray' },
        { u: -6.1, v: -41.8, swAccent: 'brick', neAccent: 'red', tower: 'blue' },
      ],
    },
    {
      id: 'fila-3',
      unit: 'unidad-6',
      number: 3,
      name: 'Unidad 6 · Fila 3',
      interiors: 'Bloque 5 · Int. 13–17 (Central Este)',
      desc: 'Tercera hilera de bloques de 5 pisos con muros testeros en azul y terracota, cubierta a dos aguas en fibrocemento y acceso hacia el parque esquinero de Av. Calle 3 y el parqueadero de motos trasero.',
      modules: [
        { u: 10.6, v: 13.0, swAccent: 'blue', neAccent: 'red', tower: 'blue' },
        { u: 9.7, v: 2.8, swAccent: 'red', neAccent: 'brick', tower: 'gray' },
        { u: 10.7, v: -7.4, swAccent: 'blue', neAccent: 'brick', tower: 'red' },
        { u: 9.8, v: -17.6, swAccent: 'brick', neAccent: 'blue', tower: 'blue' },
        { u: 10.6, v: -27.8, swAccent: 'red', neAccent: 'brick', tower: 'gray' },
        { u: 9.9, v: -38.0, swAccent: 'blue', neAccent: 'red', tower: 'red' },
      ],
    },
    {
      id: 'fila-4',
      unit: 'unidad-6',
      number: 4,
      name: 'Unidad 6 · Fila 4',
      interiors: 'Bloque 6 · Int. 18–22 (Cra. 78)',
      desc: 'Hilera oriental sobre la Carrera 78 con locales comerciales en primer piso (bicicletería, papelería y servicios del barrio), cuatro pisos residenciales superiores, acceso al parqueadero de motos trasero y cierre perimetral completo.',
      hasCommercialGround: true,
      modules: [
        { u: 26.5, v: 25.0, swAccent: 'red', neAccent: 'blue', tower: 'red' },
        { u: 25.6, v: 14.8, swAccent: 'blue', neAccent: 'brick', tower: 'blue' },
        { u: 26.4, v: 4.6, swAccent: 'brick', neAccent: 'red', tower: 'gray' },
        { u: 25.7, v: -5.6, swAccent: 'red', neAccent: 'brick', tower: 'red' },
        { u: 26.5, v: -15.8, swAccent: 'blue', neAccent: 'blue', tower: 'blue' },
      ],
    },
  ];

  const blocks = []; // Stores row metadata for HUD & minimap
  const moduleFootprints = []; // For minimap rendering exact stepped modules
  const colliders = []; // Local (u, v) AABBs
  const walkableZones = []; // Local (u, v) zones
  const windowEntries = [];
  const clickableMeshes = [];
  const stairwellLights = [];

  const winGeo = new THREE.PlaneGeometry(2.05, 1.3);
  const winFrameGeo = new THREE.BoxGeometry(0.1, 1.4, 2.18);
  const gableGeo = buildGableRoofGeometry(MOD_W, MOD_D, RIDGE_H);
  const roofPlaneLen = Math.hypot(MOD_W / 2 + 0.28, RIDGE_H);
  const roofSlope = Math.atan2(RIDGE_H, MOD_W / 2 + 0.18);
  const roofSlopeGeo = new THREE.BoxGeometry(roofPlaneLen, 0.1, MOD_D + 0.36);

  function accentMaterial(kind) {
    if (kind === 'blue') return blueWallMat;
    if (kind === 'red') return redWallMat;
    if (kind === 'gray') return grayTowerMat;
    return brickPierMat;
  }

  function addLocalCollider(minU, maxU, minV, maxV, minY = 0, maxY = 20) {
    colliders.push({ minX: minU, maxX: maxU, minZ: minV, maxZ: maxV, minY, maxY });
  }

  function registerWindow({ mesh, block, floor, aptNumber, isWarm, hasGrille }) {
    const entry = {
      id: `${block.id}-f${floor}-w${windowEntries.length}`,
      blockId: block.id,
      blockName: block.name,
      floor,
      aptNumber,
      isLit: false,
      isWarm,
      hasGrille,
      mesh,
    };
    mesh.userData = { type: 'window', windowEntry: entry };
    windowEntries.push(entry);
    clickableMeshes.push(mesh);
    block.windows.push(entry);
  }

  function applyWindowMaterial(entry) {
    if (!entry.isLit) {
      entry.mesh.material = entry.hasGrille ? windowMats.dayGrilleWindowMat : windowMats.dayWindowMat;
    } else {
      entry.mesh.material = entry.isWarm ? windowMats.litWarmWindowMat : windowMats.litCoolWindowMat;
    }
  }

  function addEternitGableRoof(parent, u, v, towerKind, isHeroWalkable = false) {
    const yBase = EAVE_H;

    // Gable triangular brick/concrete end caps
    const gableMesh = new THREE.Mesh(gableGeo, grayTowerMat);
    gableMesh.position.set(u, yBase, v);
    gableMesh.castShadow = true;
    gableMesh.receiveShadow = true;
    parent.add(gableMesh);

    // Pitched corrugated gray Eternit roof slopes
    if (!isHeroWalkable) {
      const slopeL = new THREE.Mesh(roofSlopeGeo, eternitMat);
      slopeL.position.set(u - (MOD_W / 4 + 0.05), yBase + RIDGE_H / 2 + 0.05, v);
      slopeL.rotation.z = roofSlope;
      slopeL.castShadow = true;
      slopeL.receiveShadow = true;
      parent.add(slopeL);

      const slopeR = new THREE.Mesh(roofSlopeGeo, eternitMat);
      slopeR.position.set(u + (MOD_W / 4 + 0.05), yBase + RIDGE_H / 2 + 0.05, v);
      slopeR.rotation.z = -roofSlope;
      slopeR.castShadow = true;
      slopeR.receiveShadow = true;
      parent.add(slopeR);

      // Thin white concrete gable edging (coping)
      for (const vSign of [-1, 1]) {
        const edgeL = new THREE.Mesh(new THREE.BoxGeometry(roofPlaneLen, 0.14, 0.16), whiteTrimMat);
        edgeL.position.set(u - (MOD_W / 4 + 0.05), yBase + RIDGE_H / 2 + 0.09, v + vSign * (MOD_D / 2 + 0.14));
        edgeL.rotation.z = roofSlope;
        parent.add(edgeL);

        const edgeR = new THREE.Mesh(new THREE.BoxGeometry(roofPlaneLen, 0.14, 0.16), whiteTrimMat);
        edgeR.position.set(u + (MOD_W / 4 + 0.05), yBase + RIDGE_H / 2 + 0.09, v + vSign * (MOD_D / 2 + 0.14));
        edgeR.rotation.z = -roofSlope;
        parent.add(edgeR);
      }

      // Square rooftop water-tank / stairwell enclosure rising above ridge
      const tw = 3.2;
      const th = 2.4;
      const td = 3.2;
      const tower = new THREE.Mesh(new THREE.BoxGeometry(tw, th, td), accentMaterial(towerKind));
      tower.position.set(u + (towerKind === 'blue' ? -1.1 : towerKind === 'red' ? 1.1 : 0), yBase + RIDGE_H + th / 2 - 0.3, v);
      tower.castShadow = true;
      tower.receiveShadow = true;
      parent.add(tower);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(tw + 0.25, 0.14, td + 0.25), concreteMat);
      cap.position.set(tower.position.x, tower.position.y + th / 2 + 0.07, v);
      parent.add(cap);
    } else {
      // Hero walkable block: flat safe azotea mirador deck with low brick parapet
      const deck = new THREE.Mesh(new THREE.BoxGeometry(MOD_W + 0.1, 0.22, MOD_D + 0.1), concreteMat);
      deck.position.set(u, yBase, v);
      deck.visible = false; // Deck built separately around stairwell opening
      parent.add(deck);

      const pH = 0.96;
      const pMat = blueWallMat;
      const pSW = new THREE.Mesh(new THREE.BoxGeometry(MOD_W, pH, 0.28), pMat);
      pSW.position.set(u, yBase + pH / 2, v + MOD_D / 2 - 0.14);
      parent.add(pSW);
      const pNE = new THREE.Mesh(new THREE.BoxGeometry(MOD_W, pH, 0.28), concreteMat);
      pNE.position.set(u, yBase + pH / 2, v - MOD_D / 2 + 0.14);
      parent.add(pNE);
      const pNW = new THREE.Mesh(new THREE.BoxGeometry(0.28, pH, MOD_D), concreteMat);
      pNW.position.set(u - MOD_W / 2 + 0.14, yBase + pH / 2, v);
      parent.add(pNW);
      const pSE = new THREE.Mesh(new THREE.BoxGeometry(0.28, pH, MOD_D), concreteMat);
      pSE.position.set(u + MOD_W / 2 - 0.14, yBase + pH / 2, v);
      parent.add(pSE);

      // Rooftop blue water-tank enclosure on west half of Hero block
      const tankBox = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.2, 2.8), blueWallMat);
      tankBox.position.set(u - 2.3, yBase + 1.1, v - 2.8);
      tankBox.castShadow = true;
      parent.add(tankBox);
      const tankCap = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.16, 3.05), concreteMat);
      tankCap.position.set(u - 2.3, yBase + 2.28, v - 2.8);
      parent.add(tankCap);
    }
  }

  function buildCommercialStrip(parent, u, v) {
    // Ground-floor storefronts along SE Cra. 78 facade (+u side)
    const signs = [
      ['BICICLETERÍA', 'JS · TALLER', '#1c4d7a', '#f2ece1'],
      ['PAPELERÍA', 'ENIGMA PRINT', '#9a2923', '#f2ece1'],
      ['YACKY NAILS', 'SPA & BELLEZA', '#362e35', '#f2ece1'],
      ['RESTAURANTE', 'SABOR TECHO', '#2f5f3c', '#f2ece1'],
      ['DROGUERÍA', 'MANDALAY', '#1b4a6e', '#ffd966'],
    ];
    const sInfo = signs[Math.abs(Math.round(v)) % signs.length];
    const shopSignTex = createSignTexture(sInfo[0], sInfo[1], {
      width: 320,
      height: 84,
      bgColor: sInfo[2],
      fgColor: sInfo[3],
      accentColor: null,
      subColor: '#d9d4cb',
      maxAnisotropy,
    });
    const signMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 0.88),
      new THREE.MeshStandardMaterial({ map: shopSignTex, roughness: 0.45 })
    );
    signMesh.position.set(u + MOD_W / 2 + 0.14, 2.55, v);
    signMesh.rotation.y = Math.PI / 2;
    parent.add(signMesh);

    // Rolled metallic shutters & shop awning
    for (const vOff of [-2.4, 2.4]) {
      const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.0, 2.6), shutterMat);
      shutter.position.set(u + MOD_W / 2 + 0.05, 1.0, v + vOff);
      parent.add(shutter);
    }
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.08, 8.6),
      new THREE.MeshStandardMaterial({ color: sInfo[2], roughness: 0.7 })
    );
    awning.position.set(u + MOD_W / 2 + 0.55, 2.15, v);
    awning.rotation.z = -0.22;
    awning.castShadow = true;
    parent.add(awning);
  }

  function buildHeroWalkableModule(parent, rowBlock, mod) {
    const u = mod.u;
    const v = mod.v;
    const hw = MOD_W / 2; // 4.5
    const hd = MOD_D / 2; // 5.1

    // Left solid wing (NW Cra. 78B side): u in [u - 4.5, u - 0.3] -> width 4.2
    const leftW = 4.2;
    const leftU = u - hw + leftW / 2;
    const leftWing = new THREE.Mesh(
      new THREE.BoxGeometry(leftW, EAVE_H, MOD_D),
      [
        brickPierMat,   // +u (inside stairwell)
        brickLongMat,   // -u (NW Cra. 78B facade)
        concreteMat,
        concreteMat,
        blueWallMat,    // +v (SW parking lot culata — iconic cobalt blue!)
        brickPierMat,   // -v (meets module 2)
      ]
    );
    leftWing.position.set(leftU, EAVE_H / 2, v);
    leftWing.castShadow = true;
    leftWing.receiveShadow = true;
    leftWing.userData = { type: 'block', block: rowBlock };
    parent.add(leftWing);
    clickableMeshes.push(leftWing);
    addLocalCollider(u - hw, u - hw + leftW, v - hd, v + hd, 0, EAVE_H - 0.3);

    // Right slim pier wall (SE courtyard side): u in [u + 3.9, u + 4.5] -> width 0.6
    const pierW = 0.6;
    const pierU = u + hw - pierW / 2;
    const rightPier = new THREE.Mesh(
      new THREE.BoxGeometry(pierW, EAVE_H, MOD_D),
      [
        brickLongMat,
        brickPierMat,
        concreteMat,
        concreteMat,
        redWallMat, // SW accent pillar
        brickPierMat,
      ]
    );
    rightPier.position.set(pierU, EAVE_H / 2, v);
    rightPier.castShadow = true;
    rightPier.receiveShadow = true;
    rightPier.userData = { type: 'block', block: rowBlock };
    parent.add(rightPier);
    clickableMeshes.push(rightPier);
    addLocalCollider(u + hw - pierW, u + hw, v - hd, v + hd, 0, EAVE_H - 0.3);

    // Open shaft center u in [u - 0.3, u + 3.9] -> width 4.2, center = u + 1.8
    const shaftMinU = u - hw + leftW; // u - 0.3
    const shaftMaxU = u + hw - pierW; // u + 3.9
    const shaftCenterU = (shaftMinU + shaftMaxU) / 2; // u + 1.8
    const shaftW = shaftMaxU - shaftMinU; // 4.2

    // Back wall of shaft (meets Module 2 at v - hd)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(shaftW, EAVE_H, 0.34), redWallMat);
    backWall.position.set(shaftCenterU, EAVE_H / 2, v - hd + 0.17);
    backWall.receiveShadow = true;
    parent.add(backWall);
    addLocalCollider(shaftMinU, shaftMaxU, v - hd - 0.1, v - hd + 0.4, 0, EAVE_H + 1);

    // Ground floor entry threshold floor
    const entryFloor = new THREE.Mesh(new THREE.BoxGeometry(shaftW, 0.14, MOD_D), concreteMat);
    entryFloor.position.set(shaftCenterU, 0.04, v);
    entryFloor.receiveShadow = true;
    parent.add(entryFloor);

    // Entrance marquee & plaque facing parking lot (+v)
    const marquee = new THREE.Mesh(new THREE.BoxGeometry(shaftW + 0.9, 0.2, 1.55), concreteMat);
    marquee.position.set(shaftCenterU, 2.75, v + hd + 0.72);
    marquee.castShadow = true;
    parent.add(marquee);

    const plaqueTex = createSignTexture('BLOQUE 1', 'ESCALERAS · PISO 1–5', {
      width: 420,
      height: 110,
      bgColor: '#222830',
      fgColor: '#f2ece1',
      accentColor: '#3d67bd',
      subColor: '#d9c6b8',
      maxAnisotropy,
    });
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 0.84),
      new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.42 })
    );
    plaque.position.set(shaftCenterU, 3.45, v + hd + 0.12);
    parent.add(plaque);

    // Stairwell frosted glass above entrance (floors 2..5)
    for (let f = 1; f < FLOORS; f++) {
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(shaftW - 0.8, 1.9), stairwellGlassMat);
      glass.position.set(shaftCenterU, f * FLOOR_H + 1.45, v + hd + 0.04);
      parent.add(glass);
    }
    // Prevent falling out the front stairwell windows above floor 1
    addLocalCollider(shaftMinU, shaftMaxU, v + hd - 0.15, v + hd + 0.25, 2.3, EAVE_H - 0.3);

    // Ground landing walkable zone
    const vEntryStart = v + 1.9;
    walkableZones.push({
      type: 'flat',
      minX: shaftMinU + 0.05,
      maxX: shaftMaxU - 0.05,
      minZ: vEntryStart,
      maxZ: v + hd + 0.4,
      y: 0.08,
    });

    // 5 switchback flights inside shaft
    const stepsPerHalf = 7;
    const vFlightStart = v + 1.9; // SW side
    const vFlightEnd = v - 2.1; // NE side (going in -v direction)
    const flightLen = Math.abs(vFlightStart - vFlightEnd); // 4.0

    for (let f = 0; f < FLOORS; f++) {
      const y0 = 0.08 + f * FLOOR_H;
      const yMid = y0 + FLOOR_H * 0.5;
      const y1 = y0 + FLOOR_H;

      if (f >= 1) {
        const land = new THREE.Mesh(new THREE.BoxGeometry(shaftW, 0.18, 3.2), concreteMat);
        land.position.set(shaftCenterU, y0 - 0.07, v + hd - 1.6);
        land.receiveShadow = true;
        parent.add(land);
        walkableZones.push({
          type: 'flat',
          minX: shaftMinU + 0.05,
          maxX: shaftMaxU - 0.05,
          minZ: vFlightStart - 0.1,
          maxZ: v + hd - 0.2,
          y: y0,
        });
      }

      // Apartment door on inner left wall
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.0, 0.88), doorMat);
      door.position.set(shaftMinU + 0.05, y0 + 1.0, v + 3.4);
      parent.add(door);

      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.42), stairwellLampMat);
      lamp.position.set(shaftCenterU, y0 + 2.52, v + 3.4);
      parent.add(lamp);

      // Flight A (left lane, ascending -v from vFlightStart to vFlightEnd)
      for (let s = 0; s < stepsPerHalf; s++) {
        const t = (s + 0.5) / stepsPerHalf;
        const sh = (FLOOR_H * 0.5) / stepsPerHalf;
        const sd = flightLen / stepsPerHalf;
        const step = new THREE.Mesh(new THREE.BoxGeometry(1.92, sh, sd + 0.04), concreteMat);
        step.position.set(shaftCenterU - 1.02, y0 + t * FLOOR_H * 0.5 - sh * 0.5 + 0.04, vFlightStart - t * flightLen);
        step.receiveShadow = true;
        parent.add(step);
      }
      walkableZones.push({
        type: 'ramp',
        minX: shaftMinU + 0.05,
        maxX: shaftCenterU - 0.02,
        minZ: vFlightEnd - 0.1,
        maxZ: vFlightStart + 0.1,
        axis: 'z',
        startVal: vFlightStart,
        endVal: vFlightEnd,
        startY: y0,
        endY: yMid,
      });

      // Rear half-landing (descanso)
      const hLand = new THREE.Mesh(new THREE.BoxGeometry(shaftW, 0.18, 2.9), concreteMat);
      hLand.position.set(shaftCenterU, yMid - 0.07, v - hd + 1.65);
      hLand.receiveShadow = true;
      parent.add(hLand);
      walkableZones.push({
        type: 'flat',
        minX: shaftMinU + 0.05,
        maxX: shaftMaxU - 0.05,
        minZ: v - hd + 0.45,
        maxZ: vFlightEnd + 0.15,
        y: yMid,
      });

      // Flight B (right lane, ascending +v from vFlightEnd to vFlightStart)
      for (let s = 0; s < stepsPerHalf; s++) {
        const t = (s + 0.5) / stepsPerHalf;
        const sh = (FLOOR_H * 0.5) / stepsPerHalf;
        const sd = flightLen / stepsPerHalf;
        const step = new THREE.Mesh(new THREE.BoxGeometry(1.92, sh, sd + 0.04), concreteMat);
        step.position.set(shaftCenterU + 1.02, yMid + t * FLOOR_H * 0.5 - sh * 0.5 + 0.04, vFlightEnd + t * flightLen);
        step.receiveShadow = true;
        parent.add(step);
      }
      walkableZones.push({
        type: 'ramp',
        minX: shaftCenterU + 0.02,
        maxX: shaftMaxU - 0.05,
        minZ: vFlightEnd - 0.1,
        maxZ: vFlightStart + 0.1,
        axis: 'z',
        startVal: vFlightEnd,
        endVal: vFlightStart,
        startY: yMid,
        endY: y1,
      });

      // Center metal handrails
      const railGeo = new THREE.BoxGeometry(0.05, 0.05, Math.hypot(flightLen, FLOOR_H * 0.5));
      const slopeAng = Math.atan2(FLOOR_H * 0.5, flightLen);
      const rA = new THREE.Mesh(railGeo, ironMat);
      rA.position.set(shaftCenterU - 0.08, (y0 + yMid) * 0.5 + 0.85, (vFlightStart + vFlightEnd) * 0.5);
      rA.rotation.x = slopeAng;
      parent.add(rA);
      const rB = new THREE.Mesh(railGeo, ironMat);
      rB.position.set(shaftCenterU + 0.08, (yMid + y1) * 0.5 + 0.85, (vFlightStart + vFlightEnd) * 0.5);
      rB.rotation.x = -slopeAng;
      parent.add(rB);
    }

    // Gentle night stairwell lights
    for (const ly of [3.6, 9.2, 13.0]) {
      const pt = new THREE.PointLight('#ffca78', 0.0, 12, 1.5);
      pt.position.set(shaftCenterU, ly, v + 2.8);
      parent.add(pt);
      stairwellLights.push(pt);
    }

    // Rooftop mirador floor deck leaving stairwell arrival opening
    const roofY = 0.08 + EAVE_H;
    const westRoof = new THREE.Mesh(new THREE.BoxGeometry(leftW, 0.22, MOD_D), concreteMat);
    westRoof.position.set(leftU, EAVE_H, v);
    westRoof.receiveShadow = true;
    parent.add(westRoof);
    const frontBridge = new THREE.Mesh(new THREE.BoxGeometry(shaftW + 0.6, 0.22, 3.2), concreteMat);
    frontBridge.position.set(shaftCenterU + 0.3, EAVE_H, v + hd - 1.6);
    frontBridge.receiveShadow = true;
    parent.add(frontBridge);

    // Rooftop walkable zones + parapet colliders
    walkableZones.push({ type: 'flat', minX: u - hw + 0.35, maxX: shaftMinU - 0.05, minZ: v - hd + 0.35, maxZ: v + hd - 0.35, y: roofY });
    walkableZones.push({ type: 'flat', minX: u - hw + 0.35, maxX: u + hw - 0.35, minZ: v + hd - 3.2, maxZ: v + hd - 0.35, y: roofY });

    const pMinY = roofY - 1.1;
    const pMaxY = roofY + 2.4;
    addLocalCollider(u - hw - 0.1, u + hw + 0.1, v + hd - 0.42, v + hd + 0.1, pMinY, pMaxY);
    addLocalCollider(u - hw - 0.1, u + hw + 0.1, v - hd - 0.1, v - hd + 0.42, pMinY, pMaxY);
    addLocalCollider(u - hw - 0.1, u - hw + 0.42, v - hd, v + hd, pMinY, pMaxY);
    addLocalCollider(u + hw - 0.42, u + hw + 0.1, v - hd, v + hd, pMinY, pMaxY);

    // Flush apartment windows on NW (-u) facade of left wing
    for (let f = 0; f < FLOORS; f++) {
      const wy = f * FLOOR_H + 1.48;
      for (const vOff of [-2.4, 2.4]) {
        const frame = new THREE.Mesh(winFrameGeo, concreteMat);
        frame.position.set(u - hw - 0.01, wy, v + vOff);
        parent.add(frame);

        const hasGrille = f <= 1;
        const winMesh = new THREE.Mesh(winGeo, hasGrille ? windowMats.dayGrilleWindowMat : windowMats.dayWindowMat);
        winMesh.position.set(u - hw - 0.08, wy, v + vOff);
        winMesh.rotation.y = -Math.PI / 2;
        parent.add(winMesh);

        registerWindow({
          mesh: winMesh,
          block: rowBlock,
          floor: f + 1,
          aptNumber: `${(f + 1) * 100 + (vOff < 0 ? 1 : 2)}`,
          isWarm: (f + (vOff < 0 ? 0 : 1)) % 3 !== 0,
          hasGrille,
        });
      }
      // Subtle floor slab line
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.15, MOD_D + 0.08), concreteMat);
      band.position.set(u - hw - 0.02, f * FLOOR_H + 0.06, v);
      parent.add(band);
    }

    addEternitGableRoof(parent, u, v, mod.tower, true);
  }

  for (const rowDef of rowDefs) {
    const rowGroup = new THREE.Group();
    const rowBlock = {
      id: rowDef.id,
      unit: rowDef.unit,
      number: rowDef.number,
      name: rowDef.name,
      interiors: rowDef.interiors,
      desc: rowDef.desc,
      floors: FLOORS,
      apartments: rowDef.modules.length * FLOORS * 2,
      windows: [],
      x: rowDef.modules[Math.floor(rowDef.modules.length / 2)].u,
      z: rowDef.modules[Math.floor(rowDef.modules.length / 2)].v,
      entranceU: rowDef.modules[0].u,
      entranceV: rowDef.modules[0].v + MOD_D / 2 + 4.5,
    };

    rowDef.modules.forEach((mod, mIdx) => {
      moduleFootprints.push({
        u: mod.u,
        v: mod.v,
        w: MOD_W,
        d: MOD_D,
        unit: rowDef.unit,
        swAccent: mod.swAccent,
        neAccent: mod.neAccent,
        rowId: rowDef.id,
      });

      if (mod.isHeroWalkable) {
        buildHeroWalkableModule(rowGroup, rowBlock, mod);
        return;
      }

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(MOD_W, EAVE_H, MOD_D),
        [
          brickLongMat,                 // +u (SE long facade)
          brickLongMat,                 // -u (NW long facade)
          concreteMat,                  // top
          concreteMat,                  // bottom
          accentMaterial(mod.swAccent), // +v (SW narrow end-wall / culata)
          accentMaterial(mod.neAccent), // -v (NE narrow end-wall / culata)
        ]
      );
      body.position.set(mod.u, EAVE_H / 2, mod.v);
      body.castShadow = true;
      body.receiveShadow = true;
      body.userData = { type: 'block', block: rowBlock };
      rowGroup.add(body);
      clickableMeshes.push(body);

      addLocalCollider(mod.u - MOD_W / 2, mod.u + MOD_W / 2, mod.v - MOD_D / 2, mod.v + MOD_D / 2, 0, EAVE_H + 2);

      // Thin horizontal concrete floor-slab bands along both long facades
      for (let f = 1; f <= FLOORS; f++) {
        const bandL = new THREE.Mesh(new THREE.BoxGeometry(MOD_W + 0.14, 0.14, MOD_D + 0.06), concreteMat);
        bandL.position.set(mod.u, f * FLOOR_H, mod.v);
        rowGroup.add(bandL);
      }

      // Flush 3-pane horizontal apartment windows on both long facades (-u & +u)
      const startFloor = rowDef.hasCommercialGround ? 1 : 0;
      for (let f = startFloor; f < FLOORS; f++) {
        const floorNum = f + 1;
        const wy = f * FLOOR_H + 1.48;
        for (const uSign of [-1, 1]) {
          // Skip interior commercial ground on +u of Row 4
          if (rowDef.hasCommercialGround && f === 0 && uSign === 1) continue;
          for (const vOff of [-2.9, 0.0, 2.9]) {
            const wx = mod.u + uSign * (MOD_W / 2);
            const wz = mod.v + vOff;

            const frame = new THREE.Mesh(winFrameGeo, concreteMat);
            frame.position.set(wx + uSign * 0.02, wy, wz);
            rowGroup.add(frame);

            const hasGrille = f <= 1 && Math.abs(vOff) > 1;
            const winMesh = new THREE.Mesh(winGeo, hasGrille ? windowMats.dayGrilleWindowMat : windowMats.dayWindowMat);
            winMesh.position.set(wx + uSign * 0.08, wy, wz);
            winMesh.rotation.y = uSign === 1 ? Math.PI / 2 : -Math.PI / 2;
            rowGroup.add(winMesh);

            registerWindow({
              mesh: winMesh,
              block: rowBlock,
              floor: floorNum,
              aptNumber: `${floorNum}0${(mIdx % 4) + 1}`,
              isWarm: (rowDef.number + mIdx + floorNum + (vOff === 0 ? 1 : 0)) % 3 !== 0,
              hasGrille,
            });
          }
        }
      }

      // Narrow vertical light strip on exposed SW/NE walls only where stair sits
      if (mod.swAccent === 'brick') {
        const strip = new THREE.Mesh(new THREE.PlaneGeometry(1.1, EAVE_H - 2.6), stairwellGlassMat);
        strip.position.set(mod.u, EAVE_H / 2, mod.v + MOD_D / 2 + 0.04);
        rowGroup.add(strip);
      }

      if (rowDef.hasCommercialGround) {
        buildCommercialStrip(rowGroup, mod.u, mod.v);
      }

      addEternitGableRoof(rowGroup, mod.u, mod.v, mod.tower, false);
    });

    siteGroup.add(rowGroup);
    blocks.push(rowBlock);
  }

  function getElevation(u, v, feetY) {
    let bestY = 0;
    const stepAllowance = 1.15;
    for (const zone of walkableZones) {
      if (u < zone.minX || u > zone.maxX || v < zone.minZ || v > zone.maxZ) continue;
      let y = zone.y;
      if (zone.type === 'ramp') {
        const val = zone.axis === 'z' ? v : u;
        const t = Math.max(0, Math.min(1, (val - zone.startVal) / (zone.endVal - zone.startVal)));
        y = zone.startY + t * (zone.endY - zone.startY);
      }
      if (y <= feetY + stepAllowance && y > bestY) {
        bestY = y;
      }
    }
    return bestY;
  }

  function getFloorLabel(u, v, feetY) {
    if (feetY >= 13.0) return 'Mirador Piso 5';
    if (feetY >= 10.4) return 'Piso 5';
    if (feetY >= 7.6) return 'Piso 4';
    if (feetY >= 4.9) return 'Piso 3';
    if (feetY >= 2.1) return 'Piso 2';
    return 'Piso 1';
  }

  function toggleWindow(entry) {
    entry.isLit = !entry.isLit;
    applyWindowMaterial(entry);
    return entry.isLit;
  }

  function setNightWindowsPattern(nightFactor, forceRatio = null) {
    const activeRatio = forceRatio !== null ? forceRatio : nightFactor > 0.45 ? 0.48 : nightFactor > 0.15 ? 0.2 : 0.0;
    windowEntries.forEach((entry, idx) => {
      const hash = ((idx * 37 + entry.floor * 19 + entry.blockId.charCodeAt(5) * 13) % 100) / 100;
      entry.isLit = hash < activeRatio;
      applyWindowMaterial(entry);
    });
  }

  function toggleAllLights() {
    const litCount = windowEntries.filter((w) => w.isLit).length;
    const turnOn = litCount < windowEntries.length * 0.35;
    windowEntries.forEach((entry, idx) => {
      entry.isLit = turnOn ? (idx * 29 + entry.floor * 11) % 10 < 6 : false;
      applyWindowMaterial(entry);
    });
    return turnOn;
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

  function updateStairwellGlow(nightFactor) {
    stairwellGlassMat.emissiveIntensity = 0.06 + nightFactor * 0.72;
    stairwellLampMat.emissiveIntensity = 0.25 + nightFactor * 1.45;
    for (const pt of stairwellLights) {
      pt.intensity = nightFactor * 1.85;
    }
  }

  return {
    blocks,
    moduleFootprints,
    colliders,
    walkableZones,
    windowEntries,
    clickableMeshes,
    getElevation,
    getFloorLabel,
    toggleWindow,
    setNightWindowsPattern,
    toggleAllLights,
    toggleBlockLights,
    updateStairwellGlow,
  };
}
