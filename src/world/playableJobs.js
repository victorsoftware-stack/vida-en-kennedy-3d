import { formatCOP } from './lifeSystem.js';

const PICAP_PICKUPS = [
  { label: 'Parque de Techo · Cra. 78B', u: -48.5, v: 30.0 },
  { label: 'Portería Unidad 6', u: -35.0, v: 26.0 },
  { label: 'CAI de Techo', u: -48.5, v: 67.5 },
  { label: 'Paradero SITP Unidad 7', u: 39.5, v: 92.0 },
  { label: 'Panadería La Espiguita', u: -136.5, v: 40.0 },
];

const PICAP_DROPOFFS = [
  { label: 'Banderas · Sector Centro', u: -125.0, v: -225.0 },
  { label: 'Castilla · Parque', u: -225.0, v: -280.0 },
  { label: 'Corabastos · Puerta 1', u: -355.0, v: 20.0 },
  { label: 'Timiza · Parque', u: 115.0, v: 255.0 },
  { label: 'Coratiendas · Mandalay', u: 82.0, v: -68.0 },
  { label: 'Gimnasio Militar FAC', u: -264.0, v: 18.0 },
];

const UBER_PICKUPS = [
  { label: 'Av. Calle 3 · Coratiendas', u: 82.0, v: -62.0 },
  { label: 'FX Gym Mandalay', u: 54.0, v: -68.0 },
  { label: 'Techo Unidad 4', u: -48.5, v: -12.0 },
  { label: 'Techo Unidad 1 y 2', u: -136.5, v: 21.0 },
];

const UBER_DROPOFFS = [
  { label: 'Tintal Norte · Sector A', u: -355.0, v: -280.0 },
  { label: 'Marsella · Sector Central', u: 245.0, v: -295.0 },
  { label: 'Patio Bonito · Sector 1', u: -355.0, v: 165.0 },
  { label: 'Castilla · La Nueva', u: -175.0, v: -280.0 },
];

const BAR_ORDERS = [
  { id: 'tinto', icon: '☕', name: 'Tinto' },
  { id: 'limonada', icon: '🍋', name: 'Limonada' },
  { id: 'michelada', icon: '🍺', name: 'Michelada' },
  { id: 'tacos', icon: '🌮', name: 'Tacos' },
];

