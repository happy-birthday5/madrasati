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
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 4 1.5 5.5 1.5 5.5H5S6.5 14 6.5 10z"/><path d="M10 19a2 2 0 0 0 4 0"/></svg>',
    empty: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5z"/><path d="M4 8.5 12 13l8-4.5"/><path d="M12 13v7"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10-10a2.1 2.1 0 0 0-3-3L5 17v3z"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M9.5 20.5v-6h5v6"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.8 20c0-3.4 3.2-5.8 7.2-5.8s7.2 2.4 7.2 5.8"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5h3l1.3 3.6-2 1.4a11 11 0 0 0 5.7 5.7l1.4-2 3.6 1.3v3a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z"/></svg>',
    flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 20V4"/><path d="M6 4.5h9.5l-1.6 3.4 1.6 3.4H6"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h9M17 7h3"/><path d="M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/></svg>',
    route: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="M8.2 6h5.3A3.5 3.5 0 0 1 17 9.5v.5a3.5 3.5 0 0 1-3.5 3.5H10A3.5 3.5 0 0 0 6.5 17v.8"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m5 17 4.5-4.2 3.2 2.8 2.6-2.3L20 17"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h6l-.8 5.2 3 2.6v1.4H13v6l-1 .8-1-.8v-6H6.8v-1.4l3-2.6z"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5.5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17"/><path d="M8 3.5v4M16 3.5v4"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>',
    van: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 16V9.5A2 2 0 0 1 4.5 7.5h9.7c.6 0 1.2.3 1.6.8l3.3 4.2c.3.4.4.8.4 1.2V16"/><path d="M2.5 16h19"/><path d="M2.5 12.5h13"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/></svg>',
    install: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="6.5" y="2.8" width="11" height="18.4" rx="2.6"/><path d="M12 7v6"/><path d="M9.4 10.4 12 13l2.6-2.6"/><path d="M10.5 18.2h3"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="6" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18" cy="12" r="1.7"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20V6"/><path d="M4 9l3-3 3 3"/><path d="M17 4v14"/><path d="M14 15l3 3 3-3"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 20V11"/><path d="M12 20V5"/><path d="M19 20v-6"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5v10"/><path d="M8.6 6.9 12 3.5l3.4 3.4"/><path d="M6 12v6.5A1.5 1.5 0 0 0 7.5 20h9a1.5 1.5 0 0 0 1.5-1.5V12"/></svg>'
  };

  /* ---------------- تثبيت التطبيق على الموبايل ---------------- */
  const INSTALL = {
    KEY_DONE: 'madrasati.install.done',
    KEY_SNOOZE: 'madrasati.install.snooze',
    SNOOZE_DAYS: 3,
    deferred: null,
    installedEvent: false,

    flag(k) { try { return localStorage.getItem(k) === '1'; } catch (e) { return false; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },

    /* متثبت خلاص؟ (تشغيل من الشاشة الرئيسية) */
    isStandalone() {
      const q = ['(display-mode: standalone)', '(display-mode: minimal-ui)', '(display-mode: fullscreen)'];
      for (let i = 0; i < q.length; i++) {
        try { if (window.matchMedia && window.matchMedia(q[i]).matches) return true; } catch (e) {}
      }
      return !!(window.navigator && window.navigator.standalone === true);
    },
    isInstalled() { return this.isStandalone() || this.flag(this.KEY_DONE) || this.installedEvent; },

    isIOS() {
      const ua = navigator.userAgent || '';
      if (/iPad|iPhone|iPod/.test(ua)) return true;
      return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
    },

    canPrompt() { return !!this.deferred; },

    snoozed() {
      let t = 0;
      try { t = parseInt(localStorage.getItem(this.KEY_SNOOZE) || '0', 10) || 0; } catch (e) { t = 0; }
      return t > 0 && (Date.now() - t) < this.SNOOZE_DAYS * 86400000;
    },
    snooze() { this.set(this.KEY_SNOOZE, String(Date.now())); },
    markDone() { this.set(this.KEY_DONE, '1'); },

    /* نعرض كارت الدخول؟ */
    showOnLogin() { return !this.isInstalled() && !this.snoozed(); },

    async prompt() {
      const ev = this.deferred;
      if (!ev) return { ok: false, reason: this.isIOS() ? 'ios' : 'noprompt' };
      this.deferred = null;
      try { ev.prompt(); } catch (e) { return { ok: false, reason: 'error' }; }
      let outcome = 'dismissed';
      try {
        /* لو المتصفح ما ردّش (نادر)، منقفلش الشاشة على المستخدم */
        const choice = await Promise.race([
          ev.userChoice,
          new Promise(res => setTimeout(() => res({ outcome: 'timeout' }), 15000))
        ]);
        outcome = (choice && choice.outcome) || 'dismissed';
      } catch (e) {}
      if (outcome === 'accepted') { this.markDone(); this.installedEvent = true; return { ok: true, outcome: 'accepted' }; }
      if (outcome === 'dismissed') { this.snooze(); return { ok: true, outcome: 'dismissed' }; }
      return { ok: true, outcome: 'timeout' };
    }
  };

  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    INSTALL.deferred = e;
    refreshInstallUI();
  });
  window.addEventListener('appinstalled', () => {
    INSTALL.installedEvent = true;
    INSTALL.markDone();
    refreshInstallUI();
    toast('التطبيق اتثبت على الجهاز');
  });

  function installCardHTML() {
    if (!INSTALL.showOnLogin()) return '';
    const ios = INSTALL.isIOS();
    let action;
    if (!ios && INSTALL.canPrompt()) {
      action = '<button class="btn btn--primary btn--block install-btn" type="button" data-act="install-prompt">' +
        I.install + ' ثبّت التطبيق</button>';
    } else if (ios) {
      action = '<div class="install-ios">' + I.share +
        '<span>من زر المشاركة تحت ← «إضافة إلى الشاشة الرئيسية»</span></div>';
    } else {
      action = '<div class="install-ios">' + I.install +
        '<span>من قائمة المتصفح اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</span></div>';
    }
    return '<div class="card install-card">' +
      '<button class="install-x" type="button" data-act="install-later" title="إخفاء" aria-label="إخفاء">' + I.close + '</button>' +
      '<div class="install-head">' +
        '<div class="install-ico">' + I.install + '</div>' +
        '<div class="grow">' +
          '<div class="install-t">ثبّت التطبيق على موبايلك</div>' +
          '<div class="install-s">التطبيق بيتثبت زي أي تطبيق ويفتح من الشاشة الرئيسية من غير متصفح.</div>' +
        '</div>' +
      '</div>' + action +
    '</div>';
  }

  function installSheetBody() {
    if (INSTALL.isInstalled()) {
      return '<div class="install-ok">' + I.check + '<span>التطبيق متثبت بالفعل على الجهاز ده.</span></div>' +
        '<p class="hint" style="margin-top:10px">بتفتحه من أيقونة «' + esc(APP) + '» على الشاشة الرئيسية، ومش محتاج تدخل من المتصفح تاني.</p>' +
        '<div class="sheet-actions"><button class="btn btn--ghost" type="button" data-act="close-sheet">تمام</button></div>';
    }
    if (INSTALL.isIOS()) {
      return '<p class="sheet-sub">التطبيق بيتثبت في خطوتين على الآيفون:</p>' +
        '<ol class="install-steps">' +
          '<li>دوس زر <b>المشاركة</b> تحت في سفاري.</li>' +
          '<li>اختار <b>«إضافة إلى الشاشة الرئيسية»</b> وبعدين «إضافة».</li>' +
        '</ol>' +
        '<p class="hint">بعدها هتلاقي أيقونة «' + esc(APP) + '» مع تطبيقات الموبايل.</p>' +
        '<div class="sheet-actions"><button class="btn btn--ghost" type="button" data-act="close-sheet">تمام</button></div>';
    }
    if (INSTALL.canPrompt()) {
      return '<p class="sheet-sub">التطبيق بيتثبت زي أي تطبيق ويفتح من الشاشة الرئيسية من غير متصفح.</p>' +
        '<div class="sheet-actions">' +
          '<button class="btn btn--primary" type="button" data-act="install-prompt">' + I.install + ' ثبّت التطبيق</button>' +
          '<button class="btn btn--ghost" type="button" data-act="close-sheet">إلغاء</button>' +
        '</div>';
    }
    return '<p class="sheet-sub">المتصفح ده مش بيعرض زرار تثبيت جوه الصفحة. من قائمة المتصفح اختار ' +
      '<b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.</p>' +
      '<div class="sheet-actions"><button class="btn btn--ghost" type="button" data-act="close-sheet">تمام</button></div>';
  }

  function openInstallSheet() {
    openSheet('<div class="sheet-grip"></div><h2>تثبيت التطبيق على الموبايل</h2>' + installSheetBody());
  }

  function adminInstallBoxHTML() {
    if (INSTALL.isInstalled()) {
      return '<div class="install-ok">' + I.check + '<span>التطبيق متثبت بالفعل على الجهاز ده.</span></div>';
    }
    return '<p class="hint">التطبيق بيتثبت على موبايل ولي الأمر ويفتح من الشاشة الرئيسية من غير متصفح.</p>' +
      '<div class="install-actions">' +
        '<button class="btn btn--primary" type="button" data-act="install-open">' + I.install + ' تثبيت التطبيق</button>' +
        '<button class="btn btn--ghost" type="button" data-act="copy-app-link">' + I.copy + ' انسخ رابط التطبيق</button>' +
      '</div>';
  }

  /* بعد ما حالة التثبيت تتغير: نحدّث الكارت من غير ما نمسح اللي المستخدم كتبه */
  function refreshInstallUI() {
    const slot = document.getElementById('installSlot');
    if (slot) { slot.innerHTML = installCardHTML(); return; }
    const box = document.querySelector('[data-install-box]');
    if (box) { box.innerHTML = adminInstallBoxHTML(); }
  }

  async function doInstallPrompt() {
    const r = await INSTALL.prompt();
    if (r && r.ok && r.outcome === 'accepted') toast('تمام، التطبيق بيتثبت على الجهاز');
    else if (r && r.ok) toast('ممكن تثبته في أي وقت من «حسابي»');
    else toast('التثبيت مش متاح من المتصفح ده', true);
    refreshInstallUI();
    return r;
  }

  /* ---------------- شاشة البداية (Splash) ---------------- */
  let splashEl = null, splashSubEl = null, splashAt = 0;

  function showSplash(hold) {
    if (splashEl) return;
    state.splashHold = !!hold;
    splashAt = Date.now();
    splashEl = document.createElement('div');
    splashEl.className = 'splash';
    splashEl.setAttribute('id', 'splash');
    splashEl.innerHTML =
      '<div class="splash-inner">' +
        '<div class="splash-mark">' + I.bus + '</div>' +
        '<div class="splash-name">' + esc(APP) + '</div>' +
        '<div class="splash-sub" id="splashSub">توصيل الطلاب من وإلى المدرسة</div>' +
      '</div>' +
      '<div class="splash-road"></div>';
    document.body.appendChild(splashEl);
    splashSubEl = document.getElementById('splashSub');
  }

  function splashAdmin() {
    if (splashSubEl) splashSubEl.textContent = 'لوحة الإدارة';
    if (splashEl) {
      splashEl.classList.add('splash--admin');
      const mark = splashEl.querySelector('.splash-mark');
      if (mark) mark.innerHTML = '<img src="icon-192.png" alt="">';
    }
  }

  function hideSplash() {
    if (!splashEl) return;
    if (state.splashHold) return;
    const el = splashEl;
    splashEl = null; splashSubEl = null;
    const wait = Math.max(0, 700 - (Date.now() - splashAt));
    setTimeout(() => {
      el.classList.add('splash--out');
      setTimeout(() => { try { el.remove(); } catch (e) {} }, 340);
    }, wait);
  }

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

  /* حالات الرحلة — بالترتيب المعتمد */
  const TRIP = [
    { id: 'waiting', label: 'في انتظار التوصيل', short: 'انتظار', cls: 'mute' },
    { id: 'picked', label: 'تم استلام الطالب من المنزل', short: 'من المنزل', cls: 'info' },
    { id: 'enroute', label: 'في الطريق الآن', short: 'في الطريق', cls: 'info' },
    { id: 'arrived', label: 'وصل المدرسة', short: 'وصل', cls: 'ok' },
    { id: 'picked_after', label: 'تم استلام الطالب بعد المدرسة', short: 'بعد المدرسة', cls: 'ok' }
  ];
  const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  function tripMeta(id) {
    for (let i = 0; i < TRIP.length; i++) if (TRIP[i].id === id) return TRIP[i];
    return TRIP[0];
  }
  function monthKey(ts) { return MH.monthKey(ts || Date.now()); }
  function monthLabel(key) {
    const parts = String(key || '').split('-');
    const y = Number(parts[0]) || new Date().getFullYear();
    const m = (Number(parts[1]) || 1) - 1;
    try {
      return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { month: 'long', year: 'numeric' }).format(new Date(y, m, 1));
    } catch (e) { return String(key || ''); }
  }
  function currentMonthPaid(st) {
    if (!st) return false;
    const cur = monthKey();
    const pay = st.payments && st.payments[cur];
    if (pay) return !!pay.paid;
    return !!(st.paid && st.paidAt && monthKey(st.paidAt) === cur);
  }
  function sameDay(ts) {
    if (!ts) return false;
    const a = new Date(ts), b = new Date();
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }
  function timeHM(v) {
    const t = String(v || '');
    if (!/^\d{1,2}:\d{2}$/.test(t)) return t || '—';
    const parts = t.split(':');
    const h = Number(parts[0]);
    const suffix = h < 12 ? 'ص' : 'م';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ':' + parts[1] + ' ' + suffix;
  }
  function nextRenewal(day) {
    const d = Number(day) || 1;
    const now = new Date();
    let y = now.getFullYear(), m = now.getMonth();
    if (now.getDate() > d) { m += 1; if (m > 11) { m = 0; y += 1; } }
    return new Date(y, m, d);
  }

  const ERR = {
    BAD_LOGIN: 'رقم الهاتف أو الكود غلط. راجع البيانات، أو كلم الإدارة لو متأكد إنها صح.',
    PHONE_REQUIRED: 'اكتب رقم هاتف ولي الأمر.',
    INACTIVE: 'الحساب ده مش مفعّل. كلم الإدارة.',
    TOO_MANY: 'محاولات دخول كتير غلط. استنى شوية وحاول تاني.',
    NETWORK: 'مش قادر أوصل للسيرفر. اتأكد من النت وحاول تاني.',
    MISSING: 'اكتب رقم الهاتف وكود الدخول.',
    BLOCKED: 'الحساب ده موقوف. كلّم الإدارة.',
    OWNER_ONLY: 'الصلاحية دي للمالك بس.',
    PERMISSION_DENIED: 'العملية دي مش مسموحة للحساب ده.',
    ADMIN_CODE_SHORT: 'كود المشرف لازم ٨ أرقام على الأقل.',
    PHONE_TAKEN: 'الرقم ده مسجل لمشرف تاني.',
    CODE_TAKEN: 'الرقم والكود دول مستخدمين قبل كده. غيّر الكود وجرب تاني.',
    STAFF_EXISTS: 'الرقم ده عليه حساب مشرف قديم. اكتب نفس الكود القديم لو المشرف فاكره، أو استخدم رقم تاني.',
    'auth/invalid-email': 'صيغة البريد الإلكتروني غلط.',
    'auth/user-not-found': 'البريد أو كلمة المرور غلط.',
    'auth/wrong-password': 'البريد أو كلمة المرور غلط.',
    'auth/invalid-credential': 'البريد أو كلمة المرور غلط.',
    'auth/too-many-requests': 'محاولات كتير. استنى شوية وحاول تاني.',
    'auth/network-request-failed': 'النت واقف. حاول تاني.',
    'auth/operation-not-allowed': 'الدخول مش متاح دلوقتي. كلّم الإدارة.',
    'auth/email-already-in-use': 'الإيميل مستخدم بالفعل.',
    NAME_REQUIRED: 'اكتب اسم الطالب.',
    CODE_SHORT: 'الكود لازم ٦ أرقام على الأقل.',
    PROVIDER_OFF: 'الدخول مش متاح دلوقتي. كلّم الإدارة.',
    AUTH_CREATE: 'مش قادر أعمل حساب دخول لولي الأمر. جرب تاني.',
    EMAIL_TAKEN: 'الاسم والكود دول مستخدمين لطالب تاني. غيّر الكود وجرب تاني.',
    EMPTY: 'اكتب الرسالة الأول.',
    NOT_FOUND: 'الطالب مش موجود.',
    NO_USER: 'لازم تكون مسجل دخول.',
    NO_EMAIL: 'مفيش بريد مسجل للإدارة.',
    SDK_MISSING: 'التطبيق مش قادر يوصل للخدمة. اتأكد من النت وحمّل الصفحة تاني.',
    IMG_BIG: 'الصورة كبيرة. اختار صورة أصغر (تحت ١٢٠ كيلوبايت بعد الضغط).',
    IMG_BAD: 'مش قادر أقرا الصورة دي. جرب صورة تانية.',
    TRIP_FULL: 'العربية وصلت لآخر عدد طلاب مسموح. اختار رحلة تانية أو كبّر سعة العربية.',
    TRIP_NOT_FOUND: 'الرحلة دي مش موجودة. حدّث الصفحة وحاول تاني.',
    CAPACITY_BAD: 'سعة العربية لازم تكون رقم من ١ لـ ٦٠.',
    VEHICLE_REQUIRED: 'اختار العربية الأول.',
    VEHICLE_IN_USE: 'العربية دي عليها رحلات. انقل الرحلات لعربية تانية الأول.'
  };

  /* ---------------- العدّ بالعربي ---------------- */
  /* ٠ / ١ / ٢ / ٣-١٠ (جمع) / ١١+ (مفرد منصوب) */
  const AR_NOUN = {
    student: { zero: 'مفيش طلاب', one: 'طالب واحد', two: 'طالبين', few: 'طلاب', many: 'طالب' },
    studentNotPaid: { zero: 'الكل دفع', one: 'طالب واحد مش دافع', two: 'طالبين مش دفعوا', few: 'طلاب مش دفعوا', many: 'طالب مش دافع' },
    trip: { zero: 'مفيش رحلات', one: 'رحلة واحدة', two: 'رحلتين', few: 'رحلات', many: 'رحلة' },
    ann: { zero: 'مفيش إعلانات', one: 'إعلان واحد', two: 'إعلانين', few: 'إعلانات', many: 'إعلان' },
    chatNew: { zero: '', one: 'محادثة واحدة جديدة', two: 'محادثتين جداد', few: 'محادثات جديدة', many: 'محادثة جديدة' },
    notifNew: { zero: 'مفيش جديد', one: 'إشعار واحد جديد', two: 'إشعارين جداد', few: 'إشعارات جديدة', many: 'إشعار جديد' },
    van: { zero: 'مفيش عربيات', one: 'عربية واحدة', two: 'عربيتين', few: 'عربيات', many: 'عربية' },
    day: { zero: 'مفيش أيام', one: 'يوم واحد', two: 'يومين', few: 'أيام', many: 'يوم' },
    msg: { zero: 'مفيش رسايل', one: 'رسالة واحدة', two: 'رسالتين', few: 'رسايل', many: 'رسالة' },
    min: { zero: 'دلوقتي', one: 'دقيقة', two: 'دقيقتين', few: 'دقايق', many: 'دقيقة' },
    hour: { zero: 'دلوقتي', one: 'ساعة', two: 'ساعتين', few: 'ساعات', many: 'ساعة' }
  };

  function seatTxt(n) {
    n = Number(n) || 0;
    if (n <= 0) return 'العربية مليانة';
    if (n === 1) return 'فاضل مكان واحد';
    if (n === 2) return 'فاضل مكانين';
    if (n <= 10) return 'فاضل ' + n + ' أماكن';
    return 'فاضل ' + n + ' مكان';
  }

  function countOf(n, key) {
    const f = AR_NOUN[key] || AR_NOUN.student;
    n = Number(n) || 0;
    if (n <= 0) return f.zero;
    if (n === 1) return f.one;
    if (n === 2) return f.two;
    if (n <= 10) return n + ' ' + f.few;
    return n + ' ' + f.many;
  }

  /* «قبل 5 دقايق» — بتتحسب من وقت آخر تحديث */
  function relTime(ts) {
    if (!ts) return '';
    const d = Date.now() - Number(ts);
    if (d < 0) return 'دلوقتي';
    const m = Math.round(d / 60000);
    if (m < 1) return 'دلوقتي';
    if (m < 60) return 'قبل ' + countOf(m, 'min');
    const h = Math.round(m / 60);
    if (h < 24) return 'قبل ' + countOf(h, 'hour');
    return 'قبل ' + countOf(Math.round(h / 24), 'day');
  }

  /* الوضع الفاتح لولي الأمر — بيتحفظ على الجهاز */
  function applyParentTheme() {
    const on = !!state.parentLight;
    document.body.classList.toggle('theme-light', on);
  }
  function loadParentTheme() {
    try { state.parentLight = localStorage.getItem('madrasati.parentLight') === '1'; } catch (err) { state.parentLight = false; }
  }

  /* حالة الطالب الحالية في الرحلة */
  function stuState(s) { return (s && s.trip && s.trip.state) || 'waiting'; }
  function stuStateAt(s) { return (s && s.trip && s.trip.at) || 0; }
  /* ---------- الصور: ضغط على الجهاز قبل الحفظ ---------- */
  const IMG_MAX_SIDE = 1000;
  const IMG_LIMIT = 120 * 1024;

  function b64Size(dataUrl) {
    const i = String(dataUrl || '').indexOf(',');
    const s = i >= 0 ? dataUrl.slice(i + 1) : String(dataUrl || '');
    return Math.round(s.length * 3 / 4);
  }

  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { try { URL.revokeObjectURL(url); } catch (e) {} resolve(img); };
      img.onerror = () => { try { URL.revokeObjectURL(url); } catch (e) {} reject(new Error('IMG_BAD')); };
      img.src = url;
    });
  }

  async function compressImage(file) {
    const img = await loadImage(file);
    const nw = img.naturalWidth || img.width;
    const nh = img.naturalHeight || img.height;
    const scale = Math.min(1, IMG_MAX_SIDE / Math.max(nw, nh));
    const w = Math.max(1, Math.round(nw * scale));
    const h = Math.max(1, Math.round(nh * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    let data = canvas.toDataURL('image/jpeg', 0.6);
    if (b64Size(data) > IMG_LIMIT) data = canvas.toDataURL('image/jpeg', 0.45);
    if (b64Size(data) > IMG_LIMIT) throw new Error('IMG_BIG');
    return { data: data, w: w, h: h, size: b64Size(data) };
  }

  function imgChip(path) {
    return '<button type="button" class="img-chip" data-act="img-open" data-path="' + esc(path) + '">' +
      I.image + '<span>صورة</span></button>';
  }

  async function openImage(path) {
    openSheet(
      '<div class="sheet-grip"></div>' +
      '<h2>الصورة</h2>' +
      '<div class="img-wrap" id="imgWrap"><div class="skeleton" style="height:180px"></div></div>' +
      '<div class="sheet-actions"><button class="btn btn--ghost" type="button" data-act="close-sheet">إغلاق</button></div>'
    );
    try {
      const data = await state.backend.getMedia(path);
      const wrap = document.getElementById('imgWrap');
      if (!wrap) return;
      wrap.innerHTML = data
        ? '<img src="' + esc(data) + '" alt="صورة">'
        : '<p class="hint">الصورة مش متاحة.</p>';
    } catch (e) {
      const wrap = document.getElementById('imgWrap');
      if (wrap) wrap.innerHTML = '<p class="hint">مش قادر أحمّل الصورة.</p>';
    }
  }

  /* تعليم الرسائل الواردة اتسلمت/اتقرأت */
  const _markGuard = {};
  function markIncoming(sid, msgs, from, read) {
    if (!sid || !msgs) return;
    const B = state.backend;
    if (!B || !B.markIncoming) return;
    const key = sid + ':' + (read ? 'r' : 'd');
    const now = Date.now();
    if (_markGuard[key] && now - _markGuard[key] < 900) return;
    _markGuard[key] = now;
    try { B.markIncoming(sid, msgs, from, read).catch(() => {}); } catch (e) { /* ignore */ }
  }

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
    isOwner: false,
    admins: null,
    requests: null,
    loginMode: 'parent',
    loginError: '',
    loginBusy: false,
    tab: 'home',
    q: '',
    students: null,
    anns: null,
    chats: null,
    chatSeen: {},
    annSeen: null,
    openChat: null,
    parentTab: 'home',
    pview: '',
    settings: null,
    notifs: null,
    tripLog: null,
    alerts: null,
    adminTrip: null,
    adminSheet: null,
    qAnn: '',
    qAnnAdmin: '',
    pendingAnn: null,
    pendingChat: null,
    viewingImg: null,
    lastAnnAt: 0,
    annsReady: false,
    lastMarkedAt: 0,
    sending: false,
    vehicles: null,
    trips: null,
    tripSeg: 'today',
    tripView: '',
    splashHold: false,
    studentView: null,
    assignView: null,
    assignPick: null,
    assignScope: 'all',
    stuFilter: 'all',
    notifSeg: 'all',
    annSeg: 'ann',
    adminLight: false,
    parentLight: false,
    adminNotif: false,
    pushOn: false,
    _lastAdminUnread: 0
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
      'رقم الهاتف: ' + (st.parentPhone || st.phone || ''),
      'كود الدخول: ' + st.code,
      'الحساب ده بيغطي كل أولادكم في الخدمة.',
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
    if (/[?&]still=1/.test(location.search)) document.documentElement.classList.add('no-anim');
    loadParentTheme();
    showSplash(/[?&]splash=1/.test(location.search));
    const demo = window.DemoBackend && /[?&]demo=1/.test(location.search);
    state.demo = demo;

    if (!demo && !isConfigured(CFG)) { renderSetupNeeded(); return; }
    if (!demo && !window.firebase) { renderSetupNeeded('SDK'); return; }

    const B = demo ? new window.DemoBackend(CFG) : new window.FirebaseBackend(CFG);
    state.backend = B;

    if (demo && window.__DEMO_PARAMS) {
      const P = window.__DEMO_PARAMS;
      if (P.tab) state.tab = P.tab;
      if (P.chat) state.openChat = 's1';
      if (P.tab === 'home' || P.tab === 'group' || P.tab === 'chat' || P.tab === 'me') state.parentTab = P.tab;
      if (P.pview) state.pview = P.pview;
      if (P.trip) state.adminTrip = P.trip;
      if (P.sheet) state.adminSheet = P.sheet;
      if (P.tripview) state.tripView = P.tripview;
      if (P.vehicles === '1') state.vehiclesOpen = true;
      if (P.seg) state.tripSeg = P.seg;
      if (P.img) state.viewingImg = P.img;
      if (P.addphone) state.adminAddPhone = P.addphone;
      if (P.login) state.loginMode = P.login;
      if (P.stu) state.studentView = P.stu;
      if (P.assign) state.assignView = P.assign;
      if (P.stuFilter) state.stuFilter = P.stuFilter;
    }

    try { B.init(); } catch (e) { renderSetupNeeded(); return; }
    B.onAuth(handleAuth);

    /* تشغيل الكاش (PWA) — بس على https أو localhost */
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('sw-app.js').catch(function () { /* مش مشكلة */ });
    }
  }

  function handleAuth(res) {
    state.booted = true;
    state.auth = res;
    setTimeout(() => { refreshPushState(); }, 0);
    state.isOwner = !!(res && res.role === 'admin' && res.level === 'owner');

    if (res && res.role === 'admin') {
      splashAdmin();
      attachAdmin();
      if (state.adminTrip) {
        const sid = state.adminTrip;
        state.adminTrip = null;
        setTimeout(() => { try { openTripSheet(sid); } catch (e) {} }, 500);
      }
      if (state.adminSheet) {
        const sid = state.adminSheet;
        state.adminSheet = null;
        setTimeout(() => { try { openStudentSheet(sid); } catch (e) {} }, 500);
      }
      if (state.adminAddPhone) {
        const phone = state.adminAddPhone;
        state.adminAddPhone = null;
        setTimeout(() => {
          try {
            openStudentSheet(null);
            setTimeout(() => {
              const inp = document.getElementById('famPhone');
              if (inp) { inp.value = phone; checkFamily(phone); }
            }, 120);
          } catch (e) {}
        }, 500);
      }
    } else if (res && res.role === 'parent') {
      attachParent(res);
    } else {
      resetWatchers();
    }
    render();
    if (state.viewingImg) {
      const path = state.viewingImg;
      state.viewingImg = null;
      setTimeout(() => { try { openImage(path); } catch (e) {} }, 600);
    }
  }

  function resetWatchers() {
    const B = state.backend;
    if (B && B._clearRefs) B._clearRefs();
    state.students = null; state.anns = null; state.chats = null;
    state.chatSeen = {}; state.annSeen = null; state.openChat = null;
    state.annsReady = false; state.lastAnnAt = 0; state.lastMarkedAt = 0;
    state.settings = null; state.notifs = null; state.tripLog = null; state.alerts = null;
    state.pview = ''; state.parentTab = 'home';
    (state.studentUnsubs || []).forEach(fn => { try { fn(); } catch (e) {} });
    state.studentUnsubs = [];
    state.studentsMap = null;
  }

  function attachAdmin() {
    const B = state.backend;
    if (state._adminAttached) return;
    state._adminAttached = true;

    /* المشرف بيقرا «دليل» من غير أكواد؛ المالك بيقرا سجلات الطلاب نفسها */
    if (state.isOwner) B.watchStudents(v => { state.students = v || {}; render(); });
    else if (B.watchDir) B.watchDir(v => { state.students = v || {}; render(); });
    B.watchAnnouncements(v => { state.anns = v || {}; render(); });
    B.watchSettings(v => { state.settings = v || {}; render(); });
    /* المحادثات مشتركة بين كل المشرفين النشطين زي المالك؛ البلاغات للمالك بس */
    B.watchChats(v => { state.chats = v || {}; render(); });
    if (state.isOwner) {
      B.watchChatSeen(v => { state.chatSeen = v || {}; render(); });
      B.watchAlerts(v => { state.alerts = v || {}; render(); });
      if (B.watchRequests) B.watchRequests(v => { state.requests = v || {}; render(); });
    }
    if (B.watchAdmins && state.auth && state.auth.level === 'owner') {
      B.watchAdmins(v => { state.admins = v || {}; render(); });
    }
    if (B.watchVehicles) B.watchVehicles(v => { state.vehicles = v || {}; render(); });
    if (B.watchTrips) B.watchTrips(v => { state.trips = v || {}; render(); });
  }

  function attachParent(res) {
    const B = state.backend;
    if (state._parentAttached) return;
    state._parentAttached = true;

    state.auth = res;
    state.studentsMap = res.students || {};
    const ids = Object.keys(state.studentsMap);
    let sid = res.sid || ids[0];
    try {
      const saved = localStorage.getItem('madrasati.sid.' + (res.uid || 'x'));
      if (saved && state.studentsMap[saved]) sid = saved;
    } catch (e) { /* ignore */ }

    state.auth.sid = sid;
    state.auth.student = state.studentsMap[sid] || {};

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
    B.watchSettings(v => { state.settings = v || {}; render(); });

    if (res.uid && B.watchMyUids) {
      B.watchMyUids(res.uid, () => { refreshStudents(); });
    }

    attachStudent(sid);
  }

  /* مراقبات الطالب المختار بس — بتتقفل وتتفتح عند التبديل */
  function attachStudent(sid) {
    const B = state.backend;
    if (!B || !sid) return;
    (state.studentUnsubs || []).forEach(fn => { try { fn(); } catch (e) {} });
    state.studentUnsubs = [];

    state.auth.sid = sid;
    state.auth.student = (state.studentsMap || {})[sid] || {};
    state.parentMsgs = {};
    state.notifs = {};
    state.tripLog = {};
    state.annSeen = 0;

    state.studentUnsubs.push(B.watchStudent(sid, v => {
      if (v) {
        state.auth.student = Object.assign({ sid: sid }, v);
        if (state.studentsMap) state.studentsMap[sid] = state.auth.student;
        render();
      }
    }));
    state.studentUnsubs.push(B.watchAnnSeen(sid, v => { state.annSeen = v || 0; render(); }));
    state.studentUnsubs.push(B.watchChat(sid, v => {
      state.parentMsgs = v || {};
      markIncoming(sid, v, 'admin', state.parentTab === 'chat' && !state.pview);
      render();
    }));
    state.studentUnsubs.push(B.watchNotifications(sid, v => { state.notifs = v || {}; render(); }));
    state.studentUnsubs.push(B.watchTripLog(sid, v => { state.tripLog = v || {}; render(); }));
  }

  async function refreshStudents() {
    const B = state.backend;
    if (!B || !B.loadStudents || !state.auth || state.auth.role !== 'parent') return;
    try {
      const map = await B.loadStudents();
      const ids = Object.keys(map);
      if (!ids.length) return;
      state.studentsMap = map;
      state.auth.students = map;
      if (!map[state.auth.sid]) attachStudent(ids[0]);
      else render();
    } catch (e) { /* ignore */ }
  }

  function selectStudent(sid) {
    if (!sid || !state.auth || sid === state.auth.sid) return;
    state.auth.sid = sid;
    state.auth.student = (state.studentsMap || {})[sid] || {};
    try { localStorage.setItem('madrasati.sid.' + (state.auth.uid || 'x'), sid); } catch (e) {}
    state.pview = '';
    attachStudent(sid);
    render();
  }

  function studentSwitcher() {
    const ids = Object.keys(state.studentsMap || {});
    if (ids.length < 2) return '';
    return '<div class="switcher">' + ids.map(id => {
      const st = state.studentsMap[id] || {};
      const on = id === (state.auth && state.auth.sid);
      return '<button class="sw-btn' + (on ? ' on' : '') + '" data-act="pick-student" data-id="' + esc(id) + '">' +
        '<span class="sw-av">' + esc(initial(st.name)) + '</span>' +
        '<span class="sw-tx">' + esc(String(st.name || '').split(' ')[0]) + '</span>' +
      '</button>';
    }).join('') + '</div>';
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
    try {
      const a = state.auth;
      if (!a || !a.role) return renderLogin();
      if (a.role === 'admin') return renderAdmin();
      if (a.role === 'parent') return renderParent();
      if (a.role === 'blocked') return renderBlocked();
      if (a.role === 'unclaimed') return renderClaim();
      if (a.role === 'orphan') return renderOrphan();
      return renderLogin();
    } finally {
      hideSplash();
    }
  }

  const LOGIN_ART =
    '<svg class="art-svg" viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#17140e"/><stop offset="1" stop-color="#0d0c09"/></linearGradient></defs>' +
      '<rect width="360" height="200" fill="url(#skyG)"/>' +
      '<circle cx="303" cy="40" r="17" fill="#1c1811" opacity=".9"/>' +
      '<ellipse cx="72" cy="34" rx="27" ry="12" fill="#1c1811" opacity=".85"/>' +
      '<ellipse cx="100" cy="40" rx="18" ry="9" fill="#1c1811" opacity=".7"/>' +
      '<rect x="196" y="60" width="132" height="92" rx="9" fill="#1c1811"/>' +
      '<rect x="196" y="52" width="132" height="14" rx="6" fill="#d6b26a" opacity=".22"/>' +
      '<g fill="#d6b26a" opacity=".28">' +
        '<rect x="210" y="76" width="20" height="16" rx="3"/><rect x="240" y="76" width="20" height="16" rx="3"/>' +
        '<rect x="270" y="76" width="20" height="16" rx="3"/><rect x="300" y="76" width="18" height="16" rx="3"/>' +
        '<rect x="210" y="102" width="20" height="16" rx="3"/><rect x="240" y="102" width="20" height="16" rx="3"/>' +
        '<rect x="270" y="102" width="20" height="16" rx="3"/><rect x="300" y="102" width="18" height="16" rx="3"/>' +
      '</g>' +
      '<rect x="252" y="124" width="26" height="28" rx="4" fill="#d6b26a" opacity=".45"/>' +
      '<circle cx="150" cy="132" r="16" fill="#d6b26a" opacity=".22"/>' +
      '<rect x="147" y="132" width="6" height="22" rx="3" fill="#d6b26a" opacity=".35"/>' +
      '<circle cx="176" cy="140" r="11" fill="#d6b26a" opacity=".18"/>' +
      '<rect y="152" width="360" height="48" fill="#141109"/>' +
      '<rect y="176" width="360" height="7" fill="#d6b26a" opacity=".25"/>' +
      '<g transform="translate(26,112)">' +
        '<rect x="0" y="6" width="128" height="42" rx="11" fill="#1c1811"/>' +
        '<rect x="8" y="13" width="32" height="17" rx="4" fill="#3a3020"/>' +
        '<rect x="46" y="13" width="28" height="17" rx="4" fill="#3a3020"/>' +
        '<rect x="80" y="13" width="26" height="17" rx="4" fill="#3a3020"/>' +
        '<rect x="0" y="36" width="128" height="6" fill="#d6b26a" opacity=".22"/>' +
        '<circle cx="28" cy="48" r="9.5" fill="#0a0906"/><circle cx="28" cy="48" r="4" fill="#0d0c09"/>' +
        '<circle cx="100" cy="48" r="9.5" fill="#0a0906"/><circle cx="100" cy="48" r="4" fill="#0d0c09"/>' +
        '<circle cx="122" cy="24" r="3.4" fill="#f3dfae"/>' +
      '</g>' +
    '</svg>';

  function brandMark() {
    return '<div class="brand-mark">' + I.bus + '</div>';
  }

  /* ---------------- شاشة الدخول ---------------- */
  function renderLogin() {
    document.body.classList.remove('is-admin');
    const support = ((state.settings && state.settings.contact) || {}).phone || '';

    appEl.innerHTML =
      '<div class="login login--v5">' +
        '<div class="login-art">' + LOGIN_ART + '</div>' +
        '<div class="login-head">' +
          '<h1>' + esc(APP) + '</h1>' +
          '<p>توصيل الطلاب من وإلى المدرسة</p>' +
        '</div>' +
        '<form class="card login-card" id="loginForm" novalidate>' +
          (state.loginError ? '<div class="notice notice--danger" style="margin-bottom:14px">' + I.alert + '<span>' + esc(state.loginError) + '</span></div>' : '') +
          '<div class="field"><label for="pUser">رقم الهاتف أو البريد</label>' +
            '<div class="input-ico">' + I.user +
            '<input class="input" id="pUser" name="user" dir="ltr" autocomplete="username" placeholder="01xxxxxxxxx" enterkeyhint="next"></div></div>' +
          '<div class="field"><label for="pCode">كود الدخول</label>' +
            '<div class="input-ico">' + I.lock +
            '<input class="input input--code" id="pCode" name="secret" type="password" autocomplete="current-password" maxlength="32" placeholder="••••••"></div></div>' +
          '<button class="btn btn--primary btn--block" type="submit" id="loginBtn">' +
            (state.loginBusy ? 'لحظة…' : 'تسجيل الدخول') +
          '</button>' +
          '<p class="hint hint--center">رقم الهاتف وكود الدخول بتاخدهم من إدارة الخدمة. الإدارة بتدخل من نفس الشاشة.</p>' +
        '</form>' +
        '<div id="installSlot">' + installCardHTML() + '</div>' +
        '<div class="login-foot">' +
          (support
            ? '<a href="tel:' + esc(support) + '">' + I.phone + '<span>لأي استفسار تواصل مع الإدارة</span></a>'
            : '<span class="login-foot-line">' + I.phone + '<span>لأي استفسار تواصل مع الإدارة</span></span>') +
        '</div>' +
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

    const who = String((form.user && form.user.value) || '').trim();
    const secret = String((form.secret && form.secret.value) || '');

    state.loginBusy = true;
    renderLogin();

    try {
      if (!who || !secret) throw new Error('MISSING');
      /* شاشة واحدة للكل: إيميل = حساب المالك، غير كده رقم هاتف + كود.
         الدور (مالك / مشرف / ولي أمر) بيتحدد من السيرفر بعد الدخول. */
      if (who.indexOf('@') > 0) {
        await B.signInAdmin(who, secret);
      } else {
        const res = await B.signInParent(who, secret);
        handleAuth(res);
      }
    } catch (err) {
      state.loginError = errText(err);
      state.loginBusy = false;
      renderLogin();
      return;
    }
    state.loginBusy = false;
  }

  /* ---------------- شاشات حالة ---------------- */
  function renderSetupNeeded(kind) {
    appEl.innerHTML =
      '<div class="login">' +
        '<div class="brand">' + brandMark() + '<h1>' + esc(APP) + '</h1></div>' +
        '<div class="card login-card">' +
          '<h2 style="font-size:17px;font-weight:800;margin-bottom:6px">التطبيق لسه مش متظبط</h2>' +
          '<p class="hint">' + (kind === 'SDK'
            ? 'التطبيق مش قادر يوصل للخدمة. اتأكد من النت وحمّل الصفحة تاني.'
            : 'محتاج خطوة تشغيل واحدة قبل ما يشتغل. راجع دليل التشغيل اللي مع الملفات.') + '</p>' +
        '</div>' +
      '</div>';
  }

  function renderClaim() {
    appEl.innerHTML =
      '<div class="login">' +
        '<div class="brand">' + brandMark() + '<h1>' + esc(APP) + '</h1>' +
          '<p>تفعيل حساب الإدارة</p></div>' +
        '<div class="card login-card">' +
          '<p class="hint">الحساب ده داخل، لكنه لسه مش متسجل كأدمن على التطبيق. المسؤول بيفعّله من إعدادات الخدمة. لو هو أنت، خلّص الخطوة دي وبعدين دوس تحديث.</p>' +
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

  function renderBlocked() {
    appEl.innerHTML =
      '<div class="login">' +
        '<div class="brand">' + brandMark() + '<h1>' + esc(APP) + '</h1></div>' +
        '<div class="card login-card">' +
          '<div class="notice notice--warn">' + I.alert + '<span>الحساب ده موقوف. كلّم الإدارة لو في حاجة مش واضحة.</span></div>' +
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

  function adminTitle() {
    const t = state.tab;
    if (t === 'trips') return 'الرحلات';
    if (t === 'students') return 'إدارة الطلاب';
    if (t === 'more') return 'المزيد';
    if (t === 'admins') return 'المشرفين';
    if (t === 'requests') return 'طلبات الإضافة';
    if (t === 'chats') return 'المحادثات';
    if (t === 'settings') return 'الإعدادات';
    if (t === 'payments') return 'الاشتراكات والمدفوعات';
    if (t === 'ann') return 'الإعلانات والمحادثات';
    if (t === 'notifs') return 'مركز الإشعارات';
    if (t === 'reports') return 'التقارير والإحصائيات';
    return 'لوحة التحكم';
  }

  function alertCount() { return coll(state.alerts).length; }

  function adminName() {
    if (state.auth && state.auth.role === 'admin' && state.auth.level === 'staff' && state.auth.name) {
      return String(state.auth.name);
    }
    return (state.settings && state.settings.adminName) || 'الإدارة';
  }

  function hasAdminName() {
    const n = (state.settings && state.settings.adminName) || '';
    return !!n && n !== 'الإدارة';
  }

  const WEEK_SHORT = ['أحد', 'اثن', 'ثلا', 'أرب', 'خم', 'جمع', 'سبت'];

  function todayKey() {
    const d = new Date();
    const p = n => (n < 10 ? '0' + n : String(n));
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  function weekdayAr(ts) {
    try {
      return new Intl.DateTimeFormat('ar-EG', { weekday: 'long' }).format(new Date(ts || Date.now()));
    } catch (e) { return DAYS[new Date().getDay()] || ''; }
  }

  /* الرحلة السارية على الطالب النهاردة: تعديل اليوم بيسبق التعديل الدايم */
  function effRoute(s) {
    if (!s) return null;
    const d = s.routeDay;
    if (d && d.id && d.date === todayKey()) return d;
    return s.route || null;
  }

  function tripById(tid) { return ((state.trips || {})[tid]) || null; }

  /* اسم العربية اللي بيتعرض للأدمن: عربية واحدة بس في الشاشة.
     أي رحلة على سجل عربية قديم بتتعرض «عربية قديمة» — بياناتها
     وسعتها زي ما هي، بس مش بنعرض عربيات متعددة. */
  function vehLabel(t) {
    const v = vehicleOf(t);
    if (!v) return 'من غير عربية';
    return v.id === mainVehicleId() ? (v.name || 'العربية') : 'عربية قديمة';
  }
  function vehPlate(t) {
    const v = vehicleOf(t);
    return v && v.id === mainVehicleId() && v.plate ? v.plate : '';
  }
  function vehicleNameOfRoute(r) {
    const t = r && tripById(r.id);
    return t ? vehLabel(t) : '';
  }

  function paidMonth() {
    const amount = Number((((state.settings || {}).subscription) || {}).amount || 0);
    const mk = monthKey();
    let n = 0, sum = 0;
    coll(state.students).forEach(st => {
      const pays = st.payments || {};
      Object.keys(pays).forEach(k => {
        const p = pays[k];
        if (p && p.paid && monthKey(p.at) === mk) { n++; sum += Number(p.amount == null ? amount : p.amount); }
      });
    });
    if (!n) {
      const paid = coll(state.students).filter(s => s.paid).length;
      n = paid; sum = paid * amount;
    }
    return { count: n, sum: sum };
  }

  function activeVehicles() {
    return mainVehicle() ? 1 : 0;
  }

  function tripsToday() {
    const wd = new Date().getDay();
    return coll(state.trips).filter(t => {
      const days = t.days || [];
      return !days.length || days.indexOf(wd) >= 0;
    });
  }

  function renderAdmin() {
    document.body.classList.add('is-admin');
    document.body.classList.remove('theme-light');
    appEl.innerHTML =
      '<div class="admin' + (state.adminLight ? ' admin--light' : '') + '">' +
        adminHead() +
        '<main class="a-main" id="adminMain">' + adminBody() + '</main>' +
        adminNav() +
      '</div>';

    if (state.tab === 'chats' && state.openChat) {
      const sid = state.openChat;
      markIncoming(sid, ((state.chats || {})[sid] || {}).messages, 'parent', true);
      scrollBottom();
    }

    const unreadNow = adminUnread() + alertCount();
    if (state.adminNotif && unreadNow > (state._lastAdminUnread || 0) &&
        typeof Notification !== 'undefined' && Notification.permission === 'granted' && document.hidden) {
      try { new Notification(APP, { body: 'عندك ' + countOf(unreadNow, 'notifNew') }); } catch (e) {}
    }
    state._lastAdminUnread = unreadNow;
  }

  function adminHead() {
    const unread = adminUnread() + alertCount();
    return '<header class="a-head">' +
      '<button class="a-icon" data-act="tab" data-id="more" title="المزيد">' + I.menu + '</button>' +
      '<div class="a-head-t"><b>' + esc(adminTitle()) + '</b>' +
        '<span>' + esc(APP) + ' · ' + countOf(coll(state.students).length, 'student') + '</span></div>' +
      '<button class="a-icon bell-btn" data-act="tab" data-id="notifs" title="الإشعارات">' + I.bell +
        (unread ? '<span class="a-dot">' + (unread > 9 ? '9+' : unread) + '</span>' : '') + '</button>' +
    '</header>';
  }

  function adminNav() {
    /* المحادثات في النص: أسرع وصول للمحادثات المشتركة بدل ما تكون جوه «المزيد» بس */
    const chatDot = adminUnread() > 0;
    const chats = { id: 'chats', label: 'المحادثات', icon: I.chat, dot: chatDot };
    const items = state.isOwner
      ? [
          { id: 'home', label: 'الرئيسية', icon: I.home },
          { id: 'trips', label: 'الرحلات', icon: I.van },
          chats,
          { id: 'students', label: 'الطلاب', icon: I.users },
          { id: 'more', label: 'المزيد', icon: I.more }
        ]
      : [
          { id: 'home', label: 'الرئيسية', icon: I.home },
          chats,
          { id: 'students', label: 'الطلاب', icon: I.users },
          { id: 'more', label: 'المزيد', icon: I.more }
        ];
    const on = id => {
      if (id === 'more') return ['more', 'payments', 'ann', 'notifs', 'reports', 'settings'].indexOf(state.tab) >= 0;
      if (id === 'students') return state.tab === 'students';
      if (id === 'trips') return state.tab === 'trips';
      if (id === 'chats') return state.tab === 'chats';
      return state.tab === 'home';
    };
    return '<nav class="a-nav' + (items.length === 5 ? ' a-nav--5' : '') + '">' + items.map(t =>
      '<button class="a-nav-b' + (on(t.id) ? ' on' : '') + '" data-act="tab" data-id="' + t.id + '">' +
        '<span class="a-nav-i">' + t.icon + (t.dot ? '<span class="tb-dot"></span>' : '') + '</span>' +
        '<span class="a-nav-l">' + t.label + '</span>' +
      '</button>').join('') + '</nav>';
  }

  function adminBack(title, act, id) {
    return '<div class="a-sub">' +
      '<button class="a-icon a-icon--ghost" data-act="' + (act || 'tab') + '" data-id="' + esc(id || 'home') + '" title="رجوع">' + I.back + '</button>' +
      '<h2>' + esc(title) + '</h2>' +
    '</div>';
  }

  function adminBody() {
    if (!state.isOwner && ['notifs', 'reports'].indexOf(state.tab) >= 0) return viewAdminHome();
    if (!state.isOwner && state.tab === 'ann') return viewAnnAdmin();
    if (state.assignView) return viewAssign(state.assignView);
    if (state.studentView) return viewStudentDetail(state.studentView);
    if (state.tab === 'settings') return viewSettings();
    if (state.tab === 'admins') return viewAdmins();
    if (state.tab === 'requests') return viewRequests();
    if (state.tab === 'students') return viewStudents();
    if (state.tab === 'payments') return viewPayments();
    if (state.tab === 'ann') return viewAnnChats();
    if (state.tab === 'chats') return state.openChat ? viewAdminThread(state.openChat) : viewChatList();
    if (state.tab === 'notifs') return viewNotifsAdmin();
    if (state.tab === 'reports') return viewReports();
    if (state.tab === 'more') return viewMore();
    if (state.tab === 'trips') {
      if (state.tripView) return viewTripDetail(state.tripView);
      if (state.vehiclesOpen) return viewVehicles();
      return viewTrips();
    }
    return viewAdminHome();
  }

  /* ---------------- الطلاب ---------------- */
  function stuFilterOf(s) {
    return (s && s.suspended) ? 'stopped' : 'active';
  }

  function viewStudents() {
    if (!state.students) return '<div class="stack"><div class="skeleton"></div><div class="skeleton"></div></div>';
    const q = MH.normName(state.q);
    const filter = state.stuFilter || 'all';
    let list = coll(state.students).sort(byName);
    if (filter !== 'all') list = list.filter(s => stuFilterOf(s) === filter);
    if (q) {
      list = list.filter(s =>
        MH.normName(s.name).indexOf(q) >= 0 ||
        MH.normName(s.parentName).indexOf(q) >= 0 ||
        String(s.parentPhone || '').indexOf(state.q.trim()) >= 0 ||
        String(s.code || '').indexOf(state.q.trim()) >= 0
      );
    }

    const chip = (id, label) =>
      '<button class="a-chip' + (filter === id ? ' on' : '') + '" data-act="stu-filter" data-id="' + id + '">' + label + '</button>';

    const rows = list.map(s => {
      const active = stuFilterOf(s) === 'active';
      return '<li class="a-row" data-act="student-view" data-id="' + s.id + '">' +
        '<div class="a-ava">' + esc(initial(s.name)) + '</div>' +
        '<div class="a-row-t"><div class="a-name">' + esc(s.name) + '</div>' +
          '<div class="a-sub-t">' + esc(s.grade || 'من غير صف') + '</div></div>' +
        '<span class="a-tag ' + (active ? 'a-tag--ok' : 'a-tag--off') + '">' + (active ? 'نشط' : 'موقوف') + '</span>' +
      '</li>';
    }).join('');

    return '<div class="stack">' +
      '<div class="a-search">' + I.search +
        '<input id="q" placeholder="ابحث عن طالب…" value="' + esc(state.q) + '" autocomplete="off">' +
      '</div>' +
      '<div class="a-chips">' + chip('all', 'الكل') + chip('active', 'نشط') + chip('stopped', 'موقوف') + '</div>' +
      (list.length
        ? '<ul class="a-list">' + rows + '</ul>'
        : '<div class="a-empty">' + I.users + '<b>' + (state.q ? 'مفيش نتايج للبحث' : 'مفيش طلاب لسه') + '</b>' +
            '<p>' + (state.q ? 'جرب اسم تاني أو امسح البحث.' : 'ابدأ بإضافة أول طالب.') + '</p></div>') +
      '<button class="a-btn a-btn--gold a-btn--fixed" data-act="student-add">' + I.plus + ' إضافة طالب جديد</button>' +
    '</div>';
  }

  function viewStaffStudent(sid) {
    const s = (state.students || {})[sid];
    if (!s) return adminBack('الطلاب', 'tab', 'students') + '<div class="a-empty">' + I.users + '<b>الطالب مش موجود</b></div>';
    const st = stuState(s);
    const stMeta = tripMeta(st);
    const on = !!s.paid;
    return adminBack('الطلاب', 'tab', 'students') +
      '<div class="stack">' +
        '<div class="a-profile">' +
          '<div class="a-ava a-ava--lg">' + esc(initial(s.name)) + '</div>' +
          '<div class="a-name a-name--lg">' + esc(s.name) + '</div>' +
          '<div class="a-sub-t">' + esc(s.grade || 'من غير صف') + '</div>' +
        '</div>' +
        '<div class="a-card">' +
          '<div class="a-card-h">' + I.cash + ' الاشتراك</div>' +
          '<div class="a-sub-row">' +
            '<span class="a-check' + (on ? ' on' : ' off') + '">' + (on ? I.check : I.alert) + '</span>' +
            '<div class="grow"><div class="a-name">' + (on ? 'مدفوع' : 'لم يُدفع') + '</div>' +
            '<div class="a-sub-t">' + (s.paidAt ? 'اتسجل ' + esc(relTime(s.paidAt)) : 'لسه متسجلش') + '</div></div>' +
          '</div>' +
          '<button class="a-btn a-btn--gold" type="button" data-act="staff-pay" data-id="' + esc(sid) + '">' +
            (on ? 'إلغاء تسجيل الدفع' : 'تسجيل إن الطالب دفع') + '</button>' +
        '</div>' +
        '<div class="a-card">' +
          '<div class="a-card-h">' + I.route + ' الرحلة</div>' +
          '<div class="a-line"><span class="a-line-l">الخط</span><span class="a-line-v">' + esc((s.route && s.route.name) || '—') + '</span></div>' +
          '<div class="a-line"><span class="a-line-l">الحالة</span><span class="a-line-v">' + esc(stMeta.label) + '</span></div>' +
        '</div>' +
        '<p class="hint">بيانات الدخول وأكواد العائلات بيشوفها المالك بس. لو محتاج كود لعائلة جديدة، اعمل «إضافة طالب».</p>' +
      '</div>';
  }

  function viewStudentDetail(sid) {
    if (!state.isOwner) return viewStaffStudent(sid);
    const s = (state.students || {})[sid];
    if (!s) return adminBack('تفاصيل الطالب') + '<div class="a-empty">' + I.users + '<b>الطالب مش موجود</b></div>';
    const r = effRoute(s);
    const tripName = r ? r.name : 'من غير رحلة';
    const vehName = vehicleNameOfRoute(r);
    const trip = r ? tripById(r.id) : null;
    const depart = (trip && trip.at) || ((state.settings || {}).schedule || {}).depart || '';
    const active = stuFilterOf(s) === 'active';
    const paidNow = currentMonthPaid(s);
    const renewDay = Number((((state.settings || {}).subscription) || {}).renewDay || 1);
    const renew = fmtDay(nextRenewal(renewDay).getTime());
    const st = stuState(s);
    const stMeta = tripMeta(st);
    const stAt = stuStateAt(s);

    const line = (icon, label, value) =>
      '<div class="a-line">' +
        '<span class="a-line-i">' + icon + '</span>' +
        '<span class="a-line-l">' + esc(label) + '</span>' +
        '<span class="a-line-v">' + esc(value) + '</span>' +
      '</div>';

    return adminBack('تفاصيل الطالب', 'tab', 'students') +
      '<div class="stack">' +
        '<div class="a-profile">' +
          '<div class="a-ava a-ava--lg">' + esc(initial(s.name)) + '</div>' +
          '<div class="a-name a-name--lg">' + esc(s.name) + '</div>' +
          '<div class="a-sub-t">' + esc(s.grade || 'من غير صف') + '</div>' +
          '<span class="a-tag ' + (active ? 'a-tag--ok' : 'a-tag--off') + '">' + (active ? 'نشط' : 'موقوف') + '</span>' +
        '</div>' +
        '<div class="a-card">' +
          '<div class="a-card-h">' + I.user + ' بيانات الطالب</div>' +
          line(I.copy, 'كود الطالب', s.code || '—') +
          line(I.phone, 'رقم ولي الأمر', s.parentPhone || '—') +
          line(I.van, 'الرحلة', tripName) +
          line(I.route, 'العربية', vehName || '—') +
          line(I.clock, 'موعد التوصيل', depart ? timeHM(depart) : '—') +
        '</div>' +
        '<div class="a-card">' +
          '<div class="a-card-h">' + I.cash + ' حالة الاشتراك</div>' +
          '<div class="a-sub-row">' +
            '<span class="a-check' + (paidNow ? ' on' : ' off') + '">' + (paidNow ? I.check : I.alert) + '</span>' +
            '<div class="grow">' +
              '<div class="a-name">' + (paidNow ? 'الاشتراك مفعل' : 'الاشتراك متأخر') + '</div>' +
              '<div class="a-sub-t">' + (paidNow ? 'مدفوع حتى ' + renew : 'محتاج دفع قبل ' + renew) + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="a-card">' +
          '<div class="a-card-h">' + I.route + ' حالة الرحلة الآن</div>' +
          '<div class="a-sub-row">' +
            '<span class="a-check a-check--state' + (st === 'arrived' || st === 'picked_after' ? ' on' : '') + '">' +
              (st === 'arrived' || st === 'picked_after' ? I.check : I.clock) + '</span>' +
            '<div class="grow">' +
              '<div class="a-name">' + esc(stMeta.label) + '</div>' +
              '<div class="a-sub-t">' + (stAt
                ? 'آخر تحديث ' + esc(relTime(stAt)) + ' · ' + esc((s.trip && s.trip.byName) || 'الإدارة')
                : 'لسه محدش سجل حالة للطالب النهاردة') + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="a-states">' + TRIP.map(m =>
            '<button class="a-state' + (m.id === st ? ' on' : '') + '" data-act="trip-quick" data-id="' + esc(sid) + '" data-state="' + m.id + '">' +
              '<span class="a-state-d a-state-d--' + m.cls + '"></span>' + esc(m.short) + '</button>').join('') +
          '</div>' +
        '</div>' +
        '<button class="a-btn a-btn--gold" data-act="student-open" data-id="' + esc(sid) + '">' + I.edit + ' تعديل البيانات</button>' +
        '<button class="a-btn a-btn--ghost" data-act="assign-open" data-id="' + esc(sid) + '">' + I.swap + ' تعديل رحلة الطالب</button>' +
      '</div>';
  }

  /* ---------------- تعديل رحلة الطالب ---------------- */
  function viewAssign(sid) {
    const s = (state.students || {})[sid];
    if (!s) return adminBack('تعديل رحلة الطالب', 'tab', 'students') + '<div class="a-empty">' + I.users + '<b>الطالب مش موجود</b></div>';
    const r = effRoute(s);
    const current = r ? r.name : 'من غير رحلة';
    const trips = coll(state.trips).sort(byName);
    const pick = state.assignPick === undefined || state.assignPick === null ? (r ? r.id : '') : state.assignPick;
    const scope = state.assignScope || 'all';
    const picked = pick ? tripById(pick) : null;

    const opts = ['<option value="">بدون رحلة</option>'].concat(trips.map(t => {
      const v = vehicleOf(t);
      const cap = v && v.capacity ? Number(v.capacity) : 0;
      const n = tripCount(t.id);
      return '<option value="' + esc(t.id) + '"' + (pick === t.id ? ' selected' : '') + '>' +
        esc(t.name) + (cap ? ' · ' + n + ' من ' + cap : '') + '</option>';
    })).join('');

    return adminBack('تعديل رحلة الطالب', 'tab', 'students') +
      '<div class="stack">' +
        '<div class="a-profile a-profile--sm">' +
          '<div class="a-ava">' + esc(initial(s.name)) + '</div>' +
          '<div><div class="a-name">' + esc(s.name) + '</div>' +
            '<div class="a-sub-t">' + esc(s.grade || 'من غير صف') + '</div></div>' +
        '</div>' +
        '<div class="a-card">' +
          '<div class="a-card-h">' + I.route + ' الرحلة الحالية</div>' +
          '<div class="a-pick a-pick--now">' + I.van + '<span>' + esc(current) + '</span></div>' +
        '</div>' +
        '<div class="a-swap">' + I.swap + '</div>' +
        '<div class="a-card">' +
          '<div class="a-card-h">' + I.route + ' الرحلة الجديدة</div>' +
          '<div class="a-select"><select id="assignTrip" data-act="assign-pick">' + opts + '</select></div>' +
          (picked ? '<div class="a-hint">' + countOf(tripCount(pick), 'student') + ' على الرحلة</div>' : '') +
        '</div>' +
        '<div class="a-card">' +
          '<div class="a-card-h">' + I.check + ' تطبيق التغيير</div>' +
          '<label class="a-radio"><input type="radio" name="assignScope" value="day" data-act="assign-scope"' + (scope === 'day' ? ' checked' : '') + '><span>اليوم فقط</span></label>' +
          '<label class="a-radio"><input type="radio" name="assignScope" value="all" data-act="assign-scope"' + (scope === 'all' ? ' checked' : '') + '><span>يشمل كل الأيام</span></label>' +
        '</div>' +
        '<button class="a-btn a-btn--gold" data-act="assign-save" data-id="' + esc(sid) + '">' + I.check + ' حفظ التعديل</button>' +
      '</div>';
  }

  /* ---------------- المزيد ---------------- */
  function viewMore() {
    const unread = adminUnread();
    const row = (act, id, icon, label, sub) =>
      '<button class="a-menu-row" data-act="' + act + '" data-id="' + esc(id) + '">' +
        '<span class="a-menu-i">' + icon + '</span>' +
        '<span class="a-menu-t">' + esc(label) + '</span>' +
        (sub ? '<span class="a-menu-s">' + esc(sub) + '</span>' : '') +
        '<span class="a-menu-a">' + I.back + '</span>' +
      '</button>';

    return '<div class="stack">' +
      '<div class="a-card a-menu">' +
        row('tab', 'payments', I.cash, 'الاشتراكات والمدفوعات', countOf(coll(state.students).filter(s => !s.paid).length, 'studentNotPaid')) +
        row('tab', 'ann', I.megaphone, 'الإعلانات والمحادثات', countOf(coll(state.anns).length, 'ann')) +
        row('tab', 'chats', I.chat, 'المحادثات الخاصة', unread ? countOf(unread, 'chatNew') : '') +
        (state.isOwner ? row('tab', 'requests', I.plus, 'طلبات الإضافة', (state.requests && Object.keys(state.requests).length) ? String(Object.keys(state.requests).length) : '') : '') +
        (state.isOwner ? row('tab', 'notifs', I.bell, 'مركز الإشعارات', alertCount() ? countOf(alertCount(), 'msg') : '') : '') +
        (state.isOwner ? row('tab', 'reports', I.chart, 'التقارير والإحصائيات', '') : '') +
        row('tab', 'settings', I.gear, 'الإعدادات', '') +
        (state.isOwner ? row('tab', 'admins', I.users, 'المشرفين', (state.admins && Object.keys(state.admins).length) ? String(Object.keys(state.admins).length) : '') : '') +
      '</div>' +
      '<div class="a-card a-menu">' +
        row('install-open', '', I.install, 'تثبيت التطبيق على الموبايل', '') +
        row('signout', '', I.logout, 'تسجيل الخروج', '') +
      '</div>' +
    '</div>';
  }

  /* ---------------- مركز الإشعارات ---------------- */
  function viewNotifsAdmin() {
    const seg = state.notifSeg || 'all';
    const alerts = coll(state.alerts).sort((a, b) => (b.at || 0) - (a.at || 0));
    const chats = [];
    const ch = state.chats || {};
    Object.keys(ch).forEach(sid => {
      const st = (state.students || {})[sid];
      const msgs = (ch[sid] && ch[sid].messages) || {};
      Object.keys(msgs).forEach(mid => {
        const m = msgs[mid];
        if (m && m.from === 'parent') chats.push({ at: m.at || 0, text: m.text || '', who: (st && st.name) || '', sid: sid, read: (state.chatSeen[sid] || 0) >= (m.at || 0) });
      });
    });
    chats.sort((a, b) => b.at - a.at);

    const alertRows = alerts.map(a => {
      const st = (state.students || {})[a.sid];
      return '<li class="a-notif' + (a.done ? ' done' : '') + '">' +
        '<span class="a-notif-i a-notif-i--warn">' + I.flag + '</span>' +
        '<div class="a-row-t"><div class="a-name">بلاغ من ' + esc((st && st.name) || 'ولي أمر') + '</div>' +
          '<div class="a-sub-t">' + esc(String(a.text || '').slice(0, 90)) + '</div>' +
          '<div class="a-when">' + esc(fmtWhen(a.at)) + '</div></div>' +
        '<button class="a-mini" data-act="alert-done" data-id="' + esc(a.id) + '">' + (a.done ? 'تم' : 'إنهاء') + '</button>' +
      '</li>';
    }).join('');

    const chatRows = chats.slice(0, 25).map(m =>
      '<li class="a-notif" data-act="chat-open" data-id="' + esc(m.sid) + '">' +
        '<span class="a-notif-i">' + I.chat + '</span>' +
        '<div class="a-row-t"><div class="a-name">' + esc(m.who || 'ولي أمر') + '</div>' +
          '<div class="a-sub-t">' + esc(String(m.text || '').replace(/\s+/g, ' ').slice(0, 90)) + '</div>' +
          '<div class="a-when">' + esc(fmtWhen(m.at)) + '</div></div>' +
        (m.read ? '' : '<span class="a-dot a-dot--in"></span>') +
      '</li>').join('');

    const chip = (id, label) =>
      '<button class="a-chip' + (seg === id ? ' on' : '') + '" data-act="notif-seg" data-id="' + id + '">' + label + '</button>';

    const body = seg === 'alerts' ? (alertRows || emptyNotif('مفيش بلاغات'))
      : seg === 'chats' ? (chatRows || emptyNotif('مفيش رسايل'))
      : ((alertRows + chatRows) || emptyNotif('مفيش إشعارات'));

    return '<div class="stack">' +
      '<div class="a-chips">' + chip('all', 'الكل') + chip('alerts', 'هام') + chip('chats', 'رسائل') + '</div>' +
      '<ul class="a-list">' + body + '</ul>' +
    '</div>';
  }

  function emptyNotif(t) {
    return '<li class="a-empty">' + I.bell + '<b>' + esc(t) + '</b><p>أي حاجة جديدة هتظهر هنا.</p></li>';
  }

  /* ---------------- التقارير ---------------- */
  function viewReports() {
    const students = coll(state.students);
    const trips = coll(state.trips);
    const paid = students.filter(s => s.paid).length;
    const pm = paidMonth();
    const amount = Number((((state.settings || {}).subscription) || {}).amount || 0);

    const perDay = DAYS.map((label, idx) => ({
      label: label,
      n: trips.filter(t => {
        const days = t.days || [];
        return !days.length || days.indexOf(idx) >= 0;
      }).length
    }));
    const max = Math.max.apply(null, perDay.map(d => d.n).concat([1]));

    const bars = perDay.map((d, idx) =>
      '<div class="a-bar-w">' +
        '<span class="a-bar-v">' + d.n + '</span>' +
        '<span class="a-bar" style="height:' + Math.round((d.n / max) * 100) + '%"></span>' +
        '<span class="a-bar-l">' + esc(WEEK_SHORT[idx]) + '</span>' +
      '</div>').join('');

    const stat = (v, l) => '<div class="a-mini-stat"><b>' + esc(String(v)) + '</b><span>' + esc(l) + '</span></div>';

    return '<div class="stack">' +
      '<div class="a-card">' +
        '<div class="a-card-h">' + I.chart + ' الرحلات على أيام الأسبوع</div>' +
        '<div class="a-bars">' + bars + '</div>' +
      '</div>' +
      '<div class="a-stats">' +
        stat(students.length, 'إجمالي الطلاب') +
        stat(paid, 'مدفوع الاشتراك') +
        stat(trips.length, 'الرحلات') +
        stat(pm.sum ? pm.sum.toLocaleString('en-US') + ' ج.م' : '—', 'تحصيل الشهر') +
      '</div>' +
      '<button class="a-btn a-btn--gold" data-act="report-detail">' + I.chart + ' عرض التقرير التفصيلي</button>' +
      (amount ? '' : '') +
    '</div>';
  }

  function openReportDetail() {
    const trips = coll(state.trips).sort(byName);
    const students = coll(state.students);
    const rows = trips.map(t => {
      const v = vehicleOf(t);
      const cap = v && v.capacity ? Number(v.capacity) : 0;
      const list = students.filter(s => { const r = effRoute(s); return r && r.id === t.id; });
      const paidN = list.filter(s => currentMonthPaid(s)).length;
      return '<div class="a-line">' +
        '<span class="a-line-l">' + esc(t.name) + '</span>' +
        '<span class="a-line-v">' + list.length + (cap ? ' من ' + cap : '') + ' · ' + paidN + ' دافع</span>' +
      '</div>';
    }).join('');
    const pm = paidMonth();
    openSheet(
      '<h2>التقرير التفصيلي</h2>' +
      '<p class="sheet-sub">أرقام الشهر الحالي من بيانات الطلاب والرحلات.</p>' +
      '<div class="a-card a-card--flat">' + (rows || '<div class="a-hint">مفيش رحلات لسه.</div>') + '</div>' +
      '<div class="a-stats">' +
        '<div class="a-mini-stat"><b>' + pm.count + '</b><span>دفعة الشهر</span></div>' +
        '<div class="a-mini-stat"><b>' + (pm.sum ? pm.sum.toLocaleString('en-US') : '0') + '</b><span>إجمالي التحصيل</span></div>' +
      '</div>' +
      '<div class="sheet-actions"><button class="a-btn a-btn--ghost" type="button" data-act="close-sheet">تمام</button></div>'
    );
  }

  /* ---------------- الإعلانات والمحادثات ---------------- */
  function viewAnnChats() {
    const seg = state.annSeg || 'ann';
    const chip = (id, label) =>
      '<button class="a-chip' + (seg === id ? ' on' : '') + '" data-act="ann-seg" data-id="' + id + '">' + label + '</button>';
    return '<div class="stack">' +
      '<div class="a-chips">' + chip('ann', 'الإعلانات') + chip('chats', 'المحادثات') + '</div>' +
      (seg === 'chats' ? (state.openChat ? viewAdminThread(state.openChat) : viewChatList()) : viewAnnAdmin()) +
    '</div>';
  }

  /* ---------------- لوحة التحكم ---------------- */
  function paidToday() {
    let sum = 0, n = 0;
    const amount = Number((((state.settings || {}).subscription) || {}).amount || 0);
    coll(state.students).forEach(st => {
      const pays = st.payments || {};
      let found = false;
      Object.keys(pays).forEach(k => {
        const p = pays[k];
        if (p && p.paid && sameDay(p.at)) {
          sum += Number(p.amount == null ? amount : p.amount);
          n++;
          found = true;
        }
      });
      if (!found && st.paid && sameDay(st.paidAt)) { n++; sum += amount; }
    });
    return { sum: sum, count: n };
  }

  function dashTile(icon, value, label, cls) {
    return '<div class="dash-tile' + (cls ? ' ' + cls : '') + '">' +
      '<span class="dt-ico">' + icon + '</span>' +
      '<span class="dt-num">' + esc(String(value)) + '</span>' +
      '<span class="dt-lbl">' + esc(label) + '</span>' +
    '</div>';
  }

  function viewAdminHome() {
    if (!state.students || !state.trips || !state.vehicles) return '<div class="skeleton"></div>';
    const students = coll(state.students);
    const vehicles = coll(state.vehicles);
    const trips = coll(state.trips);
    const pm = paidMonth();
    const unread = adminUnread();
    const today = tripsToday();
    const problems = today.filter(t => {
      const v = vehicleOf(t);
      if (!v) return true;
      const cap = Number(v.capacity || 0);
      return cap ? tripCount(t.id) > cap : false;
    });

    const tile = (icon, value, label, tone) =>
      '<div class="a-tile' + (tone ? ' a-tile--' + tone : '') + '">' +
        '<span class="a-tile-i">' + icon + '</span>' +
        '<span class="a-tile-v">' + esc(String(value)) + '</span>' +
        '<span class="a-tile-l">' + esc(label) + '</span>' +
      '</div>';

    const quick = (act, id, icon, label) =>
      '<button class="a-quick" data-act="' + act + '" data-id="' + id + '">' +
        '<span class="a-quick-i">' + icon + '</span>' +
        '<span class="a-quick-l">' + esc(label) + '</span>' +
      '</button>';

    /* الحالة بتتحسب من الرحلات اللي فعلاً موجودة النهاردة،
       ومش بنقول «كله تمام» لو مفيش رحلات أو البيانات لسه ما وصلتش. */
    const todayN = today.length;
    const noVeh = today.filter(t => !vehicleOf(t)).length;
    const over = today.filter(t => {
      const v = vehicleOf(t);
      const cap = Number((v || {}).capacity || 0);
      return cap ? tripCount(t.id) > cap : false;
    }).length;
    let statusTone = '', statusIcon = I.check, statusTitle = '', statusSub = '';
    if (!todayN) {
      statusTone = ' a-status--muted'; statusIcon = I.cal;
      statusTitle = 'مفيش رحلات مجدولة النهاردة';
      statusSub = 'اعمل رحلة أو راجع أيام الرحلات';
    } else if (problems.length) {
      statusTone = ' a-status--warn'; statusIcon = I.alert;
      statusTitle = countOf(problems.length, 'trip') + ' محتاجة مراجعة';
      statusSub = [noVeh ? countOf(noVeh, 'trip') + ' من غير عربية' : '',
                   over ? countOf(over, 'trip') + ' فوق السعة' : ''].filter(Boolean).join(' · ');
    } else {
      statusTitle = countOf(todayN, 'trip') + ' النهاردة جاهزة';
      statusSub = 'كلها ليها عربية والطلاب في حدود السعة';
    }

    return '<div class="stack">' +
      '<div class="a-hello">' +
        '<div class="a-ava a-ava--ring">' + esc(initial(adminName())) + '</div>' +
        '<div class="grow"><div class="a-hello-hi">' + (hasAdminName() ? 'مرحبا ' + esc(adminName()) : 'مرحبا بك') + '</div>' +
          '<div class="a-hello-sub">مدير المدرسة</div></div>' +
      '</div>' +
      '<div class="a-tiles">' +
        tile(I.users, students.length, 'إجمالي الطلاب') +
        tile(I.cash, pm.count, 'مدفوعات هذا الشهر', 'gold') +
        tile(I.chat, unread, 'رسائل جديدة') +
        tile(I.van, activeVehicles(), 'العربيات النشطة') +
      '</div>' +
      '<div class="a-status' + statusTone + '">' +
        '<span class="a-status-i">' + statusIcon + '</span>' +
        '<div class="grow"><div class="a-status-t">' + esc(statusTitle) + '</div>' +
        '<div class="a-status-d">' + esc(statusSub) + ' · ' + esc(weekdayAr()) + ' ' + esc(fmtDay(Date.now())) + '</div></div>' +
      '</div>' +
      (students.length
        ? '<div class="a-counts">' +
            '<span class="a-count"><b>' + esc(String(students.filter(x => stuState(x) === 'picked').length)) + '</b> من المنزل</span>' +
            '<span class="a-count"><b>' + esc(String(students.filter(x => stuState(x) === 'enroute').length)) + '</b> في الطريق</span>' +
            '<span class="a-count"><b>' + esc(String(students.filter(x => stuState(x) === 'arrived' || stuState(x) === 'picked_after').length)) + '</b> وصلوا</span>' +
          '</div>'
        : '') +
      '<div class="a-sec-t">أقسام سريعة</div>' +
      '<div class="a-quicks">' +
        quick('tab', 'trips', I.van, 'إدارة الرحلات') +
        quick('tab', 'students', I.users, 'إدارة الطلاب') +
        quick('tab', 'chats', I.chat, 'المحادثات') +
        quick('tab', 'reports', I.chart, 'التقارير') +
      '</div>' +
    '</div>';
  }

  /* ---------------- الرحلات والعربيات ---------------- */
  function tripCount(tid) {
    return coll(state.students).filter(x => {
      const r = effRoute(x);
      return !!(r && r.id === tid);
    }).length;
  }

  function vehicleOf(t) {
    const id = (t && t.vehicleId) || '';
    const rec = (state.vehicles || {})[id];
    return rec ? Object.assign({ id: id }, rec) : null;
  }

  /* العربية الواحدة: التطبيق بيشتغل بعربية واحدة. لو فيه أكتر من سجل
     في القاعدة، بنختار واحد بس (المحدد في الإعدادات، وإلا الأقدم)
     والباقي بيفضل زي ما هو في القاعدة من غير أي مسح. */
  function mainVehicleId() {
    const map = state.vehicles || {};
    const pref = ((state.settings || {}).vehicleId) || '';
    if (pref && map[pref]) return pref;
    const list = coll(state.vehicles).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0) || byName(a, b));
    return list.length ? list[0].id : '';
  }
  function mainVehicle() {
    const id = mainVehicleId();
    const rec = id ? (state.vehicles || {})[id] : null;
    return rec ? Object.assign({ id: id }, rec) : null;
  }
  function extraVehicles() {
    const id = mainVehicleId();
    return coll(state.vehicles).filter(v => v.id !== id);
  }

  function tripDayText(t) {
    const days = (t && t.days) || [];
    if (!days.length) return 'كل الأيام';
    return days.slice().sort((a, b) => a - b).map(d => DAYS[d] || '').join(' · ');
  }

  function viewTrips() {
    const trips = coll(state.trips).sort(byName);
    const vehicles = coll(state.vehicles);
    const seg = state.tripSeg || 'today';
    const today = new Date().getDay();
    const todayList = trips.filter(t => ((t.days || []).indexOf(today) >= 0));
    const list = seg === 'today' ? todayList : trips;

    const card = t => {
      const veh = vehicleOf(t);
      const n = tripCount(t.id);
      const cap = veh ? Number(veh.capacity || 0) : 0;
      const full = cap && n >= cap;
      return '<div class="card trip-row">' +
        '<div class="tr-top">' +
          '<span class="chip ' + (full ? 'chip--warn' : 'chip--ok') + '">' + (full ? 'مليانة' : 'نشطة') + '</span>' +
          '<div class="grow"><div class="tr-name">' + esc(t.name || '') + '</div>' +
            '<div class="tr-sub">' + esc(vehLabel(t)) + (vehPlate(t) ? ' · ' + esc(vehPlate(t)) : '') + '</div></div>' +
          '<div class="tr-van">' + I.van + '</div>' +
        '</div>' +
        '<div class="tr-meta">' +
          '<span>' + I.users + ' عدد الطلاب: <b>' + n + (cap ? ' من ' + cap : '') + '</b></span>' +
          '<span>' + I.clock + ' ' + esc(t.depart || '—') + ' - ' + esc(t.back || '—') + '</span>' +
        '</div>' +
        '<div class="tr-days">' + esc(tripDayText(t)) + '</div>' +
        '<div class="tr-actions">' +
          '<button class="btn btn--ghost grow" data-act="trip-detail" data-id="' + esc(t.id) + '">عرض التفاصيل</button>' +
          '<button class="btn btn--ghost" data-act="trip-edit" data-id="' + esc(t.id) + '">' + I.edit + '</button>' +
        '</div>' +
      '</div>';
    };

    const week = DAYS.map((d, i) => {
      const dayTrips = trips.filter(t => ((t.days || []).indexOf(i) >= 0));
      if (!dayTrips.length) return '';
      return '<div class="card week-day">' +
        '<div class="wd-head">' + esc(d) + '</div>' +
        dayTrips.map(t => {
          const veh = vehicleOf(t);
          return '<button class="wd-row" data-act="trip-detail" data-id="' + esc(t.id) + '">' +
            '<span class="wd-dot"></span>' +
            '<span class="grow"><span class="wd-name">' + esc(t.name || '') + '</span>' +
            '<span class="wd-sub">' + esc(vehLabel(t)) + ' · ' + countOf(tripCount(t.id), 'student') + '</span></span>' +
            '<span class="wd-time">' + esc(t.depart || '') + '</span></button>';
        }).join('') +
      '</div>';
    }).join('');

    return '<div class="stack">' +
      '<div class="seg seg--pill">' +
        '<button class="' + (seg === 'today' ? 'on' : '') + '" data-act="trips-seg" data-id="today">رحلات اليوم</button>' +
        '<button class="' + (seg === 'week' ? 'on' : '') + '" data-act="trips-seg" data-id="week">جدول الأسبوع</button>' +
      '</div>' +
      (seg === 'today'
        ? (list.length ? list.map(card).join('') : '<div class="card empty"><div class="ico">' + I.van + '</div><b>مفيش رحلات النهاردة</b><p>ضيف رحلة أو راجع جدول الأسبوع.</p></div>')
        : (week || '<div class="card empty"><div class="ico">' + I.cal + '</div><b>مفيش رحلات متسجلة</b><p>ابدأ بإنشاء رحلة.</p></div>')) +
      '<button class="btn btn--primary btn--block" data-act="trip-new">' + I.plus + ' إنشاء رحلة جديدة</button>' +
      '<button class="btn btn--ghost btn--block" data-act="vehicles-open">' + I.van + ' إدارة العربيات</button>' +
    '</div>';
  }

  function viewTripDetail(tid) {
    const t = (state.trips || {})[tid];
    if (!t) {
      return '<div class="stack">' + adminBack('الرحلات') + '<div class="card empty"><b>الرحلة مش موجودة</b></div></div>';
    }
    const veh = vehicleOf(t);
    const cap = veh ? Number(veh.capacity || 0) : 0;
    const list = coll(state.students).filter(x => { const r = effRoute(x); return !!(r && r.id === tid); }).sort(byName);
    const free = cap ? Math.max(0, cap - list.length) : null;

    const rows = list.length
      ? list.map(x => {
          const m = tripMeta(stuState(x));
          const at = stuStateAt(x);
          return '<li class="card row">' +
            '<div class="avatar">' + esc(initial(x.name)) + '</div>' +
            '<div class="grow"><div class="name nowrap">' + esc(x.name) + '</div>' +
              '<button class="st-btn st-btn--' + m.cls + '" data-act="trip-open" data-id="' + esc(x.id) + '">' +
                '<span class="st-dot st-dot--' + m.cls + '"></span>' + esc(m.short) +
                (at ? ' · ' + esc(relTime(at)) : '') + '</button></div>' +
            '<button class="icon-btn" data-act="trip-unassign" data-id="' + esc(x.id) + '" title="إزالة من الرحلة">' + I.close + '</button>' +
          '</li>';
        }).join('')
      : '<div class="card empty"><div class="ico">' + I.users + '</div><b>مفيش طلاب على الرحلة دي</b><p>ضيف طلاب من الزرار اللي تحت.</p></div>';

    return '<div class="stack">' +
      '<div class="subhead">' +
        '<button class="icon-btn" data-act="trip-back" title="رجوع">' + I.back + '</button>' +
        '<h2>' + esc(t.name || '') + '</h2>' +
        '<button class="icon-btn" data-act="trip-edit" data-id="' + esc(tid) + '" title="تعديل">' + I.edit + '</button>' +
      '</div>' +
      '<div class="card trip-sum">' +
        '<div class="ts-row"><span class="ts-ico">' + I.van + '</span>' +
          '<span class="grow"><span class="ts-name">' + esc(vehLabel(t)) + '</span>' +
          '<span class="ts-sub">' + esc(vehPlate(t)) + '</span></span>' +
          '<span class="chip chip--mute">' + (cap ? 'سعة ' + cap : 'من غير سعة') + '</span></div>' +
        '<div class="ts-row"><span class="ts-ico">' + I.users + '</span>' +
          '<span class="grow"><span class="ts-name">' + countOf(list.length, 'student') + '</span>' +
          '<span class="ts-sub">' + (free == null ? 'من غير حد أقصى' : seatTxt(free)) + '</span></span></div>' +
        '<div class="ts-row"><span class="ts-ico">' + I.clock + '</span>' +
          '<span class="grow"><span class="ts-name">' + esc(t.depart || '—') + ' - ' + esc(t.back || '—') + '</span>' +
          '<span class="ts-sub">' + esc(tripDayText(t)) + '</span></span></div>' +
      '</div>' +
      '<ul class="list">' + rows + '</ul>' +
      '<button class="btn btn--primary btn--block" data-act="trip-add-student" data-id="' + esc(tid) + '">' + I.plus + ' إضافة طالب للرحلة</button>' +
      '<button class="btn btn--ghost btn--block" data-act="trip-del" data-id="' + esc(tid) + '">' + I.trash + ' حذف الرحلة</button>' +
    '</div>';
  }

  function viewVehicles() {
    const v = mainVehicle();
    const trips = coll(state.trips);
    const extras = extraVehicles();

    const card = (() => {
      if (!v) return '';
      const vt = trips.filter(t => t.vehicleId === v.id);
      const seats = vt.reduce((n, t) => n + tripCount(t.id), 0);
      const cap = Number(v.capacity || 0);
      return '<div class="a-veh">' +
        '<div class="a-veh-h">' +
          '<span class="a-veh-n">' + esc(v.name) + '</span>' +
          '<span class="a-tag a-tag--ok">نشطة</span>' +
        '</div>' +
        '<div class="a-veh-row"><span>عدد الطلاب</span><b>' + esc(String(seats)) + (cap ? ' من ' + esc(String(cap)) : '') + '</b></div>' +
        '<div class="a-veh-row"><span>الرحلات</span><b>' + countOf(vt.length, 'trip') + '</b></div>' +
        (v.plate ? '<div class="a-veh-row"><span>اللوحة</span><b>' + esc(v.plate) + '</b></div>' : '') +
        '<button class="a-btn a-btn--gold a-btn--sm" data-act="veh-detail" data-id="' + esc(v.id) + '">عرض التفاصيل' + I.back + '</button>' +
      '</div>';
    })();

    const empty = '<div class="a-empty">' + I.van + '<b>مفيش عربية متسجلة</b>' +
      '<p>سجّل عربية الخدمة الأول عشان تقدر تعمل رحلات.</p>' +
      '<button class="a-btn a-btn--gold a-btn--sm" data-act="vehicle-new">إعداد العربية</button></div>';

    /* لو القاعدة فيها أكتر من عربية من نسخة قديمة، مش بنمسح حاجة —
       بنعرض العربية الواحدة ونقول إن فيه بيانات قديمة. */
    const note = extras.length
      ? '<div class="a-note">فيه عربية تانية متسجلة من نسخة قديمة ومش ظاهرة هنا. الرحلات اللي عليها شغالة زي ما هي.</div>'
      : '';

    return adminBack('إدارة العربيات', 'tab', 'trips') +
      '<div class="stack">' +
        (v ? card : empty) +
        note +
        '<button class="a-btn a-btn--gold" data-act="tab" data-id="trips">' + I.cal + ' جدول الرحلات اليومي</button>' +
      '</div>';
  }

  function openVehicleDetail(vid) {
    const v = (state.vehicles || {})[vid];
    if (!v) return;
    const trips = coll(state.trips).filter(t => t.vehicleId === vid);
    const seats = trips.reduce((n, t) => n + tripCount(t.id), 0);
    const cap = Number(v.capacity || 0);
    const free = cap ? Math.max(0, cap - seats) : null;
    openSheet(
      '<h2>' + esc(v.name) + '</h2>' +
      '<p class="sheet-sub">' + (v.plate ? esc(v.plate) + ' · ' : '') + 'سعة ' + esc(String(cap)) + '</p>' +
      '<div class="a-card a-card--flat">' +
        '<div class="a-line"><span class="a-line-l">الطلاب على العربية</span><span class="a-line-v">' + esc(String(seats)) + '</span></div>' +
        '<div class="a-line"><span class="a-line-l">الأماكن الفاضية</span><span class="a-line-v">' + (free == null ? '—' : esc(String(free))) + '</span></div>' +
        trips.map(t => '<div class="a-line"><span class="a-line-l">' + esc(t.name) + '</span><span class="a-line-v">' +
          countOf(tripCount(t.id), 'student') + '</span></div>').join('') +
      '</div>' +
      '<div class="sheet-actions">' +
        '<button class="a-btn a-btn--gold a-btn--sm" type="button" data-act="vehicle-edit" data-id="' + esc(vid) + '">' + I.edit + ' تعديل العربية</button>' +
        '<button class="a-btn a-btn--ghost a-btn--sm" type="button" data-act="close-sheet">إغلاق</button>' +
      '</div>'
    );
  }

  function viewPayments() {
    if (!state.students) return '<div class="skeleton"></div>';
    const all = coll(state.students);
    const paid = all.filter(s => s.paid);
    const unpaid = all.filter(s => !s.paid);
    const fee = Number((((state.settings || {}).subscription) || {}).amount || 0);
    const payInfo = s => {
      const mk = monthKey();
      const p = (s.payments || {})[mk];
      const amount = Number((p && p.amount != null ? p.amount : fee) || 0);
      const at = p && p.at ? fmtDay(p.at) : '';
      return (amount ? amount.toLocaleString('en-US') + ' ج.م' : '') + (at ? ' · ' + at : '');
    };
    const rows = unpaid.concat(paid).sort((a, b) => 0).map(s =>
      '<li class="card row">' +
        '<div class="avatar avatar--sm">' + esc(initial(s.name)) + '</div>' +
        '<div class="grow"><div class="name nowrap">' + esc(s.name) + '</div>' +
          '<div class="sub nowrap">' + esc(payInfo(s) || (s.parentName || '—')) + '</div></div>' +
        '<span class="chip ' + (s.paid ? 'chip--ok' : 'chip--warn') + '">' + (s.paid ? 'مدفوع' : 'لم يُدفع') + '</span>' +
        '<label class="switch"><input type="checkbox" data-act="pay-toggle" data-id="' + s.id + '"' + (s.paid ? ' checked' : '') + '><span></span></label>' +
      '</li>').join('');

    return '<div class="stack">' +
      '<div class="stats">' +
        '<div class="stat card stat--ok"><b>' + paid.length + '</b><span>مدفوع</span></div>' +
        '<div class="stat card stat--warn"><b>' + unpaid.length + '</b><span>لم يُدفع</span></div>' +
        '<div class="stat card"><b>' + all.length + '</b><span>الإجمالي</span></div>' +
      '</div>' +
      '<p class="hint">شهر <b>' + esc(monthLabel(monthKey())) + '</b> — دوس على المفتاح لتسجيل الدفع. كل تغيير بيتسجل في سجل المدفوعات عند ولي الأمر، وبيوصل له إشعار.</p>' +
      (all.length ? '<ul class="list">' + rows + '</ul>'
        : '<div class="card empty"><div class="ico">' + I.cash + '</div><b>مفيش طلاب لسه</b><p>ضيف طلاب من تاب الطلاب الأول.</p></div>') +
      '</div>';
  }

  function viewAnnAdmin() {
    const q = state.qAnnAdmin || '';
    const nq = MH.normName(q);
    let list = sortByAtDesc(coll(state.anns));
    if (nq) list = list.filter(a => MH.normName(a.text).indexOf(nq) >= 0);

    const items = list.map(a =>
      '<li class="card ann' + (a.important ? ' ann--imp' : '') + '">' +
        '<div class="ann-tools">' +
          '<button class="icon-btn icon-btn--xs' + (a.pinned ? ' on' : '') + '" data-act="ann-pin" data-id="' + a.id + '" title="' + (a.pinned ? 'إلغاء التثبيت' : 'تثبيت في الأعلى') + '">' + I.pin + '</button>' +
          '<button class="icon-btn icon-btn--xs' + (a.important ? ' on' : '') + '" data-act="ann-imp" data-id="' + a.id + '" title="إعلان مهم">' + I.alert + '</button>' +
          '<button class="icon-btn icon-btn--xs" data-act="ann-del" data-id="' + a.id + '" title="حذف">' + I.trash + '</button>' +
        '</div>' +
        (a.pinned ? '<span class="pin-badge">' + I.pin + ' مثبّت</span>' : '') +
        annInner(a) +
      '</li>').join('');

    return '<div class="stack">' +
      '<form class="card composer" id="annForm">' +
        '<textarea class="textarea" name="text" placeholder="اكتب إعلان لكل أولياء الأمور…" maxlength="2000"></textarea>' +
        '<div class="composer-row">' +
          '<label class="btn btn--ghost btn--sm attach-btn">' + I.image + ' صورة' +
            '<input type="file" accept="image/*" id="annImg" hidden></label>' +
          '<label class="chk"><input type="checkbox" name="important"><span>إعلان مهم</span></label>' +
          '<button class="btn btn--primary btn--sm" type="submit">نشر</button>' +
        '</div>' +
        attachPill('ann') +
      '</form>' +
      '<div class="card searchbar">' + I.search +
        '<input id="qAnnAdmin" placeholder="ابحث في الإعلانات" value="' + esc(q) + '" autocomplete="off">' +
        '<span class="chip chip--mute">' + list.length + '</span>' +
      '</div>' +
      (list.length ? '<ul class="feed">' + items + '</ul>'
        : '<div class="card empty"><div class="ico">' + I.megaphone + '</div><b>' + (nq ? 'مفيش نتايج' : 'مفيش إعلانات لسه') + '</b><p>' + (nq ? 'جرب كلمة تانية.' : 'اكتب أول إعلان فوق.') + '</p></div>') +
      '</div>';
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

    /* الجروب في أول القائمة عند المالك: نفس شاشة الإعلانات الموجودة، مش نسخة تانية */
    const groupRow = state.isOwner
      ? '<li class="card row row--tap" data-act="tab" data-id="ann">' +
          '<div class="avatar">' + I.megaphone + '</div>' +
          '<div class="grow"><div class="row-top"><div class="name">الجروب</div></div>' +
            '<div class="sub nowrap">إعلانات المدرسة لكل أولياء الأمور</div></div>' +
        '</li>'
      : '';

    const alerts = sortByAtDesc(coll(state.alerts));
    const alertsHtml = alerts.length
      ? '<div class="card alerts-card">' +
          '<div class="card-title">' + I.flag + ' بلاغات عاجلة</div>' +
          alerts.map(a =>
            '<div class="alert-row"><div class="grow"><div class="name">' + esc(a.name || 'ولي أمر') + '</div>' +
              '<div class="sub">' + esc(a.text || '') + '</div>' +
              '<div class="sub">' + esc(fmtWhen(a.at)) + '</div></div>' +
              '<button class="btn btn--ghost btn--sm" data-act="chat-open" data-id="' + esc(a.sid) + '">افتح</button>' +
              '<button class="btn btn--ghost btn--sm" data-act="alert-done" data-id="' + a.id + '">تم</button></div>').join('') +
        '</div>'
      : '';

    return '<div class="stack">' +
      alertsHtml +
      '<div class="notice">' + I.chat + '<span>كل ولي أمر ليه محادثة لوحده، ومحادثة ولي أمر تانية مش بتظهر له. فريق الإدارة، يعني المالك والمشرفين اللي هو عيّنهم، بيشوفوا كل المحادثات من صندوق الإدارة.</span></div>' +
      (rows.length ? '<ul class="list">' + groupRow + items + '</ul>'
        : '<div class="card empty"><div class="ico">' + I.chat + '</div><b>مفيش أولياء أمور لسه</b><p>ضيف طالب الأول.</p></div>') +
      '</div>';
  }

  function msgState(m) {
    if (m.read) return 'تمت القراءة';
    if (m.delivered) return 'تم الاستلام';
    return 'تم الإرسال';
  }

  function bubbleHtml(m, meFrom) {
    const mine = m.from === meFrom;
    return '<div class="bubble ' + (mine ? 'bubble--me' : 'bubble--them') + '">' +
      (m.urgent ? '<span class="urgent-tag">بلاغ عاجل</span>' : '') +
      (m.text ? '<span class="bubble-text">' + esc(m.text) + '</span>' : '') +
      (m.img && m.img.path ? imgChip(m.img.path) : '') +
      '<span class="t">' + esc(fmtTime(m.at)) + (mine ? ' · ' + esc(msgState(m)) : '') + '</span>' +
    '</div>';
  }

  function chatMeta(sid) {
    const st = (state.students || {})[sid] || {};
    const box = ((state.chats || {})[sid] || {}).messages || {};
    const list = sortByAtDesc(coll(box));
    const last = list[0] || null;
    const seen = (state.chatSeen || {})[sid] || 0;
    let unread = 0;
    Object.keys(box).forEach(mid => {
      const m = box[mid];
      if (m && m.from === 'parent' && (m.at || 0) > seen) unread++;
    });
    return {
      student: st,
      title: st.parentName || st.name || 'ولي أمر',
      subtitle: st.name ? 'ولي أمر ' + st.name : 'محادثة خاصة',
      unread: unread,
      last: last
    };
  }

  function viewAdminThread(sid) {
    const meta = chatMeta(sid);
    const msgs = sortByAtDesc(coll(((state.chats || {})[sid] || {}).messages)).reverse();
    const phone = meta.student.parentPhone;
    const chips = CANNED_REPLIES.map(q =>
      '<button type="button" class="chip-btn" data-act="fill-chat" data-text="' + esc(q) + '">' + esc(q) + '</button>').join('');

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
        '<div class="quick-chips">' + chips + '</div>' +
        '<form class="chat-form" id="chatForm" data-sid="' + esc(sid) + '">' +
          '<label class="attach-btn" title="إرفاق صورة">' + I.image +
            '<input type="file" accept="image/*" id="chatImg" hidden></label>' +
          '<input class="input" name="text" placeholder="اكتب رسالة…" autocomplete="off" maxlength="2000">' +
          '<button class="send-btn" type="submit" title="إرسال">' + I.send + '</button>' +
        '</form>' +
        attachPill('chat') +
      '</div>' +
    '</div>';
  }

  /* ---------------- واجهة ولي الأمر ---------------- */

  function parentNotifs(st) {
    const sid = state.auth && state.auth.sid;
    const seen = state.annSeen || 0;
    const out = [];

    sortByAtDesc(coll(state.anns)).forEach(a => {
      const first = String(a.text || '').split('\n')[0];
      out.push({
        id: 'ann:' + a.id,
        type: 'announcement',
        at: a.at || 0,
        read: (a.at || 0) <= seen,
        text: first.slice(0, 140),
        target: 'group',
        stored: false
      });
    });

    coll(state.notifs).forEach(n => {
      out.push({
        id: n.id,
        type: n.type || 'info',
        at: n.at || 0,
        read: !!n.read,
        text: String(n.text || '').slice(0, 200),
        target: n.target || 'home',
        stored: true
      });
    });

    /* تذكير التجديد — محسوب على الجهاز، مفيش سيرفر بيبعته */
    const sub = (state.settings && state.settings.subscription) || {};
    if (sub.renewalDay && st && !currentMonthPaid(st)) {
      const due = nextRenewal(sub.renewalDay);
      const from = due.getTime() - 5 * 86400000;
      if (Date.now() >= from) {
        out.push({
          id: 'renewal:' + monthKey(due.getTime()),
          type: 'renewal',
          at: from,
          read: false,
          text: 'اشتراك شهر ' + monthLabel(monthKey(due.getTime())) + ' مستحق. آخر ميعاد ' + fmtDay(due.getTime()) + '.',
          target: 'sub',
          stored: false
        });
      }
    }

    return out.sort((a, b) => (b.at || 0) - (a.at || 0));
  }

  function parentUnread() {
    const st = (state.auth && state.auth.student) || {};
    return parentNotifs(st).filter(n => !n.read).length;
  }

  const NOTIF_ICON = {
    announcement: 'megaphone', trip: 'bus', payment: 'cash', renewal: 'cash',
    schedule: 'clock', holiday: 'clock', reply: 'chat', report: 'flag', info: 'bell'
  };

  function renderParent() {
    document.body.classList.remove('is-admin');
    applyParentTheme();
    const st = (state.auth && state.auth.student) || {};
    const sid = state.auth && state.auth.sid;
    const unread = parentUnread();

    let body;
    if (state.pview === 'notif') body = viewParentNotif(st);
    else if (state.pview === 'schedule') body = viewParentSchedule();
    else if (state.pview === 'sub') body = viewParentSub(st);
    else if (state.parentTab === 'chat') body = viewParentChat(sid);
    else if (state.parentTab === 'group') body = viewParentGroup(st);
    else if (state.parentTab === 'me') body = viewParentMe(st, sid);
    else body = viewParentHome(st);

    const green = state.parentTab === 'home' && !state.pview;
    appEl.innerHTML =
      '<header class="topbar' + (green ? ' topbar--green' : '') + '"><div class="topbar-inner">' +
        '<div class="avatar' + (green ? ' avatar--white' : '') + '">' + esc(initial(st.name)) + '</div>' +
        '<div class="grow"><h1>' + esc(APP) + '</h1>' +
          '<div class="sub nowrap">' + esc(st.name || '') + (st.parentName ? ' · ' + esc(st.parentName) : '') + '</div></div>' +
        '<button class="icon-btn bell-btn' + (green ? ' icon-btn--light' : '') + '" data-act="pview" data-id="notif" title="الإشعارات">' + I.bell +
          (unread ? '<span class="bell-dot">' + (unread > 9 ? '9+' : unread) + '</span>' : '') + '</button>' +
        '<button class="icon-btn' + (green ? ' icon-btn--light' : '') + '" data-act="signout" title="تسجيل الخروج">' + I.logout + '</button>' +
      '</div></header>' +
      '<div class="shell shell--tabbar"><main>' + body + '</main></div>' +
      bottomNav(unread);

    if (state.parentTab === 'chat' && !state.pview) {
      markIncoming(sid, state.parentMsgs, 'admin', true);
      scrollBottom();
    }
    if (state.parentTab === 'group' && !state.pview) maybeMarkAnnSeen();
  }

  function bottomNav(unread) {
    const items = [
      { id: 'home', label: 'الرئيسية', icon: I.home },
      { id: 'group', label: 'الجروب', icon: I.megaphone, dot: unread > 0 },
      { id: 'chat', label: 'المحادثات', icon: I.chat },
      { id: 'me', label: 'حسابي', icon: I.user }
    ];
    return '<nav class="tabbar">' + items.map(t =>
      '<button class="tabbar-btn' + (state.parentTab === t.id && !state.pview ? ' on' : '') +
        '" data-act="ptab" data-id="' + t.id + '">' +
        '<span class="tb-ico">' + t.icon + (t.dot ? '<span class="tb-dot"></span>' : '') + '</span>' +
        '<span class="tb-lbl">' + t.label + '</span>' +
      '</button>').join('') + '</nav>';
  }

  function backRow(title) {
    return '<div class="subhead">' +
      '<button class="icon-btn" data-act="pview" data-id="" title="رجوع">' + I.back + '</button>' +
      '<h2>' + esc(title) + '</h2></div>';
  }

  const TRIP_LINE = {
    waiting: 'الطالب مستني الباص في الميعاد.',
    picked: 'تم استلام الطالب من البيت.',
    enroute: 'الباص في الطريق للمدرسة.',
    arrived: 'تم وصول الطالب للمدرسة بنجاح.',
    picked_after: 'تم استلام الطالب بعد المدرسة.'
  };

  function viewParentHome(st) {
    const trip = st.trip || null;
    const meta = tripMeta(trip && trip.state);
    const log = sortByAtDesc(coll(state.tripLog)).filter(e => sameDay(e.at));
    const anns = sortByAtDesc(coll(state.anns));
    const seen = state.annSeen || 0;
    const annUnread = anns.filter(a => (a.at || 0) > seen).length;
    const paidNow = currentMonthPaid(st);
    const phone = ((state.settings && state.settings.contact) || {}).phone || '';
    const sc = (state.settings && state.settings.schedule) || {};
    const notifUnread = coll(state.notifs).filter(n => !n.read).length;
    const line = TRIP_LINE[(trip && trip.state) || 'waiting'] || '';
    const curIdx = Math.max(0, TRIP.map(x => x.id).indexOf((trip && trip.state) || 'waiting'));

    const logHtml = log.length
      ? '<ul class="tlog">' + log.map(e => {
          const m = tripMeta(e.state);
          return '<li><span class="tlog-dot tlog-dot--' + m.cls + '"></span>' +
            '<span class="grow"><span class="tlog-state">' + esc(m.label) + '</span>' +
            '<span class="tlog-by">سجّلها ' + esc(e.byName || 'الإدارة') + '</span></span>' +
            '<span class="tlog-time">' + esc(fmtTime(e.at)) + '</span></li>';
        }).join('') + '</ul>'
      : '<p class="hint">مفيش تحديثات مسجلة النهاردة لسه.</p>';

    return '<div class="stack">' +
      studentSwitcher() +
      '<div class="hello-row">' +
        '<div class="avatar avatar--lg">' + esc(initial(st.name)) + '</div>' +
        '<div class="grow"><div class="hello-hi">أهلاً <b>' + esc(st.parentName || 'بيك') + '</b></div>' +
          '<div class="hello-sub">ولي أمر الطالب ' + esc(st.name || '') + '</div></div>' +
      '</div>' +

      '<div class="card trip-card trip-card--v5">' +
        '<div class="trip-head">' +
          '<span class="chip chip--ok">' + I.check + ' رحلة اليوم</span>' +
          '<span class="trip-when">' + (trip && trip.at ? esc(fmtWhen(trip.at)) : 'لسه مفيش تحديث') + '</span>' +
        '</div>' +
        '<div class="trip-van">' + I.van + '</div>' +
        '<div class="trip-state"><span class="trip-check">' + I.check + '</span>' + esc(meta.label) + '</div>' +
        '<p class="trip-sentence">' + esc(line) + '</p>' +
        (trip && trip.at ? '<div class="trip-updated">آخر تحديث ' + esc(relTime(trip.at)) +
          (trip.byName ? ' · ' + esc(trip.byName) : '') + '</div>' : '') +
        '<div class="tsteps">' + TRIP.map((m, i) =>
          '<div class="tstep' + (i < curIdx ? ' done' : '') + (i === curIdx ? ' now' : '') + '">' +
            '<span class="tstep-d"></span><span class="tstep-l">' + esc(m.short) + '</span></div>').join('') +
        '</div>' +
        '<div class="trip-meta">' +
          '<span class="tm-item">' + I.clock + (trip && trip.at ? esc(fmtTime(trip.at)) : '—') + '</span>' +
          '<span class="tm-item">' + I.cal + (trip && trip.at ? esc(fmtDay(trip.at)) : 'النهاردة') + '</span>' +
        '</div>' +
        '<p class="hint">الحالة دي بتتسجل لما الإدارة تأكدها، وهي تسجيل إداري مش تأكيد استلام من السواق.</p>' +
        '<div class="trip-log-title">سجل الحالات</div>' + logHtml +
      '</div>' +

      '<div class="tiles">' +
        '<button class="tile" data-act="pview" data-id="sub">' +
          '<span class="tile-ico">' + I.cash + '</span>' +
          '<span class="tile-t">الاشتراكات</span>' +
          '<span class="tile-s ' + (paidNow ? 'ok' : 'warn') + '">' + (paidNow ? 'مدفوع' : 'غير مدفوع') + '</span>' +
        '</button>' +
        '<button class="tile" data-act="pview" data-id="notif">' +
          '<span class="tile-ico">' + I.bell + '</span>' +
          '<span class="tile-t">الإشعارات</span>' +
          '<span class="tile-s ' + (notifUnread ? 'warn' : 'ok') + '">' + countOf(notifUnread, 'notifNew') + '</span>' +
        '</button>' +
        '<button class="tile" data-act="pview" data-id="schedule">' +
          '<span class="tile-ico">' + I.clock + '</span>' +
          '<span class="tile-t">مواعيدي</span>' +
          '<span class="tile-s">' + esc(sc.depart || '06:45') + ' - ' + esc(sc.back || '14:30') + '</span>' +
        '</button>' +
        (phone
          ? '<a class="tile" href="tel:' + esc(phone) + '">' +
              '<span class="tile-ico">' + I.phone + '</span>' +
              '<span class="tile-t">التواصل مع الإدارة</span>' +
              '<span class="tile-s">اتصال مباشر</span></a>'
          : '<button class="tile" data-act="ptab" data-id="chat">' +
              '<span class="tile-ico">' + I.phone + '</span>' +
              '<span class="tile-t">التواصل مع الإدارة</span>' +
              '<span class="tile-s">رسالة</span></button>') +
      '</div>' +

      '<div class="quick-row">' +
        '<button class="btn btn--ghost grow" data-act="report-open">' + I.flag + ' بلّغ عن مشكلة</button>' +
        '<button class="btn btn--ghost grow" data-act="ptab" data-id="group">' + I.megaphone + ' الجروب' +
          (annUnread ? ' (' + annUnread + ')' : '') + '</button>' +
      '</div>' +
    '</div>';
  }

  function annInner(a) {
    return (a.important ? '<span class="imp-badge">' + I.alert + ' إعلان مهم</span>' : '') +
      '<p class="ann-text">' + esc(a.text) + '</p>' +
      (a.img && a.img.path ? imgChip(a.img.path) : '') +
      '<div class="meta"><span class="who">الإدارة</span><span>·</span><span>' + esc(fmtWhen(a.at)) + '</span></div>';
  }

  function viewParentGroup(st) {
    const q = state.qAnn || '';
    const nq = MH.normName(q);
    const all = sortByAtDesc(coll(state.anns));
    const pinned = all.filter(a => a.pinned)[0] || null;
    const list = (nq ? all.filter(a => MH.normName(a.text).indexOf(nq) >= 0) : all)
      .filter(a => !(pinned && !nq && a.id === pinned.id));

    const groups = [];
    list.forEach(a => {
      const k = new Date(a.at || 0).toDateString();
      const last = groups[groups.length - 1];
      if (last && last.k === k) last.items.push(a);
      else groups.push({ k: k, at: a.at, items: [a] });
    });

    const feed = groups.map(g =>
      '<div class="day-head">' + esc(fmtDay(g.at)) + '</div>' +
      '<ul class="feed">' + g.items.map(a =>
        '<li class="card ann' + (a.important ? ' ann--imp' : '') + '">' + annInner(a) + '</li>').join('') + '</ul>'
    ).join('');

    const hasAny = list.length || (pinned && !nq);

    return '<div class="stack">' +
      '<div class="card searchbar">' + I.search +
        '<input id="qAnn" placeholder="ابحث في الإعلانات القديمة" value="' + esc(q) + '" autocomplete="off">' +
      '</div>' +
      (pinned && !nq
        ? '<div class="card ann pin-card"><div class="pin-lbl">' + I.pin + ' إعلان مثبّت</div>' + annInner(pinned) + '</div>'
        : '') +
      '<div class="notice">' + I.bell + '<span>الجروب للقراءة فقط. أي استفسار ابعته للإدارة في تاب المحادثات.</span></div>' +
      (hasAny ? feed
        : '<div class="card empty"><div class="ico">' + I.megaphone + '</div><b>' +
            (nq ? 'مفيش نتايج للبحث' : 'مفيش إعلانات لسه') + '</b><p>' +
            (nq ? 'جرب كلمة تانية.' : 'أول ما الإدارة تنشر حاجة هتلاقيها هنا.') + '</p></div>') +
      '</div>';
  }

  const READY_QUESTIONS = [
    'عايز أعرف ميعاد العودة',
    'الطالب مش هيجي النهاردة',
    'عايز أعرف حالة الدفع'
  ];

  const CANNED_REPLIES = [
    'تمام، شكراً على الإبلاغ.',
    'هنتابع الموضوع وهنرد عليك في أقرب وقت.',
    'الباص في الطريق، استنى ٥ دقايق.',
    'تم تسجيل الملاحظة، شكراً.'
  ];

  function attachPill(kind) {
    const p = kind === 'ann' ? state.pendingAnn : state.pendingChat;
    if (!p) return '';
    return '<div class="attach-pill">' + I.image + ' صورة مرفقة · ' +
      Math.max(1, Math.round(p.size / 1024)) + ' ك.ب' +
      '<button type="button" class="attach-x" data-act="clear-img" data-kind="' + kind + '" title="شيل الصورة">' + I.close + '</button></div>';
  }

  function viewParentChat(sid) {
    const msgs = sortByAtDesc(coll(state.parentMsgs)).reverse();
    const chips = READY_QUESTIONS.map(q =>
      '<button type="button" class="chip-btn" data-act="fill-chat" data-text="' + esc(q) + '">' + esc(q) + '</button>').join('');

    return '<div class="chat-wrap">' +
      '<div class="thread-head">' +
        '<div class="avatar avatar--sm">' + esc(initial('إدارة')) + '</div>' +
        '<div class="grow"><div class="name">الإدارة</div>' +
          '<div class="sub">محادثة بينك وبين إدارة الخدمة. فريق الإدارة هو اللي بيرد عليك.</div></div>' +
        '<button class="icon-btn" data-act="report-open" title="بلّغ عن مشكلة">' + I.flag + '</button>' +
      '</div>' +
      '<div class="bubbles">' +
        (msgs.length ? msgs.map(m => bubbleHtml(m, 'parent')).join('')
          : '<div class="bubble bubble--system">اكتب رسالتك للإدارة من هنا</div>') +
      '</div>' +
      '<div class="quick-chips">' + chips + '</div>' +
      '<form class="chat-form" id="chatForm" data-sid="' + esc(sid) + '">' +
        '<label class="attach-btn" title="إرفاق صورة">' + I.image +
          '<input type="file" accept="image/*" id="chatImg" hidden></label>' +
        '<input class="input" name="text" placeholder="اكتب رسالتك للإدارة…" autocomplete="off" maxlength="2000">' +
        '<button class="send-btn" type="submit" title="إرسال">' + I.send + '</button>' +
      '</form>' +
      attachPill('chat') +
    '</div>';
  }

  function viewParentNotif(st) {
    const list = parentNotifs(st);
    const rows = list.map(n =>
      '<li class="card notif' + (n.read ? '' : ' notif--unread') + '" data-act="notif-open" data-id="' + esc(n.id) + '" data-target="' + esc(n.target) + '">' +
        '<span class="notif-ico">' + (I[NOTIF_ICON[n.type] || 'bell'] || I.bell) + '</span>' +
        '<span class="grow"><span class="notif-text">' + esc(n.text) + '</span>' +
          '<span class="notif-meta">' + esc(fmtWhen(n.at)) + (n.read ? '' : ' · جديد') + '</span></span>' +
        (n.read ? '' : '<span class="notif-dot"></span>') +
      '</li>').join('');

    return '<div class="stack">' + backRow('الإشعارات') +
      (list.length ? '<ul class="list">' + rows + '</ul>'
        : '<div class="card empty"><div class="ico">' + I.bell + '</div><b>مفيش إشعارات</b><p>أي تحديث على الرحلة أو الاشتراك هيظهر هنا.</p></div>') +
      '</div>';
  }

  function viewParentSchedule() {
    const s = state.settings || {};
    const sc = s.schedule || {};
    const days = (sc.days || [0, 1, 2, 3, 4]).slice().sort();
    const holidays = s.holidays || {};
    const hol = Object.keys(holidays).sort();

    return '<div class="stack">' + backRow('مواعيدي') +
      '<div class="time-grid">' +
        '<div class="card time-card"><span class="tc-lbl">الذهاب للمدرسة</span>' +
          '<span class="tc-val">' + esc(timeHM(sc.depart || '06:45')) + '</span></div>' +
        '<div class="card time-card"><span class="tc-lbl">العودة من المدرسة</span>' +
          '<span class="tc-val">' + esc(timeHM(sc.back || '14:30')) + '</span></div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-title">أيام الرحلة</div>' +
        '<div class="day-chips">' + DAYS.map((d, i) =>
          '<span class="chip ' + (days.indexOf(i) >= 0 ? 'chip--ok' : 'chip--mute') + '">' + d + '</span>').join('') + '</div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-title">أيام الإجازة</div>' +
        (hol.length
          ? '<ul class="plain-list">' + hol.map(k =>
              '<li><span class="grow">' + esc(holidays[k]) + '</span><span class="sub">' + esc(k) + '</span></li>').join('') + '</ul>'
          : '<p class="hint">مفيش أيام إجازة مسجلة.</p>') +
      '</div>' +
      (sc.note ? '<div class="card note-card">' + I.alert + '<p>' + esc(sc.note) + '</p></div>' : '') +
      '<p class="hint">' + (s.updatedAt ? 'آخر تحديث للمواعيد: ' + esc(fmtWhen(s.updatedAt)) + ' — ' + esc(s.updatedBy || 'الإدارة') : '') + '</p>' +
      '<p class="hint">لو حصل تغيير في المواعيد هيوصلك إشعار، وهتلاقي التغيير هنا.</p>' +
    '</div>';
  }

  function viewParentSub(st) {
    const s = state.settings || {};
    const sub = s.subscription || {};
    const cur = monthKey();
    const pay = (st.payments && st.payments[cur]) || null;
    const paidNow = currentMonthPaid(st);
    const active = st.active !== false;
    const renew = nextRenewal(sub.renewalDay || 1);
    const history = Object.keys(st.payments || {}).map(k => Object.assign({ key: k }, st.payments[k]))
      .sort((a, b) => String(b.key).localeCompare(String(a.key)));

    return '<div class="stack">' + backRow('اشتراكي') +
      '<div class="card sub-card">' +
        '<div class="row"><div class="grow"><div class="name">حالة الاشتراك</div>' +
          '<div class="sub">' + (active ? 'الخدمة شغالة' : 'الخدمة موقوفة — كلم الإدارة') + '</div></div>' +
          '<span class="chip ' + (active ? 'chip--ok' : 'chip--warn') + '">' + (active ? 'نشط' : 'موقوف') + '</span></div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="row"><div class="grow"><div class="name">شهر ' + esc(monthLabel(cur)) + '</div>' +
          '<div class="sub">' + (pay && pay.paid
            ? 'اتسجل الدفع ' + esc(fmtWhen(pay.at)) + (pay.by ? ' · ' + esc(pay.by) : '')
            : (paidNow ? 'مدفوع' + (st.paidAt ? ' · ' + esc(fmtWhen(st.paidAt)) : '') : 'لسه متسجلش')) + '</div></div>' +
          '<span class="chip ' + (paidNow ? 'chip--ok' : 'chip--warn') + '">' + (paidNow ? 'مدفوع' : 'غير مدفوع') + '</span></div>' +
        (sub.amount ? '<div class="sub-line">قيمة الاشتراك: <b>' + esc(sub.amount) + ' ج.م</b></div>' : '') +
        '<div class="sub-line">التجديد: <b>' + esc(fmtDay(renew.getTime())) + '</b></div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-title">سجل المدفوعات</div>' +
        (history.length
          ? '<ul class="plain-list">' + history.map(h =>
              '<li><span class="grow">' + esc(monthLabel(h.key)) + '</span>' +
                '<span class="sub">' + (h.amount ? esc(h.amount) + ' ج.م · ' : '') + esc(h.at ? fmtDay(h.at) : '') + '</span>' +
                '<span class="chip ' + (h.paid ? 'chip--ok' : 'chip--warn') + '">' + (h.paid ? 'مدفوع' : 'غير مدفوع') + '</span></li>').join('') + '</ul>'
          : '<p class="hint">مفيش سجل مدفوعات لسه.</p>') +
      '</div>' +
      '<p class="hint">لو دفعت وحالتك لسه «غير مدفوع»، ابعت للإدارة في المحادثات.</p>' +
    '</div>';
  }

  function viewParentMe(st, sid) {
    const phone = ((state.settings && state.settings.contact) || {}).phone || '';
    return '<div class="stack">' +
      '<div class="card prof">' +
        '<div class="avatar avatar--lg">' + esc(initial(st.name)) + '</div>' +
        '<div class="grow"><div class="name">' + esc(st.name || '') + '</div>' +
          '<div class="sub">' + esc(st.parentName || '') + (st.grade ? ' · ' + esc(st.grade) : '') + '</div></div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-title">كود الدخول</div>' +
        (st.code
          ? '<div class="row"><div class="grow"><div class="code-big">' + esc(st.code) + '</div>' +
              '<div class="sub">الكود ده بيستخدم للدخول. متبعتهوش لحد.</div></div>' +
              '<button class="btn btn--ghost" data-act="copy-code" data-id="' + esc(sid) + '">' + I.copy + ' نسخ</button></div>'
          : '<div class="row"><div class="grow"><div class="code-big">••••••</div>' +
              '<div class="sub">الكود اللي استلمته من الإدارة هو كود الدخول. لو نسيته كلم الإدارة.</div></div></div>') +
      '</div>' +
      '<div class="card menu">' +
        '<button class="menu-row" data-act="pview" data-id="schedule"><span>' + I.clock + '</span><span class="grow">مواعيدي</span><span class="lc-arrow">' + I.back + '</span></button>' +
        '<button class="menu-row" data-act="pview" data-id="sub"><span>' + I.cash + '</span><span class="grow">اشتراكي</span><span class="lc-arrow">' + I.back + '</span></button>' +
        notifRowParent() +
        '<button class="menu-row" data-act="pview" data-id="notif"><span>' + I.bell + '</span><span class="grow">الإشعارات الواردة</span><span class="lc-arrow">' + I.back + '</span></button>' +
        '<button class="menu-row" data-act="install-open"><span>' + I.install + '</span><span class="grow">تثبيت التطبيق على الموبايل' +
          (INSTALL.isInstalled() ? '<span class="sub">متثبت بالفعل</span>' : '') + '</span><span class="lc-arrow">' + I.back + '</span></button>' +
        (phone ? '<a class="menu-row" href="tel:' + esc(phone) + '"><span>' + I.phone + '</span><span class="grow">اتصل بالإدارة</span><span class="lc-arrow">' + I.back + '</span></a>' : '') +
        '<button class="menu-row" data-act="report-open"><span>' + I.flag + '</span><span class="grow">بلّغ عن مشكلة</span><span class="lc-arrow">' + I.back + '</span></button>' +
        '<div class="menu-row"><span>' + I.sun + '</span><span class="grow">الوضع الفاتح</span>' +
          '<label class="switch"><input type="checkbox" data-act="parent-light"' + (state.parentLight ? ' checked' : '') + '><span></span></label></div>' +
      '</div>' +
      '<button class="btn btn--ghost btn--block" data-act="signout">' + I.logout + ' تسجيل الخروج</button>' +
      '<p class="hint" style="text-align:center">' + esc(APP) + ' · نسخة ' + esc(CFG.version || '1.1') + '</p>' +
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

  let famTimer = null;
  function checkFamily(phone) {
    const note = document.getElementById('famNote');
    if (!note) return;
    const key = MH.normPhone(phone);
    const codeInput = modalRoot.querySelector('input[name="code"]');
    if (!key || key.length < 8) {
      note.className = 'fam-note';
      note.textContent = '';
      if (codeInput) codeInput.readOnly = false;
      return;
    }
    state.backend.getFamily(key).then(fam => {
      const n2 = document.getElementById('famNote');
      if (!n2) return;
      const ci = modalRoot.querySelector('input[name="code"]');
      if (fam && fam.exists) {
        n2.className = 'fam-note fam-note--ok';
        const n = fam.sids.length;
        const countTxt = countOf(n, 'student');
        n2.innerHTML = 'ولي أمر موجود بالفعل، الطالب هيتضاف تحت نفس الحساب. الكود: <b>' +
          esc(fam.code) + '</b> · ' + countTxt + ' مسجلين';
        if (ci) { ci.value = fam.code; ci.readOnly = true; }
      } else {
        n2.className = 'fam-note';
        n2.textContent = 'رقم جديد — هيتعمل له حساب دخول بكود جديد.';
        if (ci) ci.readOnly = false;
      }
    }).catch(() => { /* ignore */ });
  }

  /* ---------------- الإعدادات ---------------- */
  function viewSettings() {
    if (!state.isOwner) return viewStaffSettings();
    const s = state.settings || {};
    const sc = s.schedule || {};
    const sub = s.subscription || {};
    const ct = s.contact || {};
    const days = sc.days || [0, 1, 2, 3, 4];
    const holidays = s.holidays || {};
    const hol = Object.keys(holidays).sort();

    return '<div class="stack">' +
      '<div class="a-card">' +
        '<div class="a-card-h">' + I.users + ' المشرفين</div>' +
        '<p class="hint">تعيين مشرفين بصلاحيات محدودة: إضافة طلاب، تسجيل الدفع، النشر في الروم، والرد على المحادثات.</p>' +
        '<button class="a-btn a-btn--ghost" type="button" data-act="tab" data-id="admins">إدارة المشرفين</button>' +
      '</div>' +
      '<div class="a-card">' +
        '<div class="a-card-h">' + I.users + ' دليل المشرفين</div>' +
        '<p class="hint">المشرف بيشوف اسم الطالب والصف وحالة الدفع والرحلة، من غير أكواد. المزامنة بتحدّث الدليل من سجلات الطلاب، وبتشغّلها إنت بنفسك.</p>' +
        '<button class="a-btn a-btn--ghost" type="button" data-act="dir-sync">مزامنة الدليل الآن</button>' +
      '</div>' +
      '<div class="a-card">' +
        '<div class="a-card-h">' + I.user + ' الملف الشخصي</div>' +
        '<div class="a-line"><span class="a-line-l">الاسم</span><span class="a-line-v">' + esc(adminName()) + '</span></div>' +
        '<div class="a-line"><span class="a-line-l">البريد</span><span class="a-line-v">' + esc((state.auth && state.auth.email) || '—') + '</span></div>' +
        '<button class="a-btn a-btn--ghost a-btn--sm" type="button" data-act="pw-reset">تغيير كلمة المرور</button>' +
      '</div>' +
      '<div class="a-card">' +
        '<div class="a-card-h">' + I.bell + ' التنبيهات' + '</div>' +
        notifRowAdmin() +
        '<label class="a-switch-row"><span>الوضع الليلي</span>' +
          '<input type="checkbox" data-act="admin-light"' + (state.adminLight ? ' checked' : '') + '><span class="a-sw"></span></label>' +
      '</div>' +
      '<form class="card" id="settingsForm">' +
        '<div class="card-title">' + I.clock + ' مواعيد الرحلة</div>' +
        '<div class="field"><label>وقت الذهاب للمدرسة</label>' +
          '<input class="input" type="time" dir="ltr" name="depart" value="' + esc(sc.depart || '06:45') + '"></div>' +
        '<div class="field"><label>وقت العودة من المدرسة</label>' +
          '<input class="input" type="time" dir="ltr" name="back" value="' + esc(sc.back || '14:30') + '"></div>' +
        '<div class="field"><label>أيام الرحلة</label>' +
          '<div class="day-grid">' + DAYS.map((d, i) =>
            '<label class="day-opt"><input type="checkbox" name="day" value="' + i + '"' + (days.indexOf(i) >= 0 ? ' checked' : '') + '><span>' + d + '</span></label>').join('') +
          '</div></div>' +
        '<div class="field"><label>ملاحظة تظهر لأولياء الأمور <span class="muted">(اختياري)</span></label>' +
          '<input class="input" name="note" value="' + esc(sc.note || '') + '" maxlength="300" placeholder="مثال: الباص بيقف ٥ دقايق بس"></div>' +

        '<div class="card-title" style="margin-top:18px">' + I.cash + ' الاشتراك</div>' +
        '<div class="field"><label>قيمة الاشتراك الشهري (ج.م)</label>' +
          '<input class="input" name="amount" inputmode="numeric" value="' + esc(sub.amount == null ? '' : sub.amount) + '" placeholder="300"></div>' +
        '<div class="field"><label>يوم التجديد في الشهر</label>' +
          '<input class="input" name="renewalDay" inputmode="numeric" type="number" min="1" max="28" value="' + esc(sub.renewalDay || 1) + '"></div>' +

        '<div class="card-title" style="margin-top:18px">' + I.phone + ' التواصل</div>' +
        '<div class="field"><label>رقم الإدارة (زرار «اتصل بالإدارة»)</label>' +
          '<input class="input" name="phone" dir="ltr" inputmode="tel" value="' + esc(ct.phone || '') + '" placeholder="01xxxxxxxxx"></div>' +
        '<div class="field"><label>اسم الإدارة اللي يظهر لأولياء الأمور</label>' +
          '<input class="input" name="adminName" value="' + esc(s.adminName || 'الإدارة') + '" maxlength="60"></div>' +

        '<button class="btn btn--primary btn--block" type="submit">حفظ الإعدادات</button>' +
        '<p class="hint">لو غيّرت المواعيد، أولياء الأمور هيوصلهم إشعار بالتغيير.</p>' +
      '</form>' +

      '<form class="card" id="holidayForm">' +
        '<div class="card-title">أيام الإجازة</div>' +
        '<div class="field"><label>التاريخ</label><input class="input" type="date" name="date" dir="ltr"></div>' +
        '<div class="field"><label>المناسبة</label><input class="input" name="label" placeholder="مثال: إجازة عيد الميلاد" maxlength="80"></div>' +
        '<button class="btn btn--ghost btn--block" type="submit">إضافة يوم إجازة</button>' +
      '</form>' +

      '<div class="card">' +
        '<div class="card-title">الإجازات المسجلة</div>' +
        (hol.length
          ? '<ul class="plain-list">' + hol.map(k =>
              '<li><span class="grow">' + esc(holidays[k]) + '</span><span class="sub">' + esc(k) + '</span>' +
              '<button class="icon-btn" style="width:30px;height:30px;border:0;background:none;color:#9aa8a2" data-act="holiday-del" data-id="' + esc(k) + '" title="حذف">' + I.trash + '</button></li>').join('') + '</ul>'
          : '<p class="hint">مفيش أيام إجازة مسجلة.</p>') +
      '</div>' +
      '<div class="card">' +
        '<div class="card-title">' + I.install + ' تثبيت التطبيق على الموبايل</div>' +
        '<div data-install-box>' + adminInstallBoxHTML() + '</div>' +
      '</div>' +
      '<p class="hint">' + (s.updatedAt ? 'آخر تحديث: ' + esc(fmtWhen(s.updatedAt)) + ' — ' + esc(s.updatedBy || '') : '') + '</p>' +
    '</div>';
  }

  /* ---------------- طلبات الإضافة (المالك) ---------------- */
  function viewRequests() {
    const list = coll(state.requests).sort(sortByAtDesc);
    const cards = list.map(r =>
      '<div class="a-card">' +
        '<div class="a-sub-row">' +
          '<span class="a-ava">' + esc(initial(r.name)) + '</span>' +
          '<div class="grow">' +
            '<div class="a-name">' + esc(r.name || '') + '</div>' +
            '<div class="a-sub-t">' + esc(r.phone || '') + (r.grade ? ' · ' + esc(r.grade) : '') + '</div>' +
          '</div>' +
        '</div>' +
        '<p class="hint">' + esc(r.byName || 'مشرف') + ' · ' + esc(relTime(r.at)) + '</p>' +
        '<button class="a-btn a-btn--gold" type="button" data-act="req-approve" data-id="' + esc(r.id) + '">اعتماد وربط بولي الأمر</button>' +
      '</div>').join('');

    return '<div class="stack">' +
      adminBack('طلبات الإضافة', 'tab', 'more') +
      '<div class="a-card"><p class="hint">المشرف بيسجّل بيانات الطالب وبيسلّم ولي الأمر رقمه وكوده. إنت هنا بتعتمد الربط بس — الحساب اتخلق بالفعل.</p></div>' +
      (cards || '<div class="a-empty">' + I.users + '<b>مفيش طلبات</b><p>أي طلب جديد من مشرف هيظهر هنا.</p></div>') +
    '</div>';
  }

  /* المشرف: تسجيل طالب جديد وإصدار كود العائلة */
  function openAddRequestSheet() {
    const code = MH.randCode(6);
    openSheet(
      '<div class="sheet-grip"></div>' +
      '<h2>إضافة طالب</h2>' +
      '<p class="sheet-sub">هيتعمل حساب دخول لولي الأمر على الرقم ده، وإنت اللي هتسلّمه الرقم والكود. الربط بيتم بعد اعتماد المالك.</p>' +
      '<form id="reqForm" novalidate>' +
        '<div class="field"><label>اسم الطالب</label>' +
          '<input class="input" name="name" placeholder="الاسم الثلاثي" maxlength="80" required></div>' +
        '<div class="field"><label>رقم هاتف ولي الأمر</label>' +
          '<input class="input" name="phone" dir="ltr" inputmode="tel" placeholder="01xxxxxxxxx"></div>' +
        '<div class="field"><label>الصف / المدرسة <span class="muted">(اختياري)</span></label>' +
          '<input class="input" name="grade" placeholder="مثال: الثالث الابتدائي" maxlength="60"></div>' +
        '<div class="field"><label>كود دخول ولي الأمر</label>' +
          '<div style="display:flex;gap:8px;align-items:stretch">' +
            '<input class="input input--code" name="code" value="' + esc(code) + '" maxlength="10" inputmode="numeric">' +
            '<button type="button" class="btn btn--ghost" data-act="regen-req-code" style="flex:none">كود جديد</button>' +
          '</div>' +
          '<p class="hint">٦ أرقام. الكود مش بيتخزن عندنا — سلّمه لولي الأمر فورًا.</p>' +
        '</div>' +
        '<div class="sheet-actions">' +
          '<button class="btn btn--primary" type="submit">تسجيل وإصدار الكود</button>' +
          '<button class="btn btn--ghost" type="button" data-act="close-sheet">إلغاء</button>' +
        '</div>' +
      '</form>'
    );
  }

  async function submitAddRequest(e) {
    e.preventDefault();
    const form = e.target;
    const B = state.backend;
    const btn = form.querySelector('button[type="submit"]');
    const data = {
      name: String(form.name.value || '').trim(),
      phone: String(form.phone.value || '').trim(),
      grade: String(form.grade.value || '').trim(),
      code: String(form.code.value || '').trim()
    };
    if (btn) { btn.disabled = true; btn.textContent = 'لحظة…'; }
    try {
      if (!data.name) throw new Error('NAME_REQUIRED');
      if (!MH.normPhone(data.phone)) throw new Error('PHONE_REQUIRED');
      if (data.code.length < 6) throw new Error('CODE_SHORT');
      const res = await B.createAddRequest(data);
      if (res.existing) {
        openSheet(
          '<div class="sheet-grip"></div>' +
          '<h2>الطلب اتبعت للمالك</h2>' +
          '<p class="sheet-sub">رقم ولي الأمر ده عنده حساب بالفعل، فالطالب هيتضاف على نفس الحساب من غير كود جديد.</p>' +
          '<div class="card card--flat" style="text-align:center">' +
            '<div class="sub">رقم الدخول</div><div class="code-big" dir="ltr">' + esc(res.phone) + '</div>' +
          '</div>' +
          '<p class="hint">مفيش كود جديد للعائلة دي. لو ولي الأمر ناسي كوده، المالك هو اللي يجدده.</p>' +
          '<div class="sheet-actions">' +
            '<button class="btn btn--primary" type="button" data-act="close-sheet">تم</button>' +
          '</div>'
        );
        return;
      }
      openSheet(
        '<div class="sheet-grip"></div>' +
        '<h2>اتسجّل الطالب</h2>' +
        '<p class="sheet-sub">سلّم البيانات دي لولي الأمر دلوقتي. الكود مش هيتعرض تاني.</p>' +
        '<div class="card card--flat" style="text-align:center">' +
          '<div class="sub">رقم الدخول</div><div class="code-big" dir="ltr">' + esc(res.phone) + '</div>' +
          '<div class="sub" style="margin-top:10px">كود الدخول</div><div class="code-big" dir="ltr">' + esc(res.code) + '</div>' +
        '</div>' +
        '<p class="hint">الطالب هيظهر عند ولي الأمر بعد اعتماد المالك.</p>' +
        '<div class="sheet-actions">' +
          '<button class="btn btn--primary" type="button" data-act="copy-req-creds" data-id="' + esc(res.phone) + '|' + esc(res.code) + '">' + I.copy + ' نسخ البيانات</button>' +
          '<button class="btn btn--ghost" type="button" data-act="close-sheet">تم</button>' +
        '</div>'
      );
    } catch (err) {
      toast(errText(err), true);
      if (btn) { btn.disabled = false; btn.textContent = 'تسجيل وإصدار الكود'; }
    }
  }

  /* ---------------- المشرفين ---------------- */
  function viewAdmins() {
    if (!state.isOwner) {
      return adminBack('المشرفين', 'tab', 'more') + '<div class="a-empty">' + I.lock + '<b>الصفحة دي للمالك بس</b></div>';
    }
    const list = coll(state.admins).sort(byName);
    const cards = list.map(a => {
      const on = a.active !== false;
      return '<div class="a-card">' +
        '<div class="a-sub-row">' +
          '<span class="a-ava">' + esc(initial(a.name)) + '</span>' +
          '<div class="grow">' +
            '<div class="a-name">' + esc(a.name || 'مشرف') + '</div>' +
            '<div class="a-sub-t">' + esc(a.phone || '') + '</div>' +
          '</div>' +
          '<span class="a-tag ' + (on ? 'a-tag--ok' : 'a-tag--off') + '">' + (on ? 'نشط' : 'موقوف') + '</span>' +
        '</div>' +
        '<div style="display:flex;gap:9px;margin-top:12px">' +
          '<button class="a-btn a-btn--ghost grow" type="button" data-act="admin-toggle" data-id="' + esc(a.id) + '">' + (on ? 'إيقاف مؤقت' : 'تفعيل') + '</button>' +
          '<button class="a-btn a-btn--ghost grow" type="button" data-act="admin-del" data-id="' + esc(a.id) + '">حذف</button>' +
        '</div>' +
      '</div>';
    }).join('');

    return '<div class="stack">' +
      adminBack('المشرفين', 'tab', 'more') +
      '<div class="a-card">' +
        '<div class="a-card-h">' + I.lock + ' حسابك الأساسي</div>' +
        '<div class="a-line"><span class="a-line-l">الدور</span><span class="a-line-v">المالك — كل الصلاحيات</span></div>' +
        '<div class="a-line"><span class="a-line-l">البريد</span><span class="a-line-v">' + esc((state.auth && state.auth.email) || '—') + '</span></div>' +
      '</div>' +
      '<div class="a-card">' +
        '<div class="a-card-h">' + I.users + ' المشرفين' + '</div>' +
        '<p class="hint">المشرف بيدخل من نفس شاشة الدخول برقم هاتفه والكود، ومش لازم يكون عنده طالب. صلاحياته: إضافة طلاب، تسجيل الدفع، النشر في الروم، والرد على المحادثات. مش بيقدر يعيّن مشرفين ولا يعدّل الإعدادات.</p>' +
      '</div>' +
      (cards || '<div class="a-empty">' + I.users + '<b>مفيش مشرفين لسه</b><p>ابدأ بإضافة أول مشرف.</p></div>') +
      '<div style="height:86px"></div>' +
      '<button class="a-btn a-btn--gold a-btn--fixed" type="button" data-act="admin-add">' + I.plus + ' إضافة مشرف جديد</button>' +
    '</div>';
  }

  function openAdminSheet() {
    const code = MH.randCode(8);
    openSheet(
      '<div class="sheet-grip"></div>' +
      '<h2>إضافة مشرف</h2>' +
      '<p class="sheet-sub">المشرف بيدخل من شاشة الدخول العادية برقم هاتفه والكود، من غير ما يكون عنده طالب.</p>' +
      '<form id="adminForm" novalidate>' +
        '<div class="field"><label>اسم المشرف</label>' +
          '<input class="input" name="name" placeholder="مثال: أ. محمد" maxlength="60" required></div>' +
        '<div class="field"><label>رقم هاتف المشرف</label>' +
          '<input class="input" name="phone" dir="ltr" inputmode="tel" placeholder="01xxxxxxxxx"></div>' +
        '<div class="field"><label>كود الدخول</label>' +
          '<div style="display:flex;gap:8px;align-items:stretch">' +
            '<input class="input input--code" name="code" value="' + esc(code) + '" maxlength="10" inputmode="numeric">' +
            '<button type="button" class="btn btn--ghost" data-act="regen-admin-code" style="flex:none">كود جديد</button>' +
          '</div>' +
          '<p class="hint">٨ أرقام على الأقل. الكود مش بيتخزن عندنا، فادّيه للمشرف وقت ما تعمله — لو ضاع اعمل واحد جديد.</p>' +
        '</div>' +
        '<div class="sheet-actions">' +
          '<button class="btn btn--primary" type="submit">إضافة المشرف</button>' +
          '<button class="btn btn--ghost" type="button" data-act="close-sheet">إلغاء</button>' +
        '</div>' +
      '</form>'
    );
  }

  async function submitAdmin(e) {
    e.preventDefault();
    const form = e.target;
    const B = state.backend;
    const btn = form.querySelector('button[type="submit"]');
    const data = {
      name: String(form.name.value || '').trim(),
      phone: String(form.phone.value || '').trim(),
      code: String(form.code.value || '').trim()
    };
    if (btn) { btn.disabled = true; btn.textContent = 'لحظة…'; }
    try {
      if (!data.name) throw new Error('NAME_REQUIRED');
      if (!MH.normPhone(data.phone)) throw new Error('PHONE_REQUIRED');
      if (data.code.length < 8) throw new Error('ADMIN_CODE_SHORT');
      await B.createAdmin(data);
      closeSheet();
      toast('تمت إضافة ' + data.name + '. ادّيه رقمه والكود.');
    } catch (err) {
      toast(errText(err), true);
      if (btn) { btn.disabled = false; btn.textContent = 'إضافة المشرف'; }
    }
  }

  /* إعدادات المشرف: قراءة بس */
  function viewStaffSettings() {
    const s = state.settings || {};
    const sc = s.schedule || {};
    const ct = s.contact || {};
    return '<div class="stack">' +
      '<div class="a-card">' +
        '<div class="a-card-h">' + I.user + ' حسابك</div>' +
        '<div class="a-line"><span class="a-line-l">الاسم</span><span class="a-line-v">' + esc(adminName()) + '</span></div>' +
        '<div class="a-line"><span class="a-line-l">الدور</span><span class="a-line-v">مشرف</span></div>' +
        (state.auth && state.auth.phone ? '<div class="a-line"><span class="a-line-l">الرقم</span><span class="a-line-v">' + esc(state.auth.phone) + '</span></div>' : '') +
      '</div>' +
      '<div class="a-card">' +
        '<div class="a-card-h">' + I.clock + ' مواعيد الرحلة</div>' +
        '<div class="a-line"><span class="a-line-l">الذهاب</span><span class="a-line-v">' + esc(sc.depart || '—') + '</span></div>' +
        '<div class="a-line"><span class="a-line-l">العودة</span><span class="a-line-v">' + esc(sc.back || '—') + '</span></div>' +
        '<div class="a-line"><span class="a-line-l">رقم الإدارة</span><span class="a-line-v">' + esc(ct.phone || '—') + '</span></div>' +
      '</div>' +
      '<div class="a-card">' +
        '<div class="a-card-h">' + I.bell + ' التنبيهات</div>' +
        notifRowAdmin() +
        '<label class="a-switch-row"><span>الوضع الليلي</span>' +
          '<input type="checkbox" data-act="admin-light"' + (state.adminLight ? ' checked' : '') + '><span class="a-sw"></span></label>' +
      '</div>' +
      '<p class="hint">مواعيد الرحلة وقيمة الاشتراك وبيانات الخدمة بيعدّلها المالك من حسابه.</p>' +
      '<button class="a-btn a-btn--ghost" type="button" data-act="signout">' + I.logout + ' تسجيل الخروج</button>' +
    '</div>';
  }

  function openTripSheet(sid) {
    const st = (state.students || {})[sid];
    if (!st) return;
    const cur = (st.trip && st.trip.state) || 'waiting';
    const log = sortByAtDesc(coll(st.tripLog));

    openSheet(
      '<div class="sheet-grip"></div>' +
      '<h2>حالة رحلة ' + esc(st.name) + '</h2>' +
      '<p class="sheet-sub">اختار الحالة الحالية. كل تغيير بيتسجل في سجل الحالات بالوقت واسم اللي سجّله، وبيوصل إشعار لولي الأمر.</p>' +
      '<div class="trip-pick">' + TRIP.map(t =>
        '<button type="button" class="trip-opt' + (t.id === cur ? ' on' : '') + '" data-act="trip-set" data-id="' + esc(sid) + '" data-state="' + t.id + '">' +
        '<span class="to-dot to-dot--' + t.cls + '"></span>' + esc(t.label) + '</button>').join('') + '</div>' +
      '<div class="card-title" style="margin-top:16px">سجل الحالات</div>' +
      (log.length
        ? '<ul class="tlog">' + log.slice(0, 10).map(e => {
            const m = tripMeta(e.state);
            return '<li><span class="tlog-dot tlog-dot--' + m.cls + '"></span>' +
              '<span class="grow"><span class="tlog-state">' + esc(m.label) + '</span>' +
              '<span class="tlog-by">' + esc(e.byName || 'الإدارة') + '</span></span>' +
              '<span class="tlog-time">' + esc(fmtWhen(e.at)) + '</span></li>';
          }).join('') + '</ul>'
        : '<p class="hint">مفيش سجل لسه.</p>') +
      '<div class="sheet-actions"><button class="btn btn--ghost" type="button" data-act="close-sheet">إغلاق</button></div>'
    );
  }

  function openReportSheet() {
    openSheet(
      '<div class="sheet-grip"></div>' +
      '<h2>بلّغ عن مشكلة</h2>' +
      '<p class="sheet-sub">البلاغ بيروح للإدارة في المحادثة الخاصة، ومعلّم كبلاغ عاجل.</p>' +
      '<form id="reportForm">' +
        '<div class="field"><label>اكتب المشكلة</label>' +
          '<textarea class="textarea" name="text" maxlength="2000" placeholder="مثال: الباص اتأخر النهاردة ٢٠ دقيقة"></textarea></div>' +
        '<div class="sheet-actions">' +
          '<button class="btn btn--primary" type="submit">إرسال البلاغ</button>' +
          '<button class="btn btn--ghost" type="button" data-act="close-sheet">إلغاء</button>' +
        '</div>' +
      '</form>'
    );
  }

  /* ---------------- مودال الطالب ---------------- */
  function openSheet(html) {
    modalRoot.innerHTML = '<div class="overlay" data-act="backdrop"><div class="sheet" role="dialog" aria-modal="true">' + html + '</div></div>';
    const first = modalRoot.querySelector('input:not([type="checkbox"]), textarea');
    if (first) setTimeout(() => { try { first.focus({ preventScroll: true }); } catch (e) {} }, 60);
    const ph = modalRoot.querySelector('#famPhone');
    if (ph && ph.value) setTimeout(() => { checkFamily(ph.value); }, 80);
  }
  function closeSheet() { modalRoot.innerHTML = ''; }

  /* ---------------- نماذج الرحلات والعربيات ---------------- */
  function openTripForm(tid) {
    const t = tid ? (state.trips || {})[tid] : null;
    const veh = mainVehicle();
    if (!veh) { toast('ضيف عربية الأول من «العربيات»', true); return; }
    const sc = (state.settings && state.settings.schedule) || {};
    const days = (t && t.days) || [0, 1, 2, 3, 4];

    openSheet(
      '<div class="sheet-grip"></div>' +
      '<h2>' + (tid ? 'تعديل الرحلة' : 'إنشاء رحلة جديدة') + '</h2>' +
      '<p class="sheet-sub">الرحلة ليها عربية بسعة محددة، ومش هتقبل طلاب أكتر من السعة.</p>' +
      '<form id="tripForm" data-tid="' + (tid ? esc(tid) : '') + '" novalidate>' +
        '<div class="field"><label>اسم الرحلة / خط السير</label>' +
          '<input class="input" name="name" value="' + esc(t ? t.name : '') + '" placeholder="مثال: خط سير رقم 4"></div>' +
        '<div class="field"><label>العربية</label>' +
          '<div class="input input--static">' + esc(veh.name) + ' · سعة ' + esc(String(veh.capacity || 0)) + '</div></div>' +
        '<div class="field"><label>أيام الرحلة</label>' +
          '<div class="day-grid">' + DAYS.map((d, i) =>
            '<label class="day-opt"><input type="checkbox" name="day" value="' + i + '"' +
            (days.indexOf(i) >= 0 ? ' checked' : '') + '><span>' + d + '</span></label>').join('') +
          '</div></div>' +
        '<div class="two-col">' +
          '<div class="field"><label>الذهاب</label>' +
            '<input class="input" type="time" dir="ltr" name="depart" value="' + esc(t ? t.depart : (sc.depart || '06:45')) + '"></div>' +
          '<div class="field"><label>العودة</label>' +
            '<input class="input" type="time" dir="ltr" name="back" value="' + esc(t ? t.back : (sc.back || '14:30')) + '"></div>' +
        '</div>' +
        '<div class="sheet-actions">' +
          '<button class="btn btn--primary" type="submit">' + (tid ? 'حفظ' : 'إنشاء الرحلة') + '</button>' +
          '<button class="btn btn--ghost" type="button" data-act="close-sheet">إلغاء</button>' +
        '</div>' +
      '</form>'
    );
  }

  async function submitTrip(e) {
    e.preventDefault();
    const f = e.target;
    const tid = f.dataset.tid;
    const btn = f.querySelector('button[type="submit"]');
    const days = Array.prototype.slice.call(f.querySelectorAll('input[name="day"]:checked')).map(x => Number(x.value));
    const data = {
      name: String(f.name.value || '').trim(),
      vehicleId: mainVehicleId(),
      days: days,
      depart: String(f.depart.value || ''),
      back: String(f.back.value || '')
    };
    if (btn) { btn.disabled = true; btn.textContent = 'لحظة…'; }
    try {
      await state.backend.saveTrip(data, tid || null);
      closeSheet();
      state.tripView = '';
      toast(tid ? 'تم حفظ الرحلة' : 'اتعملت رحلة جديدة');
      render();
    } catch (err) {
      toast(errText(err), true);
      if (btn) { btn.disabled = false; btn.textContent = tid ? 'حفظ' : 'إنشاء الرحلة'; }
    }
  }

  function openVehicleForm(vid) {
    const v = vid ? (state.vehicles || {})[vid] : null;
    openSheet(
      '<div class="sheet-grip"></div>' +
      '<h2>' + (vid ? 'تعديل العربية' : 'إضافة عربية') + '</h2>' +
      '<p class="sheet-sub">الاسم والسعة هما اللي بيحددوا كام طالب يقدروا يركبوا الرحلة.</p>' +
      '<form id="vehicleForm" data-vid="' + (vid ? esc(vid) : '') + '" novalidate>' +
        '<div class="field"><label>اسم العربية</label>' +
          '<input class="input" name="name" value="' + esc(v ? v.name : '') + '" placeholder="مثال: العربية الرابعة"></div>' +
        '<div class="field"><label>اللوحة أو رقم خط السير <span class="muted">(اختياري)</span></label>' +
          '<input class="input" name="plate" value="' + esc(v ? v.plate || '' : '') + '" placeholder="مثال: خط سير رقم 4"></div>' +
        '<div class="field"><label>السعة (عدد الطلاب)</label>' +
          '<input class="input" name="capacity" inputmode="numeric" type="number" min="1" max="60" value="' + esc(v ? v.capacity : '') + '" placeholder="14"></div>' +
        '<div class="sheet-actions">' +
          '<button class="btn btn--primary" type="submit">' + (vid ? 'حفظ' : 'إضافة العربية') + '</button>' +
          '<button class="btn btn--ghost" type="button" data-act="close-sheet">إلغاء</button>' +
        '</div>' +
      '</form>'
    );
  }

  async function submitVehicle(e) {
    e.preventDefault();
    const f = e.target;
    const vid = f.dataset.vid;
    const btn = f.querySelector('button[type="submit"]');
    const data = {
      name: String(f.name.value || '').trim(),
      plate: String(f.plate.value || '').trim(),
      capacity: f.capacity.value
    };
    if (!vid && mainVehicle()) { toast('فيه عربية متسجلة بالفعل', true); return; }
    if (btn) { btn.disabled = true; btn.textContent = 'لحظة…'; }
    try {
      await state.backend.saveVehicle(data, vid || null);
      closeSheet();
      toast(vid ? 'تم حفظ العربية' : 'اتضافت عربية جديدة');
      render();
    } catch (err) {
      toast(errText(err), true);
      if (btn) { btn.disabled = false; btn.textContent = vid ? 'حفظ' : 'إضافة العربية'; }
    }
  }

  function openTripAddStudent(tid) {
    const t = (state.trips || {})[tid];
    const veh = vehicleOf(t);
    const cap = veh ? Number(veh.capacity || 0) : 0;
    const free = cap ? Math.max(0, cap - tripCount(tid)) : null;
    const list = coll(state.students).filter(x => { const r = effRoute(x); return !(r && r.id === tid); }).sort(byName);

    openSheet(
      '<div class="sheet-grip"></div>' +
      '<h2>إضافة طالب للرحلة</h2>' +
      '<p class="sheet-sub">' + esc(t ? t.name : '') +
        (free == null ? '' : ' · ' + seatTxt(free)) + '</p>' +
      (list.length
        ? '<ul class="pick-list">' + list.map(x =>
            '<li><span class="avatar">' + esc(initial(x.name)) + '</span>' +
              '<span class="grow"><span class="pl-name">' + esc(x.name) + '</span>' +
                '<span class="pl-sub">' + esc(x.grade || '') +
                (x.route ? ' · على ' + esc(x.route.name) : '') + '</span></span>' +
              '<button class="btn btn--ghost btn--sm" data-act="trip-assign" data-id="' + esc(x.id) + '" data-tid="' + esc(tid) + '">إضافة</button>' +
            '</li>').join('') + '</ul>'
        : '<p class="hint">كل الطلاب على الرحلة دي خلاص.</p>') +
      '<div class="sheet-actions"><button class="btn btn--ghost" type="button" data-act="close-sheet">إغلاق</button></div>'
    );
  }

  function openStudentSheet(sid) {
    const st = sid ? (state.students || {})[sid] : null;
    const editing = !!st;
    const code = editing ? st.code : MH.randCode(6);

    openSheet(
      '<div class="sheet-grip"></div>' +
      '<h2>' + (editing ? 'بيانات الطالب' : 'إضافة طالب') + '</h2>' +
      '<p class="sheet-sub">' + (editing ? 'أي تعديل هنا بيوصل لولي الأمر على طول.' : 'ولي الأمر بيدخل برقم هاتفه والكود — الحساب بيغطي كل أولاده.') + '</p>' +
      '<form id="studentForm" data-sid="' + (editing ? esc(sid) : '') + '" novalidate>' +
        '<div class="field"><label>اسم الطالب</label>' +
          '<input class="input" name="name" value="' + esc(editing ? st.name : '') + '" placeholder="الاسم الثلاثي" required></div>' +
        '<div class="field"><label>اسم ولي الأمر</label>' +
          '<input class="input" name="parentName" value="' + esc(editing ? st.parentName || '' : '') + '" placeholder="اسم الأب أو الأم"></div>' +
        '<div class="field"><label>رقم هاتف ولي الأمر</label>' +
          '<input class="input" id="famPhone" name="parentPhone" dir="ltr" inputmode="tel" value="' + esc(editing ? (st.parentPhone || st.family || '') : '') + '" placeholder="01xxxxxxxxx">' +
          '<div class="fam-note" id="famNote"></div></div>' +
        '<div class="field"><label>الصف / المدرسة <span class="muted">(اختياري)</span></label>' +
          '<input class="input" name="grade" value="' + esc(editing ? st.grade || '' : '') + '" placeholder="مثال: الثالث الابتدائي"></div>' +
        '<div class="field"><label>كود الدخول</label>' +
          '<div style="display:flex;gap:8px;align-items:stretch">' +
            '<input class="input input--code" name="code" value="' + esc(code) + '" maxlength="10" inputmode="numeric"' + (editing ? '' : '') + '>' +
            '<button type="button" class="btn btn--ghost" data-act="regen-code" style="flex:none">كود جديد</button>' +
          '</div>' +
          '<p class="hint">' + (editing
            ? 'الكود ده للعائلة كلها: تغييره بيغيّر دخول كل الطلاب اللي تحت نفس رقم الهاتف.'
            : '٦ أرقام. لو الرقم مسجل قبل كده، الطالب هيتضاف تحت نفس الحساب بنفس الكود.') + '</p>' +
        '</div>' +
        (editing
          ? '<div class="field"><label>حالة الرحلة النهاردة</label>' +
              '<div class="trip-pick">' + TRIP.map(t =>
                '<button type="button" class="trip-opt' + (t.id === ((st.trip && st.trip.state) || 'waiting') ? ' on' : '') +
                '" data-act="trip-set" data-id="' + esc(sid) + '" data-state="' + t.id + '">' +
                '<span class="to-dot to-dot--' + t.cls + '"></span>' + esc(t.label) + '</button>').join('') + '</div>' +
              '<p class="hint">كل تغيير بيتسجل في سجل الحالات بالوقت واسم من سجّله، وبيوصل إشعار لولي الأمر.</p>' +
            '</div>'
          : '') +
        (editing
          ? '<div class="field"><label>الرحلة / خط السير</label>' +
              '<select class="input" name="tripId">' +
                '<option value="">بدون رحلة</option>' +
                coll(state.trips).sort(byName).map(t => {
                  const veh = vehicleOf(t);
                  const cap = veh ? Number(veh.capacity || 0) : 0;
                  const n = tripCount(t.id);
                  const sel = st.route && st.route.id === t.id;
                  return '<option value="' + esc(t.id) + '"' + (sel ? ' selected' : '') + '>' +
                    esc(t.name) + ' · ' + (cap ? n + ' من ' + cap : countOf(n, 'student')) + '</option>';
                }).join('') +
              '</select>' +
              '<p class="hint">لو العربية مليانة، الحفظ هيترفض وبتختار رحلة تانية.</p></div>'
          : '') +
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
      if (!MH.normPhone(data.parentPhone)) throw new Error('PHONE_REQUIRED');
      if (data.code.length < 6) throw new Error('CODE_SHORT');
      if (sid) {
        const tripSel = form.querySelector('select[name="tripId"]');
        if (tripSel) {
          const cur = (((state.students || {})[sid] || {}).route || {}).id || '';
          if ((tripSel.value || '') !== cur) await B.assignTrip(sid, tripSel.value || '');
        }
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

    /* أوامر المالك بس — الواجهة بس، والحماية الحقيقية في rules.json */
    const OWNER_ONLY = {
      'trip-new': 1, 'trip-edit': 1, 'trip-add-student': 1, 'trip-unassign': 1,
      'vehicle-new': 1, 'vehicle-edit': 1, 'del-student': 1, 'holiday-del': 1,
      'admin-add': 1, 'admin-toggle': 1, 'admin-del': 1, 'pw-reset': 1
    };
    if (OWNER_ONLY[act] && !state.isOwner) { toast(errText({ message: 'OWNER_ONLY' }), true); return; }

    if (act === 'login-mode') {
      state.loginMode = id;
      state.loginError = '';
      renderLogin();
      return;
    }
    if (act === 'trips-seg') { state.tripSeg = id; render(); return; }
    if (act === 'trip-detail') { state.tripView = id; state.vehiclesOpen = false; render(); return; }
    if (act === 'trip-back') { state.tripView = ''; render(); return; }
    if (act === 'vehicles-open') { state.vehiclesOpen = true; render(); return; }
    if (act === 'vehicles-back') { state.vehiclesOpen = false; render(); return; }
    if (act === 'trip-new') { openTripForm(''); return; }
    if (act === 'trip-edit') { openTripForm(id); return; }
    if (act === 'trip-add-student') { openTripAddStudent(id); return; }
    if (act === 'trip-unassign') {
      try { await B.assignTrip(id, ''); toast('اتشال من الرحلة'); }
      catch (err) { toast(errText(err), true); }
      return;
    }
    if (act === 'vehicle-new') { openVehicleForm(''); return; }
    if (act === 'vehicle-edit') { openVehicleForm(id); return; }
    if (act === 'install-prompt') { await doInstallPrompt(); return; }
    if (act === 'install-later') { INSTALL.snooze(); refreshInstallUI(); return; }
    if (act === 'install-open') { openInstallSheet(); return; }
    if (act === 'copy-app-link') {
      const ok = await copyText(appLink());
      toast(ok ? 'رابط التطبيق اتنسخ' : 'مش قادر أنسخ', !ok);
      return;
    }
    if (act === 'signout') {
      resetWatchers();
      state._adminAttached = false;
      state._parentAttached = false;
      state.auth = null;
      state.isOwner = false;
      state.admins = null;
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
      state.tripView = '';
      state.vehiclesOpen = false;
      state.studentView = null;
      state.assignView = null;
      render();
      return;
    }
    if (act === 'ptab') {
      state.parentTab = id;
      state.pview = '';
      render();
      return;
    }
    if (act === 'pick-student') { selectStudent(id); return; }
    if (act === 'pview') {
      state.pview = id || '';
      render();
      return;
    }
    if (act === 'notif-open') {
      const target = el.dataset.target || 'home';
      if (id.indexOf('ann:') !== 0 && id.indexOf('renewal:') !== 0 && state.auth && state.auth.sid) {
        B.markNotifRead(state.auth.sid, id).catch(() => {});
      }
      state.pview = '';
      if (target === 'group' || target === 'chat') state.parentTab = target;
      else if (target === 'schedule') state.pview = 'schedule';
      else if (target === 'sub') state.pview = 'sub';
      else state.parentTab = 'home';
      render();
      return;
    }
    if (act === 'report-open') { openReportSheet(); return; }
    if (act === 'img-open') { openImage(el.dataset.path); return; }
    if (act === 'fill-chat') {
      const inp = document.querySelector('#chatForm input[name="text"]');
      if (inp) { inp.value = el.dataset.text || ''; inp.focus(); }
      return;
    }
    if (act === 'clear-img') {
      if (el.dataset.kind === 'ann') state.pendingAnn = null;
      else state.pendingChat = null;
      render();
      return;
    }
    if (act === 'ann-pin') {
      const a = (state.anns || {})[id];
      try {
        if (a && a.pinned) { await B.unpinAnnouncement(id); toast('اتشال التثبيت'); }
        else { await B.pinAnnouncement(id, Object.keys(state.anns || {})); toast('اتثبت في أعلى الجروب'); }
      } catch (err) { toast(errText(err), true); }
      return;
    }
    if (act === 'ann-imp') {
      const a = (state.anns || {})[id];
      try {
        await B.toggleImportant(id, !(a && a.important));
        toast(a && a.important ? 'اتشال وسم «إعلان مهم»' : 'اتحط وسم «إعلان مهم»');
      } catch (err) { toast(errText(err), true); }
      return;
    }
    if (act === 'copy-code') {
      const st = (state.students || {})[id] || (state.auth && state.auth.student) || {};
      if (!st.code) { toast('مفيش كود متخزن للحساب ده. كلم الإدارة لو محتاجه.', true); return; }
      const ok = await copyText(String(st.code || ''));
      toast(ok ? 'تم نسخ الكود' : 'مش قادر أنسخ', !ok);
      return;
    }
    if (act === 'trip-open') { openTripSheet(id); return; }
    if (act === 'admin-settings') { state.tab = 'settings'; render(); return; }
    if (act === 'admin-add') { openAdminSheet(); return; }
    if (act === 'regen-req-code') {
      const inp = modalRoot.querySelector('#reqForm input[name="code"]');
      if (inp) inp.value = MH.randCode(6);
      return;
    }
    if (act === 'copy-req-creds') {
      const parts = String(id || '').split('|');
      const ok = await copyText('رقم الدخول: ' + parts[0] + '\nكود الدخول: ' + parts[1] + '\nتطبيق مدرستي');
      toast(ok ? 'اتنسخت البيانات' : 'مش قادر أنسخ', !ok);
      return;
    }
    if (act === 'regen-admin-code') {
      const inp = modalRoot.querySelector('#adminForm input[name="code"]');
      if (inp) inp.value = MH.randCode(8);
      return;
    }
    if (act === 'admin-toggle') {
      const a = (state.admins || {})[id] || {};
      try {
        await B.setAdminActive(id, a.active === false);
        toast(a.active === false ? 'تم تفعيل المشرف' : 'تم إيقاف المشرف');
      } catch (err) { toast(errText(err), true); }
      return;
    }
    if (act === 'admin-del') {
      const a = (state.admins || {})[id] || {};
      confirmSheet({
        title: 'حذف المشرف؟',
        body: 'هيتشال وصول ' + (a.name || 'المشرف') + ' للإدارة على طول.',
        confirm: 'احذف المشرف',
        danger: true,
        onConfirm: async () => { await B.removeAdmin(id); toast('تم حذف المشرف'); }
      });
      return;
    }
    if (act === 'alert-done') {
      try { await B.resolveAlert(id); toast('اتشال البلاغ'); }
      catch (err) { toast(errText(err), true); }
      return;
    }
    if (act === 'holiday-del') {
      try { await B.setHoliday(id, null); toast('اتشال يوم الإجازة'); }
      catch (err) { toast(errText(err), true); }
      return;
    }
    if (act === 'student-add') { if (state.isOwner) openStudentSheet(null); else openAddRequestSheet(); return; }
    if (act === 'staff-pay') {
      const s = (state.students || {})[id] || {};
      try {
        await B.markPaidStaff(id, !s.paid, adminName());
        toast(s.paid ? 'اتشال تسجيل الدفع' : 'تم تسجيل الدفع');
      } catch (err) { toast(errText(err), true); }
      return;
    }
    if (act === 'dir-sync') {
      const n = Object.keys(state.students || {}).length;
      confirmSheet({
        title: 'مزامنة دليل المشرفين؟',
        body: 'هيتكتب دليل من غير أكواد لـ' + n + ' طالب. العملية بتكتب نفس القيم لو شغلتها تاني.',
        confirm: 'ابدأ المزامنة',
        onConfirm: async () => {
          try {
            const r = await B.syncDir();
            toast('اتزامن دليل ' + r.count + ' طالب');
          } catch (err) { toast(errText(err), true); }
        }
      });
      return;
    }
    if (act === 'req-approve') {
      const r = (state.requests || {})[id];
      if (!r) return;
      try {
        await B.approveRequest(id, r);
        toast('تم اعتماد الطالب وربطه بولي الأمر');
      } catch (err) { toast(errText(err), true); }
      return;
    }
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
    if (act === 'notif-toggle') {
      const scope = pushScope();
      if (!pushSupported()) { toast(PUSH_HINT, true); return; }
      if (!scope) { toast('الإشعارات متاحة للمالك وأولياء الأمور', true); return; }
      try {
        if (state.pushOn) {
          let tid = null;
          try { tid = localStorage.getItem('madrasati.push.' + scope); } catch (err) {}
          if (tid && state.backend) { try { await state.backend.deletePushToken(scope, tid); } catch (err) {} }
          try { localStorage.removeItem('madrasati.push.' + scope); } catch (err) {}
          try {
            const reg = await navigator.serviceWorker.getRegistration();
            if (reg && reg.pushManager) { const sub = await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); }
          } catch (err) {}
          state.pushOn = false;
          toast('الإشعارات اتقفلت على الجهاز ده');
        } else {
          const r = await pushSubscribe(scope);
          if (r.ok) { state.pushOn = true; toast('الإشعارات اتفعلت على الجهاز ده'); }
          else if (r.reason === 'denied') toast('المتصفح رفض الإشعارات', true);
          else if (r.reason === 'slots-full') toast('الحد الأقصى 5 أجهزة للعائلة — اقفل الإشعارات على جهاز قديم الأول', true);
          else toast(PUSH_HINT, true);
        }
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
      const impEl = form.querySelector('input[name="important"]');
      const important = !!(impEl && impEl.checked);
      const img = state.pendingAnn;
      if (!text && !img) { toast('اكتب الإعلان أو ارفق صورة', true); return; }
      btn.disabled = true;
      try {
        await B.addAnnouncement(text, { important: important, img: img });
        ta.value = '';
        if (impEl) impEl.checked = false;
        state.pendingAnn = null;
        toast('تم نشر الإعلان');
        render();
      } catch (err) { toast(errText(err), true); }
      btn.disabled = false;
      return;
    }
    if (e.target.id === 'settingsForm') {
      e.preventDefault();
      if (!state.isOwner) { toast(errText({ message: 'OWNER_ONLY' }), true); return; }
      const f = e.target;
      const btn = f.querySelector('button[type="submit"]');
      const days = Array.from(f.querySelectorAll('input[name="day"]:checked')).map(i => Number(i.value));
      if (!days.length) { toast('اختار يوم واحد على الأقل', true); return; }
      const prev = (state.settings && state.settings.schedule) || {};
      const next = { depart: f.depart.value, back: f.back.value, days: days, note: f.note.value.trim() };
      const changed = String(prev.depart || '') !== next.depart ||
                      String(prev.back || '') !== next.back ||
                      JSON.stringify((prev.days || []).slice().sort()) !== JSON.stringify(days.slice().sort());
      btn.disabled = true;
      try {
        await B.saveSettings({
          schedule: next,
          subscription: { amount: f.amount.value, renewalDay: f.renewalDay.value },
          contact: { phone: f.phone.value.trim() },
          adminName: f.adminName.value.trim() || 'الإدارة'
        }, adminName());
        if (changed) {
          await B.notifyAll(Object.keys(state.students || {}), 'schedule',
            'تم تحديث مواعيد الرحلة. راجع مواعيدي.', 'schedule');
          toast('تم الحفظ، واتبعت إشعار بالتغيير');
        } else {
          toast('تم حفظ الإعدادات');
        }
      } catch (err) { toast(errText(err), true); }
      btn.disabled = false;
      return;
    }
    if (e.target.id === 'holidayForm') {
      e.preventDefault();
      if (!state.isOwner) { toast(errText({ message: 'OWNER_ONLY' }), true); return; }
      const f = e.target;
      const d = String(f.date.value || '').trim();
      const label = String(f.label.value || '').trim();
      if (!d || !label) { toast('اكتب التاريخ والمناسبة', true); return; }
      try {
        await B.setHoliday(d, label);
        await B.notifyAll(Object.keys(state.students || {}), 'holiday', 'إجازة: ' + label + ' — ' + d, 'schedule');
        f.reset();
        toast('اتضاف يوم الإجازة');
      } catch (err) { toast(errText(err), true); }
      return;
    }
    if (e.target.id === 'chatForm') {
      e.preventDefault();
      const form = e.target;
      const sid = form.dataset.sid;
      const input = form.querySelector('input[name="text"]');
      const text = input.value.trim();
      const img = state.pendingChat;
      if (!text && !img) return;
      const role = state.auth && state.auth.role;
      input.value = '';
      state.pendingChat = null;
      try {
        if (role === 'admin') {
          await B.sendChatMessage(sid, text, 'admin', adminName(), { img: img });
          B.markChatSeen(sid, Date.now()).catch(() => {});
        } else {
          await B.sendChatMessage(sid, text, 'parent', (state.auth.student && state.auth.student.parentName) || 'ولي أمر', { img: img });
        }
        render();
      } catch (err) {
        input.value = text;
        if (img) state.pendingChat = img;
        toast(errText(err), true);
        render();
      }
      return;
    }
  });

  modalRoot.addEventListener('input', e => {
    if (e.target.id === 'famPhone') {
      clearTimeout(famTimer);
      const v = e.target.value;
      famTimer = setTimeout(() => checkFamily(v), 420);
    }
  });

  appEl.addEventListener('input', e => {
    if (e.target.id === 'qAnn') {
      state.qAnn = e.target.value;
      const main = document.querySelector('.shell--tabbar main');
      if (main) {
        const pos = e.target.selectionStart;
        main.innerHTML = viewParentGroup((state.auth && state.auth.student) || {});
        const q2 = document.getElementById('qAnn');
        if (q2) { q2.focus(); try { q2.setSelectionRange(pos, pos); } catch (err) {} }
      }
      return;
    }
    if (e.target.id === 'qAnnAdmin') {
      state.qAnnAdmin = e.target.value;
      const main = document.getElementById('adminMain');
      if (main) {
        const pos = e.target.selectionStart;
        main.innerHTML = adminBody();
        const q2 = document.getElementById('qAnnAdmin');
        if (q2) { q2.focus(); try { q2.setSelectionRange(pos, pos); } catch (err) {} }
      }
      return;
    }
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
    if (el.id === 'annImg' || el.id === 'chatImg') {
      const file = el.files && el.files[0];
      if (!file) return;
      try {
        const res = await compressImage(file);
        if (el.id === 'annImg') state.pendingAnn = res;
        else state.pendingChat = res;
        render();
        toast('الصورة اتجهزت · ' + Math.max(1, Math.round(res.size / 1024)) + ' ك.ب');
      } catch (err) {
        toast(errText(err), true);
        render();
      }
      el.value = '';
      return;
    }
    if (el.dataset && el.dataset.act === 'pay-toggle') {
      const sid = el.dataset.id;
      const paid = el.checked;
      try {
        if (state.isOwner) await state.backend.markPaid(sid, paid, adminName());
        else await state.backend.markPaidStaff(sid, paid, adminName());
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
    if (act === 'del-student' && !state.isOwner) { toast(errText({ message: 'OWNER_ONLY' }), true); return; }

    if (act === 'trip-assign') {
      const tid = el.dataset.tid;
      try {
        await state.backend.assignTrip(id, tid);
        toast('اتضاف للرحلة');
        openTripAddStudent(tid);
      } catch (err) { toast(errText(err), true); }
      return;
    }
    if (act === 'trip-del') {
      confirmSheet({
        title: 'حذف الرحلة',
        body: 'الرحلة هتتشال، والطلاب اللي عليها هيفضلوا من غير رحلة.',
        confirm: 'احذف',
        danger: true,
        onConfirm: async () => {
          await state.backend.deleteTrip(id);
          state.tripView = '';
          toast('اتشالت الرحلة');
          render();
        }
      });
      return;
    }
    if (act === 'vehicle-del') {
      confirmSheet({
        title: 'حذف العربية',
        body: 'لو فيه رحلات على العربية دي، لازم تنقلها لعربية تانية الأول.',
        confirm: 'احذف',
        danger: true,
        onConfirm: async () => {
          await state.backend.deleteVehicle(id);
          toast('اتشالت العربية');
          render();
        }
      });
      return;
    }
    if (act === 'install-prompt') {
      const r = await doInstallPrompt();
      if (modalRoot.querySelector('.sheet')) openInstallSheet();
      return r;
    }
    if (act === 'backdrop' && e.target === el) { closeSheet(); return; }
    if (act === 'close-sheet') { closeSheet(); return; }
    if (act === 'trip-set') {
      const sid = id;
      const nextState = el.dataset.state;
      try {
        await state.backend.setTripState(sid, nextState, adminName());
        modalRoot.querySelectorAll('.trip-opt').forEach(b => {
          b.classList.toggle('on', b.dataset.state === nextState);
        });
        toast('اتسجلت الحالة: ' + tripMeta(nextState).label);
        if (!modalRoot.querySelector('#studentForm')) openTripSheet(sid);
      } catch (err) { toast(errText(err), true); }
      return;
    }
    if (act === 'regen-code') {
      const sid = modalRoot.querySelector('#studentForm').dataset.sid;
      const phone = (modalRoot.querySelector('#famPhone') || {}).value || '';
      const key = MH.normPhone(phone);
      const done = (r) => {
        const input = modalRoot.querySelector('input[name="code"]');
        if (input) input.value = r.code;
        toast('الكود الجديد: ' + r.code);
        checkFamily(phone);
      };
      if (key && state.backend.getFamily) {
        const fam = await state.backend.getFamily(key).catch(() => null);
        if (fam && fam.exists) {
          confirmSheet({
            title: 'كود جديد للعائلة',
            body: 'الكود بيتغير لكل الطلاب المسجلين على الرقم ' + key + ' (عددهم ' + fam.sids.length + ')، والكود القديم يبقى ملغي فوراً لكلهم.',
            confirm: 'غيّر الكود',
            onConfirm: async () => {
              const r = await state.backend.regenFamilyCode(key);
              toast('الكود الجديد: ' + r.code);
              if (sid) openStudentSheet(sid);
              else openStudentSheet(null);
            }
          });
          return;
        }
      }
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

  modalRoot.addEventListener('submit', async e => {
    if (e.target.id === 'studentForm') { submitStudent(e); return; }
    if (e.target.id === 'adminForm') { submitAdmin(e); return; }
    if (e.target.id === 'reqForm') { submitAddRequest(e); return; }
    if (e.target.id === 'tripForm') { submitTrip(e); return; }
    if (e.target.id === 'vehicleForm') { submitVehicle(e); return; }
    if (e.target.id === 'reportForm') {
      e.preventDefault();
      const f = e.target;
      const text = String(f.text.value || '').trim();
      if (!text) { toast('اكتب المشكلة الأول', true); return; }
      const st = (state.auth && state.auth.student) || {};
      const btn = f.querySelector('button[type="submit"]');
      btn.disabled = true;
      try {
        await state.backend.reportIssue(state.auth.sid, st.parentName || st.name || 'ولي أمر', text);
        closeSheet();
        toast('تم إرسال البلاغ للإدارة');
      } catch (err) {
        toast(errText(err), true);
        btn.disabled = false;
      }
    }
  });

  modalRoot.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeSheet();
  });

  /* ---------------- أحداث لوحة الإدارة (v6) ---------------- */
  appEl.addEventListener('click', async e => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    const id = el.dataset.id;
    const B = state.backend;

    if (act === 'trip-quick') {
      /* أزرار الحالة السريعة في ملف الطالب */
      const nextState = el.dataset.state;
      if (el.disabled) return;
      el.disabled = true;
      try {
        await B.setTripState(id, nextState, adminName());
        toast('اتسجلت الحالة: ' + tripMeta(nextState).label);
        render();
      } catch (err) {
        el.disabled = false;
        toast(errText(err), true);
      }
      return;
    }
    if (act === 'student-view') { state.studentView = id; state.assignView = null; render(); return; }
    if (act === 'assign-open') { state.assignView = id; state.studentView = null; state.assignPick = null; state.assignScope = 'all'; render(); return; }
    if (act === 'assign-back') { state.assignView = null; state.studentView = null; render(); return; }
    if (act === 'stu-filter') { state.stuFilter = id; render(); return; }
    if (act === 'notif-seg') { state.notifSeg = id; render(); return; }
    if (act === 'ann-seg') { state.annSeg = id; state.openChat = null; render(); return; }
    if (act === 'veh-detail') { openVehicleDetail(id); return; }
    if (act === 'report-detail') { openReportDetail(); return; }
    if (act === 'assign-save') {
      const tid = (state.assignPick === null || state.assignPick === undefined) ? '' : state.assignPick;
      const scope = state.assignScope || 'all';
      el.disabled = true;
      try {
        await B.assignTrip(id, tid, scope);
        toast(scope === 'day' ? 'اتحفظ: التغيير للنهاردة بس' : 'اتحفظ: رحلة الطالب اتغيرت');
        state.assignView = null;
        state.studentView = id;
        render();
      } catch (err) {
        el.disabled = false;
        toast(errText(err), true);
      }
      return;
    }
    if (act === 'pw-reset') {
      if (!state.isOwner) { toast(errText({ message: 'OWNER_ONLY' }), true); return; }
      el.disabled = true;
      try {
        await B.resetAdminPassword((state.auth && state.auth.email) || '');
        toast('بعتنالك لينك تغيير كلمة المرور على بريد الإدارة');
      } catch (err) { toast(errText(err), true); }
      el.disabled = false;
      return;
    }
  });

  appEl.addEventListener('change', async e => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    if (act === 'assign-pick') { state.assignPick = el.value; render(); return; }
    if (act === 'assign-scope') { state.assignScope = el.value; return; }
    if (act === 'parent-light') {
      state.parentLight = !!el.checked;
      try { localStorage.setItem('madrasati.parentLight', state.parentLight ? '1' : '0'); } catch (err) {}
      applyParentTheme();
      render();
      return;
    }
    if (act === 'admin-light') {
      state.adminLight = !!el.checked;
      try { localStorage.setItem('madrasati.adminLight', state.adminLight ? '1' : '0'); } catch (err) {}
      render();
      return;
    }
  });

  /* ---------------- إشعارات الدفع (Push) ---------------- */
  /* المفتاح العام مسموح يكون في الكود؛ المفتاح الخاص مكانه سيرفر الإرسال بس. */
  /* الإشعارات مخفية لحد ما يتبني الإرسال: الكود والقواعد جاهزين، العلم بيتقلب وقتها */
  const PUSH_UI = true;
  const VAPID_PUBLIC = 'BF9_PokaBEC1BcnMCIPo-UAv1-mgBZea50an-orisjYv73ONFhDZeJtxmhgQfF0vZSSuDuEKTqEvOcCF-VGmyE0';
  const PUSH_HINT = 'الإشعارات على الآيفون بتشتغل بعد ما تضيف التطبيق للشاشة الرئيسية (iOS 16.4 أو أحدث).';

  function b64ToBytes(s) {
    const pad = '='.repeat((4 - (s.length % 4)) % 4);
    const raw = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'));
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }

  function pushSupported() {
    return typeof navigator !== 'undefined' && 'serviceWorker' in navigator &&
      typeof PushManager !== 'undefined' && typeof Notification !== 'undefined';
  }

  /* تسجيل الجهاز: عامل الخدمة + اشتراك Push + حفظ التوكن في tokens/<scope> */
  async function pushSubscribe(scope) {
    const B = state.backend;
    if (!B || !scope) return { ok: false, reason: 'no-scope' };
    if (!pushSupported()) return { ok: false, reason: 'unsupported' };
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') return { ok: false, reason: 'denied' };
    const reg = await navigator.serviceWorker.register('./sw-app.js');
    await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(VAPID_PUBLIC) });
    }
    const json = sub.toJSON ? sub.toJSON() : { endpoint: sub.endpoint, keys: {} };
    /* خانة ثابتة للجهاز: بنمسح القديمة الأول، وبعدين بناخد أول خانة فاضية من 1 لـ5 */
    let prev = null;
    try { prev = localStorage.getItem('madrasati.push.' + scope); } catch (err) {}
    if (prev) { try { await B.deletePushToken(scope, prev); } catch (err) {} }
    let tid = null;
    for (let i = 1; i <= 5 && !tid; i++) {
      try { await B.savePushToken(scope, json, String(i)); tid = String(i); } catch (err) {}
    }
    if (!tid) return { ok: false, reason: 'slots-full' };
    try { localStorage.setItem('madrasati.push.' + scope, tid); } catch (err) {}
    return { ok: true, tid: tid };
  }

  /* نطاق الجهاز: المالك 'owner'، وولي الأمر sid. المشرف مالوش نطاق في القواعد. */
  function pushScope() {
    if (state.isOwner) return 'owner';
    const sid = state.auth && state.auth.sid;
    return sid || '';
  }

  /* الحالة الحقيقية للجهاز: اشتراك المتصفح، وإلا التوكن المحفوظ */
  async function refreshPushState() {
    let on = false;
    try {
      if (pushSupported() && navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && reg.pushManager) {
          const sub = await reg.pushManager.getSubscription();
          on = !!sub;
        }
      }
    } catch (err) { on = false; }
    if (!on) {
      const scope = pushScope();
      if (scope) { try { on = !!localStorage.getItem('madrasati.push.' + scope); } catch (err) {} }
    }
    if (state.pushOn !== on) { state.pushOn = on; render(); }
  }

  function notifSubText() {
    if (!pushSupported()) return PUSH_HINT;
    const scope = pushScope();
    if (!scope) return 'الإشعارات متاحة للمالك وأولياء الأمور';
    return state.pushOn ? 'مفعّل' : 'مش مفعّل';
  }

  /* صف واحد للإشعارات في إعدادات ولي الأمر */
  function notifRowParent() {
    if (!PUSH_UI) return '';
    return '<button class="menu-row" data-act="notif-toggle"><span>' + I.bell + '</span>' +
      '<span class="grow"><div>الإشعارات على الجهاز ده</div><div class="sub">' + esc(notifSubText()) + '</div></span>' +
      '<span class="lc-arrow">' + I.back + '</span></button>';
  }

  /* ونفس الصف في إعدادات الإدارة */
  function notifRowAdmin() {
    if (!PUSH_UI) return '';
    const on = state.pushOn && pushSupported() && !!pushScope();
    return '<div class="a-line"><span class="a-line-l">' + I.bell + ' الإشعارات على الجهاز ده</span>' +
      '<span class="a-line-v">' + esc(notifSubText()) + '</span></div>' +
      '<button class="a-btn ' + (on ? 'a-btn--ghost' : '') + ' a-btn--sm" type="button" data-act="notif-toggle">' +
      (on ? 'اقفل الإشعارات على الجهاز ده' : 'فعّل الإشعارات على الجهاز ده') + '</button>';
  }

  /* ---------------- إقلاع ---------------- */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

})();
