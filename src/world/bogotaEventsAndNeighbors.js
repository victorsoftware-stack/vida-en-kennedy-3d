import * as THREE from 'three';

const BOGOTA_EVENTS = [
  {
    id: 'despejado',
    icon: '☀️',
    title: 'Mañana sabanera en Techo',
    short: '☀️ Sabana fresca',
    desc: 'Clima tranquilo en Kennedy. Ideal para trabajar, hacer vueltas o salir al Parque de Techo.',
    rain: false,
    payMult: 1.0,
    extraBonusCOP: 0,
    extraMood: 0,
  },
  {
    id: 'aguacero',
    icon: '🌧',
    title: '¡Aguacero en Kennedy!',
    short: '🌧 Aguacero (+30% propina)',
    desc: 'Se vino el palo de agua típico de Bogotá. Los domicilios y mandados pagan +30% extra.',
    rain: true,
    payMult: 1.3,
    extraBonusCOP: 0,
    extraMood: 0,
  },
  {
    id: 'trancon',
    icon: '🚦',
    title: 'Trancón en Av. Américas / Banderas',
    short: '🚦 Trancón (+$4.000 atajo)',
    desc: 'Tráfico pesado afuera; los vecinos piden más domicilios por Techo (+$4.000 bono por entrega).',
    rain: false,
    payMult: 1.0,
    extraBonusCOP: 4000,
    extraMood: 0,
  },
  {
    id: 'ciclovia',
    icon: '🚲',
    title: 'Domingo de Ciclovía & Parque',
    short: '🚲 Ciclovía (+15% ánimo)',
    desc: 'Ambiente festivo en el Parque de Techo y Mandalay. Cada actividad o mandado suma +15% de ánimo.',
    rain: false,
    payMult: 1.0,
    extraBonusCOP: 0,
    extraMood: 15,
  },
];

