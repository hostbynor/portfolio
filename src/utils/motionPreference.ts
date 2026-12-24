export const MOTION_STORAGE_KEY = 'portfolio-motion';

export type MotionOverride = 'system' | 'full';

export function readMotionOverride(): MotionOverride {
  if (typeof window === 'undefined') return 'system';
  try {
    return window.localStorage.getItem(MOTION_STORAGE_KEY) === 'full' ? 'full' : 'system';
  } catch {
    return 'system';
  }
}

export function writeMotionOverride(mode: MotionOverride): void {
  if (typeof window === 'undefined') return;
  try {
    if (mode === 'full') {
      window.localStorage.setItem(MOTION_STORAGE_KEY, 'full');
    } else {
      window.localStorage.removeItem(MOTION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors inside sandboxed iframes or private mode
  }
}

export function resolveEffectiveReducedMotion(
  osPrefersReduced: boolean,
  override: MotionOverride,
): boolean {
  return osPrefersReduced && override !== 'full';
}
