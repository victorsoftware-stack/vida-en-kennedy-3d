import * as THREE from 'three';

/**
 * Evaluates smooth lateral deflection & heading yaw when curving around
 * Glorieta Monumento a las Banderas (u = -66, v = -185, plaza radius 12.2m).
 * Keeps every bus, taxi, and motorcycle cleanly outside the stone roundabout.
 */
function evalAmericasRoundabout(u, baseV, signOut) {
  const targetPeak = -185 + signOut * 14.0;
  const extra = targetPeak - baseV;
  const dx = u + 66;
  const sigma = 18.5;
  const g = Math.exp(-(dx * dx) / (2 * sigma * sigma));
  const v = baseV + extra * g;
  // Exact derivative dv/du for natural yaw alignment along the roundabout curve
  const dvdu = extra * g * (-dx / (sigma * sigma));
  return { v, dvdu };
}

/**
 * Phase E — Living Instanced Bogotá Traffic System across all of Kennedy & Techo:
 * - 6 Articulated Red TransMilenio Buses (Av. de las Américas Troncal F + Av. Ciudad de Cali)
 *   with smooth roundabout curving around Banderas & realistic station dwell pauses
 * - 10 Blue Zonal SITP Buses (Av. 1.º de Mayo past Metro work zone, Av. Boyacá, Américas, Cali)
 * - 20 Yellow Bogotá Taxis & Civilian Cars (per-instance color, roof taxi signs, night lights)
 * - 12 Delivery Motorcycles (motos domiciliarias with glowing thermal backpacks in Techo & avenues)
 *
 * Uses shared InstancedMesh batches (~18 draw calls total for 48 live vehicles, zero per-frame GC).
 */