const NEIGHBORS = [
  {
    id: 'don-jairo',
    name: 'Don Jairo',
    role: 'Celador · Portería Unidad 6',
    emoji: '👮‍♂️',
    u: -34.2,
    v: 24.5,
    shirt: '#203a5c',
    pants: '#1a2433',
    hat: '#172940',
    skin: '#c68f68',
    lines: [
      '¡Buenas, vecino! Todo tranquilo hoy por la portería de Unidad 6. Si sale en moto no olvide el casco.',
      'Veci, por la Cra. 78B pasó el SITP hace dos minutos. ¡A camellar con toda hoy!',
      '¡Quiubo mi hermano! Me dejaron un paquetico para llevar a la portería de Unidad 7, ¿me hace el favor?',
    ],
    rainLine: '¡Uy vecino, qué aguacero el que cayó sobre Techo! Pero en lluvia pagan mejor los domicilios.',
    errand: {
      btnLabel: '📦 Llevar paquete a Unidad 7 (+$14.000)',
      title: 'Mandado · Don Jairo',
      label: 'Entrega en Portería Unidad 7',
      u: 39.5,
      v: 92.0,
      rewardCOP: 14000,
      seconds: 85,
    },
  },
  {
    id: 'dona-marta',
    name: 'Doña Marta',
    role: 'Panadería La Espiguita · Cra. 78f',
    emoji: '🥐',
    u: -135.2,
    v: 39.0,
    shirt: '#d96b43',
    pants: '#3a3532',
    hat: '#f2ece1',
    skin: '#d4a381',
    lines: [
      '¡Hola mi amor! Acaba de salir pandebono calientico y tinto recién colado. ¿Le provoco uno?',
      'Con este fríito de Kennedy nada como un chocolatito con queso y almojábana.',
      '¡Vecino! Tengo un pedido de pan para Unidad 6, si me ayuda se gana su propinita.',
    ],
    rainLine: 'Con esta lluviecita el tinto caliente vuela, vecino. ¡Tómese uno para recargar energía!',
    snack: {
      btnLabel: '☕ Tinto + Pandebono (-$4.500 · +25%⚡)',
      cost: 4500,
      energy: 25,
      mood: 12,
      toast: '¡Qué delicia! Tinto y pandebono en La Espiguita (+25% energía)',
    },
    errand: {
      btnLabel: '🥐 Llevar pan a Unidad 6 (+$15.000)',
      title: 'Domicilio · La Espiguita',
      label: 'Entrega en Portería Unidad 6',
      u: -35.0,
      v: 26.0,
      rewardCOP: 15000,
      seconds: 80,
    },
  },
  {
    id: 'patrullero-gomez',
    name: 'Patrullero Gómez',
    role: 'CAI de Techo · Cra. 78B',
    emoji: '🛡️',
    u: -47.2,
    v: 64.5,
    shirt: '#2b593f',
    pants: '#1c3b29',
    hat: '#1c3b29',
    skin: '#b8825b',
    lines: [
      'Buenos días ciudadano. Aquí en el CAI de Techo pendientes del parque y las unidades.',
      'Recuerde que en el parqueadero de motos de Unidad 6 la velocidad máxima es 10 km/h.',
      'Vecino, si va hacia el Parque de Techo confírmenos que todo esté en orden por la plazoleta.',
    ],
    rainLine: 'Maneje con cuidado en el pavimento mojado por la 78B, ciudadano.',
    errand: {
      btnLabel: '🌳 Verificar Parque de Techo (+$12.000)',
      title: 'Apoyo Vecinal · CAI Techo',
      label: 'Plazoleta del Parque de Techo',
      u: -74.0,
      v: 25.0,
      rewardCOP: 12000,
      seconds: 75,
    },
  },
  {
    id: 'don-carlos',
    name: 'Don Carlos',
    role: 'Coratiendas · Mandalay',
    emoji: '🛒',
    u: 80.5,
    v: -64.5,
    shirt: '#c92a2a',
    pants: '#28303b',
    hat: '#c92a2a',
    skin: '#d4a381',
    lines: [
      '¡Qué más vecino! Hoy madrugamos a Corabastos y trajimos fruta y verdura fresquita.',
      'Si necesita hacer mercado pal mes, acá le damos buen precio en Mandalay.',
      'Tengo un mercadito listo para llevar a Techo Unidad 8, ¿le suena ganarse $16.000?',
    ],
    rainLine: 'Con este aguacero la gente pide todo a domicilio. ¡Aproveche que hay trabajo!',
    errand: {
      btnLabel: '🛍 Llevar mercado a Unidad 8 (+$16.000)',
      title: 'Domicilio · Coratiendas',
      label: 'Entrega en Techo Unidad 8',
      u: 56.0,
      v: -8.0,
      rewardCOP: 16000,
      seconds: 85,
    },
  },
  {
    id: 'profe-camilo',
    name: 'Profe Camilo',
    role: 'Colegio Mandalay · Educación Física',
    emoji: '⚽',
    u: 134.5,
    v: -32.0,
    shirt: '#1d4ed8',
    pants: '#1e293b',
    hat: '#facc15',
    skin: '#c68f68',
    lines: [
      '¡Hola profe! Hoy los muchachos están con toda pa la clase de fútbol y atletismo.',
      '¿Sí vio cómo quedó de bonito el barrio? Desde aquí se ve hasta el Parque El Triángulo.',
      'Profe, ¿me ayuda recogiendo unos implementos en FX Gym y trayéndolos al colegio?',
    ],
    rainLine: 'Hoy toca clase bajo techo en el colegio por el aguacero bogotano.',
    errand: {
      btnLabel: '🏋️ Traer balones de FX Gym (+$18.000)',
      title: 'Favor · Colegio Mandalay',
      label: 'Recoge en FX Gym Mandalay',
      u: 54.0,
      v: -68.0,
      rewardCOP: 18000,
      seconds: 90,
    },
  },
  {
    id: 'ing-felipe',
    name: 'Ingeniero Felipe',
    role: 'Obra Metro Línea 1 · Av. 1.º de Mayo',
    emoji: '👷',
    u: -58.5,
    v: 192.5,
    shirt: '#ea580c',
    pants: '#1e293b',
    hat: '#facc15',
    skin: '#c68f68',
    lines: [
      '¡Buenas vecino! Ya estamos corriendo pruebas del tren elevado aquí sobre la Primero de Mayo.',
      'Con paciencia y buena energía: cuando inauguremos la Línea 1, Kennedy va a quedar conectado con todo Bogotá.',
      '¿Me hace un favor enorme? Necesito llevar unos planos urgentes al frente de obra de Estación Kennedy.',
    ],
    rainLine: 'Ni el aguacero bogotano frena la obra del Metro, vecino. ¡Use casco y maneje con calma por el carril exterior!',
    errand: {
      btnLabel: '📐 Llevar planos a Estación Kennedy (+$18.000)',
      title: 'Mandado · Obra Metro Línea 1',
      label: 'Campamento Estación Kennedy (Av. 1.º de Mayo)',
      u: 88.0,
      v: 192.5,
      rewardCOP: 18000,
      seconds: 95,
    },
  },
  {
    id: 'dona-rosa',
    name: 'Doña Rosa',
    role: 'Tinto y Arepas · Glorieta Banderas',
    emoji: '🫓',
    u: -85.0,
    v: -169.0,
    shirt: '#0f766e',
    pants: '#292524',
    hat: '#f59e0b',
    skin: '#d4a381',
    lines: [
      '¡A la orden, mi vida! Arepa de chócolo con queso, empanada recién frita y aromática bien caliente.',
      'Aquí al lado del Monumento a las Banderas siempre pasa todo Kennedy rumbo al TransMilenio.',
      'Veci, si va para los lados de Mandalay, tengo un pedido de empanadas pa los muchachos de la estación.',
    ],
    rainLine: 'Con este frío de Banderas una aromática con arepa revive a cualquiera, vecino.',
    snack: {
      btnLabel: '🫓 Aromática + Arepa con queso (-$5.000 · +28%⚡)',
      cost: 5000,
      energy: 28,
      mood: 14,
      toast: '¡Qué delicia! Aromática y arepa con queso en Banderas (+28% energía)',
    },
    errand: {
      btnLabel: '🥟 Llevar empanadas a Estación Mandalay (+$16.000)',
      title: 'Domicilio · Doña Rosa Banderas',
      label: 'Salida Estación TransMilenio Mandalay',
      u: 112.0,
      v: -169.5,
      rewardCOP: 16000,
      seconds: 90,
    },
  },
];