export function createPlayableJobs({ life, miniGame, controller, onToast, onSound, onJobDone }) {
  const backdrop = document.createElement('div');
  backdrop.className = 'mobile-sheet-backdrop hidden';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  const card = document.createElement('div');
  card.className = 'mobile-sheet-card';
  backdrop.appendChild(card);
  document.getElementById('hud-overlay')?.appendChild(backdrop);

  let activeInterval = null;
  function stopMiniGame() {
    if (activeInterval) {
      clearInterval(activeInterval);
      activeInterval = null;
    }
    backdrop.classList.add('hidden');
  }

  function startPicapRoute() {
    if (life.getState().energy < 12) {
      onToast?.('Estás sin energía para hacer Picap. Come o duerme primero.');
      return false;
    }
    const p = PICAP_PICKUPS[Math.floor(Math.random() * PICAP_PICKUPS.length)];
    const d = PICAP_DROPOFFS[Math.floor(Math.random() * PICAP_DROPOFFS.length)];
    if (controller.getMode() !== 'moto') controller.setMode('moto');
    life.addReward({ energy: -12 });
    miniGame.startCustomRoute({
      type: 'picap',
      title: 'Picap en Moto',
      rewardCOP: 38000,
      seconds: 95,
      steps: [
        { label: `Recoge pasajero en ${p.label}`, u: p.u, v: p.v, kind: 'pickup' },
        { label: `Lleva pasajero a ${d.label}`, u: d.u, v: d.v, kind: 'dropoff' },
      ],
    });
    return true;
  }

  function startUberRoute() {
    if (life.getState().energy < 15) {
      onToast?.('Estás sin energía para hacer Uber. Come o duerme primero.');
      return false;
    }
    const p = UBER_PICKUPS[Math.floor(Math.random() * UBER_PICKUPS.length)];
    const d = UBER_DROPOFFS[Math.floor(Math.random() * UBER_DROPOFFS.length)];
    if (controller.getMode() !== 'moto') controller.setMode('moto');
    life.addReward({ energy: -15 });
    miniGame.startCustomRoute({
      type: 'uber',
      title: 'Viaje Uber · Kennedy',
      rewardCOP: 68000,
      seconds: 110,
      steps: [
        { label: `Recoge usuario en ${p.label}`, u: p.u, v: p.v, kind: 'pickup' },
        { label: `Deja usuario en ${d.label}`, u: d.u, v: d.v, kind: 'dropoff' },
      ],
    });
    return true;
  }

  // 10-second mobile tap mini-game for Colegio Mandalay PE class
  function startColegioMiniGame() {
    if (life.getState().energy < 22) {
      onToast?.('Necesitas al menos 22% de energía para dar clase en el colegio.');
      return false;
    }
    stopMiniGame();
    let timeLeft = 10;
    let hits = 0;
    let activeCell = Math.floor(Math.random() * 6);

    const renderBoard = () => {
      card.innerHTML = `
        <div class="sheet-handle"></div>
        <div class="sheet-header">
          <div>
            <div class="sheet-title">⚽ Clase · Colegio Mandalay</div>
            <div class="sheet-sub">Toca el balón rápido · Tiempo: <strong id="mgTimer">${timeLeft}s</strong> · Aciertos: <strong id="mgHits">${hits}</strong></div>
          </div>
          <button id="mgCloseBtn" class="sheet-close" type="button">✕</button>
        </div>
        <div class="minigame-grid-6">
          ${Array.from({ length: 6 })
            .map(
              (_, i) => `
            <button type="button" data-cell="${i}" class="minigame-cell${i === activeCell ? ' is-target' : ''}">
              ${i === activeCell ? '⚽' : '·'}
            </button>
          `
            )
            .join('')}
        </div>
        <div class="sheet-note" style="text-align:center;margin-top:10px;">Entre más aciertos logres en 10s, mayor tu pago del turno.</div>
      `;
      card.querySelector('#mgCloseBtn').onclick = stopMiniGame;
      card.querySelectorAll('[data-cell]').forEach((b) => {
        b.onclick = () => {
          if (Number(b.dataset.cell) === activeCell) {
            hits += 1;
            onSound?.(760);
            let next = Math.floor(Math.random() * 6);
            if (next === activeCell) next = (next + 1) % 6;
            activeCell = next;
            renderBoard();
          } else {
            onSound?.(260);
          }
        };
      });
    };

    renderBoard();
    backdrop.classList.remove('hidden');

    activeInterval = setInterval(() => {
      timeLeft -= 1;
      const tEl = card.querySelector('#mgTimer');
      if (tEl) tEl.textContent = `${timeLeft}s`;
      if (timeLeft <= 0) {
        stopMiniGame();
        const pay = 90000 + Math.min(45000, hits * 4500);
        life.addReward({
          money: pay,
          energy: -22,
          mood: 8,
          reason: `⚽ ¡Clase terminada (${hits} aciertos)! +${formatCOP(pay)}`,
        });
        onJobDone?.('colegio');
      }
    }, 1000);
    return true;
  }

  // 10-second mobile tap mini-game for Bar / Taquería Juárez
  function startBarMiniGame() {
    if (life.getState().energy < 18) {
      onToast?.('Necesitas al menos 18% de energía para el turno en el bar.');
      return false;
    }
    stopMiniGame();
    let timeLeft = 10;
    let served = 0;
    let wanted = BAR_ORDERS[Math.floor(Math.random() * BAR_ORDERS.length)];

    const renderBar = () => {
      card.innerHTML = `
        <div class="sheet-handle"></div>
        <div class="sheet-header">
          <div>
            <div class="sheet-title">🍹 Turno Bar · Taquería Juárez</div>
            <div class="sheet-sub">Tiempo: <strong id="mgTimer">${timeLeft}s</strong> · Servidos: <strong>${served}</strong></div>
          </div>
          <button id="mgCloseBtn" class="sheet-close" type="button">✕</button>
        </div>
        <div class="bar-order-banner">
          <span>Pedido del cliente:</span>
          <strong>${wanted.icon} ${wanted.name}</strong>
        </div>
        <div class="minigame-grid-4">
          ${BAR_ORDERS.map(
            (o) => `
            <button type="button" data-ord="${o.id}" class="minigame-cell bar-btn">
              <span>${o.icon}</span>
              <small>${o.name}</small>
            </button>
          `
          ).join('')}
        </div>
      `;
      card.querySelector('#mgCloseBtn').onclick = stopMiniGame;
      card.querySelectorAll('[data-ord]').forEach((b) => {
        b.onclick = () => {
          if (b.dataset.ord === wanted.id) {
            served += 1;
            onSound?.(820);
            wanted = BAR_ORDERS[Math.floor(Math.random() * BAR_ORDERS.length)];
            renderBar();
          } else {
            onSound?.(240);
          }
        };
      });
    };

    renderBar();
    backdrop.classList.remove('hidden');

    activeInterval = setInterval(() => {
      timeLeft -= 1;
      const tEl = card.querySelector('#mgTimer');
      if (tEl) tEl.textContent = `${timeLeft}s`;
      if (timeLeft <= 0) {
        stopMiniGame();
        const pay = 75000 + Math.min(40000, served * 5000);
        life.addReward({
          money: pay,
          energy: -18,
          mood: 6,
          reason: `🍹 ¡Turno completo (${served} pedidos)! +${formatCOP(pay)}`,
        });
        onJobDone?.('bar');
      }
    }, 1000);
    return true;
  }

  function launchJob(jobId) {
    if (jobId === 'picap') return startPicapRoute();
    if (jobId === 'uber') return startUberRoute();
    if (jobId === 'colegio') return startColegioMiniGame();
    if (jobId === 'bar') return startBarMiniGame();
    return false;
  }

  return { launchJob, stopMiniGame };
}
