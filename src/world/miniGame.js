import * as THREE from 'three';

const HIGH_SCORE_KEY = 'techo_minigame_highscore_v1';

// Curated landmarks in local (u, v) site coordinates matching our real Google Maps layout
export const DELIVERY_RESTAURANTS = [
  { id: 'taqueria', label: 'Taquería Juárez', u: -35.8, v: 81.5 },
  { id: 'japonico', label: 'Japónico Sushi (U7)', u: -35.8, v: 51.5 },
  { id: 'espiguita', label: 'Panadería La Espiguita', u: -136.5, v: 40.0 },
  { id: 'areperia', label: 'Arepería Maíz y Amor', u: -51.5, v: 101.0 },
  { id: 'matambre', label: 'Matambre Cra. 78B', u: -48.5, v: -20.0 },
  { id: 'coratiendas', label: 'Coratiendas (Mandalay)', u: 82.0, v: -68.0 },
];

export const DELIVERY_TARGETS = [
  { id: 'u6-porteria', label: 'Unidad 6 · Portería', u: -35.0, v: 26.0 },
  { id: 'u6-motos', label: 'Unidad 6 · Parqueadero Motos', u: 11.5, v: 36.2 },
  { id: 'u7-porteria', label: 'Unidad 7 · Portería Cra. 78', u: 39.5, v: 92.0 },
  { id: 'u3', label: 'Techo Unidad 3', u: -170.0, v: 118.0 },
  { id: 'u8', label: 'Techo Unidad 8', u: 56.0, v: -8.0 },
  { id: 'u9', label: 'Techo Unidad 9', u: 56.0, v: 60.0 },
  { id: 'fxgym', label: 'FX Gym (Mandalay)', u: 54.0, v: -68.0 },
  { id: 'cai', label: 'CAI de Techo', u: -48.5, v: 67.5 },
  { id: 'parque', label: 'Parque de Techo · Plazoleta', u: -74.0, v: 25.0 },
  { id: 'u4', label: 'Techo Unidad 4', u: -48.5, v: -12.0 },
  { id: 'u5', label: 'Techo Unidad 5', u: -48.5, v: 92.0 },
  { id: 'u12', label: 'Techo Unidad 1 y 2', u: -136.5, v: 21.0 },
  { id: 'fac', label: 'Gimnasio Militar FAC', u: -264.0, v: 18.0 },
  { id: 'dm3', label: 'Distrito Militar No. 3', u: -228.0, v: 124.0 },
  { id: 'banderas', label: 'Banderas · Sector Centro', u: -125.0, v: -225.0 },
  { id: 'castilla', label: 'Castilla · Parque', u: -225.0, v: -280.0 },
  { id: 'marsella', label: 'Marsella · Sector Central', u: 245.0, v: -295.0 },
  { id: 'timiza', label: 'Timiza · Parque', u: 115.0, v: 255.0 },
  { id: 'corabastos', label: 'Corabastos · Puerta 1', u: -355.0, v: 20.0 },
  { id: 'patio-bonito', label: 'Patio Bonito · Sector 1', u: -355.0, v: 165.0 },
  { id: 'tintal-norte', label: 'Tintal Norte · Sector A', u: -355.0, v: -280.0 },
];

export const PARK_CIRCUIT = [
  { label: 'Esquina Parque · Cra. 78B', u: -46.5, v: 12.0 },
  { label: 'Cruce Cra. 78B / CAI', u: -46.5, v: 66.0 },
  { label: 'Calle 26 Sur · Unidad 5', u: -88.0, v: 124.0 },
  { label: 'Cra. 78f · Parqueadero U5', u: -128.0, v: 74.0 },
  { label: 'Cra. 78f · Frente a U4', u: -128.0, v: 8.0 },
  { label: 'Meta · Av. Calle 3 / U4', u: -82.0, v: -48.0 },
];

