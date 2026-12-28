const LIFE_KEY = 'techo_life_state_v2_2026';

export const SMLMV_2026 = 1750905;
export const AUX_TRANSPORTE_2026 = 249095;
export const INGRESO_MINIMO_2026 = SMLMV_2026 + AUX_TRANSPORTE_2026; // $2.000.000 COP

const DAY_NAMES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export const LIFE_JOBS = [
  {
    id: 'colegio',
    title: 'Profesor de Educación Física',
    place: 'Colegio Mandalay',
    pay: 115000,
    energy: -25,
    mood: 5,
    rep: 8,
    u: 140,
    v: -32,
  },
  {
    id: 'picap',
    title: 'Picap en Moto (jornada)',
    place: 'Cra. 78B · Techo',
    pay: 35000,
    energy: -12,
    mood: -2,
    rep: 4,
    u: -38,
    v: 28,
  },
  {
    id: 'uber',
    title: 'Uber en Carro (jornada)',
    place: 'Av. Calle 3 · Coratiendas',
    pay: 65000,
    energy: -15,
    mood: 0,
    rep: 5,
    u: 82,
    v: -62,
  },
  {
    id: 'bar',
    title: 'Turno en el Bar + propinas',
    place: 'Taquería Juárez · U7',
    pay: 85000,
    energy: -20,
    mood: 4,
    rep: 3,
    u: -35.8,
    v: 81.5,
  },
];

export const LIFE_BILLS = [
  { id: 'luz', title: 'Servicio de Luz (Enel)', cost: 115000, due: 5 },
  { id: 'agua', title: 'Servicio de Agua (EAAB)', cost: 78000, due: 10 },
  { id: 'gas', title: 'Servicio de Gas (Vanti)', cost: 52000, due: 12 },
  { id: 'internet', title: 'Internet Hogar', cost: 85000, due: 15 },
  { id: 'telefonia', title: 'Plan Telefonía / Datos', cost: 42000, due: 18 },
  { id: 'parqueadero', title: 'Parqueadero Motos U6', cost: 75000, due: 20 },
  { id: 'arriendo', title: 'Arriendo Apartamento (Techo)', cost: 1150000, due: 30 },
];

export const LIFE_ACTIVITIES = [
  {
    id: 'comida',
    title: 'Llevar comida / corrientazo',
    place: 'Unidad 6 · Bloque 1',
    cost: 22000,
    energy: 25,
    mood: 10,
    rep: 2,
    u: -22,
    v: 22,
  },
  {
    id: 'mercado',
    title: 'Realizar mercado',
    place: 'Coratiendas · Mandalay',
    cost: 220000,
    energy: 35,
    mood: 15,
    rep: 5,
    u: 82,
    v: -68,
  },
  {
    id: 'limpiar',
    title: 'Limpiar la casa',
    place: 'Unidad 6 · Apartamento',
    cost: 0,
    energy: -15,
    mood: 18,
    rep: 10,
    u: -18.7,
    v: 16.5,
  },
  {
    id: 'ropa',
    title: 'Comprar ropa',
    place: 'Zona Comercial Mandalay',
    cost: 120000,
    energy: -5,
    mood: 30,
    rep: 4,
    u: 66,
    v: -68,
  },
  {
    id: 'iglesia',
    title: 'Ir a la iglesia / descansar',
    place: 'Parque de Techo',
    cost: 0,
    energy: 20,
    mood: 28,
    rep: 8,
    u: -86,
    v: 25,
  },
  {
    id: 'gym',
    title: 'Entrenar en FX Gym',
    place: 'FX Gym Mandalay',
    cost: 18000,
    energy: -15,
    mood: 25,
    rep: 6,
    u: 54,
    v: -68,
  },
];

export function formatCOP(n) {
  return '$' + Math.round(n).toLocaleString('es-CO');
}

function defaultState() {
  return {
    moneyCOP: 1000000, // 1 quincena (SMLMV 2026 + Auxilio de Transporte / 2)
    energy: 85,
    mood: 75,
    rep: 60,
    day: 1,
    paidBills: {},
    fuel: 100,
    groceriesLeft: 3,
    homeClean: true,
  };
}

