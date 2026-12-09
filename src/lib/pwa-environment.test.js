import { expect, test } from 'bun:test';
import { shouldRegisterAppWorker } from './pwa-environment.js';

const check = (hostname, extra = {}) => shouldRegisterAppWorker({ production: true, hostname, framed: false, search: '', ...extra });
test('main and draft previews never cache application versions', () => {
  for (const host of ['id-preview--abc.lovable.app', 'id-preview-6--abc.lovable.app', 'preview-a1--abc.gpt-eng.com', 'project--abc-dev.lovable.app', 'a.lovableproject.com']) expect(check(host)).toBe(false);
});
test('published app keeps offline support', () => {
  expect(check('organicmanagementsystem.lovable.app')).toBe(true);
  expect(check('farm.example.com')).toBe(true);
});
test('development, embedded preview and explicit off never register', () => {
  expect(check('localhost', { production: false })).toBe(false);
  expect(check('organicmanagementsystem.lovable.app', { framed: true })).toBe(false);
  expect(check('organicmanagementsystem.lovable.app', { search: '?sw=off' })).toBe(false);
});