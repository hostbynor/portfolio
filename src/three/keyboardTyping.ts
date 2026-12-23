export type AnimatedKeyId =
  | 'D'
  | 'E'
  | 'F'
  | 'J'
  | 'K'
  | 'L'
  | 'R'
  | 'Space'
  | 'Enter';

export const ANIMATED_KEYBOARD_KEYS: readonly AnimatedKeyId[] = [
  'D',
  'E',
  'F',
  'J',
  'K',
  'L',
  'R',
  'Space',
  'Enter',
];

export interface KeyStrikeEvent {
  key: AnimatedKeyId;
  /** Onset time (seconds) calibrated directly to transient peaks in /sounds/keyboard.mp3 */
  timeSec: number;
  /** Relative strike strength (0..1) derived from audio peak amplitude */
  intensity: number;
  /** Total mechanical press + spring-return window (seconds) */
  durationSec: number;
}

/**
 * Exact 9-stroke rhythmic timing map extracted from /public/sounds/keyboard.mp3 (0.720s).
 * Measured audio peaks:
 *   0.052s (0.655), 0.092s (0.442), 0.225s (0.350), 0.313s (0.101),
 *   0.349s (0.633), 0.435s/0.449s (0.172), 0.495s (0.132),
 *   0.569s/0.579s (0.309), 0.649s (0.197).
 */
export const KEYBOARD_STRIKE_EVENTS: readonly KeyStrikeEvent[] = [
  { key: 'D', timeSec: 0.044, intensity: 1.0, durationSec: 0.088 },
  { key: 'J', timeSec: 0.080, intensity: 0.86, durationSec: 0.088 },
  { key: 'E', timeSec: 0.214, intensity: 0.8, durationSec: 0.094 },
  { key: 'L', timeSec: 0.301, intensity: 0.6, durationSec: 0.078 },
  { key: 'Space', timeSec: 0.340, intensity: 1.0, durationSec: 0.106 },
  { key: 'F', timeSec: 0.433, intensity: 0.7, durationSec: 0.086 },
  { key: 'K', timeSec: 0.491, intensity: 0.66, durationSec: 0.082 },
  { key: 'R', timeSec: 0.563, intensity: 0.84, durationSec: 0.09 },
  { key: 'Enter', timeSec: 0.641, intensity: 0.92, durationSec: 0.115 },
];

export const KEYBOARD_TYPING_DURATION = 0.78;
export const MAX_KEY_TRAVEL_Y = 0.0048;

/**
 * Asymmetric mechanical keycap travel curve (0 = resting, 1 = bottomed out):
 * - Fast snap down during first 22% of stroke (bottoms out right on audio peak ~12-20ms after onset)
 * - Crisp brief bottom-out hold (22%..34%)
 * - Smooth spring return (34%..100%)
 */
export function evaluateMechanicalKeyCurve(localSec: number, durationSec: number): number {
  if (localSec <= 0 || localSec >= durationSec || durationSec <= 0) return 0;
  const u = localSec / durationSec;
  if (u < 0.22) {
    const t = u / 0.22;
    return 1 - (1 - t) * (1 - t);
  }
  if (u < 0.34) {
    return 1;
  }
  const r = (u - 0.34) / 0.66;
  return (1 - r) * (1 - r) * (1 + 0.5 * r);
}

export interface KeyboardTypingFrame {
  active: boolean;
  /** Map from AnimatedKeyId to downward Y displacement in scene units (>= 0) */
  keyDrops: Record<AnimatedKeyId, number>;
  /** Combined chassis micro-impact impulse (0..1) for subtle tactile board bounce */
  chassisImpulse: number;
}

export function sampleKeyboardTyping(elapsedSec: number): KeyboardTypingFrame {
  const keyDrops: Record<AnimatedKeyId, number> = {
    D: 0,
    E: 0,
    F: 0,
    J: 0,
    K: 0,
    L: 0,
    R: 0,
    Space: 0,
    Enter: 0,
  };

  if (elapsedSec < 0 || elapsedSec >= KEYBOARD_TYPING_DURATION) {
    return { active: false, keyDrops, chassisImpulse: 0 };
  }

  let chassisImpulse = 0;

  for (const evt of KEYBOARD_STRIKE_EVENTS) {
    const local = elapsedSec - evt.timeSec;
    if (local <= 0 || local >= evt.durationSec) continue;
    const curve = evaluateMechanicalKeyCurve(local, evt.durationSec);
    const drop = MAX_KEY_TRAVEL_Y * (0.72 + 0.28 * evt.intensity) * curve;
    if (drop > keyDrops[evt.key]) {
      keyDrops[evt.key] = drop;
    }
    const impact = curve * evt.intensity;
    if (impact > chassisImpulse) {
      chassisImpulse = impact;
    }
  }

  return { active: true, keyDrops, chassisImpulse };
}
