const CACHE_NAME = 'exam-sprint-v45';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css?v=45',
  './courses/registry.js?v=45',
  './courses/net-2026.js?v=45',
  './courses/net-2026-bank.js?v=45',
  './courses/py-2026.js?v=45',
  './courses/py-2026-bank.js?v=45',
  './courses/pg-2026.js?v=45',
  './courses/pg-2026-bank.js?v=45',
  './courses/math-2026.js?v=45',
  './courses/math-2026-bank.js?v=45',
  './courses/marx-2026.js?v=45',
  './courses/marx-2026-bank.js?v=45',
  './courses/lesson-drills.js?v=45',
  './js/labs-net.js?v=45',
  './js/labs-py.js?v=45',
  './js/labs-pg.js?v=45',
  './js/labs-math.js?v=45',
  './js/labs-marx.js?v=45',
  './js/engine.js?v=45',
  './js/recite-studio.js?v=45',
  './js/power-tools.js?v=45',
  './js/ai-tutor.js?v=45'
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

// 户外手机弱网秒开策略：
// 1. 带 ?v= 版本号的静态 JS/CSS 走 Cache-First（命中即 0ms 秒开，后台兜底回填缓存）
// 2. HTML 页面走 2.2s 超时竞速 Network-First（网络顺畅拿新版，地铁/弱网不白屏秒退缓存）
function fetchWithTimeout(req, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    fetch(req)
      .then((res) => {
        clearTimeout(timer);
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        resolve(res);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;

  if (url.search && url.search.indexOf('v=') >= 0) {
    e.respondWith(
      caches.match(e.request).then((cached) => {
        if (cached) return cached;
        return fetch(e.request).then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  e.respondWith(
    fetchWithTimeout(e.request, 2200).catch(() =>
      caches.match(e.request).then((cached) => cached || caches.match('./index.html'))
    )
  );
});
