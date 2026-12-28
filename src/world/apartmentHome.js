import * as THREE from 'three';
import { LIFE_BILLS, formatCOP } from './lifeSystem.js';

const SHOP_KEY = 'techo_avatar_shop_v1';

const HOME_POS = { u: -18.7, v: 18.2 };

function readEquippedSummary() {
  try {
    const raw = localStorage.getItem(SHOP_KEY);
    if (!raw) return { ropa: 'Chaqueta Azul', casco: 'Sin casco', mochila: 'Mochila Oliva' };
    const st = JSON.parse(raw);
    const map = {
      'j-blue': 'Chaqueta Azul', 'j-red': 'Chaqueta Roja Moto', 'j-black': 'Chaqueta Negra',
      'j-green': 'Chaqueta Militar', 'j-yellow': 'Rompevientos',
      'h-none': 'Sin casco', 'h-white': 'Casco Blanco', 'h-black': 'Casco Negro',
      'h-red': 'Casco Rojo', 'h-yellow': 'Casco Amarillo',
      'p-olive': 'Mochila Oliva', 'p-none': 'Sin mochila', 'p-urban': 'Morral Negro',
      'p-orange': 'Maleta Naranja', 'p-yellow': 'Maleta Amarilla',
    };
    return {
      ropa: map[st.equipped?.ropa] || 'Chaqueta Azul',
      casco: map[st.equipped?.casco] || 'Sin casco',
      mochila: map[st.equipped?.mochila] || 'Mochila Oliva',
    };
  } catch {
    return { ropa: 'Chaqueta Azul', casco: 'Sin casco', mochila: 'Mochila Oliva' };
  }
}

