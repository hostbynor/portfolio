import test from 'node:test';
import assert from 'node:assert/strict';
import { createAdaptiveDprGovernor } from './fpsGovernor';

test('adaptive DPR governor keeps full DPR when frames are smooth (~60 FPS)', () => {
  const gov = createAdaptiveDprGovernor({
    initialPixelRatio: 2,
    minPixelRatio: 1,
    windowFrames: 12,
    slowFrameThresholdMs: 23,
    cooldownMs: 500,
  });

  let t = 0;
  for (let i = 0; i < 60; i++) {
    t += 16.6;
    assert.equal(gov.sampleFrame(16.6, t), null);
  }
  assert.equal(gov.pixelRatio, 2);
});

test('adaptive DPR governor steps down smoothly when sustained frame time exceeds threshold', () => {
  const gov = createAdaptiveDprGovernor({
    initialPixelRatio: 2,
    minPixelRatio: 0.85,
    windowFrames: 10,
    slowFrameThresholdMs: 23,
    cooldownMs: 400,
  });

  let t = 0;
  let steppedTo: number | null = null;
  for (let i = 0; i < 10; i++) {
    t += 32;
    steppedTo = gov.sampleFrame(32, t);
  }
  assert.equal(steppedTo, 1.5);
  assert.equal(gov.pixelRatio, 1.5);

  // Respects cooldown immediately after stepping down
  t += 100;
  assert.equal(gov.sampleFrame(35, t), null);

  // After cooldown, sustained slow frames step down again to 1.25
  t += 500;
  let secondStep: number | null = null;
  for (let i = 0; i < 10; i++) {
    t += 32;
    secondStep = gov.sampleFrame(32, t);
  }
  assert.equal(secondStep, 1.25);
});

test('adaptive DPR governor ignores tab-switch pause spikes (>250ms)', () => {
  const gov = createAdaptiveDprGovernor({
    initialPixelRatio: 2,
    windowFrames: 8,
    slowFrameThresholdMs: 23,
  });

  let t = 0;
  for (let i = 0; i < 7; i++) {
    t += 16;
    assert.equal(gov.sampleFrame(16, t), null);
  }
  // Tab switch pause of 3 seconds must be ignored
  t += 3000;
  assert.equal(gov.sampleFrame(3000, t), null);
  t += 16;
  assert.equal(gov.sampleFrame(16, t), null);
  assert.equal(gov.pixelRatio, 2);
});
