import * as THREE from 'three';
import {
  createAsphaltPBR,
  createBogotaAdoquinPBR,
  createContactShadowTexture,
  createEternitRoofTexture,
  createGrassTexture,
  createParkingMarkingTexture,
  createSidewalkLosetaPBR,
  createSignTexture,
  createStuccoTexture,
  createWindowMaterials,
} from './textures.js';

const FLOOR_H = 2.75;
const FLOORS = 4; // Real Google Maps Techo IV & V are 4-story walk-up blocks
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

export function buildTechoWestExpansion(siteGroup, maxAnisotropy = 8) {
  const blocks = [];
  const moduleFootprints = [];
  const colliders = [];
  const windowEntries = [];
  const clickableMeshes = [];
  const lampGlobeMats = [];
  const lampPointLights = [];
  const vehicleHeadlights = [];

  const creamStucco = createStuccoTexture('#d8cfb9', 4101, maxAnisotropy);
  const tanStucco = createStuccoTexture('#cbb99c', 4102, maxAnisotropy);
  const brickTanStucco = createStuccoTexture('#a86f54', 4103, maxAnisotropy);
  const whiteStucco = createStuccoTexture('#e5e3dc', 4104, maxAnisotropy);
  const eternitTex = createEternitRoofTexture(maxAnisotropy);
  const losetaPbr = createSidewalkLosetaPBR(maxAnisotropy);
  const cobblePbr = createBogotaAdoquinPBR(maxAnisotropy);
  const asphaltPbr = createAsphaltPBR(maxAnisotropy);
  const grassMap = createGrassTexture(maxAnisotropy);
  const contactShadowTex = createContactShadowTexture();
  const windowMats = createWindowMaterials(maxAnisotropy);

  const creamMat = new THREE.MeshStandardMaterial({ map: creamStucco.map, bumpMap: creamStucco.bumpMap, bumpScale: 0.025, roughness: 0.86 });
  const tanMat = new THREE.MeshStandardMaterial({ map: tanStucco.map, bumpMap: tanStucco.bumpMap, bumpScale: 0.025, roughness: 0.86 });
  const brickMat = new THREE.MeshStandardMaterial({ map: brickTanStucco.map, bumpMap: brickTanStucco.bumpMap, bumpScale: 0.03, roughness: 0.88 });
  const whiteMat = new THREE.MeshStandardMaterial({ map: whiteStucco.map, roughness: 0.8 });
  const eternitMat = new THREE.MeshStandardMaterial({ map: eternitTex.map, bumpMap: eternitTex.bumpMap, bumpScale: 0.045, roughness: 0.92 });
  const concreteMat = new THREE.MeshStandardMaterial({ map: losetaPbr.map, bumpMap: losetaPbr.bumpMap, bumpScale: 0.03, roughnessMap: losetaPbr.roughnessMap, roughness: 0.88 });
  const cobbleMat = new THREE.MeshStandardMaterial({ map: cobblePbr.map, bumpMap: cobblePbr.bumpMap, bumpScale: 0.035, roughnessMap: cobblePbr.roughnessMap, roughness: 0.88 });
  const asphaltMat = new THREE.MeshStandardMaterial({ map: asphaltPbr.map, bumpMap: asphaltPbr.bumpMap, bumpScale: 0.035, roughnessMap: asphaltPbr.roughnessMap, roughness: 0.92, metalness: 0.04 });
  const grassMat = new THREE.MeshStandardMaterial({ map: grassMap, roughness: 0.96 });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#1b1e21', roughness: 0.45, metalness: 0.72 });
  const frameMat = new THREE.MeshStandardMaterial({ color: '#d7d5ce', roughness: 0.65 });
  const awningDarkMat = new THREE.MeshStandardMaterial({ color: '#202428', roughness: 0.72 });
  const blueRoofMat = new THREE.MeshStandardMaterial({ color: '#25528a', roughness: 0.68 });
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

  function buildWalkupRow({
    id,
    unit,
    name,
    interiors,
    desc,
    modW,
    modD,
    modules,
    entranceU,
    entranceV,
  }) {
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
    const winGeo = new THREE.PlaneGeometry(1.55, 1.12);
    const frameGeo = new THREE.BoxGeometry(0.14, 1.24, 1.68);
    const slabBandGeo = new THREE.BoxGeometry(modW + 0.12, 0.18, modD + 0.12);

    modules.forEach((mod, mIdx) => {
      const mat = mod.tone === 'brick' ? brickMat : mod.tone === 'tan' ? tanMat : creamMat;
      const body = new THREE.Mesh(bodyGeo, mat);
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
        tone: mod.tone,
      });

      // Floor slab bands
      for (let f = 1; f <= FLOORS; f++) {
        const band = new THREE.Mesh(slabBandGeo, whiteMat);
        band.position.set(mod.u, f * FLOOR_H, mod.v);
        rowGroup.add(band);
      }

      // Flush clickable windows on NW (-u) and SE (+u) faces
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

      // Gabled light-gray weathered Eternit roof + white rooftop stairwell/water-tank box
      const gable = new THREE.Mesh(gableGeo, creamMat);
      gable.position.set(mod.u, EAVE_H, mod.v);
      rowGroup.add(gable);

      const slopeL = new THREE.Mesh(roofSlopeGeo, eternitMat);
      slopeL.position.set(mod.u - (modW / 4 + 0.04), EAVE_H + RIDGE_H / 2 + 0.03, mod.v);
      slopeL.rotation.z = roofSlope;
      rowGroup.add(slopeL);

      const slopeR = new THREE.Mesh(roofSlopeGeo, eternitMat);
      slopeR.position.set(mod.u + (modW / 4 + 0.04), EAVE_H + RIDGE_H / 2 + 0.03, mod.v);
      slopeR.rotation.z = -roofSlope;
      rowGroup.add(slopeR);

      const tank = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.55, 2.3), whiteMat);
      tank.position.set(mod.u + (mIdx % 2 === 0 ? 0.6 : -0.6), EAVE_H + RIDGE_H + 0.55, mod.v);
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
      new THREE.CylinderGeometry(0.16 * scale, 0.25 * scale, 2.5 * scale, 6),
      new THREE.MeshStandardMaterial({ color: '#533b2c', roughness: 0.94 })
    );
    trunk.position.y = 1.25 * scale;
    trunk.castShadow = true;
    g.add(trunk);

    const greens = ['#23492b', '#2d5c35', '#376c3d', '#437c41'];
    const crownMat = new THREE.MeshStandardMaterial({ color: greens[seed % greens.length], roughness: 0.9 });
    const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.7 * scale, 1), crownMat);
    c1.position.y = 3.2 * scale;
    c1.scale.set(1.08, 0.86, 1.04);
    c1.castShadow = true;
    g.add(c1);

    const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.18 * scale, 0), crownMat);
    c2.position.set(0.65 * scale, 3.8 * scale, -0.45 * scale);
    g.add(c2);
    siteGroup.add(g);
  }

  function addParkLamp(u, v, hasLight = false) {
    const g = new THREE.Group();
    g.position.set(u, 0, v);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 4.4, 8), ironMat);
    pole.position.y = 2.2;
    pole.castShadow = true;
    g.add(pole);

    const lm = new THREE.MeshStandardMaterial({
      color: '#fff4da',
      emissive: new THREE.Color('#ffcc75'),
      emissiveIntensity: 0.14,
      roughness: 0.25,
    });
    lampGlobeMats.push(lm);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), lm);
    globe.position.y = 4.55;
    g.add(globe);

    if (hasLight) {
      const pt = new THREE.PointLight('#ffcc75', 0.0, 26, 1.35);
      pt.position.set(0, 4.4, 0);
      g.add(pt);
      lampPointLights.push(pt);
    }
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
  // NEW EXPANDED ROADS: Cra. 78f (NW border) & Calle 26 Sur (SW border)
  // =========================================================================
  const cra78f = new THREE.Mesh(new THREE.PlaneGeometry(12.0, 290), asphaltMat);
  cra78f.rotation.x = -Math.PI / 2;
  cra78f.position.set(-132, 0.012, 34);
  cra78f.receiveShadow = true;
  siteGroup.add(cra78f);

  const calle26Sur = new THREE.Mesh(new THREE.PlaneGeometry(245, 12.5), asphaltMat);
  calle26Sur.rotation.x = -Math.PI / 2;
  calle26Sur.position.set(-42, 0.015, 128);
  calle26Sur.receiveShadow = true;
  siteGroup.add(calle26Sur);

  const dashMat = new THREE.MeshBasicMaterial({ color: '#e6dcc8', opacity: 0.8, transparent: true });
  for (let v = -100; v <= 165; v += 8) {
    const d = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 3.6), dashMat);
    d.rotation.x = -Math.PI / 2;
    d.position.set(-132, 0.025, v);
    siteGroup.add(d);
  }
  for (let u = -155; u <= 70; u += 8) {
    const d = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.2), dashMat);
    d.rotation.x = -Math.PI / 2;
    d.position.set(u, 0.026, 128);
    siteGroup.add(d);
  }

  // Sidewalks wrapping West side of Cra. 78B, East side of Cra. 78f, North side of Calle 26 Sur
  const sidewalkNW = new THREE.Mesh(new THREE.BoxGeometry(72, 0.07, 174), concreteMat);
  sidewalkNW.position.set(-87, -0.005, 36);
  sidewalkNW.receiveShadow = true;
  siteGroup.add(sidewalkNW);

  // =========================================================================
  // TECHO UNIDAD 4 (`Urbanización Techo IV · Bloques 23–28`)
  // Across Cra. 78B, NE of Parque de Techo, bordering Av. Calle 3
  // =========================================================================
  const u4Rows = [
    { u: -61.5, id: 'u4-fila-1', name: 'Unidad 4 · Fila 1', interiors: 'Bloques 23–24 (Cra. 78B)', tones: ['tan', 'cream', 'brick', 'cream'] },
    { u: -76.0, id: 'u4-fila-2', name: 'Unidad 4 · Fila 2', interiors: 'Bloque 25 (Central)', tones: ['cream', 'brick', 'tan', 'cream'] },
    { u: -90.5, id: 'u4-fila-3', name: 'Unidad 4 · Fila 3', interiors: 'Bloque 26 (Central)', tones: ['tan', 'cream', 'tan', 'brick'] },
    { u: -105.0, id: 'u4-fila-4', name: 'Unidad 4 · Fila 4', interiors: 'Bloques 27–28 (Cra. 78f)', tones: ['cream', 'tan', 'cream', 'tan'] },
  ];
  u4Rows.forEach((r) => {
    buildWalkupRow({
      id: r.id,
      unit: 'unidad-4',
      name: r.name,
      interiors: r.interiors,
      desc: 'Bloques de 4 pisos de la Urbanización Techo Unidad 4 cruzando la Carrera 78B, con cubiertas Eternit en gris, tanques blancos superiores y comercio en primer piso frente a la vía.',
      modW: 8.0,
      modD: 9.2,
      entranceU: r.u,
      entranceV: 6.0,
      modules: [
        { u: r.u, v: -38.0, tone: r.tones[0] },
        { u: r.u, v: -28.0, tone: r.tones[1] },
        { u: r.u, v: -18.0, tone: r.tones[2] },
        { u: r.u, v: -8.0, tone: r.tones[3] },
      ],
    });
  });

  // Commercial storefronts on Cra. 78B ground floor of Unidad 4 + blue-roof market hall on Cra. 78f
  const u4Shops = [
    { v: -34, title: 'PANADERÍA LA CÁBALA', sub: 'CAFÉ · TECHO IV', bg: '#6b3e26' },
    { v: -20, title: 'MATAMBRE', sub: 'FAST FOOD · CRA. 78B', bg: '#8a231e' },
    { v: -7, title: 'STARWOK BY TOTA', sub: 'SUSHI · WOK', bg: '#1e252e' },
  ];
  u4Shops.forEach((s) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.0, 10.6), awningDarkMat);
    base.position.set(-55.2, 1.5, s.v);
    base.castShadow = true;
    siteGroup.add(base);

    const signTex = createSignTexture(s.title, s.sub, {
      width: 360,
      height: 82,
      bgColor: s.bg,
      fgColor: '#f2ece1',
      accentColor: null,
      subColor: '#dcd6cb',
      maxAnisotropy,
    });
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(5.8, 1.15),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 })
    );
    sign.position.set(-53.02, 2.55, s.v);
    sign.rotation.y = Math.PI / 2;
    siteGroup.add(sign);
  });

  const marketHall = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.6, 20), blueRoofMat);
  marketHall.position.set(-118.2, 2.3, -24);
  marketHall.castShadow = true;
  siteGroup.add(marketHall);
  addLocalCollider(-123.5, -112.9, -34, -14, 0, 5);

  // Small surface parking strip between Unidad 4 and Parque de Techo
  const u4Lot = new THREE.Mesh(new THREE.PlaneGeometry(54, 7.2), asphaltMat);
  u4Lot.rotation.x = -Math.PI / 2;
  u4Lot.position.set(-85, 0.04, 2.6);
  siteGroup.add(u4Lot);
  const carPalette = ['#b9b6ae', '#2e4e73', '#9c2c24', '#33383e', '#d6d2c9', '#5a6369', '#c49b34'];
  for (let i = 0; i < 6; i++) {
    const car = makeCar(carPalette[i % carPalette.length]);
    car.position.set(-64 - i * 8.2, 0.02, 2.6);
    siteGroup.add(car);
  }

  // =========================================================================
  // PARQUE DE TECHO (u = -124..-51.5, v = +8..+72)
  // Real Google Maps layout: grass lawns, curved paths, circular plaza with
  // 4 white canopy blocks, NE basketball court, SW oval skating rink, dense trees
  // =========================================================================
  const parkGroup = new THREE.Group();
  const parkLawn = new THREE.Mesh(new THREE.PlaneGeometry(72.5, 64), grassMat);
  parkLawn.rotation.x = -Math.PI / 2;
  parkLawn.position.set(-87.8, 0.045, 40.0);
  parkLawn.receiveShadow = true;
  parkGroup.add(parkLawn);

  // Pedestrian cross & radial concrete pathways
  const pathCrossA = new THREE.Mesh(new THREE.PlaneGeometry(72, 3.0), concreteMat);
  pathCrossA.rotation.x = -Math.PI / 2;
  pathCrossA.position.set(-88, 0.058, 30.0);
  parkGroup.add(pathCrossA);

  const pathCrossB = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 64), concreteMat);
  pathCrossB.rotation.x = -Math.PI / 2;
  pathCrossB.position.set(-86, 0.058, 40.0);
  parkGroup.add(pathCrossB);

  const pathDiag = new THREE.Mesh(new THREE.PlaneGeometry(70, 2.6), concreteMat);
  pathDiag.rotation.x = -Math.PI / 2;
  pathDiag.rotation.z = -0.58;
  pathDiag.position.set(-84, 0.057, 41.0);
  parkGroup.add(pathDiag);

  // North-Central Circular Tiered Plaza (`u = -86, v = +25`) with 4 iconic white square blocks!
  const plazaDisc = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 12.6, 0.16, 32), concreteMat);
  plazaDisc.position.set(-86, 0.08, 25.0);
  plazaDisc.receiveShadow = true;
  parkGroup.add(plazaDisc);

  const innerRing = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 8.2, 0.22, 28), cobbleMat);
  innerRing.position.set(-86, 0.09, 25.0);
  parkGroup.add(innerRing);

  // Iconic 4 white square stage/canopy blocks diagonally across the circular plaza (seen on Google Maps)
  for (let i = 0; i < 4; i++) {
    const off = (i - 1.5) * 2.35;
    const block = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.68, 1.75), whiteMat);
    block.position.set(-86 + off * 0.85, 0.48, 25.0 - off * 0.85);
    block.castShadow = true;
    block.receiveShadow = true;
    parkGroup.add(block);
  }

  // NE Basketball / Microfútbol Court (`u = -64, v = +19`) bordering Unidad 4
  const courtPad = new THREE.Mesh(new THREE.PlaneGeometry(21, 12.8), asphaltMat);
  courtPad.rotation.x = -Math.PI / 2;
  courtPad.position.set(-64, 0.062, 19.0);
  courtPad.receiveShadow = true;
  parkGroup.add(courtPad);

  const lineMat = new THREE.MeshBasicMaterial({ color: '#f2ece1' });
  const cTop = new THREE.Mesh(new THREE.PlaneGeometry(19.6, 0.18), lineMat);
  cTop.rotation.x = -Math.PI / 2;
  cTop.position.set(-64, 0.072, 13.4);
  parkGroup.add(cTop);
  const cBot = cTop.clone();
  cBot.position.z = 24.6;
  parkGroup.add(cBot);

  const cLeft = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 11.4), lineMat);
  cLeft.rotation.x = -Math.PI / 2;
  cLeft.position.set(-73.8, 0.072, 19.0);
  parkGroup.add(cLeft);
  const cRight = cLeft.clone();
  cRight.position.x = -54.2;
  parkGroup.add(cRight);
  const cMid = cLeft.clone();
  cMid.position.x = -64.0;
  parkGroup.add(cMid);

  const cCircle = new THREE.Mesh(new THREE.RingGeometry(1.75, 1.92, 24), lineMat);
  cCircle.rotation.x = -Math.PI / 2;
  cCircle.position.set(-64, 0.073, 19.0);
  parkGroup.add(cCircle);

  // Basketball hoops on both short ends
  for (const hSide of [-1, 1]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8), ironMat);
    pole.position.set(-64 + hSide * 9.9, 1.6, 19.0);
    pole.castShadow = true;
    parkGroup.add(pole);
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.05, 1.6), whiteMat);
    board.position.set(-64 + hSide * 9.4, 3.05, 19.0);
    parkGroup.add(board);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 6, 12), new THREE.MeshStandardMaterial({ color: '#d45a28' }));
    rim.rotation.x = Math.PI / 2;
    rim.position.set(-64 + hSide * 9.1, 2.75, 19.0);
    parkGroup.add(rim);
  }

  // SW Iconic Oval Concrete Skating / Multi-use Rink (`patinódromo`, `u = -92, v = +53.5`)
  const rinkOuter = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.8, 0.2, 32), concreteMat);
  rinkOuter.scale.set(1.22, 1, 0.88);
  rinkOuter.position.set(-92, 0.1, 53.5);
  rinkOuter.receiveShadow = true;
  parkGroup.add(rinkOuter);

  const rinkSurface = new THREE.Mesh(
    new THREE.CylinderGeometry(7.7, 7.7, 0.23, 32),
    new THREE.MeshStandardMaterial({ color: '#dcd9d0', roughness: 0.72 })
  );
  rinkSurface.scale.set(1.22, 1, 0.88);
  rinkSurface.position.set(-92, 0.11, 53.5);
  rinkSurface.receiveShadow = true;
  parkGroup.add(rinkSurface);

  // Subtle park sign facing Cra. 78B
  const parkSignTex = createSignTexture('PARQUE DE TECHO', 'ZONA DEPORTIVA Y RECREATIVA · KENNEDY', {
    width: 480,
    height: 100,
    bgColor: '#1f4d32',
    fgColor: '#f2ece1',
    accentColor: '#e5be3b',
    subColor: '#d9e3da',
    maxAnisotropy,
  });
  const parkSignBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 0.88),
    new THREE.MeshStandardMaterial({ map: parkSignTex, roughness: 0.48 })
  );
  parkSignBoard.position.set(-53.2, 1.85, 36.0);
  parkSignBoard.rotation.y = Math.PI / 2;
  parkGroup.add(parkSignBoard);
  for (const dz of [-1.7, 1.7]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 6), ironMat);
    leg.position.set(-53.24, 1.1, 36.0 + dz);
    parkGroup.add(leg);
  }

  siteGroup.add(parkGroup);

  // Mature park tree canopy (especially dense behind CAI de Techo as seen in Satellite!)
  const parkTrees = [
    [-64, 62, 1.25], [-70, 58, 1.3], [-68, 66, 1.15], [-76, 61, 1.15],
    [-112, 18, 1.2], [-116, 28, 1.25], [-114, 42, 1.18], [-112, 58, 1.2],
    [-102, 14, 1.05], [-74, 34, 1.1], [-58, 42, 1.05], [-60, 50, 1.12],
    [-105, 35, 1.0], [-78, 48, 0.95], [-55, 29, 0.9],
  ];
  parkTrees.forEach(([u, v, s], idx) => addTree(u, v, s, idx));

  // Park night lighting
  addParkLamp(-86, 25, true);
  addParkLamp(-64, 28, true);
  addParkLamp(-92, 43, true);
  addParkLamp(-72, 50, false);
  addParkLamp(-56, 36, false);

  // =========================================================================
  // CAI DE TECHO (`Policía Nacional · Cra. 78B #06 Sur-05`)
  // SE corner of Parque de Techo, right on NW curb of Cra. 78B
  // =========================================================================
  const caiGroup = new THREE.Group();
  caiGroup.position.set(-57.2, 0, 67.5);

  // Paved plaza pad under CAI
  const caiPad = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.14, 12.2), concreteMat);
  caiPad.position.y = 0.07;
  caiPad.receiveShadow = true;
  caiGroup.add(caiPad);

  // Octagonal / chamfered pavilion body (standard Bogotá Police CAI)
  const policeGreenMat = new THREE.MeshStandardMaterial({ color: '#1b7a3d', roughness: 0.55 });
  const policeBlueMat = new THREE.MeshStandardMaterial({ color: '#164d94', roughness: 0.52 });

  const caiBody = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.4, 3.3, 8), whiteMat);
  caiBody.rotation.y = Math.PI / 8;
  caiBody.position.y = 1.72;
  caiBody.castShadow = true;
  caiBody.receiveShadow = true;
  caiGroup.add(caiBody);

  // Lower green band & upper blue fascia band
  const greenBand = new THREE.Mesh(new THREE.CylinderGeometry(4.46, 4.46, 0.72, 8), policeGreenMat);
  greenBand.rotation.y = Math.PI / 8;
  greenBand.position.y = 0.52;
  caiGroup.add(greenBand);

  const blueBand = new THREE.Mesh(new THREE.CylinderGeometry(4.62, 4.62, 0.62, 8), policeBlueMat);
  blueBand.rotation.y = Math.PI / 8;
  blueBand.position.y = 3.25;
  caiGroup.add(blueBand);

  // Reflective dark security glass windows band (warm glow at night)
  const caiGlassMat = new THREE.MeshStandardMaterial({
    color: '#25394a',
    roughness: 0.15,
    metalness: 0.45,
    emissive: new THREE.Color('#ffd08a'),
    emissiveIntensity: 0.25,
  });
  lampGlobeMats.push(caiGlassMat);
  const glassBand = new THREE.Mesh(new THREE.CylinderGeometry(4.43, 4.43, 1.05, 8), caiGlassMat);
  glassBand.rotation.y = Math.PI / 8;
  glassBand.position.y = 1.98;
  caiGroup.add(glassBand);

  // White overhanging flat roof + central skylight cupola + police blue beacon light
  const caiRoof = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.2, 0.26, 8), whiteMat);
  caiRoof.rotation.y = Math.PI / 8;
  caiRoof.position.y = 3.62;
  caiRoof.castShadow = true;
  caiGroup.add(caiRoof);

  const cupola = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.55, 2.4), whiteMat);
  cupola.position.y = 4.0;
  caiGroup.add(cupola);

  const beaconMat = new THREE.MeshStandardMaterial({
    color: '#3aa0ff',
    emissive: new THREE.Color('#1a75ff'),
    emissiveIntensity: 0.9,
  });
  lampGlobeMats.push(beaconMat);
  const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.26), beaconMat);
  beacon.position.set(1.5, 4.35, 0);
  caiGroup.add(beacon);

  const caiPt = new THREE.PointLight('#6fb7ff', 0.0, 22, 1.5);
  caiPt.position.set(0, 4.6, 0);
  caiGroup.add(caiPt);
  lampPointLights.push(caiPt);

  // Crisp sign facing Cra. 78B (+u)
  const caiSignTex = createSignTexture('CAI TECHO', 'POLICÍA NACIONAL · KENNEDY', {
    width: 380,
    height: 92,
    bgColor: '#164d94',
    fgColor: '#ffffff',
    accentColor: '#1b7a3d',
    subColor: '#d8e8ff',
    maxAnisotropy,
  });
  const caiSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 0.92),
    new THREE.MeshStandardMaterial({ map: caiSignTex, roughness: 0.35 })
  );
  caiSign.position.set(4.52, 3.25, 0);
  caiSign.rotation.y = Math.PI / 2;
  caiGroup.add(caiSign);

  siteGroup.add(caiGroup);
  addLocalCollider(-62.2, -52.2, 62.5, 72.5, 0, 5);

  // Small reddish-brown roofed kiosk adjacent SW of CAI de Techo (seen in final_step_32.png!)
  const kioskBase = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.7, 7.6), creamMat);
  kioskBase.position.set(-59.0, 1.35, 77.6);
  kioskBase.castShadow = true;
  siteGroup.add(kioskBase);
  const kioskRoof = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 0.16, 8.4),
    new THREE.MeshStandardMaterial({ color: '#9c3626', roughness: 0.82 })
  );
  kioskRoof.position.set(-59.0, 2.78, 77.6);
  kioskRoof.castShadow = true;
  siteGroup.add(kioskRoof);

  // =========================================================================
  // TECHO UNIDAD 5 (`Agrupación Techo V · Bloques 29–36`)
  // Right at the foot of Parque de Techo (`v = +76..+120`)
  // =========================================================================
  const u5Rows = [
    { u: -68.5, id: 'u5-fila-1', name: 'Unidad 5 · Fila 1', interiors: 'Bloques 29–30 (Cra. 78B)', tones: ['cream', 'tan', 'cream', 'brick'] },
    { u: -82.0, id: 'u5-fila-2', name: 'Unidad 5 · Fila 2', interiors: 'Bloques 31–32 (Central)', tones: ['tan', 'cream', 'tan', 'cream'] },
    { u: -95.5, id: 'u5-fila-3', name: 'Unidad 5 · Fila 3', interiors: 'Bloques 33–34 (Central)', tones: ['brick', 'cream', 'tan', 'cream'] },
    { u: -109.0, id: 'u5-fila-4', name: 'Unidad 5 · Fila 4', interiors: 'Bloques 35–36 (Parqueadero Cra. 78f)', tones: ['cream', 'tan', 'cream', 'tan'] },
  ];
  u5Rows.forEach((r) => {
    buildWalkupRow({
      id: r.id,
      unit: 'unidad-5',
      name: r.name,
      interiors: r.interiors,
      desc: 'Bloques de 4 pisos de la Agrupación Techo Unidad 5 al pie del Parque de Techo y el CAI, con cubiertas Eternit en gris, tanques blancos y parqueadero sobre la Carrera 78f.',
      modW: 7.8,
      modD: 9.0,
      entranceU: r.u,
      entranceV: 79.0,
      modules: [
        { u: r.u, v: 83.0, tone: r.tones[0] },
        { u: r.u, v: 93.0, tone: r.tones[1] },
        { u: r.u, v: 103.0, tone: r.tones[2] },
        { u: r.u, v: 113.0, tone: r.tones[3] },
      ],
    });
  });

  // Ground-floor Cra. 78B shops on Unidad 5 (La Cachucha, Arepería Maíz y Amor, Sushi Bogotá)
  const u5Shops = [
    { v: 88, title: 'LA CACHUCHA', sub: 'COMIDAS RÁPIDAS', bg: '#7b221e' },
    { v: 101, title: 'AREPERÍA MAÍZ Y AMOR', sub: 'COMIDA COLOMBIANA', bg: '#8a5a1e' },
    { v: 114, title: 'SUSHI BOGOTÁ D.C.', sub: 'CRA. 78B · TECHO V', bg: '#1e242b' },
  ];
  u5Shops.forEach((s) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.95, 10.6), awningDarkMat);
    base.position.set(-57.0, 1.475, s.v);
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
    sign.position.set(-54.82, 2.48, s.v);
    sign.rotation.y = Math.PI / 2;
    siteGroup.add(sign);
  });

  // Surface parking lot for Unidad 5 along Cra. 78f + teal mini-court
  const u5Lot = new THREE.Mesh(new THREE.PlaneGeometry(10.8, 34), asphaltMat);
  u5Lot.rotation.x = -Math.PI / 2;
  u5Lot.position.set(-119.5, 0.04, 96);
  siteGroup.add(u5Lot);
  const bayTex = createParkingMarkingTexture();
  const bayMat = new THREE.MeshBasicMaterial({ map: bayTex, transparent: true, opacity: 0.65 });
  for (let pv = 82; pv <= 108; pv += 3.2) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.6), bayMat);
    b.rotation.x = -Math.PI / 2;
    b.position.set(-119.5, 0.052, pv);
    siteGroup.add(b);
  }
  for (let i = 0; i < 5; i++) {
    const car = makeCar(carPalette[(i + 2) % carPalette.length]);
    car.position.set(-119.5, 0.02, 83.5 + i * 6.0);
    car.rotation.y = Math.PI / 2;
    siteGroup.add(car);
  }

  const tealCourt = new THREE.Mesh(
    new THREE.PlaneGeometry(9.6, 7.6),
    new THREE.MeshStandardMaterial({ color: '#266155', roughness: 0.88 })
  );
  tealCourt.rotation.x = -Math.PI / 2;
  tealCourt.position.set(-119.5, 0.05, 117.5);
  siteGroup.add(tealCourt);

  // =========================================================================
  // PARADEROS DEL SITP (Authentic Bogotá blue & yellow bus shelters)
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

    // Concrete curb pad
    const pad = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 5.2), concreteMat);
    pad.position.y = 0.06;
    pad.receiveShadow = true;
    g.add(pad);

    // Steel structural posts
    for (const pz of [-2.1, 2.1]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.55, 8), sitpBlueMat);
      post.position.set(-0.78, 1.32, pz);
      post.castShadow = true;
      g.add(post);
    }

    // Back glass panel + route map board
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 1.9), shelterGlassMat);
    glass.position.set(-0.78, 1.32, 0);
    glass.rotation.y = Math.PI / 2;
    g.add(glass);

    // Roof canopy (dark SITP blue) + yellow fascia trim
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 4.9), sitpBlueMat);
    roof.position.set(-0.08, 2.58, 0);
    roof.castShadow = true;
    g.add(roof);

    const yellowBand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 4.9), sitpYellowMat);
    yellowBand.position.set(0.92, 2.58, 0);
    g.add(yellowBand);

    // Under-roof LED light strip glowing at night
    const ledMat = new THREE.MeshStandardMaterial({
      color: '#fff6de',
      emissive: new THREE.Color('#ffd07f'),
      emissiveIntensity: 0.18,
    });
    lampGlobeMats.push(ledMat);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 3.0), ledMat);
    led.position.set(-0.1, 2.5, 0);
    g.add(led);

    // Bench inside shelter
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 2.4), ironMat);
    bench.position.set(-0.35, 0.5, 0);
    g.add(bench);
    for (const bz of [-0.95, 0.95]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.45, 0.08), ironMat);
      leg.position.set(-0.35, 0.25, bz);
      g.add(leg);
    }

    // Tall vertical SITP totem sign on the front edge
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

  // Verified Google Maps SITP stop placements
  buildSitpStop(-49.6, 58.0, 0, 'SITP', 'Br. Techo · CAI');
  buildSitpStop(-35.2, 54.0, Math.PI, 'SITP', 'Br. Techo · U6');
  buildSitpStop(-82.0, -47.2, Math.PI / 2, 'SITP', 'Br. Mandalay · Cll 3');
  buildSitpStop(-68.0, 120.5, -Math.PI / 2, 'SITP', 'Br. Techo · Cll 26S');
  buildSitpStop(37.0, 26.0, Math.PI, 'SITP', 'Cra. 78 · U6');

  // Animated blue SITP urban bus cruising NW/SE along Cra. 78B
  function buildSitpBus() {
    const g = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.45, 9.2), sitpBlueMat);
    hull.position.y = 1.62;
    hull.castShadow = true;
    g.add(hull);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.28, 9.22), sitpYellowMat);
    stripe.position.y = 0.85;
    g.add(stripe);
    const winBand = new THREE.Mesh(
      new THREE.BoxGeometry(2.46, 0.96, 8.4),
      new THREE.MeshStandardMaterial({ color: '#1b2833', roughness: 0.16, metalness: 0.65 })
    );
    winBand.position.y = 1.98;
    g.add(winBand);
    const destTex = createSignTexture('SITP · 12', 'KENNEDY · TECHO', {
      width: 240,
      height: 48,
      bgColor: '#121619',
      fgColor: '#ffd447',
      accentColor: null,
      subColor: '#d9d4cb',
      maxAnisotropy,
    });
    const dest = new THREE.Mesh(
      new THREE.PlaneGeometry(1.8, 0.34),
      new THREE.MeshBasicMaterial({ map: destTex })
    );
    dest.position.set(0, 2.66, 4.62);
    g.add(dest);

    const hm = new THREE.MeshStandardMaterial({
      color: '#fff4d4',
      emissive: new THREE.Color('#ffda8e'),
      emissiveIntensity: 0.2,
    });
    vehicleHeadlights.push(hm);
    for (const hx of [-0.82, 0.82]) {
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.08), hm);
      head.position.set(hx, 0.82, 4.61);
      g.add(head);
    }
    const wm = new THREE.MeshStandardMaterial({ color: '#181a1d', roughness: 0.86 });
    for (const wz of [-3.0, 3.0]) {
      for (const wx of [-1.18, 1.18]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.26, 12), wm);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.45, wz);
        g.add(w);
      }
    }
    return g;
  }

  const sitpBus = buildSitpBus();
  sitpBus.userData.isDynamic = true;
  sitpBus.position.set(-40.2, 0.02, 45);
  siteGroup.add(sitpBus);

  function setNightWindowsPattern(nightFactor, forceRatio = null) {
    const activeRatio = forceRatio !== null ? forceRatio : nightFactor > 0.45 ? 0.44 : nightFactor > 0.15 ? 0.16 : 0.0;
    windowEntries.forEach((entry, idx) => {
      const hash = ((idx * 37 + entry.floor * 19 + entry.blockId.charCodeAt(1) * 13) % 100) / 100;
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
    sitpBus.position.z += dt * 7.2;
    if (sitpBus.position.z > 135) sitpBus.position.z = -105;

    for (const mat of lampGlobeMats) mat.emissiveIntensity = 0.14 + nightFactor * 1.45;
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
