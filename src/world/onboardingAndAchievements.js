const ONBOARD_KEY = 'techo_onboarding_seen_v1';
const ACH_KEY = 'techo_achievements_v1';

export const ACHIEVEMENTS = [
  { id: 'neighbor', icon: '👋', title: 'Vecino de Techo', desc: 'Habla o saluda a un vecino del barrio', bonus: 5000 },
  { id: 'delivery', icon: '🛵', title: 'Primer Domicilio', desc: 'Completa un domicilio o mandado', bonus: 10000 },
  { id: 'job', icon: '💼', title: 'Primer Camello', desc: 'Completa un turno de trabajo (Colegio, Bar, Picap o Uber)', bonus: 15000 },
  { id: 'bills3', icon: '🧾', title: 'Al Día con Servicios', desc: 'Paga al menos 3 recibos del mes', bonus: 25000 },
  { id: 'home', icon: '🏠', title: 'Hogar Dulce Hogar', desc: 'Usa tu apartamento en Unidad 6 (come, limpia o duerme)', bonus: 10000 },
  { id: 'shop', icon: '🛍', title: 'Estrenando Pinta', desc: 'Compra ropa, casco o mochila en la Tienda', bonus: 12000 },
  { id: 'fuel', icon: '⛽', title: 'Tanque Lleno', desc: 'Tanquea tu moto en la Estación Av. Calle 3', bonus: 8000 },
  { id: 'explorer', icon: '🗺', title: 'Explorador de Kennedy', desc: 'Abre el Mapa Completo de Kennedy', bonus: 8000 },
];

