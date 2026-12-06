import test from 'node:test';
import assert from 'node:assert/strict';
import rawCredentials from '../data/credentials.json';
import {
  buildCourseraCredentialEntry,
  computeCredentialStats,
  filterCredentials,
  getFeaturedCertificates,
  groupCredentials,
  normalizeSearchText,
  parseCourseraVerifyUrl,
} from './credentials';
import type { CredentialItem } from './credentials';

const CREDENTIALS = rawCredentials as CredentialItem[];

test('parseCourseraVerifyUrl validates standard verify and specialization URLs', () => {
  const shortUrl = parseCourseraVerifyUrl('https://coursera.org/verify/ABC123XYZ');
  assert.equal(shortUrl.valid, true);
  assert.equal(shortUrl.credentialId, 'ABC123XYZ');
  assert.equal(shortUrl.isSpecialization, false);
  assert.equal(shortUrl.normalizedUrl, 'https://www.coursera.org/verify/ABC123XYZ');

  const specUrl = parseCourseraVerifyUrl(
    'https://www.coursera.org/account/accomplishments/specialization/certificate/SPEC9988'
  );
  assert.equal(specUrl.valid, true);
  assert.equal(specUrl.credentialId, 'SPEC9988');
  assert.equal(specUrl.isSpecialization, true);
  assert.equal(
    specUrl.normalizedUrl,
    'https://www.coursera.org/account/accomplishments/specialization/SPEC9988'
  );

  const profCertUrl = parseCourseraVerifyUrl(
    'coursera.org/account/accomplishments/professional-cert/PRO7777'
  );
  assert.equal(profCertUrl.valid, true);
  assert.equal(profCertUrl.isSpecialization, true);
  assert.equal(profCertUrl.credentialId, 'PRO7777');

  assert.equal(parseCourseraVerifyUrl('https://example.com/verify/ABC123').valid, false);
  assert.equal(parseCourseraVerifyUrl('not a url').valid, false);
  assert.equal(parseCourseraVerifyUrl('https://coursera.org/').valid, false);
});

test('normalizeSearchText strips Vietnamese diacritics cleanly', () => {
  assert.equal(normalizeSearchText('Chứng chỉ Định hướng'), 'chung chi dinh huong');
  assert.equal(normalizeSearchText('Đổi mới Sáng tạo'), 'doi moi sang tao');
});

test('filterCredentials filters by kind, domain, and diacritic-insensitive query', () => {
  const courseraOnly = filterCredentials(
    CREDENTIALS,
    { kind: 'coursera', domain: 'All', query: '' },
    'vi'
  );
  assert.ok(courseraOnly.length >= 8);
  assert.ok(courseraOnly.every((item) => item.kind === 'coursera'));

  const devopsCoursera = filterCredentials(
    CREDENTIALS,
    { kind: 'coursera', domain: 'DevOps', query: '' },
    'en'
  );
  assert.ok(devopsCoursera.length >= 3);
  assert.ok(devopsCoursera.every((item) => item.domain === 'DevOps'));

  const dockerMatches = filterCredentials(
    CREDENTIALS,
    { kind: 'all', domain: 'All', query: 'docker' },
    'en'
  );
  assert.ok(dockerMatches.some((item) => item.id === 'cert-coursera-docker-k8s'));

  const viDiacriticMatch = filterCredentials(
    CREDENTIALS,
    { kind: 'award', domain: 'All', query: 'hoc bong' },
    'vi'
  );
  assert.ok(viDiacriticMatch.some((item) => item.id === 'vault-aw-4'));
});

test('groupCredentials bundles Coursera specialization tracks and expands flat when disabled', () => {
  const grouped = groupCredentials(CREDENTIALS, true);
  const specEntries = grouped.filter((e) => e.type === 'specialization');
  assert.equal(specEntries.length, 2);

  const ibmSpec = specEntries.find((e) => e.specializationId === 'ibm-devops-track');
  assert.ok(ibmSpec);
  assert.equal(ibmSpec.courses.length, 3);
  assert.equal(ibmSpec.parentItem?.id, 'spec-ibm-devops');

  const ungrouped = groupCredentials(CREDENTIALS, false);
  assert.equal(ungrouped.length, CREDENTIALS.length);
  assert.ok(ungrouped.every((e) => e.type === 'single'));
});

test('computeCredentialStats and getFeaturedCertificates return consistent totals', () => {
  const stats = computeCredentialStats(CREDENTIALS);
  assert.equal(stats.total, CREDENTIALS.length);
  assert.equal(
    stats.courseraCount + stats.certificationCount + stats.awardCount,
    stats.total
  );
  assert.equal(stats.specializationCount, 2);

  const featured = getFeaturedCertificates(CREDENTIALS, 4);
  assert.equal(featured.length, 4);
  assert.ok(featured.every((item) => item.kind !== 'award'));
});

test('buildCourseraCredentialEntry builds valid entry from raw Coursera URL', () => {
  const entry = buildCourseraCredentialEntry({
    url: 'https://coursera.org/verify/TEST987654',
    title: 'Google Cloud Infrastructure',
    issuer: 'Google Cloud',
    domain: 'DevOps',
    date: '2025-11',
    index: 14,
  });

  assert.equal(entry.id, 'coursera-test987654');
  assert.equal(entry.code, 'CERT 14');
  assert.equal(entry.displayDate, '11/2025');
  assert.equal(entry.verifyUrl, 'https://www.coursera.org/verify/TEST987654');
  assert.equal(entry.format, 'course');
});
