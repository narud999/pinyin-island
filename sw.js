const CACHE_NAME = 'pinyin-island-v6';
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

// 核心文件立即预缓存（秒装成功），398 条 MP3 分批后台预缓存避免移动端单次安装超时
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() => precacheAudioInChunks())
  );
});

async function precacheAudioInChunks() {
  if (!AUDIO_ASSETS.length) return;
  const cache = await caches.open(CACHE_NAME);
  const chunkSize = 20;
  for (let i = 0; i < AUDIO_ASSETS.length; i += chunkSize) {
    const slice = AUDIO_ASSETS.slice(i, i + chunkSize);
    await Promise.all(
      slice.map(async (url) => {
        try {
          const hit = await cache.match(url);
          if (!hit) {
            const resp = await fetch(url);
            if (resp && resp.ok) await cache.put(url, resp);
          }
        } catch (e) {}
      })
    );
  }
}

// 正确处理 iOS / iPadOS Safari 对 MP3 的 Range 请求
async function buildRangeResponse(response, rangeHeader) {
  const buf = await response.arrayBuffer();
  const total = buf.byteLength;
  const match = /bytes=(\d+)-(\d*)/.exec(rangeHeader);
  if (!match) {
    return new Response(buf, { status: 200, headers: response.headers });
  }
  const start = parseInt(match[1], 10);
  const end = match[2] ? Math.min(parseInt(match[2], 10), total - 1) : total - 1;
  const sliced = buf.slice(start, end + 1);
  return new Response(sliced, {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': response.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': `bytes ${start}-${end}/${total}`,
      'Content-Length': String(sliced.byteLength),
      'Accept-Ranges': 'bytes'
    }
  });
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const rangeHeader = event.request.headers.get('range');
  if (rangeHeader) {
    event.respondWith(
      caches.match(event.request.url).then((cached) => {
        if (cached) return buildRangeResponse(cached, rangeHeader);
        return fetch(event.request);
      })
    );
    return;
  }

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
