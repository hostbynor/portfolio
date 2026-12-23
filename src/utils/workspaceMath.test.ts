import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clipPolygonNearPlane,
  computePaperUvHit,
  computeRevealState,
  computeScrollLookBlend,
  dampScrollProgress,
  formatButtonClipPolygon,
  MONITOR_SNAP_THRESHOLD,
  stepWheelScroll,
} from './workspaceMath';

test('computeRevealState completes immediately when reducedMotion is true', () => {
  const rev = computeRevealState(0, true);
  assert.equal(rev.done, true);
  assert.equal(rev.lightProgress, 1);
  assert.equal(rev.cameraMultiplier, 1);
});

test('stepWheelScroll snaps to 1.0 when crossing MONITOR_SNAP_THRESHOLD downward', () => {
  const mid = stepWheelScroll(0.4, 400, 0, 'overview');
  assert.equal(mid.nextTarget, 1);
  assert.ok(MONITOR_SNAP_THRESHOLD <= 0.56);
});

test('stepWheelScroll exits monitor when scrolling upward', () => {
  const res = stepWheelScroll(1, -40, 0, 'monitor');
  assert.equal(res.shouldExitMonitor, true);
});

test('dampScrollProgress approaches target smoothly', () => {
  const next = dampScrollProgress(0, 1, 0.05, false);
  assert.ok(next > 0 && next < 1);
});

test('computeScrollLookBlend ramps targetLerp and screenGlowIntensity', () => {
  const start = computeScrollLookBlend(0);
  const end = computeScrollLookBlend(1);
  assert.equal(start.targetLerp, 0);
  assert.equal(end.targetLerp, 1);
  assert.ok(end.screenGlowIntensity > start.screenGlowIntensity);
});

test('computePaperUvHit detects next on page 0 and prev on page 1', () => {
  assert.equal(computePaperUvHit(0.8, 0.08, 0), 'next');
  assert.equal(computePaperUvHit(0.15, 0.08, 0), null);
  assert.equal(computePaperUvHit(0.15, 0.08, 1), 'prev');
});

test('clipPolygonNearPlane keeps vertices in front of near plane and clips straddling edges', () => {
  const quad = [
    { x: -1, y: 0, z: -2 },
    { x: 1, y: 0, z: -2 },
    { x: 1, y: 0, z: 1 },
    { x: -1, y: 0, z: 1 },
  ];
  const clipped = clipPolygonNearPlane(quad, 0.1);
  assert.equal(clipped.length, 4);
  assert.ok(clipped.every((p) => p.z <= -0.0999));
});

test('formatButtonClipPolygon offsets viewport points into button-local CSS polygon', () => {
  const poly = formatButtonClipPolygon(
    [
      { x: 100, y: 200 },
      { x: 150, y: 200 },
      { x: 150, y: 240 },
    ],
    { left: 90, top: 190 },
  );
  assert.equal(poly, 'polygon(10.0px 10.0px, 60.0px 10.0px, 60.0px 50.0px)');
  assert.equal(formatButtonClipPolygon([], { left: 0, top: 0 }), 'polygon(0px 0px, 0px 0px, 0px 0px)');
});

