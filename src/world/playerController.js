import * as THREE from 'three';
import { localToWorld, worldToLocal, localYawToWorld } from './siteTransform.js';

const EYE_HEIGHT = 1.68;
const PLAYER_RADIUS = 0.42;

function makePoi({ label, targetUV, targetY = 3, localDroneYaw, dronePitch, droneDist, walkUV, walkY = 0, localWalkYaw }) {
  const tw = localToWorld(targetUV[0], targetUV[1]);
  const ww = localToWorld(walkUV[0], walkUV[1]);
  return {
    label,
    droneTarget: [tw.x, targetY, tw.z],
    droneYaw: localYawToWorld(localDroneYaw),
    dronePitch,
    droneDist,
    walkPos: [ww.x, walkY, ww.z],
    walkYaw: localYawToWorld(localWalkYaw),
  };
}

export const POIS = {
  overview: makePoi({
    label: 'Vista General',
    targetUV: [-115, 42],
    targetY: 5.0,
    localDroneYaw: -0.92,
    dronePitch: 0.64,
    droneDist: 335,
    walkUV: [-42, 26],
    localWalkYaw: -Math.PI * 0.45,
  }),
  u1u2: makePoi({
    label: 'Techo Unidad 1 y 2',
    targetUV: [-168, 30],
    targetY: 4.5,
    localDroneYaw: -0.95,
    dronePitch: 0.48,
    droneDist: 102,
    walkUV: [-138, 22],
    localWalkYaw: Math.PI / 2,
  }),
  gimnasio: makePoi({
    label: 'Gimnasio Militar FAC',
    targetUV: [-228, 12],
    targetY: 3.5,
    localDroneYaw: -1.12,
    dronePitch: 0.5,
    droneDist: 108,
    walkUV: [-262, 18],
    localWalkYaw: -Math.PI / 2,
  }),
  distrito: makePoi({
    label: 'Distrito Militar No. 3',
    targetUV: [-230, 102],
    targetY: 3.0,
    localDroneYaw: 0.72,
    dronePitch: 0.42,
    droneDist: 64,
    walkUV: [-228, 124],
    localWalkYaw: 0.0,
  }),
  parque: makePoi({
    label: 'Parque de Techo',
    targetUV: [-86, 38],
    targetY: 2.0,
    localDroneYaw: -0.55,
    dronePitch: 0.5,
    droneDist: 68,
    walkUV: [-72, 34],
    localWalkYaw: Math.PI * 0.42,
  }),
  unidad4: makePoi({
    label: 'Techo Unidad 4',
    targetUV: [-82, -22],
    targetY: 4.0,
    localDroneYaw: -0.75,
    dronePitch: 0.48,
    droneDist: 64,
    walkUV: [-54, -18],
    localWalkYaw: Math.PI / 2,
  }),
  unidad5: makePoi({
    label: 'Techo Unidad 5',
    targetUV: [-88, 98],
    targetY: 4.0,
    localDroneYaw: 0.68,
    dronePitch: 0.46,
    droneDist: 62,
    walkUV: [-60, 88],
    localWalkYaw: Math.PI / 2,
  }),
  unidad7: makePoi({
    label: 'Techo Unidad 7',
    targetUV: [4, 70],
    targetY: 4.5,
    localDroneYaw: 1.05,
    dronePitch: 0.44,
    droneDist: 56,
    walkUV: [27.5, 78.0],
    localWalkYaw: 0.3,
  }),
};