export function createApartmentHome({ siteGroup, life, avatarShop, onSleep, onActionDone, onSound }) {
  // Subtle glowing home doorway mat at Unidad 6 · Bloque 1
  const homeMarker = new THREE.Group();
  homeMarker.position.set(HOME_POS.u, 0, HOME_POS.v);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.0, 1.28, 24),
    new THREE.MeshBasicMaterial({ color: '#5ce08d', transparent: true, opacity: 0.78, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.14;
  homeMarker.add(ring);

  const icon = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 0.42, 4),
    new THREE.MeshStandardMaterial({ color: '#5ce08d', emissive: new THREE.Color('#2ea65d'), emissiveIntensity: 0.8 })
  );
  icon.position.y = 2.4;
  icon.rotation.y = Math.PI / 4;
  homeMarker.add(icon);
  siteGroup.add(homeMarker);

  // Proximity enter-home button
  const enterBtn = document.createElement('button');
  enterBtn.type = 'button';
  enterBtn.className = 'm-talk-pill m-home-pill hidden';
  enterBtn.innerHTML = '<span>🏠</span> <strong>Entrar · Mi Apto (U6)</strong>';
  document.getElementById('hud-overlay')?.appendChild(enterBtn);

  // Interactive Apartment Interior Sheet
  const backdrop = document.createElement('div');
  backdrop.className = 'mobile-sheet-backdrop hidden';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');

  const card = document.createElement('div');
  card.className = 'mobile-sheet-card apt-sheet';
  backdrop.appendChild(card);
  document.getElementById('hud-overlay')?.appendChild(backdrop);

  function close() {
    backdrop.classList.add('hidden');
  }

  function render() {
    const st = life.getState();
    const pendingBills = LIFE_BILLS.filter((b) => !st.paidBills[b.id]);
    const nextBill = pendingBills[0];
    const eq = readEquippedSummary();
    const cleanTxt = st.homeClean ? '✨ Limpio y ordenado' : '🧹 Necesita aseo hoy';
    const fridgeTxt =
      (st.groceriesLeft || 0) > 0
        ? `🥗 Surtida (${st.groceriesLeft} porciones)`
        : '🫙 Vacía · Haz mercado en Coratiendas';

    card.innerHTML = `
      <div class="sheet-handle"></div>
      <div class="sheet-header">
        <div>
          <div class="sheet-title">🏠 Mi Apartamento · Unidad 6</div>
          <div class="sheet-sub">Bloque 1 · Día ${st.day} (${st.dayName}) · ${formatCOP(st.moneyCOP)}</div>
        </div>
        <button id="aptCloseBtn" class="sheet-close" type="button" aria-label="Salir del apartamento">✕</button>
      </div>

      <!-- Visual cozy room panorama -->
      <div class="apt-room-stage">
        <div class="apt-window-view">
          <span>🌇 Techo · Kennedy</span>
          <small>⚡ ${st.energy}% · 😊 ${st.mood}%</small>
        </div>
        <div class="apt-hotspots">
          <button id="aptBedBtn" class="apt-tile bed" type="button">
            <span class="apt-ico">🛏</span>
            <strong>Cama</strong>
            <small>Dormir (+Día · 100%⚡)</small>
          </button>
          <button id="aptFridgeBtn" class="apt-tile fridge" type="button">
            <span class="apt-ico">🧊</span>
            <strong>Nevera</strong>
            <small>${fridgeTxt}</small>
          </button>
          <button id="aptCleanBtn" class="apt-tile clean" type="button">
            <span class="apt-ico">🧹</span>
            <strong>Aseo Sala</strong>
            <small>${cleanTxt}</small>
          </button>
          <button id="aptClosetBtn" class="apt-tile closet" type="button">
            <span class="apt-ico">🪞</span>
            <strong>Clóset / Pinta</strong>
            <small>${eq.ropa} · ${eq.casco}</small>
          </button>
        </div>
      </div>

      <!-- Magnet bills pinned to the fridge -->
      <div class="apt-fridge-notes">
        <div class="settings-label">🧲 Recibos en nevera (${pendingBills.length} pendientes)</div>
        ${
          nextBill
            ? `<div class="comm-item">
                <div>
                  <strong>${nextBill.title}</strong>
                  <span>${formatCOP(nextBill.cost)} · Corte día ${nextBill.due}${st.day > nextBill.due ? ' · ¡VENCIDO!' : ''}</span>
                </div>
                <button id="aptPayNextBtn" type="button" class="comm-go">Pagar</button>
              </div>`
            : `<div class="comm-item"><div><strong>🎉 ¡Todos los recibos al día!</strong><span>Tu nevera está libre de deudas este mes.</span></div></div>`
        }
      </div>
    `;

    card.querySelector('#aptCloseBtn').onclick = close;
    card.querySelector('#aptBedBtn').onclick = () => {
      onSleep?.();
      onActionDone?.('home');
      render();
    };
    card.querySelector('#aptFridgeBtn').onclick = () => {
      if (life.eatFromFridge()) {
        onActionDone?.('home');
        render();
      }
    };
    card.querySelector('#aptCleanBtn').onclick = () => {
      if (life.cleanApartment()) {
        onActionDone?.('home');
        render();
      }
    };
    card.querySelector('#aptClosetBtn').onclick = () => {
      close();
      avatarShop?.open();
    };
    const payBtn = card.querySelector('#aptPayNextBtn');
    if (payBtn && nextBill) {
      payBtn.onclick = () => {
        if (life.payBill(nextBill.id)) {
          onActionDone?.('bill');
          render();
        }
      };
    }
  }

  function open() {
    render();
    backdrop.classList.remove('hidden');
    onSound?.(640);
  }

  enterBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    open();
  });
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  let isNearHome = false;
  function update(elapsed, playerLocalPos, mode) {
    icon.position.y = 2.35 + Math.sin(elapsed * 3.0) * 0.14;
    icon.rotation.y = elapsed * 1.6;
    const near =
      mode !== 'drone' &&
      playerLocalPos &&
      Math.hypot(playerLocalPos.u - HOME_POS.u, playerLocalPos.v - HOME_POS.v) < 11.0;
    if (near !== isNearHome) {
      isNearHome = near;
      enterBtn.classList.toggle('hidden', !near);
    }
  }

  return { open, close, update, HOME_POS };
}
