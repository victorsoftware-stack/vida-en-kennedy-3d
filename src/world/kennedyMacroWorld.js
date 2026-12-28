import * as THREE from 'three';
import kennedyBarriosData from '../data/kennedyBarrios.json';
import {
  createAvenueRoadPBR,
  createBogotaRoofPBR,
  createEternitRoofTexture,
  createGrassTexture,
  createKennedyFacadePBR,
  createSidewalkLosetaPBR,
  createSignTexture,
} from './textures.js';

export const KENNEDY_BOUNDS = {
  minU: -460, // Río Bogotá (West)
  maxU: 340,  // Av. Boyacá / Cra. 68 (East)
  minV: -360, // Río Fucha / Calle 13 (North)
  maxV: 380,  // Río Tunjuelo / Autopista Sur (South)
};

export function buildKennedyMacroWorld(siteGroup, maxAnisotropy = 8) {
  const avePbr = createAvenueRoadPBR(maxAnisotropy, { withCycleLane: true });
  const grassMap = createGrassTexture(maxAnisotropy);
  const losetaPbr = createSidewalkLosetaPBR(maxAnisotropy);
  const eternitTex = createEternitRoofTexture(maxAnisotropy);
  const roofPbr = createBogotaRoofPBR('concrete', maxAnisotropy);

  const makeAvenueMat = (repY) => {
    const m = avePbr.map.clone();
    const b = avePbr.bumpMap.clone();
    const r = avePbr.roughnessMap.clone();
    m.repeat.set(1, repY);
    b.repeat.set(1, repY);
    r.repeat.set(1, repY);
    m.needsUpdate = true;
    b.needsUpdate = true;
    r.needsUpdate = true;
    return new THREE.MeshStandardMaterial({
      map: m,
      bumpMap: b,
      bumpScale: 0.035,
      roughnessMap: r,
      roughness: 0.92,
      metalness: 0.05,
    });
  };

  const aveMatEW = makeAvenueMat(26);
  const aveMatNS = makeAvenueMat(24);

  const riverMat = new THREE.MeshStandardMaterial({
    color: '#2c5b6e',
    roughness: 0.22,
    metalness: 0.35,
  });
  const parkMat = new THREE.MeshStandardMaterial({ map: grassMap, roughness: 0.96 });
  const medianGrassMat = new THREE.MeshStandardMaterial({ color: '#3f6e38', roughness: 0.94 });
  const redTmMat = new THREE.MeshStandardMaterial({ color: '#c9231d', roughness: 0.42, metalness: 0.14 });
  const steelMat = new THREE.MeshStandardMaterial({ color: '#454d56', roughness: 0.42, metalness: 0.72 });
  const bridgeBlueMat = new THREE.MeshStandardMaterial({ color: '#2b5580', roughness: 0.48, metalness: 0.58 });
  const tmGlassMat = new THREE.MeshStandardMaterial({
    color: '#6ca2c4',
    roughness: 0.14,
    metalness: 0.48,
    transparent: true,
    opacity: 0.62,
  });
  const tmLightStripMat = new THREE.MeshStandardMaterial({
    color: '#fff4dc',
    emissive: new THREE.Color('#ffd480'),
    emissiveIntensity: 0.2,
    roughness: 0.3,
  });
  const highwayLampGlowMat = new THREE.MeshStandardMaterial({
    color: '#fff6de',
    emissive: new THREE.Color('#ffcb74'),
    emissiveIntensity: 0.15,
    roughness: 0.25,
  });

  const whiteMat = new THREE.MeshStandardMaterial({ color: '#eae6de', roughness: 0.78 });
  const concreteMat = new THREE.MeshStandardMaterial({
    map: losetaPbr.map,
    bumpMap: losetaPbr.bumpMap,
    bumpScale: 0.03,
    roughnessMap: losetaPbr.roughnessMap,
    roughness: 0.88,
  });
  const eternitMat = new THREE.MeshStandardMaterial({
    map: eternitTex.map,
    bumpMap: eternitTex.bumpMap,
    bumpScale: 0.045,
    roughness: 0.9,
  });
  const darkRoofMat = new THREE.MeshStandardMaterial({
    map: roofPbr.map,
    bumpMap: roofPbr.bumpMap,
    bumpScale: 0.035,
    color: '#5a5f66',
    roughness: 0.88,
  });

  // Shared PBR facade materials for macro barrios & iconic landmarks (with night glow)
  const facadeMatsByFamily = {};
  const facadeFamilies = ['ladrillo', 'crema', 'arena', 'terracota', 'comercio'];
  for (const fam of facadeFamilies) {
    const pbr = createKennedyFacadePBR(fam, maxAnisotropy);
    facadeMatsByFamily[fam] = new THREE.MeshStandardMaterial({
      map: pbr.map,
      bumpMap: pbr.bumpMap,
      bumpScale: 0.045,
      roughnessMap: pbr.roughnessMap,
      roughness: 0.86,
      metalness: fam === 'arena' ? 0.24 : 0.06,
      emissive: new THREE.Color('#ffca78'),
      emissiveMap: pbr.emissiveMap,
      emissiveIntensity: 0.05,
    });
  }

  // Macro base plane spanning all of Localidad de Kennedy
  const macroGround = new THREE.Mesh(new THREE.PlaneGeometry(1100, 1050), parkMat);
  macroGround.rotation.x = -Math.PI / 2;
  macroGround.position.set(-60, -0.06, 10);
  macroGround.receiveShadow = true;
  siteGroup.add(macroGround);

  // =========================================================================
  // MAJOR ARTERIAL AVENUES OF KENNEDY (PBR Asphalt + Markings + Ciclorruta)
  // Positioned at y=0.004/0.006: above outer savanna grass (-0.02), below Techo streets (+0.012)
  // =========================================================================
  const addAvenueEW = (u, v, lengthU, widthV) => {
    const road = new THREE.Mesh(new THREE.PlaneGeometry(widthV, lengthU), aveMatEW);
    road.rotation.x = -Math.PI / 2;
    road.rotation.z = Math.PI / 2;
    road.position.set(u, 0.004, v);
    road.receiveShadow = true;
    siteGroup.add(road);
  };

  const addAvenueNS = (u, v, widthU, lengthV) => {
    const road = new THREE.Mesh(new THREE.PlaneGeometry(widthU, lengthV), aveMatNS);
    road.rotation.x = -Math.PI / 2;
    road.position.set(u, 0.006, v);
    road.receiveShadow = true;
    siteGroup.add(road);
  };

  addAvenueEW(-60, -185, 820, 24); // Av. de las Américas
  addAvenueEW(-60, 205, 820, 22);  // Av. Primero de Mayo
  addAvenueNS(-335, 10, 24, 760);  // Av. Ciudad de Cali
  addAvenueNS(310, 10, 26, 760);   // Av. Boyacá

  // =========================================================================
  // GREEN CURBED MEDIANS + AVENUE TREES + DOUBLE-ARM HIGHWAY LAMPS (Instanced)
  // =========================================================================
  const medianTreePts = [];
  const medianLampPts = [];

  const addMedianSegmentEW = (u1, u2, v) => {
    const len = u2 - u1;
    if (len < 12) return;
    const cu = (u1 + u2) / 2;
    const curb = new THREE.Mesh(new THREE.BoxGeometry(len, 0.22, 2.5), concreteMat);
    curb.position.set(cu, 0.11, v);
    curb.receiveShadow = true;
    siteGroup.add(curb);

    const strip = new THREE.Mesh(new THREE.BoxGeometry(len - 0.6, 0.26, 1.9), medianGrassMat);
    strip.position.set(cu, 0.13, v);
    siteGroup.add(strip);

    for (let u = u1 + 10; u <= u2 - 10; u += 22) {
      medianTreePts.push([u, v]);
    }
    for (let u = u1 + 20; u <= u2 - 14; u += 38) {
      medianLampPts.push([u, v, true]);
    }
  };

  const addMedianSegmentNS = (v1, v2, u) => {
    const len = v2 - v1;
    if (len < 12) return;
    const cv = (v1 + v2) / 2;
    const curb = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.22, len), concreteMat);
    curb.position.set(u, 0.11, cv);
    curb.receiveShadow = true;
    siteGroup.add(curb);

    const strip = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.26, len - 0.6), medianGrassMat);
    strip.position.set(u, 0.13, cv);
    siteGroup.add(strip);

    for (let v = v1 + 10; v <= v2 - 10; v += 24) {
      medianTreePts.push([u, v]);
    }
    for (let v = v1 + 22; v <= v2 - 14; v += 40) {
      medianLampPts.push([u, v, false]);
    }
  };

  // Av. de las Américas medians (clear of Ciudad de Cali, Banderas, Monumento, Cra. 78B, Mandalay, Boyacá)
  addMedianSegmentEW(-445, -355, -185);
  addMedianSegmentEW(-315, -186, -185);
  addMedianSegmentEW(-26, 82, -185);
  addMedianSegmentEW(160, 290, -185);

  // Av. Primero de Mayo medians (clear of Ciudad de Cali, Metro Línea 1 work zones, Cra. 78B, Hospital bridge, Boyacá)
  addMedianSegmentEW(-445, -355, 205);
  addMedianSegmentEW(-315, -222, 205);
  addMedianSegmentEW(186, 290, 205);

  // Av. Ciudad de Cali medians (clear of Américas, Biblioteca Tintal station/bridge, 1.º de Mayo)
  addMedianSegmentNS(-350, -205, -335);
  addMedianSegmentNS(-165, -78, -335);
  addMedianSegmentNS(22, 185, -335);
  addMedianSegmentNS(225, 365, -335);

  // Av. Boyacá medians (clear of Américas & 1.º de Mayo)
  addMedianSegmentNS(-350, -205, 310);
  addMedianSegmentNS(-165, 185, 310);
  addMedianSegmentNS(225, 365, 310);

  const dummy = new THREE.Object3D();

  // Instanced median trees (trunks + lush Andean crowns = 2 draw calls)
  const trunkInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.18, 0.26, 2.8, 7),
    new THREE.MeshStandardMaterial({ color: '#5c4632', roughness: 0.92 }),
    medianTreePts.length
  );
  const crownInst = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1.75, 0),
    new THREE.MeshStandardMaterial({ color: '#2f6d3a', roughness: 0.88 }),
    medianTreePts.length
  );
  medianTreePts.forEach(([u, v], idx) => {
    const scale = 0.85 + ((idx * 17) % 10) * 0.04;
    dummy.position.set(u, 1.55 * scale, v);
    dummy.rotation.set(0, idx * 0.9, 0);
    dummy.scale.set(scale, scale, scale);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(u, 3.65 * scale, v);
    dummy.scale.set(scale * 1.05, scale * 1.15, scale * 1.05);
    dummy.updateMatrix();
    crownInst.setMatrixAt(idx, dummy.matrix);
  });
  [trunkInst, crownInst].forEach((m) => {
    m.matrixAutoUpdate = false;
    m.updateMatrix();
    siteGroup.add(m);
  });

  // Instanced Bogotá double-arm highway streetlamps (3 draw calls total!)
  const hPoleInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.1, 0.14, 8.8, 7),
    steelMat,
    medianLampPts.length
  );
  const hArmInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(3.8, 0.12, 0.12),
    steelMat,
    medianLampPts.length
  );
  const hBulbInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.65, 0.14, 0.28),
    highwayLampGlowMat,
    medianLampPts.length * 2
  );
  hBulbInst.userData.isDynamic = true;

  medianLampPts.forEach(([u, v, isEW], idx) => {
    const armRot = isEW ? Math.PI / 2 : 0; // arms reach across perpendicular carriageway lanes
    dummy.position.set(u, 4.5, v);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    hPoleInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(u, 8.85, v);
    dummy.rotation.set(0, armRot, 0);
    dummy.updateMatrix();
    hArmInst.setMatrixAt(idx, dummy.matrix);

    for (let k = 0; k < 2; k++) {
      const off = k === 0 ? -1.75 : 1.75;
      dummy.position.set(isEW ? u : u + off, 8.74, isEW ? v + off : v);
      dummy.rotation.set(0, armRot, 0);
      dummy.updateMatrix();
      hBulbInst.setMatrixAt(idx * 2 + k, dummy.matrix);
    }
  });
  [hPoleInst, hArmInst, hBulbInst].forEach((m) => {
    m.matrixAutoUpdate = false;
    m.updateMatrix();
    siteGroup.add(m);
  });

  // =========================================================================
  // NATURAL & URBAN BOUNDARIES ("LAS LIMITANTES" DE KENNEDY)
  // =========================================================================
  const rioBogota = new THREE.Mesh(new THREE.PlaneGeometry(36, 820), riverMat);
  rioBogota.rotation.x = -Math.PI / 2;
  rioBogota.position.set(KENNEDY_BOUNDS.minU - 18, -0.015, 10);
  siteGroup.add(rioBogota);

  const rioFucha = new THREE.Mesh(new THREE.PlaneGeometry(860, 26), riverMat);
  rioFucha.rotation.x = -Math.PI / 2;
  rioFucha.position.set(-60, -0.015, KENNEDY_BOUNDS.minV - 12);
  siteGroup.add(rioFucha);

  const rioTunjuelo = new THREE.Mesh(new THREE.PlaneGeometry(860, 30), riverMat);
  rioTunjuelo.rotation.x = -Math.PI / 2;
  rioTunjuelo.position.set(-60, -0.015, KENNEDY_BOUNDS.maxV + 14);
  siteGroup.add(rioTunjuelo);

  const limitMat = new THREE.MeshBasicMaterial({ color: '#e5be3b', opacity: 0.72, transparent: true });
  const borderLines = [
    [KENNEDY_BOUNDS.minU, KENNEDY_BOUNDS.minV, KENNEDY_BOUNDS.maxU, KENNEDY_BOUNDS.minV],
    [KENNEDY_BOUNDS.minU, KENNEDY_BOUNDS.maxV, KENNEDY_BOUNDS.maxU, KENNEDY_BOUNDS.maxV],
    [KENNEDY_BOUNDS.minU, KENNEDY_BOUNDS.minV, KENNEDY_BOUNDS.minU, KENNEDY_BOUNDS.maxV],
    [KENNEDY_BOUNDS.maxU, KENNEDY_BOUNDS.minV, KENNEDY_BOUNDS.maxU, KENNEDY_BOUNDS.maxV],
  ];
  borderLines.forEach(([u1, v1, u2, v2]) => {
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(u1, 0.8, v1),
      new THREE.Vector3(u2, 0.8, v2),
    ]);
    siteGroup.add(new THREE.Line(geo, limitMat));
  });

  // =========================================================================
  // REUSABLE ARCHITECTURAL BUILDERS: TRANSMILENIO STATIONS & IDU BRIDGES
  // =========================================================================
  function createTwoSidedSign(tex, width, height) {
    const grp = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide });
    const geo = new THREE.PlaneGeometry(width, height);
    const front = new THREE.Mesh(geo, mat);
    front.position.z = 0.08;
    grp.add(front);
    const back = new THREE.Mesh(geo, mat);
    back.position.z = -0.08;
    back.rotation.y = Math.PI;
    grp.add(back);
    return grp;
  }

  function addLandmarkSign(title, sub, u, v, y, bgColor, fgColor = '#ffffff') {
    const tex = createSignTexture(title, sub, {
      width: 480,
      height: 108,
      bgColor,
      fgColor,
      accentColor: '#f2c12e',
      subColor: '#e6e6e6',
      maxAnisotropy,
    });
    const sign = createTwoSidedSign(tex, 34, 7.6);
    sign.position.set(u, y, v);
    siteGroup.add(sign);
  }

  function buildTransMilenioStation({ name, sub, u, v, length = 60, rotY = 0 }) {
    const g = new THREE.Group();
    g.position.set(u, 0, v);
    g.rotation.y = rotY;

    // Elevated concrete boarding platform
    const plat = new THREE.Mesh(new THREE.BoxGeometry(length, 1.05, 8.4), concreteMat);
    plat.position.y = 0.525;
    plat.receiveShadow = true;
    g.add(plat);

    // Translucent glass wagon enclosure + red TransMilenio sliding doors
    const glass = new THREE.Mesh(new THREE.BoxGeometry(length - 2.4, 3.4, 7.4), tmGlassMat);
    glass.position.y = 2.75;
    g.add(glass);

    // Rhythmic steel truss portals (cerchas metálicas) + sliding red doors
    const trussCount = Math.floor(length / 7.5);
    const step = (length - 4) / Math.max(1, trussCount);
    for (let i = 0; i <= trussCount; i++) {
      const lx = -length / 2 + 2 + i * step;
      for (const lz of [-3.95, 3.95]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.9, 0.28), steelMat);
        col.position.set(lx, 3.4, lz);
        g.add(col);
      }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 8.6), steelMat);
      beam.position.set(lx, 5.75, 0);
      g.add(beam);

      // Red TransMilenio boarding door header between bays
      if (i < trussCount) {
        for (const lz of [-3.78, 3.78]) {
          const doorTrim = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.32, 0.16), redTmMat);
          doorTrim.position.set(lx + step / 2, 3.65, lz);
          g.add(doorTrim);
        }
      }
    }

    // Iconic red TransMilenio roof fascia + overhanging metallic canopy
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(length + 1.4, 0.95, 9.2), redTmMat);
    fascia.position.y = 5.65;
    g.add(fascia);

    const canopy = new THREE.Mesh(new THREE.BoxGeometry(length + 2.4, 0.42, 10.6), darkRoofMat);
    canopy.position.y = 6.32;
    g.add(canopy);

    // Warm interior illuminated ceiling strip (lights up station at night!)
    const lightStrip = new THREE.Mesh(new THREE.BoxGeometry(length - 4, 0.2, 1.4), tmLightStripMat);
    lightStrip.position.y = 4.95;
    lightStrip.userData.isDynamic = true;
    g.add(lightStrip);

    // Station nameplate fascia sign on both sides
    const stTex = createSignTexture(name, sub, {
      width: 440,
      height: 82,
      bgColor: '#b81d18',
      fgColor: '#ffffff',
      accentColor: '#f5c724',
      subColor: '#ffe79e',
      maxAnisotropy,
    });
    const stSignMat = new THREE.MeshStandardMaterial({
      map: stTex,
      emissiveMap: stTex,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.25,
      roughness: 0.35,
    });
    for (const side of [-1, 1]) {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.2), stSignMat);
      s.position.set(0, 5.68, side * 4.66);
      if (side === -1) s.rotation.y = Math.PI;
      s.userData.isDynamic = true;
      g.add(s);
    }

    siteGroup.add(g);
    addLandmarkSign(name, sub, u, v, 14.5, '#b81d18');
  }

  function buildIdUPedestrianBridge({ u, v, span = 28, rotY = 0 }) {
    const g = new THREE.Group();
    g.position.set(u, 0, v);
    g.rotation.y = rotY;

    const deckY = 5.9;
    // Deck slab spanning the avenue along local Z
    const deck = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.45, span), concreteMat);
    deck.position.y = deckY;
    deck.castShadow = true;
    g.add(deck);

    // Iconic Bogotá blue/steel side trusses & guardrails
    for (const sx of [-1.62, 1.62]) {
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, span), bridgeBlueMat);
      topRail.position.set(sx, deckY + 1.85, 0);
      g.add(topRail);

      const midRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, span), bridgeBlueMat);
      midRail.position.set(sx, deckY + 0.95, 0);
      g.add(midRail);

      for (let z = -span / 2; z <= span / 2; z += 3.5) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.9, 0.16), steelMat);
        strut.position.set(sx, deckY + 0.95, z);
        g.add(strut);
      }
    }

    // Support piers & properly pitched parallel pedestrian access ramps along sidewalk (local X)
    const rampLen = 15.0;
    const rampSlope = Math.atan2(deckY, 13.8);
    for (const endSign of [-1, 1]) {
      const ez = endSign * (span / 2 - 0.8);
      for (const sx of [-1.3, 1.3]) {
        const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, deckY, 8), concreteMat);
        pier.position.set(sx, deckY / 2, ez);
        g.add(pier);
      }
      const landing = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.42, 3.2), concreteMat);
      landing.position.set(0, deckY, endSign * (span / 2 + 1.1));
      g.add(landing);

      // Sloping concrete ramp pitching smoothly down from landing to sidewalk ground
      const rampX = endSign * 8.6;
      const rampZ = endSign * (span / 2 + 1.2);
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(rampLen, 0.36, 2.4), concreteMat);
      ramp.position.set(rampX, deckY / 2, rampZ);
      ramp.rotation.z = -endSign * rampSlope;
      g.add(ramp);

      // Blue steel handrail along outer side of ramp
      for (const rz of [-1.12, 1.12]) {
        const rRail = new THREE.Mesh(new THREE.BoxGeometry(rampLen, 0.14, 0.12), bridgeBlueMat);
        rRail.position.set(rampX, deckY / 2 + 1.05, rampZ + rz);
        rRail.rotation.z = -endSign * rampSlope;
        g.add(rRail);
      }

      // Mid support column beneath ramp
      const midPier = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, deckY / 2, 8), concreteMat);
      midPier.position.set(rampX, deckY / 4, rampZ);
      g.add(midPier);
    }

    siteGroup.add(g);
  }

  // Iconic Monumento a las Banderas (Alonso Neira Martínez, 1948 — Av. de las Américas roundabout)
  function buildMonumentoBanderas(u, v) {
    const g = new THREE.Group();
    g.position.set(u, 0, v);

    const plazaBase = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 12.2, 0.55, 24), concreteMat);
    plazaBase.position.y = 0.275;
    plazaBase.receiveShadow = true;
    g.add(plazaBase);

    const innerStep = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.8, 0.45, 24), whiteMat);
    innerStep.position.y = 0.72;
    g.add(innerStep);

    // Central limestone obelisk pedestal
    const centerPillar = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.45, 9.5, 8), whiteMat);
    centerPillar.position.y = 5.5;
    g.add(centerPillar);

    // 10 commemorative stone columns + flagpoles + colorful Pan-American/Colombian flags
    const flagColors = ['#f5c724', '#1d56a8', '#c8241d', '#2c8a4b', '#f5c724'];
    const colCount = 10;
    for (let i = 0; i < colCount; i++) {
      const a = (i / colCount) * Math.PI * 2;
      const r = 6.0;
      const cx = Math.cos(a) * r;
      const cz = Math.sin(a) * r;

      const stoneCol = new THREE.Mesh(new THREE.BoxGeometry(0.75, 5.2, 0.75), whiteMat);
      stoneCol.position.set(cx, 3.3, cz);
      g.add(stoneCol);

      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 5.0, 6), steelMat);
      mast.position.set(cx, 8.2, cz);
      g.add(mast);

      const flag = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.85, 0.06),
        new THREE.MeshStandardMaterial({ color: flagColors[i % flagColors.length], roughness: 0.65 })
      );
      flag.position.set(cx + Math.cos(a) * 0.72, 10.1, cz + Math.sin(a) * 0.72);
      flag.rotation.y = -a;
      g.add(flag);
    }

    // Subtle illuminated ring accent on monument pedestal at night
    const ringGlow = new THREE.Mesh(new THREE.TorusGeometry(7.3, 0.14, 6, 28), tmLightStripMat);
    ringGlow.rotation.x = Math.PI / 2;
    ringGlow.position.y = 0.96;
    ringGlow.userData.isDynamic = true;
    g.add(ringGlow);

    siteGroup.add(g);
    addLandmarkSign('MONUMENTO A LAS BANDERAS', 'GLORIETA AV. DE LAS AMÉRICAS', u, v, 15.8, '#1e3a5f');
  }

  // =========================================================================
  // 3 DETAILED TRANSMILENIO STATIONS + 3 IDU PEDESTRIAN BRIDGES + BANDERAS MONUMENT
  // =========================================================================
  buildTransMilenioStation({
    name: 'ESTACIÓN BANDERAS',
    sub: 'TRANSMILENIO · TRONCAL F AMÉRICAS',
    u: -140,
    v: -185,
    length: 68,
    rotY: 0,
  });

  buildMonumentoBanderas(-66, -185);

  buildTransMilenioStation({
    name: 'ESTACIÓN MANDALAY',
    sub: 'TRANSMILENIO · AV. DE LAS AMÉRICAS',
    u: 120,
    v: -185,
    length: 54,
    rotY: 0,
  });

  buildTransMilenioStation({
    name: 'ESTACIÓN BIBLIOTECA TINTAL',
    sub: 'TRANSMILENIO · AV. CIUDAD DE CALI',
    u: -335,
    v: -40,
    length: 54,
    rotY: Math.PI / 2,
  });

  // 3 iconic Bogotá steel pedestrian bridges (IDU)
  buildIdUPedestrianBridge({ u: -94, v: -185, span: 28, rotY: 0 });           // Av. Américas / Banderas
  buildIdUPedestrianBridge({ u: -15, v: 205, span: 26, rotY: 0 });            // Av. 1.º de Mayo / Hospital
  buildIdUPedestrianBridge({ u: -335, v: 4, span: 28, rotY: Math.PI / 2 });   // Av. Ciudad de Cali / Tintal

  // =========================================================================
  // ICONIC KENNEDY LANDMARKS (Upgraded PBR Facades & Roofs)
  // =========================================================================
  // Estadio Metropolitano de Techo (NE)
  const estadio = new THREE.Group();
  estadio.position.set(140, 0, -245);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(42, 46, 14, 24, 1, true), concreteMat);
  bowl.position.y = 7;
  bowl.scale.set(1.25, 1, 0.92);
  estadio.add(bowl);
  const pitch = new THREE.Mesh(
    new THREE.PlaneGeometry(66, 46),
    new THREE.MeshStandardMaterial({ color: '#2b7a3d', roughness: 0.92 })
  );
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.y = 0.25;
  estadio.add(pitch);
  siteGroup.add(estadio);
  addLandmarkSign('ESTADIO DE TECHO', 'METROPOLITANO · KENNEDY', 140, -245, 24, '#1b4770');

  // Mundo Aventura / Plaza de las Américas (SE)
  const mundo = new THREE.Group();
  mundo.position.set(220, 0, -90);
  const mBase = new THREE.Mesh(new THREE.BoxGeometry(58, 10, 48), facadeMatsByFamily.comercio);
  mBase.position.y = 5;
  mundo.add(mBase);
  const mRoof = new THREE.Mesh(new THREE.BoxGeometry(59, 0.8, 49), darkRoofMat);
  mRoof.position.y = 10.4;
  mundo.add(mRoof);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(16, 1.2, 8, 24), whiteMat);
  wheel.position.set(0, 21, -14);
  mundo.add(wheel);
  siteGroup.add(mundo);
  addLandmarkSign('MUNDO AVENTURA', 'PLAZA DE LAS AMÉRICAS', 220, -90, 32, '#1f4e8c');

  // Corabastos (SW wholesale market — corrugated Eternit industrial warehouses)
  const cora = new THREE.Group();
  cora.position.set(-220, 0, 285);
  for (let i = 0; i < 3; i++) {
    const bodega = new THREE.Mesh(new THREE.BoxGeometry(72, 9.5, 22), facadeMatsByFamily.terracota);
    bodega.position.set(0, 4.75, (i - 1) * 32);
    cora.add(bodega);
    const bTop = new THREE.Mesh(new THREE.BoxGeometry(73, 0.8, 23), eternitMat);
    bTop.position.set(0, 9.9, (i - 1) * 32);
    cora.add(bTop);
  }
  siteGroup.add(cora);
  addLandmarkSign('CORABASTOS', 'CENTRAL DE ABASTOS · KENNEDY', -220, 285, 22, '#2d6a3e');

  // Hospital de Kennedy (South — modern concrete & glass tower)
  const hosp = new THREE.Group();
  hosp.position.set(-15, 0, 275);
  const hTower = new THREE.Mesh(new THREE.BoxGeometry(46, 22, 26), facadeMatsByFamily.arena);
  hTower.position.y = 11;
  hosp.add(hTower);
  const hRoof = new THREE.Mesh(new THREE.BoxGeometry(47, 0.8, 27), darkRoofMat);
  hRoof.position.y = 22.4;
  hosp.add(hRoof);
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(3.2, 9, 0.8), redTmMat);
  crossV.position.set(0, 14, -13.4);
  hosp.add(crossV);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(9, 3.2, 0.8), redTmMat);
  crossH.position.set(0, 14, -13.4);
  hosp.add(crossH);
  siteGroup.add(hosp);
  addLandmarkSign('HOSPITAL DE KENNEDY', 'OCCIDENTE · AV. 1.º DE MAYO', -15, 275, 32, '#205b8a');

  // Biblioteca El Tintal (West across Av. Ciudad de Cali)
  const tintal = new THREE.Group();
  tintal.position.set(-395, 0, -40);
  const tHall = new THREE.Mesh(new THREE.BoxGeometry(38, 12, 54), facadeMatsByFamily.arena);
  tHall.position.y = 6;
  tintal.add(tHall);
  const tRoof = new THREE.Mesh(new THREE.BoxGeometry(40, 1.2, 56), darkRoofMat);
  tRoof.position.y = 12.6;
  tintal.add(tRoof);
  siteGroup.add(tintal);
  addLandmarkSign('BIBLIOTECA EL TINTAL', 'AV. CIUDAD DE CALI', -395, -40, 24, '#3a4a5c');

  // =========================================================================
  // BARRIOS DE LAS 12 UPZ DE KENNEDY (Instanced PBR Facade Clusters + Roofs)
  // =========================================================================
  const KENNEDY_BARRIOS = [
    // UPZ 44 Américas
    { name: 'Banderas', upz: 'Américas', u: -80, v: -235, fam: 'comercio' },
    { name: 'Villa Alsacia', upz: 'Américas', u: 45, v: -295, fam: 'arena' },
    { name: 'Marsella', upz: 'Américas', u: 210, v: -255, fam: 'ladrillo' },
    { name: 'Lusitania', upz: 'Américas', u: 255, v: -218, fam: 'crema' },
    // UPZ 45 Carvajal
    { name: 'Carvajal', upz: 'Carvajal', u: 235, v: 40, fam: 'terracota' },
    { name: 'Alquería', upz: 'Carvajal', u: 250, v: 135, fam: 'comercio' },
    { name: 'Tejar', upz: 'Carvajal', u: 215, v: 175, fam: 'ladrillo' },
    { name: 'Provivienda Oriental', upz: 'Carvajal', u: 195, v: 105, fam: 'crema' },
    // UPZ 46 Castilla
    { name: 'Castilla', upz: 'Castilla', u: -210, v: -275, fam: 'ladrillo' },
    { name: 'Bavaria', upz: 'Castilla', u: -95, v: -310, fam: 'arena' },
    { name: 'San José Occidental', upz: 'Castilla', u: -285, v: -245, fam: 'terracota' },
    { name: 'Vergel', upz: 'Castilla', u: -245, v: -218, fam: 'crema' },
    // UPZ 47 Kennedy Central
    { name: 'Kennedy Central', upz: 'Kennedy Central', u: -15, v: 172, fam: 'comercio' },
    { name: 'Ciudad Kennedy Norte', upz: 'Kennedy Central', u: -195, v: -115, fam: 'crema' },
    { name: 'Ciudad Kennedy Sur', upz: 'Kennedy Central', u: -125, v: 172, fam: 'ladrillo' },
    { name: 'Supermercado Kennedy', upz: 'Kennedy Central', u: 45, v: 155, fam: 'comercio' },
    // UPZ 48 Timiza
    { name: 'Timiza', upz: 'Timiza', u: 120, v: 265, fam: 'ladrillo' },
    { name: 'Boita', upz: 'Timiza', u: 195, v: 255, fam: 'crema' },
    { name: 'Catalina', upz: 'Timiza', u: 75, v: 315, fam: 'terracota' },
    { name: 'Palenque', upz: 'Timiza', u: 145, v: 330, fam: 'ladrillo' },
    // UPZ 78 Tintal Norte
    { name: 'Tintal Norte', upz: 'Tintal Norte', u: -395, v: -225, fam: 'arena' },
    { name: 'El Tintal', upz: 'Tintal Norte', u: -395, v: -120, fam: 'arena' },
    { name: 'San Cayetano', upz: 'Tintal Norte', u: -400, v: -290, fam: 'ladrillo' },
    // UPZ 79 Calandaima
    { name: 'Calandaima', upz: 'Calandaima', u: -395, v: 65, fam: 'crema' },
    { name: 'Patio Bonito I', upz: 'Calandaima', u: -395, v: 155, fam: 'terracota' },
    { name: 'Tierra Buena', upz: 'Calandaima', u: -405, v: 235, fam: 'arena' },
    // UPZ 80 Corabastos
    { name: 'María Paz', upz: 'Corabastos', u: -280, v: 245, fam: 'comercio' },
    { name: 'El Amparo', upz: 'Corabastos', u: -275, v: 325, fam: 'terracota' },
    { name: 'Llano Grande', upz: 'Corabastos', u: -155, v: 325, fam: 'terracota' },
    // UPZ 81 Gran Britalia
    { name: 'Gran Britalia', upz: 'Gran Britalia', u: -65, v: 335, fam: 'terracota' },
    { name: 'Alfonso López', upz: 'Gran Britalia', u: 5, v: 335, fam: 'crema' },
    // UPZ 82 Patio Bonito
    { name: 'Patio Bonito II', upz: 'Patio Bonito', u: -355, v: 300, fam: 'terracota' },
    { name: 'Las Acacias', upz: 'Patio Bonito', u: -410, v: 325, fam: 'crema' },
    // UPZ 83 Las Margaritas
    { name: 'Las Margaritas', upz: 'Las Margaritas', u: -365, v: 234, fam: 'terracota' },
    // UPZ 113 Bavaria
    { name: 'Hipotecho', upz: 'Bavaria', u: 45, v: -220, fam: 'comercio' },
    { name: 'Mandalay Occidental', upz: 'Bavaria', u: 165, v: -150, fam: 'ladrillo' },
    { name: 'Villa Adriana', upz: 'Bavaria', u: 120, v: -222, fam: 'arena' },
  ];

  const macroBuckets = { ladrillo: [], crema: [], arena: [], terracota: [], comercio: [] };
  const macroRoofs = [];

  const overlapsUrbanizacionOrAvenue = (px, pz, sx, sz) => {
    // Keep clear of the 4 arterial avenues (Av. Américas v=-185, 1.º de Mayo v=205, Ciudad de Cali u=-335, Boyacá u=310)
    if (
      Math.abs(pz + 185) < 16 + sz / 2 ||
      Math.abs(pz - 205) < 15 + sz / 2 ||
      Math.abs(px + 335) < 15 + sx / 2 ||
      Math.abs(px - 310) < 16 + sx / 2
    ) {
      return true;
    }
    // Keep clear of all 94 detailed urbanizaciones
    for (const urb of kennedyBarriosData) {
      if (
        Math.abs(px - urb.u) < urb.w * 0.54 + sx * 0.52 &&
        Math.abs(pz - urb.v) < urb.d * 0.54 + sz * 0.52
      ) {
        return true;
      }
    }
    return false;
  };

  KENNEDY_BARRIOS.forEach((b, idx) => {
    for (let k = 0; k < 3; k++) {
      const h = 7.5 + ((idx * 3 + k * 5) % 9);
      const sx = 11 + (k % 2) * 4;
      const sz = 10 + ((k + 1) % 2) * 3.5;
      const px = b.u + (k - 1) * 14;
      const pz = b.v + (k % 2) * 10;
      if (overlapsUrbanizacionOrAvenue(px, pz, sx, sz)) continue;
      const fam = k === 0 ? b.fam : facadeFamilies[(idx + k) % facadeFamilies.length];
      macroBuckets[fam].push({ x: px, y: h / 2, z: pz, sx, sy: h, sz });
      macroRoofs.push({ x: px, y: h + 0.25, z: pz, sx: sx + 0.45, sy: 0.5, sz: sz + 0.45 });
    }

    const sTex = createSignTexture(b.name.toUpperCase(), `UPZ ${b.upz}`, {
      width: 340,
      height: 76,
      bgColor: '#1b222a',
      fgColor: '#f2ece1',
      accentColor: '#e5be3b',
      subColor: '#c8d0d8',
      maxAnisotropy,
    });
    const sign = createTwoSidedSign(sTex, 24, 5.4);
    sign.position.set(b.u, 19.2, b.v);
    siteGroup.add(sign);
  });

  const bBoxGeo = new THREE.BoxGeometry(1, 1, 1);

  for (const fam of facadeFamilies) {
    const list = macroBuckets[fam];
    if (!list.length) continue;
    const inst = new THREE.InstancedMesh(bBoxGeo, facadeMatsByFamily[fam], list.length);
    inst.receiveShadow = true;
    list.forEach((p, i) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(p.sx, p.sy, p.sz);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    inst.matrixAutoUpdate = false;
    inst.updateMatrix();
    siteGroup.add(inst);
  }

  if (macroRoofs.length) {
    const macroRoofInst = new THREE.InstancedMesh(bBoxGeo, darkRoofMat, macroRoofs.length);
    macroRoofs.forEach((p, i) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(p.sx, p.sy, p.sz);
      dummy.updateMatrix();
      macroRoofInst.setMatrixAt(i, dummy.matrix);
    });
    macroRoofInst.instanceMatrix.needsUpdate = true;
    macroRoofInst.matrixAutoUpdate = false;
    macroRoofInst.updateMatrix();
    siteGroup.add(macroRoofInst);
  }

  function updateNight(nightFactor) {
    const glow = 0.04 + nightFactor * 1.15;
    for (const fam of facadeFamilies) {
      facadeMatsByFamily[fam].emissiveIntensity = glow;
    }
    tmLightStripMat.emissiveIntensity = 0.18 + nightFactor * 1.45;
    highwayLampGlowMat.emissiveIntensity = 0.12 + nightFactor * 1.65;
  }

  return { bounds: KENNEDY_BOUNDS, barrios: KENNEDY_BARRIOS, updateNight };
}
