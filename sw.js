/* مدرستي — عامل إعادة ضبط مؤقت
   الأجهزة اللي لسه شايلة نسخة قديمة من التطبيق محفوظة في الكاش بتاعها
   مش بتاخد التحديث. العامل ده بيشيل كل الكاش، بيسجّل خروجه، وبيعيد تحميل
   التطبيق من الشبكة على رابط جديد — من غير ما المستخدم يمسح أي حاجة.
   مفيش أي معالجة للطلبات هنا، فبعد شيله الصفحة بتروح للشبكة على طول. */

self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map(function (k) { return caches.delete(k); }));
    } catch (e) {}
    try { await self.clients.claim(); } catch (e) {}
    try {
      const list = await self.clients.matchAll({ type: 'window' });
      list.forEach(function (c) {
        try {
          const u = new URL(c.url);
          u.searchParams.set('fresh', String(Date.now()));
          c.navigate(u.href);
        } catch (e) {}
      });
    } catch (e) {}
    try { await self.registration.unregister(); } catch (e) {}
  })());
});
