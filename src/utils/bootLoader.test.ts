import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOOT_LOADER_MAX_MS,
  BOOT_LOADER_MIN_MS,
  BOOT_LOADER_REDUCED_MIN_MS,
  computeBootProgress,
  resolveBootLoaderOptions,
} from './bootLoader';

test('resolveBootLoaderOptions handles default, autostart skip, loader preview, and reduced motion', () => {
  const normal = resolveBootLoaderOptions('', false);
  assert.equal(normal.skip, false);
  assert.equal(normal.holdPreview, false);
  assert.equal(normal.minDisplayMs, BOOT_LOADER_MIN_MS);

  const reduced = resolveBootLoaderOptions('', true);
  assert.equal(reduced.skip, false);
  assert.equal(reduced.minDisplayMs, BOOT_LOADER_REDUCED_MIN_MS);

  const skipped = resolveBootLoaderOptions('?autostart=1', false);
  assert.equal(skipped.skip, true);
  assert.equal(skipped.holdPreview, false);

  const preview = resolveBootLoaderOptions('?loader=1', false);
  assert.equal(preview.skip, false);
  assert.equal(preview.holdPreview, true);
});

test('computeBootProgress eases smoothly below 0.88 while pending and completes cleanly once ready', () => {
  const earlyPending = computeBootProgress(120, false, 460, 1800);
  const midPending = computeBootProgress(700, false, 460, 1800);
  assert.ok(earlyPending.progress >= 0.06 && earlyPending.progress < midPending.progress);
  assert.ok(midPending.progress <= 0.88);
  assert.equal(midPending.canDismiss, false);

  const readyEarly = computeBootProgress(200, true, 460, 1800);
  assert.equal(readyEarly.canDismiss, false);
  assert.ok(readyEarly.progress > 0.5 && readyEarly.progress < 1);

  const readySettled = computeBootProgress(460, true, 460, 1800);
  assert.equal(readySettled.progress, 1);
  assert.equal(readySettled.canDismiss, true);

  const timedOut = computeBootProgress(BOOT_LOADER_MAX_MS, false, 460, BOOT_LOADER_MAX_MS);
  assert.equal(timedOut.progress, 1);
  assert.equal(timedOut.canDismiss, true);
});
