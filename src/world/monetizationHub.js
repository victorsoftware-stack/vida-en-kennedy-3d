const CLUB_KEY = 'techo_club_kennedy_v1';

const EXCLUSIVE_SKINS = [
  { id: 'skin-neon-jacket', name: 'Chaqueta Neón Bogotá', type: 'Chaqueta', price: 6900, hex: '#00d4ff', target: 'jacket' },
  { id: 'skin-gold-helmet', name: 'Casco Dorado Techo', type: 'Casco', price: 7900, hex: '#f5c542', target: 'helmet' },
  { id: 'skin-retro-box', name: 'Maleta Retro 80s', type: 'Maleta térmica', price: 5900, hex: '#ff4d8d', target: 'pack' },
  { id: 'skin-emerald-moto', name: 'Moto Esmeralda Edition', type: 'Moto', price: 9900, hex: '#10b981', target: 'moto' },
];

function fmtCOP(n) {
  return '$' + Math.round(n).toLocaleString('es-CO');
}

function loadClubState() {
  try {
    const raw = localStorage.getItem(CLUB_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return { clubActive: false, ownedSkins: [], adsWatched: 0 };
}

function saveClubState(s) {
  try {
    localStorage.setItem(CLUB_KEY, JSON.stringify(s));
  } catch {
    // ignore
  }
}

export function initMonetizationHub(controller, life, onToast) {
  const state = loadClubState();
  let activeTab = 'club';
  let adTimer = null;

  const modal = document.createElement('div');
  modal.className = 'mobile-sheet-backdrop';
  modal.style.display = 'none';

  const panel = document.createElement('div');
  panel.className = 'mobile-sheet-card';
  modal.appendChild(panel);
  document.body.appendChild(modal);

  function startOptionalAd(rewardType) {
    if (adTimer) return;
    let left = 5;
    const label =
      rewardType === 'energy'
        ? '+35 de energía'
        : rewardType === 'tip'
          ? '+$15.000 COP de propina'
          : 'Servicio acelerado';
    const overlay = document.createElement('div');
    overlay.style.cssText =
      'position:fixed;inset:0;z-index:130;background:rgba(0,0,0,0.88);display:flex;align-items:center;justify-content:center;color:#fff;font-family:inherit;padding:20px;';
    overlay.innerHTML = `
      <div style="background:#1e2430;padding:24px;border-radius:18px;border:1px solid rgba(255,255,255,0.16);text-align:center;width:min(340px,92vw);">
        <div style="font-size:11px;color:#ffd447;letter-spacing:0.08em;margin-bottom:6px;">ANUNCIO OPCIONAL (DEMO)</div>
        <div style="font-size:18px;font-weight:700;margin-bottom:10px;">Patrocinio Local · Kennedy</div>
        <div id="adCountdown" style="font-size:14px;color:#c9d1d9;margin-bottom:16px;">Recompensa (${label}) en ${left}s…</div>
        <button id="adCancelBtn" type="button" style="padding:10px 18px;border-radius:10px;border:1px solid rgba(255,255,255,0.22);background:transparent;color:#d0d7de;cursor:pointer;font-size:13px;">Cancelar</button>
      </div>
    `;
    document.body.appendChild(overlay);
    overlay.querySelector('#adCancelBtn').onclick = () => {
      clearInterval(adTimer);
      adTimer = null;
      overlay.remove();
    };
    adTimer = setInterval(() => {
      left -= 1;
      const cd = overlay.querySelector('#adCountdown');
      if (cd) cd.textContent = `Recompensa (${label}) en ${left}s…`;
      if (left <= 0) {
        clearInterval(adTimer);
        adTimer = null;
        overlay.remove();
        state.adsWatched += 1;
        saveClubState(state);
        if (rewardType === 'energy') {
          life?.addReward({ energy: 35, reason: '¡Bono recibido! +35% energía.' });
        } else if (rewardType === 'tip') {
          life?.addReward({ money: 15000, reason: '¡Propinón recibido! +$15.000 COP.' });
        } else {
          onToast?.('¡Servicio acelerado!');
        }
        render();
      }
    }, 1000);
  }

  function render() {
    const tabs = [
      { id: 'club', label: '⭐ Club' },
      { id: 'skins', label: '✨ Skins' },
      { id: 'ads', label: '🎁 Opcional' },
    ];

    let bodyHtml = '';
    if (activeTab === 'club') {
      bodyHtml = `
        <div style="background:linear-gradient(135deg,#2c2411,#1b202b);border:1px solid rgba(255,212,71,0.35);border-radius:14px;padding:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;">
            <div style="font-size:15px;font-weight:700;color:#ffd447;">Pase · Club Kennedy</div>
            <div style="font-size:13px;font-weight:700;">$9.900<span style="font-size:11px;color:#9eb3c7;">/mes</span></div>
          </div>
          <ul style="margin:0 0 14px 18px;padding:0;font-size:13px;color:#d8e0e8;line-height:1.55;">
            <li>Misiones especiales semanales en las 12 UPZ</li>
            <li>Eventos de lluvia bogotana y festivos</li>
            <li>Acceso anticipado a nuevos barrios</li>
            <li>Insignia dorada (cero pay-to-win)</li>
          </ul>
          <button id="toggleClubBtn" type="button" style="width:100%;min-height:44px;border-radius:10px;border:none;background:${state.clubActive ? '#2b593f' : '#e0a020'};color:${state.clubActive ? '#fff' : '#111'};font-weight:700;cursor:pointer;font-size:14px;">
            ${state.clubActive ? '✓ Club Kennedy Activo (demo)' : 'Activar Club Kennedy · $9.900/mes'}
          </button>
          <div style="font-size:11px;color:#8fa3b5;margin-top:8px;text-align:center;">Modo demostración local — sin cobro real.</div>
        </div>
      `;
    } else if (activeTab === 'skins') {
      bodyHtml = `
        <div class="sheet-note">Free-to-Play ético: solo personalización visual, sin pay-to-win.</div>
        <div class="sheet-list">
          ${EXCLUSIVE_SKINS.map((s) => {
            const owned = state.ownedSkins.includes(s.id);
            return `
              <div class="sheet-row">
                <div class="sheet-row-info">
                  <span class="shop-swatch" style="background:${s.hex};"></span>
                  <div>
                    <div class="sheet-row-title">${s.name}</div>
                    <div class="sheet-row-sub">${s.type} · ${owned ? 'Desbloqueado' : fmtCOP(s.price) + ' COP'}</div>
                  </div>
                </div>
                <button data-skin="${s.id}" type="button" class="${owned ? 'sheet-btn equip' : 'sheet-btn buy'}">
                  ${owned ? 'Equipar' : 'Probar'}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="sheet-note">100% opcional: nunca es obligatorio ver anuncios para jugar.</div>
        <div class="sheet-list">
          <button data-ad="energy" type="button" class="ad-card green">
            <strong>⚡ Bono de Energía (+35%)</strong>
            <span>Ver anuncio corto opcional (5s demo)</span>
          </button>
          <button data-ad="tip" type="button" class="ad-card gold">
            <strong>💵 Propinón Extra (+$15.000 COP)</strong>
            <span>Ver anuncio corto opcional (5s demo)</span>
          </button>
          <button data-ad="speed" type="button" class="ad-card blue">
            <strong>⏱ Acelerar un servicio</strong>
            <span>Ver anuncio corto opcional (5s demo)</span>
          </button>
          <div style="font-size:11px;color:#8fa3b5;text-align:right;margin-top:4px;">Anuncios opcionales vistos: ${state.adsWatched}</div>
        </div>
      `;
    }

    panel.innerHTML = `
      <div class="sheet-handle"></div>
      <div class="sheet-header">
        <div>
          <div class="sheet-title">⭐ Club Kennedy</div>
          <div class="sheet-sub">${state.clubActive ? 'Membresía activa (demo)' : 'Free-to-Play ético'}</div>
        </div>
        <button id="clubCloseBtn" class="sheet-close" type="button" aria-label="Cerrar Club">✕</button>
      </div>
      <div class="sheet-tabs">
        ${tabs
          .map(
            (t) => `
          <button data-tab="${t.id}" type="button" class="sheet-tab${t.id === activeTab ? ' active' : ''}">${t.label}</button>
        `
          )
          .join('')}
      </div>
      ${bodyHtml}
    `;

    panel.querySelector('#clubCloseBtn').onclick = close;
    panel.querySelectorAll('[data-tab]').forEach((b) => {
      b.onclick = () => {
        activeTab = b.dataset.tab;
        render();
      };
    });
    const toggleBtn = panel.querySelector('#toggleClubBtn');
    if (toggleBtn) {
      toggleBtn.onclick = () => {
        state.clubActive = !state.clubActive;
        saveClubState(state);
        onToast?.(state.clubActive ? '¡Bienvenido al Club Kennedy!' : 'Club Kennedy pausado.');
        render();
      };
    }
    panel.querySelectorAll('[data-skin]').forEach((b) => {
      b.onclick = () => {
        const s = EXCLUSIVE_SKINS.find((x) => x.id === b.dataset.skin);
        if (!s) return;
        if (!state.ownedSkins.includes(s.id)) {
          state.ownedSkins.push(s.id);
          saveClubState(state);
        }
        if (s.target === 'jacket') controller.setAvatarStyle({ jacketHex: s.hex });
        if (s.target === 'helmet') controller.setAvatarStyle({ helmetOn: true, helmetHex: s.hex });
        if (s.target === 'pack') controller.setAvatarStyle({ packOn: true, packHex: s.hex });
        if (s.target === 'moto') controller.setMotoColor(s.hex);
        onToast?.(`Skin equipado: ${s.name}`);
        render();
      };
    });
    panel.querySelectorAll('[data-ad]').forEach((b) => {
      b.onclick = () => startOptionalAd(b.dataset.ad);
    });
  }

  function open() {
    render();
    modal.style.display = 'flex';
  }

  function close() {
    modal.style.display = 'none';
  }

  modal.onclick = (e) => {
    if (e.target === modal) close();
  };

  return { open, close, isClubActive: () => state.clubActive };
}
