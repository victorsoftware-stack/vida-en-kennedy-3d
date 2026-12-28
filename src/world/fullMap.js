import barrios from '../data/kennedyBarrios.json';
import { localToWorld } from './siteTransform.js';

const UPZ_COLORS = {
  'UPZ 44 · Américas': '#e07a5f',
  'UPZ 45 · Carvajal': '#81b29a',
  'UPZ 46 · Castilla': '#f2cc8f',
  'UPZ 47 · Kennedy Central': '#3d85c6',
  'UPZ 48 · Timiza': '#9c6ade',
  'UPZ 78 · Tintal Norte': '#4cc9f0',
  'UPZ 79 · Calandaima': '#43aa8b',
  'UPZ 80 · Corabastos': '#f8961e',
  'UPZ 81 · Gran Britalia': '#f94144',
  'UPZ 82 · Patio Bonito': '#f3722c',
  'UPZ 83 · Las Margaritas': '#b56576',
  'UPZ 113 · Bavaria': '#577590',
};

const U_MIN = -470;
const U_MAX = 330;
const V_MIN = -390;
const V_MAX = 390;

export function initFullMap(controller, onToast) {
  let isOpen = false;
  let searchText = '';

  const modal = document.createElement('div');
  modal.className = 'mobile-sheet-backdrop';
  modal.style.display = 'none';

  const card = document.createElement('div');
  card.className = 'mobile-sheet-card fullmap-sheet';

  card.innerHTML = `
    <div class="sheet-handle"></div>
    <div class="sheet-header">
      <div>
        <div class="sheet-title">🗺 Mapa · Kennedy & Techo</div>
        <div class="sheet-sub">${barrios.length} urbanizaciones · 12 UPZ · Toca un lugar para ir</div>
      </div>
      <button id="fullMapClose" class="sheet-close" type="button" aria-label="Cerrar mapa">✕</button>
    </div>
    <div class="fullmap-body">
      <div class="fullmap-canvas-wrap">
        <canvas id="fullMapCanvas" width="600" height="520"></canvas>
      </div>
      <div class="fullmap-sidebar">
        <input id="fullMapSearch" type="text" class="comm-input" placeholder="Buscar barrio o UPZ..." />
        <div id="fullMapList" class="fullmap-list"></div>
      </div>
    </div>
  `;

  modal.appendChild(card);
  document.body.appendChild(modal);

  const canvas = card.querySelector('#fullMapCanvas');
  const ctx = canvas.getContext('2d');
  const listEl = card.querySelector('#fullMapList');
  const searchEl = card.querySelector('#fullMapSearch');

  const toX = (u) => ((u - U_MIN) / (U_MAX - U_MIN)) * canvas.width;
  const toY = (v) => ((v - V_MIN) / (V_MAX - V_MIN)) * canvas.height;
  const toU = (x) => U_MIN + (x / canvas.width) * (U_MAX - U_MIN);
  const toV = (y) => V_MIN + (y / canvas.height) * (V_MAX - V_MIN);

  function goToLocal(u, v, label) {
    const w = localToWorld(u, v);
    controller.focusWorldPoint(w.x, w.z);
    onToast?.(label ? `Viajando a: ${label}` : `Destino fijado en Kennedy`);
    toggle(false);
  }

  function draw() {
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#1b2620';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(255,255,255,0.045)';
    ctx.lineWidth = 1;
    for (let u = -400; u <= 300; u += 100) {
      ctx.beginPath();
      ctx.moveTo(toX(u), 0);
      ctx.lineTo(toX(u), H);
      ctx.stroke();
    }
    for (let v = -300; v <= 300; v += 100) {
      ctx.beginPath();
      ctx.moveTo(0, toY(v));
      ctx.lineTo(W, toY(v));
      ctx.stroke();
    }

    // Rivers
    ctx.strokeStyle = '#2c6fb8';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(toX(-455), 0); ctx.lineTo(toX(-455), H); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, toY(-375)); ctx.lineTo(W, toY(-375)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, toY(375)); ctx.lineTo(W, toY(375)); ctx.stroke();

    // Major Roads
    ctx.strokeStyle = '#404852';
    ctx.lineWidth = 4;
    const roadLine = (u1, v1, u2, v2) => {
      ctx.beginPath();
      ctx.moveTo(toX(u1), toY(v1));
      ctx.lineTo(toX(u2), toY(v2));
      ctx.stroke();
    };
    roadLine(-440, -62, 310, -62);
    roadLine(-440, 122, 310, 122);
    roadLine(-48, -360, -48, 360);
    roadLine(38, -360, 38, 360);
    roadLine(-138, -360, -138, 360);
    roadLine(-274, -360, -274, 360);
    roadLine(123, -360, 123, 360);

    // Metro de Bogotá · Línea 1 (Obra elevada en Av. Primero de Mayo)
    ctx.save();
    ctx.strokeStyle = '#19a35b';
    ctx.lineWidth = 6;
    ctx.setLineDash([8, 5]);
    ctx.beginPath();
    ctx.moveTo(toX(-215), toY(205));
    ctx.lineTo(toX(-60), toY(205));
    ctx.moveTo(toX(22), toY(205));
    ctx.lineTo(toX(180), toY(205));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffd447';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('🚇 OBRA METRO LÍNEA 1 · AV. 1.º DE MAYO', toX(-195), toY(196));
    ctx.restore();

    // Barrio Techo Core
    ctx.fillStyle = 'rgba(255, 212, 71, 0.14)';
    ctx.strokeStyle = 'rgba(255, 212, 71, 0.65)';
    ctx.lineWidth = 1.6;
    const tx = toX(-275);
    const ty = toY(-90);
    ctx.fillRect(tx, ty, toX(155) - tx, toY(130) - ty);
    ctx.strokeRect(tx, ty, toX(155) - tx, toY(130) - ty);
    ctx.fillStyle = '#ffd447';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('BARRIO TECHO (U1–U9)', toX(-145), toY(-66));

    // All 94 urbanizaciones
    const q = searchText.trim().toLowerCase();
    for (const b of barrios) {
      const match = !q || b.nombre.toLowerCase().includes(q) || b.upz.toLowerCase().includes(q);
      ctx.globalAlpha = match ? 0.92 : 0.18;
      ctx.fillStyle = UPZ_COLORS[b.upz] || '#8aa1b1';
      const bw = Math.max(8, toX(b.u + b.w) - toX(b.u));
      const bh = Math.max(6, toY(b.v + b.d) - toY(b.v));
      ctx.fillRect(toX(b.u) - bw / 2, toY(b.v) - bh / 2, bw, bh);
    }
    ctx.globalAlpha = 1;

    // Player live marker (fixed: worldToLocal returns { u, v })
    const lp = controller.getPlayerLocalPos?.();
    if (lp && Number.isFinite(lp.u) && Number.isFinite(lp.v)) {
      const px = toX(lp.u);
      const py = toY(lp.v);
      ctx.fillStyle = 'rgba(255,59,48,0.28)';
      ctx.beginPath(); ctx.arc(px, py, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(px, py, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff3b30';
      ctx.beginPath(); ctx.arc(px, py, 4.2, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = '#c5d4e2';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('N ↑ Río Fucha', W / 2 - 42, 18);
    ctx.fillText('S ↓ Río Tunjuelo', W / 2 - 48, H - 10);
    ctx.fillText('O ← Río Bogotá', 10, H / 2);
  }

  const FEATURED_LANDMARKS = [
    { nombre: '🚇 Obra Metro · Av. 1.º de Mayo (Oeste)', upz: 'Metro Línea 1 · Hospital Kennedy', u: -115, v: 184, color: '#19a35b' },
    { nombre: '🚇 Obra Metro · Estación Kennedy (Este)', upz: 'Metro Línea 1 · Av. 1.º de Mayo', u: 96, v: 184, color: '#19a35b' },
    { nombre: '🏛️ Monumento a las Banderas', upz: 'Glorieta Av. de las Américas', u: -66, v: -165, color: '#3b82f6' },
    { nombre: '🌮 Zona Gastronómica Cra. 78B', upz: 'Techo U5 / U7 · Locales y Vitrinas', u: -40, v: 74, color: '#f59e0b' },
    { nombre: '🥖 Panadería La Espiguita · U2', upz: 'Cra. 78f · Comercio Techo II', u: -134, v: 46, color: '#ea580c' },
    { nombre: '🛒 Coratiendas & FX Gym · Mandalay', upz: 'Av. Calle 3 · Mandalay', u: 78, v: -52, color: '#0ea5e9' },
  ];

  function renderList() {
    const q = searchText.trim().toLowerCase();
    const featured = FEATURED_LANDMARKS.filter(
      (f) => !q || f.nombre.toLowerCase().includes(q) || f.upz.toLowerCase().includes(q)
    );
    const filtered = barrios.filter((b) => !q || b.nombre.toLowerCase().includes(q) || b.upz.toLowerCase().includes(q));
    listEl.innerHTML = [
      ...featured.map(
        (f) => `
      <button type="button" class="fullmap-item" data-u="${f.u}" data-v="${f.v}" data-name="${f.nombre}">
        <span class="fullmap-dot" style="background:${f.color};"></span>
        <span class="fullmap-item-txt">
          <strong>${f.nombre}</strong>
          <small>${f.upz}</small>
        </span>
      </button>
    `
      ),
      ...filtered.map(
        (b) => `
      <button type="button" class="fullmap-item" data-u="${b.u}" data-v="${b.v}" data-name="${b.nombre}">
        <span class="fullmap-dot" style="background:${UPZ_COLORS[b.upz] || '#8aa1b1'};"></span>
        <span class="fullmap-item-txt">
          <strong>${b.nombre}</strong>
          <small>${b.upz}</small>
        </span>
      </button>
    `
      ),
    ].join('');
    listEl.querySelectorAll('button').forEach((el) => {
      el.onclick = () => goToLocal(Number(el.dataset.u), Number(el.dataset.v), el.dataset.name);
    });
  }

  function toggle(force) {
    isOpen = typeof force === 'boolean' ? force : !isOpen;
    modal.style.display = isOpen ? 'flex' : 'none';
    if (isOpen) {
      draw();
      renderList();
    }
  }

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    goToLocal(toU(x), toV(y));
  });

  searchEl.addEventListener('input', () => {
    searchText = searchEl.value;
    draw();
    renderList();
  });

  card.querySelector('#fullMapClose').onclick = () => toggle(false);
  modal.onclick = (e) => {
    if (e.target === modal) toggle(false);
  };
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'm' || e.key === 'M') toggle();
    if (e.key === 'Escape' && isOpen) toggle(false);
  });

  return {
    open: () => toggle(true),
    close: () => toggle(false),
    toggle,
  };
}
