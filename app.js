/* ============================================================
   مدرستي — الواجهة (app.js)
   واجهة واحدة، ودورين: الإدارة وولي الأمر.
   كل الصلاحيات متطبقة في قاعدة البيانات (rules.json)؛ الواجهة بتخفي
   الأزرار اللي مش من حقك كزيادة وضوح بس، مش كوسيلة حماية.
   ============================================================ */
(function () {
  'use strict';

  const CFG = window.MADRASATI || {};
  const MH = window.MH;
  const APP = CFG.appName || 'مدرستي';

  const appEl = document.getElementById('app');
  const modalRoot = document.getElementById('modalRoot');
  const toastWrap = document.getElementById('toastWrap');

  /* ---------------- أيقونات ---------------- */
  const I = {
    bus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17V6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5V17"/><path d="M4 17h16"/><path d="M4 11h16"/><path d="M8 4v7"/><path d="M16 4v7"/><circle cx="7.5" cy="19.5" r="1.5"/><circle cx="16.5" cy="19.5" r="1.5"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19.5c0-3 2.5-5.2 5.5-5.2s5.5 2.2 5.5 5.2"/><path d="M16.5 5.2a3 3 0 0 1 0 5.6"/><path d="M18 14.6c1.7.6 3 2.2 3 4.3"/></svg>',
    cash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 10v4M18 10v4"/></svg>',
    megaphone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4a2 2 0 0 0 2 2h1l9 4V4l-9 4H6a2 2 0 0 0-2 2z"/><path d="M19 9a3.5 3.5 0 0 1 0 6"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 12c0 4.1-3.8 7.4-8.5 7.4-1 0-2-.15-2.9-.42L4 20.5l1.3-3.6C4.2 15.6 3.5 13.9 3.5 12 3.5 7.9 7.3 4.6 12 4.6s8.5 3.3 8.5 7.4z"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4.5H6.5A1.5 1.5 0 0 0 5 6v12a1.5 1.5 0 0 0 1.5 1.5H15"/><path d="M18.5 12H10"/><path d="M15.5 8.5 19 12l-3.5 3.5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 7h15"/><path d="M9.5 7V5.5A1.5 1.5 0 0 1 11 4h2a1.5 1.5 0 0 1 1.5 1.5V7"/><path d="M6.5 7l.8 12a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4L17.5 7"/><path d="M10.5 11v6M13.5 11v6"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 5.5v-1a1 1 0 0 0-1-1h-9a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h1"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2.5c-5.24 0-9.5 4.26-9.5 9.5 0 1.68.44 3.32 1.28 4.76L2.5 21.5l4.86-1.27a9.46 9.46 0 0 0 4.68 1.22h.01c5.23 0 9.5-4.26 9.5-9.5s-4.27-9.45-9.51-9.45zm5.56 13.4c-.24.66-1.37 1.27-1.89 1.32-.52.05-1 .12-2.3-.44-1.55-.67-2.9-2.24-3.05-2.44-.15-.2-1.13-1.5-1.13-2.87 0-1.36.71-2.03.96-2.31.25-.28.55-.35.73-.35.18 0 .36 0 .52.01.17.01.4-.06.62.48.23.55.78 1.9.85 2.04.07.14.11.3.02.48-.09.19-.14.3-.28.46-.14.16-.29.36-.42.48-.14.14-.28.29-.12.57.16.28.71 1.17 1.52 1.9 1.04.93 1.72 1.22 1.99 1.36.27.14.43.12.59-.07.16-.19.68-.79.86-1.06.18-.28.36-.23.61-.14.25.09 1.58.75 1.85.89.27.14.45.2.52.32.07.11.07.65-.17 1.31z"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 20 4l-3.2 16-4.6-6.2L4 12z"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 9.5 17 19 7"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8v5"/><circle cx="12" cy="16.5" r=".9" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="9"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 4 1.5 5.5 1.5 5.5H5S6.5 14 6.5 10z"/><path d="M10 19a2 2 0 0 0 4 0"/></svg>',
    empty: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5z"/><path d="M4 8.5 12 13l8-4.5"/><path d="M12 13v7"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10-10a2.1 2.1 0 0 0-3-3L5 17v3z"/></svg>'
  };

  /* ---------------- أدوات ---------------- */
  const esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const TIME = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit' });
  const DAY = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' });

  function fmtTime(ts) { try { return TIME.format(new Date(ts)); } catch (e) { return ''; } }
  function fmtDay(ts) { try { return DAY.format(new Date(ts)); } catch (e) { return ''; } }
  function fmtWhen(ts) {
    if (!ts) return '';
    const d = new Date(ts), now = new Date();
    if (d.toDateString() === now.toDateString()) return 'اليوم · ' + fmtTime(ts);
    const y = new Date(now.getTime() - 86400000);
    if (d.toDateString() === y.toDateString()) return 'أمس · ' + fmtTime(ts);
    return fmtDay(ts) + ' · ' + fmtTime(ts);
  }
  function shortWhen(ts) {
    if (!ts) return '';
    const d = new Date(ts), now = new Date();
    if (d.toDateString() === now.toDateString()) return fmtTime(ts);
    const y = new Date(now.getTime() - 86400000);
    if (d.toDateString() === y.toDateString()) return 'أمس';
    return fmtDay(ts);
  }
  function initial(name) {
    const n = String(name || '').trim();
    return n ? n[0] : '؟';
  }
  function byName(a, b) {
    return String(a.name || '').localeCompare(String(b.name || ''), 'ar');
  }
  function coll(obj) {
    if (!obj) return [];
    return Object.keys(obj).map(k => Object.assign({ id: k }, obj[k]));
  }
  function sortByAtDesc(list) {
    return list.sort((a, b) => (b.at || 0) - (a.at || 0));
  }

  const ERR = {
    BAD_LOGIN: 'اسم الطالب أو الكود غلط. راجع البيانات، أو كلم الإدارة لو متأكد إنها صح.',
    INACTIVE: 'الحساب ده مش مفعّل. كلم الإدارة.',
    TOO_MANY: 'محاولات دخول كتير غلط. استنى شوية وحاول تاني.',
    NETWORK: 'مش قادر أوصل للسيرفر. اتأكد من النت وحاول تاني.',
    MISSING: 'اكتب اسم الطالب وكود الدخول.',
    'auth/invalid-email': 'صيغة البريد الإلكتروني غلط.',
    'auth/user-not-found': 'البريد أو كلمة المرور غلط.',
    'auth/wrong-password': 'البريد أو كلمة المرور غلط.',
    'auth/invalid-credential': 'البريد أو كلمة المرور غلط.',
    'auth/too-many-requests': 'محاولات كتير. استنى شوية وحاول تاني.',
    'auth/network-request-failed': 'النت واقف. حاول تاني.',
    'auth/operation-not-allowed': 'الدخول بالبريد مش مفعّل في المشروع. فعّل Email/Password من Firebase.',
    'auth/email-already-in-use': 'الإيميل مستخدم بالفعل.',
    NAME_REQUIRED: 'اكتب اسم الطالب.',
    CODE_SHORT: 'الكود لازم ٦ أرقام على الأقل.',
    PROVIDER_OFF: 'فعّل Email/Password من Firebase Console الأول.',
    AUTH_CREATE: 'مش قادر أعمل حساب دخول لولي الأمر. جرب تاني.',
    EMAIL_TAKEN: 'الاسم والكود دول مستخدمين لطالب تاني. غيّر الكود وجرب تاني.',
    EMPTY: 'اكتب الرسالة الأول.',
    NOT_FOUND: 'الطالب مش موجود.',
    NO_USER: 'لازم تكون مسجل دخول.',
    SDK_MISSING: 'مكتبات Firebase مش محمّلة. اتأكد من النت وحمّل الصفحة تاني.'
  };
  function errText(e) {
    const k = (e && (e.message || e.code)) || '';
    return ERR[k] || 'حصل خطأ غير متوقع. جرب تاني.';
  }

  /* ---------------- الحالة ---------------- */
  const state = {
    backend: null,
    demo: false,
    auth: null,
    booted: false,
    loginMode: 'parent',
    loginError: '',
    loginBusy: false,
    tab: 'students',
    q: '',
    students: null,
    anns: null,
    chats: null,
    chatSeen: {},
    annSeen: null,
    openChat: null,
    parentTab: 'group',
    lastAnnAt: 0,
    annsReady: false,
    lastMarkedAt: 0,
    sending: false
  };

  /* ---------------- توست ---------------- */
  function toast(msg, isErr) {
    const el = document.createElement('div');
    el.className = 'toast' + (isErr ? ' toast--err' : '');
    el.textContent = msg;
    toastWrap.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'opacity .2s, transform .2s';
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
      setTimeout(() => el.remove(), 220);
    }, 2600);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
      } catch (e2) { return false; }
    }
  }

  function appLink() {
    return (location.href.split('?')[0] || '').split('#')[0];
  }

  function waPhone(p) {
    let d = String(p || '').replace(/\D/g, '');
    if (!d) return '';
    if (d.indexOf('00') === 0) d = d.slice(2);
    if (d.indexOf('0') === 0) d = '20' + d.slice(1);
    return d;
  }

  function credsText(st) {
    return [
      'بيانات الدخول — ' + APP,
      '',
      'الطالب: ' + st.name,
      'كود الدخول: ' + st.code,
      '',
      'افتح الرابط:',
      appLink(),
      'اختار «ولي أمر» واكتب اسم الطالب والكود زي ما هما.',
      '',
      'الكود ده خاص بيك، من فضلك متبعتهوش لحد تاني.'
    ].join('\n');
  }

  /* ---------------- تشغيل ---------------- */
  function isConfigured(cfg) {
    const f = (cfg && cfg.firebase) || {};
    return !!(f.apiKey && f.databaseURL && !/^PASTE/.test(String(f.apiKey)));
  }

  function boot() {
    const demo = window.DemoBackend && /[?&]demo=1/.test(location.search);
    state.demo = demo;

    if (!demo && !isConfigured(CFG)) { renderSetupNeeded(); return; }
    if (!demo && !window.firebase) { renderSetupNeeded('SDK'); return; }

    const B = demo ? new window.DemoBackend(CFG) : new window.FirebaseBackend(CFG);
    state.backend = B;

    if (demo && window.__DEMO_PARAMS) {
      if (window.__DEMO_PARAMS.tab) state.tab = window.__DEMO_PARAMS.tab;
      if (window.__DEMO_PARAMS.chat) state.openChat = 's1';
      if (window.__DEMO_PARAMS.tab === 'chat') state.parentTab = 'chat';
    }

    try { B.init(); } catch (e) { renderSetupNeeded(); return; }
    B.onAuth(handleAuth);

    /* تشغيل الكاش (PWA) — بس على https أو localhost */
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('sw.js').catch(function () { /* مش مشكلة */ });
    }
  }

  function handleAuth(res) {
    state.booted = true;
    state.auth = res;

    if (res && res.role === 'admin') {
      attachAdmin();
    } else if (res && res.role === 'parent') {
      attachParent(res);
    } else {
      resetWatchers();
    }
    render();
  }

  function resetWatchers() {
    const B = state.backend;
    if (B && B._clearRefs) B._clearRefs();
    state.students = null; state.anns = null; state.chats = null;
    state.chatSeen = {}; state.annSeen = null; state.openChat = null;
    state.annsReady = false; state.lastAnnAt = 0; state.lastMarkedAt = 0;
  }

  function attachAdmin() {
    const B = state.backend;
    if (state._adminAttached) return;
    state._adminAttached = true;

    B.watchStudents(v => { state.students = v || {}; render(); });
    B.watchAnnouncements(v => { state.anns = v || {}; render(); });
    B.watchChats(v => { state.chats = v || {}; render(); });
    B.watchChatSeen(v => { state.chatSeen = v || {}; render(); });
  }

  function attachParent(res) {
    const B = state.backend;
    if (state._parentAttached) return;
    state._parentAttached = true;
    const sid = res.sid;

    B.watchStudent(sid, v => {
      if (v) {
        state.auth.student = Object.assign({ sid: sid }, v);
        state.auth.sid = sid;
        render();
      }
    });
    B.watchAnnouncements(v => {
      const prev = state.anns;
      state.anns = v || {};
      const list = sortByAtDesc(coll(state.anns));
      state.lastAnnAt = list.length ? (list[0].at || 0) : 0;
      if (state.annsReady && prev) {
        const oldIds = Object.keys(prev);
        const fresh = list.filter(a => oldIds.indexOf(a.id) === -1);
        if (fresh.length) notify(fresh[0].text);
      }
      state.annsReady = true;
      render();
    });
    B.watchAnnSeen(sid, v => { state.annSeen = v || 0; render(); });
    B.watchChat(sid, v => { state.parentMsgs = v || {}; render(); });
  }

  function notify(text) {
    try {
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      if (document.visibilityState === 'visible') return;
      new Notification(APP, { body: String(text || '').slice(0, 140), icon: 'icon-192.png', tag: 'ann' });
    } catch (e) { /* ignore */ }
  }

  /* ---------------- توجيه ---------------- */
  function render() {
    const a = state.auth;
    if (!a || !a.role) return renderLogin();
    if (a.role === 'admin') return renderAdmin();
    if (a.role === 'parent') return renderParent();
    if (a.role === 'unclaimed') return renderClaim();
    if (a.role === 'orphan') return renderOrphan();
    return renderLogin();
  }

  function brandMark() {
    return '<div class="brand-mark">' + I.bus + '</div>';
  }

  /* ---------------- شاشة الدخول ---------------- */
  function renderLogin() {
    const mode = state.loginMode;
    const isAdmin = mode === 'admin';

    appEl.innerHTML =
      '<div class="login">' +
        '<div class="brand">' + brandMark() +
          '<h1>' + esc(APP) + '</h1>' +
          '<p>توصيل الطلاب من وإلى المدرسة</p>' +
        '</div>' +
        '<div class="seg" role="tablist">' +
          '<button type="button" role="tab" class="' + (!isAdmin ? 'on' : '') + '" data-act="login-mode" data-id="parent">ولي أمر</button>' +
          '<button type="button" role="tab" class="' + (isAdmin ? 'on' : '') + '" data-act="login-mode" data-id="admin">الإدارة</button>' +
        '</div>' +
        '<form class="card login-card" id="loginForm" novalidate>' +
          (state.loginError ? '<div class="notice notice--danger" style="margin-bottom:14px">' + I.alert + '<span>' + esc(state.loginError) + '</span></div>' : '') +
          (isAdmin
            ? '<div class="field"><label for="admEmail">البريد الإلكتروني</label>' +
                '<input class="input" id="admEmail" name="email" type="email" inputmode="email" dir="ltr" autocomplete="username" placeholder="admin@example.com"></div>' +
              '<div class="field"><label for="admPass">كلمة المرور</label>' +
                '<input class="input" id="admPass" name="password" type="password" dir="ltr" autocomplete="current-password" placeholder="••••••••"></div>'
            : '<div class="field"><label for="pName">اسم الطالب</label>' +
                '<input class="input" id="pName" name="name" autocomplete="username" placeholder="زي ما هو مسجل عند الإدارة" enterkeyhint="next"></div>' +
              '<div class="field"><label for="pCode">كود الدخول</label>' +
                '<input class="input input--code" id="pCode" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="••••••"></div>') +
          '<button class="btn btn--primary btn--block" type="submit" id="loginBtn">' +
            (state.loginBusy ? 'لحظة…' : (isAdmin ? 'دخول الإدارة' : 'تسجيل الدخول')) +
          '</button>' +
          '<p class="hint hint--center">' +
            (isAdmin ? 'حساب الإدارة بيتعمل من Firebase Console مرة واحدة.'
                     : 'الكود واسم الطالب بتاخدهم من إدارة الخدمة.') +
          '</p>' +
        '</form>' +
        '<div class="foot">' + esc(APP) + ' · نسخة ' + esc(CFG.version || '1.0') + '</div>' +
      '</div>';

    const form = document.getElementById('loginForm');
    if (form) form.addEventListener('submit', onLoginSubmit);
    if (state.demo) {
      const hint = document.createElement('p');
      hint.className = 'hint hint--center';
      hint.textContent = 'وضع المعاينة: البيانات تجريبية ومش بتتحفظ.';
      const card = document.querySelector('.login-card');
      if (card) card.appendChild(hint);
    }
  }

  async function onLoginSubmit(e) {
    e.preventDefault();
    if (state.loginBusy) return;
    const form = e.target;
    const B = state.backend;
    state.loginError = '';

    state.loginBusy = true;
    renderLogin();

    try {
      if (state.loginMode === 'admin') {
        await B.signInAdmin(form.email.value, form.password.value);
      } else {
        const name = form.name.value;
        const code = form.code.value;
        if (!String(name).trim() || !String(code).trim()) throw new Error('MISSING');
        const st = await B.signInParent(name, code);
        state.auth = { role: 'parent', sid: st.sid, student: st };
        attachParent(state.auth);
      }
    } catch (err) {
      state.loginError = errText(err);
      state.loginBusy = false;
      renderLogin();
      return;
    }
    state.loginBusy = false;
    /* onAuthStateChanged هيعمل الرندر لوحده */
  }

  /* ---------------- شاشات حالة ---------------- */
  function renderSetupNeeded(kind) {
    appEl.innerHTML =
      '<div class="login">' +
        '<div class="brand">' + brandMark() + '<h1>' + esc(APP) + '</h1></div>' +
        '<div class="card login-card">' +
          '<h2 style="font-size:17px;font-weight:800;margin-bottom:6px">التطبيق لسه مش متوصل بمشروع Firebase</h2>' +
          '<p class="hint">' + (kind === 'SDK'
            ? 'مكتبات Firebase مش محمّلة. اتأكد من النت وحمّل الصفحة تاني.'
            : 'افتح ملف <b>firebase-config.js</b> وحط بيانات المشروع الجديد (apiKey و databaseURL…).') + '</p>' +
          '<p class="hint" style="margin-top:10px">وعايز تشوف التطبيق دلوقتي؟ افتح الرابط وفي آخره <b>?demo=1</b> وهتشتغل نسخة تجريبية بالكامل.</p>' +
        '</div>' +
      '</div>';
  }

  function renderClaim() {
    appEl.innerHTML =
      '<div class="login">' +
        '<div class="brand">' + brandMark() + '<h1>' + esc(APP) + '</h1>' +
          '<p>تفعيل حساب الإدارة</p></div>' +
        '<div class="card login-card">' +
          '<p class="hint">الحساب ده داخل، لكنه لسه مش متسجل كأدمن على التطبيق. المسؤول بيفعّله من إعدادات المشروع (config/adminUid). لو هو أنت، خلّص الخطوة دي وبعدين دوس تحديث.</p>' +
          '<div style="display:flex;flex-direction:column;gap:9px;margin-top:16px">' +
            '<button class="btn btn--primary btn--block" data-act="recheck">تحديث</button>' +
            '<button class="btn btn--ghost btn--block" data-act="signout">خروج</button>' +
          '</div>' +
          '<p class="hint" style="margin-top:12px">' + esc(state.auth && state.auth.email || '') + '</p>' +
        '</div>' +
      '</div>';
  }

  function renderOrphan() {
    appEl.innerHTML =
      '<div class="login">' +
        '<div class="brand">' + brandMark() + '<h1>' + esc(APP) + '</h1></div>' +
        '<div class="card login-card">' +
          '<div class="notice notice--warn">' + I.alert + '<span>الحساب ده مش مربوط بأي طالب في الخدمة. كلم الإدارة عشان ترتبهولك.</span></div>' +
          '<div style="margin-top:16px"><button class="btn btn--ghost btn--block" data-act="signout">خروج</button></div>' +
        '</div>' +
      '</div>';
  }

  /* ---------------- لوحة الإدارة ---------------- */
  function adminUnread() {
    const chats = state.chats || {};
    let total = 0;
    Object.keys(chats).forEach(sid => {
      const seen = state.chatSeen[sid] || 0;
      const msgs = (chats[sid] && chats[sid].messages) || {};
      Object.keys(msgs).forEach(mid => {
        const m = msgs[mid];
        if (m && m.from === 'parent' && (m.at || 0) > seen) total++;
      });
    });
    return total;
  }

  function renderAdmin() {
    const students = state.students || {};
    const count = Object.keys(students).length;
    const unread = adminUnread();
    const tabs = [
      { id: 'students', label: 'الطلاب' },
      { id: 'payments', label: 'المدفوعات' },
      { id: 'ann', label: 'الإعلانات' },
      { id: 'chats', label: 'المحادثات' }
    ];

    appEl.innerHTML =
      '<header class="topbar"><div class="topbar-inner">' +
        '<div class="avatar">إ</div>' +
        '<div class="grow"><h1>لوحة الإدارة</h1><div class="sub">' + esc(APP) + ' · ' + count + ' طالب</div></div>' +
        '<button class="icon-btn" data-act="signout" title="تسجيل الخروج">' + I.logout + '</button>' +
      '</div></header>' +
      '<div class="shell">' +
        '<nav class="seg tabs">' + tabs.map(t =>
          '<button data-act="tab" data-id="' + t.id + '" class="' + (state.tab === t.id ? 'on' : '') + '">' +
            esc(t.label) + (t.id === 'chats' && unread ? '<span class="tab-dot"></span>' : '') +
          '</button>').join('') +
        '</nav>' +
        '<main id="adminMain">' + adminBody() + '</main>' +
      '</div>';

    if (state.tab === 'chats' && state.openChat) scrollBottom();
  }

  function adminBody() {
    if (state.tab === 'students') return viewStudents();
    if (state.tab === 'payments') return viewPayments();
    if (state.tab === 'ann') return viewAnnAdmin();
    if (state.tab === 'chats') return state.openChat ? viewAdminThread(state.openChat) : viewChatList();
    return '';
  }

  function viewStudents() {
    if (!state.students) return '<div class="stack">' + '<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>' + '</div>';
    const q = MH.normName(state.q);
    let list = coll(state.students).sort(byName);
    if (q) {
      list = list.filter(s =>
        MH.normName(s.name).indexOf(q) >= 0 ||
        MH.normName(s.parentName).indexOf(q) >= 0 ||
        String(s.parentPhone || '').indexOf(state.q.trim()) >= 0 ||
        String(s.code || '').indexOf(state.q.trim()) >= 0
      );
    }

    const rows = list.map(s =>
      '<li class="card row row--tap" data-act="student-open" data-id="' + s.id + '">' +
        '<div class="avatar">' + esc(initial(s.name)) + '</div>' +
        '<div class="grow"><div class="name nowrap">' + esc(s.name) + '</div>' +
          '<div class="sub nowrap">' + (s.parentName ? 'ولي الأمر: ' + esc(s.parentName) : 'من غير اسم ولي أمر') + '</div></div>' +
        '<div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px">' +
          '<span class="chip ' + (s.paid ? 'chip--ok' : 'chip--warn') + '">' + (s.paid ? 'مدفوع' : 'لم يُدفع') + '</span>' +
          '<span class="chip chip--mute" style="font-variant-numeric:tabular-nums">' + esc(s.code || '') + '</span>' +
        '</div>' +
      '</li>').join('');

    return '<div class="stack">' +
      '<div class="card searchbar">' + I.search +
        '<input id="q" placeholder="ابحث بالاسم أو رقم الهاتف أو الكود" value="' + esc(state.q) + '" autocomplete="off">' +
        '<span class="chip chip--mute">' + list.length + '</span>' +
      '</div>' +
      '<button class="btn btn--primary btn--block" data-act="student-add">' + I.plus + ' إضافة طالب</button>' +
      (list.length
        ? '<ul class="list">' + rows + '</ul>'
        : '<div class="card empty"><div class="ico">' + I.users + '</div><b>' +
            (state.q ? 'مفيش نتايج للبحث' : 'مفيش طلاب لسه') + '</b><p>' +
            (state.q ? 'جرب اسم تاني أو امسح البحث.' : 'ابدأ بإضافة أول طالب.') + '</p></div>') +
      '</div>';
  }

  function viewPayments() {
    if (!state.students) return '<div class="skeleton"></div>';
    const all = coll(state.students);
    const paid = all.filter(s => s.paid);
    const unpaid = all.filter(s => !s.paid);
    const rows = unpaid.concat(paid).sort((a, b) => 0).map(s =>
      '<li class="card row">' +
        '<div class="avatar avatar--sm">' + esc(initial(s.name)) + '</div>' +
        '<div class="grow"><div class="name nowrap">' + esc(s.name) + '</div>' +
          '<div class="sub nowrap">' + (s.parentName ? esc(s.parentName) : '—') + '</div></div>' +
        '<span class="chip ' + (s.paid ? 'chip--ok' : 'chip--warn') + '">' + (s.paid ? 'مدفوع' : 'لم يُدفع') + '</span>' +
        '<label class="switch"><input type="checkbox" data-act="pay-toggle" data-id="' + s.id + '"' + (s.paid ? ' checked' : '') + '><span></span></label>' +
      '</li>').join('');

    return '<div class="stack">' +
      '<div class="stats">' +
        '<div class="stat card stat--ok"><b>' + paid.length + '</b><span>مدفوع</span></div>' +
        '<div class="stat card stat--warn"><b>' + unpaid.length + '</b><span>لم يُدفع</span></div>' +
        '<div class="stat card"><b>' + all.length + '</b><span>الإجمالي</span></div>' +
      '</div>' +
      '<p class="hint">دوس على المفتاح لتغيير الحالة. التغيير بيوصل لولي الأمر على طول.</p>' +
      (all.length ? '<ul class="list">' + rows + '</ul>'
        : '<div class="card empty"><div class="ico">' + I.cash + '</div><b>مفيش طلاب لسه</b><p>ضيف طلاب من تاب الطلاب الأول.</p></div>') +
      '</div>';
  }

  function viewAnnAdmin() {
    const list = sortByAtDesc(coll(state.anns));
    const items = list.map(a =>
      '<li class="card ann"><p>' + esc(a.text) + '</p>' +
        '<div class="meta"><span class="who">الإدارة</span><span>·</span><span>' + esc(fmtWhen(a.at)) + '</span>' +
          '<span class="grow"></span>' +
          '<button class="icon-btn" style="width:30px;height:30px;border:0;background:none;color:#9aa8a2" data-act="ann-del" data-id="' + a.id + '" title="حذف">' + I.trash + '</button>' +
        '</div></li>').join('');

    return '<div class="stack">' +
      '<form class="card composer" id="annForm">' +
        '<textarea class="textarea" name="text" placeholder="اكتب إعلان لكل أولياء الأمور…" maxlength="2000"></textarea>' +
        '<div class="composer-actions">' +
          '<span class="hint">هيوصل لكل أولياء الأمور، ومحدش يقدر يرد عليه.</span>' +
          '<button class="btn btn--primary btn--sm" type="submit">نشر</button>' +
        '</div>' +
      '</form>' +
      (list.length ? '<ul class="feed">' + items + '</ul>'
        : '<div class="card empty"><div class="ico">' + I.megaphone + '</div><b>مفيش إعلانات</b><p>أول إعلان تكتبه هيظهر لكل أولياء الأمور.</p></div>') +
      '</div>';
  }

  function chatMeta(sid) {
    const st = (state.students || {})[sid] || {};
    const msgs = ((state.chats || {})[sid] || {}).messages || {};
    const list = sortByAtDesc(coll(msgs));
    const seen = state.chatSeen[sid] || 0;
    const unread = list.filter(m => m.from === 'parent' && (m.at || 0) > seen).length;
    return {
      student: st,
      last: list[0] || null,
      unread: unread,
      title: st.parentName || st.name || 'ولي أمر',
      subtitle: st.name ? 'ولي أمر ' + st.name : ''
    };
  }

  function viewChatList() {
    if (!state.students) return '<div class="skeleton"></div>';
    const students = coll(state.students);
    const rows = students.map(s => {
      const meta = chatMeta(s.id);
      const last = meta.last;
      const sub = last
        ? (last.from === 'admin' ? 'أنت: ' : '') + String(last.text || '').replace(/\s+/g, ' ')
        : 'ابدأ محادثة';
      return { s: s, meta: meta, sub: sub, at: last ? last.at : 0 };
    }).sort((a, b) => {
      if (a.meta.unread !== b.meta.unread) return b.meta.unread - a.meta.unread;
      if (a.at !== b.at) return b.at - a.at;
      return byName(a.s, b.s);
    });

    const items = rows.map(r =>
      '<li class="card row row--tap" data-act="chat-open" data-id="' + r.s.id + '">' +
        '<div class="avatar">' + esc(initial(r.meta.title)) + '</div>' +
        '<div class="grow">' +
          '<div class="row-top"><div class="name nowrap">' + esc(r.meta.title) + '</div>' +
            (r.at ? '<span class="when">' + esc(shortWhen(r.at)) + '</span>' : '') + '</div>' +
          '<div class="sub nowrap">' + esc(r.sub) + '</div>' +
        '</div>' +
        (r.meta.unread ? '<span class="badge">' + r.meta.unread + '</span>' : '') +
      '</li>').join('');

    return '<div class="stack">' +
      '<div class="notice">' + I.chat + '<span>محادثة خاصة لكل ولي أمر. محدش بيشوف محادثة حد تاني — لا أولياء الأمور ولا غيرهم.</span></div>' +
      (rows.length ? '<ul class="list">' + items + '</ul>'
        : '<div class="card empty"><div class="ico">' + I.chat + '</div><b>مفيش أولياء أمور لسه</b><p>ضيف طالب الأول.</p></div>') +
      '</div>';
  }

  function bubbleHtml(m, meFrom) {
    const mine = m.from === meFrom;
    return '<div class="bubble ' + (mine ? 'bubble--me' : 'bubble--them') + '">' +
      esc(m.text) + '<span class="t">' + esc(fmtTime(m.at)) + '</span></div>';
  }

  function viewAdminThread(sid) {
    const meta = chatMeta(sid);
    const msgs = sortByAtDesc(coll(((state.chats || {})[sid] || {}).messages)).reverse();
    const phone = meta.student.parentPhone;

    return '<div class="thread">' +
      '<div class="thread-head">' +
        '<button class="icon-btn" data-act="chat-back" title="رجوع">' + I.back + '</button>' +
        '<div class="avatar avatar--sm">' + esc(initial(meta.title)) + '</div>' +
        '<div class="grow"><div class="name">' + esc(meta.title) + '</div>' +
          '<div class="sub">' + esc(meta.subtitle) + '</div></div>' +
        (phone ? '<a class="icon-btn" href="https://wa.me/' + esc(waPhone(phone)) + '" target="_blank" rel="noopener" title="واتساب">' + I.whatsapp + '</a>' : '') +
      '</div>' +
      '<div class="chat-wrap">' +
        '<div class="bubbles">' +
          (msgs.length ? msgs.map(m => bubbleHtml(m, 'admin')).join('')
            : '<div class="bubble bubble--system">ابدأ المحادثة مع ' + esc(meta.title) + '</div>') +
        '</div>' +
        '<form class="chat-form" id="chatForm" data-sid="' + esc(sid) + '">' +
          '<input class="input" name="text" placeholder="اكتب رسالة…" autocomplete="off" maxlength="2000">' +
          '<button class="send-btn" type="submit" title="إرسال">' + I.send + '</button>' +
        '</form>' +
      '</div>' +
    '</div>';
  }

  /* ---------------- واجهة ولي الأمر ---------------- */
  function renderParent() {
    const st = (state.auth && state.auth.student) || {};
    const sid = state.auth && state.auth.sid;
    const anns = sortByAtDesc(coll(state.anns));
    const seen = state.annSeen || 0;
    const unread = anns.filter(a => (a.at || 0) > seen).length;

    appEl.innerHTML =
      '<header class="topbar"><div class="topbar-inner">' +
        '<div class="avatar">' + esc(initial(st.name)) + '</div>' +
        '<div class="grow"><h1>' + esc(APP) + '</h1>' +
          '<div class="sub nowrap">' + esc(st.name || '') + (st.parentName ? ' · ' + esc(st.parentName) : '') + '</div></div>' +
        '<button class="icon-btn" data-act="signout" title="تسجيل الخروج">' + I.logout + '</button>' +
      '</div></header>' +
      '<div class="shell">' +
        '<nav class="seg tabs">' +
          '<button data-act="ptab" data-id="group" class="' + (state.parentTab === 'group' ? 'on' : '') + '">' +
            'الجروب' + (unread ? '<span class="tab-dot"></span>' : '') + '</button>' +
          '<button data-act="ptab" data-id="chat" class="' + (state.parentTab === 'chat' ? 'on' : '') + '">المحادثة</button>' +
        '</nav>' +
        '<main>' + (state.parentTab === 'chat' ? viewParentChat(sid) : viewParentGroup(st, anns)) + '</main>' +
      '</div>';

    if (state.parentTab === 'chat') scrollBottom();
    if (state.parentTab === 'group') maybeMarkAnnSeen();
  }

  function viewParentGroup(st, anns) {
    const payCard = st.paid
      ? '<div class="card pay-card pay-card--ok"><div class="ico">' + I.check + '</div>' +
          '<div class="grow"><div class="name">الاشتراك الشهري</div>' +
          '<div class="sub">تم الدفع' + (st.paidAt ? ' · ' + esc(fmtDay(st.paidAt)) : '') + '</div></div>' +
          '</div>'
      : '<div class="card pay-card pay-card--warn"><div class="ico">' + I.alert + '</div>' +
          '<div class="grow"><div class="name">الاشتراك الشهري</div>' +
          '<div class="sub">لو دفعت وحالتك لسه كده، كلم الإدارة في المحادثة.</div></div>' +
          '</div>';

    const items = anns.map(a =>
      '<li class="card ann ann--readonly"><p>' + esc(a.text) + '</p>' +
        '<div class="meta"><span class="who">الإدارة</span><span>·</span><span>' + esc(fmtWhen(a.at)) + '</span></div>' +
      '</li>').join('');

    return '<div class="stack">' +
      payCard +
      '<div class="notice">' + I.bell + '<span>الجروب للقراءة فقط. أي استفسار ابعته للإدارة في تاب المحادثة.</span></div>' +
      (anns.length ? '<ul class="feed">' + items + '</ul>'
        : '<div class="card empty"><div class="ico">' + I.megaphone + '</div><b>مفيش إعلانات لسه</b><p>أول ما الإدارة تنشر حاجة هتلاقيها هنا.</p></div>') +
      (('Notification' in window) && Notification.permission === 'default'
        ? '<button class="btn btn--ghost btn--block" data-act="enable-notif">' + I.bell + ' فعّل إشعارات الإعلانات</button>'
        : '') +
      '</div>';
  }

  function viewParentChat(sid) {
    const msgs = sortByAtDesc(coll(state.parentMsgs)).reverse();
    return '<div class="chat-wrap">' +
      '<div class="thread-head">' +
        '<div class="avatar avatar--sm">' + esc(initial('إدارة')) + '</div>' +
        '<div class="grow"><div class="name">الإدارة</div>' +
          '<div class="sub">محادثة خاصة بينك وبين إدارة الخدمة</div></div>' +
      '</div>' +
      '<div class="bubbles">' +
        (msgs.length ? msgs.map(m => bubbleHtml(m, 'parent')).join('')
          : '<div class="bubble bubble--system">اكتب رسالتك للإدارة من هنا</div>') +
      '</div>' +
      '<form class="chat-form" id="chatForm" data-sid="' + esc(sid) + '">' +
        '<input class="input" name="text" placeholder="اكتب رسالتك للإدارة…" autocomplete="off" maxlength="2000">' +
        '<button class="send-btn" type="submit" title="إرسال">' + I.send + '</button>' +
      '</form>' +
    '</div>';
  }

  function maybeMarkAnnSeen() {
    if (!state.auth || state.auth.role !== 'parent') return;
    if (!state.lastAnnAt) return;
    const seen = state.annSeen || 0;
    const now = Date.now();
    if (state.lastAnnAt <= seen) return;
    if (now - state.lastMarkedAt < 3000) return;
    state.lastMarkedAt = now;
    state.backend.markAnnSeen(state.auth.sid, now).catch(() => {});
  }

  function scrollBottom() {
    requestAnimationFrame(() => {
      const el = document.querySelector('.bubbles');
      if (el) el.scrollTop = el.scrollHeight;
    });
  }

  /* ---------------- مودال الطالب ---------------- */
  function openSheet(html) {
    modalRoot.innerHTML = '<div class="overlay" data-act="backdrop"><div class="sheet" role="dialog" aria-modal="true">' + html + '</div></div>';
    const first = modalRoot.querySelector('input, textarea, button');
    if (first) setTimeout(() => { try { first.focus({ preventScroll: true }); } catch (e) {} }, 60);
  }
  function closeSheet() { modalRoot.innerHTML = ''; }

  function openStudentSheet(sid) {
    const st = sid ? (state.students || {})[sid] : null;
    const editing = !!st;
    const code = editing ? st.code : MH.randCode(6);

    openSheet(
      '<div class="sheet-grip"></div>' +
      '<h2>' + (editing ? 'بيانات الطالب' : 'إضافة طالب') + '</h2>' +
      '<p class="sheet-sub">' + (editing ? 'أي تعديل هنا بيوصل لولي الأمر على طول.' : 'الطالب بيدخل باسمه والكود اللي هيتولد هنا.') + '</p>' +
      '<form id="studentForm" data-sid="' + (editing ? esc(sid) : '') + '" novalidate>' +
        '<div class="field"><label>اسم الطالب</label>' +
          '<input class="input" name="name" value="' + esc(editing ? st.name : '') + '" placeholder="الاسم الثلاثي" required></div>' +
        '<div class="field"><label>اسم ولي الأمر</label>' +
          '<input class="input" name="parentName" value="' + esc(editing ? st.parentName || '' : '') + '" placeholder="اسم الأب أو الأم"></div>' +
        '<div class="field"><label>رقم الهاتف</label>' +
          '<input class="input" name="parentPhone" dir="ltr" inputmode="tel" value="' + esc(editing ? st.parentPhone || '' : '') + '" placeholder="01xxxxxxxxx"></div>' +
        '<div class="field"><label>الصف / المدرسة <span class="muted">(اختياري)</span></label>' +
          '<input class="input" name="grade" value="' + esc(editing ? st.grade || '' : '') + '" placeholder="مثال: الثالث الابتدائي"></div>' +
        '<div class="field"><label>كود الدخول</label>' +
          '<div style="display:flex;gap:8px;align-items:stretch">' +
            '<input class="input input--code" name="code" value="' + esc(code) + '" maxlength="10" inputmode="numeric"' + (editing ? '' : '') + '>' +
            '<button type="button" class="btn btn--ghost" data-act="regen-code" style="flex:none">كود جديد</button>' +
          '</div>' +
          '<p class="hint">' + (editing
            ? 'لو غيّرت الكود، الكود القديم يبقى ملغي فوراً — وابعت الجديد لولي الأمر.'
            : '٦ أرقام. ابعت الكود لولي الأمر مع اسم الطالب.') + '</p>' +
        '</div>' +
        '<div class="field"><label>حالة الدفع</label>' +
          '<div class="card card--flat row" style="border:1.5px solid var(--line);padding:10px 14px">' +
            '<div class="grow"><div class="name">تم دفع الاشتراك</div><div class="sub">بتقدر تغيّرها في أي وقت من تاب المدفوعات</div></div>' +
            '<label class="switch"><input type="checkbox" name="paid"' + (editing && st.paid ? ' checked' : '') + '><span></span></label>' +
          '</div>' +
        '</div>' +
        '<div class="sheet-actions">' +
          '<button class="btn btn--primary" type="submit">' + (editing ? 'حفظ التعديلات' : 'إضافة الطالب') + '</button>' +
          (editing
            ? '<div style="display:flex;gap:9px">' +
                '<button type="button" class="btn btn--ghost grow" data-act="copy-creds" data-id="' + esc(sid) + '">' + I.copy + ' نسخ بيانات الدخول</button>' +
                '<button type="button" class="btn btn--ghost grow" data-act="wa-creds" data-id="' + esc(sid) + '">' + I.whatsapp + ' واتساب</button>' +
              '</div>' +
              '<button type="button" class="btn btn--danger" data-act="del-student" data-id="' + esc(sid) + '">' + I.trash + ' حذف الطالب</button>'
            : '') +
          '<button class="btn btn--ghost" type="button" data-act="close-sheet">إلغاء</button>' +
        '</div>' +
      '</form>'
    );
  }

  async function submitStudent(e) {
    e.preventDefault();
    const form = e.target;
    const sid = form.dataset.sid;
    const B = state.backend;
    const btn = form.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.textContent = 'لحظة…'; }

    const data = {
      name: form.name.value.trim(),
      parentName: form.parentName.value.trim(),
      parentPhone: form.parentPhone.value.trim(),
      grade: form.grade.value.trim(),
      code: form.code.value.trim(),
      paid: form.paid.checked
    };

    try {
      if (!data.name) throw new Error('NAME_REQUIRED');
      if (data.code.length < 6) throw new Error('CODE_SHORT');
      if (sid) {
        await B.updateStudent(sid, data);
        toast('تم حفظ التعديلات');
      } else {
        await B.createStudent(data);
        toast('تمت إضافة ' + data.name);
      }
      closeSheet();
    } catch (err) {
      toast(errText(err), true);
      if (btn) { btn.disabled = false; btn.textContent = sid ? 'حفظ التعديلات' : 'إضافة الطالب'; }
    }
  }

  function confirmSheet(opts) {
    openSheet(
      '<div class="sheet-grip"></div>' +
      '<h2>' + esc(opts.title) + '</h2>' +
      '<p class="sheet-sub">' + esc(opts.body) + '</p>' +
      '<div class="sheet-actions">' +
        '<button class="btn ' + (opts.danger ? 'btn--danger' : 'btn--primary') + '" type="button" data-act="confirm-yes">' + esc(opts.confirm) + '</button>' +
        '<button class="btn btn--ghost" type="button" data-act="close-sheet">إلغاء</button>' +
      '</div>'
    );
    modalRoot.querySelector('[data-act="confirm-yes"]').addEventListener('click', async () => {
      closeSheet();
      try { await opts.onConfirm(); }
      catch (err) { toast(errText(err), true); }
    }, { once: true });
  }

  /* ---------------- أحداث ---------------- */
  appEl.addEventListener('click', async e => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    const id = el.dataset.id;
    const B = state.backend;

    if (act === 'login-mode') {
      state.loginMode = id;
      state.loginError = '';
      renderLogin();
      return;
    }
    if (act === 'signout') {
      resetWatchers();
      state._adminAttached = false;
      state._parentAttached = false;
      state.auth = null;
      try { await B.signOut(); } catch (err) {}
      render();
      return;
    }
    if (act === 'recheck') {
      try {
        const r = await B.recheck();
        state.auth = r;
        if (r && r.role === 'parent') attachParent(r);
        render();
        if (r && r.role === 'unclaimed') toast('لسه مش متسجل كأدمن', true);
      } catch (err) { toast(errText(err), true); }
      return;
    }
    if (act === 'tab') {
      state.tab = id;
      state.openChat = null;
      render();
      return;
    }
    if (act === 'ptab') {
      state.parentTab = id;
      render();
      return;
    }
    if (act === 'student-add') { openStudentSheet(null); return; }
    if (act === 'student-open') { openStudentSheet(id); return; }
    if (act === 'chat-open') {
      state.openChat = id;
      const meta = chatMeta(id);
      if (meta.unread) B.markChatSeen(id, Date.now()).catch(() => {});
      render();
      return;
    }
    if (act === 'chat-back') { state.openChat = null; render(); return; }
    if (act === 'ann-del') {
      const a = (state.anns || {})[id];
      confirmSheet({
        title: 'حذف الإعلان؟',
        body: 'الإعلان هيختفي من عند كل أولياء الأمور.',
        confirm: 'احذف الإعلان',
        danger: true,
        onConfirm: async () => { await B.deleteAnnouncement(id); toast('تم حذف الإعلان'); }
      });
      return;
    }
    if (act === 'enable-notif') {
      try {
        const p = await Notification.requestPermission();
        if (p === 'granted') toast('الإشعارات اتفعلت');
        else toast('الإشعارات مش مفعّلة', true);
      } catch (err) { toast('مش قادر أفعّل الإشعارات', true); }
      render();
      return;
    }
  });

  appEl.addEventListener('submit', async e => {
    const B = state.backend;
    if (e.target.id === 'annForm') {
      e.preventDefault();
      const form = e.target;
      const ta = form.querySelector('textarea');
      const btn = form.querySelector('button[type="submit"]');
      const text = ta.value.trim();
      if (!text) { toast('اكتب الإعلان الأول', true); return; }
      btn.disabled = true;
      try {
        await B.addAnnouncement(text);
        ta.value = '';
        toast('تم نشر الإعلان');
      } catch (err) { toast(errText(err), true); }
      btn.disabled = false;
      return;
    }
    if (e.target.id === 'chatForm') {
      e.preventDefault();
      const form = e.target;
      const sid = form.dataset.sid;
      const input = form.querySelector('input[name="text"]');
      const text = input.value.trim();
      if (!text) return;
      const role = state.auth && state.auth.role;
      input.value = '';
      try {
        if (role === 'admin') {
          await B.sendChatMessage(sid, text, 'admin', 'الإدارة');
          B.markChatSeen(sid, Date.now()).catch(() => {});
        } else {
          await B.sendChatMessage(sid, text, 'parent', (state.auth.student && state.auth.student.parentName) || 'ولي أمر');
        }
      } catch (err) {
        input.value = text;
        toast(errText(err), true);
      }
      return;
    }
  });

  appEl.addEventListener('input', e => {
    if (e.target.id === 'q') {
      state.q = e.target.value;
      const main = document.getElementById('adminMain');
      if (main) {
        const pos = e.target.selectionStart;
        main.innerHTML = adminBody();
        const q = document.getElementById('q');
        if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (err) {} }
      }
    }
  });

  appEl.addEventListener('change', async e => {
    const el = e.target;
    if (el.dataset && el.dataset.act === 'pay-toggle') {
      const sid = el.dataset.id;
      const paid = el.checked;
      try {
        await state.backend.setPaid(sid, paid);
        toast(paid ? 'اتسجل: تم الدفع' : 'اتسجل: لم يتم الدفع');
      } catch (err) {
        el.checked = !paid;
        toast(errText(err), true);
      }
    }
  });

  /* أحداث المودال */
  modalRoot.addEventListener('click', async e => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    const id = el.dataset.id;

    if (act === 'backdrop' && e.target === el) { closeSheet(); return; }
    if (act === 'close-sheet') { closeSheet(); return; }
    if (act === 'regen-code') {
      const input = modalRoot.querySelector('input[name="code"]');
      if (input) input.value = MH.randCode(6);
      return;
    }
    if (act === 'copy-creds') {
      const st = (state.students || {})[id];
      if (!st) return;
      const ok = await copyText(credsText(st));
      toast(ok ? 'تم نسخ بيانات الدخول' : 'مش قادر أنسخ — حدد النص وانسخه يدوي', !ok);
      return;
    }
    if (act === 'wa-creds') {
      const st = (state.students || {})[id];
      if (!st) return;
      const phone = waPhone(st.parentPhone);
      const url = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(credsText(st));
      window.open(url, '_blank', 'noopener');
      return;
    }
    if (act === 'del-student') {
      const st = (state.students || {})[id];
      if (!st) return;
      confirmSheet({
        title: 'حذف ' + st.name + '؟',
        body: 'هيتشال ملفه ومدفوعاته ومحادثته، وكود الدخول بتاعه هيبقى ملغي. مش هينفع نرجّعهم تاني.',
        confirm: 'احذف الطالب',
        danger: true,
        onConfirm: async () => {
          await state.backend.deleteStudent(id);
          toast('تم حذف ' + st.name);
        }
      });
      return;
    }
  });

  modalRoot.addEventListener('submit', e => {
    if (e.target.id === 'studentForm') submitStudent(e);
  });

  modalRoot.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeSheet();
  });

  /* ---------------- إقلاع ---------------- */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

})();