export function createLifeSystem({ onUpdate, onToast, onSound }) {
  let state = defaultState();
  try {
    const raw = localStorage.getItem(LIFE_KEY);
    if (raw) state = { ...defaultState(), ...JSON.parse(raw) };
  } catch {
    state = defaultState();
  }

  const clamp = (v) => Math.max(0, Math.min(100, Math.round(v)));

  function save() {
    try {
      localStorage.setItem(LIFE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }

  function emit() {
    save();
    onUpdate?.({
      ...state,
      dayName: DAY_NAMES[(state.day - 1) % DAY_NAMES.length],
    });
  }

  function doJob(jobId) {
    const job = LIFE_JOBS.find((j) => j.id === jobId);
    if (!job) return null;
    if (state.energy < Math.abs(job.energy)) {
      onSound?.(240);
      onToast?.('Estás muy cansado. Come o duerme para recuperar energía.');
      return null;
    }
    state.moneyCOP += job.pay;
    state.energy = clamp(state.energy + job.energy);
    state.mood = clamp(state.mood + job.mood);
    state.rep = clamp(state.rep + job.rep);
    emit();
    onSound?.(760);
    onToast?.(`${job.title}: +${formatCOP(job.pay)}`);
    return job;
  }

  function payBill(billId) {
    const bill = LIFE_BILLS.find((b) => b.id === billId);
    if (!bill) return false;
    if (state.paidBills[billId]) {
      onToast?.(`${bill.title} ya está al día`);
      return false;
    }
    if (state.moneyCOP < bill.cost) {
      onSound?.(240);
      onToast?.(`No te alcanza para ${bill.title} (${formatCOP(bill.cost)})`);
      return false;
    }
    state.moneyCOP -= bill.cost;
    state.paidBills[billId] = true;
    state.rep = clamp(state.rep + 8);
    state.mood = clamp(state.mood + 6);
    emit();
    onSound?.(840);
    onToast?.(`${bill.title} pagado (-${formatCOP(bill.cost)})`);
    return true;
  }

  function doActivity(actId) {
    const act = LIFE_ACTIVITIES.find((a) => a.id === actId);
    if (!act) return null;
    if (act.cost > 0 && state.moneyCOP < act.cost) {
      onSound?.(240);
      onToast?.(`Necesitas ${formatCOP(act.cost)} para ${act.title.toLowerCase()}`);
      return null;
    }
    state.moneyCOP -= act.cost;
    state.energy = clamp(state.energy + act.energy);
    state.mood = clamp(state.mood + act.mood);
    state.rep = clamp(state.rep + act.rep);
    if (actId === 'mercado') state.groceriesLeft = Math.min(12, (state.groceriesLeft || 0) + 6);
    if (actId === 'limpiar') state.homeClean = true;
    emit();
    onSound?.(700);
    onToast?.(`${act.title} completado`);
    return act;
  }

  function eatFromFridge() {
    if ((state.groceriesLeft || 0) <= 0) {
      onSound?.(240);
      onToast?.('Nevera vacía. Haz mercado en Coratiendas (Mandalay).');
      return false;
    }
    state.groceriesLeft -= 1;
    state.energy = clamp(state.energy + 28);
    state.mood = clamp(state.mood + 10);
    emit();
    onSound?.(740);
    onToast?.(`Almorzaste en tu apto (+28%⚡ · quedan ${state.groceriesLeft} porciones)`);
    return true;
  }

  function cleanApartment() {
    if (state.homeClean) {
      onToast?.('Tu apartamento en Unidad 6 ya está limpiecito.');
      return false;
    }
    if (state.energy < 12) {
      onSound?.(240);
      onToast?.('Estás sin energía para hacer aseo. Come o duerme primero.');
      return false;
    }
    state.homeClean = true;
    state.energy = clamp(state.energy - 12);
    state.mood = clamp(state.mood + 20);
    state.rep = clamp(state.rep + 8);
    emit();
    onSound?.(780);
    onToast?.('¡Apartamento reluciente! +20% ánimo');
    return true;
  }

  let fuelFloat = typeof state.fuel === 'number' ? state.fuel : 100;
  function consumeFuel(amount) {
    if (amount <= 0 || fuelFloat <= 0) return fuelFloat;
    const prevInt = Math.round(fuelFloat);
    fuelFloat = Math.max(0, fuelFloat - amount);
    const nextInt = Math.round(fuelFloat);
    if (nextInt !== prevInt) {
      state.fuel = nextInt;
      emit();
    }
    return fuelFloat;
  }

  function refuelMoto(cost = 25000) {
    if (state.fuel >= 98) {
      onToast?.('El tanque de tu moto ya está lleno.');
      return false;
    }
    if (state.moneyCOP < cost) {
      onSound?.(240);
      onToast?.(`Necesitas ${formatCOP(cost)} para tanquear la moto.`);
      return false;
    }
    state.moneyCOP -= cost;
    fuelFloat = 100;
    state.fuel = 100;
    emit();
    onSound?.(820);
    onToast?.(`⛽ ¡Tanque lleno! (-${formatCOP(cost)})`);
    return true;
  }

  function getOverdueBills() {
    return LIFE_BILLS.filter((b) => state.day > b.due && !state.paidBills[b.id]);
  }

  function getUpcomingBills() {
    return LIFE_BILLS.filter((b) => !state.paidBills[b.id] && b.due >= state.day && b.due - state.day <= 1);
  }

  function hasServiceCut(billId) {
    const bill = LIFE_BILLS.find((b) => b.id === billId);
    if (!bill) return false;
    return state.day > bill.due && !state.paidBills[billId];
  }

  function sleepNextDay() {
    state.day = state.day >= 30 ? 1 : state.day + 1;
    if (state.day === 1) state.paidBills = {};
    if (state.day % 2 === 0) state.homeClean = false;
    state.energy = 100;
    state.mood = clamp(state.mood + (state.homeClean ? 10 : 4));
    emit();
    const overdue = getOverdueBills();
    if (overdue.length > 0) {
      onSound?.(320);
      onToast?.(`Día ${state.day} (${DAY_NAMES[(state.day - 1) % DAY_NAMES.length]}) · ¡Tienes ${overdue.length} recibo(s) vencido(s)!`);
    } else {
      onSound?.(600);
      onToast?.(`¡Nuevo día! Día ${state.day} (${DAY_NAMES[(state.day - 1) % DAY_NAMES.length]}) · Energía 100%`);
    }
  }

  function spendMoney(amount, reason) {
    const cost = Math.max(0, Math.round(Number(amount) || 0));
    if (state.moneyCOP < cost) {
      onSound?.(240);
      onToast?.(`Saldo insuficiente. Necesitas ${formatCOP(cost)} COP.`);
      return false;
    }
    state.moneyCOP -= cost;
    emit();
    if (reason) {
      onSound?.(820);
      onToast?.(reason);
    }
    return true;
  }

  function addReward({ money = 0, energy = 0, mood = 0, reason = '' } = {}) {
    if (money) state.moneyCOP += Math.round(money);
    if (energy) state.energy = clamp(state.energy + energy);
    if (mood) state.mood = clamp(state.mood + mood);
    emit();
    if (reason) {
      onSound?.(780);
      onToast?.(reason);
    }
  }

  function getDailyGoal() {
    const overdue = getOverdueBills();
    if (overdue.length > 0) {
      return {
        urgent: true,
        text: `¡Recibo vencido! Paga ${overdue[0].title} (${formatCOP(overdue[0].cost)})`,
        action: 'bills',
      };
    }
    if (state.fuel <= 18) {
      return {
        urgent: true,
        text: '⛽ Gasolina en reserva · Tanquea en Av. Calle 3',
        action: 'fuel',
      };
    }
    if (state.energy <= 25) {
      return {
        urgent: true,
        text: 'Energía baja · Come en tu apto o duerme',
        action: 'home',
      };
    }
    const nextBill = LIFE_BILLS.find((b) => !state.paidBills[b.id]);
    if (nextBill) {
      return {
        urgent: false,
        text: `Objetivo: Trabaja y paga ${nextBill.title.split(' (')[0]} antes del día ${nextBill.due}`,
        action: 'jobs',
      };
    }
    return {
      urgent: false,
      text: '¡Todos los recibos al día! Haz domicilios o estrena pinta en la Tienda',
      action: 'missions',
    };
  }

  emit();

  return {
    getState: () => ({ ...state, dayName: DAY_NAMES[(state.day - 1) % DAY_NAMES.length] }),
    getOverdueBills,
    getUpcomingBills,
    hasServiceCut,
    getDailyGoal,
    spendMoney,
    addReward,
    consumeFuel,
    refuelMoto,
    eatFromFridge,
    cleanApartment,
    doJob,
    payBill,
    doActivity,
    sleepNextDay,
  };
}
