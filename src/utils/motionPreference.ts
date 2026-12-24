export type MotionOverride = 'system' | 'full';

export function resolveEffectiveReducedMotion(
  osPrefersReduced: boolean,
  override: MotionOverride,
): boolean {
  return osPrefersReduced && override !== 'full';
}
