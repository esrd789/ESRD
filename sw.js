const CACHE_NAME = 'field-gis-trial-v4.1';
const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './libs/leaflet.min.css',
  './libs/leaflet.min.js',
  'https://cdn.tailwindcss.com'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;
      return fetch(event.request)
        .then((networkResponse) => {
          if (
            event.request.url.includes('arcgisonline.com') ||
            event.request.url.includes('google.com/vt') ||
            event.request.url.includes('openstreetmap.org')
          ) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseClone));
          }
          return networkResponse;
        })
        .catch(() => new Response('', { status: 404, statusText: 'Offline' }));
    })
  );
});
