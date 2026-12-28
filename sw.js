
const CACHE_NAME = 'aguiluz-offline-v3';

const APP_FILES = [
  './',
  './index.html'
];

// Instalação: guardar os ficheiros da aplicação
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

// Ativar a nova versão
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key.startsWith('aguiluz-offline-') &&
                         key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// Funcionamento offline
self.addEventListener('fetch', event => {

  const request = event.request;
  const url = new URL(request.url);

  // Só tratar pedidos da própria aplicação
  if (url.origin !== self.location.origin) return;

  // Navegação: primeiro tentar a versão local
  if (request.mode === 'navigate') {
    event.respondWith(
      caches.match('./index.html')
        .then(cached => cached || fetch(request))
    );
    return;
  }

  // Outros ficheiros: cache primeiro
  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;

      return fetch(request);
    })
  );

});
