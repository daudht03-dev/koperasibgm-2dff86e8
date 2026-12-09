/** Preview classification controls caching only, never account permissions. */
export function shouldRegisterAppWorker({ production, hostname, framed, search }) {
  const host = hostname.toLowerCase();
  const label = host.split('.')[0];
  const hosted = /\.(lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(host);
  const preview = hosted && (
    /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(label) ||
    /^project--.+-dev$/.test(label) ||
    /^live--[0-9a-f-]{36}(?:-thr[_-][a-z0-9]+)?$/.test(label)
  );
  const editor = /(^|\.)(lovableproject\.com|lovableproject-dev\.com|beta\.lovable\.dev)$/.test(host);
  return production && !framed && !preview && !editor && new URLSearchParams(search).get('sw') !== 'off';
}

export async function removeStaleAppWorkers() {
  if (!('serviceWorker' in navigator)) return;
  const registrations = await navigator.serviceWorker.getRegistrations();
  const appWorkers = registrations.filter(registration => {
    const worker = registration.active || registration.waiting || registration.installing;
    return worker && new URL(worker.scriptURL).pathname === '/sw.js';
  });
  const scopes = appWorkers.map(registration => registration.scope);
  await Promise.all(appWorkers.map(registration => registration.unregister()));
  if (!('caches' in window)) return;
  const names = await caches.keys();
  await Promise.all(names.filter(name =>
    (name.startsWith('workbox-') && scopes.some(scope => name.endsWith(scope))) ||
    ['static-assets', 'image-cache', 'supabase-cache'].includes(name)
  ).map(name => caches.delete(name)));
}