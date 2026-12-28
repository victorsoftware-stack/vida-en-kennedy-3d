import * as THREE from 'three';
import { SITE_ROT_Y, localToWorld } from './world/siteTransform.js';
import { createSkyAndLighting } from './world/skyAndLighting.js';
import { buildApartmentBlocks } from './world/buildingGenerator.js';
import { buildComplexEnvironment } from './world/complexEnvironment.js';
import { buildUnidad7Complex } from './world/unidad7Generator.js';
import { buildTechoWestExpansion } from './world/techoWestExpansion.js';
import { buildTechoMilitaryBlock } from './world/techoMilitaryBlock.js';
import { buildTechoEastMandalay } from './world/techoEastMandalay.js';
import { createPlayerController, POIS } from './world/playerController.js';
import { createMinimap } from './world/minimap.js';
import { createSoundscape } from './world/audio.js';
import { createMiniGame } from './world/miniGame.js';
import { createWeatherAndLife } from './world/weatherAndLife.js';
import {
  createCommunityFeatures,
  BUSINESS_DIRECTORY,
  COMMUNITY_NOTICES,
  MOTO_COLORS,
} from './world/communityFeatures.js';
import {
  createLifeSystem,
  LIFE_JOBS,
  LIFE_BILLS,
  LIFE_ACTIVITIES,
  formatCOP,
} from './world/lifeSystem.js';
import { buildKennedyMacroWorld } from './world/kennedyMacroWorld.js';
import { buildKennedyBlockA } from './world/kennedyBlockA.js';
import { initAvatarShop } from './world/avatarShop.js';
import { initFullMap } from './world/fullMap.js';
import { initMonetizationHub } from './world/monetizationHub.js';
import { createBogotaEventsAndNeighbors } from './world/bogotaEventsAndNeighbors.js';
import { optimizeStaticWorld, batchWindowMeshes } from './world/sceneOptimizer.js';
import { buildBogotaStreetDetails } from './world/streetDetails.js';
import { buildBogotaUrbanFurniture } from './world/bogotaUrbanFurniture.js';
import { buildBogotaTreesAndParks } from './world/bogotaTreesAndParks.js';
import { buildBogotaStorefrontsAndMetro } from './world/bogotaStorefrontsAndMetro.js';
import { buildBogotaTrafficSystem } from './world/bogotaTrafficSystem.js';
import { buildBogotaAdvancedWorld } from './world/bogotaAdvancedWorld.js';
import { createApartmentHome } from './world/apartmentHome.js';
import { createPlayableJobs } from './world/playableJobs.js';
import { createFuelStationAndChat } from './world/fuelAndChat.js';
import { createOnboardingAndAchievements } from './world/onboardingAndAchievements.js';
import { createPwaInstaller } from './world/pwaInstall.js';