export const SITP_ROUTE = [
  { label: 'Paradero Br. Techo · U6', u: -38.5, v: 54.0 },
  { label: 'Paradero Br. Techo · CAI', u: -46.0, v: 58.0 },
  { label: 'Paradero Distrito · Cll 26S', u: -210.0, v: 124.5 },
  { label: 'Paradero Gim. Militar FAC', u: -264.5, v: 18.0 },
  { label: 'Paradero Kr 78H · Av. Calle 3', u: -205.0, v: -58.5 },
];

export function createMiniGame(siteGroup, { onUpdate, onToast, onSound, onComplete }) {
  let activeMission = null; // { type, title, steps: [{label, u, v, kind}], stepIdx, timeLeft, totalTime, rewardCOP, extraMood }
  let score = 0;
  let streak = 0;
  let highScore = 0;
  try {
    highScore = parseInt(localStorage.getItem(HIGH_SCORE_KEY) || '0', 10) || 0;
  } catch {
    highScore = 0;
  }

  // 3D Pulsing Waypoint Beacon in siteGroup local (u, v) space
  const beaconGroup = new THREE.Group();
  beaconGroup.visible = false;

  const ringMat = new THREE.MeshBasicMaterial({
    color: '#ffd447',
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
  });
  const baseRing = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.6, 32), ringMat);
  baseRing.rotation.x = -Math.PI / 2;
  baseRing.position.y = 0.14;
  beaconGroup.add(baseRing);

  const innerDiscMat = new THREE.MeshBasicMaterial({
    color: '#ff9d2e',
    transparent: true,
    opacity: 0.25,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const innerDisc = new THREE.Mesh(new THREE.CircleGeometry(2.6, 28), innerDiscMat);
  innerDisc.rotation.x = -Math.PI / 2;
  innerDisc.position.y = 0.12;
  beaconGroup.add(innerDisc);

  const beamMat = new THREE.MeshBasicMaterial({
    color: '#ffd447',
    transparent: true,
    opacity: 0.18,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 2.5, 16, 18, 1, true), beamMat);
  beam.position.y = 8.0;
  beaconGroup.add(beam);

  const diamondMat = new THREE.MeshStandardMaterial({
    color: '#ffcf38',
    emissive: new THREE.Color('#ffaa00'),
    emissiveIntensity: 0.85,
    roughness: 0.25,
  });
  const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(1.05, 0), diamondMat);
  diamond.position.y = 5.4;
  beaconGroup.add(diamond);

  siteGroup.add(beaconGroup);

  // Floating 3D Directional GPS Arrow hovering above player/moto
  const arrowGroup = new THREE.Group();
  arrowGroup.visible = false;
  const arrowMat = new THREE.MeshStandardMaterial({
    color: '#ffd447',
    emissive: new THREE.Color('#ffaa00'),
    emissiveIntensity: 0.75,
    roughness: 0.25,
  });
  const arrowCone = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.15, 8), arrowMat);
  arrowCone.rotation.x = Math.PI / 2;
  arrowCone.position.z = 0.6;
  arrowGroup.add(arrowCone);
  const arrowStem = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.9), arrowMat);
  arrowStem.position.z = -0.15;
  arrowGroup.add(arrowStem);
  siteGroup.add(arrowGroup);

  function saveHighScore() {
    if (score > highScore) {
      highScore = score;
      try {
        localStorage.setItem(HIGH_SCORE_KEY, String(highScore));
      } catch {
        // ignore storage errors
      }
    }
  }

  function applyBeaconColor(kind) {
    const isPickup = kind === 'pickup';
    const isSitp = kind === 'sitp';
    const hex = isPickup ? '#ff9429' : isSitp ? '#2a9df4' : '#35d06e';
    ringMat.color.set(hex);
    innerDiscMat.color.set(hex);
    beamMat.color.set(hex);
    diamondMat.color.set(hex);
    diamondMat.emissive.set(hex);
    arrowMat.color.set(hex);
    arrowMat.emissive.set(hex);
  }

  function placeBeaconForCurrentStep() {
    if (!activeMission) {
      beaconGroup.visible = false;
      return;
    }
    const step = activeMission.steps[activeMission.stepIdx];
    if (!step) {
      beaconGroup.visible = false;
      return;
    }
    beaconGroup.position.set(step.u, 0, step.v);
    applyBeaconColor(step.kind);
    beaconGroup.visible = true;
  }

  function emitState() {
    if (!onUpdate) return;
    if (!activeMission) {
      onUpdate({ active: false, score, streak, highScore, label: '', timeLeft: 0, distance: 0, stepText: '' });
      return;
    }
    const step = activeMission.steps[activeMission.stepIdx];
    onUpdate({
      active: true,
      type: activeMission.type,
      title: activeMission.title,
      score,
      streak,
      highScore,
      label: step ? step.label : '',
      kind: step ? step.kind : 'dropoff',
      timeLeft: Math.max(0, activeMission.timeLeft),
      stepText: `${activeMission.stepIdx + 1} / ${activeMission.steps.length}`,
    });
  }

  function startDeliveryMission() {
    const rIdx = Math.floor(Math.random() * DELIVERY_RESTAURANTS.length);
    const tIdx = Math.floor(Math.random() * DELIVERY_TARGETS.length);
    const rest = DELIVERY_RESTAURANTS[rIdx];
    const target = DELIVERY_TARGETS[tIdx];

    activeMission = {
      type: 'delivery',
      title: 'Domicilio Express',
      timeLeft: 65,
      totalTime: 65,
      stepIdx: 0,
      steps: [
        { label: `Recoge en ${rest.label}`, u: rest.u, v: rest.v, kind: 'pickup' },
        { label: `Entrega en ${target.label}`, u: target.u, v: target.v, kind: 'dropoff' },
      ],
    };
    placeBeaconForCurrentStep();
    emitState();
    onSound?.(680);
    onToast?.(`¡Nuevo pedido! Recoge en ${rest.label}`);
  }

  function startParkCircuit() {
    activeMission = {
      type: 'circuit',
      title: 'Vuelta al Parque',
      timeLeft: 75,
      totalTime: 75,
      stepIdx: 0,
      steps: PARK_CIRCUIT.map((p) => ({ ...p, kind: 'dropoff' })),
    };
    placeBeaconForCurrentStep();
    emitState();
    onSound?.(680);
    onToast?.('¡Contrarreloj iniciado! Sigue los puntos verdes');
  }

  function startSitpRoute() {
    activeMission = {
      type: 'sitp',
      title: 'Ruta SITP Techo',
      timeLeft: 85,
      totalTime: 85,
      stepIdx: 0,
      steps: SITP_ROUTE.map((p) => ({ ...p, kind: 'sitp' })),
    };
    placeBeaconForCurrentStep();
    emitState();
    onSound?.(620);
    onToast?.('¡Ruta SITP iniciada! Para en los 5 paraderos');
  }

  function cancelMission() {
    activeMission = null;
    beaconGroup.visible = false;
    emitState();
    onToast?.('Misión cancelada');
  }

  function update(dt, elapsed, playerLocalPos, gpsEnabled = true) {
    if (!activeMission) {
      arrowGroup.visible = false;
      return { distance: 0 };
    }

    // Animate beacon
    diamond.position.y = 5.2 + Math.sin(elapsed * 3.6) * 0.7;
    diamond.rotation.y = elapsed * 2.1;
    const pulse = 1 + Math.sin(elapsed * 5.0) * 0.08;
    baseRing.scale.set(pulse, pulse, 1);

    // Timer countdown
    activeMission.timeLeft -= dt;
    if (activeMission.timeLeft <= 0) {
      streak = 0;
      activeMission = null;
      beaconGroup.visible = false;
      arrowGroup.visible = false;
      emitState();
      onSound?.(240);
      onToast?.('¡Se acabó el tiempo! Inténtalo de nuevo');
      return { distance: 0 };
    }

    const step = activeMission.steps[activeMission.stepIdx];
    const du = step.u - playerLocalPos.u;
    const dv = step.v - playerLocalPos.v;
    const dist = Math.hypot(du, dv);

    // Float 3D GPS arrow only if Internet bill is paid/current
    arrowGroup.visible = gpsEnabled;
    if (gpsEnabled) {
      arrowGroup.position.set(playerLocalPos.u, 3.35 + Math.sin(elapsed * 4.2) * 0.16, playerLocalPos.v);
      arrowGroup.rotation.y = Math.atan2(du, dv);
    }

    // Reached checkpoint!
    if (dist < 6.2) {
      if (activeMission.stepIdx < activeMission.steps.length - 1) {
        activeMission.stepIdx += 1;
        score += 50;
        saveHighScore();
        placeBeaconForCurrentStep();
        onSound?.(760);
        const nextStep = activeMission.steps[activeMission.stepIdx];
        onToast?.(`+50 pts · Ahora: ${nextStep.label}`);
      } else {
        const finished = activeMission;
        const timeBonus = Math.round(finished.timeLeft * 5);
        streak += 1;
        const streakBonus = streak > 1 ? streak * 40 : 0;
        const gained = 150 + timeBonus + streakBonus;
        score += gained;
        saveHighScore();
        activeMission = null;
        beaconGroup.visible = false;
        onSound?.(940);
        const basePay =
          finished.rewardCOP ||
          (finished.type === 'delivery' ? 18000 : finished.type === 'circuit' ? 12000 : 15000);
        if (onComplete) {
          onComplete({
            type: finished.type,
            title: finished.title,
            points: gained,
            streak,
            basePay,
          });
        } else {
          onToast?.(`¡Misión completada! +${gained} pts (Racha x${streak})`);
        }
      }
      emitState();
      return { distance: dist };
    }

    // Throttled UI update via callback
    onUpdate?.({
      active: true,
      type: activeMission.type,
      title: activeMission.title,
      score,
      streak,
      highScore,
      label: step.label,
      kind: step.kind,
      timeLeft: Math.max(0, activeMission.timeLeft),
      distance: Math.round(dist),
      stepText: `${activeMission.stepIdx + 1} / ${activeMission.steps.length}`,
    });

    return { distance: dist };
  }

  function startWaypointMission({ title, label, u, v, kind = 'dropoff', seconds = 90, rewardCOP = 15000 }) {
    activeMission = {
      type: 'life',
      title,
      timeLeft: seconds,
      totalTime: seconds,
      rewardCOP,
      stepIdx: 0,
      steps: [{ label, u, v, kind }],
    };
    placeBeaconForCurrentStep();
    emitState();
    onSound?.(680);
    onToast?.(`${title}: sigue la baliza hacia ${label}`);
  }

  function startCustomRoute({ type = 'picap', title, steps = [], seconds = 95, rewardCOP = 35000 }) {
    if (!steps.length) return;
    activeMission = {
      type,
      title,
      timeLeft: seconds,
      totalTime: seconds,
      rewardCOP,
      stepIdx: 0,
      steps,
    };
    placeBeaconForCurrentStep();
    emitState();
    onSound?.(700);
    onToast?.(`${title}: ${steps[0].label}`);
  }

  function getActiveTarget() {
    if (!activeMission) return null;
    const step = activeMission.steps[activeMission.stepIdx];
    return step ? { u: step.u, v: step.v, kind: step.kind } : null;
  }

  return {
    startDeliveryMission,
    startParkCircuit,
    startSitpRoute,
    startWaypointMission,
    startCustomRoute,
    cancelMission,
    getActiveTarget,
    isActive: () => Boolean(activeMission),
    getScore: () => ({ score, streak, highScore }),
    update,
  };
}
