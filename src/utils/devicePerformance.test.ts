import test from 'node:test';
import assert from 'node:assert/strict';
import { detectPerformanceProfile } from './devicePerformance';

test('detectPerformanceProfile classifies SwiftShader / llvmpipe as software tier', () => {
  const p = detectPerformanceProfile({
    glRendererName: 'Google SwiftShader',
    devicePixelRatio: 2,
    hardwareConcurrency: 8,
    deviceMemory: 16,
  });
  assert.equal(p.tier, 'software');
  assert.equal(p.isSoftwareGl, true);
  assert.equal(p.isLowEnd, true);
  assert.equal(p.pixelRatio, 1);
  assert.equal(p.shadowMapSize, 1024);
});

test('detectPerformanceProfile classifies low-end mobile / weak integrated GPU as low tier', () => {
  const mobile = detectPerformanceProfile({
    glRendererName: 'Mali-G52 MC2',
    devicePixelRatio: 3,
    hardwareConcurrency: 4,
    deviceMemory: 4,
    isTouchCoarse: true,
    viewportWidth: 390,
  });
  assert.equal(mobile.tier, 'low');
  assert.equal(mobile.isLowEnd, true);
  assert.equal(mobile.pixelRatio, 1.5);
  assert.equal(mobile.shadowMapSize, 1024);
  assert.equal(mobile.tier2PreloadConcurrency, 2);

  const oldIntel = detectPerformanceProfile({
    glRendererName: 'ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11)',
    devicePixelRatio: 2,
    hardwareConcurrency: 4,
    deviceMemory: 8,
  });
  assert.equal(oldIntel.tier, 'low');
  assert.equal(oldIntel.pixelRatio, 1.5);
  assert.equal(oldIntel.shadowMapSize, 1024);
});

test('detectPerformanceProfile keeps full 2x DPR and 2048 shadow map on standard desktop GPUs', () => {
  const desktop = detectPerformanceProfile({
    glRendererName: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 Direct3D11)',
    devicePixelRatio: 2,
    hardwareConcurrency: 12,
    deviceMemory: 16,
    isTouchCoarse: false,
    viewportWidth: 1440,
  });
  assert.equal(desktop.tier, 'standard');
  assert.equal(desktop.isSoftwareGl, false);
  assert.equal(desktop.isLowEnd, false);
  assert.equal(desktop.pixelRatio, 2);
  assert.equal(desktop.shadowMapSize, 2048);
  assert.equal(desktop.maxAnisotropy, 8);
});
