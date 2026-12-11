const CACHE_NAME = 'dg-static-v2.0';

const SHELL_ASSETS = [
  './',
  './index.html',
  './category.html',
  './showcase.html',
  './private.html',
  './css/styles.css',
  './js/config.js',
  './js/theme.js',
  './js/api.js',
  './js/profile-sections.js',
  './js/render.js',
  './js/modal.js',
  './js/app.js',
  './js/private.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Permintaan API Google Apps Script selalu langsung ke jaringan (dikelola oleh localStorage cache)
  if (
    url.hostname.includes('script.google.com') ||
    url.hostname.includes('script.googleusercontent.com')
  ) {
    return;
  }

  // Untuk aset statis satu origin: Stale-While-Revalidate agar langsung tampil dari cache SW saat sudah pernah dimuat
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cachedResponse = await cache.match(req);
        const networkPromise = fetch(req)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.ok) {
              cache.put(req, networkResponse.clone());
            }
            return networkResponse;
          })
          .catch(() => null);

        return cachedResponse || networkPromise || new Response('Offline', { status: 503 });
      })
    );
  }
});
