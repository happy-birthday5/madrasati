/* مدرستي — service worker
   بيخزّن ملفات التطبيق عشان يفتح بسرعة ولو النت ضعيف.
   ملاحظة مهمة: مش بنلمس أي طلب رايح لـ Firebase (قاعدة البيانات أو الدخول)
   عشان مانخزّنش بيانات حساسة ولا نكسر التحديث اللحظي. */

const CACHE = 'madrasati-v177';

const SHELL = [
  './',
  './index.html',
  './fonts.css',
  './styles.css',
  './backup.css',
  './app.js',
  './backup.js',
  './backend.js',
  './demo.js',
  './firebase-config.js',
  './manifest.webmanifest',
  './logo-v126.png',
  './ref-home-banner-v127.jpg',
  './ref-kids-hero-v127.jpg',
  './luxe-bg.jpg',
  './luxe-laurel.png',
  './luxe-crest.png',
  './luxe-corner.png',
  './ref-marble.jpg',
  './ref-corner-orn.png',
  './icon-v126-192.png',
  './icon-v126-512.png',
  './icon-maskable-v126-512.png'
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

  /* ملفات التطبيق: من الشبكة الأول، والكاش بديل لما النت يقع.
     بنستخدم cache: 'no-cache' عشان نتفادى كاش المتصفح نفسه (GitHub Pages
     بيحط max-age=600) — يعني كل ملف بيتأكد من السيرفر قبل الاستخدام،
     ولو ما اتغيرش بيرجع 304 من غير تحميل. */
  if (url.origin === self.location.origin && /\.(png|jpg|jpeg|webp|svg)$/i.test(url.pathname)) {
    /* الصور: بنعرض اللي في الكاش فورًا وبنحدّثه في الخلفية (stale-while-revalidate)
       عشان أي صورة بتتغيّر بنفس الاسم توصل من غير ما نبطّأ الفتح. */
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then(hit => {
        const net = fetch(new Request(req, { cache: 'no-cache' })).then(res => {
          if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    );
    return;
  }
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req, { cache: 'no-cache' }).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => {
        return caches.match(req, { ignoreSearch: true }).then(hit => {
          if (hit) return hit;
          if (req.mode === 'navigate') return caches.match('./index.html');
          return undefined;
        });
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

/* ---------- إشعارات الدفع (Push) ---------- */
self.addEventListener('push', event => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) {
    d = { body: event.data ? event.data.text() : '' };
  }
  const title = d.title || 'مدرستي';
  event.waitUntil(self.registration.showNotification(title, {
    body: d.body || '',
    tag: d.tag || 'madrasati',
    dir: 'rtl',
    lang: 'ar',
    icon: './icon-v126-192.png',
    badge: './icon-v126-192.png',
    data: d.data || {}
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  /* الرابط من الحِمل مش موثوق: لازم يكون نفس أصل التطبيق، وإلا نرجع للجذر */
  let target = './';
  try {
    const raw = event.notification.data && event.notification.data.url;
    if (raw) {
      const u = new URL(raw, self.location.origin);
      if (u.origin === self.location.origin) target = u.pathname + u.search + u.hash;
    }
  } catch (e) { target = './'; }
  event.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of list) {
      if ('focus' in c) { try { await c.focus(); } catch (e) {} return; }
    }
    if (self.clients.openWindow) await self.clients.openWindow(target);
  })());
});
