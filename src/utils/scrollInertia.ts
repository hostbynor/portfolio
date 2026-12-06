export interface InertiaStepResult {
  nextY: number;
  settled: boolean;
}

export interface InertiaTargetResult {
  nextTargetY: number;
  atBoundary: boolean;
}

export const DEFAULT_WHEEL_MULTIPLIER = 1.08;
export const DEFAULT_INERTIA_DAMPING = 9.5; // Responsive, subtle momentum (~14.6% per 60Hz frame)
export const DEFAULT_SETTLE_THRESHOLD_PX = 0.35;
export const MAX_SINGLE_WHEEL_DELTA_PX = 280;

/**
 * Normalizes WheelEvent deltaY across pixel (0), line (1), and page (2) deltaModes,
 * applies a gentle gain multiplier, and clamps extreme single-event spikes.
 */
export function normalizeWheelDelta(
  deltaY: number,
  deltaMode: number,
  viewportHeight: number,
  multiplier = DEFAULT_WHEEL_MULTIPLIER
): number {
  if (!Number.isFinite(deltaY) || deltaY === 0) return 0;

  let px = deltaY;
  if (deltaMode === 1) {
    // DOM_DELTA_LINE (Firefox mouse wheel)
    px = deltaY * 28;
  } else if (deltaMode === 2) {
    // DOM_DELTA_PAGE
    px = deltaY * Math.max(300, viewportHeight * 0.85);
  }

  const scaled = px * multiplier;
  return Math.max(-MAX_SINGLE_WHEEL_DELTA_PX, Math.min(MAX_SINGLE_WHEEL_DELTA_PX, scaled));
}

/**
 * Advances target scroll position with clamped document boundaries.
 */
export function computeNextInertiaTarget(
  currentTargetY: number,
  deltaPx: number,
  maxScroll: number
): InertiaTargetResult {
  const safeMax = Math.max(0, maxScroll);
  const clampedCurrent = Math.max(0, Math.min(safeMax, currentTargetY));
  const rawNext = clampedCurrent + deltaPx;
  const nextTargetY = Math.max(0, Math.min(safeMax, rawNext));
  const atBoundary =
    (deltaPx < 0 && clampedCurrent <= 0.5) ||
    (deltaPx > 0 && clampedCurrent >= safeMax - 0.5);

  return { nextTargetY, atBoundary };
}

/**
 * Frame-rate independent exponential smoothing step for inertial scroll glide.
 * Yields identical travel curves across 60Hz, 120Hz, and 240Hz displays.
 */
export function stepScrollInertia(
  currentY: number,
  targetY: number,
  dtSec: number,
  damping = DEFAULT_INERTIA_DAMPING,
  settleThresholdPx = DEFAULT_SETTLE_THRESHOLD_PX
): InertiaStepResult {
  const diff = targetY - currentY;
  if (Math.abs(diff) <= settleThresholdPx) {
    return { nextY: targetY, settled: true };
  }

  const safeDt = Math.max(0.001, Math.min(0.05, dtSec));
  const alpha = 1 - Math.exp(-damping * safeDt);
  const nextY = currentY + diff * alpha;

  if (Math.abs(targetY - nextY) <= settleThresholdPx) {
    return { nextY: targetY, settled: true };
  }

  return { nextY, settled: false };
}

/**
 * Pure check determining whether an overflow-scrollable container can still scroll
 * in the direction of the wheel event.
 */
export function canContainerScrollInDirection(
  scrollTop: number,
  scrollHeight: number,
  clientHeight: number,
  deltaY: number
): boolean {
  if (scrollHeight <= clientHeight + 1) return false;
  if (deltaY > 0) {
    return scrollTop + clientHeight < scrollHeight - 1;
  }
  if (deltaY < 0) {
    return scrollTop > 1;
  }
  return false;
}
