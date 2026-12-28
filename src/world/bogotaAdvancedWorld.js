import * as THREE from 'three';
import { localToWorld } from './siteTransform.js';

function createPuddleTexture() {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(205, 224, 240, 0.95)');
  g.addColorStop(0.62, 'rgba(180, 206, 228, 0.72)');
  g.addColorStop(0.86, 'rgba(145, 174, 202, 0.25)');
  g.addColorStop(1, 'rgba(120, 150, 180, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function evalRoundaboutOuter(u, baseV, signOut) {
  const targetPeak = -185 + signOut * 14.8;
  const extra = targetPeak - baseV;
  const dx = u + 66;
  const sigma = 18.5;
  const g = Math.exp(-(dx * dx) / (2 * sigma * sigma));
  const v = baseV + extra * g;
  const dvdu = extra * g * (-dx / (sigma * sigma));
  return { v, dvdu };
}

/**
 * Phase F (Advanced) — Living Atmospheric & Interactive Bogotá Details:
 * 1. Two 3-car elevated Metro de Bogotá Línea 1 test trains gliding atop both completed
 *    concrete viaduct spans on Av. Primero de Mayo (v = 205, y = 10.5m) with glowing cabins/lights
 * 2. 10 Bogotano cyclists pedaling smoothly along red ciclorrutas & Parque de Techo (InstancedMesh)
 * 3. Flock of 18 Sabana birds (copetones/palomas) soaring with flapping wings over Techo, Banderas & Timiza
 * 4. 36 dynamic rain-activated reflective road puddles (charcos bogotanos) that fade in during aguaceros
 * 5. Smooth Catmull-Rom cinematic Aerial Drone Tour across Kennedy's 6 signature landmarks
 */
export function buildBogotaAdvancedWorld(siteGroup) {
  const dummy = new THREE.Object3D();

  // =========================================================================
  // 1. METRO DE BOGOTÁ · LÍNEA 1 ELEVATED TEST TRAINS (2 x 3-Car Shuttles)
  // =========================================================================
  const trainSilverMat = new THREE.MeshStandardMaterial({ color: '#d8dee6', roughness: 0.26, metalness: 0.62 });
  const trainRedMat = new THREE.MeshStandardMaterial({ color: '#c81d25', roughness: 0.34, metalness: 0.28 });
  const trainWinMat = new THREE.MeshStandardMaterial({
    color: '#1b2836',
    emissive: new THREE.Color('#ffda88'),
    emissiveIntensity: 0.22,
    roughness: 0.14,
    metalness: 0.55,
  });
  const trainLedMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: new THREE.Color('#fff5d4'),
    emissiveIntensity: 0.85,
    roughness: 0.15,
  });

  function createMetroTrainMesh() {
    const g = new THREE.Group();
    g.userData.isDynamic = true;
    const carLen = 7.4;
    const gap = 0.45;
    for (let c = -1; c <= 1; c++) {
      const cx = c * (carLen + gap);
      const body = new THREE.Mesh(new THREE.BoxGeometry(carLen, 2.35, 2.45), trainSilverMat);
      body.position.set(cx, 1.38, 0);
      body.castShadow = true;
      g.add(body);

      // Signature Bogotá Metro crimson belt along lower body & roof trim
      const belt = new THREE.Mesh(new THREE.BoxGeometry(carLen + 0.04, 0.36, 2.5), trainRedMat);
      belt.position.set(cx, 0.58, 0);
      g.add(belt);

      // Continuous panoramic cabin windows (warmly illuminated at dusk & night)
      const win = new THREE.Mesh(new THREE.BoxGeometry(carLen - 0.5, 0.96, 2.52), trainWinMat);
      win.position.set(cx, 1.62, 0);
      g.add(win);

      // Bogie undercarriage
      const bogie = new THREE.Mesh(new THREE.BoxGeometry(carLen - 0.8, 0.38, 1.8), trainWinMat);
      bogie.position.set(cx, 0.2, 0);
      g.add(bogie);
    }
    // Glowing white/red LED nose strips on both ends of the bidirectional Metro train
    const ledE = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.3, 1.9), trainLedMat);
    ledE.position.set(11.6, 1.05, 0);
    g.add(ledE);
    const ledW = ledE.clone();
    ledW.position.x = -11.6;
    g.add(ledW);
    return g;
  }

  // Strictly confined to the 78m completed viaduct spans (West: u∈[-198..-120], East: u∈[40..118])
  const metroTrains = [
    { mesh: createMetroTrainMesh(), uMin: -183, uMax: -135, v: 205 - 1.9, speed: 0.24, phase: 0.0 },
    { mesh: createMetroTrainMesh(), uMin: 55, uMax: 103, v: 205 + 1.9, speed: 0.21, phase: 2.1 },
  ];
  metroTrains.forEach((tr) => {
    tr.mesh.position.set((tr.uMin + tr.uMax) / 2, 10.56, tr.v);
    siteGroup.add(tr.mesh);
  });

  // =========================================================================
  // 2. 10 BOGOTÁ CYCLISTS ON RED CICLORRUTAS & PARQUE DE TECHO (Instanced)
  // =========================================================================
  const cyclistRoutes = [
    // Av. de las Américas red ciclorruta (curving cleanly outside Monumento Banderas!)
    { axis: 'ew', fixed: -195.8, signOut: -1, min: -410, max: 295, dir: -1, pos: -20, speed: 6.2, roundabout: true },
    { axis: 'ew', fixed: -195.8, signOut: -1, min: -410, max: 295, dir: -1, pos: -220, speed: 5.8, roundabout: true },
    { axis: 'ew', fixed: -174.2, signOut: 1, min: -410, max: 295, dir: 1, pos: -135, speed: 6.0, roundabout: true },
    { axis: 'ew', fixed: -174.2, signOut: 1, min: -410, max: 295, dir: 1, pos: 80, speed: 6.4, roundabout: true },
    // Av. Primero de Mayo outer bike corridor (clear of cars & Metro work zone)
    { axis: 'ew', fixed: 194.6, signOut: -1, min: -380, max: 280, dir: -1, pos: -80, speed: 5.7, roundabout: false },
    { axis: 'ew', fixed: 215.4, signOut: 1, min: -380, max: 280, dir: 1, pos: 45, speed: 5.9, roundabout: false },
    // Av. Ciudad de Cali red ciclorruta
    { axis: 'ns', fixed: -345.8, signOut: -1, min: -310, max: 310, dir: -1, pos: 30, speed: 6.1, roundabout: false },
    { axis: 'ns', fixed: -324.2, signOut: 1, min: -310, max: 310, dir: 1, pos: -110, speed: 5.8, roundabout: false },
    // Parque de Techo & Cra. 78B neighborhood ciclovía riders
    { axis: 'ns', fixed: -50.6, signOut: -1, min: -40, max: 110, dir: 1, pos: 15, speed: 4.8, roundabout: false },
    { axis: 'ew', fixed: -61.8, signOut: -1, min: -160, max: 120, dir: 1, pos: -30, speed: 5.1, roundabout: false },
  ];

  const cycCount = cyclistRoutes.length;
  const bikeFrameMat = new THREE.MeshStandardMaterial({ color: '#1f2937', roughness: 0.4, metalness: 0.65 });
  const jerseyMat = new THREE.MeshStandardMaterial({ roughness: 0.65 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 });
  const bikeWheelMat = new THREE.MeshStandardMaterial({ color: '#181a1e', roughness: 0.85 });
  const bikeLedMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: new THREE.Color('#fff2b2'),
    emissiveIntensity: 0.35,
  });

  const cycFrameInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.18, 0.42, 1.38), bikeFrameMat, cycCount);
  const cycRiderInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.38, 0.68, 0.34), jerseyMat, cycCount);
  const cycHelmetInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 8, 6), helmetMat, cycCount);
  const cycWheelInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 10), bikeWheelMat, cycCount * 2);
  const cycLedInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 6, 6), bikeLedMat, cycCount);

  const jerseyPalette = [
    new THREE.Color('#eab308'), // Amarillo Colombia
    new THREE.Color('#2563eb'), // Azul ruta
    new THREE.Color('#ef4444'), // Rojo ciclista
    new THREE.Color('#10b981'), // Verde neón
    new THREE.Color('#f97316'), // Naranja reflectivo
  ];
  cyclistRoutes.forEach((_, idx) => {
    cycRiderInst.setColorAt(idx, jerseyPalette[idx % jerseyPalette.length]);
  });
  if (cycRiderInst.instanceColor) cycRiderInst.instanceColor.needsUpdate = true;
  [cycFrameInst, cycRiderInst, cycHelmetInst, cycWheelInst, cycLedInst].forEach((m) => {
    m.userData.isDynamic = true;
    m.frustumCulled = false;
    siteGroup.add(m);
  });

  // =========================================================================
  // 3. SABANA DE BOGOTÁ SOARING BIRDS (18 Flapping Birds — 2 InstancedMeshes!)
  // =========================================================================
  const birdFlocks = [
    { cu: -85, cv: 26, r: 34, y: 24 },   // Parque de Techo
    { cu: -66, cv: -185, r: 42, y: 28 }, // Monumento a las Banderas
    { cu: 115, cv: 265, r: 46, y: 26 },  // Parque Timiza
  ];
  const birds = [];
  birdFlocks.forEach((f, fIdx) => {
    for (let k = 0; k < 6; k++) {
      birds.push({
        cu: f.cu,
        cv: f.cv,
        r: f.r + (k % 3) * 6,
        y: f.y + (k % 4) * 2.2,
        speed: 0.24 + (k % 3) * 0.04,
        phase: fIdx * 2.1 + k * 1.05,
      });
    }
  });
  const birdMat = new THREE.MeshStandardMaterial({ color: '#e5e7eb', roughness: 0.85, side: THREE.DoubleSide });
  const wingGeo = new THREE.BoxGeometry(0.48, 0.03, 0.22);
  wingGeo.translate(0.24, 0, 0); // pivot at bird spine!
  const birdLeftInst = new THREE.InstancedMesh(wingGeo, birdMat, birds.length);
  const birdRightInst = new THREE.InstancedMesh(wingGeo, birdMat, birds.length);
  [birdLeftInst, birdRightInst].forEach((m) => {
    m.userData.isDynamic = true;
    m.frustumCulled = false;
    siteGroup.add(m);
  });

  // =========================================================================
  // 4. DYNAMIC REFLECTIVE RAIN PUDDLES (Charcos Bogotanos — 1 InstancedMesh!)
  // =========================================================================
  const puddlePts = [
    // Cra. 78B & Unidad 6 / Unidad 7 / Parque de Techo
    [-41.5, 16, 4.4, 2.6], [-44.2, 34, 5.2, 3.0], [-40.8, 58, 4.8, 2.8], [-44.5, 82, 5.0, 2.9],
    [-42.2, -14, 4.6, 2.6], [-43.8, -38, 4.4, 2.8], [-78, 26, 6.2, 4.0], [-96, 26, 5.8, 3.8],
    // Av. Calle 3 & Mandalay
    [-12, -55, 5.2, 2.8], [26, -54, 4.8, 2.6], [66, -56, 5.4, 2.8], [94, -54, 5.6, 3.0],
    [-110, -55, 5.0, 2.8], [-170, -54, 4.8, 2.8],
    // Cra. 78f (La Espiguita)
    [-136.5, 36, 4.2, 2.5], [-136.5, 58, 4.5, 2.6],
    // Av. de las Américas (Banderas & Mandalay)
    [-145, -177, 6.4, 3.2], [-115, -193, 6.0, 3.0], [-40, -177, 6.2, 3.2], [20, -193, 6.0, 3.2],
    [90, -177, 6.5, 3.2], [155, -193, 5.8, 3.0], [-220, -178, 6.0, 3.0],
    // Av. Primero de Mayo (Obra Metro outer lanes!)
    [-165, 196.8, 5.8, 2.6], [-110, 213.2, 6.0, 2.6], [-48, 196.8, 5.6, 2.6], [42, 213.2, 6.2, 2.6],
    [108, 196.8, 5.8, 2.6], [160, 213.2, 6.0, 2.6],
    // Av. Ciudad de Cali & Av. Boyacá
    [-327, -70, 5.6, 3.0], [-343, 45, 5.8, 3.0], [-327, 145, 5.8, 3.0],
    [304, -65, 5.8, 3.0], [316, 75, 5.8, 3.0], [304, 165, 5.8, 3.0], [-14, 255, 5.6, 3.2],
  ];

  const puddleMat = new THREE.MeshStandardMaterial({
    map: createPuddleTexture(),
    color: '#cce3f7',
    emissive: new THREE.Color('#5a8ab8'),
    emissiveIntensity: 0.28,
    transparent: true,
    opacity: 0.0,
    roughness: 0.05,
    metalness: 0.82,
    envMapIntensity: 1.85,
    depthWrite: false,
  });
  const puddleInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), puddleMat, puddlePts.length);
  puddleInst.visible = false;
  puddleInst.userData.isDynamic = true;
  puddlePts.forEach(([u, v, sx, sz], idx) => {
    dummy.position.set(u, 0.048, v);
    dummy.rotation.set(-Math.PI / 2, 0, (idx * 0.7) % Math.PI);
    dummy.scale.set(sx, sz, 1);
    dummy.updateMatrix();
    puddleInst.setMatrixAt(idx, dummy.matrix);
  });
  puddleInst.instanceMatrix.needsUpdate = true;
  puddleInst.matrixAutoUpdate = false;
  puddleInst.updateMatrix();
  siteGroup.add(puddleInst);

  let rainWetness = 0;

  // =========================================================================
  // 5. CINEMATIC AERIAL DRONE TOUR ACROSS KENNEDY ("Tour Aéreo Kennedy")
  // =========================================================================
  const tourStops = [
    { label: 'Barrio Techo · Unidad 6 y Cra. 78B', camUV: [-62, 52], camY: 22, lookUV: [-8, 18], lookY: 6 },
    { label: 'Parque de Techo y Zona Gastronómica', camUV: [-58, 96], camY: 20, lookUV: [-76, 36], lookY: 5 },
    { label: 'Glorieta Monumento a las Banderas · Av. Américas', camUV: [-46, -142], camY: 20, lookUV: [-76, -185], lookY: 6 },
    { label: 'Estación Banderas y TransMilenio', camUV: [-168, -148], camY: 22, lookUV: [-115, -185], lookY: 5 },
    { label: 'Obra Metro de Bogotá Línea 1 · Av. 1.º de Mayo', camUV: [-125, 162], camY: 23, lookUV: [-155, 205], lookY: 9 },
    { label: 'Coratiendas & FX Gym · Mandalay', camUV: [52, -26], camY: 20, lookUV: [88, -68], lookY: 5 },
  ];

  const camPts = tourStops.map((s) => {
    const w = localToWorld(s.camUV[0], s.camUV[1]);
    return new THREE.Vector3(w.x, s.camY, w.z);
  });
  const lookPts = tourStops.map((s) => {
    const w = localToWorld(s.lookUV[0], s.lookUV[1]);
    return new THREE.Vector3(w.x, s.lookY, w.z);
  });
  const camCurve = new THREE.CatmullRomCurve3(camPts, true, 'catmullrom', 0.45);
  const lookCurve = new THREE.CatmullRomCurve3(lookPts, true, 'catmullrom', 0.45);
  const tmpCamPos = new THREE.Vector3();
  const tmpLookPos = new THREE.Vector3();

  let tourActive = false;
  let tourProgress = 0;

  function setTourActive(next) {
    tourActive = Boolean(next);
    if (tourActive) tourProgress = 0;
    return tourActive;
  }

  function updateTourCamera(dt, camera) {
    if (!tourActive) return null;
    tourProgress = (tourProgress + dt * 0.022) % 1; // ~45 seconds full scenic Kennedy tour
    camCurve.getPointAt(tourProgress, tmpCamPos);
    lookCurve.getPointAt(tourProgress, tmpLookPos);
    camera.position.lerp(tmpCamPos, 1 - Math.exp(-dt * 4.5));
    camera.lookAt(tmpLookPos);
    const stopIdx = Math.floor(tourProgress * tourStops.length) % tourStops.length;
    return tourStops[stopIdx].label;
  }

  // =========================================================================
  // PER-FRAME UPDATE
  // =========================================================================
  function update(dt, elapsed, nightFactor, isRaining) {
    const safeDt = Math.min(dt, 0.05);

    // 1. Elevated Metro de Bogotá test trains gliding smoothly back & forth
    trainWinMat.emissiveIntensity = 0.16 + nightFactor * 1.15;
    trainLedMat.emissiveIntensity = 0.55 + nightFactor * 1.55;
    for (const tr of metroTrains) {
      // Smooth sine shuttle with gentle dwell pause at both ends of the viaduct test track
      const raw = Math.sin(elapsed * tr.speed + tr.phase);
      const eased = Math.max(-1, Math.min(1, raw * 1.18));
      const t = (eased + 1) * 0.5;
      tr.mesh.position.x = tr.uMin + (tr.uMax - tr.uMin) * t;
    }

    // 2. 10 Bogotano cyclists on ciclorrutas
    bikeLedMat.emissiveIntensity = 0.25 + nightFactor * 1.8;
    for (let i = 0; i < cycCount; i++) {
      const r = cyclistRoutes[i];
      r.pos += r.dir * r.speed * safeDt;
      if (r.dir > 0 && r.pos > r.max) r.pos = r.min;
      if (r.dir < 0 && r.pos < r.min) r.pos = r.max;

      let u = r.fixed;
      let v = r.pos;
      let yaw = r.dir > 0 ? 0 : Math.PI;
      if (r.axis === 'ew') {
        u = r.pos;
        v = r.fixed;
        yaw = r.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        if (r.roundabout) {
          const rb = evalRoundaboutOuter(u, r.fixed, r.signOut);
          v = rb.v;
          yaw = Math.atan2(r.dir, r.dir * rb.dvdu);
        }
      }

      const sinY = Math.sin(yaw);
      const cosY = Math.cos(yaw);
      const pedalBob = Math.sin(elapsed * 9.5 + i * 1.7) * 0.03;

      dummy.position.set(u, 0.56, v);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      cycFrameInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(u - sinY * 0.08, 1.16 + pedalBob, v - cosY * 0.08);
      dummy.rotation.set(0.18, yaw, 0);
      dummy.updateMatrix();
      cycRiderInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(u + sinY * 0.05, 1.62 + pedalBob, v + cosY * 0.05);
      dummy.rotation.set(0, yaw, 0);
      dummy.updateMatrix();
      cycHelmetInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(u + sinY * 0.68, 0.88, v + cosY * 0.68);
      dummy.updateMatrix();
      cycLedInst.setMatrixAt(i, dummy.matrix);

      for (let w = 0; w < 2; w++) {
        const wz = w === 0 ? 0.56 : -0.56;
        dummy.position.set(u + sinY * wz, 0.34, v + cosY * wz);
        dummy.rotation.set(0, yaw, Math.PI / 2);
        dummy.updateMatrix();
        cycWheelInst.setMatrixAt(i * 2 + w, dummy.matrix);
      }
    }
    cycFrameInst.instanceMatrix.needsUpdate = true;
    cycRiderInst.instanceMatrix.needsUpdate = true;
    cycHelmetInst.instanceMatrix.needsUpdate = true;
    cycWheelInst.instanceMatrix.needsUpdate = true;
    cycLedInst.instanceMatrix.needsUpdate = true;

    // 3. Flapping Sabana de Bogotá birds (roost quietly at deep night)
    const birdsVisible = nightFactor < 0.72;
    birdLeftInst.visible = birdsVisible;
    birdRightInst.visible = birdsVisible;
    if (birdsVisible) {
      for (let i = 0; i < birds.length; i++) {
        const b = birds[i];
        const ang = elapsed * b.speed + b.phase;
        const u = b.cu + Math.cos(ang) * b.r;
        const v = b.cv + Math.sin(ang * 2) * (b.r * 0.55);
        const du = -Math.sin(ang) * b.r * b.speed;
        const dv = Math.cos(ang * 2) * (b.r * 0.55) * 2 * b.speed;
        const yaw = Math.atan2(du, dv);
        const flap = Math.sin(elapsed * 9.2 + b.phase * 3.1) * 0.55;
        const by = b.y + Math.sin(elapsed * 1.4 + b.phase) * 1.2;

        dummy.position.set(u, by, v);
        dummy.rotation.set(0, yaw, flap);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        birdRightInst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(u, by, v);
        dummy.rotation.set(0, yaw + Math.PI, flap);
        dummy.updateMatrix();
        birdLeftInst.setMatrixAt(i, dummy.matrix);
      }
      birdLeftInst.instanceMatrix.needsUpdate = true;
      birdRightInst.instanceMatrix.needsUpdate = true;
    }

    // 4. Rain-activated reflective puddles (smooth wet/dry transition)
    const targetWet = isRaining ? 1.0 : 0.0;
    rainWetness += (targetWet - rainWetness) * Math.min(1, safeDt * 0.9);
    puddleInst.visible = rainWetness > 0.015;
    if (puddleInst.visible) {
      puddleMat.opacity = rainWetness * 0.76;
    }
  }

  update(0, 0, 0, false);

  return {
    update,
    setTourActive,
    isTourActive: () => tourActive,
    updateTourCamera,
  };
}