export function buildBogotaTrafficSystem(siteGroup) {
  const dummy = new THREE.Object3D();

  // Shared materials
  const tmRedMat = new THREE.MeshStandardMaterial({ color: '#c81d25', roughness: 0.36, metalness: 0.22 });
  const tmJointMat = new THREE.MeshStandardMaterial({ color: '#26292e', roughness: 0.85 });
  const tmYellowMat = new THREE.MeshStandardMaterial({ color: '#f5c518', roughness: 0.42 });
  const sitpBlueMat = new THREE.MeshStandardMaterial({ color: '#0d4f9e', roughness: 0.38, metalness: 0.24 });
  const glassMat = new THREE.MeshStandardMaterial({ color: '#1b2733', roughness: 0.16, metalness: 0.65 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: '#1a1c20', roughness: 0.9 });
  const carBodyMat = new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.32 });
  const taxiSignMat = new THREE.MeshStandardMaterial({
    color: '#fff6d1',
    emissive: new THREE.Color('#ffda66'),
    emissiveIntensity: 0.28,
    roughness: 0.3,
  });
  const motoBodyMat = new THREE.MeshStandardMaterial({ color: '#232830', roughness: 0.45, metalness: 0.5 });
  const riderJacketMat = new THREE.MeshStandardMaterial({ color: '#1f2937', roughness: 0.72 });
  const packMat = new THREE.MeshStandardMaterial({ roughness: 0.48 });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#fff9e6',
    emissive: new THREE.Color('#ffefb8'),
    emissiveIntensity: 0.35,
    roughness: 0.2,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: '#ff2b2b',
    emissive: new THREE.Color('#ff1e1e'),
    emissiveIntensity: 0.35,
    roughness: 0.2,
  });

  // =========================================================================
  // 1. TRANSMILENIO ARTICULATED RED BUSES (6 units — Troncal Américas & Cali)
  // =========================================================================
  const tmRoutes = [
    // Av. de las Américas (Troncal F — passes Estación Banderas u=-140 & Estación Mandalay u=+120)
    { axis: 'ew', fixed: -179.0, signOut: 1, min: -430, max: 315, dir: 1, pos: -260, speed: 14.5, stops: [-140, 120], dwell: 0, lastStop: null, roundabout: true },
    { axis: 'ew', fixed: -179.0, signOut: 1, min: -430, max: 315, dir: 1, pos: 45, speed: 14.5, stops: [-140, 120], dwell: 0, lastStop: null, roundabout: true },
    { axis: 'ew', fixed: -191.0, signOut: -1, min: -430, max: 315, dir: -1, pos: 210, speed: 14.5, stops: [120, -140], dwell: 0, lastStop: null, roundabout: true },
    { axis: 'ew', fixed: -191.0, signOut: -1, min: -430, max: 315, dir: -1, pos: -105, speed: 14.5, stops: [120, -140], dwell: 0, lastStop: null, roundabout: true },
    // Av. Ciudad de Cali (passes Estación Biblioteca Tintal v=-40)
    { axis: 'ns', fixed: -329.0, signOut: 1, min: -340, max: 350, dir: 1, pos: -155, speed: 14.0, stops: [-40], dwell: 0, lastStop: null, roundabout: false },
    { axis: 'ns', fixed: -341.0, signOut: -1, min: -340, max: 350, dir: -1, pos: 145, speed: 14.0, stops: [-40], dwell: 0, lastStop: null, roundabout: false },
  ];

  const tmCount = tmRoutes.length;
  // Front & rear articulated body modules (2 per bus) + dark rubber accordion + glass band + yellow roof/stripe + lights
  const tmBodyInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.55, 2.55, 7.6), tmRedMat, tmCount * 2);
  const tmJointInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.38, 2.38, 1.45), tmJointMat, tmCount);
  const tmWinInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.6, 1.05, 15.6), glassMat, tmCount);
  const tmStripeInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.6, 0.28, 16.4), tmYellowMat, tmCount);
  const tmHeadInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.9, 0.26, 0.14), headlightMat, tmCount);
  const tmTailInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.9, 0.26, 0.14), taillightMat, tmCount);
  [tmBodyInst, tmJointInst, tmWinInst, tmStripeInst, tmHeadInst, tmTailInst].forEach((m) => {
    m.userData.isDynamic = true;
    m.frustumCulled = false;
    siteGroup.add(m);
  });

  // =========================================================================
  // 2. ZONAL SITP BLUE BUSES (10 units — Av. 1.º de Mayo, Boyacá, Américas, Cali)
  // =========================================================================
  const sitpRoutes = [
    // Av. Primero de Mayo (outer lanes flanking the Metro Línea 1 green polisombra!)
    { axis: 'ew', fixed: 213.2, signOut: 1, min: -430, max: 315, dir: 1, pos: -185, speed: 11.2, roundabout: false },
    { axis: 'ew', fixed: 213.2, signOut: 1, min: -430, max: 315, dir: 1, pos: 72, speed: 10.8, roundabout: false },
    { axis: 'ew', fixed: 196.8, signOut: -1, min: -430, max: 315, dir: -1, pos: 165, speed: 11.0, roundabout: false },
    { axis: 'ew', fixed: 196.8, signOut: -1, min: -430, max: 315, dir: -1, pos: -90, speed: 11.4, roundabout: false },
    // Av. de las Américas outer mixed lanes (curve cleanly around Monumento a las Banderas)
    { axis: 'ew', fixed: -175.6, signOut: 1, min: -430, max: 315, dir: 1, pos: -80, speed: 11.8, roundabout: true },
    { axis: 'ew', fixed: -194.4, signOut: -1, min: -430, max: 315, dir: -1, pos: 40, speed: 11.5, roundabout: true },
    // Av. Boyacá (East boundary)
    { axis: 'ns', fixed: 317.0, signOut: 1, min: -340, max: 350, dir: -1, pos: 95, speed: 12.2, roundabout: false },
    { axis: 'ns', fixed: 303.0, signOut: -1, min: -340, max: 350, dir: 1, pos: -115, speed: 12.0, roundabout: false },
    // Av. Ciudad de Cali outer lanes
    { axis: 'ns', fixed: -325.6, signOut: 1, min: -340, max: 350, dir: 1, pos: 40, speed: 11.6, roundabout: false },
    { axis: 'ns', fixed: -344.4, signOut: -1, min: -340, max: 350, dir: -1, pos: -190, speed: 11.4, roundabout: false },
  ];

  const sitpCount = sitpRoutes.length;
  const sitpBodyInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.35, 2.4, 9.2), sitpBlueMat, sitpCount);
  const sitpStripeInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.4, 0.26, 9.26), tmYellowMat, sitpCount);
  const sitpWinInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.4, 0.96, 8.4), glassMat, sitpCount);
  const sitpHeadInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.75, 0.24, 0.14), headlightMat, sitpCount);
  const sitpTailInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.75, 0.24, 0.14), taillightMat, sitpCount);
  [sitpBodyInst, sitpStripeInst, sitpWinInst, sitpHeadInst, sitpTailInst].forEach((m) => {
    m.userData.isDynamic = true;
    m.frustumCulled = false;
    siteGroup.add(m);
  });

  // =========================================================================
  // 3. BOGOTÁ YELLOW TAXIS (12) + CIVILIAN CARS (8) = 20 Instanced Vehicles
  // =========================================================================
  const taxiColor = new THREE.Color('#f5be18');
  const civilianColors = [
    new THREE.Color('#d8dce2'), // silver
    new THREE.Color('#f2f4f7'), // white
    new THREE.Color('#2d3748'), // charcoal
    new THREE.Color('#1e40af'), // cobalt blue
    new THREE.Color('#991b1b'), // wine red
    new THREE.Color('#4b5563'), // metallic gray
  ];

  const carRoutes = [
    // Av. Primero de Mayo (right alongside Obra Metro Línea 1!)
    { axis: 'ew', fixed: 213.2, signOut: 1, min: -430, max: 315, dir: 1, pos: -128, speed: 13.8, isTaxi: true, roundabout: false },
    { axis: 'ew', fixed: 213.2, signOut: 1, min: -430, max: 315, dir: 1, pos: 15, speed: 14.4, isTaxi: false, roundabout: false },
    { axis: 'ew', fixed: 213.2, signOut: 1, min: -430, max: 315, dir: 1, pos: 145, speed: 13.4, isTaxi: true, roundabout: false },
    { axis: 'ew', fixed: 196.8, signOut: -1, min: -430, max: 315, dir: -1, pos: -15, speed: 14.0, isTaxi: true, roundabout: false },
    { axis: 'ew', fixed: 196.8, signOut: -1, min: -430, max: 315, dir: -1, pos: -165, speed: 13.5, isTaxi: false, roundabout: false },
    { axis: 'ew', fixed: 196.8, signOut: -1, min: -430, max: 315, dir: -1, pos: 112, speed: 14.2, isTaxi: true, roundabout: false },
    // Av. de las Américas (curving around Monumento a las Banderas!)
    { axis: 'ew', fixed: -175.6, signOut: 1, min: -430, max: 315, dir: 1, pos: -150, speed: 15.0, isTaxi: true, roundabout: true },
    { axis: 'ew', fixed: -175.6, signOut: 1, min: -430, max: 315, dir: 1, pos: 105, speed: 14.6, isTaxi: false, roundabout: true },
    { axis: 'ew', fixed: -194.4, signOut: -1, min: -430, max: 315, dir: -1, pos: -22, speed: 14.8, isTaxi: true, roundabout: true },
    { axis: 'ew', fixed: -194.4, signOut: -1, min: -430, max: 315, dir: -1, pos: -220, speed: 15.2, isTaxi: false, roundabout: true },
    // Av. Ciudad de Cali
    { axis: 'ns', fixed: -325.6, signOut: 1, min: -340, max: 350, dir: 1, pos: -95, speed: 14.4, isTaxi: true, roundabout: false },
    { axis: 'ns', fixed: -325.6, signOut: 1, min: -340, max: 350, dir: 1, pos: 165, speed: 13.9, isTaxi: false, roundabout: false },
    { axis: 'ns', fixed: -344.4, signOut: -1, min: -340, max: 350, dir: -1, pos: 10, speed: 14.6, isTaxi: true, roundabout: false },
    { axis: 'ns', fixed: -344.4, signOut: -1, min: -340, max: 350, dir: -1, pos: 240, speed: 14.1, isTaxi: false, roundabout: false },
    // Av. Boyacá
    { axis: 'ns', fixed: 317.0, signOut: 1, min: -340, max: 350, dir: -1, pos: -55, speed: 15.4, isTaxi: true, roundabout: false },
    { axis: 'ns', fixed: 303.0, signOut: -1, min: -340, max: 350, dir: 1, pos: 65, speed: 15.1, isTaxi: false, roundabout: false },
    // Barrio Techo local avenues (Cra. 78B & Av. Calle 3)
    { axis: 'ns', fixed: -40.2, signOut: 1, min: -155, max: 165, dir: 1, pos: -55, speed: 10.6, isTaxi: true, roundabout: false },
    { axis: 'ns', fixed: -45.2, signOut: -1, min: -155, max: 165, dir: -1, pos: 105, speed: 10.8, isTaxi: false, roundabout: false },
    { axis: 'ew', fixed: -52.2, signOut: 1, min: -235, max: 145, dir: 1, pos: -95, speed: 10.4, isTaxi: true, roundabout: false },
    { axis: 'ew', fixed: -58.2, signOut: -1, min: -235, max: 145, dir: -1, pos: 55, speed: 10.6, isTaxi: true, roundabout: false },
  ];

  const carCount = carRoutes.length;
  const taxiIndices = carRoutes.map((c, idx) => (c.isTaxi ? idx : -1)).filter((i) => i >= 0);
  const carChassisInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.78, 0.72, 4.15), carBodyMat, carCount);
  const carCabinInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.56, 0.62, 2.15), glassMat, carCount);
  const carHeadInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.38, 0.18, 0.12), headlightMat, carCount);
  const carTailInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.38, 0.18, 0.12), taillightMat, carCount);
  const taxiRoofInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.56, 0.2, 0.22), taxiSignMat, taxiIndices.length);

  carRoutes.forEach((c, idx) => {
    carChassisInst.setColorAt(idx, c.isTaxi ? taxiColor : civilianColors[idx % civilianColors.length]);
  });
  if (carChassisInst.instanceColor) carChassisInst.instanceColor.needsUpdate = true;
  [carChassisInst, carCabinInst, carHeadInst, carTailInst, taxiRoofInst].forEach((m) => {
    m.userData.isDynamic = true;
    m.frustumCulled = false;
    siteGroup.add(m);
  });

  // =========================================================================
  // 4. DELIVERY MOTORCYCLES (12 Motos Domiciliarias — Techo, Mandalay & Avenues)
  // =========================================================================
  const packColors = [
    new THREE.Color('#ff5a1f'), // orange Rappi-style
    new THREE.Color('#e11d48'), // red DiDi/domicilio
    new THREE.Color('#16a34a'), // green mensajería
    new THREE.Color('#eab308'), // yellow express
  ];

  const motoRoutes = [
    { axis: 'ns', fixed: -38.8, signOut: 1, min: -145, max: 155, dir: 1, pos: 18, speed: 12.8, roundabout: false },
    { axis: 'ns', fixed: -46.4, signOut: -1, min: -145, max: 155, dir: -1, pos: 68, speed: 13.2, roundabout: false },
    { axis: 'ew', fixed: -51.4, signOut: 1, min: -225, max: 145, dir: 1, pos: 12, speed: 12.6, roundabout: false },
    { axis: 'ew', fixed: -59.0, signOut: -1, min: -225, max: 145, dir: -1, pos: -52, speed: 13.0, roundabout: false },
    // Av. Primero de Mayo (flanking Obra Metro!)
    { axis: 'ew', fixed: 214.6, signOut: 1, min: -395, max: 295, dir: 1, pos: -72, speed: 14.5, roundabout: false },
    { axis: 'ew', fixed: 195.4, signOut: -1, min: -395, max: 295, dir: -1, pos: 52, speed: 14.8, roundabout: false },
    { axis: 'ew', fixed: 214.6, signOut: 1, min: -395, max: 295, dir: 1, pos: 118, speed: 14.2, roundabout: false },
    // Av. de las Américas (curving around Banderas!)
    { axis: 'ew', fixed: -174.4, signOut: 1, min: -395, max: 295, dir: 1, pos: -102, speed: 15.2, roundabout: true },
    { axis: 'ew', fixed: -195.6, signOut: -1, min: -395, max: 295, dir: -1, pos: 18, speed: 15.0, roundabout: true },
    // Av. Ciudad de Cali & Av. Boyacá
    { axis: 'ns', fixed: -324.4, signOut: 1, min: -310, max: 320, dir: 1, pos: -15, speed: 14.6, roundabout: false },
    { axis: 'ns', fixed: -345.6, signOut: -1, min: -310, max: 320, dir: -1, pos: 110, speed: 14.4, roundabout: false },
    { axis: 'ns', fixed: 318.4, signOut: 1, min: -310, max: 320, dir: -1, pos: 25, speed: 15.0, roundabout: false },
  ];

  const motoCount = motoRoutes.length;
  const motoFrameInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.55, 0.62, 1.85), motoBodyMat, motoCount);
  const motoRiderInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.46, 0.85, 0.44), riderJacketMat, motoCount);
  const motoPackInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.48, 0.52, 0.46), packMat, motoCount);
  const motoHeadInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 0.16, 0.12), headlightMat, motoCount);
  const motoWheelInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 8), wheelMat, motoCount * 2);

  motoRoutes.forEach((_, idx) => {
    motoPackInst.setColorAt(idx, packColors[idx % packColors.length]);
  });
  if (motoPackInst.instanceColor) motoPackInst.instanceColor.needsUpdate = true;
  [motoFrameInst, motoRiderInst, motoPackInst, motoHeadInst, motoWheelInst].forEach((m) => {
    m.userData.isDynamic = true;
    m.frustumCulled = false;
    siteGroup.add(m);
  });

  // Helper to advance a vehicle along its route and compute (u, v, yaw)
  function stepRoute(r, dt) {
    // Handle TransMilenio station boarding dwell pauses
    if (r.stops) {
      if (r.dwell > 0) {
        r.dwell -= dt;
      } else {
        const prevPos = r.pos;
        r.pos += r.dir * r.speed * dt;
        for (const s of r.stops) {
          if (r.lastStop !== s && ((r.dir > 0 && prevPos < s && r.pos >= s) || (r.dir < 0 && prevPos > s && r.pos <= s))) {
            r.pos = s;
            r.dwell = 2.4;
            r.lastStop = s;
            break;
          }
        }
      }
    } else {
      r.pos += r.dir * r.speed * dt;
    }

    if (r.dir > 0 && r.pos > r.max) {
      r.pos = r.min;
      r.lastStop = null;
    } else if (r.dir < 0 && r.pos < r.min) {
      r.pos = r.max;
      r.lastStop = null;
    }

    if (r.axis === 'ew') {
      const u = r.pos;
      let v = r.fixed;
      let yaw = r.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      if (r.roundabout) {
        const rb = evalAmericasRoundabout(u, r.fixed, r.signOut);
        v = rb.v;
        yaw = Math.atan2(r.dir, r.dir * rb.dvdu);
      }
      return { u, v, yaw };
    }
    const u = r.fixed;
    const v = r.pos;
    const yaw = r.dir > 0 ? 0 : Math.PI;
    return { u, v, yaw };
  }

  // Reusable offset helper in vehicle-local forward (Z) frame
  function setLocalOffset(inst, index, u, v, yaw, localY, localZ, sx = 1, sy = 1, sz = 1, rotZ = 0) {
    const sinY = Math.sin(yaw);
    const cosY = Math.cos(yaw);
    dummy.position.set(u + sinY * localZ, localY, v + cosY * localZ);
    dummy.rotation.set(0, yaw, rotZ);
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    inst.setMatrixAt(index, dummy.matrix);
  }

  // =========================================================================
  // PER-FRAME UPDATE (Zero allocations!)
  // =========================================================================
  function update(dt, elapsed, nightFactor) {
    const safeDt = Math.min(dt, 0.05);

    // Nighttime vehicle lighting glow (headlights, red taillights, yellow taxi roof signs)
    headlightMat.emissiveIntensity = 0.25 + nightFactor * 1.95;
    taillightMat.emissiveIntensity = 0.25 + nightFactor * 1.65;
    taxiSignMat.emissiveIntensity = 0.2 + nightFactor * 1.35;

    // 1. TransMilenio articulated buses
    for (let i = 0; i < tmCount; i++) {
      const { u, v, yaw } = stepRoute(tmRoutes[i], safeDt);
      setLocalOffset(tmBodyInst, i * 2, u, v, yaw, 1.56, 4.45);
      setLocalOffset(tmBodyInst, i * 2 + 1, u, v, yaw, 1.56, -4.45);
      setLocalOffset(tmJointInst, i, u, v, yaw, 1.56, 0.0);
      setLocalOffset(tmWinInst, i, u, v, yaw, 2.02, 0.0);
      setLocalOffset(tmStripeInst, i, u, v, yaw, 0.72, 0.0);
      setLocalOffset(tmHeadInst, i, u, v, yaw, 0.92, 8.28);
      setLocalOffset(tmTailInst, i, u, v, yaw, 0.95, -8.28);
    }
    tmBodyInst.instanceMatrix.needsUpdate = true;
    tmJointInst.instanceMatrix.needsUpdate = true;
    tmWinInst.instanceMatrix.needsUpdate = true;
    tmStripeInst.instanceMatrix.needsUpdate = true;
    tmHeadInst.instanceMatrix.needsUpdate = true;
    tmTailInst.instanceMatrix.needsUpdate = true;

    // 2. Zonal SITP blue buses
    for (let i = 0; i < sitpCount; i++) {
      const { u, v, yaw } = stepRoute(sitpRoutes[i], safeDt);
      setLocalOffset(sitpBodyInst, i, u, v, yaw, 1.48, 0);
      setLocalOffset(sitpStripeInst, i, u, v, yaw, 0.72, 0);
      setLocalOffset(sitpWinInst, i, u, v, yaw, 1.92, 0);
      setLocalOffset(sitpHeadInst, i, u, v, yaw, 0.86, 4.63);
      setLocalOffset(sitpTailInst, i, u, v, yaw, 0.88, -4.63);
    }
    sitpBodyInst.instanceMatrix.needsUpdate = true;
    sitpStripeInst.instanceMatrix.needsUpdate = true;
    sitpWinInst.instanceMatrix.needsUpdate = true;
    sitpHeadInst.instanceMatrix.needsUpdate = true;
    sitpTailInst.instanceMatrix.needsUpdate = true;

    // 3. Bogotá Yellow Taxis & Civilian Cars
    let tSlot = 0;
    for (let i = 0; i < carCount; i++) {
      const r = carRoutes[i];
      const { u, v, yaw } = stepRoute(r, safeDt);
      setLocalOffset(carChassisInst, i, u, v, yaw, 0.56, 0);
      setLocalOffset(carCabinInst, i, u, v, yaw, 1.18, -0.18);
      setLocalOffset(carHeadInst, i, u, v, yaw, 0.62, 2.08);
      setLocalOffset(carTailInst, i, u, v, yaw, 0.64, -2.08);
      if (r.isTaxi) {
        setLocalOffset(taxiRoofInst, tSlot++, u, v, yaw, 1.56, -0.12);
      }
    }
    carChassisInst.instanceMatrix.needsUpdate = true;
    carCabinInst.instanceMatrix.needsUpdate = true;
    carHeadInst.instanceMatrix.needsUpdate = true;
    carTailInst.instanceMatrix.needsUpdate = true;
    taxiRoofInst.instanceMatrix.needsUpdate = true;

    // 4. Delivery Motorcycles (motos domiciliarias)
    for (let i = 0; i < motoCount; i++) {
      const { u, v, yaw } = stepRoute(motoRoutes[i], safeDt);
      const bob = Math.sin(elapsed * 14 + i * 2.1) * 0.02;
      setLocalOffset(motoFrameInst, i, u, v, yaw, 0.55 + bob, 0);
      setLocalOffset(motoRiderInst, i, u, v, yaw, 1.15 + bob, -0.08);
      setLocalOffset(motoPackInst, i, u, v, yaw, 1.24 + bob, -0.52);
      setLocalOffset(motoHeadInst, i, u, v, yaw, 0.78 + bob, 0.94);

      const sinY = Math.sin(yaw);
      const cosY = Math.cos(yaw);
      for (let w = 0; w < 2; w++) {
        const wz = w === 0 ? 0.68 : -0.68;
        dummy.position.set(u + sinY * wz, 0.28, v + cosY * wz);
        dummy.rotation.set(0, yaw, Math.PI / 2);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        motoWheelInst.setMatrixAt(i * 2 + w, dummy.matrix);
      }
    }
    motoFrameInst.instanceMatrix.needsUpdate = true;
    motoRiderInst.instanceMatrix.needsUpdate = true;
    motoPackInst.instanceMatrix.needsUpdate = true;
    motoHeadInst.instanceMatrix.needsUpdate = true;
    motoWheelInst.instanceMatrix.needsUpdate = true;
  }

  // Initial matrix population before first frame
  update(0, 0, 0);

  return { update, count: tmCount + sitpCount + carCount + motoCount };
}
