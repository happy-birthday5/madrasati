# madrasati-push — Cloudflare Worker

نسخة محفوظة في الريبو من الـWorker الشغّال على كلاودفلير، عشان يبقى عندنا كود الإشعارات مش بس على الحساب.

- **Worker name:** `madrasati-push`
- **Route:** `madrasati-push.outako946.workers.dev`
- **KV binding:** `PUSH_KV`
- **آخر نسخة منشورة:** `6fc13488`
- **تاريخ الحفظ في الريبو:** 2027-01-01
- **الملف:** `cloudflare/madrasati-push.js` — 35,235 بايت، ودي النسخة المنشورة نفسها (bundle من esbuild، فيها تعليقات `// src/...` بتوريك الملفات الأصلية).

## Variables (أسماء بس — القيم على كلاودفلير)
`ALLOWED_ORIGIN` · `FIREBASE_PROJECT_ID` · `MAX_RECIPIENTS` · `PER_MINUTE_CAP` · `VAPID_SUBJECT`

## Secrets (أسماء بس — القيم مش في الريبو ومش هتتحفظ فيه)
`FCM_CLIENT_EMAIL` · `FCM_PRIVATE_KEY` · `RTDB_SECRET` · `RTDB_URL` · `VAPID_PRIVATE_KEY` · `VAPID_PUBLIC_KEY`

## ملاحظة
الملف ده مرجع للقراءة والمراجعة. أي نشر من هنا لازم يتم من كلاودفلير (أو wrangler) بعد ما القيم تتحدد كـsecrets/variables، لأن الكود بيقرأها من env.
