import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Automatically batches static meshes in `rootGroup` by (material, shadows, attributes)
 * and removes excess static PointLights so WebGL runs dramatically faster on mobile.
 */
export function optimizeStaticWorld(rootGroup, protectedMeshes = []) {
  rootGroup.updateMatrixWorld(true);
  const rootInv = new THREE.Matrix4().copy(rootGroup.matrixWorld).invert();
  const protectedSet = new Set(protectedMeshes);

  const buckets = new Map();
  const extraPointLights = [];
  const staticNodes = [];

  function hasDynamicAncestor(obj) {
    let cur = obj;
    while (cur && cur !== rootGroup) {
      if (cur.userData?.isDynamic) return true;
      cur = cur.parent;
    }
    return false;
  }

  rootGroup.traverse((obj) => {
    if (obj === rootGroup || hasDynamicAncestor(obj)) return;

    if (obj.isPointLight) {
      extraPointLights.push(obj);
      return;
    }

    staticNodes.push(obj);

    if (!obj.isMesh || obj.isInstancedMesh || obj.isSkinnedMesh) return;
    if (protectedSet.has(obj)) return;
    if (!obj.geometry || !obj.material || Array.isArray(obj.material)) return;
    if (!obj.geometry.attributes?.position) return;

    // Skip negative-scale mirrored meshes to guarantee clean winding
    const relMatrix = new THREE.Matrix4().multiplyMatrices(rootInv, obj.matrixWorld);
    if (relMatrix.determinant() <= 0) return;

    const hasUv = Boolean(obj.geometry.attributes.uv);
    const hasColor = Boolean(obj.geometry.attributes.color);
    const key = `${obj.material.uuid}|${obj.castShadow ? 1 : 0}|${obj.receiveShadow ? 1 : 0}|${hasUv ? 1 : 0}|${hasColor ? 1 : 0}`;

    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = {
        material: obj.material,
        castShadow: obj.castShadow,
        receiveShadow: obj.receiveShadow,
        hasUv,
        hasColor,
        entries: [],
      };
      buckets.set(key, bucket);
    }
    bucket.entries.push({ mesh: obj, relMatrix });
  });

  let mergedSourceCount = 0;
  let mergedDrawCalls = 0;

  for (const bucket of buckets.values()) {
    if (bucket.entries.length < 2) continue;

    const geos = [];
    for (const { mesh, relMatrix } of bucket.entries) {
      const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
      // Keep only consistent attributes across the bucket
      for (const attrName of Object.keys(g.attributes)) {
        if (
          attrName !== 'position' &&
          attrName !== 'normal' &&
          !(bucket.hasUv && attrName === 'uv') &&
          !(bucket.hasColor && attrName === 'color')
        ) {
          g.deleteAttribute(attrName);
        }
      }
      if (!g.attributes.normal) g.computeVertexNormals();
      g.applyMatrix4(relMatrix);
      geos.push(g);
    }

    const merged = mergeGeometries(geos, false);
    geos.forEach((g) => g.dispose());
    if (!merged) continue;

    merged.computeBoundingSphere();
    const batchedMesh = new THREE.Mesh(merged, bucket.material);
    batchedMesh.castShadow = bucket.castShadow;
    batchedMesh.receiveShadow = bucket.receiveShadow;
    batchedMesh.matrixAutoUpdate = false;
    batchedMesh.updateMatrix();
    rootGroup.add(batchedMesh);

    for (const { mesh } of bucket.entries) {
      mesh.parent?.remove(mesh);
    }
    mergedSourceCount += bucket.entries.length;
    mergedDrawCalls += 1;
  }

  // Remove redundant static PointLights from shader pipeline (we replace with 1 smooth player-following night light)
  for (const pt of extraPointLights) {
    pt.parent?.remove(pt);
  }

  // Freeze static object transforms so CPU skips thousands of matrix updates every frame
  for (const node of staticNodes) {
    if (node.parent) {
      node.updateMatrix();
      node.matrixAutoUpdate = false;
    }
  }

  return {
    mergedSourceCount,
    mergedDrawCalls,
    removedLights: extraPointLights.length,
  };
}

/**
 * Collapses thousands of individual apartment window meshes across Techo U1-U9
 * into just 2 batched draw calls (always-dark glass + night-illuminated warm glass)
 * for massive mobile FPS gains.
 */
export function batchWindowMeshes(rootGroup, windowEntries = []) {
  if (!windowEntries.length) {
    return { removedCount: 0, setNightFactor: () => {}, toggleForceLit: () => false };
  }

  rootGroup.updateMatrixWorld(true);
  const rootInv = new THREE.Matrix4().copy(rootGroup.matrixWorld).invert();

  const darkGeos = [];
  const warmGeos = [];
  const removedMeshes = new Set();
  let sampleDayMat = null;

  windowEntries.forEach((entry, idx) => {
    const mesh = entry?.mesh;
    if (!mesh || !mesh.parent || !mesh.geometry) return;
    if (!sampleDayMat && mesh.material && !Array.isArray(mesh.material)) {
      sampleDayMat = mesh.material;
    }

    const relMatrix = new THREE.Matrix4().multiplyMatrices(rootInv, mesh.matrixWorld);
    if (relMatrix.determinant() <= 0) return;

    const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    for (const attrName of Object.keys(g.attributes)) {
      if (attrName !== 'position' && attrName !== 'normal' && attrName !== 'uv') {
        g.deleteAttribute(attrName);
      }
    }
    if (!g.attributes.normal) g.computeVertexNormals();
    g.applyMatrix4(relMatrix);

    // 44% of windows illuminate warmly at night
    const isNightLitGroup = ((idx * 37 + (entry.floor || 1) * 19) % 100) < 44;
    if (isNightLitGroup) warmGeos.push(g);
    else darkGeos.push(g);

    removedMeshes.add(mesh);
    mesh.parent.remove(mesh);
  });

  const baseDarkMat = sampleDayMat
    ? sampleDayMat.clone()
    : new THREE.MeshStandardMaterial({ color: '#3b4e5c', roughness: 0.25, metalness: 0.35 });

  const warmNightMat = baseDarkMat.clone();
  warmNightMat.emissive = new THREE.Color('#ffbe66');
  warmNightMat.emissiveIntensity = 0.0;

  const addBatched = (geos, mat) => {
    if (!geos.length) return null;
    const merged = mergeGeometries(geos, false);
    geos.forEach((g) => g.dispose());
    if (!merged) return null;
    merged.computeBoundingSphere();
    const m = new THREE.Mesh(merged, mat);
    m.matrixAutoUpdate = false;
    m.updateMatrix();
    rootGroup.add(m);
    return m;
  };

  addBatched(darkGeos, baseDarkMat);
  addBatched(warmGeos, warmNightMat);

  let forceLit = null;
  function setNightFactor(nightFactor) {
    const factor = forceLit !== null ? (forceLit ? 1.0 : 0.0) : nightFactor;
    warmNightMat.emissiveIntensity = factor > 0.12 ? factor * 1.15 : 0.0;
  }

  function toggleForceLit() {
    forceLit = !(forceLit ?? warmNightMat.emissiveIntensity > 0.2);
    setNightFactor(forceLit ? 1.0 : 0.0);
    return forceLit;
  }

  return {
    removedCount: removedMeshes.size,
    removedMeshes,
    setNightFactor,
    toggleForceLit,
  };
}
