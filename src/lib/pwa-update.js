/** Activation owns the reload: never delete its precache or reload early. */
export async function requestAppUpdate(updateServiceWorker, online) {
  if (!online) throw new Error('Hubungkan internet terlebih dahulu untuk memperbarui aplikasi.');
  await updateServiceWorker(true);
}
/**
 * Older builds cleared every cache on "Update", leaving the installed app with no stored
 * files: slow to open online and unable to open offline. Reinstalling the worker stores
 * them again without reloading the page or touching drafts and sessions.
 */
export async function restoreMissingAppFiles(registration, { online, cacheStorage, container }) {
  if (!online || !cacheStorage || !container) return false;
  if (!registration?.active || registration.waiting || registration.installing) return false;
  if (await cacheStorage.match('/index.html', { ignoreSearch: true })) return false;
  await registration.unregister();
  await container.register('/sw.js', { scope: '/' });
  return true;
}
