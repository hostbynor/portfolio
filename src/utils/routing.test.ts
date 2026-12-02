import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatMissingPath,
  normalizePathname,
  resolveAppRoute,
} from './routing.ts';

test('normalizePathname collapses duplicate slashes and trims trailing slashes', () => {
  assert.equal(normalizePathname(''), '/');
  assert.equal(normalizePathname('/'), '/');
  assert.equal(normalizePathname('///'), '/');
  assert.equal(normalizePathname('/about/'), '/about');
  assert.equal(normalizePathname('projects//degree/'), '/projects/degree');
});

test('resolveAppRoute routes root and index.html to home, and unknown paths to not-found', () => {
  assert.deepEqual(resolveAppRoute('/'), { kind: 'home' });
  assert.deepEqual(resolveAppRoute('/index.html'), { kind: 'home' });
  assert.deepEqual(resolveAppRoute('/', '?lang=en'), { kind: 'home' });

  assert.deepEqual(resolveAppRoute('/404'), {
    kind: 'not-found',
    requestedPath: '/404',
  });
  assert.deepEqual(resolveAppRoute('/missing/tape/'), {
    kind: 'not-found',
    requestedPath: '/missing/tape',
  });
  assert.deepEqual(resolveAppRoute('/', '?404=1'), {
    kind: 'not-found',
    requestedPath: '/404',
  });
  assert.deepEqual(resolveAppRoute('/', '?notfound=1'), {
    kind: 'not-found',
    requestedPath: '/404',
  });
});

test('formatMissingPath decodes safely and truncates long URLs cleanly', () => {
  assert.equal(formatMissingPath('/lost%20signal'), '/lost signal');
  // Malformed percent-encoding must not throw
  assert.equal(formatMissingPath('/bad-%E0%A4%A'), '/bad-%E0%A4%A');
  const longPath = '/very/long/unknown/transmission/route/that/exceeds/the/display/limit';
  const formatted = formatMissingPath(longPath, 24);
  assert.equal(formatted.length, 24);
  assert.ok(formatted.endsWith('…'));
});
