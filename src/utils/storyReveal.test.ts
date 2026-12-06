import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STORY_REVEAL_MAX_DELAY_SEC,
  computeStoryViewportVisibility,
  resolveStoryRevealMotion,
} from './storyReveal';

test('resolves prominent staggered choreography with directional offsets and heading mask', () => {
  const eyebrow = resolveStoryRevealMotion('eyebrow', 0, false, 'left');
  const heading = resolveStoryRevealMotion('heading', 0, false, 'left');
  const item0 = resolveStoryRevealMotion('item', 0, false, 'right');
  const item2 = resolveStoryRevealMotion('item', 2, false, 'right');

  assert.ok(eyebrow.delaySec < heading.delaySec);
  assert.ok(heading.delaySec < item0.delaySec);
  assert.ok(item0.delaySec < item2.delaySec);
  assert.ok(heading.offsetY >= 34);
  assert.ok(heading.blurPx >= 5);
  assert.equal(heading.clipMask, true);
  assert.equal(eyebrow.drawRule, true);
  assert.equal(item0.drawRule, true);
  assert.ok(heading.offsetX < 0);
  assert.ok(item0.offsetX > 0);
});

test('caps stagger delay so long lists remain snappy', () => {
  const deepItem = resolveStoryRevealMotion('item', 20, false, 'up');
  assert.equal(deepItem.delaySec, STORY_REVEAL_MAX_DELAY_SEC);
});

test('disables all motion parameters in calm mode', () => {
  const calmHeading = resolveStoryRevealMotion('heading', 1, true, 'right');
  assert.deepEqual(calmHeading, {
    offsetX: 0,
    offsetY: 0,
    scale: 1,
    durationSec: 0,
    delaySec: 0,
    blurPx: 0,
    clipMask: false,
    drawRule: false,
  });
});

test('computeStoryViewportVisibility waits for active reading zone and holds until full exit', () => {
  const vh = 900;

  // Barely peeking 30px at very bottom edge: should NOT fire yet
  assert.equal(computeStoryViewportVisibility(false, 870, 1150, vh), false);

  // Rises clearly into the reading zone: triggers visible
  assert.equal(computeStoryViewportVisibility(false, 520, 820, vh), true);

  // Stays visible while scrolling partway near top edge (hysteresis)
  assert.equal(computeStoryViewportVisibility(true, -180, 110, vh), true);

  // Resets to hidden once scrolled cleanly out the top or bottom
  assert.equal(computeStoryViewportVisibility(true, -320, 10, vh), false);
  assert.equal(computeStoryViewportVisibility(true, 895, 1180, vh), false);
});
