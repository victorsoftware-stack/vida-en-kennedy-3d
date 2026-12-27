import * as THREE from 'three';

export const BUSINESS_DIRECTORY = [
  { id: 'taqueria', name: 'Taquería Juárez', category: 'Restaurante', addr: 'Cra. 78B · Unidad 7', hours: '12:00 – 22:30', u: -35.8, v: 81.5 },
  { id: 'japonico', name: 'Japónico Sushi & Wok', category: 'Restaurante', addr: 'Cra. 78B · Unidad 7', hours: '12:00 – 22:00', u: -35.8, v: 51.5 },
  { id: 'areperia', name: 'Arepería Maíz y Amor', category: 'Comida típica', addr: 'Cra. 78B · Unidad 5', hours: '07:00 – 21:00', u: -51.5, v: 101.0 },
  { id: 'espiguita', name: 'Panadería La Espiguita', category: 'Panadería', addr: 'Cra. 78f · Unidad 2', hours: '06:00 – 21:30', u: -136.5, v: 40.0 },
  { id: 'coratiendas', name: 'Coratiendas', category: 'Supermercado', addr: 'Mandalay · Av. Calle 3', hours: '07:00 – 22:00', u: 82.0, v: -68.0 },
  { id: 'fxgym', name: 'FX Gym Mandalay', category: 'Gimnasio', addr: 'Cra. 78 · Av. Calle 3', hours: '05:00 – 22:00', u: 54.0, v: -68.0 },
  { id: 'cai', name: 'CAI de Techo', category: 'Emergencias', addr: 'Cra. 78B #06 Sur-05', hours: '24 horas · Tel. 123', u: -48.5, v: 67.5 },
];

export const COMMUNITY_NOTICES = [
  { title: 'Administración Unidad 6', body: 'Lunes a viernes 8:00–17:00 · Sábados 8:00–12:00 en Portería Cra. 78B.' },
  { title: 'Recolección de basuras', body: 'Martes, jueves y sábado desde las 19:00 en cuartos de acopio.' },
  { title: 'Emergencias y seguridad', body: 'CAI de Techo (Cra. 78B frente a Unidad 6/7) · Línea 123.' },
  { title: 'Parqueadero de motos U6', body: 'Puestos M1–M12 en la zona trasera suroriental. Velocidad máx. 10 km/h.' },
];

export const MOTO_COLORS = [
  { id: 'red', label: 'Rojo', hex: '#cc2c24', minScore: 0 },
  { id: 'blue', label: 'Azul', hex: '#1d5494', minScore: 0 },
  { id: 'yellow', label: 'Amarillo', hex: '#e6b825', minScore: 100 },
  { id: 'green', label: 'Verde', hex: '#287a45', minScore: 200 },
  { id: 'black', label: 'Negro', hex: '#1c1e22', minScore: 350 },
];

export function createCommunityFeatures(siteGroup) {
  // =========================================================================
  // IMPROVEMENT 3: 3D EVACUATION ROUTES & ASSEMBLY POINTS
  // =========================================================================
  const evacGroup = new THREE.Group();
  evacGroup.visible = false;

  const lineMat = new THREE.LineBasicMaterial({ color: '#35e07a', linewidth: 2 });
  const addPath = (pts) => {
    const vecs = pts.map(([u, v]) => new THREE.Vector3(u, 0.35, v));
    const geo = new THREE.BufferGeometry().setFromPoints(vecs);
    evacGroup.add(new THREE.Line(geo, lineMat));
  };

  // Routes from U6, U7, U4, U5, U1/U2 toward Parque de Techo assembly point
  addPath([[0, 12], [-29, 25], [-46, 25], [-86, 25]]);
  addPath([[24, 37], [-12, 32], [-46, 30], [-86, 25]]);
  addPath([[28, 70], [28, 46], [-46, 46], [-86, 25]]);
  addPath([[-82, -12], [-82, 10], [-86, 25]]);
  addPath([[-88, 86], [-88, 56], [-86, 25]]);
  addPath([[-168, 22], [-134, 22], [-108, 25], [-86, 25]]);

  // Assembly point glowing rings at Parque de Techo & U6 courtyard
  const ringMat = new THREE.MeshBasicMaterial({
    color: '#35e07a',
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });
  for (const [ru, rv, rad] of [[-86, 25, 11.5], [-10, 28.5, 4.2]]) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(rad - 0.7, rad, 32), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(ru, 0.25, rv);
    evacGroup.add(ring);
  }
  siteGroup.add(evacGroup);

  // =========================================================================
  // IMPROVEMENT 2: INTERACTIVE PARKING STALL OVERLAY (M1-M12 Moto Lot)
  // =========================================================================
  const parkingGroup = new THREE.Group();
  parkingGroup.visible = false;
  const motoSpots = [];
  for (let i = 0; i < 12; i++) {
    const row = i < 6 ? 0 : 1;
    const col = i % 6;
    const u = 17.0 + col * 2.6;
    const v = 37.2 + (row === 0 ? -1.9 : 2.0);
    const occupied = i % 3 !== 1; // 8 occupied, 4 free
    const tile = new THREE.Mesh(
      new THREE.PlaneGeometry(2.1, 2.5),
      new THREE.MeshBasicMaterial({
        color: occupied ? '#e0483e' : '#35d06e',
        transparent: true,
        opacity: 0.48,
        side: THREE.DoubleSide,
      })
    );
    tile.rotation.x = -Math.PI / 2;
    tile.position.set(u, 0.16, v);
    parkingGroup.add(tile);
    motoSpots.push({ id: `M${i + 1}`, occupied, u, v });
  }
  siteGroup.add(parkingGroup);

  // =========================================================================
  // IMPROVEMENT 10: EXTRA NIGHT STREETLIGHTS along Cra. 78B, Cra. 78f, Cll 26S
  // =========================================================================
  const poleMat = new THREE.MeshStandardMaterial({ color: '#22262b', roughness: 0.5, metalness: 0.7 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: '#fff4da',
    emissive: new THREE.Color('#ffcc70'),
    emissiveIntensity: 0.18,
  });
  const streetLights = [
    [-36.5, -24], [-36.5, 4], [-36.5, 48], [-36.5, 86],
    [-125.5, -18], [-125.5, 22], [-125.5, 62], [-125.5, 102],
    [-200, 121.5], [-140, 121.5], [-76, 121.5],
  ];
  streetLights.forEach(([su, sv]) => {
    const g = new THREE.Group();
    g.position.set(su, 0, sv);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 6.2, 6), poleMat);
    pole.position.y = 3.1;
    g.add(pole);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 0.36), bulbMat);
    head.position.set(su < -100 ? -0.4 : 0.4, 6.25, 0);
    g.add(head);
    siteGroup.add(g);
  });

  return {
    toggleEvacRoutes: () => {
      evacGroup.visible = !evacGroup.visible;
      return evacGroup.visible;
    },
    toggleParkingOverlay: () => {
      parkingGroup.visible = !parkingGroup.visible;
      return parkingGroup.visible;
    },
    getMotoSpots: () => motoSpots,
    updateNightLights: (nightFactor) => {
      bulbMat.emissiveIntensity = 0.18 + nightFactor * 1.6;
    },
  };
}