function makeNamedNeighborMesh(n) {
  const g = new THREE.Group();
  const shirtMat = new THREE.MeshStandardMaterial({ color: n.shirt, roughness: 0.72 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: n.pants, roughness: 0.85 });
  const skinMat = new THREE.MeshStandardMaterial({ color: n.skin, roughness: 0.7 });
  const hatMat = new THREE.MeshStandardMaterial({ color: n.hat, roughness: 0.5 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.58, 0.25), shirtMat);
  torso.position.y = 1.1;
  torso.castShadow = true;
  g.add(torso);

  const legs = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.74, 0.22), pantsMat);
  legs.position.y = 0.39;
  legs.castShadow = true;
  g.add(legs);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), skinMat);
  head.position.y = 1.58;
  head.castShadow = true;
  g.add(head);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.185, 0.11, 12), hatMat);
  cap.position.y = 1.69;
  g.add(cap);

  // Subtle glowing interactive ground ring so players spot talkable neighbors
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.85, 1.08, 24),
    new THREE.MeshBasicMaterial({
      color: '#ffd447',
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.14;
  g.add(ring);

  // Floating subtle golden beacon dot above head
  const dot = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.18, 0),
    new THREE.MeshStandardMaterial({
      color: '#ffd447',
      emissive: new THREE.Color('#ffaa00'),
      emissiveIntensity: 0.9,
      roughness: 0.3,
    })
  );
  dot.position.y = 2.28;
  g.add(dot);

  g.position.set(n.u, 0, n.v);
  g.userData = { dot, ring };
  return g;
}

