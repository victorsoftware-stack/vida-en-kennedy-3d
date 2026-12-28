import * as THREE from 'three';
import {
  createAsphaltPBR,
  createBogotaAdoquinPBR,
  createChainLinkMeshTexture,
  createClayTileTexture,
  createContactShadowTexture,
  createEternitRoofTexture,
  createGrassTexture,
  createParkingMarkingTexture,
  createSidewalkLosetaPBR,
  createSignTexture,
  createStuccoTexture,
  createWindowMaterials,
} from './textures.js';
import { worldToLocal } from './siteTransform.js';

const FLOOR_H = 2.75;
const FLOORS = 5;
const EAVE_H = FLOOR_H * FLOORS; // 13.75 m
const MOD_W = 8.4; // across u (NW -> SE)
const MOD_D = 9.4; // along v (NE -> SW)
const RIDGE_H = 1.35;

function buildGableRoofGeometry(width, depth, ridgeH) {
  const hw = width / 2 + 0.16;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(0, ridgeH);
  shape.lineTo(hw, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: depth + 0.18, bevelEnabled: false });
  geo.translate(0, 0, -(depth + 0.18) / 2);
  geo.computeVertexNormals();
  return geo;
}

export function buildUnidad7Complex(siteGroup, maxAnisotropy = 8) {
  const blocks = [];
  const moduleFootprints = [];
  const colliders = [];
  const windowEntries = [];
  const clickableMeshes = [];
  const lampGlobeMats = [];
  const lampPointLights = [];

  const greenStucco = createStuccoTexture('#2f7a47', 9101, maxAnisotropy);
  const yellowStucco = createStuccoTexture('#e2d27d', 9102, maxAnisotropy);
  const creamStucco = createStuccoTexture('#dcd5c4', 9104, maxAnisotropy);
  const terracottaCapTex = createStuccoTexture('#a84d35', 9108, maxAnisotropy);
  const eternitTex = createEternitRoofTexture(maxAnisotropy);
  const clayTileMap = createClayTileTexture(maxAnisotropy);
  const losetaPbr = createSidewalkLosetaPBR(maxAnisotropy);
  const cobblePbr = createBogotaAdoquinPBR(maxAnisotropy);
  const asphaltPbr = createAsphaltPBR(maxAnisotropy);
  const grassMap = createGrassTexture(maxAnisotropy);
  const contactShadowTex = createContactShadowTexture();
  const chainLinkTex = createChainLinkMeshTexture(maxAnisotropy);
  const windowMats = createWindowMaterials(maxAnisotropy);

  const greenMat = new THREE.MeshStandardMaterial({ map: greenStucco.map, bumpMap: greenStucco.bumpMap, bumpScale: 0.025, roughness: 0.84 });
  const yellowMat = new THREE.MeshStandardMaterial({ map: yellowStucco.map, bumpMap: yellowStucco.bumpMap, bumpScale: 0.025, roughness: 0.84 });
  const creamMat = new THREE.MeshStandardMaterial({ map: creamStucco.map, bumpMap: creamStucco.bumpMap, bumpScale: 0.02, roughness: 0.85 });
  const capMat = new THREE.MeshStandardMaterial({ map: terracottaCapTex.map, bumpMap: terracottaCapTex.bumpMap, bumpScale: 0.025, roughness: 0.84 });
  const eternitMat = new THREE.MeshStandardMaterial({ map: eternitTex.map, bumpMap: eternitTex.bumpMap, bumpScale: 0.045, roughness: 0.92 });
  const clayRoofMat = new THREE.MeshStandardMaterial({ map: clayTileMap, roughness: 0.82 });
  const concreteMat = new THREE.MeshStandardMaterial({ map: losetaPbr.map, bumpMap: losetaPbr.bumpMap, bumpScale: 0.03, roughnessMap: losetaPbr.roughnessMap, roughness: 0.88 });
  const cobbleMat = new THREE.MeshStandardMaterial({ map: cobblePbr.map, bumpMap: cobblePbr.bumpMap, bumpScale: 0.035, roughnessMap: cobblePbr.roughnessMap, roughness: 0.88 });
  const asphaltMat = new THREE.MeshStandardMaterial({ map: asphaltPbr.map, bumpMap: asphaltPbr.bumpMap, bumpScale: 0.035, roughnessMap: asphaltPbr.roughnessMap, roughness: 0.92, metalness: 0.04 });
  const grassMat = new THREE.MeshStandardMaterial({ map: grassMap, roughness: 0.96 });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#1b1e21', roughness: 0.45, metalness: 0.72 });
  const whiteTrimMat = new THREE.MeshStandardMaterial({ color: '#e6e2d8', roughness: 0.72 });
  const meshMat = new THREE.MeshStandardMaterial({
    map: chainLinkTex,
    transparent: true,
    alphaTest: 0.25,
    side: THREE.DoubleSide,
    roughness: 0.6,
    metalness: 0.55,
  });

  const addLocalCollider = (minU, maxU, minV, maxV, minY = 0, maxY = 18) => {
    colliders.push({ minX: minU, maxX: maxU, minZ: minV, maxZ: maxV, minY, maxY });
  };

  // Authentic Unidad 7 (Agrupación Techo VII · Bloques 44–49) layout from Satellite step_32_shot_1.png
  const rowDefs = [
    {
      id: 'u7-fila-1',
      unit: 'unidad-7',
      number: 44,
      name: 'Unidad 7 · Fila 1',
      interiors: 'Bloques 44–45 (Cra. 78B)',
      desc: 'Hilera noroccidental de la Agrupación Techo VII pintada en verde bosque y amarillo crema, con cubiertas Eternit y comercios activos sobre la Carrera 78B (gastronomía y servicios).',
      modules: [
        { u: -22.2, v: 50.0, primary: 'green', secondary: 'yellow' },
        { u: -21.4, v: 59.6, primary: 'yellow', secondary: 'green' },
        { u: -22.2, v: 69.2, primary: 'green', secondary: 'yellow' },
        { u: -21.4, v: 78.8, primary: 'yellow', secondary: 'green' },
        { u: -22.0, v: 88.4, primary: 'green', secondary: 'yellow' },
      ],
    },
    {
      id: 'u7-fila-2',
      unit: 'unidad-7',
      number: 46,
      name: 'Unidad 7 · Fila 2',
      interiors: 'Bloque 46 (Central Oeste)',
      desc: 'Segunda hilera escalonada de Techo Unidad 7 con senderos verdes peatonales arbolados, ventanas rasantes iluminables y remates de cubierta en terracota.',
      modules: [
        { u: -9.4, v: 51.0, primary: 'yellow', secondary: 'green' },
        { u: -10.2, v: 60.6, primary: 'green', secondary: 'yellow' },
        { u: -9.4, v: 70.2, primary: 'yellow', secondary: 'green' },
        { u: -10.2, v: 79.8, primary: 'green', secondary: 'yellow' },
        { u: -9.5, v: 89.4, primary: 'yellow', secondary: 'green' },
      ],
    },
    {
      id: 'u7-fila-3',
      unit: 'unidad-7',
      number: 47,
      name: 'Unidad 7 · Fila 3',
      interiors: 'Bloques 47–48 (Central Este)',
      desc: 'Tercera hilera de apartamentos de 5 pisos separada de la Unidad 6 por la barda y malla divisoria eslabonada.',
      modules: [
        { u: 3.2, v: 52.0, primary: 'green', secondary: 'yellow' },
        { u: 2.4, v: 61.6, primary: 'yellow', secondary: 'green' },
        { u: 3.2, v: 71.2, primary: 'green', secondary: 'yellow' },
        { u: 2.5, v: 80.8, primary: 'yellow', secondary: 'green' },
      ],
    },
    {
      id: 'u7-fila-4',
      unit: 'unidad-7',
      number: 49,
      name: 'Unidad 7 · Fila 4',
      interiors: 'Bloque 49 (Parqueadero Cra. 78)',
      desc: 'Hilera suroriental frente al parqueadero de dos columnas y la portería vehicular de la Unidad 7 sobre la Carrera 78.',
      modules: [
        { u: 15.0, v: 52.0, primary: 'yellow', secondary: 'green' },
        { u: 14.3, v: 61.6, primary: 'green', secondary: 'yellow' },
        { u: 15.0, v: 71.2, primary: 'yellow', secondary: 'green' },
        { u: 14.4, v: 80.8, primary: 'green', secondary: 'yellow' },
      ],
    },
  ];

  const winGeo = new THREE.PlaneGeometry(1.85, 1.24);
  const winFrameGeo = new THREE.BoxGeometry(0.1, 1.34, 1.98);
  const gableGeo = buildGableRoofGeometry(MOD_W, MOD_D, RIDGE_H);
  const roofPlaneLen = Math.hypot(MOD_W / 2 + 0.25, RIDGE_H);
  const roofSlope = Math.atan2(RIDGE_H, MOD_W / 2 + 0.16);
  const roofSlopeGeo = new THREE.BoxGeometry(roofPlaneLen, 0.1, MOD_D + 0.3);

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

  // Narrow pedestrian cobble corridors between the 4 green/yellow rows
  for (const cu of [-15.8, -3.2, 9.0]) {
    const path = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 49), cobbleMat);
    path.position.set(cu, 0.02, 70);
    path.receiveShadow = true;
    siteGroup.add(path);
  }
  // Cross walkway near dividing wall linking rows
  const crossPath = new THREE.Mesh(new THREE.BoxGeometry(46, 0.08, 3.2), cobbleMat);
  crossPath.position.set(-4.0, 0.02, 44.8);
  crossPath.receiveShadow = true;
  siteGroup.add(crossPath);

  // Build 4 stepped green & yellow rows
  for (const rowDef of rowDefs) {
    const rowGroup = new THREE.Group();
    const midMod = rowDef.modules[Math.floor(rowDef.modules.length / 2)];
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
      x: midMod.u,
      z: midMod.v,
      entranceU: 28.0,
      entranceV: 88.0,
    };

    rowDef.modules.forEach((mod, mIdx) => {
      const matA = mod.primary === 'green' ? greenMat : yellowMat;
      const matB = mod.secondary === 'green' ? greenMat : yellowMat;

      moduleFootprints.push({
        u: mod.u,
        v: mod.v,
        w: MOD_W,
        d: MOD_D,
        unit: 'unidad-7',
        primary: mod.primary,
        rowId: rowDef.id,
      });

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(MOD_W, EAVE_H, MOD_D),
        [matA, matB, concreteMat, concreteMat, matB, matA]
      );
      body.position.set(mod.u, EAVE_H / 2, mod.v);
      body.castShadow = true;
      body.receiveShadow = true;
      body.userData = { type: 'block', block: rowBlock };
      rowGroup.add(body);
      clickableMeshes.push(body);

      addLocalCollider(mod.u - MOD_W / 2, mod.u + MOD_W / 2, mod.v - MOD_D / 2, mod.v + MOD_D / 2, 0, EAVE_H + 1);

      // Horizontal concrete slab lines
      for (let f = 1; f <= FLOORS; f++) {
        const band = new THREE.Mesh(new THREE.BoxGeometry(MOD_W + 0.12, 0.12, MOD_D + 0.06), creamMat);
        band.position.set(mod.u, f * FLOOR_H, mod.v);
        rowGroup.add(band);
      }

      // Flush 3-pane horizontal windows on long facades (-u & +u)
      for (let f = 0; f < FLOORS; f++) {
        const floorNum = f + 1;
        const wy = f * FLOOR_H + 1.48;
        for (const uSign of [-1, 1]) {
          for (const vOff of [-2.6, 0.0, 2.6]) {
            const wx = mod.u + uSign * (MOD_W / 2);
            const wz = mod.v + vOff;

            const frame = new THREE.Mesh(winFrameGeo, whiteTrimMat);
            frame.position.set(wx + uSign * 0.02, wy, wz);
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
              isWarm: (rowDef.number + mIdx + floorNum) % 3 !== 0,
              hasGrille,
            });
          }
        }
      }

      // Pitched light-gray Eternit gable roof + terracotta square cap (distinctive Google Maps Satellite feature!)
      const gableMesh = new THREE.Mesh(gableGeo, creamMat);
      gableMesh.position.set(mod.u, EAVE_H, mod.v);
      rowGroup.add(gableMesh);

      const slopeL = new THREE.Mesh(roofSlopeGeo, eternitMat);
      slopeL.position.set(mod.u - (MOD_W / 4 + 0.04), EAVE_H + RIDGE_H / 2 + 0.04, mod.v);
      slopeL.rotation.z = roofSlope;
      rowGroup.add(slopeL);

      const slopeR = new THREE.Mesh(roofSlopeGeo, eternitMat);
      slopeR.position.set(mod.u + (MOD_W / 4 + 0.04), EAVE_H + RIDGE_H / 2 + 0.04, mod.v);
      slopeR.rotation.z = -roofSlope;
      rowGroup.add(slopeR);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(2.85, 1.9, 2.85), mIdx % 2 === 0 ? capMat : greenMat);
      cap.position.set(mod.u + (mIdx % 2 === 0 ? 0.8 : -0.8), EAVE_H + RIDGE_H + 0.65, mod.v);
      cap.castShadow = true;
      rowGroup.add(cap);
    });

    siteGroup.add(rowGroup);
    blocks.push(rowBlock);
  }

  // Ground-floor Cra. 78B Commercial Strip along Unidad 7 NW side
  const awningBlackMat = new THREE.MeshStandardMaterial({ color: '#1b1d20', roughness: 0.72 });
  const redUmbrellaMat = new THREE.MeshStandardMaterial({ color: '#c92e29', roughness: 0.65 });
  const shopSpecs = [
    { v: 51.5, len: 12.6, title: 'JAPÓNICO SUSHI', sub: 'WOK · TECHO', bg: '#1e1f22', fg: '#f2ece1', umbrellas: [47.2, 51.4, 55.6] },
    { v: 66.5, len: 12.0, title: 'DONDE MILE', sub: 'RESTAURANTE · BAR', bg: '#7b221e', fg: '#f2ece1', umbrellas: [63.2, 69.5] },
    { v: 81.5, len: 12.0, title: 'TAQUERÍA JUÁREZ', sub: 'EFRESAL · TECHO', bg: '#224f35', fg: '#ffd966', umbrellas: [78.4, 84.6] },
  ];
  shopSpecs.forEach((s) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.95, s.len), awningBlackMat);
    base.position.set(-30.6, 1.475, s.v);
    base.castShadow = true;
    siteGroup.add(base);

    const awning = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, s.len), awningBlackMat);
    awning.position.set(-33.1, 2.55, s.v);
    awning.rotation.z = 0.2;
    siteGroup.add(awning);

    const sTex = createSignTexture(s.title, s.sub, {
      width: 360,
      height: 86,
      bgColor: s.bg,
      fgColor: s.fg,
      accentColor: null,
      subColor: '#d9d4cb',
      maxAnisotropy,
    });
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(5.2, 1.15),
      new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.45 })
    );
    sign.position.set(-32.78, 2.48, s.v);
    sign.rotation.y = -Math.PI / 2;
    siteGroup.add(sign);

    s.umbrellas.forEach((uz) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.25, 6), ironMat);
      pole.position.set(-35.0, 1.125, uz);
      siteGroup.add(pole);
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.45, 0.5, 10), redUmbrellaMat);
      canopy.position.set(-35.0, 2.26, uz);
      canopy.castShadow = true;
      siteGroup.add(canopy);
    });
  });

  // Dedicated 2-Column SE Parking Lot along Cra. 78 (`u = +21..+33.8, v = +44..+95`)
  const parkingPad = new THREE.Mesh(new THREE.PlaneGeometry(13.2, 51.0), asphaltMat);
  parkingPad.rotation.x = -Math.PI / 2;
  parkingPad.position.set(27.5, 0.02, 69.5);
  parkingPad.receiveShadow = true;
  siteGroup.add(parkingPad);

  const bayTex = createParkingMarkingTexture();
  const bayMat = new THREE.MeshBasicMaterial({ map: bayTex, transparent: true, opacity: 0.68 });
  for (let pv = 48; pv <= 84; pv += 3.2) {
    const b1 = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.6), bayMat);
    b1.rotation.x = -Math.PI / 2;
    b1.position.set(23.6, 0.032, pv);
    siteGroup.add(b1);
    const b2 = b1.clone();
    b2.position.set(31.2, 0.032, pv);
    b2.rotation.z = Math.PI;
    siteGroup.add(b2);
  }

  // Parked cars inside Unidad 7 SE parking lot (with contact shadow)
  const shMat = new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, depthWrite: false });
  const carPalette = ['#b9b6ae', '#2e4e73', '#9c2c24', '#33383e', '#d6d2c9', '#5a6369', '#c49b34'];
  function makeCar(col) {
    const g = new THREE.Group();
    const bm = new THREE.MeshStandardMaterial({ color: col, roughness: 0.36, metalness: 0.42 });
    const gm = new THREE.MeshStandardMaterial({ color: '#1f2b36', roughness: 0.16, metalness: 0.68 });
    const wm = new THREE.MeshStandardMaterial({ color: '#181a1d', roughness: 0.85 });
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.8), shMat);
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.03;
    g.add(sh);
    const c = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.58, 3.85), bm);
    c.position.y = 0.56;
    c.castShadow = true;
    g.add(c);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.54, 1.98), bm);
    cab.position.set(0, 1.08, -0.16);
    g.add(cab);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.42, 1.66), gm);
    gl.position.set(0, 1.08, -0.16);
    g.add(gl);
    for (const wz of [-1.18, 1.15]) {
      for (const wx of [-0.85, 0.85]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.2, 10), wm);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.29, wz);
        g.add(w);
      }
    }
    return g;
  }
  const u7CarSpots = [
    [23.6, 48.0, Math.PI / 2], [23.6, 54.4, Math.PI / 2], [23.6, 60.8, Math.PI / 2], [23.6, 67.2, Math.PI / 2],
    [23.6, 73.6, Math.PI / 2], [23.6, 80.0, Math.PI / 2],
    [31.2, 51.2, -Math.PI / 2], [31.2, 57.6, -Math.PI / 2], [31.2, 64.0, -Math.PI / 2], [31.2, 70.4, -Math.PI / 2],
    [31.2, 76.8, -Math.PI / 2], [31.2, 83.2, -Math.PI / 2],
  ];
  u7CarSpots.forEach(([cu, cv, rot], idx) => {
    const car = makeCar(carPalette[idx % carPalette.length]);
    car.position.set(cu, 0, cv);
    car.rotation.y = rot;
    siteGroup.add(car);
  });

  // Portería Unidad 7 on Cra. 78 (`u = +34.4, v = +88..+97`)
  const porteria7 = new THREE.Group();
  porteria7.position.set(34.4, 0, 92.8);
  const p7Body = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.0, 6.2), greenMat);
  p7Body.position.y = 1.5;
  p7Body.castShadow = true;
  porteria7.add(p7Body);
  const p7Fascia = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.65, 6.5), creamMat);
  p7Fascia.position.y = 3.05;
  porteria7.add(p7Fascia);
  const p7SignTex = createSignTexture('TECHO UNIDAD 7', 'AGRUPACIÓN VII · CRA. 78', {
    width: 460,
    height: 110,
    bgColor: '#e2d27d',
    fgColor: '#1f492c',
    accentColor: '#2f7a47',
    subColor: '#2b3a30',
    maxAnisotropy,
  });
  const p7Sign = new THREE.Mesh(
    new THREE.PlaneGeometry(5.9, 0.72),
    new THREE.MeshStandardMaterial({ map: p7SignTex, roughness: 0.45 })
  );
  p7Sign.position.set(1.96, 3.06, 0);
  p7Sign.rotation.y = Math.PI / 2;
  porteria7.add(p7Sign);
  const p7Roof = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, 6.9), clayRoofMat);
  p7Roof.position.set(0.25, 3.65, 0);
  p7Roof.rotation.z = -0.14;
  porteria7.add(p7Roof);
  siteGroup.add(porteria7);
  addLocalCollider(32.5, 36.4, 89.6, 96.0, 0, 4.5);

  // Animated Black Sliding Gate for Unidad 7 Cra. 78 entrance (`v = 82.0..89.2`)
  const u7GateLeaf = new THREE.Group();
  u7GateLeaf.userData.isDynamic = true;
  u7GateLeaf.position.set(34.5, 0, 85.6);
  const gTop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 7.0), ironMat);
  gTop.position.y = 2.45;
  u7GateLeaf.add(gTop);
  const gBot = gTop.clone();
  gBot.position.y = 0.25;
  u7GateLeaf.add(gBot);
  for (let pz = -3.4; pz <= 3.41; pz += 0.28) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.032, 2.3, 0.032), ironMat);
    p.position.set(0, 1.35, pz);
    p.userData = { type: 'gate7' };
    u7GateLeaf.add(p);
    clickableMeshes.push(p);
  }
  siteGroup.add(u7GateLeaf);

  // SW Circular Pedestrian Plaza Park (`u = -16, v = +105`, matching Satellite step_32_shot_1.png!)
  const plazaCenter = { u: -16, v: 105 };
  const plazaCircle = new THREE.Mesh(new THREE.CylinderGeometry(8.8, 8.9, 0.12, 32), cobbleMat);
  plazaCircle.position.set(plazaCenter.u, 0.04, plazaCenter.v);
  plazaCircle.receiveShadow = true;
  siteGroup.add(plazaCircle);
  const plazaInner = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.22, 20), greenMat);
  plazaInner.position.set(plazaCenter.u, 0.12, plazaCenter.v);
  siteGroup.add(plazaInner);
  for (let a = 0; a < 4; a++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.09, 22), cobbleMat);
    spoke.position.set(plazaCenter.u, 0.03, plazaCenter.v);
    spoke.rotation.y = (a * Math.PI) / 4;
    siteGroup.add(spoke);
  }

  // Unidad 7 Perimeter Fence (enclosing Cra. 78B, Cra. 78, and SW border cleanly to dividing wall)
  function addU7Fence(u1, v1, u2, v2) {
    const dx = u2 - u1;
    const dz = v2 - v1;
    const len = Math.hypot(dx, dz);
    const g = new THREE.Group();
    g.position.set((u1 + u2) / 2, 0, (v1 + v2) / 2);
    g.rotation.y = Math.atan2(dx, dz);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.85, len), creamMat);
    plinth.position.y = 0.425;
    plinth.castShadow = true;
    g.add(plinth);
    const wireMesh = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.65), meshMat);
    wireMesh.rotation.y = Math.PI / 2;
    wireMesh.position.y = 1.68;
    const clonedTex = chainLinkTex.clone();
    clonedTex.repeat.set(Math.max(1, len * 0.85), 1.4);
    clonedTex.needsUpdate = true;
    wireMesh.material = meshMat.clone();
    wireMesh.material.map = clonedTex;
    g.add(wireMesh);
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, len), ironMat);
    topRail.position.y = 2.52;
    g.add(topRail);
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
  // Cra. 78 SE fence (leaving gate opening 82..89.6 and Portería 89.6..96)
  addU7Fence(34.5, 42.6, 34.5, 81.8);
  addU7Fence(34.5, 96.0, 34.5, 114.0);
  // SW back border along circular plaza
  addU7Fence(-29.5, 96.5, 34.5, 114.0);
  // Cra. 78B short gap closures between commercial strip & dividing wall
  addU7Fence(-29.5, 42.6, -29.5, 45.2);
  addU7Fence(-29.5, 87.6, -29.5, 96.5);

  // Courtyard Trees & Warm Lamps inside Unidad 7
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#564334', roughness: 0.95 });
  const leafMats = [
    new THREE.MeshStandardMaterial({ color: '#2b5537', roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ color: '#396942', roughness: 0.9 }),
  ];
  const u7TreePts = [
    [-15.8, 56, 0.85], [-15.8, 76, 0.88], [-3.2, 66, 0.82], [9.0, 58, 0.82], [9.0, 78, 0.86],
    [-16, 105, 1.2], [-25, 102, 0.95], [-6, 109, 1.0], [26, 98, 1.0], [18, 92, 0.9],
  ];
  u7TreePts.forEach(([u, v, s], idx) => {
    const g = new THREE.Group();
    g.position.set(u, 0, v);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.28 * s, 3.0 * s, 8), trunkMat);
    trunk.position.y = 1.5 * s;
    trunk.castShadow = true;
    g.add(trunk);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75 * s, 1), leafMats[idx % 2]);
    crown.position.y = 3.7 * s;
    crown.scale.y = 0.82;
    crown.castShadow = true;
    g.add(crown);
    siteGroup.add(g);
  });

  [[-15.8, 49], [-3.2, 49], [9.0, 49], [27.0, 48], [27.0, 72], [27.0, 88]].forEach(([u, v], idx) => {
    const g = new THREE.Group();
    g.position.set(u, 0, v);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 4.1, 8), ironMat);
    pole.position.y = 2.05;
    g.add(pole);
    const lm = new THREE.MeshStandardMaterial({
      color: '#f2ead9',
      emissive: new THREE.Color('#ffcb75'),
      emissiveIntensity: 0.14,
    });
    lampGlobeMats.push(lm);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), lm);
    globe.position.y = 4.25;
    g.add(globe);
    if (idx % 2 === 0) {
      const pt = new THREE.PointLight('#ffc870', 0.0, 18, 1.45);
      pt.position.y = 4.1;
      g.add(pt);
      lampPointLights.push(pt);
    }
    siteGroup.add(g);
  });

  // Gate state
  let gateOpen = false;
  let gateSlide = 0;

  function toggleGate() {
    gateOpen = !gateOpen;
    return gateOpen;
  }

  function setNightWindowsPattern(nightFactor, forceRatio = null) {
    const activeRatio = forceRatio !== null ? forceRatio : nightFactor > 0.45 ? 0.46 : nightFactor > 0.15 ? 0.18 : 0.0;
    windowEntries.forEach((entry, idx) => {
      const hash = ((idx * 41 + entry.floor * 17 + entry.blockId.charCodeAt(4) * 11) % 100) / 100;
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

  function update(dt, elapsed, nightFactor, worldPlayerPos) {
    const pLoc = worldToLocal(worldPlayerPos.x, worldPlayerPos.z);
    const dGate = Math.hypot(pLoc.u - 34.5, pLoc.v - 85.6);
    const target = gateOpen || dGate < 6.0 ? 1.0 : 0.0;
    gateSlide += (target - gateSlide) * Math.min(1, dt * 3.8);
    u7GateLeaf.position.z = 85.6 - gateSlide * 5.6;

    for (const mat of lampGlobeMats) mat.emissiveIntensity = 0.14 + nightFactor * 1.4;
    for (const pt of lampPointLights) pt.intensity = nightFactor * 3.2;
  }

  return {
    blocks,
    moduleFootprints,
    colliders,
    windowEntries,
    clickableMeshes,
    toggleGate,
    toggleWindow,
    toggleBlockLights,
    setNightWindowsPattern,
    update,
  };
}
