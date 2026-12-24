/* ============================================================
   مدرستي — إعدادات التطبيق
   عبّي بيانات مشروع Firebase الجديد هنا فقط، ومش محتاج تلمس أي ملف تاني.
   ============================================================ */
window.MADRASATI = {

  appName: 'مدرستي',
  version: '1.0',

  /* النطاق الوهمي اللي بتتعمل بيه إيميلات حسابات أولياء الأمور.
     مش لازم يكون نطاق حقيقي ولا محتاج تسجيل — Firebase بيستخدمه كمُعرِّف فقط،
     ومحدش بيبعت عليه إيميل ولا بيقدر يدخل بيه إلا بالكود. */
  parentDomain: 'parents.madrasati.app',

  firebase: {
    apiKey: "PASTE_API_KEY",
    authDomain: "PASTE_PROJECT.firebaseapp.com",
    databaseURL: "https://PASTE_PROJECT-default-rtdb.firebaseio.com",
    projectId: "PASTE_PROJECT",
    storageBucket: "PASTE_PROJECT.appspot.com",
    messagingSenderId: "PASTE_SENDER_ID",
    appId: "PASTE_APP_ID"
  }
};
