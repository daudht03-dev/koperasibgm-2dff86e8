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