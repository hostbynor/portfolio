export const AWARD_CURSOR_WIDTH = 240;
export const AWARD_CURSOR_HEIGHT = 180;
export const AWARD_CURSOR_MARGIN = 12;

export interface AwardCursorPosition {
  x: number;
  y: number;
}

/**
 * Pure geometry helper that centers the event photograph directly over the pointer
 * (so the mouse cursor transforms into the event photo) while keeping it gently inside the viewport.
 */
export function computeAwardCursorPosition(
  pointerX: number,
  pointerY: number,
  cardWidth = AWARD_CURSOR_WIDTH,
  cardHeight = AWARD_CURSOR_HEIGHT,
  viewportWidth = 1440,
  viewportHeight = 900,
  margin = AWARD_CURSOR_MARGIN
): AwardCursorPosition {
  const safeW = Math.max(cardWidth + margin * 2, viewportWidth);
  const safeH = Math.max(cardHeight + margin * 2, viewportHeight);

  const rawX = pointerX - cardWidth / 2;
  const rawY = pointerY - cardHeight / 2;

  const x = Math.min(safeW - cardWidth - margin, Math.max(margin, rawX));
  const y = Math.min(safeH - cardHeight - margin, Math.max(margin, rawY));

  return { x, y };
}

/**
 * Computes a subtle analog-print velocity tilt (in degrees) from horizontal pointer delta.
 */
export function computeAwardCursorTilt(deltaX: number): number {
  if (!Number.isFinite(deltaX)) return 0;
  return Math.max(-5.5, Math.min(5.5, deltaX * 0.22));
}

export interface AwardRowBounds {
  id: string;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/**
 * Resolves which award row contains the viewport point (pointerX, pointerY).
 * Uses inclusive bounds so 1px row dividers never cause hover dropouts while scrolling.
 */
export function findAwardIdAtPoint(
  pointerX: number,
  pointerY: number,
  rows: readonly AwardRowBounds[]
): string | null {
  if (!Number.isFinite(pointerX) || !Number.isFinite(pointerY)) return null;
  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    if (
      row.right > row.left &&
      row.bottom > row.top &&
      pointerX >= row.left &&
      pointerX <= row.right &&
      pointerY >= row.top &&
      pointerY <= row.bottom
    ) {
      return row.id;
    }
  }
  return null;
}
