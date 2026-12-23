export type WorkspaceView = 'overview' | 'monitor' | 'papers' | 'frame' | 'disk';

export const DESKTOP_WIDTH = 800;
export const DESKTOP_HEIGHT = 672;
export const MONITOR_SNAP_THRESHOLD = 0.52;
export const MONITOR_EXIT_THRESHOLD = 0.88;
export const INTRO_DURATION_MS = 3300;
export const INTRO_LIGHT_MS = 900;
export const INTRO_CAMERA_DELAY_MS = 1500;
export const INTRO_CAMERA_DURATION_MS = 1800;

export function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

export function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export interface RevealState {
  lightProgress: number;
  floorScale: number;
  cameraMultiplier: number;
  hintReady: boolean;
  done: boolean;
}

/**
 * 3.3s intro sequence:
 * 0..900ms: light ramps to 1, floor blooms to 52%
 * 1500..3300ms: camera glides from 1.9x -> 1.0x distance, floor completes to 100%, top hint appears at 1500ms
 */
export function computeRevealState(
  elapsedMs: number,
  reducedMotion = false,
): RevealState {
  if (reducedMotion || elapsedMs >= INTRO_DURATION_MS) {
    return {
      lightProgress: 1,
      floorScale: 1,
      cameraMultiplier: 1,
      hintReady: true,
      done: true,
    };
  }
  const t = Math.max(0, elapsedMs);
  const o = easeOutCubic(Math.min(1, t / INTRO_LIGHT_MS));
  const a = easeOutCubic(
    Math.max(0, Math.min(1, (t - INTRO_CAMERA_DELAY_MS) / INTRO_CAMERA_DURATION_MS)),
  );
  return {
    lightProgress: o,
    floorScale: Math.max(0.001, 0.52 * o + 0.48 * a),
    cameraMultiplier: 1.9 - (1.9 - 1) * a,
    hintReady: t >= INTRO_CAMERA_DELAY_MS,
    done: false,
  };
}

/**
 * Exponential damping step during scroll-to-monitor flight.
 */
export function dampScrollProgress(
  current: number,
  target: number,
  dtSec: number,
  reducedMotion = false,
): number {
  const diff = target - current;
  if (reducedMotion || Math.abs(diff) <= 5e-5) return target;
  const clampedDt = Math.min(0.05, Math.max(0, dtSec));
  const speed = target === 1 || target === 0 ? 3.0 : 4.5;
  const next = current + diff * (1 - Math.exp(-speed * clampedDt));
  return Math.abs(target - next) < 5e-5 ? target : next;
}

/**
 * LookAt & camera-up blend weights along the CatmullRom scroll curve (0 -> 0.52 -> 1).
 */
export function computeScrollLookBlend(progress: number): {
  targetLerp: number;
  upLerp: number;
  lampBeamFactor: number;
  screenGlowIntensity: number;
} {
  const p = Math.max(0, Math.min(1, progress));
  const t = p < MONITOR_SNAP_THRESHOLD ? p / MONITOR_SNAP_THRESHOLD : 1;
  const targetLerp = 1 - Math.pow(1 - t, 2.5);
  const upLerp = smoothstep(t);
  const lampBeamFactor = 1 - 0.55 * smoothstep(p / 0.72);
  const screenGlowIntensity = 0.45 + 0.48 * smoothstep(p / 0.65);
  return { targetLerp, upLerp, lampBeamFactor, screenGlowIntensity };
}

export interface ScrollStepResult {
  nextTarget: number;
  shouldExitMonitor: boolean;
  shouldExitFocusView: boolean;
}

/**
 * Mousewheel choreography:
 * - In papers/frame/disk focus view: scrolling up (< -20) exits to overview
 * - In monitor view: scrolling up (< -8) exits back to 3D desk
 * - In overview: accumulates 4e-4 * deltaY; crossing >= 0.52 while scrolling down snaps to 1.0 (monitor dive)
 */
export function stepWheelScroll(
  currentTarget: number,
  deltaY: number,
  deltaMode: number,
  currentView: WorkspaceView,
): ScrollStepResult {
  if (currentView === 'papers' || currentView === 'frame' || currentView === 'disk') {
    return {
      nextTarget: currentTarget,
      shouldExitMonitor: false,
      shouldExitFocusView: deltaY < -20,
    };
  }
  let normalizedDelta = deltaY;
  if (deltaMode === 1) normalizedDelta *= 20;
  else if (deltaMode === 2) normalizedDelta *= 600;

  if (currentView === 'monitor') {
    return {
      nextTarget: currentTarget,
      shouldExitMonitor: normalizedDelta < -8,
      shouldExitFocusView: false,
    };
  }

  let next = Math.max(0, Math.min(1, currentTarget + 0.0004 * normalizedDelta));
  if (normalizedDelta > 0 && next >= MONITOR_SNAP_THRESHOLD && currentTarget < 1) {
    next = 1;
  }
  return {
    nextTarget: next,
    shouldExitMonitor: false,
    shouldExitFocusView: false,
  };
}

/**
 * Paper page-turn hitboxes (Three.js PlaneGeometry UV origin (0,0) is bottom-left).
 */
export function computePaperUvHit(
  u: number,
  v: number,
  activePage: 0 | 1,
): 'next' | 'prev' | null {
  if (activePage === 0) {
    if (u >= 0.62 && u <= 0.96 && v >= 0.02 && v <= 0.17) return 'next';
  } else {
    if (u >= 0.04 && u <= 0.38 && v >= 0.02 && v <= 0.17) return 'prev';
  }
  return null;
}

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

/**
 * Clips a 3D polygon in camera view space against the near plane (z <= -near)
 * using Sutherland-Hodgman so vertices behind the camera never invert screen projection.
 */
export function clipPolygonNearPlane(
  points: readonly Vec3Tuple[],
  near = 0.05,
): Vec3Tuple[] {
  const limit = -Math.abs(near);
  const out: Vec3Tuple[] = [];
  const len = points.length;
  if (len < 3) return out;

  for (let i = 0; i < len; i++) {
    const cur = points[i];
    const prev = points[(i + len - 1) % len];
    const curIn = cur.z <= limit;
    const prevIn = prev.z <= limit;

    if (curIn !== prevIn) {
      const denom = cur.z - prev.z;
      const t = denom === 0 ? 0 : (limit - prev.z) / denom;
      out.push({
        x: prev.x + (cur.x - prev.x) * t,
        y: prev.y + (cur.y - prev.y) * t,
        z: limit,
      });
    }
    if (curIn) {
      out.push(cur);
    }
  }
  return out;
}

/**
 * Converts viewport-space polygon points into a CSS polygon() relative to an element's bounding rect.
 */
export function formatButtonClipPolygon(
  viewportPoints: ReadonlyArray<{ x: number; y: number }>,
  buttonRect: { left: number; top: number },
): string {
  if (viewportPoints.length < 3) {
    return 'polygon(0px 0px, 0px 0px, 0px 0px)';
  }
  const coords = viewportPoints.map(
    (p) => `${(p.x - buttonRect.left).toFixed(1)}px ${(p.y - buttonRect.top).toFixed(1)}px`,
  );
  return `polygon(${coords.join(', ')})`;
}

