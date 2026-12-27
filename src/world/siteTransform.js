// Single source of truth for the real-world ~38° orientation of Conjunto de Techo · Unidad 6
// (4.6265502, -74.1464006 — Kennedy, Bogotá D.C.)
// Local (u, v):
//   -v points NE along Cra. 78B / Cra. 78 toward Av. Calle 3
//   +v points SW toward Agrupación Techo Unidad 7
//   -u points NW across Cra. 78B toward Parque Techo / Unidad 4
//   +u points SE across Unidad 6 toward Cra. 78 & Mandalay

export const SITE_ROT_Y = -0.663225; // -38 degrees in radians
const COS_T = Math.cos(SITE_ROT_Y);
const SIN_T = Math.sin(SITE_ROT_Y);

// Matches Three.js Object3D.rotation.y = SITE_ROT_Y
export function localToWorld(u, v) {
  return {
    x: u * COS_T + v * SIN_T,
    z: -u * SIN_T + v * COS_T,
  };
}

// Exact inverse of localToWorld
export function worldToLocal(x, z) {
  return {
    u: x * COS_T - z * SIN_T,
    v: x * SIN_T + z * COS_T,
  };
}

// Converts local direction vector (du, dv) to world (dx, dz)
export function localDirToWorld(du, dv) {
  return {
    x: du * COS_T + dv * SIN_T,
    z: -du * SIN_T + dv * COS_T,
  };
}

// Converts player yaw (where yaw=0 looks along -Z) from local to world
export function localYawToWorld(localYaw) {
  return localYaw + SITE_ROT_Y;
}
