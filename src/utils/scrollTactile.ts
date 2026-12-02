export type TactileEventKind = 'snap' | 'boundary-top' | 'boundary-bottom';
export type ScrollDirection = 1 | -1;
export type TactileZone = 'story' | 'archive';

export interface TactileImpulse {
  id: number;
  kind: TactileEventKind;
  direction: ScrollDirection;
  intensity: number;
  timestamp: number;
  zone?: TactileZone;
}

export interface TactileKeyframes {
  y: number[];
  x: number[];
  scaleY: number[];
  times: number[];
  duration: number;
  originY: 'top' | 'center' | 'bottom';
}

export interface BoundaryCheckInput {
  scrollY: number;
  maxScroll: number;
  deltaY: number;
  wasAtTop: boolean;
  wasAtBottom: boolean;
  edgeTolerancePx?: number;
}

export function clampIntensity(intensity: number): number {
  if (!Number.isFinite(intensity)) return 1;
  return Math.max(0.35, Math.min(1.4, intensity));
}

export function shouldEmitTactileImpulse(
  lastTimestamp: number,
  now: number,
  cooldownMs: number
): boolean {
  if (lastTimestamp <= 0) return true;
  return now - lastTimestamp >= cooldownMs;
}

/**
 * Detects whether the user just arrived at or pushed against the top or bottom page stop.
 * Returns null if the document is not scrollable or no boundary resistance occurred.
 */
export function detectBoundaryHit(input: BoundaryCheckInput): TactileEventKind | null {
  const {
    scrollY,
    maxScroll,
    deltaY,
    wasAtTop,
    wasAtBottom,
    edgeTolerancePx = 2,
  } = input;

  if (maxScroll <= 16) return null;

  const atBottom = scrollY >= maxScroll - edgeTolerancePx;
  const atTop = scrollY <= edgeTolerancePx;

  // Trigger on bottom stop when arriving from above or pushing downward against the stop
  if (atBottom && (deltaY > 0 || (!wasAtBottom && deltaY >= 0))) {
    return 'boundary-bottom';
  }

  // Trigger on top stop when arriving from below or pushing upward against the stop
  if (atTop && (deltaY < 0 || (!wasAtTop && deltaY <= 0))) {
    return 'boundary-top';
  }

  return null;
}

/**
 * Finds the active snap section index whose top has crossed the viewport reference line.
 * When `previousIndex` and `hysteresisPx > 0` are supplied, requires scrolling at least
 * `hysteresisPx` past the boundary to switch back/forth, eliminating 1px jitter near section headers.
 */
export function detectActiveSnapIndex(
  sectionTops: number[],
  referenceLinePx: number,
  previousIndex: number | null = null,
  hysteresisPx = 0
): number {
  if (sectionTops.length === 0) return -1;

  let candidate = 0;
  for (let i = 0; i < sectionTops.length; i++) {
    if (sectionTops[i] <= referenceLinePx) {
      candidate = i;
    } else {
      break;
    }
  }

  if (
    previousIndex !== null &&
    hysteresisPx > 0 &&
    previousIndex >= 0 &&
    previousIndex < sectionTops.length &&
    candidate !== previousIndex
  ) {
    if (candidate > previousIndex) {
      // Moving forward: require the new section's top to clear referenceLinePx - hysteresisPx
      if (sectionTops[candidate] > referenceLinePx - hysteresisPx) {
        return previousIndex;
      }
    } else {
      // Moving backward: require the previous section's top to clear referenceLinePx + hysteresisPx
      if (sectionTops[previousIndex] < referenceLinePx + hysteresisPx) {
        return previousIndex;
      }
    }
  }

  return candidate;
}

/**
 * Generates subtle, damped physical vibration and settling keyframes for motion/react.
 * Every sequence starts and terminates at exact rest (0, 0, scaleY 1) so layout never drifts.
 */
export function buildVibrationKeyframes(
  kind: TactileEventKind,
  direction: ScrollDirection,
  rawIntensity = 1
): TactileKeyframes {
  const k = clampIntensity(rawIntensity);

  if (kind === 'boundary-bottom') {
    return {
      y: [0, -6.2 * k, 2.6 * k, -1.1 * k, 0.35 * k, 0],
      x: [0, 0.7 * k, -0.55 * k, 0.25 * k, -0.1 * k, 0],
      scaleY: [1, 1 - 0.0038 * k, 1 + 0.0014 * k, 1 - 0.0005 * k, 1, 1],
      times: [0, 0.2, 0.44, 0.66, 0.84, 1],
      duration: 0.4,
      originY: 'bottom',
    };
  }

  if (kind === 'boundary-top') {
    return {
      y: [0, 5.4 * k, -2.2 * k, 0.9 * k, -0.3 * k, 0],
      x: [0, -0.6 * k, 0.45 * k, -0.2 * k, 0.08 * k, 0],
      scaleY: [1, 1 - 0.0032 * k, 1 + 0.0011 * k, 1 - 0.0004 * k, 1, 1],
      times: [0, 0.2, 0.44, 0.66, 0.84, 1],
      duration: 0.38,
      originY: 'top',
    };
  }

  // Subtle mechanical detent settling impulse when hitting a scroll snap point
  const dir = direction >= 0 ? 1 : -1;
  return {
    y: [0, dir * 2.6 * k, -dir * 1.15 * k, dir * 0.45 * k, 0],
    x: [0, 0.55 * k, -0.35 * k, 0.12 * k, 0],
    scaleY: [1, 1 - 0.0014 * k, 1 + 0.0006 * k, 1, 1],
    times: [0, 0.24, 0.54, 0.78, 1],
    duration: 0.28,
    originY: 'center',
  };
}
