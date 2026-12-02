export const BOOT_LOADER_MIN_MS = 460;
export const BOOT_LOADER_REDUCED_MIN_MS = 180;
export const BOOT_LOADER_MAX_MS = 1800;

export interface BootLoaderOptions {
  skip: boolean;
  holdPreview: boolean;
  minDisplayMs: number;
  maxDisplayMs: number;
}

export interface BootProgressSnapshot {
  progress: number;
  canDismiss: boolean;
}

/**
 * Resolves initial boot loader behavior from URL query flags and motion preferences.
 * - `?autostart=1` or `?skipLoader=1` bypasses the boot overlay immediately.
 * - `?loader=1` holds the overlay in active preview mode for deterministic inspection.
 */
export function resolveBootLoaderOptions(
  search: string,
  reducedMotion = false
): BootLoaderOptions {
  const params = new URLSearchParams(search);
  const skip =
    params.get('autostart') === '1' ||
    params.get('skipLoader') === '1' ||
    params.get('skiploader') === '1';
  const holdPreview = !skip && params.get('loader') === '1';

  return {
    skip,
    holdPreview,
    minDisplayMs: reducedMotion ? BOOT_LOADER_REDUCED_MIN_MS : BOOT_LOADER_MIN_MS,
    maxDisplayMs: BOOT_LOADER_MAX_MS,
  };
}

/**
 * Computes monotonic loading progress (0..1) and dismiss readiness without stalling.
 * While waiting for the stage, eases asymptotically toward 0.88; once ready (or max cap reached),
 * completes cleanly to 1.0 and allows dismissal once minimum display time has elapsed.
 */
export function computeBootProgress(
  elapsedMs: number,
  stageReady: boolean,
  minDisplayMs = BOOT_LOADER_MIN_MS,
  maxDisplayMs = BOOT_LOADER_MAX_MS
): BootProgressSnapshot {
  const safeElapsed = Math.max(0, Number.isFinite(elapsedMs) ? elapsedMs : 0);
  const safeMin = Math.max(0, minDisplayMs);
  const safeMax = Math.max(safeMin, maxDisplayMs);

  const timedOut = safeElapsed >= safeMax;
  const ready = stageReady || timedOut;
  const canDismiss = timedOut || (stageReady && safeElapsed >= safeMin);

  if (canDismiss) {
    return { progress: 1, canDismiss: true };
  }

  if (ready) {
    const ratio = safeMin > 0 ? Math.min(1, safeElapsed / safeMin) : 1;
    const eased = 0.25 + 0.75 * (1 - Math.pow(1 - ratio, 2));
    return { progress: Math.min(0.99, eased), canDismiss: false };
  }

  // Smooth asymptotic rise up to 88% while fonts/WebGL initialize
  const normalized = Math.min(1, safeElapsed / Math.max(1, safeMax));
  const asymptotic = 0.88 * (1 - Math.exp(-3.1 * normalized));
  return {
    progress: Math.max(0.06, Math.min(0.88, asymptotic)),
    canDismiss: false,
  };
}
