import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getDocumentTitle,
  resolveInitialLanguage,
  toggleLanguage,
} from './i18n';

test('resolveInitialLanguage defaults to vi when nothing is stored or queried', () => {
  assert.equal(resolveInitialLanguage(null, null), 'vi');
  assert.equal(resolveInitialLanguage('', ''), 'vi');
  assert.equal(resolveInitialLanguage('fr', undefined), 'vi');
});

test('resolveInitialLanguage prefers valid query param over stored value', () => {
  assert.equal(resolveInitialLanguage('vi', 'en'), 'en');
  assert.equal(resolveInitialLanguage('en', 'VI'), 'vi');
  assert.equal(resolveInitialLanguage('en', null), 'en');
  assert.equal(resolveInitialLanguage('vi', 'invalid'), 'vi');
});

test('toggleLanguage switches deterministically between vi and en', () => {
  assert.equal(toggleLanguage('vi'), 'en');
  assert.equal(toggleLanguage('en'), 'vi');
});

test('getDocumentTitle reflects active language with real owner name', () => {
  assert.match(getDocumentTitle('vi'), /Trần Nhật Phúc/);
  assert.match(getDocumentTitle('en'), /Tran Nhat Phuc/);
});
