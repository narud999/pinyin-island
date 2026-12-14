const CACHE_NAME = 'pinyin-island-v5';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './audio/manifest.js',
  './js/data.js',
  './js/audio.js',
  './js/storage.js',
  './js/ui.js',
  './js/views/map.js',
  './js/views/cards.js',
  './js/views/bubbles.js',
  './js/views/tones.js',
  './js/views/blend.js',
  './js/views/parent.js',
  './js/app.js'
];

let AUDIO_ASSETS = [];
try {
  importScripts('./audio/manifest.js');
  if (self.PINYIN_AUDIO_PACK && self.PINYIN_AUDIO_PACK.files) {
    AUDIO_ASSETS = Object.values(self.PINYIN_AUDIO_PACK.files).map((f) => './audio/' + f);
  }
} catch (e) {
  AUDIO_ASSETS = [];
}

const ALL_ASSETS = CORE_ASSETS.concat(AUDIO_ASSETS);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ALL_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((resp) => {
        if (!resp || resp.status !== 200 || resp.type !== 'basic') return resp;
        const copy = resp.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return resp;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