// Smoother, more realistic articulated explorer avatar
function createExplorerAvatar() {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: '#d4a381', roughness: 0.7 });
  const jacketMat = new THREE.MeshStandardMaterial({ color: '#2b4764', roughness: 0.72 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: '#b85234', roughness: 0.85 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#2a2e34', roughness: 0.86 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#e6e1d7', roughness: 0.6 });
  const soleMat = new THREE.MeshStandardMaterial({ color: '#2b2e34', roughness: 0.9 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#241b16', roughness: 0.9 });
  const packMat = new THREE.MeshStandardMaterial({ color: '#3b4f3d', roughness: 0.8 });
  const reflectMat = new THREE.MeshStandardMaterial({ color: '#d7e3ee', roughness: 0.25, metalness: 0.55 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#14171c', roughness: 0.2 });

  const makeLeg = (xOff) => {
    const leg = new THREE.Group();
    leg.position.set(xOff, 0.82, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.56, 6, 10), pantsMat);
    thigh.position.y = -0.37;
    thigh.castShadow = true;
    leg.add(thigh);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.085, 0.25), shoeMat);
    shoe.position.set(0, -0.745, 0.05);
    leg.add(shoe);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.148, 0.03, 0.26), soleMat);
    sole.position.set(0, -0.795, 0.05);
    leg.add(sole);
    return leg;
  };
  const leftLeg = makeLeg(-0.11);
  const rightLeg = makeLeg(0.11);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.36, 8, 12), jacketMat);
  torso.position.y = 1.12;
  torso.scale.set(1.18, 1, 0.76);
  torso.castShadow = true;
  group.add(torso);

  // Jacket zipper & belt detail
  const zipper = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.44, 0.02), reflectMat);
  zipper.position.set(0, 1.12, 0.145);
  group.add(zipper);
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.055, 0.26), soleMat);
  belt.position.set(0, 0.84, 0);
  group.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.05, 0.03), reflectMat);
  buckle.position.set(0, 0.84, 0.135);
  group.add(buckle);

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.042, 8, 16), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 1.42;
  group.add(scarf);

  const backpack = new THREE.Group();
  backpack.position.set(0, 1.14, -0.17);
  const packBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.38, 0.14), packMat);
  packBody.castShadow = true;
  backpack.add(packBody);
  const packStripe = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.045, 0.02), reflectMat);
  packStripe.position.set(0, 0.06, -0.072);
  backpack.add(packStripe);
  group.add(backpack);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), skinMat);
  head.position.y = 1.59;
  head.castShadow = true;
  group.add(head);

  // Eyes for personality
  for (const ex of [-0.048, 0.048]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.017, 6, 6), eyeMat);
    eye.position.set(ex, 1.605, 0.132);
    group.add(eye);
  }

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hair.position.set(0, 1.61, -0.02);
  hair.rotation.x = -0.18;
  group.add(hair);

  // Equippable motorcycle/explorer helmet with tinted visor & reflective band
  const helmetMat = new THREE.MeshStandardMaterial({ color: '#f2ece1', roughness: 0.25, metalness: 0.2 });
  const visorMat = new THREE.MeshStandardMaterial({ color: '#141c26', roughness: 0.1, metalness: 0.9 });
  const helmet = new THREE.Group();
  helmet.position.set(0, 1.6, 0);
  const helmetShell = new THREE.Mesh(new THREE.SphereGeometry(0.175, 16, 12), helmetMat);
  helmetShell.castShadow = true;
  helmet.add(helmetShell);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.085, 0.12), visorMat);
  visor.position.set(0, 0.0, 0.13);
  helmet.add(visor);
  const helmetStripe = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.28), reflectMat);
  helmetStripe.position.set(0, 0.13, -0.02);
  helmet.add(helmetStripe);
  helmet.visible = false;
  group.add(helmet);

  const makeArm = (xOff) => {
    const arm = new THREE.Group();
    arm.position.set(xOff, 1.32, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.38, 6, 10), jacketMat);
    sleeve.position.y = -0.22;
    sleeve.castShadow = true;
    arm.add(sleeve);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), skinMat);
    hand.position.y = -0.46;
    arm.add(hand);
    return arm;
  };
  const leftArm = makeArm(-0.26);
  const rightArm = makeArm(0.26);

  group.add(leftLeg, rightLeg, leftArm, rightArm);
  group.userData = { leftLeg, rightLeg, leftArm, rightArm, jacketMat, packMat, backpack, helmet, helmetMat, hair };
  return group;
}

