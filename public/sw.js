
const CACHE_NAME = 'aguiluz-offline-v4';

const APP_FILES = [
  './',
  './index.html'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    await cache.addAll(APP_FILES);

    // Descobrir os ficheiros JS e CSS produzidos pelo Vite.
    const response = await cache.match('./index.html');
    const html = await response.text();

    const assets = [
      ...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)
    ].map(match => match[1]);

    const localAssets = assets.filter(path =>
      !path.startsWith('http://') &&
      !path.startsWith('https://')
    );

    if (localAssets.length) {
      await cache.addAll(localAssets);
    }

    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();

    await Promise.all(
      keys
        .filter(key =>
          key.startsWith('aguiluz-offline-') &&
          key !== CACHE_NAME
        )
        .map(key => caches.delete(key))
    );

    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== 'GET') return;
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);

      return await cache.match('./index.html') ||
        await fetch(request);
    })());

    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(request);

    if (cached) return cached;

    return fetch(request);
  })());
});
