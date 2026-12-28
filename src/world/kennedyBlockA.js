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
    Math.abs(urb.v + 185) < 55 ||
    Math.abs(urb.v - 205) < 55 ||
    Math.abs(urb.u + 335) < 55 ||
    Math.abs(urb.u - 310) < 55;
  if (nearAvenue && k === 0) return 'comercio';
  if (urb.estilo && FAMILIES.includes(urb.estilo)) return urb.estilo;
  return 'ladrillo';
}

function createTwoSidedSignGroup(tex, width, height) {
  const grp = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide });
  const geo = new THREE.PlaneGeometry(width, height);

  const front = new THREE.Mesh(geo, mat);
  front.position.z = 0.06;
  grp.add(front);

  const back = new THREE.Mesh(geo, mat);
  back.position.z = -0.06;
  back.rotation.y = Math.PI;
  grp.add(back);

  return grp;
}

/**
 * Phase C — Detailed 94 Kennedy Urbanizaciones (376 buildings):
 * - 5 Bogotá PBR architectural facade families with warm nighttime illumination
 * - Differentiated roofs: Spanish clay-tile pitched roofs on 3-story traditional
 *   barrio homes vs. flat parapet concrete roofs + casetas + black Rotoplas water
 *   tanks + TV/satellite antennas on 4–6 story residential blocks
 * - Commercial ground-floor awnings on arterial-facing storefronts
 * - IDU concrete loseta sidewalk plazas & non-mirrored two-sided nameplates
 */
