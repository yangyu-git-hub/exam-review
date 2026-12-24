const CACHE_NAME = 'exam-sprint-v34';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css?v=34',
  './courses/registry.js?v=34',
  './courses/net-2026.js?v=34',
  './courses/net-2026-bank.js?v=34',
  './courses/py-2026.js?v=34',
  './courses/py-2026-bank.js?v=34',
  './courses/pg-2026.js?v=34',
  './courses/pg-2026-bank.js?v=34',
  './courses/math-2026.js?v=34',
  './courses/math-2026-bank.js?v=34',
  './courses/marx-2026.js?v=34',
  './courses/marx-2026-bank.js?v=34',
  './courses/lesson-drills.js?v=34',
  './js/labs-net.js?v=34',
  './js/labs-py.js?v=34',
  './js/labs-pg.js?v=34',
  './js/labs-math.js?v=34',
  './js/labs-marx.js?v=34',
  './js/engine.js?v=34',
  './js/recite-studio.js?v=34',
  './js/power-tools.js?v=34',
  './js/ai-tutor.js?v=34'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Network-First：联网优先拉取最新版本，断网无缝回退本地离线缓存
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
