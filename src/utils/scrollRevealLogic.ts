/**
 * Pure hysteresis visibility state machine for repeatable scroll-reveal animations.
 *
 * Why hysteresis matters:
 * An element that enters and exits at the same threshold (or observes its own translated box)
 * will oscillate endlessly when held near the viewport edge.
 * By observing an UNTRANSFORMED outer sentinel and requiring full viewport exit
 * (`isIntersecting === false`) before resetting visibility, headings and cards stay 100%
 * rock-solid while on screen and still smoothly replay their entrance whenever scrolled back into view.
 */
export function computeNextRevealVisibility(
  wasVisible: boolean,
  isIntersecting: boolean,
  intersectionRatio: number,
  visiblePixels = 0,
  enterRatio = 0.08,
  enterPixels = 28
): boolean {
  if (!wasVisible) {
    return (
      isIntersecting &&
      (intersectionRatio >= enterRatio || visiblePixels >= enterPixels)
    );
  }

  // Stay stably revealed until the untransformed outer sentinel completely leaves the viewport
  return isIntersecting;
}
