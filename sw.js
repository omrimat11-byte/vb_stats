// Offline support. The page itself: always the newest from the network when online, the cached copy only when offline.
const C = 'vbstats-v41', FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // YouTube and others go straight to the network
  const page = e.request.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('index.html'), key = page ? './' : e.request;
  e.respondWith(caches.open(C).then(c => page
    ? fetch(e.request, { cache: 'no-store' }).then(r => { if (r.ok) c.put(key, r.clone()); return r; }).catch(() => c.match(key))
    : c.match(key).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(key, r.clone()); return r; }))));
});
