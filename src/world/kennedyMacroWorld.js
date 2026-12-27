import * as THREE from 'three';
import { createAsphaltTexture, createGrassTexture, createSignTexture } from './textures.js';

export const KENNEDY_BOUNDS = {
  minU: -460, // Río Bogotá (West)
  maxU: 340,  // Av. Boyacá / Cra. 68 (East)
  minV: -360, // Río Fucha / Calle 13 (North)
  maxV: 380,  // Río Tunjuelo / Autopista Sur (South)
};

export function buildKennedyMacroWorld(siteGroup, maxAnisotropy = 8) {
  const asphaltMap = createAsphaltTexture(maxAnisotropy);
  const grassMap = createGrassTexture(maxAnisotropy);

  const asphaltMat = new THREE.MeshStandardMaterial({ map: asphaltMap, color: '#2b2e33', roughness: 0.94 });
  const riverMat = new THREE.MeshStandardMaterial({
    color: '#2c5b6e',
    roughness: 0.25,
    metalness: 0.3,
  });
  const parkMat = new THREE.MeshStandardMaterial({ map: grassMap, roughness: 0.96 });
  const redTmMat = new THREE.MeshStandardMaterial({ color: '#c9231d', roughness: 0.45 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#eae6de', roughness: 0.78 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: '#9c9ea1', roughness: 0.9 });
  const darkRoofMat = new THREE.MeshStandardMaterial({ color: '#3b434d', roughness: 0.85 });
  const blueMat = new THREE.MeshStandardMaterial({ color: '#245d9e', roughness: 0.65 });

  // Macro base plane spanning all of Localidad de Kennedy
  const macroGround = new THREE.Mesh(new THREE.PlaneGeometry(1100, 1050), parkMat);
  macroGround.rotation.x = -Math.PI / 2;
  macroGround.position.set(-60, -0.06, 10);
  macroGround.receiveShadow = true;
  siteGroup.add(macroGround);

  // =========================================================================
  // MAJOR ARTERIAL AVENUES OF KENNEDY
  // =========================================================================
  const addAvenue = (u, v, w, d) => {
    const road = new THREE.Mesh(new THREE.PlaneGeometry(w, d), asphaltMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(u, -0.025, v);
    road.receiveShadow = true;
    siteGroup.add(road);
  };

  // Av. de las Américas (major E-W artery north of Techo)
  addAvenue(-60, -185, 820, 24);
  // Av. Primero de Mayo (major E-W artery south of Techo)
  addAvenue(-60, 205, 820, 22);
  // Av. Ciudad de Cali (major N-S artery west of Techo)
  addAvenue(-335, 10, 24, 760);
  // Av. Boyacá (major N-S eastern limit)
  addAvenue(310, 10, 26, 760);

  // =========================================================================
  // NATURAL & URBAN BOUNDARIES ("LAS LIMITANTES" DE KENNEDY)
  // =========================================================================
  // Río Bogotá (West limit)
  const rioBogota = new THREE.Mesh(new THREE.PlaneGeometry(36, 820), riverMat);
  rioBogota.rotation.x = -Math.PI / 2;
  rioBogota.position.set(KENNEDY_BOUNDS.minU - 18, -0.015, 10);
  siteGroup.add(rioBogota);

  // Río Fucha (North limit)
  const rioFucha = new THREE.Mesh(new THREE.PlaneGeometry(860, 26), riverMat);
  rioFucha.rotation.x = -Math.PI / 2;
  rioFucha.position.set(-60, -0.015, KENNEDY_BOUNDS.minV - 12);
  siteGroup.add(rioFucha);

  // Río Tunjuelo (South limit)
  const rioTunjuelo = new THREE.Mesh(new THREE.PlaneGeometry(860, 30), riverMat);
  rioTunjuelo.rotation.x = -Math.PI / 2;
  rioTunjuelo.position.set(-60, -0.015, KENNEDY_BOUNDS.maxV + 14);
  siteGroup.add(rioTunjuelo);

  // Subtle perimeter limit posts with yellow/black top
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
  // ICONIC KENNEDY LANDMARKS (Stylized Macro Architecture + Signs)
  // =========================================================================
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
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 7.6),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
    );
    sign.position.set(u, y, v);
    siteGroup.add(sign);
  }

  // 1. Estación Banderas TransMilenio (Av. Américas north of Techo)
  const banderas = new THREE.Group();
  banderas.position.set(-140, 0, -185);
  const bHull = new THREE.Mesh(new THREE.BoxGeometry(74, 6.5, 16), redTmMat);
  bHull.position.y = 3.25;
  banderas.add(bHull);
  const bRoof = new THREE.Mesh(new THREE.BoxGeometry(78, 0.8, 19), darkRoofMat);
  bRoof.position.y = 6.9;
  banderas.add(bRoof);
  siteGroup.add(banderas);
  addLandmarkSign('ESTACIÓN BANDERAS', 'TRANSMILENIO · AV. AMÉRICAS', -140, -185, 16, '#b81d18');

  // 2. Estadio Metropolitano de Techo (NE)
  const estadio = new THREE.Group();
  estadio.position.set(140, 0, -245);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(42, 46, 14, 24, 1, true), whiteMat);
  bowl.position.y = 7;
  bowl.scale.set(1.25, 1, 0.92);
  estadio.add(bowl);
  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(66, 46), new THREE.MeshStandardMaterial({ color: '#2b7a3d', roughness: 0.92 }));
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.y = 0.25;
  estadio.add(pitch);
  siteGroup.add(estadio);
  addLandmarkSign('ESTADIO DE TECHO', 'METROPOLITANO · KENNEDY', 140, -245, 24, '#1b4770');

  // 3. Mundo Aventura / Plaza de las Américas (SE)
  const mundo = new THREE.Group();
  mundo.position.set(220, 0, -90);
  const mBase = new THREE.Mesh(new THREE.BoxGeometry(58, 10, 48), blueMat);
  mBase.position.y = 5;
  mundo.add(mBase);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(16, 1.2, 8, 24), whiteMat);
  wheel.position.set(0, 20, -14);
  mundo.add(wheel);
  siteGroup.add(mundo);
  addLandmarkSign('MUNDO AVENTURA', 'PLAZA DE LAS AMÉRICAS', 220, -90, 32, '#1f4e8c');

  // 4. Corabastos (SW wholesale market)
  const cora = new THREE.Group();
  cora.position.set(-220, 0, 285);
  for (let i = 0; i < 3; i++) {
    const bodega = new THREE.Mesh(new THREE.BoxGeometry(72, 9.5, 22), concreteMat);
    bodega.position.set(0, 4.75, (i - 1) * 32);
    cora.add(bodega);
  }
  siteGroup.add(cora);
  addLandmarkSign('CORABASTOS', 'CENTRAL DE ABASTOS · KENNEDY', -220, 285, 22, '#2d6a3e');

  // 5. Hospital de Kennedy (South)
  const hosp = new THREE.Group();
  hosp.position.set(-15, 0, 275);
  const hTower = new THREE.Mesh(new THREE.BoxGeometry(46, 22, 26), whiteMat);
  hTower.position.y = 11;
  hosp.add(hTower);
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(3.2, 9, 0.8), redTmMat);
  crossV.position.set(0, 14, -13.4);
  hosp.add(crossV);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(9, 3.2, 0.8), redTmMat);
  crossH.position.set(0, 14, -13.4);
  hosp.add(crossH);
  siteGroup.add(hosp);
  addLandmarkSign('HOSPITAL DE KENNEDY', 'OCCIDENTE · AV. 1.º DE MAYO', -15, 275, 32, '#205b8a');

  // 6. Biblioteca El Tintal (West across Av. Ciudad de Cali)
  const tintal = new THREE.Group();
  tintal.position.set(-395, 0, -40);
  const tHall = new THREE.Mesh(new THREE.BoxGeometry(38, 12, 54), concreteMat);
  tHall.position.y = 6;
  tintal.add(tHall);
  const tRoof = new THREE.Mesh(new THREE.BoxGeometry(40, 1.2, 56), darkRoofMat);
  tRoof.position.y = 12.6;
  tintal.add(tRoof);
  siteGroup.add(tintal);
  addLandmarkSign('BIBLIOTECA EL TINTAL', 'AV. CIUDAD DE CALI', -395, -40, 24, '#3a4a5c');

  // =========================================================================
  // BARRIOS DE LAS 12 UPZ DE KENNEDY (Lightweight stylized urban grid)
  // Positioned outside the detailed Barrio Techo core so zero overlap occurs
  // =========================================================================
  const KENNEDY_BARRIOS = [
    // UPZ 44 Américas
    { name: 'Banderas', upz: 'Américas', u: -80, v: -235, col: '#b86850' },
    { name: 'Villa Alsacia', upz: 'Américas', u: 45, v: -295, col: '#c7b8a3' },
    { name: 'Marsella', upz: 'Américas', u: 210, v: -255, col: '#b56e58' },
    { name: 'Lusitania', upz: 'Américas', u: 255, v: -200, col: '#c4b69e' },
    // UPZ 45 Carvajal
    { name: 'Carvajal', upz: 'Carvajal', u: 235, v: 40, col: '#9e5d4a' },
    { name: 'Alquería', upz: 'Carvajal', u: 250, v: 135, col: '#b8a995' },
    { name: 'Tejar', upz: 'Carvajal', u: 215, v: 185, col: '#a86552' },
    { name: 'Provivienda Oriental', upz: 'Carvajal', u: 195, v: 105, col: '#c2b4a0' },
    // UPZ 46 Castilla
    { name: 'Castilla', upz: 'Castilla', u: -210, v: -275, col: '#c9bcab' },
    { name: 'Bavaria', upz: 'Castilla', u: -95, v: -310, col: '#b5a694' },
    { name: 'San José Occidental', upz: 'Castilla', u: -285, v: -245, col: '#a66d58' },
    { name: 'Vergel', upz: 'Castilla', u: -245, v: -195, col: '#bfb2a0' },
    // UPZ 47 Kennedy Central
    { name: 'Kennedy Central', upz: 'Kennedy Central', u: -15, v: 185, col: '#b05e48' },
    { name: 'Ciudad Kennedy Norte', upz: 'Kennedy Central', u: -195, v: -115, col: '#c2b5a2' },
    { name: 'Ciudad Kennedy Sur', upz: 'Kennedy Central', u: -125, v: 185, col: '#a8604c' },
    { name: 'Supermercado Kennedy', upz: 'Kennedy Central', u: 45, v: 155, col: '#b8ab98' },
    // UPZ 48 Timiza
    { name: 'Timiza', upz: 'Timiza', u: 120, v: 265, col: '#3d7048' },
    { name: 'Boita', upz: 'Timiza', u: 195, v: 255, col: '#b36b54' },
    { name: 'Catalina', upz: 'Timiza', u: 75, v: 315, col: '#bfb2a0' },
    { name: 'Palenque', upz: 'Timiza', u: 145, v: 330, col: '#a85f4a' },
    // UPZ 78 Tintal Norte
    { name: 'Tintal Norte', upz: 'Tintal Norte', u: -395, v: -215, col: '#b8ada0' },
    { name: 'El Tintal', upz: 'Tintal Norte', u: -395, v: -120, col: '#c4b8a8' },
    { name: 'San Cayetano', upz: 'Tintal Norte', u: -400, v: -290, col: '#a66d56' },
    // UPZ 79 Calandaima
    { name: 'Calandaima', upz: 'Calandaima', u: -395, v: 65, col: '#c2b6a4' },
    { name: 'Patio Bonito I', upz: 'Calandaima', u: -395, v: 155, col: '#9e5d4a' },
    { name: 'Tierra Buena', upz: 'Calandaima', u: -405, v: 235, col: '#b5a998' },
    // UPZ 80 Corabastos
    { name: 'María Paz', upz: 'Corabastos', u: -280, v: 245, col: '#a86552' },
    { name: 'El Amparo', upz: 'Corabastos', u: -275, v: 325, col: '#b5a898' },
    { name: 'Llano Grande', upz: 'Corabastos', u: -155, v: 325, col: '#9e624e' },
    // UPZ 81 Gran Britalia
    { name: 'Gran Britalia', upz: 'Gran Britalia', u: -65, v: 335, col: '#b86850' },
    { name: 'Alfonso López', upz: 'Gran Britalia', u: 5, v: 335, col: '#c2b6a2' },
    // UPZ 82 Patio Bonito
    { name: 'Patio Bonito II', upz: 'Patio Bonito', u: -355, v: 300, col: '#9c5a46' },
    { name: 'Las Acacias', upz: 'Patio Bonito', u: -410, v: 325, col: '#b8aa98' },
    // UPZ 83 Las Margaritas
    { name: 'Las Margaritas', upz: 'Las Margaritas', u: -365, v: 205, col: '#a86852' },
    // UPZ 113 Bavaria
    { name: 'Hipotecho', upz: 'Bavaria', u: 45, v: -185, col: '#c2b4a0' },
    { name: 'Mandalay Occidental', upz: 'Bavaria', u: 165, v: -155, col: '#b86850' },
    { name: 'Villa Adriana', upz: 'Bavaria', u: 120, v: -215, col: '#c7baa8' },
  ];

  const bBoxGeo = new THREE.BoxGeometry(10, 1, 10);
  KENNEDY_BARRIOS.forEach((b, idx) => {
    const bMat = new THREE.MeshStandardMaterial({ color: b.col, roughness: 0.88 });
    // Small cluster of 3 stylized low-rise blocks representing the barrio
    for (let k = 0; k < 3; k++) {
      const h = 6 + ((idx * 3 + k * 5) % 9);
      const m = new THREE.Mesh(bBoxGeo, bMat);
      m.scale.set(1.1 + (k % 2) * 0.4, h, 1.0 + ((k + 1) % 2) * 0.3);
      m.position.set(b.u + (k - 1) * 14, h / 2, b.v + (k % 2) * 10);
      siteGroup.add(m);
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
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 5.4),
      new THREE.MeshBasicMaterial({ map: sTex, side: THREE.DoubleSide })
    );
    sign.position.set(b.u, 18.5, b.v);
    siteGroup.add(sign);
  });

  return { bounds: KENNEDY_BOUNDS, barrios: KENNEDY_BARRIOS };
}
