export interface ScrollLockMetrics {
  gutterWidthPx: number;
  needsCompensation: boolean;
  compensationPx: number;
}

/**
 * Computes exact horizontal compensation needed when locking root document scroll.
 *
 * When CSS `scrollbar-gutter: stable` preserves the scrollbar lane after applying
 * `overflow: hidden`, `afterClientWidth` equals `beforeClientWidth` so compensation
 * stays 0px (preventing double-padding). On browsers that collapse the scrollbar
 * lane under `overflow: hidden`, returns the exact collapsed pixel delta so neither
 * page content nor fixed HUD controls shift horizontally.
 */
export function computeScrollLockCompensation(
  beforeClientWidth: number,
  afterClientWidth: number,
  windowInnerWidth: number
): ScrollLockMetrics {
  const safeInner = Number.isFinite(windowInnerWidth) ? Math.max(0, windowInnerWidth) : 0;
  const safeBefore = Number.isFinite(beforeClientWidth) ? Math.max(0, beforeClientWidth) : 0;
  const safeAfter = Number.isFinite(afterClientWidth) ? Math.max(0, afterClientWidth) : 0;

  const gutterWidthPx = Math.max(0, Math.round(safeInner - safeBefore));
  const rawShift = Math.max(0, Math.round(safeAfter - safeBefore));

  // Clamp compensation to the measured pre-lock scrollbar width to ignore unrelated viewport resizes
  const compensationPx = gutterWidthPx > 0 ? Math.min(rawShift, gutterWidthPx) : rawShift;

  return {
    gutterWidthPx,
    needsCompensation: compensationPx > 0,
    compensationPx,
  };
}
