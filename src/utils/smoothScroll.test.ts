import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampWheelDelta,
  softLimitVelocity,
  stepDampedValue,
  stepSpringValue,
} from './smoothScroll';

test('clampWheelDelta limits extreme fast wheel spikes symmetrically', () => {
  assert.equal(clampWheelDelta(450, 100), 100);
  assert.equal(clampWheelDelta(-600, 100), -100);
  assert.equal(clampWheelDelta(42, 100), 42);
});

test('softLimitVelocity smoothly saturates high speed without hard clipping near zero', () => {
  const gentle = softLimitVelocity(50, 1000);
  assert.ok(gentle > 49 && gentle <= 50);
  const extreme = softLimitVelocity(20000, 1000);
  assert.ok(extreme > 999 && extreme <= 1000);
  assert.equal(softLimitVelocity(-20000, 1000), -extreme);
});

test('stepDampedValue glides smoothly toward target and respects maxSpeedPerSecond', () => {
  const step1 = stepDampedValue(0, 5000, 0.016, {
    damping: 8,
    maxSpeedPerSecond: 1000,
    epsilon: 0.5,
  });
  assert.ok(step1 > 0 && step1 <= 16.01, `expected capped step <= 16, got ${step1}`);

  const snapped = stepDampedValue(99.8, 100, 0.016, {
    damping: 8,
    epsilon: 0.5,
  });
  assert.equal(snapped, 100);
});

test('stepSpringValue builds organic weighted momentum and drifts to a complete stop', () => {
  let value = 0;
  let velocity = 0;
  let done = false;
  const target = 420;
  let peakVelocity = 0;

  for (let i = 0; i < 240; i++) {
    const res = stepSpringValue(value, velocity, target, 1 / 60, {
      stiffness: 54,
      damping: 17.6,
      mass: 1.38,
      maxSpeedPerSecond: 1450,
      restDelta: 0.35,
      restSpeed: 2.2,
    });
    value = res.value;
    velocity = res.velocity;
    done = res.done;
    if (velocity > peakVelocity) peakVelocity = velocity;
    // Critically damped tuning must not overshoot meaningfully
    assert.ok(value <= target + 2, `unexpected overshoot: ${value}`);
    if (done) break;
  }

  assert.ok(peakVelocity > 300, `expected smooth momentum build, got peak ${peakVelocity}`);
  assert.equal(done, true);
  assert.equal(value, target);
  assert.equal(velocity, 0);
});