export function createBogotaEventsAndNeighbors({
  siteGroup,
  weatherLife,
  sound,
  life,
  miniGame,
  controller,
  onToast,
  onEventChange,
  onTalk,
}) {
  // Spawn named 3D neighbors in Barrio Techo
  const neighborMeshes = NEIGHBORS.map((n) => {
    const mesh = makeNamedNeighborMesh(n);
    siteGroup.add(mesh);
    return { data: n, mesh };
  });

  // Proximity floating Talk button (mobile thumb-friendly)
  const talkBtn = document.createElement('button');
  talkBtn.type = 'button';
  talkBtn.className = 'm-talk-pill hidden';
  document.getElementById('hud-overlay')?.appendChild(talkBtn);

  // Neighbor Dialogue Bottom-Sheet
  const dialogBackdrop = document.createElement('div');
  dialogBackdrop.className = 'mobile-sheet-backdrop hidden';
  dialogBackdrop.setAttribute('role', 'dialog');
  dialogBackdrop.setAttribute('aria-modal', 'true');
  const dialogCard = document.createElement('div');
  dialogCard.className = 'mobile-sheet-card';
  dialogBackdrop.appendChild(dialogCard);
  document.getElementById('hud-overlay')?.appendChild(dialogBackdrop);

  let nearbyNeighbor = null;
  let activeEventIdx = 0;
  let eventTimer = 65;

  function getActiveEvent() {
    return BOGOTA_EVENTS[activeEventIdx];
  }

  function applyEvent(idx, notify = true) {
    activeEventIdx = ((idx % BOGOTA_EVENTS.length) + BOGOTA_EVENTS.length) % BOGOTA_EVENTS.length;
    const ev = BOGOTA_EVENTS[activeEventIdx];
    weatherLife.setWeather(ev.rain ? 'rain' : 'clear');
    sound.setRain(ev.rain);
    onEventChange?.(ev);
    if (notify) {
      sound.playClick(ev.rain ? 520 : 680);
      onToast?.(`${ev.icon} ${ev.title}`);
    }
    return ev;
  }

  function triggerRandomEvent() {
    let next = Math.floor(Math.random() * BOGOTA_EVENTS.length);
    if (next === activeEventIdx) next = (next + 1) % BOGOTA_EVENTS.length;
    eventTimer = 75;
    return applyEvent(next, true);
  }

  function closeDialog() {
    dialogBackdrop.classList.add('hidden');
  }

  function openNeighborDialog(n) {
    const ev = getActiveEvent();
    const quote =
      ev.rain && Math.random() < 0.65
        ? n.rainLine
        : n.lines[Math.floor(Math.random() * n.lines.length)];

    const bonusHint =
      ev.payMult > 1
        ? ' · 🌧 +30% bono aguacero'
        : ev.extraBonusCOP > 0
          ? ' · 🚦 +$4.000 bono'
          : '';

    dialogCard.innerHTML = `
      <div class="sheet-handle"></div>
      <div class="sheet-header">
        <div style="display:flex;align-items:center;gap:10px;">
          <span style="width:44px;height:44px;border-radius:14px;background:#242c3a;display:flex;align-items:center;justify-content:center;font-size:24px;">${n.emoji}</span>
          <div>
            <div class="sheet-title">${n.name}</div>
            <div class="sheet-sub">${n.role}</div>
          </div>
        </div>
        <button id="dlgCloseBtn" class="sheet-close" type="button" aria-label="Cerrar diálogo">✕</button>
      </div>
      <div style="background:#1e2532;border:1px solid rgba(255,212,71,0.22);border-radius:14px;padding:13px 14px;font-size:13.5px;line-height:1.5;color:#f2efe9;margin-bottom:14px;">
        “${quote}”
      </div>
      <div class="sheet-list">
        ${
          n.snack
            ? `<button id="dlgSnackBtn" type="button" class="mission-launch-card">
                <div><strong>${n.snack.btnLabel}</strong><span>Recarga energía y ánimo al instante</span></div>
                <span class="mission-go">›</span>
              </button>`
            : ''
        }
        ${
          n.errand
            ? `<button id="dlgErrandBtn" type="button" class="mission-launch-card primary">
                <div><strong>${n.errand.btnLabel}${bonusHint}</strong><span>${n.errand.label}</span></div>
                <span class="mission-go">Ir ›</span>
              </button>`
            : ''
        }
        <button id="dlgGreetBtn" type="button" class="sheet-tab" style="min-height:44px;">👋 Saludar y seguir (+4% ánimo)</button>
      </div>
    `;

    dialogCard.querySelector('#dlgCloseBtn').onclick = closeDialog;
    dialogCard.querySelector('#dlgGreetBtn').onclick = () => {
      life.addReward({ mood: 4, reason: `Saludaste a ${n.name} (+4% ánimo)` });
      closeDialog();
    };

    const snackBtn = dialogCard.querySelector('#dlgSnackBtn');
    if (snackBtn && n.snack) {
      snackBtn.onclick = () => {
        if (life.spendMoney(n.snack.cost)) {
          life.addReward({ energy: n.snack.energy, mood: n.snack.mood, reason: n.snack.toast });
          closeDialog();
        }
      };
    }

    const errandBtn = dialogCard.querySelector('#dlgErrandBtn');
    if (errandBtn && n.errand) {
      errandBtn.onclick = () => {
        closeDialog();
        if (controller.getMode() === 'drone') controller.setMode('moto');
        miniGame.startWaypointMission({
          title: n.errand.title,
          label: n.errand.label,
          u: n.errand.u,
          v: n.errand.v,
          seconds: n.errand.seconds,
          rewardCOP: n.errand.rewardCOP,
        });
      };
    }

    dialogBackdrop.classList.remove('hidden');
    sound.playClick(640);
    onTalk?.(n);
  }

  talkBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (nearbyNeighbor) openNeighborDialog(nearbyNeighbor);
  });

  dialogBackdrop.addEventListener('click', (e) => {
    if (e.target === dialogBackdrop) closeDialog();
  });

  function update(dt, elapsed, playerLocalPos, mode) {
    // Rotate Bogotá everyday events naturally
    eventTimer -= dt;
    if (eventTimer <= 0) {
      triggerRandomEvent();
    }

    // Animate neighbor beacons & check proximity
    let closest = null;
    let bestDist = 14.5;
    for (const item of neighborMeshes) {
      const { dot, ring } = item.mesh.userData;
      dot.position.y = 2.28 + Math.sin(elapsed * 3.4 + item.data.u) * 0.12;
      dot.rotation.y = elapsed * 2.0;
      const s = 1 + Math.sin(elapsed * 3.0) * 0.06;
      ring.scale.set(s, s, 1);

      if (mode !== 'drone' && playerLocalPos) {
        const d = Math.hypot(item.data.u - playerLocalPos.u, item.data.v - playerLocalPos.v);
        if (d < bestDist) {
          bestDist = d;
          closest = item.data;
        }
      }
    }

    if (closest !== nearbyNeighbor) {
      nearbyNeighbor = closest;
      if (nearbyNeighbor) {
        talkBtn.innerHTML = `<span>${nearbyNeighbor.emoji}</span> <strong>Hablar · ${nearbyNeighbor.name}</strong>`;
        talkBtn.classList.remove('hidden');
      } else {
        talkBtn.classList.add('hidden');
      }
    }
  }

  // Initialize first event silently
  applyEvent(0, false);

  return {
    getActiveEvent,
    triggerRandomEvent,
    closeDialog,
    update,
  };
}
