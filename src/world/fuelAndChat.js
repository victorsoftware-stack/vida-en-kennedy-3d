import * as THREE from 'three';
import { createSignTexture } from './textures.js';
import { localToWorld } from './siteTransform.js';

export const FUEL_STATION_POS = { u: 30.0, v: -66.0 };

export function createFuelStationAndChat({ siteGroup, maxAnisotropy = 4, life, controller, onRefuel, onSound }) {
  // =========================================================================
  // 1. 3D BOGOTÁ GAS STATION (Estación de Servicio Av. Calle 3 / Cra. 78)
  // =========================================================================
  const stGroup = new THREE.Group();
  stGroup.position.set(FUEL_STATION_POS.u, 0, FUEL_STATION_POS.v);

  const concreteMat = new THREE.MeshStandardMaterial({ color: '#c4bfb5', roughness: 0.9 });
  const redMat = new THREE.MeshStandardMaterial({ color: '#d42c24', roughness: 0.45 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: '#f2c12e', roughness: 0.42 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#242930', roughness: 0.65 });

  // Concrete pad
  const pad = new THREE.Mesh(new THREE.BoxGeometry(16, 0.16, 12), concreteMat);
  pad.position.y = 0.08;
  pad.receiveShadow = true;
  stGroup.add(pad);

  // Canopy roof (red + yellow Bogotá Terpel/Primax style)
  const roof = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.65, 9.6), redMat);
  roof.position.y = 4.6;
  roof.castShadow = true;
  stGroup.add(roof);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(14.7, 0.22, 9.8), yellowMat);
  trim.position.y = 4.18;
  stGroup.add(trim);

  // 4 pillars
  for (const px of [-5.2, 5.2]) {
    for (const pz of [-3.2, 3.2]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.3, 0.45), concreteMat);
      col.position.set(px, 2.2, pz);
      col.castShadow = true;
      stGroup.add(col);
    }
  }

  // 2 fuel dispensers (surtidores)
  for (const dx of [-2.4, 2.4]) {
    const pump = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.85, 0.65), redMat);
    pump.position.set(dx, 1.0, 0);
    pump.castShadow = true;
    stGroup.add(pump);
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.42, 0.68),
      new THREE.MeshStandardMaterial({ color: '#1b2430', emissive: new THREE.Color('#47c4ff'), emissiveIntensity: 0.55 })
    );
    screen.position.set(dx, 1.38, 0);
    stGroup.add(screen);
  }

  // Illuminated canopy sign
  const signTex = createSignTexture('ESTACIÓN TECHO · GASOLINA', 'AV. CALLE 3 · 24 HORAS', {
    width: 440,
    height: 88,
    bgColor: '#b81d18',
    fgColor: '#ffffff',
    accentColor: '#f5c724',
    subColor: '#ffe9a8',
    maxAnisotropy,
  });
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissiveMap: signTex,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.35,
    roughness: 0.4,
  });
  const signFront = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 1.6), signMat);
  signFront.position.set(0, 4.65, 4.86);
  stGroup.add(signFront);

  // Glowing green refuel zone ring
  const zoneRing = new THREE.Mesh(
    new THREE.RingGeometry(2.1, 2.5, 28),
    new THREE.MeshBasicMaterial({ color: '#f2c12e', transparent: true, opacity: 0.78, side: THREE.DoubleSide })
  );
  zoneRing.rotation.x = -Math.PI / 2;
  zoneRing.position.set(0, 0.19, 2.6);
  stGroup.add(zoneRing);
  siteGroup.add(stGroup);

  // Proximity Refuel Pill
  const refuelBtn = document.createElement('button');
  refuelBtn.type = 'button';
  refuelBtn.className = 'm-talk-pill m-fuel-pill hidden';
  refuelBtn.innerHTML = '<span>⛽</span> <strong>Tanquear Moto · $25.000</strong>';
  document.getElementById('hud-overlay')?.appendChild(refuelBtn);

  refuelBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (life.refuelMoto(25000)) {
      onRefuel?.();
    }
  });

  // =========================================================================
  // 2. WHATSAPP-STYLE BOGOTÁ CHAT NOTIFICATIONS
  // =========================================================================
  const chatToast = document.createElement('button');
  chatToast.type = 'button';
  chatToast.className = 'm-chat-alert hidden';
  document.getElementById('hud-overlay')?.appendChild(chatToast);

  let chatTimer = null;
  let chatAction = null;

  function showChatNotification({ sender, icon = '💬', text, onClick = null, duration = 5200 }) {
    chatAction = onClick;
    chatToast.innerHTML = `
      <span class="chat-avatar">${icon}</span>
      <span class="chat-body">
        <strong>${sender}</strong>
        <small>${text}</small>
      </span>
    `;
    chatToast.classList.remove('hidden');
    onSound?.(760);
    clearTimeout(chatTimer);
    chatTimer = setTimeout(() => {
      chatToast.classList.add('hidden');
      chatAction = null;
    }, duration);
  }

  chatToast.addEventListener('click', () => {
    chatToast.classList.add('hidden');
    clearTimeout(chatTimer);
    const fn = chatAction;
    chatAction = null;
    fn?.();
  });

  function goToGasStation() {
    const pt = localToWorld(FUEL_STATION_POS.u, FUEL_STATION_POS.v + 7.2);
    controller.focusWorldPoint(pt.x, pt.z);
  }

  let lowFuelWarned = false;
  let nearStation = false;

  function update(dt, elapsed, playerLocalPos, mode, nightFactor) {
    signMat.emissiveIntensity = 0.25 + nightFactor * 0.95;

    // Consume moto fuel smoothly when riding
    if (mode === 'moto' && playerLocalPos) {
      const moving = controller.getMotoSpeed ? Math.abs(controller.getMotoSpeed()) > 1.2 : false;
      const turboOn = controller.isTurboActive ? controller.isTurboActive() : false;
      if (moving) {
        const rate = turboOn ? 1.55 : 0.72; // ~1.5-2 minutes of nonstop driving per tank
        const remaining = life.consumeFuel(dt * rate);
        if (remaining <= 20 && !lowFuelWarned) {
          lowFuelWarned = true;
          showChatNotification({
            sender: '⛽ Alerta Moto',
            icon: '🏍',
            text: 'Gasolina en reserva (<20%). Toca aquí para ir a la Estación Av. Calle 3.',
            onClick: goToGasStation,
          });
        } else if (remaining > 30) {
          lowFuelWarned = false;
        }
      }
      // Enforce low-fuel limp speed via controller hook if available
      controller.setFuelEmpty?.(life.getState().fuel <= 0);
    }

    const near =
      mode !== 'drone' &&
      playerLocalPos &&
      Math.hypot(playerLocalPos.u - FUEL_STATION_POS.u, playerLocalPos.v - FUEL_STATION_POS.v) < 12.5;
    if (near !== nearStation) {
      nearStation = near;
      refuelBtn.classList.toggle('hidden', !near);
    }
  }

  return {
    showChatNotification,
    goToGasStation,
    update,
  };
}
