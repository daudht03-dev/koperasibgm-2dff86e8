import { expect, test } from 'bun:test';
import { requestAppUpdate } from './pwa-update.js';

test('update requests activation once and leaves caches and reload to the worker', async () => {
  const calls = [];
  const oldWindow = globalThis.window;
  globalThis.window = {
    caches: { keys: () => { throw new Error('Must not clear app caches'); } },
    location: { reload: () => { throw new Error('Must not reload before activation'); } },
  };
  try {
    await requestAppUpdate(async reload => { calls.push(reload); }, true);
    expect(calls).toEqual([true]);
  } finally { globalThis.window = oldWindow; }
});
test('offline update leaves the current dashboard untouched', async () => {
  let calls = 0;
  await expect(requestAppUpdate(async () => { calls++; }, false)).rejects.toThrow('Hubungkan internet');
  expect(calls).toBe(0);
});
test('activation failure is reported without a forced reload', async () => {
  await expect(requestAppUpdate(async () => { throw new Error('Update gagal'); }, true)).rejects.toThrow('Update gagal');
});
import { restoreMissingAppFiles } from './pwa-update.js';
const harness = ({ stored, waiting = null, installing = null, active = {} }) => {
  const calls = [];
  return {
    calls,
    registration: { active, waiting, installing, unregister: async () => { calls.push('unregister'); } },
    deps: (online = true) => ({
      online,
      cacheStorage: { match: async () => (stored ? {} : undefined) },
      container: { register: async url => { calls.push(url); } },
    }),
  };
};
test('missing stored app files are reinstalled when online', async () => {
  const h = harness({ stored: false });
  expect(await restoreMissingAppFiles(h.registration, h.deps())).toBe(true);
  expect(h.calls).toEqual(['unregister', '/sw.js']);
});
test('intact, offline, first-install and pending-update states are left alone', async () => {
  for (const [h, online] of [
    [harness({ stored: true }), true],
    [harness({ stored: false }), false],
    [harness({ stored: false, active: null, installing: {} }), true],
    [harness({ stored: false, waiting: {} }), true],
  ]) {
    expect(await restoreMissingAppFiles(h.registration, h.deps(online))).toBe(false);
    expect(h.calls).toEqual([]);
  }
});
