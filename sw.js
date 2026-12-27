const CACHE_NAME = 'dg-static-v4.7';

const SHELL_ASSETS = [
  './',
  './index.html',
  './category.html',
  './perpustakaan.html',
  './login.html',
  './showcase.html',
  './shared-navbar.js',
  './css/styles.css',
  './css/editorial-calm.css',
  './js/config.js',
  './js/museum.js',
  './js/firebase.js',
  './js/access-groups.js',
  './js/library-categories.js',
  './js/drive.js',
  './js/library-crud.js',
  './js/cloudinary.js',
  './js/theme.js',
  './js/api.js',
  './js/firestore-crud.js',
  './js/profile-sections.js',
  './js/render.js',
  './js/modal.js',
  './js/unlock-modal.js',
  './js/app.js',
  './js/library.js',
  './js/login.js',
  './js/admin-groups.js',
  './js/admin-library.js',
  './js/admin-ui.js',
  './js/admin.js',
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

  if (
    url.hostname.includes('googleapis.com') ||
    url.hostname.includes('gstatic.com') ||
    url.hostname.includes('cloudinary.com') ||
    url.hostname.includes('firebaseapp.com') ||
    url.pathname.endsWith('firebase-applet-config.json')
  ) {
    return;
  }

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
