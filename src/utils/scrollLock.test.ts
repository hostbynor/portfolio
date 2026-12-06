import test from 'node:test';
import assert from 'node:assert/strict';
import { computeScrollLockCompensation } from './scrollLock';

test('returns zero compensation when scrollbar-gutter: stable preserves clientWidth', () => {
  const metrics = computeScrollLockCompensation(1432, 1432, 1440);
  assert.equal(metrics.gutterWidthPx, 8);
  assert.equal(metrics.needsCompensation, false);
  assert.equal(metrics.compensationPx, 0);
});

test('returns exact scrollbar delta when browser collapses gutter on overflow hidden', () => {
  const metrics = computeScrollLockCompensation(1425, 1440, 1440);
  assert.equal(metrics.gutterWidthPx, 15);
  assert.equal(metrics.needsCompensation, true);
  assert.equal(metrics.compensationPx, 15);
});

test('returns zero compensation on overlay-scrollbar platforms (e.g. macOS/mobile)', () => {
  const metrics = computeScrollLockCompensation(390, 390, 390);
  assert.equal(metrics.gutterWidthPx, 0);
  assert.equal(metrics.needsCompensation, false);
  assert.equal(metrics.compensationPx, 0);
});

test('never returns negative values or exceeds measured gutter width', () => {
  const shrink = computeScrollLockCompensation(1432, 1420, 1440);
  assert.equal(shrink.compensationPx, 0);
  assert.equal(shrink.needsCompensation, false);

  const clamped = computeScrollLockCompensation(1432, 1460, 1440);
  assert.equal(clamped.compensationPx, 8);
});
