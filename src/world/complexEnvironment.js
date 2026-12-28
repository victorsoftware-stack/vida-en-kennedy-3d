import * as THREE from 'three';
import {
  createAsphaltPBR,
  createBogotaAdoquinPBR,
  createBrickTextures,
  createChainLinkMeshTexture,
  createClayTileTexture,
  createContactShadowTexture,
  createCurbPBR,
  createEternitRoofTexture,
  createGrassTexture,
  createParkingMarkingTexture,
  createRoadStencilTexture,
  createSidewalkLosetaPBR,
  createSignTexture,
} from './textures.js';
import { worldToLocal } from './siteTransform.js';

export function buildComplexEnvironment(siteGroup, maxAnisotropy = 8) {
  const colliders = [];
  const clickableMeshes = [];
  const lampGlobeMats = [];
  const lampPointLights = [];
  const vehicleHeadlights = [];

  const grassMap = createGrassTexture(maxAnisotropy);
  const cobblePbr = createBogotaAdoquinPBR(maxAnisotropy);
  const asphaltPbr = createAsphaltPBR(maxAnisotropy);
  const losetaPbr = createSidewalkLosetaPBR(maxAnisotropy);
  const curbPbr = createCurbPBR(maxAnisotropy);
  const clayTileMap = createClayTileTexture(maxAnisotropy);
  const redBrick = createBrickTextures(maxAnisotropy, 'red');
  const exposedBrick = createBrickTextures(maxAnisotropy);
  const eternitTex = createEternitRoofTexture(maxAnisotropy);
  const contactShadowTex = createContactShadowTexture();
  const chainLinkTex = createChainLinkMeshTexture(maxAnisotropy);

  const makeScaledPbrMat = (pbr, rx, ry, extra = {}) => {
    const map = pbr.map.clone();
    map.repeat.set(rx, ry);
    map.needsUpdate = true;
    const cfg = { map, ...extra };
    if (pbr.bumpMap) {
      const bumpMap = pbr.bumpMap.clone();
      bumpMap.repeat.set(rx, ry);
      bumpMap.needsUpdate = true;
      cfg.bumpMap = bumpMap;
    }
    if (pbr.roughnessMap) {
      const roughnessMap = pbr.roughnessMap.clone();
      roughnessMap.repeat.set(rx, ry);
      roughnessMap.needsUpdate = true;
      cfg.roughnessMap = roughnessMap;
    }
    return new THREE.MeshStandardMaterial(cfg);
  };

  const grassMat = new THREE.MeshStandardMaterial({ map: grassMap, roughness: 0.96 });
  const cobbleMat = makeScaledPbrMat(cobblePbr, 1.5, 22, { bumpScale: 0.035, roughness: 0.88 });
  const asphaltMat = makeScaledPbrMat(asphaltPbr, 1.5, 34, { bumpScale: 0.035, roughness: 0.92, metalness: 0.05 });
  const parkingAsphaltMat = makeScaledPbrMat(asphaltPbr, 6, 3.5, { bumpScale: 0.03, roughness: 0.92, metalness: 0.04 });
  const concreteMat = makeScaledPbrMat(losetaPbr, 2.6, 68, { bumpScale: 0.03, roughness: 0.88 });
  const oppSidewalkMat = makeScaledPbrMat(losetaPbr, 1.0, 78, { bumpScale: 0.03, roughness: 0.88 });
  const seSidewalkMat = makeScaledPbrMat(losetaPbr, 1.6, 68, { bumpScale: 0.03, roughness: 0.88 });
  const curbMat = new THREE.MeshStandardMaterial({
    map: curbPbr.map,
    bumpMap: curbPbr.bumpMap,
    bumpScale: 0.025,
    roughness: 0.82,
  });

  const redBrickMat = new THREE.MeshStandardMaterial({
    map: redBrick.map.clone(),
    bumpMap: redBrick.bumpMap.clone(),
    bumpScale: 0.045,
    roughness: 0.86,
  });
  redBrickMat.map.repeat.set(3, 1.2);
  redBrickMat.bumpMap.repeat.set(3, 1.2);
  redBrickMat.map.needsUpdate = true;
  redBrickMat.bumpMap.needsUpdate = true;

  const brickLowMat = new THREE.MeshStandardMaterial({
    map: exposedBrick.map.clone(),
    bumpMap: exposedBrick.bumpMap.clone(),
    bumpScale: 0.035,
    roughness: 0.9,
  });
  brickLowMat.map.repeat.set(8, 0.5);
  brickLowMat.bumpMap.repeat.set(8, 0.5);
  brickLowMat.map.needsUpdate = true;
  brickLowMat.bumpMap.needsUpdate = true;

  const clayRoofMat = new THREE.MeshStandardMaterial({ map: clayTileMap, roughness: 0.82 });
  const eternitMat = new THREE.MeshStandardMaterial({ map: eternitTex.map, bumpMap: eternitTex.bumpMap, bumpScale: 0.045, roughness: 0.92 });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#1b1e21', roughness: 0.44, metalness: 0.72 });
  const whiteIronMat = new THREE.MeshStandardMaterial({ color: '#e6e2d8', roughness: 0.5, metalness: 0.35 });
  const fasciaMat = new THREE.MeshStandardMaterial({ color: '#ddd8ce', roughness: 0.75 });
  const wireMat = new THREE.MeshBasicMaterial({ color: '#1c1f22' });

  // Outer savanna ground plane (expanded for U1–U7, Gimnasio Militar FAC & Distrito Militar No. 3)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(960, 960), grassMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  siteGroup.add(ground);

  // Real perimeter road network (Cra. 78B NW, Av. Calle 3 NE, Cra. 78 SE — extended SW for Unidad 7)
  const cra78B = new THREE.Mesh(new THREE.PlaneGeometry(12.0, 290), asphaltMat);
  cra78B.rotation.x = -Math.PI / 2;
  cra78B.position.set(-42.5, 0.012, 18);
  cra78B.receiveShadow = true;
  siteGroup.add(cra78B);

  // Rotate PlaneGeometry(14, 240) by 90 deg so asphalt tire tracks & patches run cleanly along E-W Av. Calle 3
  const avCalle3 = new THREE.Mesh(new THREE.PlaneGeometry(14.0, 240), asphaltMat);
  avCalle3.rotation.x = -Math.PI / 2;
  avCalle3.rotation.z = Math.PI / 2;
  avCalle3.position.set(0, 0.014, -55);
  avCalle3.receiveShadow = true;
  siteGroup.add(avCalle3);

  const cra78 = new THREE.Mesh(new THREE.PlaneGeometry(13.0, 290), asphaltMat);
  cra78.rotation.x = -Math.PI / 2;
  cra78.position.set(44.5, 0.012, 18);
  cra78.receiveShadow = true;
  siteGroup.add(cra78);

  // Authentic Bogotá yellow-and-black painted curbs (sardineles) framing Cra. 78B & Cra. 78
  const curbGeoNS = new THREE.BoxGeometry(0.24, 0.14, 225);
  for (const cu of [-36.4, -48.5, 38.7]) {
    const curb = new THREE.Mesh(curbGeoNS, curbMat);
    curb.position.set(cu, 0.06, 22);
    curb.receiveShadow = true;
    siteGroup.add(curb);
  }

  // Lane markings
  const dashMat = new THREE.MeshBasicMaterial({ color: '#e6dcc8', opacity: 0.8, transparent: true });
  for (let v = -110; v <= 145; v += 8) {
    const d1 = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 3.6), dashMat);
    d1.rotation.x = -Math.PI / 2;
    d1.position.set(-42.5, 0.025, v);
    siteGroup.add(d1);

    const d2 = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 3.6), dashMat);
    d2.rotation.x = -Math.PI / 2;
    d2.position.set(44.5, 0.025, v);
    siteGroup.add(d2);
  }
  for (let u = -95; u <= 95; u += 8) {
    const d3 = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.2), dashMat);
    d3.rotation.x = -Math.PI / 2;
    d3.position.set(u, 0.026, -55);
    siteGroup.add(d3);
  }

  // Instanced Bogotá road details: painted "30" speed stencils, lane arrows & EAAB alcantarilla manholes
  const decalDummy = new THREE.Object3D();
  const speed30Pts = [
    [-39.6, 15, 0],
    [-45.4, 48, Math.PI],
    [-39.6, 78, 0],
    [41.5, 22, 0],
    [12, -51.5, Math.PI / 2],
  ];
  const speed30Inst = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(2.5, 2.5),
    new THREE.MeshBasicMaterial({ map: createRoadStencilTexture('speed30', maxAnisotropy), transparent: true, depthWrite: false }),
    speed30Pts.length
  );
  speed30Pts.forEach(([u, v, rot], idx) => {
    decalDummy.position.set(u, 0.028, v);
    decalDummy.rotation.set(-Math.PI / 2, 0, rot);
    decalDummy.scale.set(1, 1, 1);
    decalDummy.updateMatrix();
    speed30Inst.setMatrixAt(idx, decalDummy.matrix);
  });
  speed30Inst.matrixAutoUpdate = false;
  speed30Inst.updateMatrix();
  siteGroup.add(speed30Inst);

  const arrowPts = [
    [-39.6, 6, 0],
    [-45.4, 34, Math.PI],
    [-39.6, 56, 0],
    [-45.4, 86, Math.PI],
    [41.5, 5, 0],
    [47.5, 45, Math.PI],
    [-16, -51.5, -Math.PI / 2],
    [46, -58.5, Math.PI / 2],
  ];
  const arrowInst = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1.5, 3.2),
    new THREE.MeshBasicMaterial({ map: createRoadStencilTexture('arrow', maxAnisotropy), transparent: true, depthWrite: false }),
    arrowPts.length
  );
  arrowPts.forEach(([u, v, rot], idx) => {
    decalDummy.position.set(u, 0.027, v);
    decalDummy.rotation.set(-Math.PI / 2, 0, rot);
    decalDummy.scale.set(1, 1, 1);
    decalDummy.updateMatrix();
    arrowInst.setMatrixAt(idx, decalDummy.matrix);
  });
  arrowInst.matrixAutoUpdate = false;
  arrowInst.updateMatrix();
  siteGroup.add(arrowInst);

  const manholePts = [
    [-40.8, 22], [-44.2, 52], [-40.5, 84], [-43.8, -12],
    [42.8, 14], [46.2, 62], [-8, -53.2], [38, -56.4], [74, -53.2],
  ];
  const manholeInst = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.95, 0.95),
    new THREE.MeshStandardMaterial({
      map: createRoadStencilTexture('manhole', maxAnisotropy),
      transparent: true,
      roughness: 0.52,
      metalness: 0.45,
    }),
    manholePts.length
  );
  manholePts.forEach(([u, v], idx) => {
    decalDummy.position.set(u, 0.029, v);
    decalDummy.rotation.set(-Math.PI / 2, 0, idx * 0.8);
    decalDummy.scale.set(1, 1, 1);
    decalDummy.updateMatrix();
    manholeInst.setMatrixAt(idx, decalDummy.matrix);
  });
  manholeInst.matrixAutoUpdate = false;
  manholeInst.updateMatrix();
  siteGroup.add(manholeInst);

  // Wide IDU loseta concrete front apron outside Portería Cra. 78B & Unidad 7 commercial strip
  const apron = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.08, 225), concreteMat);
  apron.position.set(-32.2, 0.02, 22);
  apron.receiveShadow = true;
  siteGroup.add(apron);

  // Opposite sidewalks
  const oppSW = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.1, 260), oppSidewalkMat);
  oppSW.position.set(-50, 0.03, 18);
  oppSW.receiveShadow = true;
  siteGroup.add(oppSW);

  // Cra. 78 East sidewalk
  const seSW = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.09, 225), seSidewalkMat);
  seSW.position.set(36.2, 0.025, 22);
  seSW.receiveShadow = true;
  siteGroup.add(seSW);

  // Open paved Surface Parking Lot inside gate (`u = -29..+17, v = +16..+41`)
  const parkingLot = new THREE.Mesh(new THREE.PlaneGeometry(46, 26), parkingAsphaltMat);
  parkingLot.rotation.x = -Math.PI / 2;
  parkingLot.position.set(-6, 0.02, 28.5);
  parkingLot.receiveShadow = true;
  siteGroup.add(parkingLot);

  const bayTex = createParkingMarkingTexture();
  const bayMat = new THREE.MeshBasicMaterial({ map: bayTex, transparent: true, opacity: 0.72 });
  // Painted parking stalls facing rows
  for (let pu = -23; pu <= 10; pu += 2.9) {
    const bTop = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.6), bayMat);
    bTop.rotation.x = -Math.PI / 2;
    bTop.rotation.z = Math.PI / 2;
    bTop.position.set(pu, 0.032, 20.8);
    siteGroup.add(bTop);

    const bBot = bTop.clone();
    bBot.position.z = 36.2;
    siteGroup.add(bBot);
  }

  // Narrow pedestrian Bogotá brick adoquín corridors between the 4 parallel rows
  for (const cu of [-12.8, 2.2, 18.2]) {
    const path = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 66), cobbleMat);
    path.position.set(cu, 0.02, -13);
    path.receiveShadow = true;
    siteGroup.add(path);
  }

  // Authentic 1-Story Red-Brick Portería (`KRA 78B Nº 1-10`)
  const porteriaGroup = new THREE.Group();
  porteriaGroup.position.set(-29.8, 0, 35.8);

  const pBody = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.0, 12.6), redBrickMat);
  pBody.position.y = 1.5;
  pBody.castShadow = true;
  pBody.receiveShadow = true;
  porteriaGroup.add(pBody);

  // White/concrete horizontal fascia band carrying authentic signage
  const fasciaTex = createSignTexture(
    'KRA 78B Nº 1-10',
    'AGRUPACIÓN URBANIZACIÓN TECHO · UNIDAD 6',
    {
      width: 680,
      height: 112,
      bgColor: '#d9d6cf',
      fgColor: '#1b2b44',
      accentColor: null,
      subColor: '#3a4658',
      maxAnisotropy,
    }
  );
  const fasciaBand = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.72, 13.0), fasciaMat);
  fasciaBand.position.y = 3.08;
  fasciaBand.castShadow = true;
  porteriaGroup.add(fasciaBand);

  const fasciaSign = new THREE.Mesh(
    new THREE.PlaneGeometry(12.6, 0.72),
    new THREE.MeshStandardMaterial({ map: fasciaTex, roughness: 0.45 })
  );
  fasciaSign.position.set(-2.26, 3.08, 0);
  fasciaSign.rotation.y = -Math.PI / 2;
  porteriaGroup.add(fasciaSign);

  // Sloped red Spanish clay barrel-tile eave overhang clear above the fascia sign
  const clayEave = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.14, 13.5), clayRoofMat);
  clayEave.position.set(-0.35, 3.86, 0);
  clayEave.rotation.z = 0.12;
  clayEave.castShadow = true;
  porteriaGroup.add(clayEave);

  // Dark reflective security glass behind white/dark vertical window security grilles
  const pGlassMat = new THREE.MeshStandardMaterial({
    color: '#2c3d4a',
    roughness: 0.18,
    metalness: 0.4,
    emissive: new THREE.Color('#ffca78'),
    emissiveIntensity: 0.18,
  });
  lampGlobeMats.push(pGlassMat);
  const pWin = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 1.4), pGlassMat);
  pWin.position.set(-2.12, 1.85, 0);
  pWin.rotation.y = -Math.PI / 2;
  porteriaGroup.add(pWin);

  // Vertical iron grille bars over portería windows
  for (let gz = -4.6; gz <= 4.6; gz += 0.36) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.48, 0.035), whiteIronMat);
    bar.position.set(-2.17, 1.85, gz);
    porteriaGroup.add(bar);
  }

  // Red-brick planter boxes filled with green shrubs along portería front base
  const shrubMat1 = new THREE.MeshStandardMaterial({ color: '#2b5531', roughness: 0.92 });
  const shrubMat2 = new THREE.MeshStandardMaterial({ color: '#396b3b', roughness: 0.9 });
  for (const bz of [-3.4, 3.4]) {
    const planter = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 4.2), redBrickMat);
    planter.position.set(-2.55, 0.275, bz);
    planter.castShadow = true;
    porteriaGroup.add(planter);
    for (let s = -1.4; s <= 1.4; s += 0.9) {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), s > 0 ? shrubMat1 : shrubMat2);
      bush.position.set(-2.55, 0.72, bz + s);
      bush.scale.y = 0.85;
      porteriaGroup.add(bush);
    }
  }
  siteGroup.add(porteriaGroup);
  colliders.push({ minX: -32.2, maxX: -27.5, minZ: 29.4, maxZ: 42.2, minY: 0, maxY: 4.5 });

  // Double Sliding Black Wrought-Iron Vehicular Gate (NE of portería: v = 19.6..29.2)
  const gateGroup = new THREE.Group();
  gateGroup.position.set(-29.5, 0, 24.4);
  const gateLeafLeft = new THREE.Group();
  gateLeafLeft.userData.isDynamic = true;
  const gateLeafRight = new THREE.Group();
  gateLeafRight.userData.isDynamic = true;

  const buildIronLeaf = (leaf, width) => {
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, width), ironMat);
    railTop.position.set(0, 2.55, 0);
    leaf.add(railTop);
    const railBot = railTop.clone();
    railBot.position.y = 0.22;
    leaf.add(railBot);
    const railMid = railTop.clone();
    railMid.position.y = 1.4;
    leaf.add(railMid);
    for (let pz = -width / 2; pz <= width / 2 + 0.01; pz += 0.24) {
      const picket = new THREE.Mesh(new THREE.BoxGeometry(0.035, 2.45, 0.035), ironMat);
      picket.position.set(0, 1.38, pz);
      picket.userData = { type: 'gate' };
      leaf.add(picket);
      clickableMeshes.push(picket);
    }
  };
  buildIronLeaf(gateLeafLeft, 4.6);
  gateLeafLeft.position.z = -2.35;
  buildIronLeaf(gateLeafRight, 4.6);
  gateLeafRight.position.z = 2.35;
  gateGroup.add(gateLeafLeft, gateLeafRight);

  // Arched translucent polycarbonate pedestrian canopy above left side of gate
  const polyMat = new THREE.MeshStandardMaterial({
    color: '#dce5ec',
    transparent: true,
    opacity: 0.56,
    roughness: 0.25,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });
  const canopyArch = new THREE.Mesh(
    new THREE.CylinderGeometry(1.45, 1.45, 3.2, 16, 1, true, 0, Math.PI),
    polyMat
  );
  canopyArch.rotation.z = Math.PI / 2;
  canopyArch.position.set(-0.2, 2.85, -5.6);
  gateGroup.add(canopyArch);
  siteGroup.add(gateGroup);

  // Low red-brick wall + tall black vertical iron pickets (`InstancedMesh`) along Cra. 78B
  function addIronFenceLine(u1, v1, u2, v2, wallMat = redBrickMat, withHedge = false) {
    const dx = u2 - u1;
    const dz = v2 - v1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const g = new THREE.Group();
    g.position.set((u1 + u2) / 2, 0, (v1 + v2) / 2);
    g.rotation.y = angle;

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.72, len), wallMat);
    plinth.position.y = 0.36;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    g.add(plinth);

    const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, len), ironMat);
    topBar.position.y = 2.45;
    g.add(topBar);
    const midBar = topBar.clone();
    midBar.position.y = 1.6;
    g.add(midBar);

    const count = Math.floor(len / 0.32);
    const picketGeo = new THREE.BoxGeometry(0.032, 1.75, 0.032);
    const inst = new THREE.InstancedMesh(picketGeo, ironMat, count + 1);
    const dummy = new THREE.Object3D();
    for (let i = 0; i <= count; i++) {
      dummy.position.set(0, 1.6, -len / 2 + i * (len / Math.max(1, count)));
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    g.add(inst);

    if (withHedge) {
      const hedge = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, len - 0.6), shrubMat1);
      hedge.position.set(0.75, 0.58, 0);
      hedge.castShadow = true;
      g.add(hedge);
    }
    siteGroup.add(g);

    const pad = 0.35;
    colliders.push({
      minX: Math.min(u1, u2) - pad,
      maxX: Math.max(u1, u2) + pad,
      minZ: Math.min(v1, v2) - pad,
      maxZ: Math.max(v1, v2) + pad,
      minY: 0,
      maxY: 2.8,
    });
  }

  // NW Cra. 78B fence (leaving gate opening v = 19.4..29.4 and Portería v = 29.4..42.4)
  addIronFenceLine(-29.5, -46, -29.5, 19.4, redBrickMat, true);
  // NE Av. Calle 3 fence
  addIronFenceLine(-29.5, -46, 20.0, -46, brickLowMat, true);
  // Fixed SE Cra. 78 fence: closes corner park arc (34.5, -31.5) continuously down to dividing wall (34.5, 42.6)
  addIronFenceLine(34.5, -31.5, 34.5, 42.6, brickLowMat, false);

  // Authentic Rounded Green Corner Park (`Parque Av. Calle 3 & Cra. 78`, u=16..34, v=-45..-19)
  const cornerCenter = { u: 20.0, v: -31.5 };
  const cornerRadius = 14.5;
  const cornerLawn = new THREE.Mesh(
    new THREE.CylinderGeometry(cornerRadius, cornerRadius, 0.14, 32, 1, false, 0, Math.PI * 0.5),
    grassMat
  );
  cornerLawn.position.set(cornerCenter.u, 0.04, cornerCenter.v);
  cornerLawn.rotation.y = Math.PI * 0.5;
  cornerLawn.receiveShadow = true;
  siteGroup.add(cornerLawn);

  // Square infill connecting rounded park to Row 3
  const parkFill = new THREE.Mesh(new THREE.BoxGeometry(18, 0.12, 26), grassMat);
  parkFill.position.set(24.5, 0.03, -32);
  parkFill.receiveShadow = true;
  siteGroup.add(parkFill);

  // Curved low brick wall + iron fence arc around the rounded corner
  const arcSegs = 10;
  for (let i = 0; i < arcSegs; i++) {
    const a1 = -Math.PI * 0.5 + (i / arcSegs) * (Math.PI * 0.5);
    const a2 = -Math.PI * 0.5 + ((i + 1) / arcSegs) * (Math.PI * 0.5);
    addIronFenceLine(
      cornerCenter.u + Math.cos(a1) * cornerRadius,
      cornerCenter.v + Math.sin(a1) * cornerRadius,
      cornerCenter.u + Math.cos(a2) * cornerRadius,
      cornerCenter.v + Math.sin(a2) * cornerRadius,
      brickLowMat,
      true
    );
  }
  const parkPlaza = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.08, 24), concreteMat);
  parkPlaza.position.set(24.5, 0.11, -33.5);
  parkPlaza.receiveShadow = true;
  siteGroup.add(parkPlaza);

  // Black-and-yellow striped concrete bollards on Cra. 78B apron (matching Street View!)
  const bollardYellow = new THREE.MeshStandardMaterial({ color: '#dfb329', roughness: 0.72 });
  const bollardBlack = new THREE.MeshStandardMaterial({ color: '#222528', roughness: 0.78 });
  for (const [bu, bv] of [[-35.0, 26.8], [-35.0, 28.4], [-35.0, 20.6], [-34.6, 31.2]]) {
    const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.24, 12), bollardBlack);
    b1.position.set(bu, 0.12, bv);
    b1.castShadow = true;
    siteGroup.add(b1);
    const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 12), bollardYellow);
    b2.position.set(bu, 0.32, bv);
    siteGroup.add(b2);
    const b3 = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.14, 12), bollardBlack);
    b3.position.set(bu, 0.47, bv);
    siteGroup.add(b3);
  }

  // Concrete utility poles with overhead power wires along Cra. 78B (real Street View character)
  const poleCoords = [[-36.5, 42], [-36.5, 16], [-36.5, -10], [-36.5, -36]];
  const poleMat = new THREE.MeshStandardMaterial({ color: '#8f8c84', roughness: 0.9 });
  poleCoords.forEach(([pu, pv], idx) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 9.2, 8), poleMat);
    pole.position.set(pu, 4.6, pv);
    pole.castShadow = true;
    siteGroup.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 0.1), ironMat);
    arm.position.set(pu - 0.85, 8.8, pv);
    siteGroup.add(arm);
    const lampMat = new THREE.MeshStandardMaterial({
      color: '#f2ead9',
      emissive: new THREE.Color('#ffcb75'),
      emissiveIntensity: 0.14,
    });
    lampGlobeMats.push(lampMat);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.22), lampMat);
    head.position.set(pu - 1.65, 8.72, pv);
    siteGroup.add(head);

    if (idx < poleCoords.length - 1) {
      const nextV = poleCoords[idx + 1][1];
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(pu, 7.6, pv),
        new THREE.Vector3(pu, 6.7, (pv + nextV) / 2),
        new THREE.Vector3(pu, 7.6, nextV)
      );
      const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.025, 4, false), wireMat);
      siteGroup.add(wire);
    }
  });

  // =========================================================================
  // BARDA Y MALLA DIVISORIA (Unidad 6 <-> Unidad 7) along v = 42.6, u = -29.5..+34.5
  // =========================================================================
  const divZ = 42.6;
  const divMinU = -29.5;
  const divMaxU = 34.5;
  const divLen = divMaxU - divMinU; // 64.0 m
  const divMidU = (divMinU + divMaxU) / 2;

  const divGroup = new THREE.Group();
  // 1.25 m exposed-brick base wall (barda)
  const divWall = new THREE.Mesh(new THREE.BoxGeometry(divLen, 1.25, 0.34), brickLowMat);
  divWall.position.set(divMidU, 0.625, divZ);
  divWall.castShadow = true;
  divWall.receiveShadow = true;
  divGroup.add(divWall);

  // Concrete coping cap on top of base wall
  const divCoping = new THREE.Mesh(new THREE.BoxGeometry(divLen + 0.1, 0.1, 0.44), concreteMat);
  divCoping.position.set(divMidU, 1.3, divZ);
  divGroup.add(divCoping);

  // Transparent diamond chain-link security mesh (malla eslabonada) above base wall
  const divMeshTex = chainLinkTex.clone();
  divMeshTex.repeat.set(divLen * 0.85, 1.5);
  divMeshTex.needsUpdate = true;
  const divMeshMat = new THREE.MeshStandardMaterial({
    map: divMeshTex,
    transparent: true,
    alphaTest: 0.25,
    side: THREE.DoubleSide,
    roughness: 0.55,
    metalness: 0.6,
  });
  const divMesh = new THREE.Mesh(new THREE.PlaneGeometry(divLen, 1.65), divMeshMat);
  divMesh.position.set(divMidU, 2.16, divZ);
  divGroup.add(divMesh);

  // Top steel rail & concrete pillars every ~4.6 m + angled security arms
  const divTopRail = new THREE.Mesh(new THREE.BoxGeometry(divLen, 0.08, 0.08), ironMat);
  divTopRail.position.set(divMidU, 2.98, divZ);
  divGroup.add(divTopRail);

  const divMidRail = new THREE.Mesh(new THREE.BoxGeometry(divLen, 0.05, 0.05), ironMat);
  divMidRail.position.set(divMidU, 2.16, divZ);
  divGroup.add(divMidRail);

  for (let pu = divMinU; pu <= divMaxU + 0.05; pu += 4.57) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 3.08, 0.46), concreteMat);
    pillar.position.set(pu, 1.54, divZ);
    pillar.castShadow = true;
    divGroup.add(pillar);

    // Angled top security bracket
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.48, 0.06), ironMat);
    arm.position.set(pu, 3.22, divZ - 0.14);
    arm.rotation.x = -0.58;
    divGroup.add(arm);
  }
  const topWire = new THREE.Mesh(new THREE.BoxGeometry(divLen, 0.03, 0.03), ironMat);
  topWire.position.set(divMidU, 3.38, divZ - 0.25);
  divGroup.add(topWire);

  // Boundary signage plaques visible from both Unidad 6 and Unidad 7
  const limitTex = createSignTexture('LÍMITE UNIDAD 6 · UNIDAD 7', 'CERRAMIENTO PERIMETRAL', {
    width: 480,
    height: 110,
    bgColor: '#22282d',
    fgColor: '#f2ece1',
    accentColor: '#b85234',
    subColor: '#d9c6b8',
    maxAnisotropy,
  });
  const limitMat = new THREE.MeshStandardMaterial({ map: limitTex, roughness: 0.45 });
  for (const [lu, side] of [[-12, -1], [8, 1], [22, -1]]) {
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.72), limitMat);
    plaque.position.set(lu, 2.05, divZ + side * 0.22);
    if (side === -1) plaque.rotation.y = Math.PI;
    divGroup.add(plaque);
  }
  siteGroup.add(divGroup);
  colliders.push({ minX: divMinU, maxX: divMaxU, minZ: divZ - 0.4, maxZ: divZ + 0.4, minY: 0, maxY: 3.5 });

  // =========================================================================
  // PARQUEADERO DE MOTOS TRASERO (Unidad 6, SE corner: u=14.5..32.5, v=32.8..41.5)
  // =========================================================================
  const motoGroup = new THREE.Group();
  const motoCenterU = 23.5;
  const motoCenterV = 37.2;
  const motoW = 18.0;
  const motoD = 8.4;

  // Concrete paved floor pad
  const motoPad = new THREE.Mesh(new THREE.BoxGeometry(motoW, 0.1, motoD), concreteMat);
  motoPad.position.set(motoCenterU, 0.03, motoCenterV);
  motoPad.receiveShadow = true;
  motoGroup.add(motoPad);

  // Yellow stall striping lines
  const stripeMat = new THREE.MeshBasicMaterial({ color: '#e5be3b', opacity: 0.85, transparent: true });
  for (let i = 0; i <= 6; i++) {
    const su = motoCenterU - motoW / 2 + 1.2 + i * 2.6;
    const lineA = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 2.6), stripeMat);
    lineA.rotation.x = -Math.PI / 2;
    lineA.position.set(su, 0.09, motoCenterV - 1.9);
    motoGroup.add(lineA);
    const lineB = lineA.clone();
    lineB.position.z = motoCenterV + 2.0;
    motoGroup.add(lineB);
  }

  // Steel-frame sloped canopy with translucent corrugated polycarbonate roof
  const canopyMat = new THREE.MeshStandardMaterial({
    color: '#c9d7e0',
    transparent: true,
    opacity: 0.62,
    roughness: 0.25,
    metalness: 0.2,
    side: THREE.DoubleSide,
  });
  const motoRoof = new THREE.Mesh(new THREE.BoxGeometry(motoW + 0.6, 0.1, motoD + 0.6), canopyMat);
  motoRoof.position.set(motoCenterU, 2.95, motoCenterV);
  motoRoof.rotation.x = -0.07;
  motoRoof.castShadow = true;
  motoGroup.add(motoRoof);

  // Steel support columns + cross beams
  for (const cu of [motoCenterU - 8.2, motoCenterU, motoCenterU + 8.2]) {
    for (const cv of [motoCenterV - 3.6, motoCenterV + 3.6]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, cv < motoCenterV ? 2.75 : 3.1, 8), ironMat);
      col.position.set(cu, (cv < motoCenterV ? 2.75 : 3.1) / 2, cv);
      col.castShadow = true;
      motoGroup.add(col);
    }
    const truss = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, motoD), ironMat);
    truss.position.set(cu, 2.86, motoCenterV);
    truss.rotation.x = -0.07;
    motoGroup.add(truss);
  }

  // Under-canopy warm LED fixtures glowing at night
  const ledMat = new THREE.MeshStandardMaterial({
    color: '#fff6de',
    emissive: new THREE.Color('#ffd07f'),
    emissiveIntensity: 0.2,
  });
  lampGlobeMats.push(ledMat);
  for (const lu of [motoCenterU - 5.2, motoCenterU, motoCenterU + 5.2]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.16), ledMat);
    strip.position.set(lu, 2.82, motoCenterV);
    motoGroup.add(strip);
  }
  const motoLight = new THREE.PointLight('#ffcf7f', 0.0, 22, 1.4);
  motoLight.position.set(motoCenterU, 2.75, motoCenterV);
  motoGroup.add(motoLight);
  lampPointLights.push(motoLight);

  // Crisp hanging sign facing the main parking lot (-u / -v)
  const motoSignTex = createSignTexture('PARQUEADERO DE MOTOS', 'ZONA TRASERA · UNIDAD 6 · M1–M12', {
    width: 520,
    height: 112,
    bgColor: '#1f2b36',
    fgColor: '#f2ece1',
    accentColor: '#e5be3b',
    subColor: '#d9c6b8',
    maxAnisotropy,
  });
  const motoSignMat = new THREE.MeshStandardMaterial({ map: motoSignTex, roughness: 0.42 });
  const motoSignFront = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.15), motoSignMat);
  motoSignFront.position.set(motoCenterU - motoW / 2 - 0.12, 3.05, motoCenterV);
  motoSignFront.rotation.y = -Math.PI / 2;
  motoGroup.add(motoSignFront);
  const motoSignSide = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.15), motoSignMat);
  motoSignSide.position.set(motoCenterU, 3.05, motoCenterV - motoD / 2 - 0.12);
  motoSignSide.rotation.y = Math.PI;
  motoGroup.add(motoSignSide);

  // Detailed 3D Motorcycle builder
  const motoShadowMat = new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, depthWrite: false });
  const tireMat = new THREE.MeshStandardMaterial({ color: '#17191c', roughness: 0.88 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#c8cfd4', roughness: 0.25, metalness: 0.85 });
  const seatMat = new THREE.MeshStandardMaterial({ color: '#242426', roughness: 0.82 });

  function buildMotorcycle(tankColor) {
    const g = new THREE.Group();
    const tankMat = new THREE.MeshStandardMaterial({ color: tankColor, roughness: 0.34, metalness: 0.48 });

    const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.35), motoShadowMat);
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.095;
    g.add(sh);

    // Front & rear tires
    for (const tz of [-0.66, 0.66]) {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.075, 8, 16), tireMat);
      wheel.rotation.y = Math.PI / 2;
      wheel.position.set(0, 0.34, tz);
      wheel.castShadow = true;
      g.add(wheel);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.12, 8), chromeMat);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(0, 0.34, tz);
      g.add(hub);
    }

    // Engine block & frame
    const engine = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.56), ironMat);
    engine.position.set(0, 0.5, 0.0);
    g.add(engine);

    // Fuel tank & body fairing
    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.52), tankMat);
    tank.position.set(0, 0.82, 0.2);
    tank.castShadow = true;
    g.add(tank);

    // Seat
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.62), seatMat);
    seat.position.set(0, 0.78, -0.28);
    g.add(seat);

    // Front fork + handlebar + headlight
    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.68, 6), chromeMat);
    fork.position.set(0, 0.66, 0.55);
    fork.rotation.x = 0.28;
    g.add(fork);

    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.64, 6), ironMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 0.96, 0.44);
    g.add(bar);

    const headlight = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 8, 8),
      new THREE.MeshStandardMaterial({ color: '#fff3d4', emissive: new THREE.Color('#ffe09e'), emissiveIntensity: 0.35 })
    );
    headlight.position.set(0, 0.84, 0.64);
    g.add(headlight);

    const tailLight = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.06, 0.06),
      new THREE.MeshStandardMaterial({ color: '#d42c24', emissive: new THREE.Color('#b8201a'), emissiveIntensity: 0.4 })
    );
    tailLight.position.set(0, 0.79, -0.62);
    g.add(tailLight);

    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.78, 8), chromeMat);
    exhaust.rotation.x = Math.PI / 2 - 0.12;
    exhaust.position.set(0.2, 0.38, -0.35);
    g.add(exhaust);

    return g;
  }

  const motoColors = ['#b82924', '#1d5494', '#24272b', '#e6b825', '#d9d4cb', '#2f6d45', '#cc6228', '#3e444a'];
  for (let i = 0; i < 6; i++) {
    const mu = motoCenterU - motoW / 2 + 2.5 + i * 2.6;
    const mA = buildMotorcycle(motoColors[i % motoColors.length]);
    mA.position.set(mu, 0, motoCenterV - 1.9);
    mA.rotation.y = Math.PI;
    motoGroup.add(mA);

    const mB = buildMotorcycle(motoColors[(i + 3) % motoColors.length]);
    mB.position.set(mu, 0, motoCenterV + 2.0);
    motoGroup.add(mB);
  }
  siteGroup.add(motoGroup);

  // Opposite side of Cra. 78B is now built in detail by src/world/techoWestExpansion.js
  // (Techo Unidad 4, Parque de Techo, CAI de Techo, Unidad 5, Cra. 78f, Calle 26 Sur & SITP stops)

  // Realistic multi-part Car Builder with soft contact shadow underneath
  const shadowPlaneMat = new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, depthWrite: false });
  const plateMat = new THREE.MeshBasicMaterial({ color: '#e6b825' }); // Colombian yellow plate

  function buildCar(colorHex, { isBus = false, isTaxi = false } = {}) {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.34, metalness: 0.45 });
    const glassMat = new THREE.MeshStandardMaterial({ color: '#1f2b36', roughness: 0.14, metalness: 0.72 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: '#181a1d', roughness: 0.85 });

    if (isBus) {
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 10.2), shadowPlaneMat);
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = 0.03;
      g.add(sh);

      const hull = new THREE.Mesh(new THREE.BoxGeometry(2.45, 2.5, 8.8), bodyMat);
      hull.position.y = 1.62;
      hull.castShadow = true;
      g.add(hull);
      const winBand = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.05, 8.1), glassMat);
      winBand.position.y = 2.02;
      g.add(winBand);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.22, 8.82), new THREE.MeshStandardMaterial({ color: '#f2ece1' }));
      stripe.position.y = 1.05;
      g.add(stripe);
      for (const wz of [-2.8, 2.6]) {
        for (const wx of [-1.2, 1.2]) {
          const w = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 14), wheelMat);
          w.rotation.z = Math.PI / 2;
          w.position.set(wx, 0.45, wz);
          g.add(w);
        }
      }
      const hm = new THREE.MeshStandardMaterial({ color: '#fff3d4', emissive: new THREE.Color('#ffeaad'), emissiveIntensity: 0.3 });
      vehicleHeadlights.push(hm);
      for (const hx of [-0.78, 0.78]) {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.08), hm);
        hl.position.set(hx, 0.88, 4.42);
        g.add(hl);
      }
      return g;
    }

    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 5.0), shadowPlaneMat);
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.03;
    g.add(sh);

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.6, 4.0), bodyMat);
    chassis.position.y = 0.58;
    chassis.castShadow = true;
    g.add(chassis);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.56, 2.1), bodyMat);
    cabin.position.set(0, 1.12, -0.18);
    cabin.castShadow = true;
    g.add(cabin);

    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.44, 1.78), glassMat);
    glass.position.set(0, 1.12, -0.18);
    g.add(glass);

    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.14), plateMat);
    plate.position.set(0, 0.46, 2.01);
    g.add(plate);
    const plateB = plate.clone();
    plateB.position.z = -2.01;
    plateB.rotation.y = Math.PI;
    g.add(plateB);

    if (isTaxi) {
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.16, 0.18),
        new THREE.MeshStandardMaterial({ color: '#f2ece1', emissive: new THREE.Color('#ffda75'), emissiveIntensity: 0.5 })
      );
      sign.position.set(0, 1.48, -0.12);
      g.add(sign);
    }

    for (const wz of [-1.22, 1.2]) {
      for (const wx of [-0.88, 0.88]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.22, 12), wheelMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.31, wz);
        g.add(w);
      }
    }

    const hm = new THREE.MeshStandardMaterial({ color: '#fff4d6', emissive: new THREE.Color('#ffeaad'), emissiveIntensity: 0.15 });
    vehicleHeadlights.push(hm);
    for (const hx of [-0.6, 0.6]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.13, 0.06), hm);
      hl.position.set(hx, 0.6, 2.01);
      g.add(hl);
    }
    return g;
  }

  // ~22 parked cars inside Unidad 6 open lot + 3 cars right outside Portería (exact Street View Mar 2025!)
  const carColors = ['#b9b6ae', '#9c2620', '#2b323a', '#d8d4cc', '#274775', '#586168', '#c49d35', '#2c4c3e'];
  const insideCoords = [
    [-22.5, 20.8, 0], [-19.4, 20.8, Math.PI], [-16.3, 20.8, 0], [-13.2, 20.8, 0], [-10.1, 20.8, Math.PI],
    [-4.3, 20.8, 0], [-1.2, 20.8, Math.PI], [1.9, 20.8, 0], [5.0, 20.8, 0],
    [-22.5, 36.2, Math.PI], [-19.4, 36.2, 0], [-13.2, 36.2, Math.PI], [-10.1, 36.2, 0], [-7.0, 36.2, Math.PI],
    [-1.2, 36.2, 0], [1.9, 36.2, Math.PI], [5.0, 36.2, 0], [8.1, 36.2, Math.PI],
    [-24.2, 29.0, Math.PI / 2], [11.5, 28.5, -Math.PI / 2],
  ];
  insideCoords.forEach(([cu, cv, rot], idx) => {
    const c = buildCar(carColors[idx % carColors.length]);
    c.position.set(cu, 0, cv);
    c.rotation.y = rot;
    siteGroup.add(c);
  });

  // 3 Iconic apron cars right outside Portería (matches Mar 2025 Street View!)
  [
    [-34.6, 22.8, -Math.PI / 2 + 0.1, '#c4c0b8'], // silver hatchback near bollards
    [-34.8, 33.8, Math.PI / 2, '#b82a24'],        // red sedan
    [-34.8, 36.8, Math.PI / 2, '#b0b3b5'],        // silver sedan
  ].forEach(([cu, cv, rot, col]) => {
    const c = buildCar(col);
    c.position.set(cu, 0, cv);
    c.rotation.y = rot;
    siteGroup.add(c);
  });

  // Living Traffic on Cra. 78B, Av. Calle 3 & Cra. 78
  const bus78B = buildCar('#1c5ca1', { isBus: true });
  bus78B.userData.isDynamic = true;
  bus78B.position.set(-40.2, 0, -40);
  siteGroup.add(bus78B);

  const taxi78B = buildCar('#e8b525', { isTaxi: true });
  taxi78B.userData.isDynamic = true;
  taxi78B.position.set(-45.2, 0, 30);
  taxi78B.rotation.y = Math.PI;
  siteGroup.add(taxi78B);

  const busCalle3 = buildCar('#1c5ca1', { isBus: true });
  busCalle3.userData.isDynamic = true;
  busCalle3.position.set(-20, 0, -58.0);
  busCalle3.rotation.y = Math.PI / 2;
  siteGroup.add(busCalle3);

  const taxi78 = buildCar('#e8b525', { isTaxi: true });
  taxi78.userData.isDynamic = true;
  taxi78.position.set(47.2, 0, 12);
  taxi78.rotation.y = Math.PI;
  siteGroup.add(taxi78);

  // Organic Bogotá Trees (tapered trunks + layered foliage clusters)
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#564334', roughness: 0.95 });
  const leafMats = [
    new THREE.MeshStandardMaterial({ color: '#2b5537', roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ color: '#396942', roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ color: '#477644', roughness: 0.88 }),
  ];

  function addTree(u, v, scale = 1.0, seed = 0) {
    const g = new THREE.Group();
    g.position.set(u, 0, v);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * scale, 0.28 * scale, 3.1 * scale, 8), trunkMat);
    trunk.position.y = 1.55 * scale;
    trunk.castShadow = true;
    g.add(trunk);
    const puffs = [
      [0, 3.7, 0, 1.7],
      [0.95, 3.2, 0.55, 1.15],
      [-0.9, 3.3, -0.45, 1.2],
      [0.25, 4.7, -0.35, 1.1],
      [-0.45, 3.6, 0.9, 1.05],
    ];
    puffs.forEach(([ox, oy, oz, r], i) => {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r * scale, 1), leafMats[(seed + i) % leafMats.length]);
      m.position.set(ox * scale, oy * scale, oz * scale);
      m.scale.y = 0.8;
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
    });
    siteGroup.add(g);
  }

  const treePts = [
    [22, -31, 1.15], [27.5, -24.5, 1.0], [28.0, -37.0, 0.95], [18.5, -40.5, 0.9],
    [-12.8, 2.0, 0.8], [-12.8, -16.0, 0.85], [-12.8, -32.0, 0.82],
    [2.2, 4.0, 0.78], [2.2, -14.0, 0.85], [2.2, -30.0, 0.82],
    [18.2, -6.0, 0.8], [18.2, 10.0, 0.76],
    [-31.8, -12, 0.9], [-31.8, -30, 0.92], [-49.8, -18, 1.05], [-49.8, 14, 1.02],
  ];
  treePts.forEach(([u, v, s], idx) => addTree(u, v, s, idx));

  // Warm courtyard pedestrian lamps (keep clear of Bloque 1 stairs!)
  const lampPts = [
    [-26.5, 22.0, true], [-12.8, 12.0, true], [2.2, 12.0, true], [18.2, 12.0, false],
    [-12.8, -8.0, false], [2.2, -8.0, true], [18.2, -18.0, false],
    [24.5, -33.5, true], [-28.0, 31.0, true], [14.2, 31.8, false],
  ];
  lampPts.forEach(([u, v, hasLight]) => {
    const g = new THREE.Group();
    g.position.set(u, 0, v);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 4.2, 8), ironMat);
    pole.position.y = 2.1;
    pole.castShadow = true;
    g.add(pole);
    const lm = new THREE.MeshStandardMaterial({
      color: '#f2ead9',
      emissive: new THREE.Color('#ffcb75'),
      emissiveIntensity: 0.14,
      roughness: 0.28,
    });
    lampGlobeMats.push(lm);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), lm);
    globe.position.y = 4.35;
    g.add(globe);
    if (hasLight) {
      const pt = new THREE.PointLight('#ffc870', 0.0, 20, 1.45);
      pt.position.set(0, 4.2, 0);
      g.add(pt);
      lampPointLights.push(pt);
    }
    siteGroup.add(g);
  });

  // Gate open state
  let gateTargetOpen = false;
  let gateSlide = 0;

  function toggleGate() {
    gateTargetOpen = !gateTargetOpen;
    return gateTargetOpen;
  }

  function update(dt, elapsed, nightFactor, worldPlayerPos) {
    const pLocal = worldToLocal(worldPlayerPos.x, worldPlayerPos.z);
    const distToGate = Math.hypot(pLocal.u - (-29.5), pLocal.v - 24.4);
    const shouldOpen = gateTargetOpen || distToGate < 6.0;
    const target = shouldOpen ? 1.0 : 0.0;
    gateSlide += (target - gateSlide) * Math.min(1, dt * 3.8);
    gateLeafLeft.position.z = -2.35 - gateSlide * 3.8;
    gateLeafRight.position.z = 2.35 + gateSlide * 3.8;

    // Living traffic motion
    bus78B.position.z += dt * 7.2;
    if (bus78B.position.z > 135) bus78B.position.z = -105;

    taxi78B.position.z -= dt * 11.2;
    if (taxi78B.position.z < -105) taxi78B.position.z = 135;

    busCalle3.position.x += dt * 8.5;
    if (busCalle3.position.x > 105) busCalle3.position.x = -105;

    taxi78.position.z -= dt * 10.5;
    if (taxi78.position.z < -105) taxi78.position.z = 135;

    // Night illumination
    for (const mat of lampGlobeMats) mat.emissiveIntensity = 0.14 + nightFactor * 1.4;
    for (const pt of lampPointLights) pt.intensity = nightFactor * 3.6;
    for (const hm of vehicleHeadlights) hm.emissiveIntensity = 0.2 + nightFactor * 2.1;
  }

  return {
    colliders,
    clickableMeshes,
    toggleGate,
    isGateOpen: () => gateTargetOpen,
    update,
  };
}
