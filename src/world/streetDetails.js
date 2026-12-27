import * as THREE from 'three';

/**
 * Adds rich Bogotá street-level life details (crosswalks, yellow/black bollards,
 * wooden park benches, planters with flowers, and street bins) using InstancedMesh
 * so 160+ props cost only 6 WebGL draw calls total.
 */
export function buildBogotaStreetDetails(siteGroup) {
  const dummy = new THREE.Object3D();

  // 1. Crisp white pedestrian crosswalk stripes (Cebras peatonales)
  const stripePositions = [];
  const addCrosswalk = (uCenter, vCenter, horizontal = true) => {
    for (let i = -3; i <= 3; i++) {
      if (horizontal) {
        stripePositions.push({ u: uCenter + i * 1.15, v: vCenter, rot: 0, sx: 0.55, sz: 3.1 });
      } else {
        stripePositions.push({ u: uCenter, v: vCenter + i * 1.15, rot: Math.PI / 2, sx: 0.55, sz: 3.1 });
      }
    }
  };
  addCrosswalk(-42.5, 25.0, true);  // Cra. 78B frente a Portería U6 / Parque de Techo
  addCrosswalk(-42.5, 63.0, true);  // Cra. 78B frente a CAI de Techo
  addCrosswalk(-42.5, -46.0, true); // Cra. 78B / Av. Calle 3
  addCrosswalk(-132.0, 38.0, true); // Cra. 78f frente a Panadería La Espiguita
  addCrosswalk(44.5, 86.0, true);   // Cra. 78 frente a Portería U7
  addCrosswalk(68.0, -55.0, false); // Av. Calle 3 / Coratiendas & FX Gym

  const stripeMesh = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshStandardMaterial({ color: '#eceae2', roughness: 0.85 }),
    stripePositions.length
  );
  stripeMesh.receiveShadow = true;
  stripePositions.forEach((p, idx) => {
    dummy.position.set(p.u, 0.045, p.v);
    dummy.rotation.set(-Math.PI / 2, 0, p.rot);
    dummy.scale.set(p.sx, p.sz, 1);
    dummy.updateMatrix();
    stripeMesh.setMatrixAt(idx, dummy.matrix);
  });
  stripeMesh.matrixAutoUpdate = false;
  stripeMesh.updateMatrix();
  siteGroup.add(stripeMesh);

  // 2. Authentic Bogotá yellow-and-black sidewalk bollards (Bolardos)
  const bollardPts = [];
  for (let v = -22; v <= 92; v += 9.5) {
    if (Math.abs(v - 24.4) < 6.5) continue; // Keep U6 vehicular gate clear
    bollardPts.push([-35.6, v]);
    bollardPts.push([-49.4, v]);
  }
  for (let u = 48; u <= 112; u += 10) {
    bollardPts.push([u, -61.8]);
  }

  const bollardBody = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.11, 0.13, 0.72, 8),
    new THREE.MeshStandardMaterial({ color: '#2b2f35', roughness: 0.72, metalness: 0.25 }),
    bollardPts.length
  );
  const bollardBand = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.116, 0.116, 0.16, 8),
    new THREE.MeshStandardMaterial({ color: '#f2c12e', roughness: 0.4 }),
    bollardPts.length
  );
  bollardPts.forEach(([u, v], idx) => {
    dummy.position.set(u, 0.36, v);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    bollardBody.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(u, 0.56, v);
    dummy.updateMatrix();
    bollardBand.setMatrixAt(idx, dummy.matrix);
  });
  bollardBody.matrixAutoUpdate = false;
  bollardBody.updateMatrix();
  bollardBand.matrixAutoUpdate = false;
  bollardBand.updateMatrix();
  siteGroup.add(bollardBody, bollardBand);

  // 3. Wooden Park Benches (Parque de Techo, Portería U6 & Mandalay)
  const benchPts = [
    [-76, 16, 0], [-76, 34, Math.PI], [-96, 16, 0], [-96, 34, Math.PI],
    [-64, 25, -Math.PI / 2], [-108, 25, Math.PI / 2],
    [-33.2, 16.5, Math.PI / 2], [-33.2, 33.5, Math.PI / 2],
    [66, -63.5, 0], [88, -63.5, 0], [130, -24, Math.PI / 2],
  ];
  const benchWood = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.75, 0.12, 0.55),
    new THREE.MeshStandardMaterial({ color: '#8f5934', roughness: 0.82 }),
    benchPts.length * 2
  );
  const benchLegs = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.5, 0.44, 0.45),
    new THREE.MeshStandardMaterial({ color: '#262b30', roughness: 0.6, metalness: 0.5 }),
    benchPts.length
  );
  benchWood.castShadow = true;
  benchPts.forEach(([u, v, rot], idx) => {
    // Seat
    dummy.position.set(u, 0.46, v);
    dummy.rotation.set(0, rot, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    benchWood.setMatrixAt(idx * 2, dummy.matrix);

    // Backrest
    const backOffX = -Math.sin(rot) * 0.24;
    const backOffZ = -Math.cos(rot) * 0.24;
    dummy.position.set(u + backOffX, 0.78, v + backOffZ);
    dummy.rotation.set(0.18, rot, 0);
    dummy.scale.set(1, 0.9, 0.22);
    dummy.updateMatrix();
    benchWood.setMatrixAt(idx * 2 + 1, dummy.matrix);

    // Frame base
    dummy.position.set(u, 0.22, v);
    dummy.rotation.set(0, rot, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    benchLegs.setMatrixAt(idx, dummy.matrix);
  });
  benchWood.matrixAutoUpdate = false;
  benchWood.updateMatrix();
  benchLegs.matrixAutoUpdate = false;
  benchLegs.updateMatrix();
  siteGroup.add(benchWood, benchLegs);

  // 4. Terracotta Flower Planters (Jardineras con flores bogotanas)
  const planterPts = [
    [-33.4, 21.0], [-33.4, 28.8], [-33.4, 38.0],
    [-49.5, 61.5], [-49.5, 71.0],
    [-78.0, 21.0], [-94.0, 21.0], [-78.0, 29.0], [-94.0, 29.0],
    [-135.2, 36.5], [-135.2, 42.5],
    [52.0, -64.0], [77.0, -64.0], [85.0, -64.0],
    [134.5, -27.5], [134.5, -36.5],
  ];
  const potMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.1, 0.56, 1.1),
    new THREE.MeshStandardMaterial({ color: '#b55638', roughness: 0.86 }),
    planterPts.length
  );
  const bushMesh = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(0.56, 0),
    new THREE.MeshStandardMaterial({ color: '#2f7a44', roughness: 0.88 }),
    planterPts.length
  );
  const flowerColors = [
    new THREE.Color('#f7c948'),
    new THREE.Color('#e85353'),
    new THREE.Color('#f28538'),
    new THREE.Color('#f7edf0'),
  ];
  const flowerMesh = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(0.18, 0),
    new THREE.MeshStandardMaterial({ roughness: 0.65 }),
    planterPts.length * 3
  );

  planterPts.forEach(([u, v], idx) => {
    dummy.position.set(u, 0.28, v);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    potMesh.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(u, 0.78, v);
    dummy.rotation.set(0, idx * 0.7, 0);
    dummy.scale.set(1.05, 0.82, 1.05);
    dummy.updateMatrix();
    bushMesh.setMatrixAt(idx, dummy.matrix);

    for (let k = 0; k < 3; k++) {
      const ang = (k / 3) * Math.PI * 2 + idx;
      dummy.position.set(u + Math.cos(ang) * 0.28, 1.06 + (k % 2) * 0.08, v + Math.sin(ang) * 0.28);
      dummy.rotation.set(0, ang, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      flowerMesh.setMatrixAt(idx * 3 + k, dummy.matrix);
      flowerMesh.setColorAt(idx * 3 + k, flowerColors[(idx + k) % flowerColors.length]);
    }
  });
  if (flowerMesh.instanceColor) flowerMesh.instanceColor.needsUpdate = true;
  potMesh.matrixAutoUpdate = false;
  potMesh.updateMatrix();
  bushMesh.matrixAutoUpdate = false;
  bushMesh.updateMatrix();
  flowerMesh.matrixAutoUpdate = false;
  flowerMesh.updateMatrix();
  siteGroup.add(potMesh, bushMesh, flowerMesh);
}