export function buildKennedyBlockA(siteGroup, maxAnisotropy = 8) {
  const blocks = [];
  const signEntries = [];

  const familyBuckets = {
    ladrillo: [],
    crema: [],
    arena: [],
    terracota: [],
    comercio: [],
  };
  const flatRoofPlacements = [];
  const clayRoofPlacements = [];
  const casetaPlacements = [];
  const rotoplasPlacements = [];
  const antennaPlacements = [];
  const awningPlacements = [];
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

      // Traditional 3-story barrios get Spanish clay-tile hipped roofs; 4-6 story blocks get concrete terraces + tanks + antennas
      if (urb.pisos <= 3) {
        clayRoofPlacements.push({
          x: cx,
          y: bh + 1.05,
          z: cz,
          sx: bw + 0.55,
          sy: 2.1,
          sz: bd + 0.55,
        });
      } else {
        flatRoofPlacements.push({
          x: cx,
          y: bh + 0.24,
          z: cz,
          sx: bw + 0.44,
          sy: 0.48,
          sz: bd + 0.44,
        });

        if ((uIdx + k) % 2 === 0) {
          const tx = cx + (k % 2 === 0 ? 1.3 : -1.3);
          casetaPlacements.push({
            x: tx,
            y: bh + 1.12,
            z: cz,
            sx: Math.min(2.5, bw * 0.26),
            sy: 1.32,
            sz: Math.min(2.5, bd * 0.26),
          });
          // Iconic Bogotá black cylindrical Rotoplas water tank perched on rooftop caseta
          rotoplasPlacements.push({
            x: tx,
            y: bh + 2.25,
            z: cz,
            scale: 0.92 + ((uIdx + k) % 3) * 0.12,
          });
        }

        if ((uIdx + k) % 3 === 1) {
          antennaPlacements.push({
            x: cx - 1.4,
            y: bh + 1.85,
            z: cz + 1.1,
          });
        }
      }

      // Colorful ground-floor commercial awnings on avenue-facing storefronts
      if (fam === 'comercio') {
        awningPlacements.push({
          x: cx,
          y: 3.15,
          z: cz + bd / 2 + 0.72,
          sx: bw * 0.86,
          colorIdx: (uIdx + k) % 3,
        });
        awningPlacements.push({
          x: cx,
          y: 3.15,
          z: cz - bd / 2 - 0.72,
          sx: bw * 0.86,
          colorIdx: (uIdx + k) % 3,
        });
      }
    }

    // Two-sided FrontSide nameplate (never mirrored backwards from behind!)
    const sTex = createSignTexture(urb.nombre, urb.upz, {
      width: 360,
      height: 76,
      bgColor: '#1b222a',
      fgColor: '#f2ece1',
      accentColor: '#e5be3b',
      subColor: '#c8d0d8',
      maxAnisotropy,
    });
    const sign = createTwoSidedSignGroup(sTex, 20, 4.2);
    sign.position.set(urb.u, h + 5.8, urb.v);
    sign.visible = false;
    sign.userData.isDynamic = true;
    siteGroup.add(sign);
    signEntries.push({ mesh: sign, u: urb.u, v: urb.v });

    blocks.push({
      id: urb.id,
      unit: urb.upz,
      name: urb.nombre,
      interiors: urb.upz,
      desc: `Urbanización de ${urb.upz} en Localidad de Kennedy, modelada con bloques de ${urb.pisos} pisos, fachadas PBR y cubiertas bogotanas.`,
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

  // Bogotá IDU concrete loseta sidewalk plazas under every urbanización (1 draw call)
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

  // 1) Flat parapet concrete roofs for 4–6 story residential buildings
  if (flatRoofPlacements.length) {
    const roofPbr = createBogotaRoofPBR('concrete', maxAnisotropy);
    const roofMat = new THREE.MeshStandardMaterial({
      map: roofPbr.map,
      bumpMap: roofPbr.bumpMap,
      bumpScale: 0.04,
      roughnessMap: roofPbr.roughnessMap,
      roughness: 0.92,
    });
    const roofInst = new THREE.InstancedMesh(boxGeo, roofMat, flatRoofPlacements.length);
    roofInst.receiveShadow = true;
    flatRoofPlacements.forEach((p, idx) => {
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
  }

  // 2) Authentic Spanish clay-tile hipped roofs (teja española) for 3-story traditional barrios
  if (clayRoofPlacements.length) {
    const clayPbr = createBogotaRoofPBR('clay', maxAnisotropy);
    const clayMat = new THREE.MeshStandardMaterial({
      map: clayPbr.map,
      bumpMap: clayPbr.bumpMap,
      bumpScale: 0.05,
      roughness: 0.84,
    });
    // 4-sided pyramid rotated 45° around Y has exact 1x1 square base aligned to X/Z
    const pyramidGeo = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4);
    pyramidGeo.rotateY(Math.PI / 4);
    const clayInst = new THREE.InstancedMesh(pyramidGeo, clayMat, clayRoofPlacements.length);
    clayRoofPlacements.forEach((p, idx) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(p.sx, p.sy, p.sz);
      dummy.updateMatrix();
      clayInst.setMatrixAt(idx, dummy.matrix);
    });
    clayInst.instanceMatrix.needsUpdate = true;
    clayInst.matrixAutoUpdate = false;
    clayInst.updateMatrix();
    siteGroup.add(clayInst);
  }

  // 3) Rooftop casetas + black Rotoplas water tanks + TV/satellite antennas
  if (casetaPlacements.length) {
    const casetaInst = new THREE.InstancedMesh(
      boxGeo,
      new THREE.MeshStandardMaterial({ color: '#c4beb2', roughness: 0.86 }),
      casetaPlacements.length
    );
    casetaPlacements.forEach((p, idx) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(p.sx, p.sy, p.sz);
      dummy.updateMatrix();
      casetaInst.setMatrixAt(idx, dummy.matrix);
    });
    casetaInst.instanceMatrix.needsUpdate = true;
    casetaInst.matrixAutoUpdate = false;
    casetaInst.updateMatrix();
    siteGroup.add(casetaInst);

    const tankInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.56, 0.58, 1.05, 10),
      new THREE.MeshStandardMaterial({ color: '#1e2228', roughness: 0.52, metalness: 0.15 }),
      rotoplasPlacements.length
    );
    rotoplasPlacements.forEach((p, idx) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(p.scale, p.scale, p.scale);
      dummy.updateMatrix();
      tankInst.setMatrixAt(idx, dummy.matrix);
    });
    tankInst.instanceMatrix.needsUpdate = true;
    tankInst.matrixAutoUpdate = false;
    tankInst.updateMatrix();
    siteGroup.add(tankInst);
  }

  if (antennaPlacements.length) {
    const antInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.035, 0.045, 2.8, 6),
      new THREE.MeshStandardMaterial({ color: '#8f98a2', roughness: 0.4, metalness: 0.75 }),
      antennaPlacements.length
    );
    const dishInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.95, 0.06, 0.06),
      new THREE.MeshStandardMaterial({ color: '#b4bcc4', roughness: 0.4, metalness: 0.7 }),
      antennaPlacements.length
    );
    antennaPlacements.forEach((p, idx) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      antInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(p.x, p.y + 1.15, p.z);
      dummy.rotation.set(0, idx * 0.7, 0);
      dummy.updateMatrix();
      dishInst.setMatrixAt(idx, dummy.matrix);
    });
    [antInst, dishInst].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      m.matrixAutoUpdate = false;
      m.updateMatrix();
      siteGroup.add(m);
    });
  }

  // 4) Commercial storefront awnings on avenue-facing shops (per-instance color!)
  if (awningPlacements.length) {
    const awningInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 0.16, 1.45),
      new THREE.MeshStandardMaterial({ roughness: 0.72 }),
      awningPlacements.length
    );
    const awningColors = [
      new THREE.Color('#c23b2b'),
      new THREE.Color('#1f6e52'),
      new THREE.Color('#244f82'),
    ];
    awningPlacements.forEach((p, idx) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(0.24, 0, 0);
      dummy.scale.set(p.sx, 1, 1);
      dummy.updateMatrix();
      awningInst.setMatrixAt(idx, dummy.matrix);
      awningInst.setColorAt(idx, awningColors[p.colorIdx]);
    });
    awningInst.instanceMatrix.needsUpdate = true;
    if (awningInst.instanceColor) awningInst.instanceColor.needsUpdate = true;
    awningInst.matrixAutoUpdate = false;
    awningInst.updateMatrix();
    siteGroup.add(awningInst);
  }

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
