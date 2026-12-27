import * as THREE from 'three';
import { createSignTexture } from './textures.js';

export function createWeatherAndLife(scene, siteGroup, maxAnisotropy = 8) {
  // =========================================================================
  // PHASE 3: RAIN PARTICLE SYSTEM (Bogotá drizzle/rain following camera)
  // =========================================================================
  const RAIN_COUNT = 1200;
  const rainPositions = new Float32Array(RAIN_COUNT * 3);
  for (let i = 0; i < RAIN_COUNT; i++) {
    rainPositions[i * 3] = (Math.random() - 0.5) * 140;
    rainPositions[i * 3 + 1] = Math.random() * 55;
    rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 140;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = new THREE.PointsMaterial({
    color: '#c8def2',
    size: 0.42,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  const rainPoints = new THREE.Points(rainGeo, rainMat);
  rainPoints.visible = false;
  scene.add(rainPoints);

  let weather = 'clear';
  function setWeather(mode) {
    weather = mode === 'rain' ? 'rain' : 'clear';
    rainPoints.visible = weather === 'rain';
    return weather;
  }

  // =========================================================================
  // PHASE 4: COLEGIO MANDALAY (East of Cra. 75, near Parque El Triángulo)
  // =========================================================================
  const colGroup = new THREE.Group();
  colGroup.position.set(148, 0, -32);
  const colWallMat = new THREE.MeshStandardMaterial({ color: '#e6dfd1', roughness: 0.85 });
  const colRoofMat = new THREE.MeshStandardMaterial({ color: '#2b5f8c', roughness: 0.72 });
  const colBody = new THREE.Mesh(new THREE.BoxGeometry(20, 7.2, 26), colWallMat);
  colBody.position.y = 3.6;
  colBody.castShadow = true;
  colGroup.add(colBody);
  const colRoof = new THREE.Mesh(new THREE.BoxGeometry(20.8, 0.45, 26.8), colRoofMat);
  colRoof.position.y = 7.42;
  colGroup.add(colRoof);
  const colSignTex = createSignTexture('COLEGIO MANDALAY', 'INSTITUCIÓN EDUCATIVA DISTRITAL', {
    width: 440,
    height: 92,
    bgColor: '#1b4770',
    fgColor: '#f2ece1',
    accentColor: '#f2c12e',
    subColor: '#d9e5f0',
    maxAnisotropy,
  });
  const colSign = new THREE.Mesh(
    new THREE.PlaneGeometry(10.0, 1.9),
    new THREE.MeshStandardMaterial({ map: colSignTex, roughness: 0.45 })
  );
  colSign.position.set(-10.12, 5.4, 0);
  colSign.rotation.y = -Math.PI / 2;
  colGroup.add(colSign);
  siteGroup.add(colGroup);

  // =========================================================================
  // PHASE 4+: ANIMATED PEDESTRIANS / AVATARES (Articulated limbs & archetypes)
  // =========================================================================
  const skinTones = ['#d4a381', '#c68f68', '#e0b796', '#a8704a', '#d8a679'];
  const hairColors = ['#1f1a17', '#3b281c', '#5c3d24', '#161618', '#4a3525'];
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#1e2024', roughness: 0.9 });

  function makeNpc(opts) {
    const g = new THREE.Group();
    const shirtMat = new THREE.MeshStandardMaterial({ color: opts.shirt, roughness: 0.72 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: opts.pants || '#2c3036', roughness: 0.85 });
    const skinMat = new THREE.MeshStandardMaterial({ color: opts.skin, roughness: 0.7 });
    const hairMat = new THREE.MeshStandardMaterial({ color: opts.hair, roughness: 0.8 });

    // Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.24), shirtMat);
    torso.position.y = 1.08;
    torso.castShadow = true;
    g.add(torso);

    // Optional backpack (Domiciliario / Estudiante)
    if (opts.backpack) {
      const packMat = new THREE.MeshStandardMaterial({ color: opts.backpack, roughness: 0.55 });
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.16), packMat);
      pack.position.set(0, 1.12, -0.18);
      pack.castShadow = true;
      g.add(pack);
    }

    // Articulated Legs
    const legGeo = new THREE.BoxGeometry(0.14, 0.62, 0.16);
    const shoeGeo = new THREE.BoxGeometry(0.15, 0.09, 0.24);
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.11, 0.74, 0);
    const llMesh = new THREE.Mesh(legGeo, pantsMat);
    llMesh.position.y = -0.31;
    llMesh.castShadow = true;
    leftLeg.add(llMesh);
    const lShoe = new THREE.Mesh(shoeGeo, shoeMat);
    lShoe.position.set(0, -0.66, 0.04);
    leftLeg.add(lShoe);
    g.add(leftLeg);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.11, 0.74, 0);
    const rlMesh = new THREE.Mesh(legGeo, pantsMat);
    rlMesh.position.y = -0.31;
    rlMesh.castShadow = true;
    rightLeg.add(rlMesh);
    const rShoe = new THREE.Mesh(shoeGeo, shoeMat);
    rShoe.position.set(0, -0.66, 0.04);
    rightLeg.add(rShoe);
    g.add(rightLeg);

    // Articulated Arms
    const armGeo = new THREE.BoxGeometry(0.11, 0.5, 0.12);
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.27, 1.32, 0);
    const laMesh = new THREE.Mesh(armGeo, shirtMat);
    laMesh.position.y = -0.22;
    leftArm.add(laMesh);
    const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), skinMat);
    lHand.position.y = -0.49;
    leftArm.add(lHand);
    g.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.27, 1.32, 0);
    const raMesh = new THREE.Mesh(armGeo, shirtMat);
    raMesh.position.y = -0.22;
    rightArm.add(raMesh);
    const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), skinMat);
    rHand.position.y = -0.49;
    rightArm.add(rHand);
    g.add(rightArm);

    // Head + Hair / Cap / Helmet
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), skinMat);
    head.position.y = 1.56;
    head.castShadow = true;
    g.add(head);

    if (opts.hat) {
      const hatMat = new THREE.MeshStandardMaterial({ color: opts.hat, roughness: 0.45 });
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.175, 0.11, 12), hatMat);
      cap.position.y = 1.66;
      g.add(cap);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.03, 0.16), hatMat);
      visor.position.set(0, 1.62, 0.14);
      g.add(visor);
    } else {
      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.165, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
      hair.position.y = 1.58;
      g.add(hair);
    }

    g.userData = { leftLeg, rightLeg, leftArm, rightArm };
    return g;
  }

  const walkerDefs = [
    // Parque de Techo
    { u0: -102, v0: 30, u1: -68, v1: 30, speed: 0.14, phase: 0.0, shirt: '#c94238', pants: '#274463' },
    { u0: -86, v0: 12, u1: -86, v1: 54, speed: 0.11, phase: 0.4, shirt: '#e0a82e', pants: '#2c3036', hat: '#1f4f82' },
    { u0: -60, v0: 20, u1: -60, v1: 48, speed: 0.12, phase: 0.2, shirt: '#327d4e', pants: '#3b3733', backpack: '#d9534f' },
    // CAI de Techo (Policía)
    { u0: -48.5, v0: 55, u1: -48.5, v1: 66, speed: 0.07, phase: 0.1, shirt: '#2b593f', pants: '#1e3f2d', hat: '#1e3f2d' },
    // Paradero SITP U6 & Domiciliario Cra. 78B
    { u0: -35.8, v0: 52, u1: -35.8, v1: 58, speed: 0.05, phase: 0.7, shirt: '#ff6b35', pants: '#22262b', backpack: '#ff6b35', hat: '#22262b' },
    { u0: -38.5, v0: 18, u1: -38.5, v1: 42, speed: 0.16, phase: 0.85, shirt: '#f0b429', pants: '#2b2d30', backpack: '#e63946' },
    // Unidad 6 interior
    { u0: -10.0, v0: 12, u1: 12.0, v1: 12, speed: 0.12, phase: 0.3, shirt: '#2c68a6', pants: '#3d4550' },
    { u0: 4.0, v0: 26, u1: 22.0, v1: 26, speed: 0.1, phase: 0.55, shirt: '#78429c', pants: '#2c3036' },
    // Unidad 7
    { u0: -25.0, v0: 58, u1: -25.0, v1: 78, speed: 0.1, phase: 0.5, shirt: '#d46c2c', pants: '#2d3540' },
    { u0: 10.0, v0: 76, u1: 30.0, v1: 76, speed: 0.09, phase: 0.15, shirt: '#e6e2d8', pants: '#2b394a' },
    // Colegio Mandalay (Estudiantes)
    { u0: 132, v0: -40, u1: 132, v1: -22, speed: 0.13, phase: 0.2, shirt: '#f2f2f2', pants: '#1e3a5f', backpack: '#2a9d8f' },
    { u0: 136, v0: -24, u1: 136, v1: -42, speed: 0.12, phase: 0.65, shirt: '#f2f2f2', pants: '#1e3a5f', backpack: '#e76f51' },
    // Coratiendas & FX Gym (Mandalay)
    { u0: 76, v0: -62, u1: 92, v1: -62, speed: 0.11, phase: 0.35, shirt: '#c94238', pants: '#2c3036', hat: '#c94238' },
    { u0: 46, v0: -62, u1: 62, v1: -62, speed: 0.13, phase: 0.75, shirt: '#1d3557', pants: '#457b9d', backpack: '#1d3557' },
    // FAC & U1/U2
    { u0: -261, v0: 16, u1: -261, v1: 24, speed: 0.06, phase: 0.9, shirt: '#4a5d43', pants: '#3b4a35', hat: '#3b4a35' },
    { u0: -138, v0: 14, u1: -138, v1: 34, speed: 0.11, phase: 0.45, shirt: '#e07a5f', pants: '#3d405b' },
  ];

  const walkers = walkerDefs.map((w, idx) => {
    const mesh = makeNpc({
      ...w,
      skin: skinTones[idx % skinTones.length],
      hair: hairColors[idx % hairColors.length],
    });
    siteGroup.add(mesh);
    return { ...w, mesh, prevT: 0 };
  });

  function update(dt, elapsed, cameraPos) {
    // Animate rain falling around the active camera
    if (weather === 'rain') {
      const posAttr = rainGeo.getAttribute('position');
      for (let i = 0; i < RAIN_COUNT; i++) {
        let y = posAttr.getY(i) - dt * 36.0;
        if (y < 0) y = 55;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
      rainPoints.position.set(cameraPos.x, 0, cameraPos.z);
    }

    // Animate walking pedestrians with swinging limbs and directional facing
    for (const w of walkers) {
      const phase = elapsed * w.speed * 4.0 + w.phase * Math.PI * 2;
      const t = (Math.sin(phase) + 1) * 0.5;
      const dir = Math.cos(phase) >= 0 ? 1 : -1;
      const u = w.u0 + (w.u1 - w.u0) * t;
      const v = w.v0 + (w.v1 - w.v0) * t;
      const stride = Math.sin(elapsed * 7.2 + w.phase * 10);
      const bob = Math.abs(stride) * 0.045;
      w.mesh.position.set(u, bob, v);
      w.mesh.rotation.y = Math.atan2((w.u1 - w.u0) * dir, (w.v1 - w.v0) * dir);

      const { leftLeg, rightLeg, leftArm, rightArm } = w.mesh.userData;
      const swing = stride * 0.48;
      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
      leftArm.rotation.x = -swing * 0.85;
      rightArm.rotation.x = swing * 0.85;
    }
  }

  return {
    setWeather,
    getWeather: () => weather,
    update,
  };
}
