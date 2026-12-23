import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANIMATED_KEYBOARD_KEYS,
  evaluateMechanicalKeyCurve,
  KEYBOARD_STRIKE_EVENTS,
  KEYBOARD_TYPING_DURATION,
  MAX_KEY_TRAVEL_Y,
  sampleKeyboardTyping,
} from './keyboardTyping';

test('keyboard strike events are strictly ordered and span the full 0.72s audio clip', () => {
  assert.equal(KEYBOARD_STRIKE_EVENTS.length, 9);
  for (let i = 1; i < KEYBOARD_STRIKE_EVENTS.length; i++) {
    assert.ok(
      KEYBOARD_STRIKE_EVENTS[i].timeSec > KEYBOARD_STRIKE_EVENTS[i - 1].timeSec,
      `Strike ${i} must occur after strike ${i - 1}`,
    );
  }
  const last = KEYBOARD_STRIKE_EVENTS[KEYBOARD_STRIKE_EVENTS.length - 1];
  assert.equal(last.key, 'Enter');
  assert.ok(last.timeSec + last.durationSec <= KEYBOARD_TYPING_DURATION);

  const usedKeys = new Set(KEYBOARD_STRIKE_EVENTS.map((e) => e.key));
  for (const key of ANIMATED_KEYBOARD_KEYS) {
    assert.ok(usedKeys.has(key), `Animated key ${key} should be triggered during typing`);
  }
});

test('mechanical key curve hits full bottom-out rapidly and returns cleanly to zero', () => {
  assert.equal(evaluateMechanicalKeyCurve(-0.01, 0.09), 0);
  assert.equal(evaluateMechanicalKeyCurve(0, 0.09), 0);
  // Bottom-out hold window (22%..34%)
  assert.equal(evaluateMechanicalKeyCurve(0.025, 0.09), 1);
  // Spring return decays monotonically toward 0
  const midReturn = evaluateMechanicalKeyCurve(0.06, 0.09);
  const lateReturn = evaluateMechanicalKeyCurve(0.08, 0.09);
  assert.ok(midReturn > lateReturn && lateReturn > 0);
  assert.equal(evaluateMechanicalKeyCurve(0.09, 0.09), 0);
});

test('sampleKeyboardTyping depresses the matching key on each audio peak and rests afterwards', () => {
  // Before first stroke
  const pre = sampleKeyboardTyping(0.01);
  assert.equal(pre.active, true);
  assert.equal(pre.keyDrops.D, 0);

  // Peak #1 (~0.066s -> D bottomed out)
  const s1 = sampleKeyboardTyping(0.066);
  assert.ok(s1.keyDrops.D > MAX_KEY_TRAVEL_Y * 0.95);
  assert.ok(s1.chassisImpulse > 0.9);

  // Loud Spacebar peak (#5 at 0.340s -> bottomed out at ~0.368s)
  const s5 = sampleKeyboardTyping(0.368);
  assert.ok(s5.keyDrops.Space > MAX_KEY_TRAVEL_Y * 0.95);

  // Final Enter strike (#9 at 0.641s -> bottomed out at ~0.672s)
  const s9 = sampleKeyboardTyping(0.672);
  assert.ok(s9.keyDrops.Enter > MAX_KEY_TRAVEL_Y * 0.9);

  // After total duration, every key is cleanly at rest
  const after = sampleKeyboardTyping(KEYBOARD_TYPING_DURATION + 0.05);
  assert.equal(after.active, false);
  assert.equal(after.chassisImpulse, 0);
  for (const key of ANIMATED_KEYBOARD_KEYS) {
    assert.equal(after.keyDrops[key], 0);
  }
});
