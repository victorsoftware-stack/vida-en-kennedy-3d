import { SITE_ROT_Y } from './siteTransform.js';

// Exact world center of local (-115, 36) under SITE_ROT_Y = -38°:
// x = -115*cos(-38°) + 36*sin(-38°) ≈ -113, z = -(-115)*sin(-38°) + 36*cos(-38°) ≈ -42
const CENTER_X = -113;
const CENTER_Z = -42;
const MIN_SPAN_X = 450;
const MIN_SPAN_Z = 400;

export function createMinimap(canvas, moduleFootprints, onNavigate) {
  if (!canvas) return { update: () => {} };
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  const scale = Math.min(W / MIN_SPAN_X, H / MIN_SPAN_Z);
  const toMapX = (wx) => W / 2 + (wx - CENTER_X) * scale;
  const toMapY = (wz) => H / 2 + (wz - CENTER_Z) * scale;
  const toWorldX = (mx) => CENTER_X + (mx - W / 2) / scale;
  const toWorldZ = (my) => CENTER_Z + (my - H / 2) / scale;

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * W;
    const my = ((e.clientY - rect.top) / rect.height) * H;
    onNavigate(toWorldX(mx), toWorldZ(my));
  });

  function update(posX, posZ, yaw, selectedRowId, missionTarget = null) {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#243129';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(toMapX(0), toMapY(0));
    ctx.scale(scale, scale);
    ctx.rotate(-SITE_ROT_Y);

    // Roads: Cra. 78B, Av. Calle 3, Cra. 78, Cra. 78f, Calle 26 Sur, Cra. 78k, Cra. 75
    ctx.fillStyle = '#33383d';
    ctx.fillRect(-48.5, -100, 12, 260);
    ctx.fillRect(-290, -62, 430, 14);
    ctx.fillRect(38, -100, 13, 260);
    ctx.fillRect(-138, -100, 12, 260);
    ctx.fillRect(-290, 122, 360, 12.5);
    ctx.fillRect(-274.2, -100, 12.5, 260);
    ctx.fillRect(123.5, -120, 11, 250);

    // Mandalay: FX Gym & Coratiendas
    ctx.fillStyle = '#1f4e78';
    ctx.fillRect(58, -78, 16, 20);
    ctx.fillStyle = '#c9231d';
    ctx.fillRect(84, -79, 24, 22);

    // Gimnasio Militar FAC (green field + running track + iconic blue roofs)
    ctx.fillStyle = '#2d5c35';
    ctx.fillRect(-258, -45, 59, 122);
    ctx.strokeStyle = '#4e5256';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(-228.5, -24, 19, 13, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#1b4fb8';
    ctx.fillRect(-232.5, -2, 29, 12);
    ctx.fillRect(-251, -1, 18, 10);
    ctx.fillRect(-225.5, 18.5, 23, 12);

    // Distrito Militar No. 3 (SW corner of manzana)
    ctx.fillStyle = '#a89f8e';
    ctx.fillRect(-258, 82, 56, 37);
    ctx.fillStyle = '#a84733';
    ctx.fillRect(-256, 88, 9, 26);
    ctx.fillRect(-240, 109.5, 24, 8);

    // Parque de Techo
    ctx.fillStyle = '#2f6839';
    ctx.fillRect(-124, 8, 72.5, 64);
    ctx.fillStyle = '#c4beb2';
    ctx.beginPath();
    ctx.arc(-86, 25, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#40454a';
    ctx.fillRect(-74.5, 12.6, 21, 12.8);
    ctx.fillStyle = '#d9d5cc';
    ctx.beginPath();
    ctx.ellipse(-92, 53.5, 10.2, 7.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // CAI de Techo
    ctx.fillStyle = '#164d94';
    ctx.beginPath();
    ctx.arc(-57.2, 67.5, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Unidad 6 Parking Lot + Moto Lot + Unidad 7 SE Lot
    ctx.fillStyle = '#484a4c';
    ctx.fillRect(-29, 16, 46, 26);
    ctx.fillRect(21.0, 44.0, 13.0, 51.0);
    ctx.fillStyle = '#d4aa38';
    ctx.fillRect(14.5, 33.0, 18.0, 8.4);

    // All stepped modules of Unidades 1, 2, 4, 5, 6 & 7
    for (const m of moduleFootprints) {
      const sel = m.rowId === selectedRowId;
      if (m.unit === 'unidad-7') {
        ctx.fillStyle = sel ? '#67b87d' : m.primary === 'yellow' ? '#d4c368' : '#2f7a47';
      } else if (m.unit === 'unidad-4' || m.unit === 'unidad-5') {
        ctx.fillStyle = sel ? '#f2dec0' : m.tone === 'brick' ? '#a86f54' : '#d2c8b2';
      } else if (m.unit === 'unidad-1' || m.unit === 'unidad-2') {
        ctx.fillStyle = sel ? '#e08965' : '#8c5543';
      } else {
        ctx.fillStyle = sel ? '#e07d57' : '#a85339';
      }
      ctx.fillRect(m.u - m.w / 2, m.v - m.d / 2, m.w, m.d);
      if (m.swAccent === 'blue' || m.swAccent === 'red') {
        ctx.fillStyle = m.swAccent === 'blue' ? '#3d67bd' : '#c84b3e';
        ctx.fillRect(m.u - m.w / 2, m.v + m.d / 2 - 1.5, m.w, 1.5);
      }
    }

    // Highlighted Barda y Malla Divisoria (U6 / U7)
    ctx.strokeStyle = '#f2d06b';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-29.5, 42.6);
    ctx.lineTo(34.5, 42.6);
    ctx.stroke();

    // All 11 SITP stop markers (blue & yellow dots)
    const sitpPts = [
      [-49.6, 58.0], [-35.2, 54.0], [-82.0, -47.2], [-68.0, 120.5], [37.0, 26.0],
      [-261.2, 18.0], [-274.8, 4.0], [-274.8, 98.0], [-228.0, 121.0], [-205.0, -62.5], [-139.0, 18.0],
    ];
    for (const [su, sv] of sitpPts) {
      ctx.fillStyle = '#0d4a96';
      ctx.beginPath();
      ctx.arc(su, sv, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f2c12e';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    if (missionTarget) {
      const mColor =
        missionTarget.kind === 'pickup' ? '#ff9429' : missionTarget.kind === 'sitp' ? '#2a9df4' : '#35e07a';
      ctx.fillStyle = mColor;
      ctx.beginPath();
      ctx.arc(missionTarget.u, missionTarget.v, 10.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }

    // Crisp neighborhood labels
    ctx.fillStyle = 'rgba(242,236,225,0.92)';
    ctx.font = '700 13px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('U1', -168, -14);
    ctx.fillText('U2', -168, 66);
    ctx.fillText('U4', -82, -20);
    ctx.fillText('U5', -88, 100);
    ctx.fillText('U6', -2, -4);
    ctx.fillText('U7', 0, 74);
    ctx.fillStyle = '#b4d8ff';
    ctx.font = '700 11px Inter, sans-serif';
    ctx.fillText('FAC', -228, 22);
    ctx.fillText('DM3', -230, 106);
    ctx.restore();

    // Player / Camera Marker + FOV cone
    const px = Math.max(4, Math.min(W - 4, toMapX(posX)));
    const py = Math.max(4, Math.min(H - 4, toMapY(posZ)));
    const dirX = -Math.sin(yaw);
    const dirY = -Math.cos(yaw);
    const baseAngle = Math.atan2(dirY, dirX);

    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.arc(px, py, 16, baseAngle - 0.45, baseAngle + 0.45);
    ctx.closePath();
    ctx.fillStyle = 'rgba(242, 236, 225, 0.25)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(px, py, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = '#fff5e6';
    ctx.fill();
    ctx.strokeStyle = '#b85234';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  return { update };
}
