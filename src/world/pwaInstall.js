/**
 * PWA Installation, Service Worker Registration & Device-Specific Guide
 * Supports Android (native beforeinstallprompt), iPhone Safari, and iPadOS Safari.
 */

function detectDevicePlatform() {
  const ua = navigator.userAgent || '';
  const isIPad =
    /iPad/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIPad) return 'ipad';
  if (/iPhone|iPod/i.test(ua)) return 'iphone';
  return 'android';
}

function isRunningStandalone() {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.matchMedia?.('(display-mode: fullscreen)').matches ||
    window.navigator.standalone === true
  );
}

export function createPwaInstaller({ onToast, onSound, onStatusChange } = {}) {
  let deferredPrompt = null;
  let swReady = false;
  let installed = isRunningStandalone();
  let activeTab = detectDevicePlatform();

  // Register Service Worker for offline play & installability
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((reg) => {
          swReady = Boolean(reg.active || reg.installing || reg.waiting);
          onStatusChange?.({ installed, swReady, canPrompt: Boolean(deferredPrompt) });
        })
        .catch(() => {
          // ignore SW registration failure in restricted environments
        });
    });
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    onStatusChange?.({ installed, swReady, canPrompt: true });
    if (!backdrop.classList.contains('hidden')) render();
  });

  window.addEventListener('appinstalled', () => {
    installed = true;
    deferredPrompt = null;
    onStatusChange?.({ installed: true, swReady, canPrompt: false });
    onToast?.('🎉 ¡Vida en Kennedy instalada en tu pantalla de inicio!');
    if (!backdrop.classList.contains('hidden')) render();
  });

  // Bottom-Sheet Modal
  const backdrop = document.createElement('div');
  backdrop.className = 'mobile-sheet-backdrop hidden';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', 'Instalar Vida en Kennedy en celular y iPad');

  const card = document.createElement('div');
  card.className = 'mobile-sheet-card pwa-sheet';
  backdrop.appendChild(card);
  document.getElementById('hud-overlay')?.appendChild(backdrop);

  function close() {
    backdrop.classList.add('hidden');
  }

  async function triggerNativeInstall() {
    if (!deferredPrompt) return false;
    onSound?.(700);
    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    deferredPrompt = null;
    if (choice?.outcome === 'accepted') {
      installed = true;
      onToast?.('📲 Instalando Vida en Kennedy en tu celular…');
    }
    onStatusChange?.({ installed, swReady, canPrompt: false });
    render();
    return choice?.outcome === 'accepted';
  }

  function renderSteps(platform) {
    if (platform === 'ipad') {
      return `
        <div class="pwa-steps">
          <div class="pwa-step"><span>1</span><p>Abre este enlace en <strong>Safari</strong> en tu <strong>iPad</strong>.</p></div>
          <div class="pwa-step"><span>2</span><p>Toca el botón <strong>Compartir (□↑)</strong> en la <strong>esquina superior derecha</strong> de Safari.</p></div>
          <div class="pwa-step"><span>3</span><p>Toca <strong>“Agregar a pantalla de inicio”</strong> y luego <strong>“Agregar”</strong>. Funciona en vertical y horizontal.</p></div>
        </div>
      `;
    }
    if (platform === 'iphone') {
      return `
        <div class="pwa-steps">
          <div class="pwa-step"><span>1</span><p>Abre este enlace en <strong>Safari</strong> en tu <strong>iPhone</strong>.</p></div>
          <div class="pwa-step"><span>2</span><p>Toca el botón <strong>Compartir (□↑)</strong> en la <strong>barra inferior</strong> de Safari.</p></div>
          <div class="pwa-step"><span>3</span><p>Desliza y elige <strong>“Agregar a pantalla de inicio”</strong> → <strong>“Agregar”</strong>.</p></div>
        </div>
      `;
    }
    if (deferredPrompt) {
      return `
        <div class="pwa-native-box">
          <p>Tu navegador soporta instalación directa en 1 toque, sin tiendas ni descargas pesadas:</p>
          <button id="pwaNativeInstallBtn" type="button" class="action-btn primary pwa-cta-full">📲 Instalar App en tu Celular</button>
        </div>
      `;
    }
    return `
      <div class="pwa-steps">
        <div class="pwa-step"><span>1</span><p>Abre este enlace en <strong>Chrome</strong> o <strong>Edge</strong> en tu celular Android.</p></div>
        <div class="pwa-step"><span>2</span><p>Toca el menú de <strong>3 puntos (⋮)</strong> en la esquina superior derecha.</p></div>
        <div class="pwa-step"><span>3</span><p>Selecciona <strong>“Instalar aplicación”</strong> o <strong>“Agregar a pantalla de inicio”</strong>.</p></div>
      </div>
    `;
  }

  function render() {
    const statusBadge = installed
      ? '<span class="pwa-pill ok">✅ Instalada como App</span>'
      : '<span class="pwa-pill ready">📲 Lista para instalar</span>';
    const offlineBadge = swReady
      ? '<span class="pwa-pill ok">📶 Offline listo</span>'
      : '<span class="pwa-pill">📶 Caché offline</span>';

    card.innerHTML = `
      <div class="sheet-handle"></div>
      <div class="sheet-header">
        <div>
          <div class="sheet-title">📲 Instalar App · Celular y iPad</div>
          <div class="sheet-sub">Pantalla completa, ícono propio y juego sin conexión</div>
        </div>
        <button id="pwaCloseBtn" class="sheet-close" type="button" aria-label="Cerrar guía de instalación">✕</button>
      </div>

      <div class="pwa-hero">
        <img class="pwa-app-icon" src="/icons/icon-192.png" alt="Ícono de Vida en Kennedy 3D" width="60" height="60" />
        <div class="pwa-hero-info">
          <strong>Vida en Kennedy · Juego 3D</strong>
          <span>Barrio Techo y Localidad 8 · Bogotá</span>
          <div class="pwa-badges">${statusBadge}${offlineBadge}</div>
        </div>
      </div>

      <div class="sheet-tabs" role="tablist">
        <button type="button" data-ptab="android" class="sheet-tab${activeTab === 'android' ? ' active' : ''}">📱 Android</button>
        <button type="button" data-ptab="iphone" class="sheet-tab${activeTab === 'iphone' ? ' active' : ''}">📱 iPhone</button>
        <button type="button" data-ptab="ipad" class="sheet-tab${activeTab === 'ipad' ? ' active' : ''}">📲 iPad</button>
      </div>

      ${renderSteps(activeTab)}

      <div class="block-info-actions" style="margin-top:12px;">
        <button id="pwaCopyUrlBtn" type="button" class="action-btn secondary">🔗 Copiar enlace</button>
        <button id="pwaDoneBtn" type="button" class="action-btn primary">Entendido</button>
      </div>
    `;

    card.querySelector('#pwaCloseBtn').onclick = close;
    card.querySelector('#pwaDoneBtn').onclick = close;
    card.querySelectorAll('[data-ptab]').forEach((btn) => {
      btn.onclick = () => {
        activeTab = btn.dataset.ptab;
        onSound?.(580);
        render();
      };
    });

    const nativeBtn = card.querySelector('#pwaNativeInstallBtn');
    if (nativeBtn) {
      nativeBtn.onclick = () => {
        triggerNativeInstall();
      };
    }

    card.querySelector('#pwaCopyUrlBtn').onclick = async () => {
      const url = window.location.origin;
      try {
        await navigator.clipboard.writeText(url);
        onSound?.(760);
        onToast?.('🔗 Enlace copiado para abrir en tu celular o iPad');
      } catch {
        onToast?.(`Enlace: ${url}`);
      }
    };
  }

  function open(preferredTab = null) {
    if (preferredTab) activeTab = preferredTab;
    render();
    backdrop.classList.remove('hidden');
    onSound?.(640);
  }

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
          onToast?.('⛶ Pantalla completa activada');
          return true;
        }
        onToast?.('En iPhone y iPad, instálala en pantalla de inicio desde Safari para pantalla completa.');
        open(detectDevicePlatform());
        return false;
      }
      await document.exitFullscreen();
      onToast?.('Saliste de pantalla completa');
      return false;
    } catch {
      onToast?.('Usa “Agregar a pantalla de inicio” en Safari para pantalla completa.');
      return false;
    }
  }

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  return {
    open,
    close,
    triggerNativeInstall,
    toggleFullscreen,
    isStandalone: () => installed,
    canPrompt: () => Boolean(deferredPrompt),
    getPlatform: detectDevicePlatform,
  };
}
