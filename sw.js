const CACHE_NAME = 'sandi-cendekia-v1';
const ASSETS_TO_CACHE = [
  './index.html',
  './css/app.css',
  './css/tokens.css',
  './css/layout.css',
  './css/components.css',
  './js/storage.js',
  './js/admin-quests.js',
  './js/admin-panel.js',
  './js/game-cbt.js',
  './js/game-darma.js',
  './js/game-haven.js',
  './js/app.js',
  './data/dasa-darma.json',
  './data/quests-seed.json',
  './manifest.webmanifest',
  './assets/splash.jpeg',
  './assets/icons/icon-master.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/maskable-512.png',
  './assets/avatars/budi.png',
  './assets/avatars/siti.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).catch(() => {
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      });
    })
  );
});