// Detailed Colombian delivery motorcycle (domiciliario) with thermal box, windshield, exhaust, plate & leaning chassis
function createDeliveryMotoAvatar() {
  const root = new THREE.Group();
  const body = new THREE.Group(); // leans left/right on turns
  root.add(body);

  const redMat = new THREE.MeshStandardMaterial({ color: '#cc2c24', roughness: 0.28, metalness: 0.48 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#1b1d20', roughness: 0.55, metalness: 0.55 });
  const tireMat = new THREE.MeshStandardMaterial({ color: '#141517', roughness: 0.9 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#d4dce2', roughness: 0.2, metalness: 0.88 });
  const boxMat = new THREE.MeshStandardMaterial({ color: '#f2b705', roughness: 0.42 });
  const reflectMat = new THREE.MeshStandardMaterial({ color: '#e8eff5', roughness: 0.22, metalness: 0.5 });
  const plateMat = new THREE.MeshStandardMaterial({ color: '#f5c724', roughness: 0.45 });
  const visorMat = new THREE.MeshStandardMaterial({ color: '#141c26', roughness: 0.1, metalness: 0.9 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: '#f2ece1', roughness: 0.25, metalness: 0.2 });
  const jacketMat = new THREE.MeshStandardMaterial({ color: '#2b4764', roughness: 0.7 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#262b33', roughness: 0.85 });

  const wheels = [];
  for (const tz of [-0.74, 0.74]) {
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(0, 0.34, tz);
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.082, 10, 18), tireMat);
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    wheelGroup.add(tire);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 10), chromeMat);
    hub.rotation.z = Math.PI / 2;
    wheelGroup.add(hub);
    body.add(wheelGroup);
    wheels.push(wheelGroup);
  }

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 1.08), darkMat);
  chassis.position.set(0, 0.52, 0);
  chassis.castShadow = true;
  body.add(chassis);

  // Front mudguard & chrome exhaust pipe
  const fender = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.42), redMat);
  fender.position.set(0, 0.66, 0.72);
  fender.rotation.x = 0.22;
  body.add(fender);

  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.82, 8), chromeMat);
  exhaust.rotation.x = Math.PI / 2 - 0.12;
  exhaust.position.set(0.21, 0.38, -0.42);
  body.add(exhaust);

  // Sculpted fuel tank & padded seat
  const tank = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.6), redMat);
  tank.position.set(0, 0.84, 0.24);
  tank.castShadow = true;
  body.add(tank);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.56), darkMat);
  seat.position.set(0, 0.82, -0.26);
  body.add(seat);

  const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.76, 6), chromeMat);
  fork.position.set(0, 0.68, 0.58);
  fork.rotation.x = 0.28;
  body.add(fork);

  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.74, 6), darkMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 1.02, 0.44);
  body.add(bar);

  // Tinted windshield & rearview mirrors
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.04), visorMat);
  windshield.position.set(0, 1.06, 0.62);
  windshield.rotation.x = -0.35;
  body.add(windshield);
  for (const mx of [-0.32, 0.32]) {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.04), darkMat);
    mirror.position.set(mx, 1.15, 0.44);
    body.add(mirror);
  }

  const headlight = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 10),
    new THREE.MeshStandardMaterial({ color: '#fff5d8', emissive: new THREE.Color('#ffd87a'), emissiveIntensity: 1.4 })
  );
  headlight.position.set(0, 0.88, 0.74);
  body.add(headlight);

  const headBeam = new THREE.PointLight('#ffe09e', 1.6, 18, 1.4);
  headBeam.position.set(0, 1.1, 2.2);
  body.add(headBeam);

  const tailLight = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.08, 0.06),
    new THREE.MeshStandardMaterial({ color: '#e62e24', emissive: new THREE.Color('#ff2211'), emissiveIntensity: 1.2 })
  );
  tailLight.position.set(0, 0.8, -0.82);
  body.add(tailLight);

  // Colombian yellow license plate
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.02), plateMat);
  plate.position.set(0, 0.64, -0.86);
  body.add(plate);

  // Rear thermal delivery box with reflective safety trim
  const deliveryBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.5, 0.5), boxMat);
  deliveryBox.position.set(0, 1.13, -0.76);
  deliveryBox.castShadow = true;
  body.add(deliveryBox);

  const boxLid = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.06, 0.52), darkMat);
  boxLid.position.set(0, 1.39, -0.76);
  body.add(boxLid);

  const boxStripe = new THREE.Mesh(new THREE.BoxGeometry(0.575, 0.065, 0.515), reflectMat);
  boxStripe.position.set(0, 1.08, -0.76);
  body.add(boxStripe);

  // Detailed rider silhouette (torso, arms gripping handlebar, legs, helmet + visor)
  const riderTorso = new THREE.Mesh(new THREE.CapsuleGeometry(0.175, 0.34, 6, 10), jacketMat);
  riderTorso.position.set(0, 1.2, -0.08);
  riderTorso.rotation.x = 0.26;
  riderTorso.castShadow = true;
  body.add(riderTorso);

  for (const sx of [-0.22, 0.22]) {
    const rArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.38, 6, 8), jacketMat);
    rArm.position.set(sx, 1.15, 0.18);
    rArm.rotation.x = 1.15;
    body.add(rArm);

    const rLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.36, 6, 8), pantsMat);
    rLeg.position.set(sx * 0.95, 0.72, -0.05);
    rLeg.rotation.x = -0.35;
    body.add(rLeg);
  }

  const riderHead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), helmetMat);
  riderHead.position.set(0, 1.58, 0.03);
  riderHead.castShadow = true;
  body.add(riderHead);

  const riderVisor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.09, 0.11), visorMat);
  riderVisor.position.set(0, 1.58, 0.16);
  body.add(riderVisor);

  root.userData = { body, wheels, tankMat: redMat, jacketMat, helmetMat, boxMat };
  return root;
}

