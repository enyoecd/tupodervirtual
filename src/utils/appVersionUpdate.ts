declare const __APP_BUILD_ID__: string;

const RELOAD_BUILD_STORAGE_KEY = 'tpv_reloaded_build_id';
const CHUNK_RELOAD_AT_KEY = 'tpv_chunk_reload_at';

let swRegistrationRef: ServiceWorkerRegistration | null = null;
let refreshing = false;
let hasPendingUpdateReload = false;
let pendingBuildId: string | undefined;
let deferredWatcherAttached = false;
let deferredSettleTimer: ReturnType<typeof setTimeout> | null = null;
let inFlightVersionCheck: Promise<boolean> | null = null;
let lastVersionCheckAt = 0;

function isRunningInIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function setRegisteredServiceWorker(reg: ServiceWorkerRegistration | null): void {
  swRegistrationRef = reg;
}

function hasActiveBlockingEditor(): boolean {
  if (typeof document === 'undefined') return false;
  if (document.querySelector('[aria-modal="true"], [role="dialog"]')) {
    return true;
  }
  const active = document.activeElement;
  if (active instanceof HTMLElement) {
    if (active.isContentEditable) return true;
    const tag = active.tagName;
    if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (tag === 'INPUT') {
      const type = ((active as HTMLInputElement).type || 'text').toLowerCase();
      if (!['button', 'submit', 'reset', 'checkbox', 'radio'].includes(type)) {
        return true;
      }
    }
  }
  return false;
}

function clearDeferredTimer() {
  if (deferredSettleTimer !== null) {
    clearTimeout(deferredSettleTimer);
    deferredSettleTimer = null;
  }
}

function scheduleDeferredCheck(delayMs = 500) {
  if (!hasPendingUpdateReload || refreshing) return;
  clearDeferredTimer();
  deferredSettleTimer = setTimeout(() => {
    deferredSettleTimer = null;
    if (!hasPendingUpdateReload || refreshing) return;
    if (!hasActiveBlockingEditor()) {
      void executeReloadNow(pendingBuildId);
    }
  }, delayMs);
}

function ensureDeferredReloadWatcher() {
  if (deferredWatcherAttached || typeof window === 'undefined') return;
  deferredWatcherAttached = true;

  document.addEventListener(
    'focusout',
    () => {
      if (!hasPendingUpdateReload || refreshing) return;
      scheduleDeferredCheck(500);
    },
    true
  );

  window.addEventListener('pointerup', () => {
    if (!hasPendingUpdateReload || refreshing) return;
    scheduleDeferredCheck(500);
  });
}

async function executeReloadNow(targetBuildId?: string): Promise<boolean> {
  if (refreshing || typeof window === 'undefined') return false;

  if (targetBuildId) {
    try {
      if (sessionStorage.getItem(RELOAD_BUILD_STORAGE_KEY) === targetBuildId) {
        hasPendingUpdateReload = false;
        pendingBuildId = undefined;
        return false;
      }
      sessionStorage.setItem(RELOAD_BUILD_STORAGE_KEY, targetBuildId);
    } catch {
      // Ignorar si sessionStorage está restringido
    }
  }

  refreshing = true;
  hasPendingUpdateReload = false;
  clearDeferredTimer();

  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
    }
  } catch {
    // Ignorar errores al limpiar caché
  }

  window.location.reload();
  return true;
}

export async function applyAppUpdateReload(targetBuildId?: string): Promise<boolean> {
  if (refreshing || typeof window === 'undefined') return false;

  if (targetBuildId) {
    try {
      if (sessionStorage.getItem(RELOAD_BUILD_STORAGE_KEY) === targetBuildId) {
        return false;
      }
    } catch {
      // Ignorar
    }
  }

  if (hasActiveBlockingEditor()) {
    hasPendingUpdateReload = true;
    if (targetBuildId) pendingBuildId = targetBuildId;
    ensureDeferredReloadWatcher();
    return false;
  }

  return executeReloadNow(targetBuildId ?? pendingBuildId);
}

export async function checkServerBuildVersion(): Promise<boolean> {
  if (typeof window === 'undefined' || !import.meta.env.PROD || isRunningInIframe()) {
    return false;
  }
  if (inFlightVersionCheck) return inFlightVersionCheck;

  const runCheck = async (): Promise<boolean> => {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutHandle = setTimeout(() => controller?.abort(), 4000);

    try {
      if (swRegistrationRef) {
        await swRegistrationRef.update().catch(() => undefined);
      }

      const res = await fetch(`/version.json?t=${Date.now()}`, {
        cache: 'no-store',
        signal: controller?.signal,
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
        },
      });
      if (!res.ok) return false;
      const data = (await res.json()) as { buildId?: string };
      if (
        data?.buildId &&
        typeof __APP_BUILD_ID__ !== 'undefined' &&
        data.buildId !== __APP_BUILD_ID__
      ) {
        return await applyAppUpdateReload(data.buildId);
      }
      return false;
    } catch {
      return false;
    } finally {
      clearTimeout(timeoutHandle);
    }
  };

  const promise = runCheck().finally(() => {
    if (inFlightVersionCheck === promise) inFlightVersionCheck = null;
  });
  inFlightVersionCheck = promise;
  return promise;
}

function attemptSafeChunkReload() {
  if (typeof window === 'undefined') return;
  try {
    const last = Number(sessionStorage.getItem(CHUNK_RELOAD_AT_KEY) || '0');
    if (Date.now() - last < 30_000) return;
    sessionStorage.setItem(CHUNK_RELOAD_AT_KEY, String(Date.now()));
  } catch {
    // Ignorar
  }
  window.location.reload();
}

export function initAppVersionAutoUpdate(): void {
  if (typeof window === 'undefined') return;

  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    attemptSafeChunkReload();
  });

  if (!import.meta.env.PROD || isRunningInIframe()) return;

  lastVersionCheckAt = Date.now();

  const maybeCheck = (force = false) => {
    if (document.visibilityState === 'hidden') return;
    const now = Date.now();
    if (force || now - lastVersionCheckAt > 60_000) {
      lastVersionCheckAt = now;
      void checkServerBuildVersion();
    }
  };

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') maybeCheck(false);
  });
  window.addEventListener('focus', () => maybeCheck(false));
  window.addEventListener('pageshow', (e) => maybeCheck(Boolean(e.persisted)));
  window.addEventListener('online', () => maybeCheck(true));

  if ('serviceWorker' in navigator) {
    let hasActiveController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hasActiveController) {
        hasActiveController = true;
        return;
      }
      void applyAppUpdateReload();
    });
  }

  window.addEventListener('load', () => {
    window.setTimeout(() => {
      void checkServerBuildVersion();
    }, 1500);
  });
}
