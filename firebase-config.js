/* ============================================================
   Tharwat car — إعدادات التطبيق
   عبّي بيانات مشروع Firebase الجديد هنا فقط، ومش محتاج تلمس أي ملف تاني.
   ============================================================ */
window.MADRASATI = {

  appName: 'Tharwat car',
  version: '6.6',

  /* النطاق الوهمي اللي بتتعمل بيه إيميلات حسابات أولياء الأمور.
     مش لازم يكون نطاق حقيقي ولا محتاج تسجيل — Firebase بيستخدمه كمُعرِّف فقط،
     ومحدش بيبعت عليه إيميل ولا بيقدر يدخل بيه إلا بالكود. */
  parentDomain: 'parents.madrasati.app',

  /* نطاق حسابات المشرفين: المُعرِّف بيتكوّن من رقم الهاتف بس.
     الكود بيفضل كلمة مرور في Firebase Auth ومش بيتخزن في القاعدة. */
  staffDomain: 'staff.madrasati.app',

  /* رابط الـWorker بتاع الإشعارات. سيبه فاضي لحد ما الإرسال يبقى شغّال —
     الفاضي معناه إن مفيش أي إشعار دفع بيتبعت. */
  workerUrl: 'https://madrasati-push.outako946.workers.dev',

  /* رقم تواصل الإدارة اللي بيظهر على شاشة الدخول قبل تسجيل الدخول.
     لازم يبقى هنا لأن إعدادات القاعدة مش متاحة قبل الدخول. */
  supportPhone: '01505244825',

  firebase: {
    apiKey: "AIzaSyALqWA_xHlvxsULU-0n2SoQsXYP9MpUunA",
    authDomain: "madrasati-transport.firebaseapp.com",
    databaseURL: "https://madrasati-transport-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "madrasati-transport",
    storageBucket: "madrasati-transport.firebasestorage.app",
    messagingSenderId: "228700034188",
    appId: "1:228700034188:web:14f4219ecf66f7322157a9"
  }
};
