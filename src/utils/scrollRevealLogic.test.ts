import test from 'node:test';
import assert from 'node:assert/strict';
import { computeNextRevealVisibility } from './scrollRevealLogic.ts';

test('computeNextRevealVisibility enters cleanly and holds rock-steady with hysteresis until full exit', () => {
  // Barely touching 1% / 4px does not prematurely reveal
  assert.equal(computeNextRevealVisibility(false, true, 0.01, 4), false);

  // Crossing enterRatio reveals the element
  assert.equal(computeNextRevealVisibility(false, true, 0.12, 16), true);

  // Tall elements can reveal via visiblePixels even when ratio is tiny
  assert.equal(computeNextRevealVisibility(false, true, 0.03, 36), true);

  // Once visible, hovering near viewport edge (even at 1% / 2px) MUST stay visible (no flicker/oscillation)
  assert.equal(computeNextRevealVisibility(true, true, 0.01, 2), true);
  assert.equal(computeNextRevealVisibility(true, true, 0.001, 1), true);

  // Only resets once completely outside the viewport so the entrance replays on next scroll pass
  assert.equal(computeNextRevealVisibility(true, false, 0, 0), false);
});