function init() {
  const canvas = document.getElementById('world-canvas');
  const loadingScreen = document.getElementById('loading-screen');
  const loadingBar = document.getElementById('loading-bar-fill');
  const loadingStatus = document.getElementById('loading-status');
  const fallback = document.getElementById('webgl-fallback');

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (err) {
    console.error('WebGL unavailable:', err);
    loadingScreen?.classList.add('is-done');
    fallback?.classList.remove('hidden');
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const maxAnisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy?.() || 4);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.25, 1350);

  // Real-world ~38° orientation container for Localidad de Kennedy & Barrio Techo
  const siteGroup = new THREE.Group();
  siteGroup.rotation.y = SITE_ROT_Y;
  scene.add(siteGroup);

  const kennedyMacro = buildKennedyMacroWorld(siteGroup, maxAnisotropy);
  const kennedyBlockA = buildKennedyBlockA(siteGroup, maxAnisotropy);

  if (loadingBar) loadingBar.style.width = '30%';
  if (loadingStatus) loadingStatus.textContent = 'Modelando cielo bogotano, reflejos y Cerros Orientales…';
  const skyRig = createSkyAndLighting(scene, renderer);

  if (loadingBar) loadingBar.style.width = '48%';
  if (loadingStatus) loadingStatus.textContent = 'Construyendo los 6 bloques y 22 interiores de Unidad 6…';
  const buildings = buildApartmentBlocks(siteGroup, maxAnisotropy);

  if (loadingBar) loadingBar.style.width = '64%';
  if (loadingStatus) loadingStatus.textContent = 'Trazando malla perimetral, parqueadero de motos y barda divisoria…';
  const env = buildComplexEnvironment(siteGroup, maxAnisotropy);

  if (loadingBar) loadingBar.style.width = '76%';
  if (loadingStatus) loadingStatus.textContent = 'Expandiendo el mundo con Techo Unidad 7 (Bloques 44–49)…';
  const unidad7 = buildUnidad7Complex(siteGroup, maxAnisotropy);

  if (loadingBar) loadingBar.style.width = '86%';
  if (loadingStatus) loadingStatus.textContent = 'Construyendo Techo 4, 5, Parque de Techo, CAI y paraderos SITP…';
  const techoWest = buildTechoWestExpansion(siteGroup, maxAnisotropy);

  if (loadingBar) loadingBar.style.width = '90%';
  if (loadingStatus) loadingStatus.textContent = 'Construyendo Unidad 1, 2, Gimnasio FAC y Distrito Militar No. 3…';
  const techoMilitary = buildTechoMilitaryBlock(siteGroup, maxAnisotropy);

  if (loadingBar) loadingBar.style.width = '96%';
  if (loadingStatus) loadingStatus.textContent = 'Expandiendo Techo 3, 8, 9, FX Gym y Coratiendas (Mandalay)…';
  const eastMandalay = buildTechoEastMandalay(siteGroup, maxAnisotropy);

  const allBlocks = [
    ...buildings.blocks,
    ...unidad7.blocks,
    ...techoWest.blocks,
    ...techoMilitary.blocks,
    ...eastMandalay.blocks,
    ...kennedyBlockA.blocks,
  ];
  const allFootprints = [
    ...buildings.moduleFootprints,
    ...unidad7.moduleFootprints,
    ...techoWest.moduleFootprints,
    ...techoMilitary.moduleFootprints,
    ...eastMandalay.moduleFootprints,
  ];
  const allWindowEntries = [
    ...buildings.windowEntries,
    ...unidad7.windowEntries,
    ...techoWest.windowEntries,
    ...techoMilitary.windowEntries,
    ...eastMandalay.windowEntries,
  ];
  const allColliders = [
    ...buildings.colliders,
    ...env.colliders,
    ...unidad7.colliders,
    ...techoWest.colliders,
    ...techoMilitary.colliders,
    ...eastMandalay.colliders,
  ];
  // Batch all apartment windows across Techo U1–U9 (except Bloque 1 U6) into 2 single draw calls
  const windowsToBatch = [
    ...buildings.windowEntries.filter((w) => w.blockId !== 'row-1'),
    ...unidad7.windowEntries,
    ...techoWest.windowEntries,
    ...techoMilitary.windowEntries,
    ...eastMandalay.windowEntries,
  ];
  const batchedWindows = batchWindowMeshes(siteGroup, windowsToBatch);

  const clickableMeshes = [
    ...buildings.clickableMeshes,
    ...env.clickableMeshes,
    ...unidad7.clickableMeshes,
    ...techoWest.clickableMeshes,
    ...techoMilitary.clickableMeshes,
    ...eastMandalay.clickableMeshes,
  ].filter((m) => !batchedWindows.removedMeshes?.has(m));

  const streetDetails = buildBogotaStreetDetails(siteGroup, maxAnisotropy);
  const urbanFurniture = buildBogotaUrbanFurniture(siteGroup, maxAnisotropy);
  buildBogotaTreesAndParks(siteGroup, maxAnisotropy);
  const storefrontsMetro = buildBogotaStorefrontsAndMetro(siteGroup, maxAnisotropy);
  const bogotaTraffic = buildBogotaTrafficSystem(siteGroup);
  const bogotaAdvanced = buildBogotaAdvancedWorld(siteGroup);
  const optStats = optimizeStaticWorld(siteGroup, clickableMeshes);
  optStats.batchedWindows = batchedWindows.removedCount;

  const sound = createSoundscape();
  const weatherLife = createWeatherAndLife(scene, siteGroup, maxAnisotropy);
  const community = createCommunityFeatures(siteGroup);

  const tourBanner = document.getElementById('tour-banner');
  const tourBannerText = document.getElementById('tour-banner-text');
  const btnTourToggle = document.getElementById('btn-tour-toggle');
  const btnRadioToggle = document.getElementById('btn-radio-toggle');

  function stopAerialTour(silent = false) {
    if (!bogotaAdvanced.isTourActive()) return;
    bogotaAdvanced.setTourActive(false);
    tourBanner?.classList.add('hidden');
    btnTourToggle?.setAttribute('aria-pressed', 'false');
    btnTourToggle?.classList.remove('active');
    if (!silent) showToast('Tour aéreo finalizado');
  }

  btnTourToggle?.addEventListener('click', () => {
    const next = !bogotaAdvanced.isTourActive();
    bogotaAdvanced.setTourActive(next);
    tourBanner?.classList.toggle('hidden', !next);
    btnTourToggle.setAttribute('aria-pressed', String(next));
    btnTourToggle.classList.toggle('active', next);
    if (next) {
      document.getElementById('settings-modal')?.classList.add('hidden');
      document.getElementById('phone-modal')?.classList.add('hidden');
      sound.playClick(780);
      showToast('🚁 Tour Aéreo por Kennedy iniciado');
    } else {
      sound.playClick(460);
      showToast('Tour aéreo finalizado');
    }
  });

  document.getElementById('btn-tour-stop')?.addEventListener('click', () => {
    sound.playClick(460);
    stopAerialTour(false);
  });

  btnRadioToggle?.addEventListener('click', () => {
    const on = sound.setRadioEnabled(!sound.isRadioEnabled());
    btnRadioToggle.setAttribute('aria-pressed', String(on));
    btnRadioToggle.classList.toggle('active', on);
    const audioBtn = document.getElementById('btn-audio-toggle');
    if (on && audioBtn) {
      audioBtn.setAttribute('aria-pressed', 'true');
      audioBtn.classList.add('active');
    }
    sound.playClick(on ? 760 : 440);
    showToast(on ? '📻 Radio Kennedy activada (Lo-Fi Sabanero)' : 'Radio Kennedy pausada');
  });

  document.getElementById('btn-evac-toggle')?.addEventListener('click', (e) => {
    const on = community.toggleEvacRoutes();
    e.currentTarget.classList.toggle('active', on);
    sound.playClick(on ? 720 : 420);
    showToast(on ? 'Rutas de evacuación hacia Parque de Techo activadas' : 'Rutas de evacuación ocultas');
  });
  document.getElementById('btn-parking-toggle')?.addEventListener('click', (e) => {
    const on = community.toggleParkingOverlay();
    e.currentTarget.classList.toggle('active', on);
    const spots = community.getMotoSpots();
    const free = spots.filter((s) => !s.occupied).length;
    sound.playClick(on ? 700 : 420);
    showToast(on ? `Parqueadero motos U6: ${free} libres / ${spots.length} totales` : 'Mapa de cupos oculto');
  });

  const phoneWeatherTag = document.getElementById('phone-weather-tag');
  document.getElementById('btn-weather-rain')?.addEventListener('click', (e) => {
    const next = weatherLife.getWeather() === 'rain' ? 'clear' : 'rain';
    weatherLife.setWeather(next);
    sound.setRain(next === 'rain');
    e.currentTarget.setAttribute('aria-pressed', String(next === 'rain'));
    if (phoneWeatherTag) phoneWeatherTag.textContent = next === 'rain' ? '🌧' : '☀️';
    showToast(next === 'rain' ? 'Lluvia bogotana y charcos reflectivos activados' : 'Clima despejado');
  });

  let highQuality = true;
  const btnQualityToggle = document.getElementById('btn-quality-toggle');
  btnQualityToggle?.addEventListener('click', () => {
    highQuality = !highQuality;
    renderer.setPixelRatio(highQuality ? Math.min(window.devicePixelRatio || 1, 1.35) : 0.85);
    renderer.shadowMap.enabled = highQuality;
    renderer.shadowMap.autoUpdate = highQuality;
    if (skyRig.sunLight) skyRig.sunLight.castShadow = highQuality;
    btnQualityToggle.textContent = highQuality ? '📱 Calidad: Alta' : '📱 Calidad: Ahorro';
    btnQualityToggle.classList.toggle('active', !highQuality);
    sound.playClick(highQuality ? 700 : 480);
    showToast(highQuality ? 'Gráficos en calidad Alta' : 'Modo Ahorro activado (máxima fluidez)');
  });

  document.getElementById('btn-photo')?.addEventListener('click', () => {
    renderer.render(scene, camera);
    const out = document.createElement('canvas');
    out.width = canvas.width;
    out.height = canvas.height;
    const octx = out.getContext('2d');
    octx.drawImage(canvas, 0, 0);
    // Subtle Bogotano postcard corner stamp
    const pad = Math.max(14, Math.round(out.width * 0.02));
    const badgeH = Math.max(38, Math.round(out.height * 0.052));
    const badgeW = Math.min(out.width - pad * 2, Math.max(260, Math.round(out.width * 0.44)));
    octx.fillStyle = 'rgba(15, 23, 34, 0.78)';
    octx.fillRect(pad, out.height - badgeH - pad, badgeW, badgeH);
    octx.fillStyle = '#f5c518';
    octx.fillRect(pad, out.height - badgeH - pad, 6, badgeH);
    octx.fillStyle = '#f8fafc';
    octx.font = `800 ${Math.max(13, Math.round(badgeH * 0.4))}px "Inter", sans-serif`;
    octx.textBaseline = 'middle';
    const clk = document.getElementById('hud-clock')?.textContent || '10:30';
    octx.fillText(`VIDA EN KENNEDY · BOGOTÁ D.C. · ${clk}`, pad + 16, out.height - badgeH / 2 - pad, badgeW - 24);

    const link = document.createElement('a');
    link.download = 'postal-vida-en-kennedy-3d.png';
    link.href = out.toDataURL('image/png');
    link.click();
    sound.playClick(820);
    showToast('📸 Postal de Kennedy guardada en PNG');
  });

  // Mobile HUD references
  const hudMoney = document.getElementById('hud-money');
  const hudEnergy = document.getElementById('hud-energy');
  const hudEnergyFill = document.getElementById('hud-energy-fill');
  const hudFuelChip = document.getElementById('hud-fuel-chip');
  const hudFuel = document.getElementById('hud-fuel');
  const hudDay = document.getElementById('hud-day');
  const hudClock = document.getElementById('hud-clock');
  const hudPeriod = document.getElementById('hud-period');
  const phoneClock = document.getElementById('phone-clock');
  const phoneMoney = document.getElementById('phone-money');
  const phoneEnergy = document.getElementById('phone-energy');
  const phoneMood = document.getElementById('phone-mood');
  const phoneDayChip = document.getElementById('phone-day-chip');
  const phoneBadge = document.getElementById('phone-badge');
  const appBillsBadge = document.getElementById('app-bills-badge');
  const btnPhoneAch = document.getElementById('btn-phone-ach');
  const mobileGoalPill = document.getElementById('mobile-goal-pill');
  const mobileGoalText = document.getElementById('mobile-goal-text');
  const mobileMissionPill = document.getElementById('mobile-mission-pill');

  let lastFuelPct = 100;
  let lastHudMode = 'thirdPerson';
  function syncFuelHud(mode = lastHudMode, fuelVal = lastFuelPct) {
    lastHudMode = mode;
    lastFuelPct = fuelVal;
    if (!hudFuelChip || !hudFuel) return;
    const pct = Math.max(0, Math.min(100, Math.round(fuelVal)));
    hudFuel.textContent = `${pct}%`;
    hudFuelChip.classList.toggle('hidden', !(mode === 'moto' || pct <= 25));
    hudFuelChip.classList.toggle('low', pct <= 20);
  }

  const phoneModal = document.getElementById('phone-modal');
  const missionsModal = document.getElementById('missions-modal');
  const settingsModal = document.getElementById('settings-modal');
  const sliderTime = document.getElementById('slider-time');
  const btnTimePlay = document.getElementById('btn-time-play');
  const btnLightsToggle = document.getElementById('btn-lights-toggle');
  const btnAudioToggle = document.getElementById('btn-audio-toggle');
  const btnHelpToggle = document.getElementById('btn-help-toggle');
  const btnHelpClose = document.getElementById('btn-help-close');
  const helpModal = document.getElementById('help-modal');
  const floorIndicator = document.getElementById('floor-indicator');
  const floorValue = document.getElementById('floor-value');
  const toastBanner = document.getElementById('toast-banner');

  const blockInfoPanel = document.getElementById('block-info-panel');
  const blockInfoInteriors = document.getElementById('block-info-interiors');
  const blockInfoName = document.getElementById('block-info-name');
  const blockInfoDesc = document.getElementById('block-info-desc');
  const blockStatFloors = document.getElementById('block-stat-floors');
  const blockStatApts = document.getElementById('block-stat-apts');
  const blockStatLights = document.getElementById('block-stat-lights');
  const btnBlockClose = document.getElementById('btn-block-close');
  const btnBlockGoto = document.getElementById('btn-block-goto');
  const btnBlockLights = document.getElementById('btn-block-lights');

  const icoActMode = document.getElementById('ico-act-mode');
  const lblActMode = document.getElementById('lbl-act-mode');
  const icoActBoost = document.getElementById('ico-act-boost');
  const lblActBoost = document.getElementById('lbl-act-boost');
  const icoActPrimary = document.getElementById('ico-act-primary');
  const lblActPrimary = document.getElementById('lbl-act-primary');
  const lblActCam = document.getElementById('lbl-act-cam');
  const joystickHint = document.getElementById('joystick-hint');

  let toastTimer = null;
  function showToast(msg) {
    if (!toastBanner) return;
    toastBanner.textContent = msg;
    toastBanner.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastBanner.classList.add('hidden'), 2600);
  }

  let selectedBlock = null;
  function updateBlockCard() {
    if (!selectedBlock) return;
    const litCount = selectedBlock.windows.filter((w) => w.isLit).length;
    blockInfoInteriors.textContent = selectedBlock.interiors;
    blockInfoName.textContent = selectedBlock.name;
    blockInfoDesc.textContent = selectedBlock.desc;
    blockStatFloors.textContent = String(selectedBlock.floors);
    blockStatApts.textContent = String(selectedBlock.apartments);
    blockStatLights.textContent = `${litCount} / ${selectedBlock.windows.length}`;
  }

  function selectBlock(block) {
    selectedBlock = block;
    if (block) {
      updateBlockCard();
      blockInfoPanel?.classList.remove('hidden');
    } else {
      blockInfoPanel?.classList.add('hidden');
    }
  }

  function toggleAllLightsBoth() {
    const turnedOn = buildings.toggleAllLights();
    batchedWindows.toggleForceLit();
    return turnedOn;
  }

  const modeButtons = Array.from(document.querySelectorAll('.seg-btn[data-mode]'));
  const poiButtons = Array.from(document.querySelectorAll('.poi-btn[data-poi]'));
  const timeButtons = Array.from(document.querySelectorAll('.time-btn[data-hour]'));

  const ACTION_SVGS = {
    moto: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="16.5" r="3"/><circle cx="18.5" cy="16.5" r="3"/><path d="M8.5 16.5h4.2l2.8-6.5h2.5M14.5 10l2.2 4.5M9 11.5h4.2"/></svg>`,
    walk: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2.2"/><path d="M9 21l2.2-6.5L14 17v4M7.5 13l3.2-3.5 3.6 1.5 2.7 2"/></svg>`,
    bolt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 4 14 11.5 14 10.5 22 20 10 12.5 10 13 2"/></svg>`,
    run: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="14.5" cy="5" r="2"/><path d="M5 17l4-2 2.5-4.5 3.5 1.5 3.5-2M11.5 10.5l-2 4.5 4.5 2.5-1 3.5"/></svg>`,
    horn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11v2a1 1 0 0 0 1 1h3l6 4V6l-6 4H4a1 1 0 0 0-1 1Z"/><path d="M16.5 9a4.5 4.5 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg>`,
    jump: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>`,
    down: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>`,
  };

  function syncMobileControlsForMode(m) {
    modeButtons.forEach((b) => b.classList.toggle('active', b.dataset.mode === m));
    if (m === 'drone') floorIndicator?.classList.add('hidden');
    syncFuelHud(m);

    if (m === 'moto') {
      if (icoActMode) icoActMode.innerHTML = ACTION_SVGS.walk;
      if (lblActMode) lblActMode.textContent = 'Bajar';
      if (icoActBoost) icoActBoost.innerHTML = ACTION_SVGS.bolt;
      if (lblActBoost) lblActBoost.textContent = 'Turbo';
      if (icoActPrimary) icoActPrimary.innerHTML = ACTION_SVGS.horn;
      if (lblActPrimary) lblActPrimary.textContent = 'Pito';
      if (lblActCam) lblActCam.textContent = 'Moto';
      if (joystickHint) joystickHint.textContent = 'Conducir';
    } else if (m === 'drone') {
      if (icoActMode) icoActMode.innerHTML = ACTION_SVGS.moto;
      if (lblActMode) lblActMode.textContent = 'Moto';
      if (icoActBoost) icoActBoost.innerHTML = ACTION_SVGS.jump;
      if (lblActBoost) lblActBoost.textContent = 'Subir';
      if (icoActPrimary) icoActPrimary.innerHTML = ACTION_SVGS.down;
      if (lblActPrimary) lblActPrimary.textContent = 'Bajar';
      if (lblActCam) lblActCam.textContent = 'Dron';
      if (joystickHint) joystickHint.textContent = 'Volar';
    } else {
      if (icoActMode) icoActMode.innerHTML = ACTION_SVGS.moto;
      if (lblActMode) lblActMode.textContent = 'Moto';
      if (icoActBoost) icoActBoost.innerHTML = ACTION_SVGS.run;
      if (lblActBoost) lblActBoost.textContent = 'Correr';
      if (icoActPrimary) icoActPrimary.innerHTML = ACTION_SVGS.jump;
      if (lblActPrimary) lblActPrimary.textContent = 'Saltar';
      if (lblActCam) lblActCam.textContent = m === 'firstPerson' ? '1.ª P' : '3.ª P';
      if (joystickHint) joystickHint.textContent = 'Caminar';
    }
  }

  const controller = createPlayerController({
    camera,
    domElement: canvas,
    scene,
    colliders: allColliders,
    getElevation: buildings.getElevation,
    onModeChange: (newMode) => {
      syncMobileControlsForMode(newMode);
      showToast(
        newMode === 'drone'
          ? 'Vista Dron · Pellizca con 2 dedos para zoom'
          : newMode === 'thirdPerson'
            ? 'A pie (3.ª Persona) · Usa el joystick para recorrer Techo'
            : newMode === 'moto'
              ? 'En Moto · Arrastra el joystick y usa Turbo / Pito'
              : '1.ª Persona · Sube las escaleras del Bloque 1'
      );
    },
    onStep: () => sound.playFootstep(),
  });
  syncMobileControlsForMode(controller.getMode());

  const minimap = createMinimap(
    document.getElementById('minimap-canvas'),
    allFootprints,
    (wx, wz) => {
      controller.focusWorldPoint(wx, wz);
      sound.playClick(540);
    }
  );

  // Open-world mini-game HUD bindings (Mobile Mission Pill)
  const gameScoreEl = document.getElementById('game-score');
  const gameHighEl = document.getElementById('game-highscore');
  const gameStreakEl = document.getElementById('game-streak');
  const gameMissionNameEl = document.getElementById('game-mission-name');
  const gameTimerEl = document.getElementById('game-timer');
  const gameObjectiveEl = document.getElementById('game-objective');
  const gameDistEl = document.getElementById('game-dist');

  let hasActiveMission = false;
  let bogotaLife = null;
  let onbAch = null;
  let fuelChat = null;
  let apartment = null;
  let playableJobs = null;
  const miniGame = createMiniGame(siteGroup, {
    onToast: showToast,
    onSound: (freq) => sound.playClick(freq),
    onComplete: ({ type, title, points, streak, basePay }) => {
      const ev = bogotaLife?.getActiveEvent?.();
      const mult = ev?.payMult || 1.0;
      const bonus = ev?.extraBonusCOP || 0;
      const totalPay = Math.round(basePay * mult) + bonus;
      const moodGain = 6 + (ev?.extraMood || 0);
      const bonusTxt =
        mult > 1 ? ' (🌧 +30% aguacero)' : bonus > 0 ? ' (🚦 bono trancón)' : ev?.extraMood ? ' (🚲 +ánimo)' : '';
      life.addReward({
        money: totalPay,
        mood: moodGain,
        reason: `¡${title}! +${formatCOP(totalPay)}${bonusTxt} · +${points} pts (x${streak})`,
      });
      if (type === 'picap' || type === 'uber') onbAch?.unlock('job');
      else onbAch?.unlock('delivery');
    },
    onUpdate: (st) => {
      if (gameScoreEl) gameScoreEl.textContent = `${st.score} pts`;
      if (gameHighEl) gameHighEl.textContent = String(st.highScore);
      if (gameStreakEl) gameStreakEl.textContent = st.streak > 1 ? ` · Racha x${st.streak}` : '';
      hasActiveMission = Boolean(st.active);
      if (!st.active) {
        mobileGoalPill?.classList.remove('hidden');
        mobileMissionPill?.classList.add('hidden');
        return;
      }
      mobileGoalPill?.classList.add('hidden');
      mobileMissionPill?.classList.remove('hidden');
      if (gameMissionNameEl) gameMissionNameEl.textContent = st.title;
      if (gameTimerEl) gameTimerEl.textContent = `${Math.ceil(st.timeLeft)}s`;
      if (gameObjectiveEl) gameObjectiveEl.textContent = st.label;
      if (gameDistEl) gameDistEl.textContent = `Paso ${st.stepText} · ${st.distance ?? 0} m`;
    },
  });

  if (gameHighEl) gameHighEl.textContent = String(miniGame.getScore().highScore);

  const ensureMotoMode = () => {
    if (controller.getMode() !== 'moto') {
      controller.setMode('moto');
    }
  };
  document.getElementById('btn-mission-delivery')?.addEventListener('click', () => {
    missionsModal?.classList.add('hidden');
    ensureMotoMode();
    miniGame.startDeliveryMission();
  });
  document.getElementById('btn-mission-circuit')?.addEventListener('click', () => {
    missionsModal?.classList.add('hidden');
    ensureMotoMode();
    miniGame.startParkCircuit();
  });
  document.getElementById('btn-mission-sitp')?.addEventListener('click', () => {
    missionsModal?.classList.add('hidden');
    ensureMotoMode();
    miniGame.startSitpRoute();
  });
  document.getElementById('btn-mission-cancel')?.addEventListener('click', () => {
    miniGame.cancelMission();
  });

  // Community / Owners / Search / Directory / Moto Colors Modal wiring
  const commModal = document.getElementById('community-modal');
  const commTabs = Array.from(document.querySelectorAll('.comm-tab'));
  const commSearchInput = document.getElementById('comm-search-input');
  const commSearchResults = document.getElementById('comm-search-results');
  const commDirList = document.getElementById('comm-dir-list');
  const commNoticesList = document.getElementById('comm-notices-list');
  const commMotoColors = document.getElementById('comm-moto-colors');

  function renderBlockSearch(q = '') {
    if (!commSearchResults) return;
    const term = q.trim().toLowerCase();
    const matches = allBlocks.filter((b) =>
      `${b.name} ${b.interiors} ${b.unit}`.toLowerCase().includes(term)
    ).slice(0, 12);
    commSearchResults.innerHTML = '';
    if (!matches.length) {
      commSearchResults.innerHTML = '<div class="comm-item"><span>No se encontraron bloques con ese nombre.</span></div>';
      return;
    }
    matches.forEach((b) => {
      const row = document.createElement('div');
      row.className = 'comm-item';
      row.innerHTML = `<div><strong>${b.name}</strong><span>${b.interiors}</span></div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'comm-go';
      btn.textContent = 'Ir';
      btn.addEventListener('click', () => {
        const pt = localToWorld(b.entranceU, b.entranceV);
        controller.focusWorldPoint(pt.x, pt.z);
        selectBlock(b);
        commModal?.classList.add('hidden');
        sound.playClick(620);
      });
      row.appendChild(btn);
      commSearchResults.appendChild(row);
    });
  }

  function renderDirectory() {
    if (!commDirList) return;
    commDirList.innerHTML = '';
    BUSINESS_DIRECTORY.forEach((d) => {
      const row = document.createElement('div');
      row.className = 'comm-item';
      row.innerHTML = `<div><strong>${d.name}</strong><span>${d.category} · ${d.hours}</span></div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'comm-go';
      btn.textContent = 'Ir en moto';
      btn.addEventListener('click', () => {
        controller.setMode('moto');
        const pt = localToWorld(d.u, d.v);
        controller.focusWorldPoint(pt.x, pt.z);
        commModal?.classList.add('hidden');
        sound.playClick(660);
        showToast(`Llegaste a ${d.name}`);
      });
      row.appendChild(btn);
      commDirList.appendChild(row);
    });
  }

  function renderNotices() {
    if (!commNoticesList) return;
    commNoticesList.innerHTML = '';
    COMMUNITY_NOTICES.forEach((n) => {
      const row = document.createElement('div');
      row.className = 'comm-item';
      row.innerHTML = `<div><strong>${n.title}</strong><span>${n.body}</span></div>`;
      commNoticesList.appendChild(row);
    });
  }

  function renderMotoColors() {
    if (!commMotoColors) return;
    const { score, highScore } = miniGame.getScore();
    const best = Math.max(score, highScore);
    commMotoColors.innerHTML = '';
    MOTO_COLORS.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'comm-color-btn';
      btn.disabled = best < c.minScore;
      btn.innerHTML = `<span class="comm-swatch" style="background:${c.hex}"></span><span>${c.label}${c.minScore > 0 && best < c.minScore ? ` (${c.minScore} pts)` : ''}</span>`;
      btn.addEventListener('click', () => {
        controller.setMotoColor(c.hex);
        controller.setMode('moto');
        sound.playClick(740);
        showToast(`Moto pintada en ${c.label}`);
      });
      commMotoColors.appendChild(btn);
    });
  }

  // Daily Life Simulator / Agenda modal wiring
  const lifeModal = document.getElementById('life-modal');
  const lifeMoneyEl = document.getElementById('life-money');
  const lifeEnergyEl = document.getElementById('life-energy');
  const lifeMoodEl = document.getElementById('life-mood');
  const lifeDayEl = document.getElementById('life-day');
  const lifeJobsList = document.getElementById('life-jobs-list');
  const lifeBillsList = document.getElementById('life-bills-list');
  const lifeActsList = document.getElementById('life-acts-list');
  const lifeTabs = Array.from(document.querySelectorAll('.life-tab'));

  let currentGoalAction = 'jobs';

  const life = createLifeSystem({
    onToast: showToast,
    onSound: (f) => sound.playClick(f),
    onUpdate: (st) => {
      const moneyStr = formatCOP(st.moneyCOP);
      const dayStr = `Día ${st.day} · ${st.dayName}`;
      if (lifeMoneyEl) lifeMoneyEl.textContent = moneyStr;
      if (lifeEnergyEl) lifeEnergyEl.textContent = `${st.energy}%`;
      if (lifeMoodEl) lifeMoodEl.textContent = `${st.mood}%`;
      if (lifeDayEl) lifeDayEl.textContent = `${st.day} · ${st.dayName}`;

      if (hudMoney) hudMoney.textContent = moneyStr;
      if (hudEnergy) hudEnergy.textContent = `${st.energy}%`;
      if (hudEnergyFill) hudEnergyFill.style.width = `${st.energy}%`;
      if (hudDay) hudDay.textContent = dayStr;

      if (phoneMoney) phoneMoney.textContent = moneyStr;
      if (phoneEnergy) phoneEnergy.textContent = `${st.energy}%`;
      if (phoneMood) phoneMood.textContent = `${st.mood}%`;
      if (phoneDayChip) phoneDayChip.textContent = dayStr;

      syncFuelHud(controller.getMode(), typeof st.fuel === 'number' ? st.fuel : 100);
      renderLifeBills(st.paidBills);

      // Update overdue badges, achievements & daily objective pill safely after initialization
      setTimeout(() => {
        if (!life) return;
        const overdueCount = life.getOverdueBills().length;
        if (phoneBadge) {
          phoneBadge.textContent = String(overdueCount);
          phoneBadge.classList.toggle('hidden', overdueCount === 0);
        }
        if (appBillsBadge) {
          appBillsBadge.textContent = String(overdueCount);
          appBillsBadge.classList.toggle('hidden', overdueCount === 0);
        }
        const goal = life.getDailyGoal();
        currentGoalAction = goal.action;
        if (mobileGoalText) mobileGoalText.textContent = goal.text;
        mobileGoalPill?.classList.toggle('urgent', Boolean(goal.urgent));
        if (Object.keys(st.paidBills || {}).length >= 3) {
          onbAch?.unlock('bills3');
        }
      }, 0);
    },
  });

  const avatarShop = initAvatarShop(controller, life, showToast, () => onbAch?.unlock('shop'));
  const fullMap = initFullMap(controller, showToast);
  const monetizationHub = initMonetizationHub(controller, life, showToast);

  fuelChat = createFuelStationAndChat({
    siteGroup,
    maxAnisotropy,
    life,
    controller,
    onRefuel: () => onbAch?.unlock('fuel'),
    onSound: (f) => sound.playClick(f),
  });

  onbAch = createOnboardingAndAchievements({
    life,
    onToast: showToast,
    onSound: (f) => sound.playClick(f),
    onChatAlert: (opts) => fuelChat?.showChatNotification(opts),
    onBadgeUpdate: (done, total) => {
      if (btnPhoneAch) btnPhoneAch.textContent = `🏆 Logros ${done}/${total}`;
    },
  });

  function handleSleepNextDay() {
    life.sleepNextDay();
    bogotaLife?.triggerRandomEvent();
    const upcoming = life.getUpcomingBills();
    if (upcoming.length > 0) {
      const b = upcoming[0];
      fuelChat?.showChatNotification({
        sender: '🧾 Recordatorio Recibo',
        icon: '📱',
        text: `${b.title} (${formatCOP(b.cost)}) vence el día ${b.due}. Toca para pagar.`,
        onClick: () => openLifeModal('bills'),
      });
    }
  }

  apartment = createApartmentHome({
    siteGroup,
    life,
    avatarShop,
    onSleep: handleSleepNextDay,
    onActionDone: (kind) => {
      if (kind === 'home') onbAch?.unlock('home');
    },
    onSound: (f) => sound.playClick(f),
  });

  playableJobs = createPlayableJobs({
    life,
    miniGame,
    controller,
    onToast: showToast,
    onSound: (f) => sound.playClick(f),
    onJobDone: () => onbAch?.unlock('job'),
  });

  const phoneEventChip = document.getElementById('phone-event-chip');
  const btnWeatherRain = document.getElementById('btn-weather-rain');
  let bogotaReady = false;
  bogotaLife = createBogotaEventsAndNeighbors({
    siteGroup,
    weatherLife,
    sound,
    life,
    miniGame,
    controller,
    onToast: showToast,
    onTalk: () => onbAch?.unlock('neighbor'),
    onEventChange: (ev) => {
      if (phoneEventChip) phoneEventChip.textContent = ev.short;
      if (phoneWeatherTag) phoneWeatherTag.textContent = ev.rain ? '🌧' : ev.icon;
      btnWeatherRain?.setAttribute('aria-pressed', String(Boolean(ev.rain)));
      if (bogotaReady && (ev.id === 'aguacero' || ev.id === 'trancon')) {
        fuelChat?.showChatNotification({
          sender: ev.id === 'aguacero' ? '🌧 Alerta Clima Kennedy' : '🚦 Tránsito Av. Américas',
          icon: ev.icon,
          text:
            ev.id === 'aguacero'
              ? '¡Aguacero en Techo! Domicilios pagan +30% extra hoy.'
              : 'Trancón en la 78B: bono extra en entregas en moto.',
          onClick: () => {
            closeAllModals();
            missionsModal?.classList.remove('hidden');
          },
        });
      }
    },
  });
  bogotaReady = true;

  document.getElementById('btn-event-next')?.addEventListener('click', () => {
    bogotaLife.triggerRandomEvent();
  });

  const btnPwaInstall = document.getElementById('btn-pwa-install');
  const pwa = createPwaInstaller({
    onToast: showToast,
    onSound: (f) => sound.playClick(f),
    onStatusChange: ({ installed }) => {
      if (btnPwaInstall) {
        btnPwaInstall.textContent = installed ? '✅ App Instalada' : '📲 Instalar App';
        btnPwaInstall.classList.toggle('active', Boolean(installed));
      }
    },
  });

  function closeAllModals() {
    phoneModal?.classList.add('hidden');
    missionsModal?.classList.add('hidden');
    settingsModal?.classList.add('hidden');
    lifeModal?.classList.add('hidden');
    commModal?.classList.add('hidden');
    helpModal?.classList.add('hidden');
    avatarShop.close();
    fullMap.close();
    monetizationHub.close();
    bogotaLife?.closeDialog();
    apartment?.close();
    onbAch?.closeAchievements();
    onbAch?.closeOnboarding();
    playableJobs?.stopMiniGame();
    pwa.close();
  }

  function openCommunityModal() {
    closeAllModals();
    renderBlockSearch(commSearchInput?.value || '');
    renderDirectory();
    renderNotices();
    renderMotoColors();
    commModal?.classList.remove('hidden');
    sound.playClick(580);
  }

  function selectLifeTab(target) {
    lifeTabs.forEach((t) => t.classList.toggle('active', t.dataset.ltab === target));
    ['jobs', 'bills', 'acts'].forEach((id) => {
      document.getElementById(`life-pane-${id}`)?.classList.toggle('hidden', id !== target);
    });
  }

  function openLifeModal(initialTab = 'jobs') {
    closeAllModals();
    renderLifeJobs();
    renderLifeBills(life.getState().paidBills);
    renderLifeActs();
    selectLifeTab(initialTab);
    lifeModal?.classList.remove('hidden');
    sound.playClick(600);
  }

  function openPhoneModal() {
    closeAllModals();
    phoneModal?.classList.remove('hidden');
    sound.playClick(640);
  }

  // Smartphone launcher & top bar triggers
  document.getElementById('btn-mobile-phone')?.addEventListener('click', openPhoneModal);
  document.getElementById('btn-phone-close')?.addEventListener('click', () => phoneModal?.classList.add('hidden'));
  phoneModal?.addEventListener('click', (e) => {
    if (e.target === phoneModal) phoneModal.classList.add('hidden');
  });

  document.getElementById('btn-phone-apt')?.addEventListener('click', () => {
    closeAllModals();
    apartment?.open();
  });
  document.getElementById('btn-phone-ach')?.addEventListener('click', () => {
    closeAllModals();
    onbAch?.openAchievements();
  });
  document.getElementById('btn-replay-onboarding')?.addEventListener('click', () => {
    closeAllModals();
    onbAch?.openOnboarding(true);
    sound.playClick(620);
  });
  document.getElementById('btn-goto-fuel')?.addEventListener('click', () => {
    closeAllModals();
    fuelChat?.goToGasStation();
    sound.playClick(640);
    showToast('Estación de Gasolina · Av. Calle 3 / Cra. 78');
  });
  btnPwaInstall?.addEventListener('click', () => {
    closeAllModals();
    pwa.open();
  });
  document.getElementById('btn-fullscreen-toggle')?.addEventListener('click', () => {
    closeAllModals();
    pwa.toggleFullscreen();
  });

  document.getElementById('btn-mobile-map')?.addEventListener('click', () => {
    closeAllModals();
    fullMap.open();
    onbAch?.unlock('explorer');
    sound.playClick(580);
  });

  document.getElementById('btn-top-status')?.addEventListener('click', () => {
    openLifeModal(life.getOverdueBills().length > 0 ? 'bills' : 'jobs');
  });

  mobileGoalPill?.addEventListener('click', () => {
    if (hasActiveMission) return;
    if (currentGoalAction === 'missions') {
      closeAllModals();
      missionsModal?.classList.remove('hidden');
      sound.playClick(620);
    } else if (currentGoalAction === 'fuel') {
      closeAllModals();
      fuelChat?.goToGasStation();
      sound.playClick(620);
      showToast('Estación de Gasolina · Av. Calle 3');
    } else if (currentGoalAction === 'home') {
      closeAllModals();
      apartment?.open();
    } else {
      openLifeModal(currentGoalAction);
    }
  });

  // Smartphone 3x3 App Icons
  document.getElementById('app-jobs')?.addEventListener('click', () => openLifeModal('jobs'));
  document.getElementById('app-bills')?.addEventListener('click', () => openLifeModal('bills'));
  document.getElementById('app-home')?.addEventListener('click', () => openLifeModal('acts'));
  document.getElementById('app-missions')?.addEventListener('click', () => {
    closeAllModals();
    missionsModal?.classList.remove('hidden');
    sound.playClick(620);
  });
  document.getElementById('app-map')?.addEventListener('click', () => {
    closeAllModals();
    fullMap.open();
    onbAch?.unlock('explorer');
    sound.playClick(600);
  });
  document.getElementById('app-shop')?.addEventListener('click', () => {
    closeAllModals();
    avatarShop.open();
    sound.playClick(640);
  });
  document.getElementById('app-barrios')?.addEventListener('click', openCommunityModal);
  document.getElementById('app-club')?.addEventListener('click', () => {
    closeAllModals();
    monetizationHub.open();
    sound.playClick(660);
  });
  document.getElementById('app-settings')?.addEventListener('click', () => {
    closeAllModals();
    settingsModal?.classList.remove('hidden');
    sound.playClick(560);
  });

  document.getElementById('btn-missions-close')?.addEventListener('click', () => missionsModal?.classList.add('hidden'));
  missionsModal?.addEventListener('click', (e) => {
    if (e.target === missionsModal) missionsModal.classList.add('hidden');
  });
  document.getElementById('btn-settings-close')?.addEventListener('click', () => settingsModal?.classList.add('hidden'));
  settingsModal?.addEventListener('click', (e) => {
    if (e.target === settingsModal) settingsModal.classList.add('hidden');
  });

  document.getElementById('btn-community-close')?.addEventListener('click', () => {
    commModal?.classList.add('hidden');
  });
  commModal?.addEventListener('click', (e) => {
    if (e.target === commModal) commModal.classList.add('hidden');
  });
  commSearchInput?.addEventListener('input', () => renderBlockSearch(commSearchInput.value));
  commTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      commTabs.forEach((t) => t.classList.toggle('active', t === tab));
      ['search', 'dir', 'notices', 'moto'].forEach((id) => {
        document.getElementById(`comm-pane-${id}`)?.classList.toggle('hidden', id !== target);
      });
      if (target === 'moto') renderMotoColors();
    });
  });

  function renderLifeJobs() {
    if (!lifeJobsList) return;
    lifeJobsList.innerHTML = '';
    LIFE_JOBS.forEach((j) => {
      const modeTag = j.id === 'picap' || j.id === 'uber' ? '🗺 Ruta 3D' : '🎮 Minijuego 10s';
      const row = document.createElement('div');
      row.className = 'comm-item';
      row.innerHTML = `<div><strong>${j.title}</strong><span>${j.place} · ${modeTag} · ~${formatCOP(j.pay)}</span></div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'comm-go';
      btn.textContent = 'Trabajar';
      btn.addEventListener('click', () => {
        lifeModal?.classList.add('hidden');
        playableJobs?.launchJob(j.id);
      });
      row.appendChild(btn);
      lifeJobsList.appendChild(row);
    });
  }

  function renderLifeBills(paidBills = {}) {
    if (!lifeBillsList) return;
    lifeBillsList.innerHTML = '';
    LIFE_BILLS.forEach((b) => {
      const paid = Boolean(paidBills[b.id]);
      const row = document.createElement('div');
      row.className = 'comm-item';
      row.innerHTML = `<div><strong>${b.title}</strong><span>${formatCOP(b.cost)} · Corte día ${b.due}</span></div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `comm-go${paid ? ' paid' : ''}`;
      btn.textContent = paid ? 'Pagado' : 'Pagar';
      btn.disabled = paid;
      btn.addEventListener('click', () => life.payBill(b.id));
      row.appendChild(btn);
      lifeBillsList.appendChild(row);
    });
  }

  function renderLifeActs() {
    if (!lifeActsList) return;
    lifeActsList.innerHTML = '';

    const aptRow = document.createElement('div');
    aptRow.className = 'comm-item';
    aptRow.style.borderColor = 'rgba(92, 224, 141, 0.45)';
    aptRow.innerHTML =
      '<div><strong>🏠 Entrar a Mi Apartamento (U6)</strong><span>Cama, nevera con mercado, aseo y clóset</span></div>';
    const aptBtn = document.createElement('button');
    aptBtn.type = 'button';
    aptBtn.className = 'comm-go';
    aptBtn.textContent = 'Entrar';
    aptBtn.addEventListener('click', () => {
      closeAllModals();
      apartment?.open();
    });
    aptRow.appendChild(aptBtn);
    lifeActsList.appendChild(aptRow);

    LIFE_ACTIVITIES.forEach((a) => {
      const costTxt = a.cost > 0 ? `-${formatCOP(a.cost)}` : 'Gratis';
      const row = document.createElement('div');
      row.className = 'comm-item';
      row.innerHTML = `<div><strong>${a.title}</strong><span>${a.place} · ${costTxt}</span></div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'comm-go';
      btn.textContent = 'Hacer';
      btn.addEventListener('click', () => {
        const res = life.doActivity(a.id);
        if (res) {
          const pt = localToWorld(a.u, a.v);
          controller.focusWorldPoint(pt.x, pt.z);
          lifeModal?.classList.add('hidden');
        }
      });
      row.appendChild(btn);
      lifeActsList.appendChild(row);
    });
  }

  document.getElementById('btn-life-close')?.addEventListener('click', () => lifeModal?.classList.add('hidden'));
  lifeModal?.addEventListener('click', (e) => {
    if (e.target === lifeModal) lifeModal.classList.add('hidden');
  });
  document.getElementById('btn-life-sleep')?.addEventListener('click', handleSleepNextDay);
  lifeTabs.forEach((tab) => {
    tab.addEventListener('click', () => selectLifeTab(tab.dataset.ltab));
  });

  // Time-of-day state (default 10:30 crisp Bogotá daylight)
  let currentHour = 10.5;
  let autoCycle = false;
  let lastAutoNight = false;
  let elapsed = 0;

  function applyTime(hour, syncWindows = false) {
    currentHour = ((hour % 24) + 24) % 24;
    if (sliderTime && Math.abs(parseFloat(sliderTime.value) - currentHour) > 0.05) {
      sliderTime.value = currentHour.toFixed(1);
    }
    const info = skyRig.updateTimeOfDay(currentHour, elapsed);
    if (hudClock) hudClock.textContent = info.formattedTime;
    if (hudPeriod) hudPeriod.textContent = info.periodLabel;
    if (phoneClock) phoneClock.textContent = info.formattedTime;
    buildings.updateStairwellGlow(info.nightFactor);

    batchedWindows.setNightFactor(info.nightFactor);

    if (syncWindows || info.isNight !== lastAutoNight) {
      buildings.setNightWindowsPattern(info.nightFactor);
      lastAutoNight = info.isNight;
      if (selectedBlock) updateBlockCard();
    }

    timeButtons.forEach((btn) => {
      const h = parseFloat(btn.dataset.hour);
      btn.classList.toggle('active', Math.abs(h - currentHour) < 1.2);
    });
    return info;
  }

  let timeInfo = applyTime(10.5, true);

  let activePoiId = 'overview';
  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const prevMode = controller.getMode();
      const nextMode = btn.dataset.mode;
      controller.setMode(nextMode);
      if (prevMode === 'drone' && nextMode !== 'drone' && activePoiId && activePoiId !== 'overview') {
        controller.goToPoi(activePoiId);
      }
      settingsModal?.classList.add('hidden');
      sound.playClick(640);
    });
  });

  poiButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const poiId = btn.dataset.poi;
      activePoiId = poiId;
      poiButtons.forEach((b) => b.classList.toggle('active', b === btn));
      controller.goToPoi(poiId);
      settingsModal?.classList.add('hidden');
      sound.playClick(580);
      showToast(POIS[poiId]?.label || 'Vista actualizada');
    });
  });

  timeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      autoCycle = false;
      btnTimePlay?.setAttribute('aria-pressed', 'false');
      timeInfo = applyTime(parseFloat(btn.dataset.hour), true);
      renderer.render(scene, camera);
      sound.playClick(520);
    });
  });

  sliderTime?.addEventListener('input', () => {
    autoCycle = false;
    btnTimePlay?.setAttribute('aria-pressed', 'false');
    timeInfo = applyTime(parseFloat(sliderTime.value), false);
  });

  btnTimePlay?.addEventListener('click', () => {
    autoCycle = !autoCycle;
    btnTimePlay.setAttribute('aria-pressed', String(autoCycle));
    showToast(autoCycle ? 'Ciclo día / tarde / noche activado' : 'Ciclo día / noche en pausa');
    sound.playClick(600);
  });

  btnLightsToggle?.addEventListener('click', () => {
    const turnedOn = toggleAllLightsBoth();
    if (selectedBlock) updateBlockCard();
    sound.playClick(turnedOn ? 740 : 420);
    showToast(turnedOn ? 'Luces de Techo U4–U7 encendidas' : 'Luces de Techo U4–U7 apagadas');
  });

  btnAudioToggle?.addEventListener('click', () => {
    const active = sound.setEnabled(!sound.isEnabled());
    btnAudioToggle.setAttribute('aria-pressed', String(active));
    showToast(active ? 'Sonido ambiente bogotano activado' : 'Sonido silenciado');
  });

  btnHelpToggle?.addEventListener('click', () => {
    settingsModal?.classList.add('hidden');
    const open = helpModal?.classList.toggle('hidden') === false;
    btnHelpToggle.setAttribute('aria-expanded', String(open));
  });
  btnHelpClose?.addEventListener('click', () => {
    helpModal?.classList.add('hidden');
    btnHelpToggle?.setAttribute('aria-expanded', 'false');
  });
  helpModal?.addEventListener('click', (e) => {
    if (e.target === helpModal) {
      helpModal.classList.add('hidden');
      btnHelpToggle?.setAttribute('aria-expanded', 'false');
    }
  });

  btnBlockClose?.addEventListener('click', () => selectBlock(null));
  btnBlockLights?.addEventListener('click', () => {
    if (!selectedBlock) return;
    const on =
      selectedBlock.unit === 'unidad-7'
        ? unidad7.toggleBlockLights(selectedBlock.id)
        : selectedBlock.unit === 'unidad-4' || selectedBlock.unit === 'unidad-5'
          ? techoWest.toggleBlockLights(selectedBlock.id)
          : selectedBlock.unit === 'unidad-1' || selectedBlock.unit === 'unidad-2'
            ? techoMilitary.toggleBlockLights(selectedBlock.id)
            : buildings.toggleBlockLights(selectedBlock.id);
    updateBlockCard();
    sound.playClick(on ? 720 : 440);
    showToast(`${selectedBlock.name}: luces ${on ? 'encendidas' : 'apagadas'}`);
  });
  btnBlockGoto?.addEventListener('click', () => {
    if (!selectedBlock) return;
    const worldPt = localToWorld(selectedBlock.entranceU, selectedBlock.entranceV);
    controller.focusWorldPoint(worldPt.x, worldPt.z);
    selectBlock(null);
    sound.playClick(560);
    showToast(`Entrada ${selectedBlock.name}`);
  });

  // =========================================================================
  // ANALOG VIRTUAL JOYSTICK (Left Thumb — Multi-touch isolated)
  // =========================================================================
  const joyBase = document.getElementById('joystick-base');
  const joyKnob = document.getElementById('joystick-knob');
  let joyPointerId = null;

  function updateJoystickFromClient(clientX, clientY) {
    if (!joyBase || !joyKnob) return;
    const rect = joyBase.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR && dist > 0) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    joyKnob.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    controller.setTouchVector(dx / maxR, -dy / maxR);
  }

  function resetJoystick() {
    joyPointerId = null;
    if (joyKnob) joyKnob.style.transform = 'translate3d(0, 0, 0)';
    controller.setTouchVector(0, 0);
  }

  joyBase?.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    joyPointerId = e.pointerId;
    joyBase.setPointerCapture?.(e.pointerId);
    updateJoystickFromClient(e.clientX, e.clientY);
  });
  joyBase?.addEventListener('pointermove', (e) => {
    if (e.pointerId !== joyPointerId) return;
    e.preventDefault();
    e.stopPropagation();
    updateJoystickFromClient(e.clientX, e.clientY);
  });
  joyBase?.addEventListener('pointerup', (e) => {
    if (e.pointerId !== joyPointerId) return;
    e.stopPropagation();
    resetJoystick();
  });
  joyBase?.addEventListener('pointercancel', (e) => {
    if (e.pointerId !== joyPointerId) return;
    resetJoystick();
  });

  // =========================================================================
  // RIGHT THUMB CONTEXT-AWARE ACTION BUTTONS
  // =========================================================================
  const btnActMode = document.getElementById('btn-act-mode');
  const btnActCam = document.getElementById('btn-act-cam');
  const btnActBoost = document.getElementById('btn-act-boost');
  const btnActPrimary = document.getElementById('btn-act-primary');

  btnActMode?.addEventListener('click', (e) => {
    e.stopPropagation();
    const cur = controller.getMode();
    controller.setMode(cur === 'moto' ? 'thirdPerson' : 'moto');
    sound.playClick(640);
  });

  btnActCam?.addEventListener('click', (e) => {
    e.stopPropagation();
    const cur = controller.getMode();
    const next = cur === 'thirdPerson' ? 'firstPerson' : cur === 'firstPerson' ? 'drone' : 'thirdPerson';
    controller.setMode(next);
    sound.playClick(580);
  });

  const bindHold = (el, onDown, onUp) => {
    if (!el) return;
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      el.classList.add('is-pressed');
      onDown();
    });
    const release = (e) => {
      e.stopPropagation();
      el.classList.remove('is-pressed');
      onUp();
    };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointerleave', release);
    el.addEventListener('pointercancel', release);
  };

  bindHold(
    btnActBoost,
    () => {
      if (controller.getMode() === 'drone') controller.setTouchAltitude(1);
      else controller.setTouchSprint(true);
    },
    () => {
      controller.setTouchAltitude(0);
      controller.setTouchSprint(false);
    }
  );

  bindHold(
    btnActPrimary,
    () => {
      const m = controller.getMode();
      if (m === 'drone') {
        controller.setTouchAltitude(-1);
      } else if (m === 'moto') {
        sound.playHorn();
        showToast('¡Pi-pi! Claxon');
      } else {
        controller.triggerTouchJump();
      }
    },
    () => {
      if (controller.getMode() === 'drone') controller.setTouchAltitude(0);
    }
  );

  window.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA'].includes(e.target?.tagName)) return;
    if (e.key === '1') controller.setMode('drone');
    else if (e.key === '2') controller.setMode('thirdPerson');
    else if (e.key === '3') controller.setMode('firstPerson');
    else if (e.key === '4') controller.setMode('moto');
    else if (e.key.toLowerCase() === 'f') {
      sound.playHorn();
      showToast('¡Pi-pi! Claxon');
    } else if (e.key.toLowerCase() === 'l') btnLightsToggle?.click();
    else if (e.key.toLowerCase() === 'h') btnHelpToggle?.click();
    else if (e.key === 'Escape') {
      closeAllModals();
      selectBlock(null);
    }
  });

  // Raycasting for clicking windows, rows & sliding iron gates (U1–U7)
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  canvas.addEventListener('click', (e) => {
    if (controller.wasDrag()) return;
    const rect = canvas.getBoundingClientRect();
    pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(clickableMeshes, false);
    if (!hits.length) return;
    const hit = hits[0].object;
    const { type } = hit.userData || {};

    if (type === 'window') {
      const entry = hit.userData.windowEntry;
      const isU7 = entry.blockId.startsWith('u7-');
      const isWest = entry.blockId.startsWith('u4-') || entry.blockId.startsWith('u5-');
      const isMil = entry.blockId.startsWith('u1-') || entry.blockId.startsWith('u2-');
      const isLit = isU7
        ? unidad7.toggleWindow(entry)
        : isWest
          ? techoWest.toggleWindow(entry)
          : isMil
            ? techoMilitary.toggleWindow(entry)
            : buildings.toggleWindow(entry);
      const blk = allBlocks.find((b) => b.id === entry.blockId);
      if (blk) selectBlock(blk);
      sound.playClick(isLit ? 780 : 410);
      showToast(`${entry.blockName} · Apto ${entry.aptNumber} — Luz ${isLit ? 'encendida' : 'apagada'}`);
    } else if (type === 'block') {
      selectBlock(hit.userData.block);
      sound.playClick(580);
    } else if (type === 'gate') {
      const open = env.toggleGate();
      sound.playClick(open ? 660 : 380);
      showToast(open ? 'Reja vehicular de Unidad 6 abierta' : 'Reja vehicular de Unidad 6 cerrada');
    } else if (type === 'gate7') {
      const open = unidad7.toggleGate();
      sound.playClick(open ? 660 : 380);
      showToast(open ? 'Reja vehicular de Unidad 7 abierta' : 'Reja vehicular de Unidad 7 cerrada');
    }
  });

  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  window.__techoWorld = {
    setMode: (m) => controller.setMode(m),
    goToPoi: (id) => {
      activePoiId = id;
      controller.goToPoi(id);
      poiButtons.forEach((b) => b.classList.toggle('active', b.dataset.poi === id));
    },
    setTime: (h) => {
      timeInfo = applyTime(h, true);
    },
    toggleAllLights: () => toggleAllLightsBoth(),
    toggleBlockLights: (id) => {
      const res = id.startsWith('u7-')
        ? unidad7.toggleBlockLights(id)
        : id.startsWith('u4-') || id.startsWith('u5-')
          ? techoWest.toggleBlockLights(id)
          : id.startsWith('u1-') || id.startsWith('u2-')
            ? techoMilitary.toggleBlockLights(id)
            : buildings.toggleBlockLights(id);
      if (selectedBlock) updateBlockCard();
      return res;
    },
    selectBlock: (id) => {
      const blk = allBlocks.find((b) => b.id === id);
      selectBlock(blk || null);
    },
    getState: () => ({
      mode: controller.getMode(),
      hour: currentHour,
      playerPos: controller.getPlayerPos().toArray(),
      litWindows: allWindowEntries.filter((w) => w.isLit).length,
      totalWindows: allWindowEntries.length,
      u6Rows: buildings.blocks.length,
      u7Rows: unidad7.blocks.length,
      westRows: techoWest.blocks.length,
      milRows: techoMilitary.blocks.length,
      rowCount: allBlocks.length,
      moduleCount: allFootprints.length,
      selectedBlockId: selectedBlock?.id || null,
      optStats,
      renderCalls: renderer.info.render.calls,
      renderTriangles: renderer.info.render.triangles,
      fps: currentFps,
    }),
    openPwaInstall: (tab) => {
      closeAllModals();
      pwa.open(tab);
    },
  };

  if (loadingBar) loadingBar.style.width = '100%';
  setTimeout(() => {
    loadingScreen?.classList.add('is-done');
    setTimeout(() => onbAch?.openOnboarding(false), 650);
    if (!pwa.isStandalone()) {
      try {
        if (localStorage.getItem('techo_pwa_tip_v1') !== '1') {
          const delay = localStorage.getItem('techo_onboarding_seen_v1') === '1' ? 1800 : 14000;
          setTimeout(() => {
            localStorage.setItem('techo_pwa_tip_v1', '1');
            fuelChat?.showChatNotification({
              sender: '📲 Instalar en Celular / iPad',
              icon: '🏠',
              text: 'Deja Vida en Kennedy en tu pantalla de inicio (sin internet). Toca aquí.',
              onClick: () => {
                closeAllModals();
                pwa.open();
              },
              duration: 7500,
            });
          }, delay);
        }
      } catch {
        // ignore storage restrictions
      }
    }
  }, 260);

  const settingsPerfSub = document.getElementById('settings-perf-sub');
  let lastTime = performance.now();
  let fpsFrames = 0;
  let fpsStamp = lastTime;
  let currentFps = 60;

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    elapsed += dt;
    fpsFrames += 1;
    if (now - fpsStamp >= 1000) {
      currentFps = Math.round((fpsFrames * 1000) / (now - fpsStamp));
      fpsFrames = 0;
      fpsStamp = now;
      if (settingsPerfSub) {
        settingsPerfSub.textContent = `${currentFps} FPS · ${renderer.info.render.calls} draw calls · Optimizado móvil`;
      }
    }

    if (autoCycle) {
      timeInfo = applyTime(currentHour + dt * 0.45, false);
    } else {
      timeInfo = skyRig.updateTimeOfDay(currentHour, elapsed);
    }

    if (bogotaAdvanced.isTourActive()) {
      const tourLabel = bogotaAdvanced.updateTourCamera(dt, camera);
      if (tourBannerText && tourLabel) {
        tourBannerText.textContent = `🚁 Tour Kennedy · ${tourLabel}`;
      }
    } else {
      controller.update(dt);
    }
    const pPos = controller.getPlayerPos();
    const pLoc = controller.getPlayerLocalPos();
    skyRig.updateShadowAnchor(bogotaAdvanced.isTourActive() ? camera.position : pPos);
    env.update(dt, elapsed, timeInfo.nightFactor, pPos);
    unidad7.update(dt, elapsed, timeInfo.nightFactor, pPos);
    techoWest.update(dt, elapsed, timeInfo.nightFactor);
    techoMilitary.update(dt, elapsed, timeInfo.nightFactor);
    eastMandalay.update(dt, elapsed, timeInfo.nightFactor);
    streetDetails.updateNight(timeInfo.nightFactor);
    urbanFurniture.update(dt, elapsed, timeInfo.nightFactor);
    storefrontsMetro.update(dt, elapsed, timeInfo.nightFactor);
    bogotaTraffic.update(dt, elapsed, timeInfo.nightFactor);
    bogotaAdvanced.update(dt, elapsed, timeInfo.nightFactor, weatherLife.getWeather() === 'rain');
    const gpsEnabled = !life.hasServiceCut('internet');
    miniGame.update(dt, elapsed, pLoc, gpsEnabled);
    weatherLife.update(dt, elapsed, camera.position);
    bogotaLife?.update(dt, elapsed, pLoc, controller.getMode());
    apartment?.update(elapsed, pLoc, controller.getMode());
    fuelChat?.update(dt, elapsed, pLoc, controller.getMode(), timeInfo.nightFactor);
    kennedyBlockA.updateVisibility?.(dt, pLoc, bogotaAdvanced.isTourActive() ? 'drone' : controller.getMode());
    kennedyBlockA.updateNight?.(timeInfo.nightFactor);
    kennedyMacro.updateNight?.(timeInfo.nightFactor);
    community.updateNightLights(timeInfo.nightFactor);
    sound.update(dt, timeInfo.nightFactor, pLoc);

    if (controller.getMode() !== 'drone' && floorValue && floorIndicator) {
      const showFloor = pPos.y > 0.6;
      floorIndicator.classList.toggle('hidden', !showFloor);
      if (showFloor) {
        floorValue.textContent = buildings.getFloorLabel(pLoc.u, pLoc.v, pPos.y);
      }
    }

    minimap.update(
      controller.getMode() === 'drone' ? camera.position.x : pPos.x,
      controller.getMode() === 'drone' ? camera.position.z : pPos.z,
      controller.getCameraYaw(),
      selectedBlock?.id || null,
      gpsEnabled ? miniGame.getActiveTarget() : null
    );

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);
}

init();