export function createPlayerController({
  camera,
  domElement,
  scene,
  colliders,
  getElevation,
  onModeChange,
  onStep,
}) {
  let mode = 'thirdPerson';

  // Drone spherical orbit state (initialized to overview POI)
  const initPoi = POIS.overview;
  const droneTarget = new THREE.Vector3(...initPoi.droneTarget);
  const droneTargetGoal = droneTarget.clone();
  let droneYaw = initPoi.droneYaw;
  let droneYawGoal = initPoi.droneYaw;
  let dronePitch = initPoi.dronePitch;
  let dronePitchGoal = initPoi.dronePitch;
  let droneDist = initPoi.droneDist;
  let droneDistGoal = initPoi.droneDist;

  // Walker state (world coordinates)
  const playerPos = new THREE.Vector3(...initPoi.walkPos);
  let playerVelY = 0;
  let onGround = true;
  let walkYaw = initPoi.walkYaw;
  let walkPitch = -0.04;
  let tpCamYaw = initPoi.walkYaw;
  let tpCamPitch = 0.24;
  let bobPhase = 0;
  let stepAccumulator = 0;

  const avatar = createExplorerAvatar();
  avatar.visible = true;
  avatar.position.copy(playerPos);
  scene.add(avatar);

  const motoAvatar = createDeliveryMotoAvatar();
  motoAvatar.visible = false;
  scene.add(motoAvatar);

  let motoSpeed = 0;
  let motoYaw = initPoi.walkYaw;
  let motoLean = 0;
  let fuelEmpty = false;

  const keys = new Set();
  const touchInput = { forward: false, back: false, left: false, right: false };
  const touchVec = { x: 0, y: 0 };
  let touchSprint = false;
  let touchJumpQueued = false;
  let touchAltitude = 0;

  // Multi-touch safe pointer tracking (supports simultaneous joystick + camera drag + 2-finger pinch zoom)
  const activeCanvasPointers = new Map();
  let dragPointerId = null;
  let isDragging = false;
  let isPanning = false;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let lastPinchDist = 0;
  let dragDistance = 0;

  window.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA'].includes(e.target?.tagName)) return;
    keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));

  domElement.addEventListener('contextmenu', (e) => e.preventDefault());
  domElement.addEventListener('pointerdown', (e) => {
    activeCanvasPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activeCanvasPointers.size === 1) {
      dragPointerId = e.pointerId;
      isDragging = true;
      isPanning = e.button === 2 || e.shiftKey;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      dragDistance = 0;
    } else if (activeCanvasPointers.size === 2) {
      const pts = Array.from(activeCanvasPointers.values());
      lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      dragDistance = 20;
    }
  });

  window.addEventListener('pointermove', (e) => {
    if (!activeCanvasPointers.has(e.pointerId)) return;
    activeCanvasPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activeCanvasPointers.size === 2 && mode === 'drone') {
      const pts = Array.from(activeCanvasPointers.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (lastPinchDist > 0) {
        const delta = lastPinchDist - dist;
        droneDistGoal = Math.max(12, Math.min(680, droneDistGoal + delta * 0.45));
      }
      lastPinchDist = dist;
      return;
    }

    if (!isDragging || e.pointerId !== dragPointerId) return;
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    dragDistance += Math.hypot(dx, dy);

    if (mode === 'drone') {
      if (isPanning) {
        const panScale = droneDistGoal * 0.0014;
        const right = new THREE.Vector3(Math.cos(droneYawGoal), 0, -Math.sin(droneYawGoal));
        const forward = new THREE.Vector3(-Math.sin(droneYawGoal), 0, -Math.cos(droneYawGoal));
        droneTargetGoal.addScaledVector(right, -dx * panScale);
        droneTargetGoal.addScaledVector(forward, dy * panScale);
        clampDroneTarget();
      } else {
        droneYawGoal -= dx * 0.0065;
        dronePitchGoal = Math.max(0.05, Math.min(1.42, dronePitchGoal + dy * 0.006));
      }
    } else if (mode === 'firstPerson') {
      walkYaw -= dx * 0.0052;
      walkPitch = Math.max(-1.05, Math.min(1.05, walkPitch - dy * 0.0046));
    } else if (mode === 'thirdPerson' || mode === 'moto') {
      tpCamYaw -= dx * 0.006;
      tpCamPitch = Math.max(0.05, Math.min(1.12, tpCamPitch + dy * 0.005));
    }
  });

  const endCanvasPointer = (e) => {
    activeCanvasPointers.delete(e.pointerId);
    if (e.pointerId === dragPointerId) {
      dragPointerId = null;
      isDragging = false;
      isPanning = false;
    }
    if (activeCanvasPointers.size < 2) {
      lastPinchDist = 0;
    }
  };
  window.addEventListener('pointerup', endCanvasPointer);
  window.addEventListener('pointercancel', endCanvasPointer);

  domElement.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      if (mode === 'drone') {
        droneDistGoal = Math.max(10, Math.min(680, droneDistGoal + e.deltaY * 0.14));
      }
    },
    { passive: false }
  );

  function clampDroneTarget() {
    droneTargetGoal.x = Math.max(-520, Math.min(420, droneTargetGoal.x));
    droneTargetGoal.z = Math.max(-420, Math.min(460, droneTargetGoal.z));
    droneTargetGoal.y = Math.max(1.2, Math.min(110, droneTargetGoal.y));
  }

  // Collision resolution performed in orthogonal local (u, v) site space
  function resolveCollisionsWorld(pos) {
    const loc = worldToLocal(pos.x, pos.z);
    for (const c of colliders) {
      if (pos.y + 1.4 < c.minY || pos.y + 0.1 > c.maxY) continue;
      if (
        loc.u + PLAYER_RADIUS > c.minX &&
        loc.u - PLAYER_RADIUS < c.maxX &&
        loc.v + PLAYER_RADIUS > c.minZ &&
        loc.v - PLAYER_RADIUS < c.maxZ
      ) {
        const pushLeft = loc.u + PLAYER_RADIUS - c.minX;
        const pushRight = c.maxX - (loc.u - PLAYER_RADIUS);
        const pushBack = loc.v + PLAYER_RADIUS - c.minZ;
        const pushFront = c.maxZ - (loc.v - PLAYER_RADIUS);
        const minPush = Math.min(pushLeft, pushRight, pushBack, pushFront);
        if (minPush === pushLeft) loc.u = c.minX - PLAYER_RADIUS;
        else if (minPush === pushRight) loc.u = c.maxX + PLAYER_RADIUS;
        else if (minPush === pushBack) loc.v = c.minZ - PLAYER_RADIUS;
        else loc.v = c.maxZ + PLAYER_RADIUS;
      }
    }
    // Outer limits = Real boundaries of Localidad de Kennedy
    loc.u = Math.max(-455, Math.min(335, loc.u));
    loc.v = Math.max(-355, Math.min(375, loc.v));
    const w = localToWorld(loc.u, loc.v);
    pos.x = w.x;
    pos.z = w.z;
    return loc;
  }

  function setMode(nextMode) {
    if (!['drone', 'thirdPerson', 'firstPerson', 'moto'].includes(nextMode)) return;
    mode = nextMode;
    avatar.visible = mode === 'thirdPerson';
    motoAvatar.visible = mode === 'moto';
    if (mode === 'thirdPerson') tpCamYaw = walkYaw;
    if (mode === 'moto') {
      motoYaw = walkYaw;
      tpCamYaw = motoYaw;
      motoSpeed = 0;
    }
    onModeChange?.(mode);
  }

  function goToPoi(poiId) {
    const poi = POIS[poiId];
    if (!poi) return;
    if (mode === 'drone') {
      droneTargetGoal.set(...poi.droneTarget);
      droneYawGoal = poi.droneYaw;
      dronePitchGoal = poi.dronePitch;
      droneDistGoal = poi.droneDist;
    } else {
      playerPos.set(...poi.walkPos);
      playerVelY = 0;
      motoSpeed = 0;
      onGround = true;
      walkYaw = poi.walkYaw;
      motoYaw = poi.walkYaw;
      tpCamYaw = poi.walkYaw;
      walkPitch = poiId === 'rooftop' ? -0.14 : -0.02;
    }
  }

  function focusWorldPoint(wx, wz) {
    if (mode === 'drone') {
      droneTargetGoal.set(wx, 3.0, wz);
      clampDroneTarget();
      droneDistGoal = Math.min(droneDistGoal, 42);
    } else {
      const loc = worldToLocal(wx, wz);
      const groundY = getElevation(loc.u, loc.v, 0.5);
      playerPos.set(wx, groundY, wz);
      resolveCollisionsWorld(playerPos);
      playerVelY = 0;
    }
  }

  function setTouchDirection(dir, active) {
    if (dir in touchInput) touchInput[dir] = active;
  }

  function setTouchVector(x, y) {
    touchVec.x = Math.max(-1, Math.min(1, Number(x) || 0));
    touchVec.y = Math.max(-1, Math.min(1, Number(y) || 0));
  }

  function setTouchSprint(active) {
    touchSprint = Boolean(active);
  }

  function triggerTouchJump() {
    touchJumpQueued = true;
  }

  function setTouchAltitude(dir) {
    touchAltitude = Math.max(-1, Math.min(1, Number(dir) || 0));
  }

  function update(dt) {
    const keyFwd =
      (keys.has('KeyW') || keys.has('ArrowUp') || touchInput.forward ? 1 : 0) -
      (keys.has('KeyS') || keys.has('ArrowDown') || touchInput.back ? 1 : 0);
    const keyRight =
      (keys.has('KeyD') || keys.has('ArrowRight') || touchInput.right ? 1 : 0) -
      (keys.has('KeyA') || keys.has('ArrowLeft') || touchInput.left ? 1 : 0);

    const moveFwd = Math.max(-1, Math.min(1, keyFwd + touchVec.y));
    const moveRight = Math.max(-1, Math.min(1, keyRight + touchVec.x));

    if (mode === 'drone') {
      const flySpeed = 30 * dt;
      const forward = new THREE.Vector3(-Math.sin(droneYawGoal), 0, -Math.cos(droneYawGoal));
      const right = new THREE.Vector3(Math.cos(droneYawGoal), 0, -Math.sin(droneYawGoal));
      if (Math.abs(moveFwd) > 0.01) droneTargetGoal.addScaledVector(forward, moveFwd * flySpeed);
      if (Math.abs(moveRight) > 0.01) droneTargetGoal.addScaledVector(right, moveRight * flySpeed);
      const altInput = (keys.has('KeyE') ? 1 : 0) - (keys.has('KeyQ') ? 1 : 0) + touchAltitude;
      if (altInput !== 0) droneTargetGoal.y += altInput * 16 * dt;
      clampDroneTarget();

      const damp = 1 - Math.exp(-dt * 8.5);
      droneTarget.lerp(droneTargetGoal, damp);
      droneYaw += (droneYawGoal - droneYaw) * damp;
      dronePitch += (dronePitchGoal - dronePitch) * damp;
      droneDist += (droneDistGoal - droneDist) * damp;

      const cosP = Math.cos(dronePitch);
      camera.position.set(
        droneTarget.x + Math.sin(droneYaw) * cosP * droneDist,
        Math.max(2.0, droneTarget.y + Math.sin(dronePitch) * droneDist),
        droneTarget.z + Math.cos(droneYaw) * cosP * droneDist
      );
      camera.lookAt(droneTarget);
      touchJumpQueued = false;
      return;
    }

    if (mode === 'moto') {
      const turbo = !fuelEmpty && (keys.has('ShiftLeft') || keys.has('ShiftRight') || touchSprint);
      const maxSpeed = fuelEmpty ? 7.2 : turbo ? 26 : 18.5;
      const accel = fuelEmpty ? 8.0 : turbo ? 24 : 16;

      if (moveFwd > 0.05) motoSpeed += accel * moveFwd * dt;
      else if (moveFwd < -0.05) motoSpeed += 20 * moveFwd * dt;
      else motoSpeed *= Math.exp(-dt * 2.8);

      motoSpeed = Math.max(-7.5, Math.min(maxSpeed, motoSpeed));

      const turnFactor = Math.min(1, Math.abs(motoSpeed) / 3.5) * (motoSpeed >= 0 ? 1 : -1);
      if (Math.abs(moveRight) > 0.05) {
        motoYaw -= moveRight * 2.25 * turnFactor * dt;
      }

      const fwdX = -Math.sin(motoYaw);
      const fwdZ = -Math.cos(motoYaw);
      playerPos.x += fwdX * motoSpeed * dt;
      playerPos.z += fwdZ * motoSpeed * dt;

      resolveCollisionsWorld(playerPos);
      playerPos.y = 0.02;

      const targetLean = -moveRight * 0.28 * Math.min(1, Math.abs(motoSpeed) / 10);
      motoLean += (targetLean - motoLean) * Math.min(1, dt * 10);

      motoAvatar.position.copy(playerPos);
      motoAvatar.rotation.y = motoYaw + Math.PI;
      motoAvatar.userData.body.rotation.z = motoLean;
      for (const w of motoAvatar.userData.wheels) {
        w.rotation.x += motoSpeed * dt * 2.8;
      }

      // Smoothly trail behind moto unless user drags screen
      if (!isDragging) {
        let diff = motoYaw - tpCamYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        tpCamYaw += diff * Math.min(1, dt * 4.5);
      }
      walkYaw = motoYaw;

      const camDist = 6.8;
      const cosP = Math.cos(tpCamPitch);
      const desired = new THREE.Vector3(
        playerPos.x + Math.sin(tpCamYaw) * cosP * camDist,
        playerPos.y + 2.6 + Math.sin(tpCamPitch) * camDist,
        playerPos.z + Math.cos(tpCamYaw) * cosP * camDist
      );
      desired.y = Math.max(1.4, desired.y);
      camera.position.lerp(desired, 1 - Math.exp(-dt * 9));
      camera.lookAt(playerPos.x, playerPos.y + 1.35, playerPos.z);
      touchJumpQueued = false;
      return;
    }

    const refYaw = mode === 'firstPerson' ? walkYaw : tpCamYaw;
    const forward = new THREE.Vector3(-Math.sin(refYaw), 0, -Math.cos(refYaw));
    const right = new THREE.Vector3(Math.cos(refYaw), 0, -Math.sin(refYaw));
    const moveVec = new THREE.Vector3();
    moveVec.addScaledVector(forward, moveFwd);
    moveVec.addScaledVector(right, moveRight);

    const rawMag = moveVec.length();
    const isMoving = rawMag > 0.05;
    const sprint = keys.has('ShiftLeft') || keys.has('ShiftRight') || touchSprint;
    const speed = (sprint ? 7.8 : 4.9) * Math.min(1, rawMag);

    if (isMoving) {
      moveVec.normalize();
      playerPos.addScaledVector(moveVec, speed * dt);
      if (mode === 'thirdPerson') {
        const targetHeading = Math.atan2(moveVec.x, moveVec.z);
        let diff = targetHeading - avatar.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        avatar.rotation.y += diff * Math.min(1, dt * 12);
      }
    }

    const loc = resolveCollisionsWorld(playerPos);
    const supportY = getElevation(loc.u, loc.v, playerPos.y);
    if ((keys.has('Space') || touchJumpQueued) && onGround) {
      playerVelY = 6.2;
      onGround = false;
    }
    touchJumpQueued = false;
    playerVelY -= 17.5 * dt;
    playerPos.y += playerVelY * dt;

    if (playerPos.y <= supportY || (playerPos.y - supportY < 0.45 && playerVelY <= 0)) {
      playerPos.y = supportY;
      playerVelY = 0;
      onGround = true;
    } else {
      onGround = false;
    }

    if (isMoving && onGround) {
      const rate = sprint ? 12.5 : 8.5;
      bobPhase += dt * rate;
      stepAccumulator += dt * rate;
      if (stepAccumulator >= Math.PI) {
        stepAccumulator -= Math.PI;
        onStep?.();
      }
    } else {
      bobPhase *= 0.85;
    }

    if (mode === 'firstPerson') {
      const bobY = isMoving && onGround ? Math.sin(bobPhase * 2) * 0.045 : 0;
      camera.position.set(playerPos.x, playerPos.y + EYE_HEIGHT + bobY, playerPos.z);
      const lookDir = new THREE.Vector3(
        -Math.sin(walkYaw) * Math.cos(walkPitch),
        Math.sin(walkPitch),
        -Math.cos(walkYaw) * Math.cos(walkPitch)
      );
      camera.lookAt(camera.position.clone().add(lookDir));
    } else {
      avatar.position.copy(playerPos);
      const { leftLeg, rightLeg, leftArm, rightArm } = avatar.userData;
      const swing = isMoving && onGround ? Math.sin(bobPhase) * 0.52 : 0;
      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
      leftArm.rotation.x = -swing * 0.7;
      rightArm.rotation.x = swing * 0.7;

      const camDist = 4.9;
      const cosP = Math.cos(tpCamPitch);
      const desired = new THREE.Vector3(
        playerPos.x + Math.sin(tpCamYaw) * cosP * camDist,
        playerPos.y + 1.9 + Math.sin(tpCamPitch) * camDist,
        playerPos.z + Math.cos(tpCamYaw) * cosP * camDist
      );
      desired.y = Math.max(0.9, desired.y);
      camera.position.lerp(desired, 1 - Math.exp(-dt * 10));
      camera.lookAt(playerPos.x, playerPos.y + 1.5, playerPos.z);
    }
  }

  function setMotoColor(hex) {
    if (motoAvatar.userData?.tankMat) {
      motoAvatar.userData.tankMat.color.set(hex);
    }
  }

  function setAvatarStyle({ jacketHex, helmetHex, helmetOn, packHex, packOn } = {}) {
    const ud = avatar.userData;
    if (ud) {
      if (jacketHex && ud.jacketMat) ud.jacketMat.color.set(jacketHex);
      if (typeof helmetOn === 'boolean' && ud.helmet && ud.hair) {
        ud.helmet.visible = helmetOn;
        ud.hair.visible = !helmetOn;
      }
      if (helmetHex && ud.helmetMat) ud.helmetMat.color.set(helmetHex);
      if (typeof packOn === 'boolean' && ud.backpack) ud.backpack.visible = packOn;
      if (packHex && ud.packMat) ud.packMat.color.set(packHex);
    }
    const mud = motoAvatar.userData;
    if (mud) {
      if (jacketHex && mud.jacketMat) mud.jacketMat.color.set(jacketHex);
      if (helmetHex && mud.helmetMat) mud.helmetMat.color.set(helmetHex);
      if (packHex && mud.boxMat) mud.boxMat.color.set(packHex);
    }
  }

  return {
    setMode,
    getMode: () => mode,
    goToPoi,
    focusWorldPoint,
    setTouchDirection,
    setTouchVector,
    setTouchSprint,
    triggerTouchJump,
    setTouchAltitude,
    setMotoColor,
    setAvatarStyle,
    getMotoSpeed: () => motoSpeed,
    isTurboActive: () => !fuelEmpty && (keys.has('ShiftLeft') || keys.has('ShiftRight') || touchSprint),
    setFuelEmpty: (empty) => {
      fuelEmpty = Boolean(empty);
    },
    wasDrag: () => dragDistance > 6,
    getPlayerPos: () => playerPos,
    getPlayerLocalPos: () => worldToLocal(playerPos.x, playerPos.z),
    getCameraYaw: () => (mode === 'drone' ? droneYaw : mode === 'firstPerson' ? walkYaw : tpCamYaw),
    update,
  };
}
