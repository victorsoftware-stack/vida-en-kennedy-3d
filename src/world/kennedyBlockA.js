import * as THREE from 'three';
import kennedyBarriosData from '../data/kennedyBarrios.json';
import {
  createBogotaRoofPBR,
  createKennedyFacadePBR,
  createSidewalkLosetaPBR,
  createSignTexture,
} from './textures.js';

const FAMILIES = ['ladrillo', 'crema', 'arena', 'terracota', 'comercio'];

function pickFamily(urb, k) {
  // Ground-floor commerce along arterial corridors (Av. Américas, 1.º de Mayo, Ciudad de Cali, Boyacá)
  const nearAvenue =
    Math.abs(urb.v + 185) < 52 ||
    Math.abs(urb.v - 205) < 52 ||
    Math.abs(urb.u + 335) < 52 ||
    Math.abs(urb.u - 310) < 52;
  if (nearAvenue && k === 0) return 'comercio';
  if (urb.estilo && FAMILIES.includes(urb.estilo)) return urb.estilo;
  return 'ladrillo';
}

export function buildKennedyBlockA(siteGroup, maxAnisotropy = 8) {
  const blocks = [];
  const signEntries = [];

  // Bucket all 94 urbanizaciones × 4 buildings = 376 buildings into 5 PBR facade families
  // (5 facade InstancedMeshes + 1 roof + 1 rooftop tanks + 1 loseta plaza pad = 8 draw calls total!)
  const familyBuckets = {
    ladrillo: [],
    crema: [],
    arena: [],
    terracota: [],
    comercio: [],
  };
  const roofPlacements = [];
  const tankPlacements = [];
  const padPlacements = [];

  const PER_URB = 4;

  kennedyBarriosData.forEach((urb, uIdx) => {
    const h = urb.pisos * 2.75;
    padPlacements.push({ x: urb.u, z: urb.v, sx: urb.w * 0.96, sz: urb.d * 0.96 });

    for (let k = 0; k < PER_URB; k++) {
      const col = k % 2;
      const row = Math.floor(k / 2);
      const ox = (col - 0.5) * (urb.w * 0.52);
      const oz = (row - 0.5) * (urb.d * 0.52);
      const bw = urb.w * 0.37;
      const bd = urb.d * 0.37;
      const bh = h + (k % 2) * 1.65;
      const cx = urb.u + ox;
      const cz = urb.v + oz;
      const fam = pickFamily(urb, k);

      familyBuckets[fam].push({ x: cx, y: bh / 2, z: cz, sx: bw, sy: bh, sz: bd });
      roofPlacements.push({ x: cx, y: bh + 0.24, z: cz, sx: bw + 0.42, sy: 0.48, sz: bd + 0.42 });

      if ((uIdx + k) % 2 === 0) {
        tankPlacements.push({
          x: cx + (k % 2 === 0 ? 1.2 : -1.2),
          y: bh + 1.15,
          z: cz,
          sx: Math.min(2.4, bw * 0.25),
          sy: 1.35,
          sz: Math.min(2.4, bd * 0.25),
        });
      }
    }

    // Elevated minimalist nameplate for each urbanizacion (distance-culled)
    const sTex = createSignTexture(urb.nombre, urb.upz, {
      width: 360,
      height: 76,
      bgColor: '#1b222a',
      fgColor: '#f2ece1',
      accentColor: '#e5be3b',
      subColor: '#c8d0d8',
      maxAnisotropy,
    });
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 4.2),
      new THREE.MeshBasicMaterial({ map: sTex, side: THREE.DoubleSide })
    );
    sign.position.set(urb.u, h + 5.4, urb.v);
    sign.visible = false;
    sign.userData.isDynamic = true;
    siteGroup.add(sign);
    signEntries.push({ mesh: sign, u: urb.u, v: urb.v });

    blocks.push({
      id: urb.id,
      unit: urb.upz,
      name: urb.nombre,
      interiors: urb.upz,
      desc: `Urbanización de ${urb.upz} en Localidad de Kennedy, modelada con bloques de ${urb.pisos} pisos y fachada PBR bogotana.`,
      floors: urb.pisos,
      apartments: urb.pisos * 8,
      windows: [],
      entranceU: urb.u,
      entranceV: urb.v,
    });
  });

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const dummy = new THREE.Object3D();
  const facadeMats = [];

  for (const fam of FAMILIES) {
    const list = familyBuckets[fam];
    if (!list.length) continue;
    const pbr = createKennedyFacadePBR(fam, maxAnisotropy);
    const mat = new THREE.MeshStandardMaterial({
      map: pbr.map,
      bumpMap: pbr.bumpMap,
      bumpScale: 0.045,
      roughnessMap: pbr.roughnessMap,
      roughness: 0.86,
      metalness: fam === 'arena' ? 0.22 : 0.06,
      emissive: new THREE.Color('#ffca78'),
      emissiveMap: pbr.emissiveMap,
      emissiveIntensity: 0.05,
    });
    facadeMats.push(mat);

    const inst = new THREE.InstancedMesh(boxGeo, mat, list.length);
    inst.receiveShadow = true;
    list.forEach((p, idx) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(p.sx, p.sy, p.sz);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    inst.matrixAutoUpdate = false;
    inst.updateMatrix();
    siteGroup.add(inst);
  }

  // Bogotá IDU concrete loseta sidewalk plazas under every urbanización (1 single draw call!)
  const losetaPbr = createSidewalkLosetaPBR(maxAnisotropy);
  const plazaMap = losetaPbr.map.clone();
  const plazaBump = losetaPbr.bumpMap.clone();
  const plazaRough = losetaPbr.roughnessMap.clone();
  plazaMap.repeat.set(9, 9);
  plazaBump.repeat.set(9, 9);
  plazaRough.repeat.set(9, 9);
  plazaMap.needsUpdate = true;
  plazaBump.needsUpdate = true;
  plazaRough.needsUpdate = true;
  const plazaMat = new THREE.MeshStandardMaterial({
    map: plazaMap,
    bumpMap: plazaBump,
    bumpScale: 0.03,
    roughnessMap: plazaRough,
    roughness: 0.88,
  });
  const plazaInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), plazaMat, padPlacements.length);
  plazaInst.receiveShadow = true;
  padPlacements.forEach((p, idx) => {
    dummy.position.set(p.x, 0.002, p.z);
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.scale.set(p.sx, p.sz, 1);
    dummy.updateMatrix();
    plazaInst.setMatrixAt(idx, dummy.matrix);
  });
  plazaInst.instanceMatrix.needsUpdate = true;
  plazaInst.matrixAutoUpdate = false;
  plazaInst.updateMatrix();
  siteGroup.add(plazaInst);

  // Parapet concrete roofs (covers top faces so side facades never stretch onto rooftops)
  const roofPbr = createBogotaRoofPBR('concrete', maxAnisotropy);
  const roofMat = new THREE.MeshStandardMaterial({
    map: roofPbr.map,
    bumpMap: roofPbr.bumpMap,
    bumpScale: 0.04,
    roughnessMap: roofPbr.roughnessMap,
    roughness: 0.92,
  });
  const roofInst = new THREE.InstancedMesh(boxGeo, roofMat, roofPlacements.length);
  roofInst.receiveShadow = true;
  roofPlacements.forEach((p, idx) => {
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(p.sx, p.sy, p.sz);
    dummy.updateMatrix();
    roofInst.setMatrixAt(idx, dummy.matrix);
  });
  roofInst.instanceMatrix.needsUpdate = true;
  roofInst.matrixAutoUpdate = false;
  roofInst.updateMatrix();
  siteGroup.add(roofInst);

  // Rooftop water-tank enclosures / elevator penthouses for realistic Bogotá silhouette
  const tankMat = new THREE.MeshStandardMaterial({ color: '#c4beb2', roughness: 0.86 });
  const tankInst = new THREE.InstancedMesh(boxGeo, tankMat, tankPlacements.length);
  tankPlacements.forEach((p, idx) => {
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(p.sx, p.sy, p.sz);
    dummy.updateMatrix();
    tankInst.setMatrixAt(idx, dummy.matrix);
  });
  tankInst.instanceMatrix.needsUpdate = true;
  tankInst.matrixAutoUpdate = false;
  tankInst.updateMatrix();
  siteGroup.add(tankInst);

  let cullAccum = 1;
  function updateVisibility(dt, playerLocalPos, mode) {
    cullAccum += dt;
    if (cullAccum < 0.35) return;
    cullAccum = 0;
    const isDrone = mode === 'drone';
    const maxDistSq = isDrone ? 380 * 380 : 165 * 165;
    const pu = playerLocalPos?.u || 0;
    const pv = playerLocalPos?.v || 0;
    for (const s of signEntries) {
      const du = s.u - pu;
      const dv = s.v - pv;
      s.mesh.visible = du * du + dv * dv <= maxDistSq;
    }
  }

  function updateNight(nightFactor) {
    const glow = 0.04 + nightFactor * 1.18;
    for (const mat of facadeMats) {
      mat.emissiveIntensity = glow;
    }
  }

  return { blocks, count: kennedyBarriosData.length, updateVisibility, updateNight };
}
