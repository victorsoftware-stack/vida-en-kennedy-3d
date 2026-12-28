import * as THREE from 'three';

function createRoadSignCanvasTexture(kind, maxAnisotropy = 4) {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  if (kind === 'pare') {
    // Colombian red octagonal PARE sign with white border
    const r = 56;
    const cx = 64;
    const cy = 64;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = '#c81d18';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#f5f2eb';
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 32px "Inter", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PARE', cx, cy + 2);
  } else if (kind === 'limit30' || kind === 'limit50') {
    // Regulatory speed limit sign (white circle, red ring, bold black number)
    ctx.fillStyle = '#f7f5f0';
    ctx.beginPath();
    ctx.arc(64, 64, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 11;
    ctx.strokeStyle = '#cc221b';
    ctx.stroke();

    ctx.fillStyle = '#181b20';
    ctx.font = '900 48px "Inter", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(kind === 'limit30' ? '30' : '50', 64, 66);
  } else if (kind === 'parking') {
    // Blue Colombian "Zona de Parqueo / P" sign
    ctx.fillStyle = '#19549c';
    ctx.fillRect(10, 10, 108, 108);
    ctx.strokeStyle = '#f5f2eb';
    ctx.lineWidth = 5;
    ctx.strokeRect(14, 14, 100, 100);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 66px "Inter", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('P', 64, 66);
  } else {
    // Yellow Colombian preventive diamond (Cruce Peatonal / Zona Escolar)
    ctx.save();
    ctx.translate(64, 64);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#f2be22';
    ctx.fillRect(-40, -40, 80, 80);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#1a1c1f';
    ctx.strokeRect(-35, -35, 70, 70);
    ctx.restore();

    // Stylized walking pedestrian silhouette
    ctx.fillStyle = '#181a1d';
    ctx.beginPath();
    ctx.arc(64, 41, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#181a1d';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(64, 50);
    ctx.lineTo(62, 72);
    ctx.moveTo(62, 56);
    ctx.lineTo(50, 66);
    ctx.moveTo(64, 56);
    ctx.lineTo(76, 64);
    ctx.moveTo(62, 72);
    ctx.lineTo(52, 92);
    ctx.moveTo(62, 72);
    ctx.lineTo(74, 92);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = maxAnisotropy;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createGrateTexture(maxAnisotropy = 4) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#25282c';
  ctx.fillRect(0, 0, 128, 64);
  ctx.strokeStyle = '#5a5e64';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 124, 60);
  // Drain slots
  ctx.fillStyle = '#0e1012';
  for (let x = 10; x < 118; x += 14) {
    ctx.fillRect(x, 10, 7, 44);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = maxAnisotropy;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Phase B — Authentic Bogotá / Kennedy Street Furniture:
 * - Pedestal metallic trash bins (canecas)
 * - Colombian traffic signs (PARE, 30, 50, P, Pedestrian diamond)
 * - Working animated traffic lights at 6 key intersections (cycling Green/Amber/Red)
 * - Inverted-U bicycle racks (biciestacionamientos IDU)
 * - Curb storm-drain grates (sumideros)
 * - Concrete utility poles with transformers & sagging overhead cables (1 LineSegments draw call!)
 */
export function buildBogotaUrbanFurniture(siteGroup, maxAnisotropy = 4) {
  const dummy = new THREE.Object3D();

  // =========================================================================
  // 1. BOGOTÁ METALLIC PEDESTAL TRASH BINS (CANECAS) — 3 InstancedMeshes
  // =========================================================================
  const binPts = [
    [-35.0, 18.0], [-35.0, 32.0], [-35.0, 50.0], [-35.0, 76.0], [-35.0, -10.0], [-35.0, -40.0],
    [-49.4, 16.0], [-49.4, 34.0], [-49.4, 60.0], [-49.4, 72.0], [-49.4, -18.0],
    [-70.0, 18.0], [-86.0, 18.0], [-102.0, 18.0], [-78.0, 34.0], [-96.0, 34.0],
    [-135.4, 34.0], [-135.4, 44.0],
    [37.2, 10.0], [37.2, 42.0], [37.2, 74.0], [37.2, -24.0],
    [54.0, -63.0], [72.0, -63.0], [88.0, -63.0], [104.0, -63.0],
    [125.0, -30.0], [125.0, -12.0],
  ];
  const binPostInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.055, 0.065, 1.02, 8),
    new THREE.MeshStandardMaterial({ color: '#262a30', roughness: 0.55, metalness: 0.65 }),
    binPts.length
  );
  const binDrumInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.24, 0.21, 0.58, 12),
    new THREE.MeshStandardMaterial({ color: '#4c545e', roughness: 0.42, metalness: 0.55 }),
    binPts.length
  );
  const binRingInst = new THREE.InstancedMesh(
    new THREE.TorusGeometry(0.23, 0.032, 6, 14),
    new THREE.MeshStandardMaterial({ color: '#2f8a57', roughness: 0.45 }),
    binPts.length
  );
  binDrumInst.castShadow = true;

  binPts.forEach(([u, v], idx) => {
    dummy.position.set(u, 0.52, v);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    binPostInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(u, 0.72, v);
    dummy.updateMatrix();
    binDrumInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(u, 1.01, v);
    dummy.rotation.set(Math.PI / 2, 0, 0);
    dummy.updateMatrix();
    binRingInst.setMatrixAt(idx, dummy.matrix);
  });
  [binPostInst, binDrumInst, binRingInst].forEach((m) => {
    m.matrixAutoUpdate = false;
    m.updateMatrix();
    siteGroup.add(m);
  });

  // =========================================================================
  // 2. INVERTED-U BICYCLE RACKS (BICIESTACIONAMIENTOS IDU)
  // =========================================================================
  const rackCenters = [
    [-33.2, 27.5, 0], // Portería Unidad 6
    [-51.8, 25.0, 0], // Entrada Parque de Techo
    [-51.8, 63.0, 0], // CAI de Techo
    [60.0, -63.0, Math.PI / 2], // FX Gym Mandalay
    [88.0, -62.8, Math.PI / 2], // Coratiendas Mandalay
    [133.5, -24.0, 0], // Colegio Mandalay
    [-134.8, 37.0, 0], // Panadería La Espiguita
  ];
  const rackMat = new THREE.MeshStandardMaterial({ color: '#8f98a2', roughness: 0.35, metalness: 0.78 });
  const legInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.035, 0.78, 8), rackMat, rackCenters.length * 6);
  const topInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.035, 0.74, 8), rackMat, rackCenters.length * 3);
  let legIdx = 0;
  let topIdx = 0;

  rackCenters.forEach(([cu, cv, rot]) => {
    const cos = Math.cos(rot);
    const sin = Math.sin(rot);
    for (let k = -1; k <= 1; k++) {
      const off = k * 0.68;
      const rx = cu + off * cos;
      const rz = cv + off * sin;

      for (const s of [-0.36, 0.36]) {
        dummy.position.set(rx - s * sin, 0.42, rz + s * cos);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        legInst.setMatrixAt(legIdx++, dummy.matrix);
      }

      dummy.position.set(rx, 0.81, rz);
      dummy.rotation.set(Math.PI / 2, 0, -rot);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      topInst.setMatrixAt(topIdx++, dummy.matrix);
    }
  });
  [legInst, topInst].forEach((m) => {
    m.matrixAutoUpdate = false;
    m.updateMatrix();
    siteGroup.add(m);
  });

  // =========================================================================
  // 3. CURB STORM-DRAIN GRATES (SUMIDEROS DE ALCANTARILLADO)
  // =========================================================================
  const gratePts = [
    [-36.9, -32, Math.PI / 2], [-36.9, 8, Math.PI / 2], [-36.9, 44, Math.PI / 2], [-36.9, 82, Math.PI / 2],
    [-48.0, -24, Math.PI / 2], [-48.0, 20, Math.PI / 2], [-48.0, 58, Math.PI / 2], [-48.0, 96, Math.PI / 2],
    [39.2, -20, Math.PI / 2], [39.2, 24, Math.PI / 2], [39.2, 68, Math.PI / 2],
    [-22, -48.6, 0], [18, -48.6, 0], [58, -48.6, 0], [-14, -61.4, 0], [64, -61.4, 0],
  ];
  const grateInst = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1.15, 0.56),
    new THREE.MeshStandardMaterial({
      map: createGrateTexture(maxAnisotropy),
      roughness: 0.65,
      metalness: 0.45,
    }),
    gratePts.length
  );
  gratePts.forEach(([u, v, rot], idx) => {
    dummy.position.set(u, 0.032, v);
    dummy.rotation.set(-Math.PI / 2, 0, rot);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    grateInst.setMatrixAt(idx, dummy.matrix);
  });
  grateInst.matrixAutoUpdate = false;
  grateInst.updateMatrix();
  siteGroup.add(grateInst);

  // =========================================================================
  // 4. COLOMBIAN TRAFFIC SIGNS (PARE, 30, 50, P, PEDESTRIAN)
  // =========================================================================
  const signDefs = [
    { u: -35.8, v: -47.2, rot: 0, kind: 'pare' },
    { u: -49.2, v: -62.5, rot: Math.PI, kind: 'pare' },
    { u: 37.8, v: -47.2, rot: 0, kind: 'pare' },
    { u: 51.8, v: -62.5, rot: Math.PI, kind: 'pare' },
    { u: -35.8, v: 18.0, rot: 0, kind: 'pedestrian' },
    { u: -49.2, v: 32.0, rot: Math.PI, kind: 'pedestrian' },
    { u: -35.8, v: 58.0, rot: 0, kind: 'limit30' },
    { u: -49.2, v: 70.0, rot: Math.PI, kind: 'pedestrian' },
    { u: -35.8, v: 40.0, rot: 0, kind: 'parking' },
    { u: 37.8, v: 12.0, rot: 0, kind: 'limit30' },
    { u: 68.0, v: -62.5, rot: -Math.PI / 2, kind: 'parking' },
    { u: 123.0, v: -36.0, rot: 0, kind: 'pedestrian' },
    { u: -134.5, v: 35.0, rot: 0, kind: 'limit30' },
    { u: -49.2, v: -170.0, rot: 0, kind: 'limit50' },
    { u: -49.2, v: 192.0, rot: Math.PI, kind: 'limit50' },
    { u: -322.0, v: -20.0, rot: 0, kind: 'limit50' },
  ];

  const signPoleInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.045, 0.05, 2.75, 8),
    new THREE.MeshStandardMaterial({ color: '#58606a', roughness: 0.45, metalness: 0.72 }),
    signDefs.length
  );
  signPoleInst.castShadow = true;
  signDefs.forEach((s, idx) => {
    dummy.position.set(s.u, 1.38, s.v);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    signPoleInst.setMatrixAt(idx, dummy.matrix);
  });
  signPoleInst.matrixAutoUpdate = false;
  signPoleInst.updateMatrix();
  siteGroup.add(signPoleInst);

  // Group sign plates by kind (5 tiny InstancedMeshes)
  const signsByKind = { pare: [], limit30: [], limit50: [], parking: [], pedestrian: [] };
  signDefs.forEach((s) => signsByKind[s.kind].push(s));
  const plateGeo = new THREE.PlaneGeometry(0.76, 0.76);
  for (const [kind, list] of Object.entries(signsByKind)) {
    if (!list.length) continue;
    const mat = new THREE.MeshStandardMaterial({
      map: createRoadSignCanvasTexture(kind, maxAnisotropy),
      transparent: true,
      alphaTest: 0.2,
      roughness: 0.35,
      metalness: 0.2,
      side: THREE.DoubleSide,
    });
    const inst = new THREE.InstancedMesh(plateGeo, mat, list.length);
    list.forEach((s, idx) => {
      dummy.position.set(s.u, 2.65, s.v);
      dummy.rotation.set(0, s.rot, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
    });
    inst.matrixAutoUpdate = false;
    inst.updateMatrix();
    siteGroup.add(inst);
  }

  // =========================================================================
  // 5. WORKING ANIMATED BOGOTÁ TRAFFIC LIGHTS (SEMÁFOROS AT 6 INTERSECTIONS)
  // =========================================================================
  const intersections = [
    { u: -42.5, v: -55.0 }, // Cra. 78B × Av. Calle 3
    { u: 44.5, v: -55.0 },  // Cra. 78 × Av. Calle 3
    { u: -42.5, v: 98.0 },  // Cra. 78B × Calle 26 Sur
    { u: 129.0, v: -55.0 }, // Cra. 75 × Av. Calle 3 (Mandalay)
    { u: -42.5, v: -185.0 }, // Cra. 78B × Av. de las Américas
    { u: -42.5, v: 205.0 }, // Cra. 78B × Av. Primero de Mayo
  ];

  // Shared cycling materials for NS axis vs EW axis
  const nsRedMat = new THREE.MeshStandardMaterial({ color: '#451212', emissive: new THREE.Color('#ff2a2a'), emissiveIntensity: 0.05, roughness: 0.25 });
  const nsAmbMat = new THREE.MeshStandardMaterial({ color: '#453410', emissive: new THREE.Color('#ffbe24'), emissiveIntensity: 0.05, roughness: 0.25 });
  const nsGrnMat = new THREE.MeshStandardMaterial({ color: '#103c22', emissive: new THREE.Color('#28f078'), emissiveIntensity: 1.6, roughness: 0.25 });

  const ewRedMat = new THREE.MeshStandardMaterial({ color: '#451212', emissive: new THREE.Color('#ff2a2a'), emissiveIntensity: 1.6, roughness: 0.25 });
  const ewAmbMat = new THREE.MeshStandardMaterial({ color: '#453410', emissive: new THREE.Color('#ffbe24'), emissiveIntensity: 0.05, roughness: 0.25 });
  const ewGrnMat = new THREE.MeshStandardMaterial({ color: '#103c22', emissive: new THREE.Color('#28f078'), emissiveIntensity: 0.05, roughness: 0.25 });

  const poleSteelMat = new THREE.MeshStandardMaterial({ color: '#272c33', roughness: 0.45, metalness: 0.7 });
  const headBoxMat = new THREE.MeshStandardMaterial({ color: '#181b20', roughness: 0.55 });
  const yellowBandMat = new THREE.MeshStandardMaterial({ color: '#e6b822', roughness: 0.5 });

  const tlGroup = new THREE.Group();
  tlGroup.userData.isDynamic = true; // preserve animated lens materials
  const lensGeo = new THREE.SphereGeometry(0.13, 8, 8);
  const headGeo = new THREE.BoxGeometry(0.42, 1.15, 0.36);

  intersections.forEach(({ u, v }) => {
    // 2 opposite cantilevered traffic light poles per intersection (NS + EW)
    const poles = [
      { pu: u + 7.4, pv: v + 7.6, armDirU: -1, armDirV: 0, axis: 'NS', faceRot: 0 },
      { pu: u - 7.4, pv: v - 7.6, armDirU: 0, armDirV: 1, axis: 'EW', faceRot: Math.PI / 2 },
    ];
    poles.forEach((p) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 5.8, 8), poleSteelMat);
      post.position.set(p.pu, 2.9, p.pv);
      post.castShadow = true;
      tlGroup.add(post);

      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.65, 8), yellowBandMat);
      band.position.set(p.pu, 1.25, p.pv);
      tlGroup.add(band);

      // Cantilever arm reaching over lane
      const armLen = 4.6;
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, armLen, 8), poleSteelMat);
      arm.position.set(p.pu + p.armDirU * (armLen / 2), 5.55, p.pv + p.armDirV * (armLen / 2));
      if (p.armDirU !== 0) arm.rotation.z = Math.PI / 2;
      else arm.rotation.x = Math.PI / 2;
      tlGroup.add(arm);

      // Signal box
      const hx = p.pu + p.armDirU * (armLen - 0.6);
      const hz = p.pv + p.armDirV * (armLen - 0.6);
      const head = new THREE.Mesh(headGeo, headBoxMat);
      head.position.set(hx, 5.15, hz);
      head.rotation.y = p.faceRot;
      tlGroup.add(head);

      const mats = p.axis === 'NS' ? [nsRedMat, nsAmbMat, nsGrnMat] : [ewRedMat, ewAmbMat, ewGrnMat];
      const ys = [5.48, 5.15, 4.82];
      for (let i = 0; i < 3; i++) {
        // Front & back lens so visible from either driving direction
        for (const side of [-0.17, 0.17]) {
          const lens = new THREE.Mesh(lensGeo, mats[i]);
          lens.position.set(
            hx + (p.axis === 'EW' ? side : 0),
            ys[i],
            hz + (p.axis === 'NS' ? side : 0)
          );
          tlGroup.add(lens);
        }
      }
    });
  });
  siteGroup.add(tlGroup);

  // =========================================================================
  // 6. CONCRETE UTILITY POLES + TRANSFORMERS + SAGGING OVERHEAD CABLES
  //    (All overhead wires drawn in 1 single LineSegments draw call!)
  // =========================================================================
  const poleLines = [
    // Cra. 78B West edge
    [
      [-49.5, -52], [-49.5, -24], [-49.5, 4], [-49.5, 32], [-49.5, 60], [-49.5, 88], [-49.5, 116],
    ],
    // Cra. 78 East edge
    [
      [51.2, -48], [51.2, -16], [51.2, 16], [51.2, 48], [51.2, 80], [51.2, 112],
    ],
    // Av. Calle 3 North edge (heading toward Mandalay & Coratiendas)
    [
      [-49.5, -62.5], [-18.0, -62.5], [14.0, -62.5], [48.0, -62.5], [82.0, -62.5], [116.0, -62.5],
    ],
  ];

  const allPolePts = [];
  const transformerPts = [];
  const wireVerts = [];

  const addCatenaryWire = (p1, p2, yTop, sag = 0.55) => {
    const segs = 6;
    for (let i = 0; i < segs; i++) {
      const t0 = i / segs;
      const t1 = (i + 1) / segs;
      const s0 = 4 * t0 * (1 - t0) * sag;
      const s1 = 4 * t1 * (1 - t1) * sag;
      wireVerts.push(
        p1[0] + (p2[0] - p1[0]) * t0, yTop - s0, p1[1] + (p2[1] - p1[1]) * t0,
        p1[0] + (p2[0] - p1[0]) * t1, yTop - s1, p1[1] + (p2[1] - p1[1]) * t1
      );
    }
  };

  poleLines.forEach((line, lIdx) => {
    line.forEach((pt, i) => {
      allPolePts.push({ u: pt[0], v: pt[1], alongX: lIdx === 2 });
      if (i % 3 === 1) transformerPts.push({ u: pt[0], v: pt[1] });
      if (i < line.length - 1) {
        const next = line[i + 1];
        // 3 overhead utility / telecom cables per span (high power + mid + low fiber bundle)
        addCatenaryWire(pt, next, 9.2, 0.45);
        addCatenaryWire(pt, next, 8.6, 0.52);
        addCatenaryWire(pt, next, 7.6, 0.65);
      }
    });
  });

  // Cross-street diagonal drops across Cra. 78B & Av. Calle 3 (classic Bogotá overhead look!)
  addCatenaryWire([-49.5, 4], [-35.5, 4], 7.8, 0.35);
  addCatenaryWire([-49.5, 60], [-35.5, 60], 7.8, 0.35);
  addCatenaryWire([14.0, -62.5], [14.0, -47.5], 7.9, 0.35);
  addCatenaryWire([82.0, -62.5], [82.0, -47.5], 7.9, 0.35);

  const utilPoleInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.11, 0.17, 9.6, 8),
    new THREE.MeshStandardMaterial({ color: '#9c9a92', roughness: 0.9 }),
    allPolePts.length
  );
  const crossArmInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.5, 0.1, 0.1),
    new THREE.MeshStandardMaterial({ color: '#6b6e72', roughness: 0.65, metalness: 0.4 }),
    allPolePts.length
  );
  allPolePts.forEach((p, idx) => {
    dummy.position.set(p.u, 4.8, p.v);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    utilPoleInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(p.u, 9.15, p.v);
    dummy.rotation.set(0, p.alongX ? Math.PI / 2 : 0, 0);
    dummy.updateMatrix();
    crossArmInst.setMatrixAt(idx, dummy.matrix);
  });
  [utilPoleInst, crossArmInst].forEach((m) => {
    m.matrixAutoUpdate = false;
    m.updateMatrix();
    siteGroup.add(m);
  });

  // Cylindrical pole-mounted electrical transformers (transformadores Codensa/Enel)
  const transInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.85, 10),
    new THREE.MeshStandardMaterial({ color: '#7a8086', roughness: 0.6, metalness: 0.35 }),
    transformerPts.length
  );
  transformerPts.forEach((p, idx) => {
    dummy.position.set(p.u + 0.35, 7.6, p.v);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    transInst.setMatrixAt(idx, dummy.matrix);
  });
  transInst.matrixAutoUpdate = false;
  transInst.updateMatrix();
  siteGroup.add(transInst);

  // Single-draw-call sagging overhead cables
  const wireGeo = new THREE.BufferGeometry();
  wireGeo.setAttribute('position', new THREE.Float32BufferAttribute(wireVerts, 3));
  const wireLines = new THREE.LineSegments(
    wireGeo,
    new THREE.LineBasicMaterial({ color: '#1b1d20', transparent: true, opacity: 0.72 })
  );
  wireLines.matrixAutoUpdate = false;
  wireLines.updateMatrix();
  siteGroup.add(wireLines);

  // =========================================================================
  // 7. ANIMATED TRAFFIC LIGHT CYCLE (18s full cycle: Green 7s -> Amber 2s -> Red 9s)
  // =========================================================================
  let lastPhase = -1;
  function update(dt, elapsed, nightFactor = 0) {
    const t = elapsed % 18;
    const phase = t < 7 ? 0 : t < 9 ? 1 : t < 16 ? 2 : 3;
    const bright = 1.45 + nightFactor * 1.1;
    const dim = 0.04;

    if (phase !== lastPhase || nightFactor > 0.05) {
      lastPhase = phase;
      // Phase 0: NS Green, EW Red
      // Phase 1: NS Amber, EW Red
      // Phase 2: NS Red, EW Green
      // Phase 3: NS Red, EW Amber
      nsGrnMat.emissiveIntensity = phase === 0 ? bright : dim;
      nsAmbMat.emissiveIntensity = phase === 1 ? bright : dim;
      nsRedMat.emissiveIntensity = phase >= 2 ? bright : dim;

      ewRedMat.emissiveIntensity = phase <= 1 ? bright : dim;
      ewGrnMat.emissiveIntensity = phase === 2 ? bright : dim;
      ewAmbMat.emissiveIntensity = phase === 3 ? bright : dim;
    }
  }

  return { update };
}
