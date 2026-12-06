import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canContainerScrollInDirection,
  computeNextInertiaTarget,
  normalizeWheelDelta,
  stepScrollInertia,
} from './scrollInertia';

test('normalizeWheelDelta scales pixel, line, and page modes and clamps spikes', () => {
  assert.equal(normalizeWheelDelta(0, 0, 900), 0);
  assert.equal(Number(normalizeWheelDelta(100, 0, 900, 1.08).toFixed(2)), 108);
  assert.equal(Number(normalizeWheelDelta(3, 1, 900, 1).toFixed(2)), 84);
  assert.equal(normalizeWheelDelta(1, 2, 1000, 1), 280); // clamped to MAX_SINGLE_WHEEL_DELTA_PX
  assert.equal(normalizeWheelDelta(-999, 0, 900, 1), -280);
});

test('computeNextInertiaTarget clamps to [0, maxScroll] and flags boundaries', () => {
  const mid = computeNextInertiaTarget(200, 120, 2000);
  assert.equal(mid.nextTargetY, 320);
  assert.equal(mid.atBoundary, false);

  const topStop = computeNextInertiaTarget(0, -100, 2000);
  assert.equal(topStop.nextTargetY, 0);
  assert.equal(topStop.atBoundary, true);

  const bottomStop = computeNextInertiaTarget(2000, 100, 2000);
  assert.equal(bottomStop.nextTargetY, 2000);
  assert.equal(bottomStop.atBoundary, true);
});

test('stepScrollInertia is frame-rate independent between 60Hz and 120Hz', () => {
  let y60 = 0;
  for (let i = 0; i < 12; i++) {
    y60 = stepScrollInertia(y60, 300, 1 / 60, 9.5).nextY;
  }

  let y120 = 0;
  for (let i = 0; i < 24; i++) {
    y120 = stepScrollInertia(y120, 300, 1 / 120, 9.5).nextY;
  }

  assert.ok(Math.abs(y60 - y120) < 0.01, `expected parity: ${y60} vs ${y120}`);
  assert.ok(y60 > 240 && y60 < 270, `expected responsive glide at 200ms: ${y60}`);

  const settled = stepScrollInertia(299.8, 300, 1 / 60, 9.5, 0.35);
  assert.equal(settled.settled, true);
  assert.equal(settled.nextY, 300);
});

test('canContainerScrollInDirection respects container top and bottom edges', () => {
  assert.equal(canContainerScrollInDirection(0, 500, 500, 40), false);
  assert.equal(canContainerScrollInDirection(0, 1000, 500, 40), true);
  assert.equal(canContainerScrollInDirection(0, 1000, 500, -40), false);
  assert.equal(canContainerScrollInDirection(500, 1000, 500, 40), false);
  assert.equal(canContainerScrollInDirection(500, 1000, 500, -40), true);
});
