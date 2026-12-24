import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveEffectiveReducedMotion } from './motionPreference';

test('resolveEffectiveReducedMotion respects OS reduced-motion unless overridden to full', () => {
  assert.equal(resolveEffectiveReducedMotion(false, 'system'), false);
  assert.equal(resolveEffectiveReducedMotion(false, 'full'), false);
  assert.equal(resolveEffectiveReducedMotion(true, 'system'), true);
  assert.equal(resolveEffectiveReducedMotion(true, 'full'), false);
});
