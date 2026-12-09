/** Activation owns the reload: never delete its precache or reload early. */
export async function requestAppUpdate(updateServiceWorker, online) {
  if (!online) throw new Error('Hubungkan internet terlebih dahulu untuk memperbarui aplikasi.');
  await updateServiceWorker(true);
}