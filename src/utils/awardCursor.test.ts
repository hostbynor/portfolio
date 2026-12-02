import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AWARD_CURSOR_HEIGHT,
  AWARD_CURSOR_MARGIN,
  AWARD_CURSOR_WIDTH,
  computeAwardCursorPosition,
  computeAwardCursorTilt,
  findAwardIdAtPoint,
} from './awardCursor.ts';

test('computeAwardCursorPosition centers the event photo on the pointer and clamps inside viewport margins', () => {
  const centered = computeAwardCursorPosition(720, 450, 240, 180, 1440, 900);
  assert.deepEqual(centered, { x: 600, y: 360 });

  // Clamps at top-left edge
  const topLeft = computeAwardCursorPosition(20, 15, 240, 180, 1440, 900);
  assert.deepEqual(topLeft, {
    x: AWARD_CURSOR_MARGIN,
    y: AWARD_CURSOR_MARGIN,
  });

  // Clamps at bottom-right edge
  const bottomRight = computeAwardCursorPosition(1430, 895, 240, 180, 1440, 900);
  assert.deepEqual(bottomRight, {
    x: 1440 - AWARD_CURSOR_WIDTH - AWARD_CURSOR_MARGIN,
    y: 900 - AWARD_CURSOR_HEIGHT - AWARD_CURSOR_MARGIN,
  });
});

test('computeAwardCursorTilt produces subtle bounded tilt from pointer horizontal motion', () => {
  assert.equal(computeAwardCursorTilt(0), 0);
  assert.equal(computeAwardCursorTilt(Number.NaN), 0);
  assert.ok(computeAwardCursorTilt(10) > 0 && computeAwardCursorTilt(10) <= 5.5);
  assert.ok(computeAwardCursorTilt(-10) < 0 && computeAwardCursorTilt(-10) >= -5.5);
  assert.equal(computeAwardCursorTilt(100), 5.5);
  assert.equal(computeAwardCursorTilt(-100), -5.5);
});

test('findAwardIdAtPoint resolves rows seamlessly during scroll and across row borders', () => {
  const baseRows = [
    { id: 'aw-1', left: 500, right: 1100, top: 200, bottom: 320 },
    { id: 'aw-2', left: 500, right: 1100, top: 320, bottom: 440 },
    { id: 'aw-3', left: 500, right: 1100, top: 440, bottom: 560 },
  ];

  // Pointer inside row 1
  assert.equal(findAwardIdAtPoint(780, 260, baseRows), 'aw-1');

  // Exact shared border between row 1 and row 2 must not drop hover
  assert.equal(findAwardIdAtPoint(780, 320, baseRows), 'aw-1');

  // Simulate scrolling down by 140px while pointer stays fixed at (780, 260)
  const scrolledRows = baseRows.map((r) => ({
    ...r,
    top: r.top - 140,
    bottom: r.bottom - 140,
  }));
  assert.equal(findAwardIdAtPoint(780, 260, scrolledRows), 'aw-2');

  // Scroll past all rows -> null
  const scrolledPast = baseRows.map((r) => ({
    ...r,
    top: r.top - 500,
    bottom: r.bottom - 500,
  }));
  assert.equal(findAwardIdAtPoint(780, 260, scrolledPast), null);

  // Outside horizontal bounds or non-finite coords -> null
  assert.equal(findAwardIdAtPoint(100, 260, baseRows), null);
  assert.equal(findAwardIdAtPoint(Number.NaN, 260, baseRows), null);
});
