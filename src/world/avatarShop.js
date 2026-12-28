const SHOP_KEY = 'techo_avatar_shop_v1';

export const SHOP_ITEMS = [
  // Ropa (Chaquetas)
  { id: 'j-blue', cat: 'ropa', name: 'Chaqueta Azul (Inicial)', price: 0, hex: '#2b4764' },
  { id: 'j-red', cat: 'ropa', name: 'Chaqueta Roja Moto', price: 85000, hex: '#b83227' },
  { id: 'j-black', cat: 'ropa', name: 'Chaqueta Negra Urbana', price: 140000, hex: '#1e2126' },
  { id: 'j-green', cat: 'ropa', name: 'Chaqueta Verde Militar', price: 95000, hex: '#345e3b' },
  { id: 'j-yellow', cat: 'ropa', name: 'Rompevientos Reflectivo', price: 110000, hex: '#e6b825' },
  // Cascos
  { id: 'h-none', cat: 'casco', name: 'Sin casco (Cabello)', price: 0, hex: null, on: false },
  { id: 'h-white', cat: 'casco', name: 'Casco Blanco Clásico', price: 120000, hex: '#f2ece1', on: true },
  { id: 'h-black', cat: 'casco', name: 'Casco Negro Mate', price: 165000, hex: '#1b1d20', on: true },
  { id: 'h-red', cat: 'casco', name: 'Casco Rojo Deportivo', price: 180000, hex: '#cc2c24', on: true },
  { id: 'h-yellow', cat: 'casco', name: 'Casco Amarillo Pro', price: 150000, hex: '#f2b705', on: true },
  // Mochilas
  { id: 'p-olive', cat: 'mochila', name: 'Mochila Oliva (Inicial)', price: 0, hex: '#3b4f3d', on: true },
  { id: 'p-none', cat: 'mochila', name: 'Sin mochila', price: 0, hex: null, on: false },
  { id: 'p-urban', cat: 'mochila', name: 'Morral Urbano Negro', price: 75000, hex: '#23262b', on: true },
  { id: 'p-orange', cat: 'mochila', name: 'Maleta Domicilios Naranja', price: 110000, hex: '#ff6b35', on: true },
  { id: 'p-yellow', cat: 'mochila', name: 'Maleta Térmica Amarilla', price: 135000, hex: '#f2b705', on: true },
];

function fmtCOP(n) {
  return '$' + Math.round(n).toLocaleString('es-CO');
}

function loadShopState() {
  try {
    const raw = localStorage.getItem(SHOP_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return {
    owned: ['j-blue', 'h-none', 'p-olive', 'p-none'],
    equipped: { ropa: 'j-blue', casco: 'h-none', mochila: 'p-olive' },
  };
}

function saveShopState(state) {
  try {
    localStorage.setItem(SHOP_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function initAvatarShop(controller, life, onToast, onPurchase) {
  const state = loadShopState();
  let activeCat = 'ropa';

  const applyEquipped = () => {
    const j = SHOP_ITEMS.find((i) => i.id === state.equipped.ropa);
    const h = SHOP_ITEMS.find((i) => i.id === state.equipped.casco);
    const p = SHOP_ITEMS.find((i) => i.id === state.equipped.mochila);
    controller.setAvatarStyle({
      jacketHex: j?.hex || '#2b4764',
      helmetOn: Boolean(h?.on),
      helmetHex: h?.hex || '#f2ece1',
      packOn: Boolean(p?.on),
      packHex: p?.hex || '#3b4f3d',
    });
  };
  applyEquipped();

  // Mobile sheet modal backdrop
  const modal = document.createElement('div');
  modal.className = 'mobile-sheet-backdrop';
  modal.style.display = 'none';

  const panel = document.createElement('div');
  panel.className = 'mobile-sheet-card';
  modal.appendChild(panel);
  document.body.appendChild(modal);

  function render() {
    const balance = life ? life.getState().moneyCOP : 0;
    const cats = [
      { id: 'ropa', label: '👕 Ropa' },
      { id: 'casco', label: '⛑ Cascos' },
      { id: 'mochila', label: '🎒 Mochilas' },
    ];
    const items = SHOP_ITEMS.filter((i) => i.cat === activeCat);

    panel.innerHTML = `
      <div class="sheet-handle"></div>
      <div class="sheet-header">
        <div>
          <div class="sheet-title">🛍 Tienda de Avatar</div>
          <div class="sheet-sub">Saldo: <strong style="color:#5ce08d;">${fmtCOP(balance)} COP</strong></div>
        </div>
        <button id="shopCloseBtn" class="sheet-close" type="button" aria-label="Cerrar tienda">✕</button>
      </div>
      <div class="sheet-tabs">
        ${cats
          .map(
            (c) => `
          <button data-cat="${c.id}" type="button" class="sheet-tab${c.id === activeCat ? ' active' : ''}">${c.label}</button>
        `
          )
          .join('')}
      </div>
      <div class="sheet-list">
        ${items
          .map((it) => {
            const owned = state.owned.includes(it.id);
            const eq = state.equipped[it.cat] === it.id;
            const swatch = it.hex
              ? `<span class="shop-swatch" style="background:${it.hex};"></span>`
              : `<span class="shop-swatch empty"></span>`;
            const actionLabel = eq ? 'Equipado' : owned ? 'Equipar' : `Comprar ${fmtCOP(it.price)}`;
            const btnClass = eq ? 'sheet-btn equipped' : owned ? 'sheet-btn equip' : 'sheet-btn buy';
            return `
              <div class="sheet-row">
                <div class="sheet-row-info">
                  ${swatch}
                  <div>
                    <div class="sheet-row-title">${it.name}</div>
                    <div class="sheet-row-sub">${owned ? 'En tu inventario' : fmtCOP(it.price) + ' COP'}</div>
                  </div>
                </div>
                <button data-item="${it.id}" type="button" ${eq ? 'disabled' : ''} class="${btnClass}">${actionLabel}</button>
              </div>
            `;
          })
          .join('')}
      </div>
    `;

    panel.querySelector('#shopCloseBtn').onclick = close;
    panel.querySelectorAll('[data-cat]').forEach((b) => {
      b.onclick = () => {
        activeCat = b.dataset.cat;
        render();
      };
    });
    panel.querySelectorAll('[data-item]').forEach((b) => {
      b.onclick = () => {
        const it = SHOP_ITEMS.find((x) => x.id === b.dataset.item);
        if (!it) return;
        if (!state.owned.includes(it.id)) {
          const ok = life
            ? life.spendMoney(it.price, `Compraste ${it.name} por ${fmtCOP(it.price)}`)
            : false;
          if (!ok) return;
          state.owned.push(it.id);
          onPurchase?.(it);
        } else {
          onToast?.(`Equipado: ${it.name}`);
        }
        state.equipped[it.cat] = it.id;
        saveShopState(state);
        applyEquipped();
        render();
      };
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

  return { open, close };
}
