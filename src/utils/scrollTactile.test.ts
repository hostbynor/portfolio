import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildVibrationKeyframes,
  detectActiveSnapIndex,
  detectBoundaryHit,
  shouldEmitTactileImpulse,
} from './scrollTactile.ts';

test('detectBoundaryHit detects bottom and top physical end-stops accurately', () => {
  assert.equal(
    detectBoundaryHit({
      scrollY: 4000,
      maxScroll: 4000,
      deltaY: 40,
      wasAtTop: false,
      wasAtBottom: false,
    }),
    'boundary-bottom'
  );

  // Pushing downward while already at bottom also registers resistance
  assert.equal(
    detectBoundaryHit({
      scrollY: 4000,
      maxScroll: 4000,
      deltaY: 120,
      wasAtTop: false,
      wasAtBottom: true,
    }),
    'boundary-bottom'
  );

  // Scrolling upward away from bottom does not re-trigger bottom stop
  assert.equal(
    detectBoundaryHit({
      scrollY: 3999,
      maxScroll: 4000,
      deltaY: -60,
      wasAtTop: false,
      wasAtBottom: true,
    }),
    null
  );

  // Arriving at or pushing against top stop
  assert.equal(
    detectBoundaryHit({
      scrollY: 0,
      maxScroll: 4000,
      deltaY: -80,
      wasAtTop: true,
      wasAtBottom: false,
    }),
    'boundary-top'
  );

  // Non-scrollable short page never triggers boundary hit
  assert.equal(
    detectBoundaryHit({
      scrollY: 0,
      maxScroll: 0,
      deltaY: 100,
      wasAtTop: true,
      wasAtBottom: true,
    }),
    null
  );
});

test('detectActiveSnapIndex tracks section crossings deterministically with hysteresis deadband', () => {
  const tops = [-900, -120, 420, 1200];
  assert.equal(detectActiveSnapIndex(tops, 240), 1);
  assert.equal(detectActiveSnapIndex([20, 800, 1600], 240), 0);
  assert.equal(detectActiveSnapIndex([-2400, -1500, -600, 100], 240), 3);
  assert.equal(detectActiveSnapIndex([], 240), -1);

  // Hysteresis prevents rapid toggling when hovering right around the referenceLine (240px)
  assert.equal(detectActiveSnapIndex([-500, 225, 1100], 240, 0, 44), 0);
  assert.equal(detectActiveSnapIndex([-500, 190, 1100], 240, 0, 44), 1);
  assert.equal(detectActiveSnapIndex([-500, 260, 1100], 240, 1, 44), 1);
  assert.equal(detectActiveSnapIndex([-500, 290, 1100], 240, 1, 44), 0);
});

test('shouldEmitTactileImpulse respects cooldown window', () => {
  assert.equal(shouldEmitTactileImpulse(0, 100, 260), true);
  assert.equal(shouldEmitTactileImpulse(100, 250, 260), false);
  assert.equal(shouldEmitTactileImpulse(100, 360, 260), true);
});

test('buildVibrationKeyframes returns subtle damped impulses that start and finish at exact rest', () => {
  const snapDown = buildVibrationKeyframes('snap', 1, 1);
  assert.equal(snapDown.y[0], 0);
  assert.equal(snapDown.y[snapDown.y.length - 1], 0);
  assert.equal(snapDown.x[0], 0);
  assert.equal(snapDown.x[snapDown.x.length - 1], 0);
  assert.equal(snapDown.scaleY[0], 1);
  assert.equal(snapDown.scaleY[snapDown.scaleY.length - 1], 1);
  assert.ok(snapDown.y[1] > 0 && snapDown.y[1] <= 3.5);
  assert.ok(snapDown.y[2] < 0);

  const bottom = buildVibrationKeyframes('boundary-bottom', 1, 1);
  assert.equal(bottom.originY, 'bottom');
  assert.equal(bottom.y[0], 0);
  assert.equal(bottom.y[bottom.y.length - 1], 0);
  assert.ok(bottom.y[1] < 0 && Math.abs(bottom.y[1]) <= 9);
  assert.ok(bottom.y[2] > 0);
  assert.ok(Math.abs(bottom.y[3]) < Math.abs(bottom.y[2]));

  const top = buildVibrationKeyframes('boundary-top', -1, 1);
  assert.equal(top.originY, 'top');
  assert.ok(top.y[1] > 0);
  assert.equal(top.y[top.y.length - 1], 0);
});