function loadUnlocked() {
  try {
    const raw = localStorage.getItem(ACH_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return {};
}

function saveUnlocked(obj) {
  try {
    localStorage.setItem(ACH_KEY, JSON.stringify(obj));
  } catch {
    // ignore
  }
}

export function createOnboardingAndAchievements({ life, onToast, onSound, onChatAlert, onBadgeUpdate }) {
  const unlocked = loadUnlocked();

  // =========================================================================
  // 1. ACHIEVEMENTS SHEET
  // =========================================================================
  const achBackdrop = document.createElement('div');
  achBackdrop.className = 'mobile-sheet-backdrop hidden';
  achBackdrop.setAttribute('role', 'dialog');
  achBackdrop.setAttribute('aria-modal', 'true');
  const achCard = document.createElement('div');
  achCard.className = 'mobile-sheet-card';
  achBackdrop.appendChild(achCard);
  document.getElementById('hud-overlay')?.appendChild(achBackdrop);

  function countUnlocked() {
    return ACHIEVEMENTS.filter((a) => unlocked[a.id]).length;
  }

  function syncBadge() {
    onBadgeUpdate?.(countUnlocked(), ACHIEVEMENTS.length);
  }

  function unlock(id) {
    const ach = ACHIEVEMENTS.find((a) => a.id === id);
    if (!ach || unlocked[id]) return false;
    unlocked[id] = true;
    saveUnlocked(unlocked);
    syncBadge();
    life?.addReward({ money: ach.bonus, mood: 6 });
    onSound?.(920);
    if (onChatAlert) {
      onChatAlert({
        sender: `🏆 ¡Logro: ${ach.title}!`,
        icon: ach.icon,
        text: `${ach.desc} · Bono +$${ach.bonus.toLocaleString('es-CO')} COP`,
        onClick: openAchievements,
      });
    } else {
      onToast?.(`🏆 Logro desbloqueado: ${ach.title} (+$${ach.bonus.toLocaleString('es-CO')})`);
    }
    return true;
  }

  function renderAchievements() {
    const done = countUnlocked();
    achCard.innerHTML = `
      <div class="sheet-handle"></div>
      <div class="sheet-header">
        <div>
          <div class="sheet-title">🏆 Logros de Kennedy</div>
          <div class="sheet-sub">${done} de ${ACHIEVEMENTS.length} completados · Cada logro paga bono en COP</div>
        </div>
        <button id="achCloseBtn" class="sheet-close" type="button" aria-label="Cerrar logros">✕</button>
      </div>
      <div class="sheet-list">
        ${ACHIEVEMENTS.map((a) => {
          const isDone = Boolean(unlocked[a.id]);
          return `
            <div class="sheet-row${isDone ? ' ach-done' : ''}">
              <div class="sheet-row-info">
                <span class="ach-medal">${isDone ? a.icon : '🔒'}</span>
                <div>
                  <div class="sheet-row-title">${a.title}</div>
                  <div class="sheet-row-sub">${a.desc}</div>
                </div>
              </div>
              <span class="ach-pill${isDone ? ' done' : ''}">${isDone ? '✓ Listo' : `+$${(a.bonus / 1000).toFixed(0)}k`}</span>
            </div>
          `;
        }).join('')}
      </div>
    `;
    achCard.querySelector('#achCloseBtn').onclick = closeAchievements;
  }

  function openAchievements() {
    renderAchievements();
    achBackdrop.classList.remove('hidden');
    onSound?.(640);
  }

  function closeAchievements() {
    achBackdrop.classList.add('hidden');
  }

  achBackdrop.addEventListener('click', (e) => {
    if (e.target === achBackdrop) closeAchievements();
  });

  // =========================================================================
  // 2. DON JAIRO 3-STEP MOBILE WELCOME ONBOARDING (15 SECONDS)
  // =========================================================================
  const obBackdrop = document.createElement('div');
  obBackdrop.className = 'mobile-sheet-backdrop hidden';
  obBackdrop.setAttribute('role', 'dialog');
  obBackdrop.setAttribute('aria-modal', 'true');
  const obCard = document.createElement('div');
  obCard.className = 'mobile-sheet-card ob-card';
  obBackdrop.appendChild(obCard);
  document.getElementById('hud-overlay')?.appendChild(obBackdrop);

  const STEPS = [
    {
      badge: 'Paso 1 de 3',
      title: '¡Bienvenido a Barrio Techo!',
      text: '“¡Quiubo vecino! Soy Don Jairo, el celador de Unidad 6. Usa el joystick izquierdo para caminar y arrastra la pantalla para mirar alrededor.”',
      tip: '🕹 Pulgar izquierdo: moverte · 👆 Arrastrar: girar cámara',
    },
    {
      badge: 'Paso 2 de 3',
      title: 'Tu Moto y las Calles de Kennedy',
      text: '“A la derecha te subes a tu moto, activas Turbo y tocas el Pito. Ojo con la gasolina: si baja, tanquea en la Estación de la Av. Calle 3.”',
      tip: '🏍 Moto · ⚡ Turbo · 📯 Pito · ⛽ Gasolina real',
    },
    {
      badge: 'Paso 3 de 3',
      title: 'Tu Celular y la Vida Real (COP)',
      text: '“Arriba tienes el Mapa de las 12 UPZ y Tu Celular: ahí trabajas en Colegio, Bar, Picap o Uber, pagas tus recibos, entras a tu apto y estrenas ropa.”',
      tip: '📱 Tu Celular · 🏠 Mi Apto U6 · 🏆 Logros con bonos',
    },
  ];

  let stepIdx = 0;

  function markOnboardingSeen() {
    try {
      localStorage.setItem(ONBOARD_KEY, '1');
    } catch {
      // ignore
    }
  }

  function closeOnboarding() {
    markOnboardingSeen();
    obBackdrop.classList.add('hidden');
  }

  function renderOnboarding() {
    const s = STEPS[stepIdx];
    const isLast = stepIdx === STEPS.length - 1;
    obCard.innerHTML = `
      <div class="sheet-handle"></div>
      <div class="sheet-header">
        <div style="display:flex;align-items:center;gap:10px;">
          <span class="ob-avatar">👮‍♂️</span>
          <div>
            <div class="sheet-title">${s.title}</div>
            <div class="sheet-sub">Don Jairo · ${s.badge}</div>
          </div>
        </div>
        <button id="obSkipBtn" class="sheet-close" type="button" aria-label="Saltar guía">✕</button>
      </div>
      <div class="ob-quote">${s.text}</div>
      <div class="ob-tip">${s.tip}</div>
      <div class="ob-dots">
        ${STEPS.map((_, i) => `<span class="ob-dot${i === stepIdx ? ' active' : ''}"></span>`).join('')}
      </div>
      <div class="block-info-actions">
        <button id="obLaterBtn" type="button" class="action-btn secondary">${stepIdx === 0 ? 'Saltar' : 'Atrás'}</button>
        <button id="obNextBtn" type="button" class="action-btn primary">${isLast ? '¡Empezar a jugar!' : 'Siguiente ›'}</button>
      </div>
    `;
    obCard.querySelector('#obSkipBtn').onclick = closeOnboarding;
    obCard.querySelector('#obLaterBtn').onclick = () => {
      if (stepIdx === 0) {
        closeOnboarding();
      } else {
        stepIdx -= 1;
        renderOnboarding();
      }
    };
    obCard.querySelector('#obNextBtn').onclick = () => {
      onSound?.(660);
      if (isLast) {
        closeOnboarding();
      } else {
        stepIdx += 1;
        renderOnboarding();
      }
    };
  }

  function openOnboarding(force = false) {
    if (!force) {
      try {
        if (localStorage.getItem(ONBOARD_KEY) === '1') return;
      } catch {
        // ignore
      }
    }
    stepIdx = 0;
    renderOnboarding();
    obBackdrop.classList.remove('hidden');
  }

  syncBadge();

  return {
    unlock,
    openAchievements,
    closeAchievements,
    openOnboarding,
    closeOnboarding,
    getCounts: () => ({ done: countUnlocked(), total: ACHIEVEMENTS.length }),
  };
}
