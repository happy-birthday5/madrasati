/* مدرستي — service worker
   بيخزّن ملفات التطبيق عشان يفتح بسرعة ولو النت ضعيف.
   ملاحظة مهمة: مش بنلمس أي طلب رايح لـ Firebase (قاعدة البيانات أو الدخول)
   عشان مانخزّنش بيانات حساسة ولا نكسر التحديث اللحظي. */

const CACHE = 'madrasati-v3';

const SHELL = [
  './',
  './index.html',
  './fonts.css',
  './styles.css',
  './app.js',
  './backend.js',
  './demo.js',
  './firebase-config.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

/* النطاقات المسموح نخزّن منها (مكتبات Firebase) */
const CDN = [
  'www.gstatic.com'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => {
      /* كل ملف لوحده: لو واحد فشل، الباقي يكمل */
      return Promise.all(SHELL.map(url =>
        cache.add(new Request(url, { cache: 'reload' })).catch(() => null)
      ));
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  /* Firebase والطلبات الخارجية التانية: سيبها للشبكة زي ما هي */
  if (CDN.indexOf(url.hostname) === -1 && url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/__/') === 0) return;

  /* ملفات التطبيق: من الكاش فوراً، والتحديث في الخلفية */
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req).then(hit => {
        const net = fetch(req).then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(req, copy));
          }
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    );
    return;
  }

  /* المكتبات والخطوط: من الكاش، وتحديث بالخلفية */
  event.respondWith(
    caches.open(CACHE).then(cache =>
      cache.match(req).then(hit => {
        const net = fetch(req).then(res => {
          if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    )
  );
});
