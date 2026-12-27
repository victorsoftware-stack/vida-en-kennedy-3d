import * as THREE from 'three';
import kennedyBarriosData from '../data/kennedyBarrios.json';
import { createSignTexture } from './textures.js';

const STYLE_COLORS = {
  crema: '#d9d0be',
  ladrillo: '#a85b44',
  arena: '#c9b89c',
  terracota: '#9c4b37',
};

export function buildKennedyBlockA(siteGroup, maxAnisotropy = 8) {
  const blocks = [];
  const signEntries = [];

  // Count 4 stylized low-rise buildings per urbanizacion for crisp instanced density
  const PER_URB = 4;
  const totalInstances = kennedyBarriosData.length * PER_URB;
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.88, metalness: 0.04 });
  const inst = new THREE.InstancedMesh(geo, mat, totalInstances);
  inst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  let idx = 0;

  kennedyBarriosData.forEach((urb) => {
    const baseColor = STYLE_COLORS[urb.estilo] || '#c9bcab';
    color.set(baseColor);
    const h = urb.pisos * 2.7;

    for (let k = 0; k < PER_URB; k++) {
      const col = k % 2;
      const row = Math.floor(k / 2);
      const ox = (col - 0.5) * (urb.w * 0.52);
      const oz = (row - 0.5) * (urb.d * 0.52);
      const bw = urb.w * 0.36;
      const bd = urb.d * 0.36;
      const bh = h + ((k % 2) * 1.4);

      dummy.position.set(urb.u + ox, bh / 2, urb.v + oz);
      dummy.scale.set(bw, bh, bd);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
      inst.setColorAt(idx, color);
      idx++;
    }

    // Elevated minimalist nameplate for each urbanizacion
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
    sign.position.set(urb.u, h + 5.0, urb.v);
    sign.visible = false;
    sign.userData.isDynamic = true;
    siteGroup.add(sign);
    signEntries.push({ mesh: sign, u: urb.u, v: urb.v });

    blocks.push({
      id: urb.id,
      unit: urb.upz,
      name: urb.nombre,
      interiors: urb.upz,
      desc: `Urbanización de ${urb.upz} en Localidad de Kennedy, modelada con bloques de ${urb.pisos} pisos.`,
      floors: urb.pisos,
      apartments: urb.pisos * 8,
      windows: [],
      entranceU: urb.u,
      entranceV: urb.v,
    });
  });

  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  siteGroup.add(inst);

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

  return { blocks, count: kennedyBarriosData.length, updateVisibility };
}
