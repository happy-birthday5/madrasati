/* ============================================================
   Tharwat car — الواجهة (app.js)
   واجهة واحدة، ودورين: الإدارة وولي الأمر.
   كل الصلاحيات متطبقة في قاعدة البيانات (rules.json)؛ الواجهة بتخفي
   الأزرار اللي مش من حقك كزيادة وضوح بس، مش كوسيلة حماية.
   ============================================================ */
(function () {
  'use strict';

  const CFG = window.MADRASATI || {};
  const MH = window.MH;
  const BK = window.BK;
  const APP = CFG.appName || 'Tharwat car';

  const appEl = document.getElementById('app');
  const modalRoot = document.getElementById('modalRoot');
  const toastWrap = document.getElementById('toastWrap');

  /* ---------------- أيقونات ---------------- */
  const I = {
    bus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17V6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5V17"/><path d="M4 17h16"/><path d="M4 11h16"/><path d="M8 4v7"/><path d="M16 4v7"/><circle cx="7.5" cy="19.5" r="1.5"/><circle cx="16.5" cy="19.5" r="1.5"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19.5c0-3 2.5-5.2 5.5-5.2s5.5 2.2 5.5 5.2"/><path d="M16.5 5.2a3 3 0 0 1 0 5.6"/><path d="M18 14.6c1.7.6 3 2.2 3 4.3"/></svg>',
    cash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 10v4M18 10v4"/></svg>',
    renew: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4.5V9h-4.5"/></svg>',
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
    camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.2A2.2 2.2 0 0 1 5.2 7h1.3a1 1 0 0 0 .82-.43l.7-1.1A1 1 0 0 1 8.84 5h6.32a1 1 0 0 1 .82.47l.7 1.1A1 1 0 0 0 17.5 7h1.3A2.2 2.2 0 0 1 21 9.2v8.6A2.2 2.2 0 0 1 18.8 20H5.2A2.2 2.2 0 0 1 3 17.8z"/><circle cx="12" cy="13.4" r="3.3"/></svg>',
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
        '<div class="splash-mark"><img src="logo-v126.png" alt=""></div>' +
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
      if (mark) mark.innerHTML = '<img src="logo-v126.png" alt="">';
    }
  }

  function hideSplash() {
    if (!splashEl) return;
    if (state.splashHold) return;
    const el = splashEl;
    splashEl = null; splashSubEl = null;
    const wait = Math.max(0, 250 - (Date.now() - splashAt));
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
  const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  function monthKey(ts) { return MH.monthKey(ts || Date.now()); }
  /* اسم الشهر لوحده (من غير سنة) لسطر «آخر دفعة» في كارت تفاصيل الاشتراك */
  function monthName(key) {
    const parts = String(key || '').split('-');
    const y = Number(parts[0]) || new Date().getFullYear();
    const m = (Number(parts[1]) || 1) - 1;
    try {
      return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { month: 'long' }).format(new Date(y, m, 1));
    } catch (e) { return String(key || ''); }
  }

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
    EMAIL_REQUIRED: 'اكتب بريد إلكتروني صحيح.',
    SUPER_EXISTS: 'البريد ده مستخدم بكلمة سر تانية. جرب كلمة السر الصح أو بريد تاني.',
    BAD_LOGIN: 'رقم الهاتف أو الكود غلط. راجع البيانات، أو كلم الإدارة لو متأكد إنها صح.',
    NO_ROLE: 'دخلت صح، بس الحساب ده مش مربوط بأي أسرة ولا بسجل مشرف. الإدارة لازم تضيفه الأول عشان تقدر تستخدم التطبيق.',
    PHONE_REQUIRED: 'اكتب رقم هاتف ولي الأمر.',
    INACTIVE: 'الحساب ده مش مفعّل. كلم الإدارة.',
    TOO_MANY: 'محاولات دخول كتير غلط. استنى شوية وحاول تاني.',
    NETWORK: 'مش قادر أوصل للسيرفر. اتأكد من النت وحاول تاني.',
    MISSING: 'اكتب رقم الهاتف وكود الدخول.',
    BLOCKED: 'الحساب ده موقوف. كلّم الإدارة.',
    OWNER_ONLY: 'الصلاحية دي للمالك بس.',
    ENTRY_MISSING: 'الحركة مش موجودة، يمكن حد حذفها قبل كده. حدّث الصفحة وجرب تاني.',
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
    CAPACITY_BAD: 'سعة العربية لازم تكون رقم من ١ لـ ٦٠.',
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

  /* ---------- الثيمات: أربعة، على الجهاز بس ----------
     الاختيار في localStorage، ومفيش أي كتابة في القاعدة: كل واحد بيختار شكله لوحده. */
  const THEMES = [
    { id: 'gold', label: 'أسود وذهبي', note: 'الافتراضي' },
    { id: 'silver', label: 'فضي فاتح', note: '' },
    { id: 'green', label: 'أخضر وكريمي', note: '' },
    { id: 'blue', label: 'أبيض وأزرق', note: '' }
  ];
  const THEME_SWATCH = {
    gold:   { head: 'linear-gradient(150deg,#1a1814,#0c0b09)', curve: '#d6b26a', page: '#0a0a0c', card: '#26241f' },
    silver: { head: 'linear-gradient(150deg,#fbfbfc,#d5d8dd)', curve: '#c2c6cd', page: '#eef0f2', card: '#ffffff' },
    green:  { head: 'linear-gradient(150deg,#2c4c40,#142a21)', curve: '#e9dab8', page: '#f2f4f1', card: '#ffffff' },
    blue:   { head: 'linear-gradient(150deg,#ffffff,#dbe1ec)', curve: '#c3ccdc', page: '#f2f4f8', card: '#ffffff' }
  };
  function themeId() {
    return THEMES.filter(t => t.id === state.theme)[0] ? state.theme : 'gold';
  }
  function applyTheme() {
    try { document.documentElement.setAttribute('data-theme', themeId()); } catch (err) {}
  }
  function loadTheme() {
    let t = '';
    try { t = localStorage.getItem('madrasati.theme') || ''; } catch (err) { t = ''; }
    /* اللي كان مفعّل عنده الوضع الفاتح القديم بيفضل فاتح */
    if (!t) { try { if (localStorage.getItem('madrasati.parentLight') === '1') t = 'silver'; } catch (err) {} }
    state.theme = THEMES.filter(x => x.id === t)[0] ? t : 'gold';
  }
  function setTheme(id) {
    state.theme = THEMES.filter(x => x.id === id)[0] ? id : 'gold';
    try { localStorage.setItem('madrasati.theme', state.theme); } catch (err) {}
    applyTheme();
    render();
  }
  function themeCard(kind) {
    const cur = themeId();
    const opt = t => {
      const sw = THEME_SWATCH[t.id] || THEME_SWATCH.gold;
      const on = cur === t.id;
      return '<button class="theme-opt' + (on ? ' on' : '') + '" type="button" data-act="theme-set" data-id="' + t.id + '">' +
        '<span class="theme-sw" style="background:' + sw.page + '">' +
          '<span class="theme-sw-h" style="background-image:radial-gradient(150% 120% at 50% -25%, transparent 0 56%, ' + sw.curve + ' 57%), ' + sw.head + '"></span>' +
          '<span class="theme-sw-c" style="background:' + sw.card + '"></span>' +
        '</span>' +
        '<span class="theme-opt-l">' + esc(t.label) + '</span>' +
        (on ? '<span class="theme-opt-on">✓</span>' : '') +
      '</button>';
    };
    const inner = '<div class="theme-list">' + THEMES.map(opt).join('') + '</div>' +
      '<p class="hint" style="margin-top:10px">الاختيار بيتحفظ على الجهاز ده لوحده — مش بيغيّر شكل التطبيق عند أي حد تاني.</p>';
    return kind === 'a'
      ? '<div class="a-card"><div class="a-card-h">' + I.sun + ' شكل التطبيق</div>' + inner + '</div>'
      : '<div class="card"><div class="card-title">' + I.sun + ' شكل التطبيق</div>' + inner + '</div>';
  }

  /* حالة الطالب الحالية في الرحلة */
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

  /* رسائل أخطاء حساب الدخول: الخطأ الأشهر هنا كلمة السر الحالية الغلط */
  function authErrText(e, forPassword) {
    const k = (e && (e.code || e.message)) || '';
    if (k === 'auth/wrong-password' || k === 'auth/invalid-credential' || k === 'auth/invalid-login-credentials') {
      return forPassword ? 'كلمة السر الحالية غلط. مفيش حاجة اتغيرت.' : 'كلمة السر الحالية غلط، فالإيميل ما اتغيرش.';
    }
    if (k === 'auth/requires-recent-login') return 'محتاج تسجل دخول تاني الأول، وبعدها جرب تاني.';
    if (k === 'auth/too-many-requests') return 'محاولات كتير. استنى شوية وحاول تاني.';
    if (k === 'auth/network-request-failed') return 'النت واقف. مفيش حاجة اتغيرت، جرب تاني.';
    if (k === 'auth/email-already-in-use') return 'الإيميل ده مستخدم في حساب تاني.';
    if (k === 'auth/invalid-email') return 'صيغة الإيميل غلط.';
    if (k === 'auth/weak-password') return 'كلمة السر الجديدة ضعيفة. جرب واحدة أطول.';
    if (k === 'NO_EMAIL_API') return 'الـ SDK اللي في التطبيق مش بيدعم تغيير الإيميل.';
    if (k === 'auth/operation-not-allowed') return 'تغيير الإيميل مش مسموح بإعدادات المشروع. محتاج يتظبط من إعدادات Firebase الأول.';
    if (k === 'NO_USER') return 'مفيش حساب مسجّل دخوله دلوقتي. سجّل دخول تاني.';
    return errText(e);
  }

  /* ---------------- الحالة ---------------- */
  const state = {
    backend: null,
    demo: false,
    auth: null,
    booted: false,
    isOwner: false,
    isSuper: false,
    isTrueOwner: false,
    superEmail: '',
    admins: null,
    staffCodes: null,
    payReq: null,
    myPayReq: null,
    ledger: null,
    myLedger: null,
    paySeg: 'subs',
    ledgerFam: null,
    adminGroup: null,
    openGroup: false,
    openAnnGroup: false,
    pendingProof: null,
    payGid: null,
    theme: 'gold',
    families: null,
    requests: null,
    loginMode: 'parent',
    loginError: '',
    loginBusy: false,
    tab: 'home',
    q: '',
    students: null,
    anns: null,
    chats: null,
    archive: null,
    archiveView: null,
    chatSeen: {},
    annSeen: null,
    openChat: null,
    chatFam: '',
    chatChild: '',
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
    pendingGroup: null,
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
    /* الكود مكانه سجل العائلة (families)، وسجل الطالب مش لازم يكون فيه كود */
    const fam = (state.families || {})[famOf(st)] || {};
    const code = st.code || fam.code || '';
    return [
      'بيانات الدخول — ' + APP,
      '',
      'الطالب: ' + st.name,
      'رقم الهاتف: ' + (st.parentPhone || st.phone || ''),
      'كود الدخول: ' + code,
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
    loadTheme();
    applyTheme();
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
      if (P.chat) state.openChat = P.chat === '1' ? '01012345678' : P.chat;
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
    if (window.BK && window.BK.attach) window.BK.attach(appEl);
    B.onAuth(handleAuth);
    setTimeout(() => { if (!state.booted) { try { renderLogin(); hideSplash(); } catch (e) {} } }, 3500);

    /* تشغيل الكاش (PWA) — بس على https أو localhost */
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('sw-app.js',{updateViaCache:'none'}).catch(function () { /* مش مشكلة */ });
    }
  }

  function handleAuth(res) {
    state.booted = true;
    state.auth = res;
    setTimeout(() => { refreshPushState(); }, 0);
    state.isTrueOwner = !!(res && res.role === 'admin' && res.level === 'owner');
    state.isSuper = !!(res && res.role === 'admin' && res.level === 'super');
    state.isOwner = !!(res && res.role === 'admin' && (res.level === 'owner' || res.level === 'super'));
    /* المشرف ليه نفس صلاحيات المالك في الشغل اليومي (طلاب، مدفوعات، دفتر، إعلانات، أرشيف).
       اللي بيفضل للمالك بس: إدارة المشرفين، الإعدادات، النسخ الاحتياطي. */
    state.canManage = state.isOwner || !!(res && res.role === 'admin' && res.level === 'staff');

    /* ولي أمر مقفول نهائياً: بنطلّعه بره فوراً وبنقولّه السبب على شاشة الدخول */
    if (res && res.role === 'blockedParent') {
      resetWatchers();
      state._parentAttached = false;
      state.loginError = 'حسابك في «' + APP + '» اتقفل بعد ما الطالب اتشال من الخدمة، ومش هتقدر تدخل تاني. لو ده حصل بالغلط كلّم الإدارة.';
      state.auth = null;
      try { state.backend.signOut(); } catch (e) {}
      render();
      return;
    }

    if (res && res.role === 'admin') {
      splashAdmin();
      attachAdmin();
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
    try {
      if (window.BK && window.BK.maybeAuto && (res && (res.role === 'admin' || res.role === 'parent'))) {
        window.BK.setCtx(bkCtx());
        window.BK.maybeAuto();
      }
    } catch (e) {}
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
    state.archive = null; state.archiveView = null;
    state.chatSeen = {}; state.annSeen = null; state.openChat = null;
    state.openGroup = false; state.openAnnGroup = false;
    state.chatFam = ''; state.chatChild = '';
    state.pendingGroup = null;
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
    if (state.canManage) B.watchStudents(v => { state.students = v || {}; render(); });
    else if (B.watchDir) B.watchDir(v => { state.students = v || {}; render(); });
    /* المشرف: لو القواعد مش سامحة بقراءة سجلات الطلاب الكاملة، الدليل بيفضل يغذّي القايمة */
    if (state.canManage && !state.isOwner && B.watchDir) {
      B.watchDir(v => { state.students = Object.assign({}, v || {}, state.students || {}); render(); });
    }
    /* المالك الأعلى مالوش إعلانات ولا محادثات: القواعد بتمنعه والقشرة مش بتقرا */
    if (!state.isSuper) B.watchAnnouncements(v => { state.anns = v || {}; render(); });
    B.watchSettings(v => { state.settings = v || {}; render(); });
    /* المحادثات مشتركة بين كل المشرفين النشطين زي المالك؛ البلاغات للمالك بس */
    if (!state.isSuper) B.watchChats(v => { state.chats = v || {}; render(); });
    /* علامة «قريت» بتتقرا للمشرف كمان: من غيرها عداد الرسائل بيفضل واقف على رقم واحد
       ومش بينزل أبداً، والقواعد بتسمح للمشرف النشط يقراها ويكتبها. */
    if (!state.isSuper && B.watchChatSeen) B.watchChatSeen(v => { state.chatSeen = v || {}; render(); });
    if (state.isOwner) {
      B.watchAlerts(v => { state.alerts = v || {}; render(); });
      if (B.watchRequests) B.watchRequests(v => { state.requests = v || {}; render(); });
    }
    if (state.canManage && B.watchStaffCodes) {
      B.watchStaffCodes(v => { state.staffCodes = v || {}; render(); });
    }
    if (state.canManage && B.watchFamilies) {
      B.watchFamilies(v => { state.families = v || {}; render(); });
    }
    if (B.watchAdmins && state.auth && (state.auth.level === 'owner' || state.auth.level === 'super')) {
      B.watchAdmins(v => { state.admins = v || {}; render(); });
    }
    if (B.watchPayRequests) B.watchPayRequests(v => { state.payReq = v || {}; render(); });
    if (B.watchLedger) B.watchLedger(v => { state.ledger = v || {}; render(); });
    if (!state.isSuper && B.watchAdminGroup) B.watchAdminGroup(v => { state.adminGroup = v || {}; render(); });
    if (state.canManage && B.watchArchive) B.watchArchive(v => { state.archive = v || {}; render(); });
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
    /* الشات بتاع العائلة: مراقب واحد للحساب كله، مش لكل طالب */
    state.chatFam = famOf(state.auth.student) || famOf(state.studentsMap[ids[0]]);
    state.parentMsgs = {};
    if (state.chatFam) {
      B.watchChat(state.chatFam, v => {
        state.parentMsgs = v || {};
        markIncoming(state.chatFam, v, 'admin', state.parentTab === 'chat' && !state.pview);
        render();
      });
    }
    if (B.watchMyPayRequests) B.watchMyPayRequests(sid, v => { state.myPayReq = v || {}; render(); });
    if (B.watchMyLedger) B.watchMyLedger(sid, v => { state.myLedger = v || {}; render(); });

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
    /* لو بيتكلم عن طالب معيّن، الرسالة الجديدة تبقى عنه هو */
    state.chatChild = sid;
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
  /* ---------------- النسخ الاحتياطي ---------------- */
  function bkCtx() {
    const a = state.auth || {};
    /* المشرف بيشوف شاشة النسخ الاحتياطي الكاملة زي المالك، بس مفتاح الملكية
       (config/adminUid) بيفضل بره أي استرجاع بيعمله — القواعد بترفضه كمان. */
    const role = state.canManage ? 'owner' : (a.level === 'staff' ? 'staff' : 'parent');
    const st = a.student || {};
    const sids = a.role === 'parent' ? Object.keys(state.studentsMap || a.students || {}) : [];
    return {
      role: role,
      ownConfig: !!state.isOwner,
      uid: a.uid || '',
      name: role === 'owner' ? ((state.settings && state.settings.adminName) || 'الإدارة') : adminName(),
      sids: sids,
      fam: a.role === 'parent' ? (state.chatFam || famOf(st)) : '',
      demo: !!state.demo,
      render: render,
      toast: toast,
      onExit: function () {
        if (role === 'parent') { state.pview = ''; state.parentTab = 'me'; }
        else { state.tab = 'settings'; }
        if (window.BK) window.BK.reset();
        render();
      }
    };
  }

  function render() {
    try {
      const a = state.auth;
      if (!a || !a.role) return renderLogin();
      if (a.role === 'admin') return renderAdmin();
      if (a.role === 'parent') return renderParent();
      if (a.role === 'blocked') return renderBlocked();
      if (a.role === 'blockedParent') return renderBlockedParent();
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

  /* ---------- أيقونات دهبية بتدرّج (المرحلة ١) ---------- */
  const LXI = (function () {
    const g = '<defs><linearGradient id="lxg" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#B8860B"/><stop offset=".42" stop-color="#E6C25A"/>' +
      '<stop offset=".7" stop-color="#F3D98B"/><stop offset="1" stop-color="#B8860B"/></linearGradient></defs>';
    const w = inner => '<svg class="lx-svg" viewBox="0 0 24 24" aria-hidden="true">' + g + '<g fill="url(#lxg)">' + inner + '</g></svg>';
    return {
      home: w('<path d="M12 3 2.5 11h2.6v9.5h5.2v-5.6h3.4v5.6h5.2V11h2.6z"/>'),
      clock: w('<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 2a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm-1 3v5.4l4.2 2.5.9-1.5-3.4-2V8z"/>'),
      gear: w('<path d="M12 8.5A3.5 3.5 0 1 0 12 15.5 3.5 3.5 0 0 0 12 8.5zm9 3.5c0-.5 0-.9-.1-1.4l2-1.5-2-3.4-2.3 1a8 8 0 0 0-2.4-1.4L15.8 3h-4l-.4 2.3a8 8 0 0 0-2.4 1.4l-2.3-1-2 3.4 2 1.5c-.1.5-.1.9-.1 1.4s0 .9.1 1.4l-2 1.5 2 3.4 2.3-1a8 8 0 0 0 2.4 1.4l.4 2.3h4l.4-2.3a8 8 0 0 0 2.4-1.4l2.3 1 2-3.4-2-1.5c.1-.5.1-.9.1-1.4z"/>'),
      doc: w('<path d="M6 2.5h7.5L19 8v13.5H6zM13 3.6V8h4.6zM8 11h8v1.6H8zm0 3.2h8v1.6H8zm0 3.2h5.5v1.6H8z"/>'),
      wallet: w('<path d="M3 6.5A2.5 2.5 0 0 1 5.5 4H19a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5.5A2.5 2.5 0 0 1 3 17.5zM17 10.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>'),
      chat: w('<path d="M12 3C6.9 3 3 6.3 3 10.4c0 2.3 1.2 4.3 3.2 5.7-.2 1.3-.8 2.5-1.7 3.5 1.9-.2 3.6-.9 4.9-1.9.8.2 1.7.3 2.6.3 5.1 0 9-3.3 9-7.4S17.1 3 12 3z"/>'),
      kids: w('<path d="M8.6 11.2a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2zm7 0a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6zM2.5 20c0-3.2 2.7-5.6 6.1-5.6s6.1 2.4 6.1 5.6v.5H2.5zm13.2.5v-.5c0-1.6-.5-3-1.4-4.1.5-.1 1-.2 1.6-.2 3.1 0 5.6 2.2 5.6 5v.5h-5.8z"/>'),
      card: w('<path d="M3 6.5h18c.8 0 1.5.7 1.5 1.5v1.6h-21V8c0-.8.7-1.5 1.5-1.5zM1.5 11.6h21V17c0 .8-.7 1.5-1.5 1.5H3c-.8 0-1.5-.7-1.5-1.5v-5.4zm3 3.4h5v1.6h-5z"/>'),
      mega: w('<path d="M3 10.2v3.6c0 .6.5 1.1 1.1 1.1H6l6.6 3.8c.6.3 1.3-.1 1.3-.8V6.1c0-.7-.7-1.1-1.3-.8L6 9.1H4.1c-.6 0-1.1.5-1.1 1.1zm15.2 1.8c0-1.7-.9-3.2-2.3-4v8c1.4-.8 2.3-2.3 2.3-4zm1.7-8.1v1.8c2.3 1 3.9 3.3 3.9 6.3s-1.6 5.3-3.9 6.3v1.8c3.3-1.1 5.6-4.2 5.6-8.1s-2.3-7-5.6-8.1z"/>'),
      user: w('<path d="M12 12.4a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4zm0 2c-4 0-7.2 2.4-7.2 5.4v.7h14.4v-.7c0-3-3.2-5.4-7.2-5.4z"/>'),
      shield: w('<path d="M12 2 4 5.2v6.1c0 5 3.4 9.6 8 10.7 4.6-1.1 8-5.7 8-10.7V5.2z"/>'),
      bell: w('<path d="M12 2.5a1.6 1.6 0 0 1 1.6 1.6v.5a6.2 6.2 0 0 1 4.6 6v3.2l1.6 2.6c.3.5-.1 1.2-.7 1.2H4.9c-.6 0-1-.7-.7-1.2l1.6-2.6v-3.2a6.2 6.2 0 0 1 4.6-6v-.5A1.6 1.6 0 0 1 12 2.5zm0 19.4a2.6 2.6 0 0 1-2.5-2h5a2.6 2.6 0 0 1-2.5 2z"/>'),
      eye: '<svg class="lx-svg" viewBox="0 0 24 24"><path fill="currentColor" d="M12 5c-5 0-9.3 3.1-11 7 1.7 3.9 6 7 11 7s9.3-3.1 11-7c-1.7-3.9-6-7-11-7zm0 11.5A4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 0 1 0 9zm0-2.2a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6z"/></svg>',
      eyeoff: '<svg class="lx-svg" viewBox="0 0 24 24"><path fill="currentColor" d="M2 4.3 3.4 3 21 20.6 19.6 22l-3.2-3.2A11 11 0 0 1 12 19C7 19 2.7 15.9 1 12a12.6 12.6 0 0 1 4-4.9L2 4.3zm10 4.2a4.5 4.5 0 0 1 4.5 4.5c0 .6-.1 1.1-.3 1.6l-5.8-5.8c.5-.2 1-.3 1.6-.3zM12 5c5 0 9.3 3.1 11 7a12.7 12.7 0 0 1-3.2 4.2l-2.4-2.4A6.9 6.9 0 0 0 6.2 8.7L4.1 6.6A13 13 0 0 1 12 5z"/></svg>'
    };
  })();

  /* ---------------- شاشة الدخول ---------------- */
  function renderLogin() {
    document.body.classList.remove('is-admin');
    const support = ((state.settings && state.settings.contact) || {}).phone || (CFG.supportPhone || '');
    const err = state.loginError || '';
    const errIn = err ? ' lx-in--err' : '';

    appEl.innerHTML =
      '<div class="lx-login">' +
        '<div class="lx-medal"><img class="lx-laurel" src="./luxe-laurel.png" alt="">' +
          '<span class="lx-medal-in"><img class="lx-crest" src="./luxe-crest.png" alt="' + esc(APP) + '"></span></div>' +
        '<div class="lx-brand">' + esc(APP) + '</div>' +
        '<div class="lx-tag">Your Child, Safely to School</div>' +
        '<div class="lx-rule"></div>' +
        '<form class="lx-card" id="loginForm" novalidate>' +
          '<i class="lx-corner lx-c1"></i><i class="lx-corner lx-c2"></i><i class="lx-corner lx-c3"></i><i class="lx-corner lx-c4"></i>' +
          '<h2>تسجيل الدخول</h2>' +
          '<p class="lx-card-sub">مرحبًا، أدخل بياناتك للمتابعة بأمان</p>' +
          '<div class="lx-field"><label for="pUser">رقم الهاتف أو البريد الإلكتروني</label>' +
            '<div class="lx-in' + errIn + '"><span class="lx-in-i">' + I.phone + '</span>' +
              '<input id="pUser" name="user" dir="ltr" autocomplete="username" placeholder="05xxxxxxxx أو example@email.com" enterkeyhint="next"></div></div>' +
          '<div class="lx-field"><label for="pCode">كود الدخول</label>' +
            '<div class="lx-in' + errIn + '"><span class="lx-in-i">' + I.lock + '</span>' +
              '<input id="pCode" name="secret" type="password" autocomplete="current-password" maxlength="32" placeholder="••••••">' +
              '<button class="lx-eye" type="button" data-act="pw-eye" aria-label="إظهار الكود">' + LXI.eye + '</button></div>' +
            (err ? '<div class="lx-err">' + esc(err) + '</div>' : '') +
          '</div>' +
          '<button class="lx-btn" type="submit" id="loginBtn">' +
            (state.loginBusy ? 'لحظة…' : 'تسجيل الدخول') +
          '</button>' +
          (support ? '<a class="lx-help" href="tel:' + esc(support) + '">' + I.phone + '<span>تواصل مع الإدارة</span></a>' : '') +
        '</form>' +
        '<div id="installSlot">' + installCardHTML() + '</div>' +
        '<div class="lx-foot">ملتزم بحماية بياناتك وخصوصية طفلك</div>' +
      '</div>';

    const form = document.getElementById('loginForm');
    if (form) form.addEventListener('submit', onLoginSubmit);
    if (state.demo) {
      const hint = document.createElement('p');
      hint.className = 'lx-card-sub';
      hint.style.marginTop = '10px';
      hint.textContent = 'وضع المعاينة: البيانات تجريبية ومش بتتحفظ.';
      const card = document.querySelector('.lx-card');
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

  /* ولي أمر اتشال مع طالبه: شاشة مقفولة، ومفيش أي بيانات بتترسم وراها */
  function renderBlockedParent() {
    document.body.classList.remove('is-admin');
    appEl.innerHTML =
      '<div class="login"><div class="brand">' +
        '<div class="brand-mark">' + I.lock + '</div>' +
        '<h1>' + esc(APP) + '</h1>' +
        '<p>حسابك في «' + esc(APP) + '» اتقفل، ومش هتقدر تدخل تاني. لو ده حصل بالغلط، كلّم إدارة الخدمة.</p>' +
        '<div class="stack" style="margin-top:18px">' +
          '<button class="btn btn--ghost btn--block" data-act="signout">تسجيل الخروج</button>' +
        '</div>' +
      '</div></div>';
    hideSplash();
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
    /* المفاتيح هي نفسها في chats و seen/chats (مفتاح العائلة)، فالعدّ بيتحرك معاها */
    const chats = state.chats || {};
    let total = 0;
    Object.keys(chats).forEach(fam => {
      const seen = state.chatSeen[fam] || 0;
      const msgs = (chats[fam] && chats[fam].messages) || {};
      Object.keys(msgs).forEach(mid => {
        const m = msgs[mid];
        if (m && m.from === 'parent' && (m.at || 0) > seen) total++;
      });
    });
    return total;
  }

  function adminTitle() {
    const t = state.tab;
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

  function arStudents(n) {
    n = Number(n) || 0;
    if (n === 1) return '1 طالب';
    if (n === 2) return 'طالبان';
    if (n >= 3 && n <= 10) return n + ' طلاب';
    return n + ' طالبًا';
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
  /* v108: تحصيل الشهر comes from the same month record currentMonthPaid reads — one definition, no second one.
     The old version counted payment records by the timestamp inside them, so a January record stamped
     29 December was dropped and the total disagreed with the paid-student count on the same screen. */
  function paidMonth() {
    const mk = monthKey();
    let n = 0, sum = 0;
    coll(state.students).forEach(st => {
      if (monthStateOf(st, st.id) !== 'paid') return;
      const p = (st.payments || {})[mk];
      n++;
      sum += Number((p && p.amount != null ? p.amount : feeOf(st)) || 0);
    });
    return { count: n, sum: sum };
  }

  function renderAdmin() {
    document.body.classList.add('is-admin');
    applyTheme();
    appEl.innerHTML =
      '<div class="admin">' +
        adminHead() +
        '<main class="a-main" id="adminMain">' + adminBody() + '</main>' +
        adminNav() +
      '</div>';

    /* v107: a sub-tab row that has to scroll must still show the active chip whole, never half off the edge */
    const chipBar = document.querySelector('.admin .a-chips');
    const chipOn = chipBar && chipBar.querySelector('.a-chip.on');
    if (chipOn) { try { chipOn.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) {} }

    if (state.tab === 'chats' && state.openGroup) { hydrateGroupImages(); scrollBottom(); }
    if (state.tab === 'chats' && state.openChat) {
      const fam = state.openChat;
      markIncoming(fam, ((state.chats || {})[fam] || {}).messages, 'parent', true);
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
    const items = (state.isOwner
      ? [
          { id: 'home', label: 'الرئيسية', icon: I.home },
          chats,
          { id: 'students', label: 'الطلاب', icon: I.users },
          { id: 'more', label: 'المزيد', icon: I.more }
        ]
      : [
          { id: 'home', label: 'الرئيسية', icon: I.home },
          chats,
          { id: 'students', label: 'الطلاب', icon: I.users },
          { id: 'more', label: 'المزيد', icon: I.more }
        ]).filter(function (t) { return !(state.isSuper && t.id === 'chats'); });
    const on = id => {
      if (id === 'more') return ['more', 'payments', 'ann', 'notifs', 'reports', 'settings', 'backup'].indexOf(state.tab) >= 0;
      if (id === 'students') return state.tab === 'students';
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
    /* التقارير للمالك بس (بتحسب من الأقساط والمدفوعات، والمشرف بيقرا «دليل» مفيهوش الأرقام دي).
       مركز الإشعارات مفتوح للمشرف: بيقرا المحادثات وعلامة «قريت» زي المالك. */
    /* المالك الأعلى: مفيش محادثات ولا إعلانات في حسابه */
    if (state.isSuper && (state.tab === 'chats' || state.tab === 'ann')) return viewAdminHome();
    if (!state.canManage && state.tab === 'reports') return viewAdminHome();
    if (!state.canManage && state.tab === 'ann') return viewAdminHome();
    if (state.studentView) return viewStudentDetail(state.studentView);
    if (state.tab === 'backup' && BK) return BK.html(bkCtx());
    if (state.tab === 'settings') return viewSettings();
    if (state.tab === 'admins') return viewAdmins();
    if (state.tab === 'requests') return viewRequests();
    if (state.tab === 'students') return viewStudents();
    if (state.tab === 'payments') return viewPayments();
    if (state.tab === 'ann') return viewAnnChats();
    if (state.tab === 'archive') {
      if (!state.canManage) return viewAdminHome();
      return state.archiveView ? viewArchiveDetail(state.archiveView) : viewArchive();
    }
    if (state.tab === 'chats') {
      if (state.openAnnGroup) return viewAnnGroup('anngroup-back', '');
      if (state.openGroup) return viewAdminGroup();
      return state.openChat ? viewAdminThread(state.openChat) : viewChatList();
    }
    if (state.tab === 'notifs') return viewNotifsAdmin();
    if (state.tab === 'reports') return viewReports();
    if (state.tab === 'more') return viewMore();
    if (state.tab === 'trips') return viewAdminHome();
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
      '<div class="a-fixed-gap" aria-hidden="true"></div>' +
    '</div>';
  }

  function viewStaffStudent(sid) {
    const s = (state.students || {})[sid];
    if (!s) return adminBack('الطلاب', 'tab', 'students') + '<div class="a-empty">' + I.users + '<b>الطالب مش موجود</b></div>';
    const on = currentMonthPaid(s);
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
          feeRow(sid, s) +
          '<button class="a-btn a-btn--gold" type="button" data-act="staff-pay" data-id="' + esc(sid) + '">' +
            (on ? 'إلغاء تسجيل الدفع' : 'تسجيل إن الطالب دفع') + '</button>' +
        '</div>' +
        '<p class="hint">بيانات الدخول وأكواد العائلات بيشوفها المالك بس. لو محتاج كود لعائلة جديدة، اعمل «إضافة طالب».</p>' +
      '</div>';
  }

  function viewStudentDetail(sid) {
    if (!state.canManage) return viewStaffStudent(sid);
    const s = (state.students || {})[sid];
    if (!s) return adminBack('تفاصيل الطالب') + '<div class="a-empty">' + I.users + '<b>الطالب مش موجود</b></div>';
    const active = stuFilterOf(s) === 'active';
    const paidNow = currentMonthPaid(s);
    const stKey = monthStateOf(s, sid);
    const renewDay = Number((((state.settings || {}).subscription) || {}).renewDay || 1);
    const renew = fmtDay(nextRenewal(renewDay).getTime());
    const owedDay = fmtDay(payDeadline(monthKey()).getTime());
    /* الكود مش متخزن على سجل الطالب — هو كود العائلة كلها في families/<phone> */
    const famKey = MH.normPhone(s.family || s.parentPhone || '');
    const fam = famKey ? ((state.families || {})[famKey] || null) : null;
    const famCode = String((fam && fam.code) || s.code || '');
    const codeLine =
      '<div class="a-line a-line--code">' +
        '<span class="a-line-i">' + I.lock + '</span>' +
        '<span class="a-line-l">كود الدخول</span>' +
        '<span class="a-line-v">' + (famCode ? esc(famCode) : '<span class="a-muted">مش متسجل</span>') + '</span>' +
        (famCode ? '<button class="a-copy" type="button" data-act="copy-fam-code" data-id="' + esc(sid) + '" title="نسخ الكود">' + I.copy + '</button>' : '') +
      '</div>';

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
          codeLine +
          line(I.phone, 'رقم ولي الأمر', famKey || s.parentPhone || '—') +
          feeRow(sid, s) +
        '</div>' +
        '<div class="a-card">' +
          '<div class="a-card-h">' + I.cash + ' حالة الاشتراك</div>' +
          '<div class="a-sub-row">' +
            '<span class="a-check' + (paidNow ? ' on' : ' off') + '">' + (paidNow ? I.check : I.alert) + '</span>' +
            '<div class="grow">' +
              '<div class="a-name">' + (stKey === 'paid' ? 'الاشتراك مفعل'
                : stKey === 'pending' ? 'الاشتراك في انتظار المراجعة'
                : stKey === 'late' ? 'الاشتراك متأخر'
                : 'الاشتراك لم يُدفع') + '</div>' +
              '<div class="a-sub-t">' + (stKey === 'paid' ? 'مدفوع حتى ' + renew
                : stKey === 'pending' ? 'الدفعة وصلت ومستنية مراجعة — مش متأخر'
                : 'محتاج دفع قبل ' + owedDay) + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="a-card" data-student-net>' +
          '<div class="a-card-h">' + I.cash + ' إضافات وخصومات</div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px">' +
            '<span style="color:#9aa8a2;font-size:12.5px">الصافي للطالب</span>' +
            '<b style="color:#e6c67a;font-weight:800;white-space:nowrap">' + esc(signedMoney(ledgerTotals(studentLedger(sid)).net)) + ' ج.م</b></div>' +
          '<p class="hint">منفصل عن الاشتراك الشهري — مش بيغيّر حالة الدفع.</p>' +
        '</div>' +
        '<p class="hint">الكود ده بيغطي كل أولاده على نفس الرقم. لو محتاج تغيّره، افتح «تعديل البيانات» ودوس «كود جديد».</p>' +
        '<button class="a-btn a-btn--gold" data-act="student-open" data-id="' + esc(sid) + '">' + I.edit + ' تعديل البيانات</button>' +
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
        row('tab', 'payments', I.cash, 'الاشتراكات والمدفوعات', countOf(coll(state.students).filter(s => !currentMonthPaid(s)).length, 'studentNotPaid')) +
        (state.isSuper ? '' : row('tab', 'ann', I.megaphone, 'الإعلانات والمحادثات', countOf(coll(state.anns).length, 'ann'))) +
        (state.isSuper ? '' : row('tab', 'chats', I.chat, 'المحادثات الخاصة', unread ? countOf(unread, 'chatNew') : '')) +
        (state.canManage ? row('tab', 'requests', I.plus, 'طلبات الإضافة', (state.requests && Object.keys(state.requests).length) ? String(Object.keys(state.requests).length) : '') : '') +
        (state.canManage ? row('tab', 'notifs', I.bell, 'مركز الإشعارات', alertCount() ? countOf(alertCount(), 'msg') : '') : '') +
        (state.canManage ? row('tab', 'reports', I.chart, 'التقارير والإحصائيات', '') : '') +
        row('tab', 'settings', I.gear, 'الإعدادات', '') +
        (state.isOwner ? row('tab', 'admins', I.users, 'المشرفين', (state.admins && Object.keys(state.admins).length) ? String(Object.keys(state.admins).length) : '') : '') +
        (state.canManage ? row('tab', 'archive', I.clock, 'الأرشيف', (state.archive && Object.keys(state.archive).length) ? String(Object.keys(state.archive).length) : '') : '') +
      '</div>' +
      '<div class="a-card a-menu">' +
        row('install-open', '', I.install, 'تثبيت التطبيق على الموبايل', '') +
        row('signout', '', I.logout, 'تسجيل الخروج', '') +
      '</div>' +
    '</div>';
  }

  /* ---------------- الأرشيف (المالك بس) ----------------
     كل طالب بيتحذف بيتحفظ هنا بملفه ومدفوعاته وحركاته وطلباته.
     ده المكان اللي بترجع له لو عايز سجل دفع طالب اتشال. */
  function archiveRows() {
    return coll(state.archive || {}).sort((x, y) => ((y.meta && y.meta.archivedAt) || 0) - ((x.meta && x.meta.archivedAt) || 0));
  }

  function payMethodName(id) {
    const hit = PAY_METHODS.filter(m => m.id === id)[0];
    return hit ? hit.label : 'طريقة أخرى';
  }

  function viewArchive() {
    const rows = archiveRows();
    const items = rows.map(r => {
      const m = r.meta || {};
      return '<li class="a-row" data-act="archive-open" data-id="' + esc(r.id) + '">' +
          '<div class="a-ava">' + esc(initial(m.name || '؟')) + '</div>' +
          '<div class="a-row-t"><div class="a-name">' + esc(m.name || 'من غير اسم') + '</div>' +
            '<div class="a-sub-t">' + esc(m.family || m.parentPhone || 'من غير رقم') + ' · ' +
              'مدفوعات: ' + String(Number(m.paymentsCount) || 0) +
              ((Number(m.ledgerCount) || 0) ? ' · حركات: ' + String(Number(m.ledgerCount)) : '') + '</div></div>' +
          '<span class="a-tag a-tag--off">' + esc(shortWhen(m.archivedAt)) + '</span>' +
        '</li>';
    }).join('');

    return '<div class="stack">' +
      adminBack('الأرشيف') +
      '<div class="notice">' + I.clock + '<span>الطلاب اللي اتحذفوا بيتحفظوا هنا بملفاتهم ومدفوعاتهم. مفيش حاجة بتضيع، وتقدر ترجّع أي طالب للقايمة النشطة.</span></div>' +
      (rows.length ? '<ul class="a-list">' + items + '</ul>'
        : '<div class="a-empty">' + I.clock + '<b>الأرشيف فاضي</b><p>أي طالب تحذفه هيتحفظ هنا هو ومدفوعاته.</p></div>') +
    '</div>';
  }

  function viewArchiveDetail(sid) {
    const rec = (state.archive || {})[sid];
    if (!rec) return '<div class="stack">' + adminBack('الأرشيف') + '<div class="a-empty">' + I.clock + '<b>مش موجود في الأرشيف</b></div></div>';
    const m = rec.meta || {};
    const st = rec.student || {};
    const pays = st.payments || {};
    const payKeys = Object.keys(pays).sort();
    const led = coll(rec.ledger || {}).sort((x, y) => (y.at || 0) - (x.at || 0));
    const reqs = coll(rec.payRequests || {}).sort((x, y) => (y.at || 0) - (x.at || 0));

    const payRows = payKeys.map(k => {
      const p = pays[k] || {};
      return '<li class="a-row"><div class="grow">' +
          '<div class="a-name">' + esc(monthLabel(k)) + '</div>' +
          '<div class="a-sub-t">' + (p.at ? esc(fmtWhen(p.at)) : 'من غير تاريخ') +
            (p.by ? ' · ' + esc(p.by) : '') + '</div></div>' +
          '<span class="a-tag ' + (p.paid ? 'a-tag--ok' : 'a-tag--off') + '">' +
            esc(p.amount != null ? String(p.amount) + ' جنيه' : (p.paid ? 'مدفوع' : 'غير مدفوع')) + '</span>' +
        '</li>';
    }).join('');

    const ledRows = led.map(e => {
      const add = e.kind === 'add';
      return '<li class="a-row"><div class="grow">' +
          '<div class="a-name">' + esc(e.reason || (add ? 'إضافة' : 'خصم')) + '</div>' +
          '<div class="a-sub-t">' + esc(fmtWhen(e.at)) + (e.byName ? ' · ' + esc(e.byName) : '') + '</div></div>' +
          '<span class="a-tag ' + (add ? 'a-tag--ok' : 'a-tag--off') + '">' + (add ? '+' : '−') + esc(String(e.amount || 0)) + '</span>' +
        '</li>';
    }).join('');

    const reqRows = reqs.map(r => {
      const ok = r.status === 'approved';
      return '<li class="a-row"><div class="grow">' +
          '<div class="a-name">' + esc(String(r.amount || 0)) + ' جنيه</div>' +
          '<div class="a-sub-t">' + esc(fmtWhen(r.at)) + ' · ' + esc(payMethodName(r.method)) +
            (r.proof ? ' · فيها صورة' : '') + '</div></div>' +
          '<span class="a-tag ' + (ok ? 'a-tag--ok' : (r.status === 'rejected' ? 'a-tag--off' : '')) + '">' +
            esc(ok ? 'مؤكدة' : (r.status === 'rejected' ? 'مرفوضة' : 'منتظرة')) + '</span>' +
        '</li>';
    }).join('');

    return '<div class="stack">' +
      adminBack('الأرشيف') +
      '<div class="a-card">' +
        '<div class="row-top"><div class="a-name" style="font-size:17px">' + esc(m.name || 'من غير اسم') + '</div>' +
          '<span class="a-tag a-tag--off">اتأرشف ' + esc(fmtWhen(m.archivedAt)) + '</span></div>' +
        '<div class="a-line"><span class="a-line-l">ولي الأمر</span><span class="a-line-v">' + esc(m.parentName || '—') + '</span></div>' +
        '<div class="a-line"><span class="a-line-l">رقم العائلة</span><span class="a-line-v">' + esc(m.family || m.parentPhone || '—') + '</span></div>' +
        '<div class="a-line"><span class="a-line-l">الصف</span><span class="a-line-v">' + esc(m.grade || '—') + '</span></div>' +
        '<div class="a-line"><span class="a-line-l">الاشتراك</span><span class="a-line-v">' + esc(m.fee != null ? String(m.fee) + ' جنيه' : '—') + '</span></div>' +
        '<div class="a-line"><span class="a-line-l">اتأرشف بواسطة</span><span class="a-line-v">' + esc(m.archivedByName || 'الإدارة') + '</span></div>' +
      '</div>' +
      '<div class="a-card"><div class="card-title">' + I.cash + ' المدفوعات شهر بشهر</div>' +
        (payKeys.length ? '<ul class="a-list a-list--flat">' + payRows + '</ul>' : '<p class="hint">مفيش مدفوعات مسجلة للطالب ده.</p>') +
      '</div>' +
      (ledRows ? '<div class="a-card"><div class="card-title">' + I.chart + ' حركات الحساب</div><ul class="a-list a-list--flat">' + ledRows + '</ul></div>' : '') +
      (reqRows ? '<div class="a-card"><div class="card-title">' + I.cash + ' طلبات الدفع</div><ul class="a-list a-list--flat">' + reqRows + '</ul></div>' : '') +
      '<button class="btn btn--ghost btn--block" data-act="archive-restore" data-id="' + esc(sid) + '">' + I.swap + ' رجّع الطالب للقايمة النشطة</button>' +
    '</div>';
  }

  /* ---------------- مركز الإشعارات ---------------- */
  function viewNotifsAdmin() {
    const seg = state.notifSeg || 'all';
    const alerts = coll(state.alerts).sort((a, b) => (b.at || 0) - (a.at || 0));
    const chats = [];
    const ch = state.chats || {};
    Object.keys(ch).forEach(fam => {
      const g = famGroupOf(fam);
      const who = famTitle(g);
      const kids = famChildNames(g);
      const msgs = (ch[fam] && ch[fam].messages) || {};
      Object.keys(msgs).forEach(mid => {
        const m = msgs[mid];
        if (m && m.from === 'parent') chats.push({
          at: m.at || 0, text: m.text || '', who: who, fam: fam,
          kid: (kids.length > 1 && m.child) ? String(m.child) : '',
          read: (state.chatSeen[fam] || 0) >= (m.at || 0)
        });
      });
    });
    chats.sort((a, b) => b.at - a.at);

    /* بلاغات الرحلات اتشالت من الواجهة مع الرحلات نفسها */
    const alertRows = '';

    const chatRows = chats.slice(0, 25).map(m =>
      '<li class="a-notif" data-act="chat-open" data-id="' + esc(m.fam) + '">' +
        '<span class="a-notif-i">' + I.chat + '</span>' +
        '<div class="a-row-t"><div class="a-name">' + esc((m.who || 'ولي أمر') + (m.kid ? ' · ' + m.kid : '')) + '</div>' +
          '<div class="a-sub-t">' + esc(String(m.text || '').replace(/\s+/g, ' ').slice(0, 90)) + '</div>' +
          '<div class="a-when">' + esc(fmtWhen(m.at)) + '</div></div>' +
        (m.read ? '' : '<span class="a-dot a-dot--in"></span>') +
      '</li>').join('');

    const chip = (id, label) =>
      '<button class="a-chip' + (seg === id ? ' on' : '') + '" data-act="notif-seg" data-id="' + id + '">' + label + '</button>';

    const body = seg === 'chats' ? (chatRows || emptyNotif('مفيش رسايل'))
      : (chatRows || emptyNotif('مفيش إشعارات'));

    return '<div class="stack">' +
      '<div class="a-chips">' + chip('all', 'الكل') + chip('chats', 'رسائل') + '</div>' +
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
    const stKeys = students.map(s => monthStateOf(s, s.id));
    const paid = stKeys.filter(k => k === 'paid').length;
    const lateN = stKeys.filter(k => k === 'late').length;
    const pendN = stKeys.filter(k => k === 'pending').length;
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
      '<div class="a-stats">' +
        stat(students.length, 'إجمالي الطلاب') +
        stat(paid, 'مدفوع الاشتراك') +
        stat(pm.sum ? pm.sum.toLocaleString('en-US') + ' ج.م' : '—', 'تحصيل الشهر') +
        (pendN ? stat(pendN, 'قيد المراجعة') : '') +
        stat(lateN, 'متأخر') +
      '</div>' +
      '<button class="a-btn a-btn--gold" data-act="report-detail">' + I.chart + ' عرض التقرير التفصيلي</button>' +
    '</div>';
  }

  function openReportDetail() {
    const pm = paidMonth();
    openSheet(
      '<h2>التقرير التفصيلي</h2>' +
      '<p class="sheet-sub">أرقام الشهر الحالي من بيانات الطلاب والمدفوعات.</p>' +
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
    /* الرحلات اتشالت من الواجهة بقرار المستخدم. البيانات والقواعد زي ما هي. */
    if (!state.students) return '<div class="skeleton"></div>';
    const students = coll(state.students);
    const pm = paidMonth();
    const unread = adminUnread();
    const pendN = students.filter(x => monthStateOf(x, x.id) === 'pending').length;

    const tile = (icon, value, label, tone, act, id) =>
      '<button type="button" class="a-tile' + (tone ? ' a-tile--' + tone : '') + '"' +
        ' data-act="' + act + '" data-id="' + id + '">' +
        '<span class="a-tile-i">' + icon + '</span>' +
        '<span class="a-tile-v">' + esc(String(value)) + '</span>' +
        '<span class="a-tile-l">' + esc(label) + '</span>' +
      '</button>';

    const quick = (act, id, icon, label) =>
      '<button class="a-quick" data-act="' + act + '" data-id="' + id + '">' +
        '<span class="a-quick-i">' + icon + '</span>' +
        '<span class="a-quick-l">' + esc(label) + '</span>' +
      '</button>';

    return '<div class="stack">' +
      '<div class="a-hello">' +
        '<div class="a-ava a-ava--ring">' + esc(initial(adminName())) + '</div>' +
        '<div class="grow"><div class="a-hello-hi">' + (hasAdminName() ? 'مرحبا ' + esc(adminName()) : 'مرحبا بك') + '</div>' +
          '<div class="a-hello-sub">' + (state.isSuper ? 'المالك الأعلى' : state.isOwner ? 'مدير المدرسة' : 'مشرف') + '</div></div>' +
      '</div>' +
      '<div class="a-tiles">' +
        tile(I.cash, pm.count, 'مدفوعات هذا الشهر', 'gold', 'tab', 'payments') +
        tile(I.users, students.length, 'إجمالي الطلاب', '', 'tab', 'students') +
        tile(I.cash, students.filter(x => monthStateOf(x, x.id) === 'unpaid').length, 'لم يُدفع هذا الشهر', '', 'tab', 'payments') +
        (pendN ? tile(I.clock, pendN, 'قيد المراجعة', '', 'tab', 'payments') : '') +
        (state.isSuper ? '' : tile(I.chat, unread, 'رسائل جديدة', '', 'tab', 'chats')) +
      '</div>' +
      '<div class="a-sec-t">أقسام سريعة</div>' +
      '<div class="a-quicks">' +
        quick('tab', 'students', I.users, 'إدارة الطلاب') +
        (state.isSuper ? '' : quick('tab', 'chats', I.chat, 'المحادثات')) +
        quick('tab', 'payments', I.cash, 'الاشتراكات') +
        (state.canManage ? quick('tab', 'reports', I.chart, 'التقارير') : '') +
      '</div>' +
    '</div>';
  }

  /* ---------------- الرحلات والعربيات ---------------- */
  const PAY_LAST_DAY = 5;
  /* آخر يوم للسداد في شهر معيّن. المصدر الوحيد لأي تاريخ ميعاد بيتعرض لولي الأمر،
     ومطابق لقاعدة الحالة في monthStateOf (متأخر بعد يوم PAY_LAST_DAY). */
  function payDeadline(mk) {
    const parts = String(mk || monthKey()).split('-');
    return new Date(Number(parts[0]), Number(parts[1]) - 1, PAY_LAST_DAY);
  }
  function daysUntil(date) {
    try { return Math.max(0, Math.ceil((date.getTime() - Date.now()) / 86400000)); } catch (e) { return 0; }
  }
  const PAY_METHODS = [
    { id: 'vodafone', label: 'فودافون كاش' },
    { id: 'cash', label: 'دفع نقداً' },
    { id: 'driver', label: 'عن طريق السائق' },
    { id: 'other', label: 'طريقة أخرى' }
  ];
  const SUB_STATES = {
    paid: { label: 'تم الدفع', cls: 'chip--ok' },
    pending: { label: 'في انتظار مراجعة الدفع', cls: 'chip--warn' },
    unpaid: { label: 'لم يتم الدفع', cls: 'chip--mute' },
    late: { label: 'متأخر عن السداد', cls: 'chip--bad' }
  };

  function dayFirst(iso) {
    const p = String(iso || '').split('-');
    return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : String(iso || '');
  }

  function methodLabel(id) {
    const m = PAY_METHODS.filter(x => x.id === id)[0];
    return m ? m.label : 'طريقة أخرى';
  }

  /* قيمة الاشتراك: قيمة الطالب لو متسجلة، وإلا القيمة الافتراضية من الإعدادات */
  function feeOf(st) {
    if (st && st.fee != null && isFinite(Number(st.fee))) return Number(st.fee);
    const d = Number((((state.settings || {}).subscription || {}).amount) || 0);
    return isFinite(d) ? d : 0;
  }
  function hasOwnFee(st) {
    return !!(st && st.fee != null && isFinite(Number(st.fee)));
  }

  function reqList(box) {
    if (!box) return [];
    /* المفاتيح اللي قيمتها مش أوبجكت مش حركات — زي الـid الصناعي اللي coll بيحطه على الصندوق */
    return sortByAtDesc(Object.keys(box)
      .filter(k => box[k] && typeof box[k] === 'object' && !Array.isArray(box[k]))
      .map(k => Object.assign({ id: k }, box[k])));
  }
  /* الطلب بيخص طالب لسه موجود. طالب اتحذف = طلبه مبيتعرضش في أي مكان */
  function reqLive(r) {
    if (!r || !r.sid) return false;
    const known = state.students || state.studentsMap || {};
    return !!known[r.sid];
  }

  function pendingReq(sid) {
    return reqList((state.payReq || {})[sid] || {}).filter(r => r.status === 'pending' && reqLive(r))[0] || null;
  }
  function myPendingReq() {
    return reqList(state.myPayReq || {}).filter(r => r.status === 'pending' && reqLive(r))[0] || null;
  }

  /* حالة الشهر: مدفوع / قيد المراجعة / لم يُدفع / متأخر بعد يوم 5 */
  function subStateOf(st, pending) {
    if (currentMonthPaid(st)) return 'paid';
    if (pending) return 'pending';
    return new Date().getDate() > PAY_LAST_DAY ? 'late' : 'unpaid';
  }

  /* v106: the one answer to "what is this student's month state". Every screen renders this value,
     so admin and parent read the same words for the same student in the same month. */
  function monthStateOf(st, sid) {
    const id = sid || (state.auth && state.auth.sid) || '';
    const pend = (id && !!pendingReq(id)) ||
      !!(id && reqList(state.myPayReq || {}).filter(r => r.status === 'pending' && r.sid === id && reqLive(r))[0]);
    return subStateOf(st, pend);
  }

  function feeRow(sid, st) {
    return '<div class="a-line a-line--fee">' +
      '<span class="a-line-i">' + I.cash + '</span>' +
      '<span class="a-line-l">قيمة الاشتراك</span>' +
      '<span class="a-line-v">' + esc(feeOf(st)) + ' ج.م' +
        (hasOwnFee(st) ? '' : ' <span class="a-chip a-chip--mini">افتراضي</span>') + '</span>' +
      '<button class="a-copy" type="button" data-act="fee-edit" data-id="' + esc(sid) + '" title="تعديل قيمة الاشتراك">' + I.edit + '</button>' +
    '</div>';
  }

  function viewPayments() {
    const seg = state.paySeg || 'subs';
    const pendingCount = coll(state.payReq).reduce((n, box) => n + reqList(box).filter(r => r.status === 'pending' && reqLive(r)).length, 0);
    const chip = (id, label, count) =>
      '<button class="a-chip' + (seg === id ? ' on' : '') + '" data-act="pay-seg" data-id="' + id + '">' +
        '<span class="a-chip-l">' + label + '</span>' +
        (count ? '<span class="a-chip-n">' + count + '</span>' : '') +
      '</button>';
    const body = seg === 'req' ? viewPayReqQueue()
      : seg === 'ledger' ? viewPayLedger()
      : seg === 'stats' ? viewPayStats()
      : viewPaySubs();
    return '<div class="stack">' +
      '<div class="a-chips">' +
        chip('subs', 'الاشتراكات') +
        chip('req', 'طلبات الدفع', pendingCount) +
        chip('ledger', 'إضافات وخصومات') +
        chip('stats', 'الإحصائيات') +
      '</div>' +
      body +
    '</div>';
  }

  /* كارت واحد لكل مجموعة: الطلبات اللي بنفس gid دفعة واحدة.
     الطلب القديم اللي من غير gid هو مجموعة لوحده، وبيتعرض زي ما هو. */
  function payGroups() {
    const rows = [];
    coll(state.payReq).forEach(box => reqList(box).forEach(r => {
      if (!r || !r.sid || !(Number(r.amount) > 0) || !reqLive(r)) return;
      rows.push(r);
    }));
    const map = {};
    rows.forEach(r => {
      const key = r.gid ? String(r.gid) : ('one:' + r.sid + '/' + r.id);
      (map[key] = map[key] || { gid: key, list: [] }).list.push(r);
    });
    const list = Object.keys(map).map(k => {
      const g = map[k];
      g.list.sort((x, y) => String(x.name || '').localeCompare(String(y.name || '')));
      g.head = g.list[0];
      g.total = g.list.reduce((n, r) => n + Number(r.amount || 0), 0);
      g.pending = g.list.filter(r => r.status === 'pending').length;
      g.status = g.pending ? 'pending' : (g.list.filter(r => r.status === 'rejected').length ? 'rejected' : 'approved');
      g.skipped = (g.list.filter(r => r.skipped)[0] || {}).skipped || '';
      g.at = Math.max.apply(null, g.list.map(r => Number(r.at) || 0));
      return g;
    });
    list.sort((x, y) => (y.pending ? 1 : 0) - (x.pending ? 1 : 0) || (y.at || 0) - (x.at || 0));
    return list;
  }

  function viewPayReqQueue() {
    const list = payGroups();
    if (!list.length) {
      return '<div class="a-empty">' + I.cash + '<b>مفيش طلبات دفع</b><p>أي دفعة يبعتها ولي الأمر هتظهر هنا للمراجعة.</p></div>';
    }
    const card = g => {
      const r = g.head;
      /* الاسم من سجل الطالب الحالي عن طريق sid — النسخة المحفوظة في الطلب احتياطي بس
         لو الطالب اتشال من السجل. */
      const stuOf = x => (state.students || {})[x.sid] || {};
      const st = stuOf(r);
      const nameOf = x => stuOf(x).name || x.name || 'طالب';
      const parentOf = st.parentName || r.parentName || 'ولي أمر';
      const tag = g.status === 'pending' ? 'قيد المراجعة' : (g.status === 'approved' ? 'تم التأكيد' : 'مرفوض');
      const kidRows = g.list.map(x =>
        '<div class="a-line"><span class="a-line-l">' + esc(nameOf(x)) + '</span>' +
          '<span class="a-line-v">' + esc(x.amount) + ' ج.م</span></div>').join('');
      return '<div class="a-card pay-req' + (g.pending ? ' pay-req--new' : '') + '">' +
        '<div class="a-sub-row">' +
          '<span class="a-ava">' + esc(initial(parentOf)) + '</span>' +
          '<div class="grow">' +
            '<div class="a-name">' + esc(parentOf) + '</div>' +
            '<div class="a-sub-t">' + esc(st.family || r.family || '') + (g.list.length > 1 ? ' · ' + g.list.length + ' طلاب' : '') + '</div>' +
          '</div>' +
          '<span class="a-tag ' + (g.status === 'rejected' ? 'a-tag--off' : 'a-tag--ok') + '">' + tag + '</span>' +
        '</div>' +
        kidRows +
        '<div class="a-line"><span class="a-line-l">الإجمالي</span><span class="a-line-v"><b>' + esc(g.total) + ' ج.م</b></span></div>' +
        '<div class="a-line"><span class="a-line-l">طريقة الدفع</span><span class="a-line-v">' + esc(methodLabel(r.method)) + '</span></div>' +
        (r.driverName ? '<div class="a-line"><span class="a-line-l">السائق</span><span class="a-line-v">' + esc(r.driverName) + '</span></div>' : '') +
        '<div class="a-line"><span class="a-line-l">تاريخ الدفع</span><span class="a-line-v">' + esc(fmtDay(r.paidAt || r.at)) + '</span></div>' +
        '<div class="a-line"><span class="a-line-l">وقت الإرسال</span><span class="a-line-v">' + esc(fmtWhen(r.at)) + '</span></div>' +
        (r.proof ? '<div class="a-line"><span class="a-line-l">إثبات الدفع</span><span class="a-line-v">' + imgChip(r.proof) + '</span></div>' : '') +
        (g.skipped ? '<p class="hint">اتأكد لـ ' + esc(g.list.length - (g.skipped.split(' · ').length)) + ' من ' + esc(g.list.length) + ' — ' + esc(g.skipped) + ' مش موجودين في السجل.</p>' : '') +
        (r.reason ? '<p class="hint">سبب الرفض: ' + esc(r.reason) + '</p>' : '') +
        (g.pending
          ? '<div style="display:flex;gap:9px;margin-top:12px">' +
              '<button class="a-btn a-btn--gold grow" type="button" data-act="pay-approve" data-gid="' + esc(g.gid) + '">تأكيد الدفعة' + (g.list.length > 1 ? ' (' + g.list.length + ' طلاب)' : '') + '</button>' +
              '<button class="a-btn a-btn--ghost grow" type="button" data-act="pay-reject" data-gid="' + esc(g.gid) + '">رفض</button>' +
            '</div>'
          : '') +
      '</div>';
    };
    return '<div class="stack">' + list.map(card).join('') + '</div>';
  }

  /* الإشارة من نوع الحركة، مش من إشارة الرقم: الإضافة + والخصم − دايماً */
  function ledgerSigned(e) {
    const n = Math.abs(Number((e && e.amount) || 0));
    return (e && e.kind === 'deduct' ? '−' : '+') + n;
  }

  function ledgerTotals(list) {
    let adds = 0, deducts = 0;
    (list || []).forEach(e => {
      if (!e || !e.sid || !(Number(e.amount) > 0)) return;
      const n = Math.abs(Number(e.amount));
      if (e.kind === 'deduct') deducts += n; else adds += n;
    });
    return { adds: adds, deducts: deducts, net: adds - deducts };
  }

  /* الصافي: الإشارة من الرقم الناتج نفسه، ومفيش كسور سالبة بتتخزن */
  function signedMoney(n) {
    const v = Number(n) || 0;
    if (!v) return '0';
    return (v > 0 ? '+' : '−') + Math.abs(v);
  }

  function studentLedger(sid) {
    return reqList((state.ledger || {})[sid] || {});
  }

  /* ---------------- دفتر الإضافات والخصومات: كل ولي أمر لوحده ----------------
     الحركة بتتخزن باسم الطالب (ledger/<sid>)، وولي الأمر هو العائلة — رقم واحد
     لكل ولاده. فالحركة تفضل مربوطة بالطالب زي ما هي، والتجميع هنا على ولي الأمر. */
  function ledgerFamKey(st, e) {
    const phone = MH.normPhone((st && (st.family || st.parentPhone)) || (e && e.famKey) || (e && e.parentPhone) || '');
    if (phone) return 'p:' + phone;
    return 's:' + String((st && st.id) || (e && e.sid) || '');
  }

  /* الاسم بالترتيب المتفق عليه: الاسم المحفوظ جوه الحركة، وبعده سجل الطالب
     اللي موجود دلوقتي، وأخيراً اسم محايد. عشان كده حذف الطالب أو ولي الأمر
     مش بيضيّع الاسم من دفتر الفلوس. */
  function ledgerFamName(st, e) {
    const saved = String((e && e.parentName) || '').trim();
    if (saved) return saved;
    const live = String((st && st.parentName) || '').trim();
    if (live) return live;
    const kid = ledgerKidName(st, e);
    return kid ? 'ولي أمر ' + kid.split(/\s+/)[0] : 'ولي أمر';
  }

  function ledgerKidName(st, e) {
    return String((st && st.name) || (e && e.studentName) || '').trim();
  }

  /* نفس حارس الدفتر: حركة من غير طالب أو بمبلغ مش موجب مش حركة */
  function ledgerOk(e) {
    return !!(e && e.sid && Number(e.amount) > 0);
  }

  function ledgerParents() {
    const students = state.students || {};
    const map = {};
    coll(state.ledger).forEach(box => reqList(box).forEach(e => {
      if (!ledgerOk(e)) return;
      const st = students[e.sid] || null;
      const key = ledgerFamKey(st, e);
      let g = map[key];
      if (!g) {
        g = map[key] = {
          key: key,
          name: '',
          phone: '',
          kids: [],
          list: []
        };
      }
      if (!g.kids.filter(k => k.sid === e.sid).length) {
        const kid = ledgerKidName(st, e);
        if (kid) g.kids.push({ sid: e.sid, name: kid });
      }
      g.list.push(e);
    }));
    const out = Object.keys(map).map(k => map[k]);
    /* كل ولاد ولي الأمر من سجل الطلاب — مش بس اللي عليهم حركات */
    const famKids = {};
    coll(students).forEach(s => {
      const k = ledgerFamKey(s);
      (famKids[k] = famKids[k] || []).push(String(s.name || '').trim());
    });
    out.forEach(g => {
      g.list.sort((a, b) => (b.at || 0) - (a.at || 0));
      const newest = g.list[0] || null;
      const st = (newest && students[newest.sid]) || null;
      g.name = ledgerFamName(st, newest);
      g.phone = MH.normPhone((st && (st.family || st.parentPhone)) || (newest && (newest.famKey || newest.parentPhone)) || '');
      g.tot = ledgerTotals(g.list);
      g.last = (newest && newest.at) || 0;
      g.kidNames = (famKids[g.key] || []).filter(Boolean);
      if (!g.kidNames.length) g.kidNames = g.kids.map(k => k.name).filter(Boolean);
    });
    out.sort((a, b) => (b.last || 0) - (a.last || 0) || String(a.name).localeCompare(String(b.name), 'ar'));
    return out;
  }

  /* تلات خانات: المضاف، المخصوم، والصافي — نفس شكل إحصائيات المدفوعات */
  function ledgerTiles(tot) {
    return '<div class="stats">' +
      '<div class="stat card stat--ok"><b>+' + tot.adds + '</b><span>إجمالي المضاف</span></div>' +
      '<div class="stat card stat--warn"><b>−' + tot.deducts + '</b><span>إجمالي المخصوم</span></div>' +
      '<div class="stat card' + (tot.net < 0 ? ' stat--warn' : ' stat--ok') + '" data-ledger-net>' +
        '<b>' + esc(signedMoney(tot.net)) + '</b><span>الصافي</span></div>' +
    '</div>';
  }

  function ledgerEntryRow(e) {
    const st = (state.students || {})[e.sid] || null;
    const kid = ledgerKidName(st, e);
    const by = String(e.byName || '').trim();
    return '<li class="card row">' +
      '<div class="grow"><div class="name nowrap">' + esc(e.reason || 'حركة') + '</div>' +
        '<div class="sub nowrap">' + esc(kid || 'طالب محذوف') + (by ? ' · ' + esc(by) : '') + '</div>' +
        '<div class="sub nowrap">' + esc(fmtWhen(e.at)) + '</div></div>' +
      '<span class="chip ' + (e.kind === 'add' ? 'chip--ok' : 'chip--warn') + '">' +
        esc(ledgerSigned(e)) + ' ج.م</span>' +
      (state.canManage
        ? '<button class="icon-btn icon-btn--xs" type="button" data-act="ledger-del" data-id="' + esc(e.sid) + '" data-eid="' + esc(e.id) + '" title="حذف الحركة" aria-label="حذف الحركة">' + I.trash + '</button>'
        : '') +
    '</li>';
  }

  function viewPayLedger() {
    const parents = ledgerParents();
    const open = state.ledgerFam ? parents.filter(g => g.key === state.ledgerFam)[0] : null;
    if (open) return viewLedgerParent(open);
    state.ledgerFam = null;

    const all = [];
    parents.forEach(g => g.list.forEach(e => all.push(e)));
    const tot = ledgerTotals(all);
    const rows = parents.map(g => {
      const kids = g.kidNames;
      return '<li class="a-row" data-act="ledger-fam" data-id="' + esc(g.key) + '">' +
        '<div class="a-ava">' + esc(initial(g.name)) + '</div>' +
        '<div class="a-row-t"><div class="a-name">' + esc(g.name) + '</div>' +
          '<div class="a-sub-t">' + esc(kids.length ? kids.join(' · ') : 'من غير طالب') + '</div>' +
          '<div class="a-sub-t">' + g.list.length + (g.list.length === 1 ? ' حركة' : ' حركات') +
            (g.phone ? ' · ' + esc(g.phone) : '') + '</div></div>' +
        '<span class="chip ' + (g.tot.net < 0 ? 'chip--warn' : 'chip--ok') + '">' + esc(signedMoney(g.tot.net)) + ' ج.م</span>' +
      '</li>';
    }).join('');

    return '<div class="stack">' +
      ledgerTiles(tot) +
      '<p class="hint">الإضافات والخصومات منفصلة تماماً عن الاشتراك الشهري، ومش بتغيّر حالة دفع الاشتراك. دوس على ولي الأمر تشوف حركاته لوحده.</p>' +
      (parents.length
        ? '<ul class="a-list">' + rows + '</ul>'
        : '<div class="a-empty">' + I.cash + '<b>مفيش حركات لسه</b><p>أي إضافة أو خصم هيتسجل هنا تحت اسم ولي الأمر.</p></div>') +
      '<button class="a-btn a-btn--gold a-btn--fixed" type="button" data-act="ledger-new">+ إضافة أو خصم</button>' +
    '</div>';
  }

  function viewLedgerParent(g) {
    const kids = g.kidNames;
    return adminBack(g.name, 'ledger-back') +
      '<div class="stack">' +
        '<div class="a-profile">' +
          '<div class="a-ava a-ava--lg">' + esc(initial(g.name)) + '</div>' +
          '<div class="a-name a-name--lg">' + esc(g.name) + '</div>' +
          '<div class="a-sub-t">' + esc(g.phone || 'من غير رقم') + '</div>' +
          '<div class="a-sub-t">' + esc(kids.join(' · ') || 'من غير طالب') + '</div>' +
        '</div>' +
        ledgerTiles(g.tot) +
        '<ul class="list">' + g.list.map(ledgerEntryRow).join('') + '</ul>' +
        '<p class="hint">الصافي ده بتاع ولي الأمر ده لوحده، ومنفصل عن الاشتراك الشهري — مش بيغيّر حالة دفع أي طالب.</p>' +
        '<button class="a-btn a-btn--gold a-btn--fixed" type="button" data-act="ledger-new">+ إضافة أو خصم</button>' +
      '</div>';
  }

  function viewPayStats() {
    const all = coll(state.students);
    const cur = monthKey();
    const total = all.reduce((n, st) => n + feeOf(st), 0);
    let collected = 0, paidCount = 0, lateCount = 0, pendCount = 0;
    all.forEach(st => {
      const pay = (st.payments || {})[cur];
      const k = monthStateOf(st, st.id);
      if (k === 'paid') { paidCount++; collected += Number((pay && pay.amount) || feeOf(st)); }
      else if (k === 'pending') pendCount++;
      else if (k === 'late') lateCount++;
    });
    /* نفس الحساب اللي شاشة الدفتر بتستخدمه — مصدر واحد للأرقام */
    const ledgerList = [];
    coll(state.ledger).forEach(box => reqList(box).forEach(e => ledgerList.push(e)));
    const lt = ledgerTotals(ledgerList);
    const adds = lt.adds, deducts = lt.deducts;
    const stat = (icon, value, label, tone) =>
      '<div class="a-tile' + (tone ? ' a-tile--' + tone : '') + '">' +
        '<span class="a-tile-i">' + icon + '</span>' +
        '<span class="a-tile-v">' + esc(String(value)) + '</span>' +
        '<span class="a-tile-l">' + esc(label) + '</span>' +
      '</div>';
    return '<div class="stack">' +
      '<div class="a-tiles">' +
        stat(I.cash, total + ' ج.م', 'إجمالي الاشتراكات الشهرية', 'gold') +
        stat(I.cash, collected + ' ج.م', 'المبالغ المحصلة') +
        stat(I.cash, Math.max(0, total - collected) + ' ج.م', 'المبالغ المستحقة') +
        stat(I.plus, '+' + adds + ' ج.م', 'المبالغ المضافة') +
        stat(I.alert, '−' + deducts + ' ج.م', 'المبالغ المخصومة') +
        stat(I.check, paidCount, 'طلاب دفعوا') +
        stat(I.clock, lateCount, 'متأخرين عن الدفع') +
      '</div>' +
      (pendCount ? '<p class="hint">' + pendCount + ' طالب عندهم دفعة قيد المراجعة، ومش محسوبين متأخرين.</p>' : '') +
    '</div>';
  }

  /* ---------------- نماذج المدفوعات ---------------- */
  /* مفتاح المجموعة: بيتولد مرة واحدة لما الشيت يفتح، فإعادة الإرسال بتصطدم بنفس المفاتيح */
  function payGidOf(fam, ts) {
    const rnd = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    return String(fam || 'fam').replace(/[^0-9A-Za-z]/g, '') + '-' + monthKey(ts) + '-' + rnd;
  }

  /* ولي الأمر بيدفع لكل ولاده مرة واحدة: كل طالب بمبلغه، والمجموع تحت، وضغطة واحدة */
  function openPaySheet() {
    const kids = coll(state.studentsMap).sort(byName);
    const open = kids.filter(k => !currentMonthPaid(k));
    const today = new Date();
    const iso = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
    state.payGid = payGidOf(famOf((state.auth && state.auth.student) || {}), Date.now());
    const rows = kids.map(k => {
      const paid = currentMonthPaid(k);
      return '<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid rgba(0,0,0,.06)">' +
        '<div class="grow"><div class="name">' + esc(k.name || '') + '</div>' +
          '<div class="sub">قيمة الاشتراك ' + esc(feeOf(k)) + ' ج.م' + (k.grade ? ' · ' + esc(k.grade) : '') + '</div></div>' +
        (paid
          ? '<span class="chip chip--ok">مدفوع الشهر ده</span>'
          : '<input class="input" style="width:96px;text-align:center" dir="ltr" inputmode="decimal" data-amt="' + esc(k.id) + '" value="' + esc(feeOf(k)) + '">') +
      '</div>';
    }).join('');
    const total0 = open.reduce((n, k) => n + feeOf(k), 0);
    openSheet(
      '<div class="sheet-grip"></div>' +
      '<h2>إرسال دفعة</h2>' +
      '<p class="sheet-sub">دفعة واحدة لكل أولادك: كل طالب بيتسجل بمبلغه، والإدارة بتأكد المجموعة مرة واحدة.</p>' +
      '<form id="payForm" novalidate>' +
        '<div class="field"><label>الطلاب والمبالغ</label>' + rows +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:12px;padding-top:10px;border-top:1px solid rgba(0,0,0,.12);font-weight:700">' +
            '<span>الإجمالي</span><span id="payTotal" dir="ltr">' + esc(total0) + ' ج.م</span></div></div>' +
        '<div class="field"><label>طريقة الدفع</label>' +
          '<select class="input" name="method">' +
            PAY_METHODS.map(m => '<option value="' + m.id + '">' + esc(m.label) + '</option>').join('') +
          '</select></div>' +
        '<div class="field" id="driverField" hidden><label>اسم السائق اللي استلم المبلغ</label>' +
          '<input class="input" name="driverName" placeholder="اسم السائق"></div>' +
        '<div class="field"><label>تاريخ الدفع</label>' +
          '<input class="input" type="date" name="paidAt" dir="ltr" value="' + iso + '">' +
          '<p class="hint" id="paidAtHint">' + esc(dayFirst(iso)) + '</p></div>' +
        '<div class="field"><label>ملاحظة <span class="muted">(اختياري)</span></label>' +
          '<input class="input" name="note" maxlength="200" placeholder="أي تفاصيل تحب تضيفها"></div>' +
        '<div class="field"><label>صورة إثبات الدفع <span class="muted">(اختياري)</span></label>' +
          '<label class="btn btn--ghost btn--sm attach-btn">' + I.image + ' اختار صورة' +
            '<input type="file" accept="image/*" id="payImg" hidden></label>' +
          (state.pendingProof
            ? '<div class="attach-pill">' + I.image + ' صورة مرفقة · ' + Math.max(1, Math.round(state.pendingProof.size / 1024)) + ' ك.ب' +
              '<button type="button" class="attach-x" data-act="clear-proof" title="شيل الصورة">' + I.close + '</button></div>'
            : '') +
        '</div>' +
        '<div class="sheet-actions">' +
          (open.length
            ? '<button class="btn btn--primary" type="submit">إرسال الدفعة</button>'
            : '<button class="btn btn--primary" type="button" disabled>كل الأولاد دفعوا الشهر ده</button>') +
          '<button class="btn btn--ghost" type="button" data-act="close-sheet">إلغاء</button>' +
        '</div>' +
      '</form>'
    );
  }

  async function submitPayForm(e) {
    e.preventDefault();
    const form = e.target;
    const B = state.backend;
    const btn = form.querySelector('button[type="submit"]');
    const items = [];
    Array.prototype.slice.call(form.querySelectorAll('input[data-amt]')).forEach(inp => {
      const v = Number(String(inp.value || '').trim());
      if (isFinite(v) && v > 0) items.push({ sid: inp.dataset.amt, amount: v });
    });
    if (!items.length) { toast('اكتب مبلغ واحد على الأقل', true); return; }
    if (btn) { btn.disabled = true; btn.textContent = 'لحظة…'; }
    const method = form.method.value;
    const dateVal = form.paidAt.value ? new Date(form.paidAt.value + 'T12:00:00').getTime() : Date.now();
    try {
      const res = await B.submitPaymentBatch({
        gid: state.payGid,
        items: items,
        method: method,
        driverName: method === 'driver' ? form.driverName.value : '',
        paidAt: dateVal,
        note: form.note.value,
        proof: state.pendingProof
      });
      state.pendingProof = null;
      state.payGid = null;
      closeSheet();
      toast(res && res.duplicate
        ? 'الدفعة دي اتبعتت خلاص وفي انتظار مراجعة الإدارة'
        : ('تم إرسال الدفعة' + (items.length > 1 ? ' لـ ' + items.length + ' طلاب' : '') + '، في انتظار مراجعة الإدارة'));
    } catch (err) {
      toast(errText(err), true);
      if (btn) { btn.disabled = false; btn.textContent = 'إرسال الدفعة'; }
    }
  }

  function openRejectSheet(gid) {
    openSheet(
      '<div class="sheet-grip"></div>' +
      '<h2>رفض الدفعة</h2>' +
      '<p class="sheet-sub">الرفض بيمشي على كل طلبات الدفعة دي، والسبب هيوصل لولي الأمر في الإشعارات.</p>' +
      '<form id="rejectForm" data-gid="' + esc(gid) + '" novalidate>' +
        '<div class="field"><label>سبب الرفض</label>' +
          '<textarea class="textarea" name="reason" maxlength="200" placeholder="مثال: الصورة مش واضحة، أو المبلغ مش مطابق"></textarea></div>' +
        '<div class="sheet-actions">' +
          '<button class="btn btn--danger" type="submit">رفض وإبلاغ ولي الأمر</button>' +
          '<button class="btn btn--ghost" type="button" data-act="close-sheet">إلغاء</button>' +
        '</div>' +
      '</form>'
    );
  }

  function openLedgerSheet() {
    let list = coll(state.students).sort(byName);
    /* لو فاتح ولي أمر معيّن: ولاده أول القائمة، وأولهم مختار */
    let pick = list.length ? list[0].id : '';
    if (state.ledgerFam) {
      const mine = list.filter(s => ledgerFamKey(s) === state.ledgerFam);
      if (mine.length) {
        list = mine.concat(list.filter(s => ledgerFamKey(s) !== state.ledgerFam));
        pick = mine[0].id;
      }
    }
    openSheet(
      '<div class="sheet-grip"></div>' +
      '<h2>إضافة أو خصم</h2>' +
      '<p class="sheet-sub">حركة على حساب الطالب، منفصلة عن الاشتراك الشهري.</p>' +
      '<form id="ledgerForm" novalidate>' +
        '<div class="field"><label>الطالب</label>' +
          '<select class="input" name="sid">' +
            list.map(s => '<option value="' + esc(s.id) + '"' + (s.id === pick ? ' selected' : '') + '>' + esc(s.name) + (s.grade ? ' · ' + esc(s.grade) : '') + '</option>').join('') +
          '</select></div>' +
        '<div class="field"><label>نوع الحركة</label>' +
          '<div class="a-chips a-chips--kind" id="ledgerKind">' +
            '<button class="a-chip' + ((state.ledgerKind || 'add') === 'add' ? ' on' : '') + '" type="button" data-act="ledger-kind" data-id="add">إضافة</button>' +
            '<button class="a-chip' + ((state.ledgerKind || 'add') === 'deduct' ? ' on' : '') + '" type="button" data-act="ledger-kind" data-id="deduct">خصم</button>' +
          '</div></div>' +
        '<div class="field"><label>المبلغ (ج.م)</label>' +
          '<input class="input" name="amount" inputmode="decimal" min="0" dir="ltr" placeholder="50"></div>' +
        '<p class="hint">اكتب المبلغ موجب دايماً، واختار «إضافة» أو «خصم» فوق — الإشارة بتيجي من النوع.</p>' +
        '<div class="field"><label>السبب</label>' +
          '<input class="input" name="reason" maxlength="200" placeholder="مثال: مصروفات رحلة"></div>' +
        '<div class="sheet-actions">' +
          '<button class="btn btn--primary" type="submit">حفظ الحركة</button>' +
          '<button class="btn btn--ghost" type="button" data-act="close-sheet">إلغاء</button>' +
        '</div>' +
      '</form>'
    );
  }

  function openFeeSheet(sid) {
    const st = (state.students || {})[sid] || {};
    openSheet(
      '<div class="sheet-grip"></div>' +
      '<h2>قيمة اشتراك ' + esc(st.name || '') + '</h2>' +
      '<p class="sheet-sub">القيمة دي خاصة بالطالب. لو سيبتها فاضية، هياخد القيمة الافتراضية ' + esc(feeOf({})) + ' ج.م.</p>' +
      '<form id="feeForm" data-sid="' + esc(sid) + '" novalidate>' +
        '<div class="field"><label>قيمة الاشتراك الشهري (ج.م)</label>' +
          '<input class="input" name="fee" inputmode="decimal" dir="ltr" value="' + esc(hasOwnFee(st) ? st.fee : '') + '" placeholder="' + esc(feeOf({})) + '"></div>' +
        '<div class="sheet-actions">' +
          '<button class="btn btn--primary" type="submit">حفظ</button>' +
          '<button class="btn btn--ghost" type="button" data-act="close-sheet">إلغاء</button>' +
        '</div>' +
      '</form>'
    );
  }

  function viewPaySubs() {
    if (!state.students) return '<div class="skeleton"></div>';
    const all = coll(state.students);
    const paid = all.filter(s => currentMonthPaid(s));
    const unpaid = all.filter(s => !currentMonthPaid(s));
    const fee = Number((((state.settings || {}).subscription) || {}).amount || 0);
    const payInfo = s => {
      const mk = monthKey();
      const p = (s.payments || {})[mk];
      const amount = Number((p && p.amount != null ? p.amount : fee) || 0);
      const at = p && p.at ? fmtDay(p.at) : '';
      /* السعر بيتطبع مرة واحدة في السطر اللي تحت — هنا التاريخ بس */
      return at ? at : '';
    };
    const rows = unpaid.concat(paid).sort((a, b) => 0).map(s => {
      const k = subStateOf(s, !!pendingReq(s.id));
      const meta = SUB_STATES[k];
      return '<li class="card row row--pay">' +
        '<div class="avatar avatar--sm">' + esc(initial(s.name)) + '</div>' +
        '<div class="grow"><div class="name nowrap">' + esc(s.name) + '</div>' +
          '<div class="sub nowrap">' + esc(payInfo(s) || s.parentName || storedParentName(s) || '—') + '</div>' +
          '<div class="sub nowrap">' + esc(feeOf(s)) + ' ج.م' +
            (hasOwnFee(s) ? '' : ' · افتراضي') + (currentMonthPaid(s) ? '' : ' · مستحق') + '</div></div>' +
        '<span class="chip ' + meta.cls + '">' + esc(meta.label) + '</span>' +
        '<label class="switch"><input type="checkbox" data-act="pay-toggle" data-id="' + s.id + '"' + (currentMonthPaid(s) ? ' checked' : '') + '><span></span></label>' +
      '</li>';
    }).join('');

    return '<div class="stack">' +
      '<div class="stats">' +
        '<div class="stat card stat--ok"><b>' + paid.length + '</b><span>مدفوع</span></div>' +
        '<div class="stat card stat--warn"><b>' + unpaid.length + '</b><span>لم يُدفع</span></div>' +
        '<div class="stat card"><b>' + all.length + '</b><span>الإجمالي</span></div>' +
      '</div>' +
      '<p class="hint">شهر&nbsp;<b>' + esc(monthLabel(monthKey())) + '</b> — دوس على المفتاح لتسجيل الدفع. كل تغيير بيتسجل في سجل المدفوعات عند ولي الأمر، وبيوصل له إشعار.</p>' +
      (all.length ? '<ul class="list">' + rows + '</ul>'
        : '<div class="card empty"><div class="ico">' + I.cash + '</div><b>مفيش طلاب لسه</b><p>ضيف طلاب من تاب الطلاب الأول.</p></div>') +
      '</div>';
  }

  function viewAnnAdmin() {
    /* المشرف بيشوف الإعلانات بس: النشر والحذف والتثبيت للمالك لحد ما يتقرر غير كده،
       والقواعد بترفض كتابة المشرف على announcements، فمينفعش نوريه خانة نشر ميتة. */
    const canEdit = !!state.canManage;
    const q = state.qAnnAdmin || '';
    const nq = MH.normName(q);
    let list = sortByAtDesc(coll(state.anns));
    if (nq) list = list.filter(a => MH.normName(a.text).indexOf(nq) >= 0);

    const items = list.map(a =>
      '<li class="card ann' + (a.important ? ' ann--imp' : '') + '">' +
        (canEdit ? '<div class="ann-tools">' +
          '<button class="icon-btn icon-btn--xs' + (a.pinned ? ' on' : '') + '" data-act="ann-pin" data-id="' + a.id + '" title="' + (a.pinned ? 'إلغاء التثبيت' : 'تثبيت في الأعلى') + '">' + I.pin + '</button>' +
          '<button class="icon-btn icon-btn--xs' + (a.important ? ' on' : '') + '" data-act="ann-imp" data-id="' + a.id + '" title="إعلان مهم">' + I.alert + '</button>' +
          '<button class="icon-btn icon-btn--xs" data-act="ann-del" data-id="' + a.id + '" title="حذف">' + I.trash + '</button>' +
        '</div>' : '') +
        (a.pinned ? '<span class="pin-badge">' + I.pin + ' مثبّت</span>' : '') +
        annInner(a) +
      '</li>').join('');

    return '<div class="stack">' +
      (canEdit
        ? '<form class="card composer" id="annForm">' +
            '<textarea class="textarea" name="text" placeholder="اكتب إعلان لكل أولياء الأمور…" maxlength="2000"></textarea>' +
            '<div class="composer-row">' +
              '<label class="btn btn--ghost btn--sm attach-btn">' + I.image + ' صورة' +
                '<input type="file" accept="image/*" id="annImg" hidden></label>' +
              '<label class="chk"><input type="checkbox" name="important"><span>إعلان مهم</span></label>' +
              '<button class="btn btn--primary btn--sm" type="submit">نشر</button>' +
            '</div>' +
            attachPill('ann') +
          '</form>'
        : '<p class="hint">الإعلانات بيكتبها المالك. إنت بتشوفها هنا للقراءة بس.</p>') +
      '<div class="card searchbar">' + I.search +
        '<input id="qAnnAdmin" placeholder="ابحث في الإعلانات" value="' + esc(q) + '" autocomplete="off">' +
        '<span class="chip chip--mute">' + list.length + '</span>' +
      '</div>' +
      (list.length ? '<ul class="feed">' + items + '</ul>'
        : '<div class="card empty"><div class="ico">' + I.megaphone + '</div><b>' + (nq ? 'مفيش نتايج' : 'مفيش إعلانات لسه') + '</b><p>' + (nq ? 'جرب كلمة تانية.' : (canEdit ? 'اكتب أول إعلان فوق.' : 'أول ما المالك ينشر إعلان هتلاقيه هنا.')) + '</p></div>') +
      '</div>';
  }

  function viewChatList() {
    if (!state.students) return '<div class="skeleton"></div>';
    /* صف واحد لكل ولي أمر: الأخوات كلهم في محادثة واحدة */
    const rows = famGroups().map(g => {
      const meta = chatMeta(g.fam);
      const last = meta.last;
      const sub = last
        ? (last.from === 'admin' ? 'أنت: ' : '') + String(last.text || '').replace(/\s+/g, ' ')
        : 'ابدأ محادثة';
      const kids = famChildNames(g);
      return { g: g, meta: meta, sub: sub, kids: kids, pname: famParentName(g), at: last ? last.at : 0 };
    }).sort((a, b) => {
      if (a.meta.unread !== b.meta.unread) return b.meta.unread - a.meta.unread;
      if (a.at !== b.at) return b.at - a.at;
      return String(a.meta.title).localeCompare(String(b.meta.title), 'ar');
    });

    const items = rows.map(r =>
      '<li class="card row row--tap" data-act="chat-open" data-id="' + esc(r.g.fam) + '">' +
        '<div class="avatar">' + esc(initial(r.meta.title)) + '</div>' +
        '<div class="grow">' +
          '<div class="row-top"><div class="name nowrap">' + esc(r.meta.title) + '</div>' +
            (r.at ? '<span class="when">' + esc(shortWhen(r.at)) + '</span>' : '') + '</div>' +
          (r.pname
            ? '<div class="sub nowrap">ولي أمر ' + esc(r.pname) + '</div>'
            : '') +
          (r.kids.length === 0
            ? '<div class="sub nowrap">مفيش طلاب مسجلين — المحادثة محفوظة</div>'
            : '') +
          '<div class="sub nowrap">' + esc(r.sub) + '</div>' +
        '</div>' +
        (r.meta.unread ? '<span class="badge">' + r.meta.unread + '</span>' : '') +
      '</li>').join('');

    return '<div class="stack">' +
      '<div class="notice">' + I.chat + '<span>لكل ولي أمر محادثة واحدة لكل أولاده على نفس الرقم، ومحادثة ولي أمر تانية مش بتظهر له. فريق الإدارة، يعني المالك والمشرفين اللي معاهم صلاحية، بيشوفوا كل المحادثات من صندوق الإدارة.</span></div>' +
      pinnedConvs() +
      '<div class="sect-head"><b>محادثات أولياء الأمور</b>' +
        (rows.length ? '<span class="chip chip--mute">' + rows.length + '</span>' : '') + '</div>' +
      (rows.length ? '<ul class="list">' + items + '</ul>'
        : '<div class="card empty"><div class="ico">' + I.chat + '</div><b>مفيش أولياء أمور لسه</b><p>ضيف طالب الأول.</p></div>') +
      '</div>';
  }

  /* ---------------- المحادثتان المثبتتان ----------------
     جروب الإدارة: المالك والمشرفين النشطين بس. القواعد بتمنع ولي الأمر من
     قراءته (adminGroup .read بيسأل عن المالك أو مشرف نشط)، والصف ده مش
     بيترسم لولي الأمر أصلاً.
     جروب الإعلانات: لكل اللي بيشوف الإعلانات — المالك والمشرفين وأولياء الأمور.
     بيقرا نفس node الإعلانات، فالإعلان الجديد بيظهر فيه على طول. */
  function pinnedRow(act, icon, name, sub, when) {
    return '<li class="card row row--tap row--pin" data-act="' + act + '">' +
        '<div class="avatar avatar--pin">' + icon + '</div>' +
        '<div class="grow">' +
          '<div class="row-top"><div class="name nowrap">' + esc(name) + '</div>' +
            (when ? '<span class="when">' + esc(when) + '</span>' : '') + '</div>' +
          '<div class="sub nowrap">' + esc(sub) + '</div>' +
        '</div>' +
      '</li>';
  }

  /* نفس الصفين دايماً، حتى لو فاضيين، وحتى لو مفيش ولا محادثة ولي أمر */
  function pinnedConvs() {
    const grpLast = sortByAtDesc(coll(state.adminGroup))[0] || null;
    const anns = sortByAtDesc(coll(state.anns));
    const annLast = anns[0] || null;

    const grpSub = grpLast
      ? String(grpLast.byName || 'الإدارة') + ': ' + String(grpLast.text || '').replace(/\s+/g, ' ')
      : 'بينك وبين المشرفين بس — أولياء الأمور مش بيشوفوه';
    const annSub = annLast
      ? annAuthor(annLast) + ': ' + String(annLast.text || 'إعلان بصورة').replace(/\s+/g, ' ')
      : 'إعلانات المدرسة لكل أولياء الأمور — مفيش إعلانات لسه';

    return '<div class="pin-block">' +
        '<div class="pin-lbl">' + I.pin + ' مثبّت في الأعلى</div>' +
        '<ul class="list">' +
          pinnedRow('group-open', I.lock, 'جروب الإدارة', grpSub, grpLast ? shortWhen(grpLast.at) : '') +
          pinnedRow('anngroup-open', I.megaphone, 'جروب الإعلانات', annSub, annLast ? shortWhen(annLast.at) : '') +
        '</ul>' +
      '</div>';
  }

  /* جروب الإعلانات في شكل محادثة: نفس إعلانات المدرسة، الأحدث فوق،
     وكل إعلان رسالة من صاحبه (أو «الإدارة»). للقراءة بس — النشر من تاب الإعلانات. */
  function viewAnnGroup(backAct, backId) {
    const all = sortByAtDesc(coll(state.anns));   /* الأحدث الأول */
    const bubbles = all.length
      ? all.map(a =>
          '<div class="bubble bubble--them bubble--ann">' +
            '<span class="bubble-name">' + esc(annAuthor(a)) + '</span>' +
            (a.important ? '<span class="urgent-tag">إعلان مهم</span>' : '') +
            (a.text ? '<span class="bubble-text">' + esc(a.text) + '</span>' : '') +
            (a.img && a.img.path ? imgChip(a.img.path) : '') +
            '<span class="t">' + esc(fmtWhen(a.at)) + '</span>' +
          '</div>').join('')
      : '<div class="bubble bubble--system">مفيش إعلانات لسه. أول ما الإدارة تنشر حاجة هتلاقيها هنا.</div>';

    const adminView = !!(state.auth && state.auth.role === 'admin');
    const foot = adminView
      ? '<div class="ann-group-foot"><span>للنشر، انشر إعلان من تاب الإعلانات.</span>' +
          '<button class="btn btn--ghost btn--sm" data-act="tab" data-id="ann">' + I.megaphone + ' الإعلانات</button></div>'
      : '<div class="ann-group-foot"><span>الجروب للقراءة فقط. أي استفسار ابعته للإدارة.</span>' +
          '<button class="btn btn--ghost btn--sm" data-act="ptab" data-id="chat">' + I.chat + ' كلّم الإدارة</button></div>';

    return '<div class="thread">' +
      '<div class="thread-head">' +
        '<button class="icon-btn" data-act="' + backAct + '" data-id="' + esc(backId || '') + '" title="رجوع">' + I.back + '</button>' +
        '<div class="avatar avatar--sm">' + I.megaphone + '</div>' +
        '<div class="grow"><div class="name">جروب الإعلانات</div>' +
          '<div class="sub">إعلانات المدرسة — الأحدث فوق</div></div>' +
      '</div>' +
      '<div class="chat-wrap chat-wrap--ann">' +
        '<div class="bubbles">' + bubbles + '</div>' +
        foot +
      '</div>' +
    '</div>';
  }

  /* شريط مثبت في تاب المحادثات عند ولي الأمر: جروب الإعلانات بس.
     جروب الإدارة مش بيترسم لولي الأمر خالص. */
  function parentPinStrip() {
    const anns = sortByAtDesc(coll(state.anns));
    const last = anns[0] || null;
    const seen = state.annSeen || 0;
    const unread = anns.filter(a => (a.at || 0) > seen).length;
    const sub = last
      ? annAuthor(last) + ': ' + String(last.text || 'إعلان بصورة').replace(/\s+/g, ' ')
      : 'مفيش إعلانات لسه';
    return '<button type="button" class="pin-strip" data-act="pview" data-id="anngroup">' +
        '<span class="pin-strip-ico">' + I.megaphone + '</span>' +
        '<span class="pin-strip-t"><b>جروب الإعلانات</b><span>' + esc(sub) + '</span></span>' +
        (unread
          ? '<span class="badge">' + (unread > 9 ? '9+' : unread) + '</span>'
          : '<span class="pin-strip-tag">' + I.pin + ' مثبّت</span>') +
      '</button>';
  }

  /* ---------------- photos in the admin group ----------------
     Stored under media/adminGroup, not media/group: media/group holds the
     announcement photos, which parents are allowed to read. Images load after
     the render and are cached so a re-render does not refetch them. */
  const mediaCache = {};

  function msgImage(img) {
    const path = String((img && img.path) || '');
    if (!path) return '';
    const data = mediaCache[path];
    return '<button type="button" class="msg-img" data-act="img-open" data-path="' + esc(path) + '"' +
      (data ? '' : ' data-need="1"') + ' title="افتح الصورة">' +
      (data ? '<img src="' + esc(data) + '" alt="صورة">' : '<span class="msg-img-ph">' + I.image + '</span>') +
      '</button>';
  }

  function paintImage(n, data) {
    if (!n || !data || n.querySelector('img')) return;
    const ph = n.querySelector('.msg-img-ph');
    if (ph) ph.remove();
    const im = document.createElement('img');
    im.src = data;
    im.alt = 'صورة';
    n.appendChild(im);
  }

  async function hydrateGroupImages() {
    const nodes = Array.prototype.slice.call(document.querySelectorAll('.msg-img[data-need]'));
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const path = n.getAttribute('data-path');
      if (!path) continue;
      if (mediaCache[path]) { paintImage(n, mediaCache[path]); n.removeAttribute('data-need'); continue; }
      n.removeAttribute('data-need');
      try {
        const data = await state.backend.getMedia(path);
        if (data) { mediaCache[path] = data; paintImage(n, data); }
        else { n.classList.add('msg-img--missing'); }
      } catch (e) { n.classList.add('msg-img--missing'); }
    }
    /* a loaded photo makes the thread taller, so pin the view to the newest message again */
    scrollBottom();
  }

  function openGroupImgSheet() {
    openSheet(
      '<div class="sheet-grip"></div>' +
      '<h2>إرسال صورة</h2>' +
      '<p class="hint">الصورة بتتصغّر وبتتضغط قبل ما تتبعت، وبتظهر في الجروب مع الرسايل.</p>' +
      '<div class="sheet-actions">' +
        '<button class="btn btn--ghost btn--block" type="button" data-act="group-img-pick">' + I.image + ' اختار صورة من الجهاز</button>' +
        '<button class="btn btn--primary btn--block" type="button" data-act="group-img-cam">' + I.camera + ' صوّر دلوقتي</button>' +
        '<button class="btn btn--ghost btn--block" type="button" data-act="close-sheet">إلغاء</button>' +
      '</div>'
    );
  }

  function viewAdminGroup() {
    const msgs = sortByAtDesc(coll(state.adminGroup)).reverse();
    const me = (state.auth && state.auth.uid) || '';
    return '<div class="thread">' +
      '<div class="thread-head">' +
        '<button class="icon-btn" data-act="group-back" title="رجوع">' + I.back + '</button>' +
        '<div class="avatar avatar--sm">' + I.lock + '</div>' +
        '<div class="grow"><div class="name">جروب الإدارة</div>' +
          '<div class="sub">المالك والمشرفين بس — أولياء الأمور مش بيشوفوه</div></div>' +
      '</div>' +
      '<div class="chat-wrap">' +
        '<div class="bubbles">' +
          (msgs.length ? msgs.map(m => {
            const mine = m.byUid === me;
            return '<div class="bubble ' + (mine ? 'bubble--me' : 'bubble--them') + '">' +
              (mine ? '' : '<span class="bubble-name">' + esc(m.byName || 'الإدارة') + '</span>') +
              (m.text ? '<span class="bubble-text">' + esc(m.text) + '</span>' : '') +
              (m.img && m.img.path ? msgImage(m.img) : '') +
              '<span class="t">' + esc(fmtTime(m.at)) + '</span>' +
            '</div>';
          }).join('')
            : '<div class="bubble bubble--system">لسه مفيش كلام. أي حاجة بينك وبين المشرفين اكتبها هنا، وتقدر تبعت صورة كمان.</div>') +
        '</div>' +
        attachPill('group') +
        '<form class="chat-form" id="groupForm">' +
          '<button type="button" class="attach-btn attach-btn--ico" data-act="group-img" title="صورة أو تصوير">' + I.image + '</button>' +
          '<input class="input" name="text" placeholder="اكتب للمشرفين…" autocomplete="off" maxlength="2000">' +
          '<button class="send-btn" type="submit" title="إرسال">' + I.send + '</button>' +
        '</form>' +
        '<input type="file" accept="image/*" id="groupImgPick" hidden>' +
        '<input type="file" accept="image/*" id="groupImgCam" capture="environment" hidden>' +
      '</div>' +
    '</div>';
  }

  function msgState(m) {
    if (m.read) return 'تمت القراءة';
    if (m.delivered) return 'تم الاستلام';
    return 'تم الإرسال';
  }

  /* اسم المشرف التاني في المحادثة المشتركة — رسايَ أنا تفضل من غير اسم */
  function adminMsgAuthor(m) {
    const me = (state.auth && state.auth.uid) || '';
    const uid = String((m && m.byUid) || '');
    if (!uid || !me || uid === me) return '';
    const rec = (state.admins || {})[uid] || null;
    const nm = (rec && String(rec.name || '').trim()) || String((m && m.byName) || '').trim();
    return nm;
  }

  function bubbleHtml(m, meFrom, who, showChild) {
    const mine = m.from === meFrom;
    const whoName = who ? String(who).trim() : '';
    const kid = (showChild && m && m.child) ? String(m.child) : '';
    return '<div class="bubble ' + (mine ? 'bubble--me' : 'bubble--them') + '">' +
      (whoName ? '<span class="bubble-name">' + esc(whoName) + '</span>' : '') +
      (kid ? '<span class="bubble-tag">' + esc(kid) + '</span>' : '') +
      (m.urgent ? '<span class="urgent-tag">بلاغ عاجل</span>' : '') +
      (m.text ? '<span class="bubble-text">' + esc(m.text) + '</span>' : '') +
      (m.img && m.img.path ? imgChip(m.img.path) : '') +
      '<span class="t">' + esc(fmtTime(m.at)) + (mine ? ' · ' + esc(msgState(m)) : '') + '</span>' +
    '</div>';
  }

  /* ---------------- محادثات العائلة ----------------
     المحادثة مفتاحها رقم ولي الأمر بعد التطبيع، مش الطالب:
     أخ وأخته على نفس الرقم = محادثة واحدة، وحذف طالب مش بيأثر على الشات. */
  function famOf(st) { return MH.normPhone((st && (st.family || st.parentPhone)) || ''); }

  /* اسم ولي الأمر المحفوظ في محادثة العائلة — بيفضل موجود حتى لو سجل الطالب اتشال */
  function storedParentName(st) {
    const fam = famOf(st);
    const meta = fam ? (((state.chats || {})[fam] || {}).meta || null) : null;
    return String((meta && meta.parentName) || '').trim();
  }

  function famGroups() {
    const out = {};
    const chats = state.chats || {};
    /* المالك والمشرف عندهم state.students، وولي الأمر عنده state.studentsMap (ولاده) */
    coll(state.students || state.studentsMap).forEach(st => {
      const fam = famOf(st);
      if (!fam) return;
      if (!out[fam]) out[fam] = { fam: fam, students: [], meta: (chats[fam] || {}).meta || null };
      out[fam].students.push(st);
    });
    /* محادثة عائلة اتحذف كل طلابها: المفتاح رقم، فبتفضل معروفة وتتقرا من غير طلاب */
    Object.keys(chats).forEach(fam => {
      if (out[fam] || !/^0[0-9]{8,}$/.test(fam)) return;
      out[fam] = { fam: fam, students: [], meta: (chats[fam] || {}).meta || null };
    });
    return Object.keys(out).map(k => out[k]);
  }

  function famGroupOf(fam) {
    return famGroups().filter(g => g.fam === fam)[0] ||
      { fam: fam, students: [], meta: ((state.chats || {})[fam] || {}).meta || null };
  }

  /* أرقام عربية للعرض */
  function arNum(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }

  function famParentName(g) {
    const kids = g.students || [];
    const named = kids.filter(s => String(s.parentName || '').trim())[0];
    return String(((named && named.parentName) || (g.meta && g.meta.parentName) || '')).trim();
  }

  /* اسم المحادثة = اسم الطالب مش اسم ولي الأمر.
     أكتر من طالب على نفس الرقم: اسم أول طالب + عدد الباقي. */
  function famTitle(g) {
    const kids = g.students || [];
    const names = kids.map(s => String(s.name || '').trim()).filter(Boolean);
    if (names.length === 1) return names[0];
    if (names.length > 1) return names[0] + ' +' + arNum(names.length - 1);
    const pn = famParentName(g);
    if (pn) return pn;
    return 'ولي أمر ' + String((g.meta && g.meta.phone) || g.fam || '');
  }

  function famChildNames(g) { return (g.students || []).map(s => String(s.name || '').trim()).filter(Boolean); }

  function famSubtitle(g) {
    const names = famChildNames(g);
    if (names.length > 1) return 'ولي أمر ' + names.join('، ');
    if (names.length === 1) return 'ولي أمر ' + names[0];
    return 'مفيش طلاب مسجلين — المحادثة محفوظة';
  }

  function famPhone(g) {
    const kids = g.students || [];
    return (kids[0] && kids[0].parentPhone) || (g.meta && g.meta.phone) || g.fam || '';
  }

  function chatMeta(fam) {
    const g = famGroupOf(fam);
    const box = ((state.chats || {})[fam] || {}).messages || {};
    const list = sortByAtDesc(coll(box));
    const last = list[0] || null;
    const seen = (state.chatSeen || {})[fam] || 0;
    let unread = 0;
    Object.keys(box).forEach(mid => {
      const m = box[mid];
      if (m && m.from === 'parent' && (m.at || 0) > seen) unread++;
    });
    return {
      fam: fam,
      group: g,
      students: g.students || [],
      title: famTitle(g),
      subtitle: famSubtitle(g),
      unread: unread,
      last: last
    };
  }

  /* الطالب اللي الرسالة عنه: بنختار اللي في آخر رسالة، وإلا أول طالب في العائلة */
  function chatChildOf(fam, msgs) {
    const meta = chatMeta(fam);
    const kids = meta.students || [];
    if (state.chatChild && kids.filter(k => k.id === state.chatChild).length) return state.chatChild;
    const last = sortByAtDesc(coll(msgs || {})).filter(m => m && m.sid)[0];
    if (last && kids.filter(k => k.id === last.sid).length) return last.sid;
    return kids.length ? kids[0].id : '';
  }

  function childNameOf(fam, sid) {
    const st = (state.students || {})[sid] || (state.studentsMap || {})[sid];
    return st ? String(st.name || '') : '';
  }

  function viewAdminThread(fam) {
    const meta = chatMeta(fam);
    const msgs = sortByAtDesc(coll(((state.chats || {})[fam] || {}).messages)).reverse();
    const phone = famPhone(meta.group);
    const kids = meta.students || [];
    const child = kids.length > 1 ? chatChildOf(fam, ((state.chats || {})[fam] || {}).messages) : '';
    const chips = CANNED_REPLIES.map(q =>
      '<button type="button" class="chip-btn" data-act="fill-chat" data-text="' + esc(q) + '">' + esc(q) + '</button>').join('');
    /* المحادثة للعائلة، والرسالة بتفضل معروف هي عن أنهي طالب */
    const kidChips = kids.length > 1
      ? '<div class="quick-chips kid-chips">' + kids.map(k =>
          '<button type="button" class="chip-btn' + (k.id === child ? ' on' : '') + '" data-act="chat-child" data-id="' + esc(k.id) + '">' +
            'عن: ' + esc(String(k.name || '').split(/\s+/)[0]) + '</button>').join('') + '</div>'
      : '';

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
          (msgs.length ? msgs.map(m => bubbleHtml(m, 'admin', m.from === 'admin' ? adminMsgAuthor(m) : '', kids.length > 1)).join('')
            : '<div class="bubble bubble--system">ابدأ المحادثة مع ' + esc(meta.title) + '</div>') +
        '</div>' +
        kidChips +
        '<div class="quick-chips">' + chips + '</div>' +
        '<form class="chat-form" id="chatForm" data-fam="' + esc(fam) + '">' +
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
      /* إشعارات الرحلة اتشالت من الواجهة مع الرحلات — السجلات نفسها في القاعدة زي ما هي */
      if (n && n.type === 'trip') return;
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

    /* تذكير السداد — محسوب على الجهاز، مفيش سيرفر بيبعته.
       الميعاد من payDeadline: آخر يوم PAY_LAST_DAY من الشهر المستحق، مش تاريخ التجديد. */
    const sub = (state.settings && state.settings.subscription) || {};
    if (sub.renewalDay && st && !currentMonthPaid(st)) {
      const owedKey = monthKey();
      const due = payDeadline(owedKey);
      const from = due.getTime() - 5 * 86400000;
      if (Date.now() >= from) {
        out.push({
          id: 'renewal:' + owedKey,
          type: 'renewal',
          at: from,
          read: false,
          text: 'اشتراك شهر ' + monthLabel(owedKey) + ' مستحق. آخر ميعاد للسداد ' + fmtDay(due.getTime()) + '.',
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
    applyTheme();
    const st = (state.auth && state.auth.student) || {};
    const sid = state.auth && state.auth.sid;
    const unread = parentUnread();

    let body;
    if (state.pview === 'anngroup') body = viewAnnGroup('pview', '');
    else if (state.pview === 'notif') body = viewParentNotif(st);
    else if (state.pview === 'schedule') body = viewParentSchedule();
    else if (state.pview === 'sub') body = viewParentSub(st);
    else if (state.pview === 'kids') body = viewParentKids(st);
    else if (state.pview === 'backup' && BK) body = BK.html(bkCtx());
    else if (state.parentTab === 'chat') body = parentPinStrip() + viewParentChat(state.chatFam || famOf(st));
    else if (state.parentTab === 'group') body = viewParentGroup(st);
    else if (state.parentTab === 'me') body = viewParentMe(st, sid);
    else body = viewParentHome(st);

    const green = state.parentTab === 'home' && !state.pview;
    appEl.innerHTML =
      '<header class="lx-top"><div class="lx-top-in">' +
        '<img class="lx-top-logo" src="./logo-mark.png" alt="">' +
        '<div class="grow"><div class="lx-top-name">ثروت كار</div>' +
          '<div class="lx-top-sub">ولي الأمر</div></div>' +
        '<button class="lx-ico" data-act="pview" data-id="notif" title="الإشعارات">' + I.bell +
          (unread ? '<span class="lx-dot">' + (unread > 9 ? '9+' : unread) + '</span>' : '') + '</button>' +
        '<button class="lx-ava" data-act="ptab" data-id="me" title="حسابي">' + esc(initial(st.name)) + '</button>' +
      '</div></header>' +
      '<div class="shell shell--tabbar"><main>' + body + '</main></div>' +
      bottomNav(unread);

    if (state.parentTab === 'chat' && !state.pview) {
      markIncoming(state.chatFam || famOf(st), state.parentMsgs, 'admin', true);
      scrollBottom();
    }
    if (state.parentTab === 'group' && !state.pview) maybeMarkAnnSeen();
  }

  /* عدد التابات في النافبار قيمة واحدة — التصميم بيتبني عليها */
  const NAV_TABS = 4;
  function bottomNav(unread) {
    const all = [
      { id: 'home', label: 'الرئيسية', icon: LXI.home, act: 'ptab' },
      { id: 'chat', label: 'المحادثات', icon: LXI.chat, act: 'ptab' },
      { id: 'kids', label: 'أبنائي', icon: LXI.kids, act: 'pview' },
      { id: 'me', label: 'حسابي', icon: LXI.user, act: 'ptab' }
    ];
    const items = all.slice(0, NAV_TABS);
    return '<div class="lx-nav-bg"></div><nav class="lx-nav">' + items.map(t => {
      const on = t.act === 'pview'
        ? (state.pview === t.id)
        : ((state.parentTab === t.id && !state.pview) ||
           (t.id === 'home' && (state.pview === 'sub' || state.pview === 'notif' || state.pview === 'schedule' || state.pview === 'anngroup')));
      return '<button class="lx-nav-b' + (on ? ' on' : '') + '" data-act="' + t.act + '" data-id="' + t.id + '">' +
        '<span class="lx-nav-i">' + t.icon + '</span>' +
        '<span class="lx-nav-l">' + t.label + '</span>' +
        (t.id === 'chat' && unread ? '<span class="lx-nav-dot">' + (unread > 9 ? '9+' : unread) + '</span>' : '') +
      '</button>';
    }).join('') + '</nav>';
  }

  function backRow(title) {
    return '<div class="subhead">' +
      '<button class="icon-btn" data-act="pview" data-id="" title="رجوع">' + I.back + '</button>' +
      '<h2>' + esc(title) + '</h2></div>';
  }


  function renewAt(sub) {
    let r = nextRenewal((sub && sub.renewalDay) || 1);
    if (r.getTime() <= Date.now() + 3600000) { r = new Date(r.getTime()); r.setMonth(r.getMonth() + 1); }
    return r;
  }
  function daysToRenew(sub) {
    try { return Math.max(0, Math.ceil((renewAt(sub).getTime() - Date.now()) / 86400000)); }
    catch (e) { return 0; }
  }

  function viewParentHome(st) {
    /* الرئيسية لولي الأمر: الإعلانات، حالة دفع الشهر، ودخول مباشر للمحادثة. */
    const anns = sortByAtDesc(coll(state.anns));
    const seen = state.annSeen || 0;
    const annUnread = anns.filter(a => (a.at || 0) > seen).length;
    const top = anns.slice(0, 3);
    const paidNow = currentMonthPaid(st);
    const cur = monthKey();
    const stKey = monthStateOf(st);
    const stLabel = SUB_STATES[stKey].label;
    const stActive = st.active !== false;
    const pay = (st.payments && st.payments[cur]) || null;
    const amount = pay && pay.amount != null ? Number(pay.amount) : null;
    const meta = chatMeta(state.chatFam || famOf(st));
    const chatUnread = meta.unread || 0;

    const annHtml = top.length
      ? '<ul class="list">' + top.map(a =>
          '<li class="card ann' + (a.important ? ' ann--imp' : '') + '">' + annInner(a) + '</li>').join('') + '</ul>'
      : '<div class="card empty"><div class="ico">' + I.megaphone + '</div><b>مفيش إعلانات لسه</b>' +
        '<p>أول ما الإدارة تنشر حاجة هتلاقيها هنا.</p></div>';

    const subCfg = ((state.settings || {}).subscription) || {};
    const subAmount = Number(subCfg.amount || 0);
    const showAmount = amount != null ? amount : subAmount;
    const sub = subCfg;
    const renew = renewAt(subCfg);
    /* لو الشهر الحالي مش مدفوع، الكارت يعرض الشهر اللي عليه وميعاده — مش التجديد الجاي */
    const owesMonth = stKey === 'unpaid' || stKey === 'late';
    const deadline = payDeadline(cur);
    const expLine = owesMonth
      ? (stKey === 'late' ? 'فات ميعاد السداد (' + fmtDay(deadline.getTime()) + ')' : 'السداد قبل ' + fmtDay(deadline.getTime()))
      : 'التجديد في ' + fmtDay(renew.getTime());
    const clockHtml = stKey === 'late'
      ? '<span class="lx-sub-clock">فات الميعاد</span>'
      : '<span class="lx-sub-clock">متبقي <b>' + (owesMonth ? daysUntil(deadline) : daysToRenew(sub)) + '</b> يومًا</span>';
    const lastAnnText = anns.length ? String(anns[0].text || '').replace(/\s+/g, ' ').slice(0, 42) : 'مفيش إعلانات لسه';
    const svc = (act, id, icon, title, sub, badge, cls) =>
      '<button class="lx-svc' + (cls ? ' lx-svc--' + cls : '') + '" data-act="' + act + '" data-id="' + esc(id) + '">' +
        (badge ? '<span class="lx-badge">' + (badge > 9 ? '9+' : badge) + '</span>' : '') +
        '<span class="lx-svc-i">' + icon + '</span>' +
        '<span class="lx-svc-t">' + esc(title) + '</span>' +
        '<span class="lx-svc-s">' + esc(sub) + '</span>' +
      '</button>';

    return '<div class="lx-home">' +
      studentSwitcher() +
      '<div class="lx-safe">' +
        '<div class="lx-safe-in">' +
          '<span class="lx-safe-shield">' + LXI.shield + '</span>' +
          '<div class="lx-safe-tx"><h3>أبناؤك في أمان<br>مع ثروت كار</h3>' +
            '<p>توصيل آمن من وإلى المدرسة</p></div>' +
        '</div>' +
        '<div class="lx-safe-art" aria-hidden="true"></div>' +
      '</div>' +
      '<div class="lx-sec">' +
        '<div class="lx-sec-t">الخدمات</div>' +
        '<div class="lx-grid">' +
          svc('ptab', 'chat', LXI.chat, 'المحادثات', chatUnread ? chatUnread + ' رسالة جديدة' : 'كلّم الإدارة', chatUnread, 'chat') +
          svc('pview', 'kids', LXI.kids, 'أبنائي', arStudents(Object.keys(state.studentsMap || {}).length), 0, 'kids') +
          svc('ptab', 'group', LXI.mega, 'الإعلانات', lastAnnText, annUnread, 'ann') +
          svc('pview', 'sub', LXI.card, 'الاشتراكات والمدفوعات', monthLabel(cur) + ' · ' + stLabel, 0, 'sub') +
        '</div>' +
      '</div>' +
      '<div class="lx-sec">' +
        '<div class="lx-sub">' +
          '<div class="lx-sub-top">' +
            '<span class="lx-sub-shield">' + LXI.shield + '</span>' +
            '<div class="grow">' +
              '<div class="lx-sub-name">حالة الاشتراك</div>' +
              '<div class="lx-sub-meta"><span class="' + (stKey === 'paid' ? 'lx-dot-ok' : 'lx-dot-warn') + '"></span>' + esc(stLabel) + ' · اشتراك ' + esc(monthLabel(cur)) + '</div>' +
              '<div class="lx-sub-exp">' + esc(expLine) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="lx-sub-foot">' +
            '<span class="lx-chip lx-chip--in ' + (stActive ? 'lx-chip--ok' : 'lx-chip--no') + '">' + (stActive ? 'نشط' : 'موقوف') + '</span>' +
            clockHtml +
            '<div class="lx-sub-amt">' + esc(String(showAmount)) + ' <small>ج.م</small></div>' +
            '<button class="lx-sub-btn lx-sub-btn--sm" data-act="pview" data-id="sub" aria-label="تفاصيل الاشتراك والمدفوعات"><svg class="lx-svg" viewBox="0 0 24 24"><path fill="currentColor" d="M15.4 12 8.7 5.3l1.4-1.4 8.1 8.1-8.1 8.1-1.4-1.4z"/></svg></button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* اسم ناشر الإعلان في الجروب: byName لو موجود، وإلا سجل المشرف،
     وإلا اسم اللي ناشر لو هو نفسه، وإلا «الإدارة».
     ملاحظة: أولياء الأمور مش بيقرأوا admins، فبيشوفوا «الإدارة». */
  function annAuthor(a) {
    const n1 = String((a && a.byName) || '').trim();
    if (n1) return n1;
    const uid = String((a && a.byUid) || '');
    const rec = uid ? ((state.admins || {})[uid] || null) : null;
    const n2 = rec ? String(rec.name || '').trim() : '';
    if (n2) return n2;
    if (uid && state.auth && state.auth.uid === uid) return adminName();
    return 'الإدارة';
  }

  function annInner(a) {
    return (a.important ? '<span class="imp-badge">' + I.alert + ' إعلان مهم</span>' : '') +
      '<p class="ann-text">' + esc(a.text) + '</p>' +
      (a.img && a.img.path ? imgChip(a.img.path) : '') +
      '<div class="meta"><span class="who">' + esc(annAuthor(a)) + '</span><span>·</span><span>' + esc(fmtWhen(a.at)) + '</span></div>';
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
    const p = kind === 'ann' ? state.pendingAnn : (kind === 'group' ? state.pendingGroup : state.pendingChat);
    if (!p) return '';
    return '<div class="attach-pill">' + I.image + ' صورة مرفقة · ' +
      Math.max(1, Math.round(p.size / 1024)) + ' ك.ب' +
      '<button type="button" class="attach-x" data-act="clear-img" data-kind="' + kind + '" title="شيل الصورة">' + I.close + '</button></div>';
  }

  function viewParentChat(fam) {
    const msgs = sortByAtDesc(coll(state.parentMsgs)).reverse();
    const kids = coll(state.studentsMap).sort(byName);
    const child = kids.length > 1 ? chatChildOf(fam, state.parentMsgs) : '';
    const chips = READY_QUESTIONS.map(q =>
      '<button type="button" class="chip-btn" data-act="fill-chat" data-text="' + esc(q) + '">' + esc(q) + '</button>').join('');
    /* ولي الأمر اللي عنده أكتر من طالب: بيقول الرسالة عن مين، والشات واحد */
    const kidChips = kids.length > 1
      ? '<div class="quick-chips kid-chips">' + kids.map(k =>
          '<button type="button" class="chip-btn' + (k.id === child ? ' on' : '') + '" data-act="chat-child" data-id="' + esc(k.id) + '">' +
            'عن: ' + esc(String(k.name || '').split(/\s+/)[0]) + '</button>').join('') + '</div>'
      : '';

    return '<div class="chat-wrap">' +
      '<div class="thread-head">' +
        '<div class="avatar avatar--sm">' + esc(initial('إدارة')) + '</div>' +
        '<div class="grow"><div class="name">الإدارة</div>' +
          '<div class="sub">محادثة واحدة لكل أولادك. فريق الإدارة هو اللي بيرد عليك.</div></div>' +

      '</div>' +
      '<div class="bubbles">' +
        (msgs.length ? msgs.map(m => bubbleHtml(m, 'parent', '', kids.length > 1)).join('')
          : '<div class="bubble bubble--system">اكتب رسالتك للإدارة من هنا</div>') +
      '</div>' +
      kidChips +
      '<div class="quick-chips">' + chips + '</div>' +
      '<form class="chat-form" id="chatForm" data-fam="' + esc(fam) + '">' +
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

  function viewParentKids(st) {
    const ids = Object.keys(state.studentsMap || {});
    const cur = monthKey();
    const cards = ids.map(id => {
      const s = state.studentsMap[id] || {};
      const kState = monthStateOf(s, id);
      const active = s.active !== false;
      const on = id === (state.auth && state.auth.sid);
      const line = [s.grade, s.school].filter(Boolean).map(esc).join(' • ');
      return '<div class="lx-kid' + (on ? ' on' : '') + '">' +
        '<div class="lx-kid-top">' +
          '<span class="lx-kid-med"><span>' + esc(initial(s.name)) + '</span></span>' +
          '<div class="grow lx-kid-tx"><div class="lx-kid-n">' + esc(s.name || '') + '</div>' +
            '<div class="lx-kid-g">' + (line || 'بيانات الطالب من الإدارة') + '</div>' +
            '<span class="lx-kid-pill">' + (active ? 'مفعل' : 'موقوف') + ' • ' + esc(SUB_STATES[kState].label) + '</span></div>' +
        '</div>' +
        (on ? '' : '<button class="lx-kid-btn" type="button" data-act="pick-student" data-id="' + esc(id) + '">تحويل لهذا الطالب</button>') +
      '</div>';
    }).join('');
    return '<div class="lx-kids">' +
      '<div class="lx-kids-hero">' +
        '<div class="lx-kids-art" role="img" aria-label="أبنائي — Tharwat Car — Your Child, Safely to School"></div>' +
        '<div class="lx-kids-leadline">ولي أمر • إدارة أبنائك واشتراكاتهم</div>' +
        '<div class="lx-kids-orn" role="presentation"></div>' +
      '</div>' +
      (ids.length ? '<div class="lx-kids-list">' + cards + '</div>'
        : '<div class="lx-kid"><p class="lx-kid-empty">مفيش طلاب مسجلين على حسابك.</p></div>') +
    '</div>';
  }

  function viewParentSub(st) {
    const s = state.settings || {};
    const sub = s.subscription || {};
    const cur = monthKey();
    const pay = (st.payments && st.payments[cur]) || null;
    const paidNow = currentMonthPaid(st);
    const myReqs = reqList(state.myPayReq || {}).filter(reqLive);
    const myPend = myPendingReq();
    const stateKey = monthStateOf(st);
    const stMeta = SUB_STATES[stateKey];
    const myLedger = reqList(state.myLedger || {}).filter(e => e && e.sid && Number(e.amount) > 0);
    const active = st.active !== false;
    const renew = renewAt(sub);
    const history = Object.keys(st.payments || {}).map(k => Object.assign({ key: k }, st.payments[k]))
      .sort((a, b) => String(b.key).localeCompare(String(a.key)));
    /* رقم فاتورة ثابت لكل دفعة: ترتيب الدفعات بالتاريخ تصاعديًا -> TRW-0001، TRW-0002 … */
    const payAsc = Object.keys(st.payments || {}).map(k => Object.assign({ key: k }, st.payments[k]))
      .sort((a, b) => String(a.key).localeCompare(String(b.key)));
    const invoiceOf = {};
    payAsc.forEach((p, i) => { invoiceOf[p.key] = 'TRW-' + String(i + 1).padStart(4, '0'); });
    const lastPaid = payAsc.filter(p => p && p.paid).pop() || null;
    const kidCount = Object.keys(state.studentsMap || {}).length;
    const kidTxt = kidCount === 1 ? 'ابن واحد' : (kidCount === 2 ? '2 ابن' : (kidCount <= 10 ? kidCount + ' أبناء' : kidCount + ' ابن'));
    const SIC = {
      info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 11.2v5.2"/><circle cx="12" cy="7.9" r="1.1" fill="currentColor" stroke="none"/></svg>',
      doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="5" y="3" width="14" height="18" rx="2.4"/><path d="M8.4 8h7.2M8.4 12h7.2M8.4 16h4.4"/></svg>',
      people: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="9.2" cy="8.4" r="3"/><circle cx="16.8" cy="9.4" r="2.2"/><path d="M3.6 19c.6-3.2 2.9-5 5.6-5s5 1.8 5.6 5"/><path d="M15.9 14.2c2.1.3 3.5 1.9 4 4.2"/></svg>',
      money: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2.6" y="6.6" width="18.8" height="10.8" rx="2.2"/><circle cx="12" cy="12" r="2.5"/></svg>'
    };

    const daysLeft = daysToRenew(sub);
    /* الرقم الكبير على بطاقة الاشتراك: للشهر غير المدفوع يعرض المتبقي للسداد وميعاده،
       وللمدفوع يرجع لعدد أيام الفترة. */
    const owesNow = stateKey === 'unpaid' || stateKey === 'late';
    const dl = payDeadline(cur);
    const daysBlock = stateKey === 'late'
      ? '<b>' + esc(fmtDay(dl.getTime())) + '</b><span>فات ميعاد السداد</span>'
      : owesNow
        ? '<b>' + daysUntil(dl) + '</b><span>أيام للسداد · ' + esc(fmtDay(dl.getTime())) + '</span>'
        : '<b>' + daysLeft + '</b><span>يوماً متبقياً</span>';
    return '<div class="stack lx-sub-page">' +
      '<div class="lx-sub-head"><span class="lx-sub-gear">' + LXI.gear + '</span>' +
        '<h2>الاشتراكات والمدفوعات</h2></div>' +
      '<div class="lx-sub-chip"><span class="lx-sub-chip-av">' + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="8.2" r="3.4"/><path d="M4.8 20c.9-3.9 3.7-5.9 7.2-5.9s6.3 2 7.2 5.9"/></svg>' + '</span>' +
        '<span>Tharwat Car • ولي أمر</span></div>' +
      '<div class="lx-mcard">' +
        '<span class="lx-mcard-frame"></span>' +
        '<span class="lx-mcard-corner tl"></span><span class="lx-mcard-corner br"></span>' +
        '<div class="lx-mcard-top">' +
          '<div class="lx-mcard-wm"><b>Tharwat Car</b><span>بطاقة الاشتراك</span><span>ولي أمر</span></div>' +
          '<div class="lx-mcard-badge">' + LXI.shield + '<b>' + (active ? 'اشتراك نشط' : 'اشتراك موقوف') + '</b></div>' +
        '</div>' +
        '<div class="lx-mcard-plan">اشتراك ' + esc(monthLabel(cur)) + '</div>' +
        '<div class="lx-mcard-line">آمن • موثوق • توصيل أبنائك للمدرسة</div>' +
        '<div class="lx-mcard-foot">' +
          '<div class="lx-mcard-days">' + daysBlock + '</div>' +
          '<div class="lx-mcard-exp"><span>تاريخ الانتهاء</span><b>' + esc(fmtDay(renew.getTime())) + '</b></div>' +
        '</div>' +
      '</div>' +
      '<div class="card lx-sdet">' +
        '<div class="lx-sdet-h"><span class="lx-sdet-i">' + SIC.info + '</span><h3>تفاصيل الاشتراك:</h3></div>' +
        '<div class="lx-sdet-r"><span class="lx-sdet-k">نوع الاشتراك:</span><span class="lx-sdet-ic">' + SIC.doc + '</span>' +
          '<b class="lx-sdet-v">' + esc((sub && (sub.plan || sub.name)) || 'الاشتراك الشهري') + '</b></div>' +
        '<div class="lx-sdet-r"><span class="lx-sdet-k">عدد الأبناء:</span><span class="lx-sdet-ic">' + SIC.people + '</span>' +
          '<b class="lx-sdet-v">' + esc(kidTxt) + '</b></div>' +
        '<div class="lx-sdet-r"><span class="lx-sdet-k">آخر دفعة:</span><span class="lx-sdet-ic">' + SIC.money + '</span>' +
          '<b class="lx-sdet-v">' + (lastPaid ? esc(String(lastPaid.amount || feeOf(st))) + ' ج.م · ' + esc(monthName(lastPaid.key)) : 'لسه متسددش') + '</b>' +
          (lastPaid && (lastPaid.at || st.paidAt)
            ? '<span class="lx-sdet-sub">تم السداد في ' + esc(fmtDay(lastPaid.at || st.paidAt)) + '</span>' : '') + '</div>' +
        (lastPaid
          ? '<div class="lx-sdet-f">مدفوع بتاريخ ' + esc(fmtDay(lastPaid.at || st.paidAt)) +
            ' • فاتورة #' + esc(invoiceOf[lastPaid.key]) + '</div>'
          : '<div class="lx-sdet-f">مفيش دفعات مسجلة لحد الآن</div>') +
      '</div>' +
      '<div class="lx-sub-acts">' +
        '<button class="lx-sub-b lx-sub-b--navy" type="button" data-act="lx-hist">' + SIC.doc + ' عرض الفواتير السابقة</button>' +
        '<button class="lx-sub-b lx-sub-b--gold" type="button" data-act="pay-new">' + I.renew + ' طلب تجديد الاشتراك</button>' +
      '</div>' +
      '<div class="card">' +
        '<div class="row"><div class="grow"><div class="name">شهر ' + esc(monthLabel(cur)) + '</div>' +
          '<div class="sub">' + (stateKey === 'paid'
            ? (pay && pay.at
                ? 'اتسجل الدفع ' + esc(fmtWhen(pay.at)) + (pay.by ? ' · ' + esc(pay.by) : '')
                : 'مدفوع' + (st.paidAt ? ' · ' + esc(fmtWhen(st.paidAt)) : ''))
            : stateKey === 'pending' ? 'دفعتك وصلت وفي انتظار مراجعة الإدارة'
            : stateKey === 'late' ? 'فات ميعاد السداد — ابعت الدفعة'
            : 'مفيش دفعة مسجلة للشهر ده') + '</div></div>' +
          '<span class="chip ' + stMeta.cls + '">' + esc(stMeta.label) + '</span></div>' +
        '<div class="sub-line">قيمة الاشتراك: <b>' + esc(feeOf(st)) + ' ج.م</b></div>' +
        (stateKey === 'pending' && myPend && myPend.amount != null
          ? '<div class="sub-line">المبلغ في الطلب: <b>' + esc(String(myPend.amount)) + ' ج.م</b></div>' : '') +
        (stateKey === 'unpaid' || stateKey === 'late'
          ? '<div class="sub-line">السداد من يوم ١ إلى يوم ' + esc(PAY_LAST_DAY) + ' من الشهر</div>' : '') +
        (stateKey === 'unpaid' || stateKey === 'late'
          ? '<div class="sub-line">آخر ميعاد للسداد: <b>' + esc(fmtDay(payDeadline(cur).getTime())) + '</b></div>'
          : '<div class="sub-line">التجديد: <b>' + esc(fmtDay(renew.getTime())) + '</b></div>') +
        (stateKey === 'late' ? '<p class="hint">فات آخر ميعاد للسداد. ابعت الدفعة من الزرار تحت.</p>' : '') +
        '<button class="btn btn--primary btn--block" type="button" data-act="pay-new" style="margin-top:12px">' + I.cash + ' إرسال دفعة جديدة</button>' +
      '</div>' +
      (myReqs.length
        ? '<div class="card">' +
            '<div class="card-title">طلبات الدفع</div>' +
            '<ul class="plain-list">' + myReqs.map(r => {
              const rMeta = r.status === 'pending' ? SUB_STATES.pending : (r.status === 'approved' ? SUB_STATES.paid : { label: 'لم يتم تأكيد الدفع', cls: 'chip--bad' });
              return '<li><span class="grow">' + esc(r.amount) + ' ج.م · ' + esc(methodLabel(r.method)) +
                '<span class="sub">' + esc(fmtDay(r.paidAt || r.at)) + (r.driverName ? ' · ' + esc(r.driverName) : '') + '</span>' +
                (r.reason ? '<span class="sub">' + esc(r.reason) + '</span>' : '') + '</span>' +
                '<span class="chip ' + rMeta.cls + '">' + esc(rMeta.label) + '</span></li>';
            }).join('') + '</ul>' +
          '</div>'
        : '') +
      (myLedger.length
        ? '<div class="card">' +
            '<div class="card-title">إضافات وخصومات</div>' +
            '<ul class="plain-list">' + myLedger.map(e =>
              '<li><span class="grow">' + esc(e.reason || '') + '<span class="sub">' + esc(fmtWhen(e.at)) + '</span></span>' +
              '<span class="chip ' + (e.kind === 'add' ? 'chip--ok' : 'chip--warn') + '">' +
                esc(ledgerSigned(e)) + ' ج.م</span></li>').join('') + '</ul>' +
            '<div class="row" style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(0,0,0,.08)">' +
              '<span class="grow">الصافي بعد الإضافات والخصومات</span>' +
              '<span class="chip ' + (ledgerTotals(myLedger).net < 0 ? 'chip--warn' : 'chip--ok') + '">' +
                esc(signedMoney(ledgerTotals(myLedger).net)) + ' ج.م</span></div>' +
            '<p class="hint">الإضافات والخصومات منفصلة عن الاشتراك الشهري.</p>' +
          '</div>'
        : '') +
      '<div class="card" id="lx-hist">' +
        '<div class="card-title">سجل المدفوعات</div>' +
        (history.length
          ? '<ul class="plain-list">' + history.map(h =>
              '<li><span class="grow">' + esc(monthLabel(h.key)) + '</span>' +
                '<span class="sub">' + (h.amount ? esc(h.amount) + ' ج.م · ' : '') + esc(h.at ? fmtDay(h.at) : '') +
                  (invoiceOf[h.key] ? ' · فاتورة #' + esc(invoiceOf[h.key]) : '') + '</span>' +
                '<span class="chip ' + (h.paid ? 'chip--ok' : 'chip--warn') + '">' + (h.paid ? 'مدفوع' : 'غير مدفوع') + '</span></li>').join('') + '</ul>'
          : '<p class="hint">مفيش سجل مدفوعات لسه.</p>') +
      '</div>' +
      '<p class="hint">لو دفعت، ابعت الدفعة من الزرار فوق وأرفق صورة الإثبات لو عندك.</p>' +
    '</div>';
  }

  /* كود ولي الأمر: من السجل لو موجود، وإلا الكود اللي كتبه بنفسه وقت الدخول على الجهاز ده */
  function parentOwnCode(st) {
    const own = st && st.code ? String(st.code) : '';
    if (own) return own;
    const fam = famOf(st);
    if (!fam) return '';
    try { return String(localStorage.getItem('madrasati.pcode.' + fam) || ''); } catch (e) { return ''; }
  }

  function viewParentMe(st, sid) {
    const phone = ((state.settings && state.settings.contact) || {}).phone || '';
    const myCode = parentOwnCode(st);
    return '<div class="stack">' +
      '<div class="card prof">' +
        '<div class="avatar avatar--lg">' + esc(initial(st.name)) + '</div>' +
        '<div class="grow"><div class="name">' + esc(st.name || '') + '</div>' +
          '<div class="sub">' + esc(st.parentName || '') + (st.grade ? ' · ' + esc(st.grade) : '') + '</div></div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-title">كود الدخول</div>' +
        (myCode
          ? '<div class="code-box"><div class="code-big" data-code="' + esc(myCode) + '">••••••</div>' +
              '<div class="sub">الكود ده بيستخدم للدخول. متبعتهوش لحد.</div>' +
              '<div class="code-btns"><button class="btn btn--ghost" data-act="reveal-code">' + LXI.eye + ' إظهار</button>' +
              '<button class="btn btn--ghost" data-act="copy-code" data-id="' + esc(sid) + '">' + I.copy + ' نسخ</button></div></div>'
          : '<div class="row"><div class="grow"><div class="code-big">••••••</div>' +
              '<div class="sub">الكود اللي استلمته من الإدارة هو كود الدخول. لو نسيته كلم الإدارة.</div></div></div>') +
      '</div>' +
      '<div class="card menu">' +
        '<button class="menu-row" data-act="pview" data-id="schedule"><span>' + I.clock + '</span><span class="grow">مواعيدي</span><span class="lc-arrow">' + I.back + '</span></button>' +
        '<button class="menu-row" data-act="pview" data-id="sub"><span>' + I.cash + '</span><span class="grow">اشتراكي</span><span class="lc-arrow">' + I.back + '</span></button>' +
        '<button class="menu-row" data-act="bk-go"><span>' + I.share + '</span><span class="grow">النسخ الاحتياطي</span><span class="lc-arrow">' + I.back + '</span></button>' +
        notifRowParent() +
        '<button class="menu-row" data-act="pview" data-id="notif"><span>' + I.bell + '</span><span class="grow">الإشعارات الواردة</span><span class="lc-arrow">' + I.back + '</span></button>' +
        '<button class="menu-row" data-act="install-open"><span>' + I.install + '</span><span class="grow">تثبيت التطبيق على الموبايل' +
          (INSTALL.isInstalled() ? '<span class="sub">متثبت بالفعل</span>' : '') + '</span><span class="lc-arrow">' + I.back + '</span></button>' +
        (phone ? '<a class="menu-row" href="tel:' + esc(phone) + '"><span>' + I.phone + '</span><span class="grow">اتصل بالإدارة</span><span class="lc-arrow">' + I.back + '</span></a>' : '') +

      '</div>' +
      themeCard('p') +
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
    if (!state.canManage) return viewStaffSettings();
    const s = state.settings || {};
    const sc = s.schedule || {};
    const sub = s.subscription || {};
    const ct = s.contact || {};
    const days = sc.days || [0, 1, 2, 3, 4];
    const holidays = s.holidays || {};
    const hol = Object.keys(holidays).sort();
    const prm = s.payReminder;
    const prSaved = !!(prm && typeof prm === 'object' && !Array.isArray(prm));
    const pr = Object.assign({ on: true, fromDay: 1, toDay: 5, toParent: true, toStaff: true }, prSaved ? prm : {});

    return '<div class="stack">' +
      (state.isOwner
        ? '<div class="a-card">' +
            '<div class="a-card-h">' + I.users + ' المشرفين</div>' +
            '<p class="hint">تعيين مشرفين بصلاحيات محدودة: إضافة طلاب، تسجيل الدفع، النشر في الروم، والرد على المحادثات.</p>' +
            '<button class="a-btn a-btn--ghost" type="button" data-act="tab" data-id="admins">إدارة المشرفين</button>' +
          '</div>'
        : '') +
      '<div class="a-card">' +
        '<div class="a-card-h">' + I.users + ' دليل المشرفين</div>' +
        '<p class="hint">المشرف بيشوف اسم الطالب والصف وحالة الدفع والرحلة، من غير أكواد. المزامنة بتحدّث الدليل من سجلات الطلاب، وبتشغّلها إنت بنفسك.</p>' +
        '<button class="a-btn a-btn--ghost" type="button" data-act="dir-sync">مزامنة الدليل الآن</button>' +
      '</div>' +
      '<div class="a-card">' +
        '<div class="a-card-h">' + I.share + ' النسخ الاحتياطي والاسترجاع</div>' +
        '<p class="hint">نسخة كاملة من بيانات التطبيق، واسترجاعها وقت الحاجة. كل حساب عنده نسخه لوحده ومحدش يقدر يقرا نسخة غيره.</p>' +
        '<button class="a-btn a-btn--ghost" type="button" data-act="bk-go">افتح النسخ الاحتياطي</button>' +
      '</div>' +
      '<div class="a-card">' +
        '<div class="a-card-h">' + I.user + ' الملف الشخصي</div>' +
        '<div class="a-line"><span class="a-line-l">الاسم</span><span class="a-line-v">' + esc(adminName()) + '</span></div>' +
        '<div class="a-line"><span class="a-line-l">البريد</span><span class="a-line-v">' + esc((state.auth && state.auth.email) || '—') + '</span></div>' +
        '<div class="a-line"><span class="a-line-l">دخول الحساب</span><span class="a-line-v">إيميل وكلمة سر</span></div>' +
        '<button class="a-btn a-btn--ghost a-btn--sm" type="button" data-act="pw-change">تغيير كلمة المرور</button>' +
        '<button class="a-btn a-btn--ghost a-btn--sm" type="button" data-act="email-change">تغيير إيميل الدخول</button>' +
        '<p class="hint">التغيير بيتم جوه التطبيق من غير أي إيميل: بنتأكد من كلمة السر الحالية، وبعد كده بنكتب الجديد على الحساب نفسه. إحنا مش بنحفظ كلمة السر في أي مكان.</p>' +
      '</div>' +
      '<div class="a-card">' +
        '<div class="a-card-h">' + I.bell + ' التنبيهات' + '</div>' +
        notifRowAdmin() +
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

      '<form class="card" id="payReminderForm">' +
        '<div class="card-title">' + I.bell + ' تنبيهات السداد</div>' +
        '<p class="hint">إشعار «لسه مدفعتش» بيوصل لولي الأمر وللإدارة في الأيام اللي تحددها بس. بره المدى ده مفيش أي رسالة.</p>' +
        '<label class="a-switch-row"><span>التنبيه شغال</span>' +
          '<input type="checkbox" name="on"' + (pr.on ? ' checked' : '') + '><span class="a-sw"></span></label>' +
        '<div class="field"><label>من يوم</label>' +
          '<input class="input" type="number" inputmode="numeric" min="1" max="31" dir="ltr" name="fromDay" value="' + esc(pr.fromDay) + '"></div>' +
        '<div class="field"><label>لحد يوم</label>' +
          '<input class="input" type="number" inputmode="numeric" min="1" max="31" dir="ltr" name="toDay" value="' + esc(pr.toDay) + '"></div>' +
        '<div class="field"><label>قيمة الاشتراك الافتراضية (ج.م)</label>' +
          '<input class="input" type="number" inputmode="numeric" min="0" dir="ltr" name="feeAmount" value="' + esc(sub.amount == null ? '' : sub.amount) + '" placeholder="300"></div>' +
        '<p class="hint">القيمة دي بتتستخدم في رسالة التذكير وفي شاشات أولياء الأمور، إلا لو الطالب ليه قيمة خاصة. لو سيبتها فاضية، التذكير هيتبعت من غير أي مبلغ.</p>' +
        '<label class="a-switch-row"><span>يوصل لولي الأمر</span>' +
          '<input type="checkbox" name="toParent"' + (pr.toParent ? ' checked' : '') + '><span class="a-sw"></span></label>' +
        '<label class="a-switch-row"><span>يوصل للإدارة والمشرفين</span>' +
          '<input type="checkbox" name="toStaff"' + (pr.toStaff ? ' checked' : '') + '><span class="a-sw"></span></label>' +
        (prSaved ? '' : '<p class="hint" data-pr-unsaved>التنبيه مش متسجل لسه — لحد ما تحفظ، مفيش أي رسائل هتتبعت.</p>') +
        '<button class="btn btn--primary btn--block" type="submit">حفظ التنبيه</button>' +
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
      themeCard('a') +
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
        '<div class="field"><label>الصف <span class="muted">(اختياري)</span></label>' +
          '<input class="input" name="grade" placeholder="مثال: الثالث الابتدائي" maxlength="60"></div>' +
        '<div class="field"><label>المدرسة <span class="muted">(اختياري)</span></label>' +
          '<input class="input" name="school" placeholder="مثال: المدرسة الأهلية للبنين" maxlength="80"></div>' +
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
      school: String((form.school && form.school.value) || '').trim(),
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
      const code = staffCode(a.id);
      return '<div class="a-card">' +
        '<div class="a-sub-row">' +
          '<span class="a-ava">' + esc(initial(a.name)) + '</span>' +
          '<div class="grow">' +
            '<div class="a-name">' + esc(a.name || 'مشرف') + '</div>' +
            '<div class="a-sub-t">' + esc(a.phone || '') + '</div>' +
          '</div>' +
          '<span class="a-tag ' + (on ? 'a-tag--ok' : 'a-tag--off') + '">' + (on ? 'نشط' : 'موقوف') + '</span>' +
        '</div>' +
        '<div class="a-line a-line--code">' +
          '<span class="a-line-i">' + I.lock + '</span>' +
          '<span class="a-line-l">كود الدخول</span>' +
          '<span class="a-line-v">' + (code ? esc(code) : '<span class="a-muted">مش متسجل</span>') + '</span>' +
          (code ? '<button class="a-copy" type="button" data-act="copy-staff-code" data-id="' + esc(a.id) + '" title="نسخ الكود">' + I.copy + '</button>' : '') +
        '</div>' +
        (code ? '' : '<p class="hint">المشرف ده اتضاف قبل ما نخزّن الأكواد، فالكود الأصلي مش متسجل عندنا ومش ممكن نرجّعه.</p>') +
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
        '<div class="a-line"><span class="a-line-l">الدور</span><span class="a-line-v">' + (state.isSuper ? 'المالك الأعلى — كل الصلاحيات' : 'المالك — كل الصلاحيات') + '</span></div>' +
        '<div class="a-line"><span class="a-line-l">البريد</span><span class="a-line-v">' + esc((state.auth && state.auth.email) || '—') + '</span></div>' +
      '</div>' +
      '<div class="a-card">' +
        '<div class="a-card-h">' + I.users + ' المشرفين' + '</div>' +
        '<p class="hint">المشرف بيدخل من نفس شاشة الدخول برقم هاتفه والكود، ومش لازم يكون عنده طالب. صلاحياته: إضافة طلاب، تسجيل الدفع، النشر في الروم، والرد على المحادثات. مش بيقدر يعيّن مشرفين ولا يعدّل الإعدادات.</p>' +
        '<p class="hint">كود كل مشرف بيتحفظ وقت إضافته، وبيظهر هنا لك انت بس — لا المشرف ولا أولياء الأمور بيشوفوه.</p>' +
      '</div>' +
      (cards || '<div class="a-empty">' + I.users + '<b>مفيش مشرفين لسه</b><p>ابدأ بإضافة أول مشرف.</p></div>') +
      '<div style="height:86px"></div>' +
      '<button class="a-btn a-btn--gold a-btn--fixed" type="button" data-act="admin-add">' + I.plus + ' إضافة مشرف جديد</button>' +
    '</div>';
  }

  function staffCode(uid) {
    const rec = uid ? ((state.staffCodes || {})[uid] || null) : null;
    return rec && rec.code ? String(rec.code) : '';
  }

  function staffCodeSavedSheet(uid, name, code) {
    return '<div class="sheet-grip"></div>' +
      '<h2>تمت إضافة ' + esc(name) + '</h2>' +
      '<p class="sheet-sub">ادّيه رقمه والكود. الكود محفوظ، وتقدر تشوفه في أي وقت من شاشة المشرفين.</p>' +
      '<div class="a-card">' +
        '<div class="a-card-h">' + I.lock + ' كود الدخول</div>' +
        '<div class="code-big">' + esc(code) + '</div>' +
        '<button class="btn btn--primary" type="button" style="width:100%" data-act="copy-staff-code" data-id="' + esc(uid) + '">' + I.copy + ' نسخ الكود</button>' +
      '</div>' +
      '<div class="sheet-actions"><button class="btn btn--primary" type="button" data-act="close-sheet">تم</button></div>';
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
          '<p class="hint">٨ أرقام على الأقل. الكود بيتحفظ في حسابك انت، فتقدر تشوفه في أي وقت من شاشة المشرفين.</p>' +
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
      const res = await B.createAdmin(data);
      closeSheet();
      toast('تمت إضافة ' + data.name);
      openSheet(staffCodeSavedSheet((res && res.uid) || '', data.name, data.code));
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
        '<div class="a-card-h">' + I.share + ' النسخ الاحتياطي</div>' +
        '<p class="hint">نسخة من ملفك والعمليات اللي عملتها إنت بس، تقدر تحمّلها على جهازك.</p>' +
        '<button class="a-btn a-btn--ghost" type="button" data-act="bk-go">افتح النسخ الاحتياطي</button>' +
      '</div>' +
      '<div class="a-card">' +
        '<div class="a-card-h">' + I.bell + ' التنبيهات</div>' +
        notifRowAdmin() +
      '</div>' +
      themeCard('a') +
      '<p class="hint">مواعيد الرحلة وقيمة الاشتراك وبيانات الخدمة بيعدّلها المالك من حسابه.</p>' +
      '<button class="a-btn a-btn--ghost" type="button" data-act="signout">' + I.logout + ' تسجيل الخروج</button>' +
    '</div>';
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

  /* ---------------- حساب الدخول: تغيير كلمة السر والإيميل ---------------- */
  function openPwSheet() {
    openSheet(
      '<div class="sheet-grip"></div>' +
      '<h2>تغيير كلمة المرور</h2>' +
      '<p class="sheet-sub">مفيش إيميل ولا لينك في الموضوع ده: بنتأكد من كلمة السر الحالية، وبعدها الجديدة بتتحفظ على الحساب على طول. إحنا مش بنحفظ كلمة السر في أي مكان، فاكتبها في مكان آمن.</p>' +
      '<form id="pwForm">' +
        '<div class="field"><label>كلمة السر الحالية</label>' +
          '<input class="input" type="password" name="cur" autocomplete="current-password" required></div>' +
        '<div class="field"><label>كلمة السر الجديدة</label>' +
          '<input class="input" type="password" name="next" autocomplete="new-password" minlength="6" required></div>' +
        '<div class="field"><label>كلمة السر الجديدة تاني</label>' +
          '<input class="input" type="password" name="next2" autocomplete="new-password" minlength="6" required></div>' +
        '<button class="a-btn" type="submit">حفظ كلمة السر الجديدة</button>' +
      '</form>'
    );
  }

  function openEmailSheet() {
    openSheet(
      '<div class="sheet-grip"></div>' +
      '<h2>تغيير إيميل الدخول</h2>' +
      '<p class="sheet-sub">هيتبعت لينك تأكيد على الإيميل الجديد. الإيميل ما بيتغيّرش غير لما تفتح اللينك ده وتأكده، ولحد ساعتها الإيميل القديم شغال عادي. الحساب والصلاحيات زي ما هما.</p>' +
      '<div class="bk-note bk-note--warn" style="margin:0 0 14px">' +
        '<span>لازم يكون بريد تقدر تفتحه فعلًا: التأكيد بيوصله هو، ولو نسيت كلمة السر بعد كده لينك الاسترجاع بيروح عليه كمان. لو اللينك ما وصلش، بص في السبام.</span></div>' +
      '<form id="emailForm">' +
        '<div class="field"><label>كلمة السر الحالية</label>' +
          '<input class="input" type="password" name="cur" autocomplete="current-password" required></div>' +
        '<div class="field"><label>الإيميل الجديد</label>' +
          '<input class="input" type="email" name="next" dir="ltr" inputmode="email" autocomplete="email" placeholder="name@example.com" required></div>' +
        '<button class="a-btn" type="submit">حفظ الإيميل الجديد</button>' +
      '</form>'
    );
  }

  /* ---------------- نماذج الرحلات والعربيات ---------------- */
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
        '<div class="field"><label>الصف <span class="muted">(اختياري)</span></label>' +
          '<input class="input" name="grade" value="' + esc(editing ? st.grade || '' : '') + '" placeholder="مثال: الثالث الابتدائي"></div>' +
        '<div class="field"><label>المدرسة <span class="muted">(اختياري)</span></label>' +
          '<input class="input" name="school" value="' + esc(editing ? st.school || '' : '') + '" placeholder="مثال: المدرسة الأهلية للبنين"></div>' +
        '<div class="field"><label>كود الدخول</label>' +
          '<div style="display:flex;gap:8px;align-items:stretch">' +
            '<input class="input input--code" name="code" value="' + esc(code) + '" maxlength="10" inputmode="numeric"' + (editing ? '' : '') + '>' +
            '<button type="button" class="btn btn--ghost" data-act="regen-code" style="flex:none">كود جديد</button>' +
          '</div>' +
          '<p class="hint">' + (editing
            ? 'الكود ده للعائلة كلها: تغييره بيغيّر دخول كل الطلاب اللي تحت نفس رقم الهاتف.'
            : '٦ أرقام. لو الرقم مسجل قبل كده، الطالب هيتضاف تحت نفس الحساب بنفس الكود.') + '</p>' +
        '</div>' +
        '<div class="field"><label>حالة الدفع</label>' +
          '<div class="card card--flat row" style="border:1.5px solid var(--line);padding:10px 14px">' +
            '<div class="grow"><div class="name">تم دفع الاشتراك</div><div class="sub">بتقدر تغيّرها في أي وقت من تاب المدفوعات</div></div>' +
            '<label class="switch"><input type="checkbox" name="paid"' + (editing && monthStateOf(st, sid) === 'paid' ? ' checked' : '') + '><span></span></label>' +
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
      school: String((form.school && form.school.value) || '').trim(),
      code: form.code.value.trim()
    };
    /* v106: the switch is not a record field any more. It reflects the month state and, when it changes,
       it writes through markPaid so the month record, paidAt and the parent's notification all happen. */
    const wantPaid = !!(form.paid && form.paid.checked);
    const wasPaid = sid ? currentMonthPaid((state.students || {})[sid] || {}) : false;

    try {
      if (!data.name) throw new Error('NAME_REQUIRED');
      if (!MH.normPhone(data.parentPhone)) throw new Error('PHONE_REQUIRED');
      if (data.code.length < 6) throw new Error('CODE_SHORT');
      if (sid) {
        await B.updateStudent(sid, data);
        if (wantPaid !== wasPaid) {
          if (state.isOwner) await B.markPaid(sid, wantPaid, adminName());
          else await B.markPaidStaff(sid, wantPaid, adminName());
        }
        toast('تم حفظ التعديلات');
      } else {
        const created = await B.createStudent(data);
        if (wantPaid && created && created.sid) {
          if (state.isOwner) await B.markPaid(created.sid, true, adminName());
          else await B.markPaidStaff(created.sid, true, adminName());
        }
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

    /* الثيم: على الجهاز بس، وبيتطبق على طول من غير إعادة تحميل */
    if (act === 'pw-eye') {
      const inp = document.getElementById('pCode');
      if (inp) {
        const show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        el.innerHTML = show ? LXI.eyeoff : LXI.eye;
        el.setAttribute('aria-label', show ? 'إخفاء الكود' : 'إظهار الكود');
      }
      return;
    }
    if (act === 'theme-set') { setTheme(id); return; }

    if (act === 'bk-go' && BK) {
      BK.reset();
      BK.setCtx(bkCtx());
      if (state.auth && state.auth.role === 'admin') {
        state.studentView = null;
        state.tab = 'backup';
      } else {
        state.parentTab = 'me';
        state.pview = 'backup';
      }
      render();
      return;
    }

    /* أوامر المالك بس — الواجهة بس، والحماية الحقيقية في rules.json */
    /* إدارة المشرفين للمالك بس، ومفتاح الملكية (config/adminUid) محدش بيغيّره من الواجهة أصلاً */
    const OWNER_ONLY = { 'admin-add': 1, 'admin-toggle': 1, 'admin-del': 1, 'pw-reset': 1 };
    if (OWNER_ONLY[act] && !state.isOwner) { toast(errText({ message: 'OWNER_ONLY' }), true); return; }

    if (act === 'login-mode') {
      state.loginMode = id;
      state.loginError = '';
      renderLogin();
      return;
    }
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
      state.staffCodes = null;
      state.payReq = null;
      state.myPayReq = null;
      state.ledger = null;
      state.myLedger = null;
      state.adminGroup = null;
      state.openGroup = false;
      state.families = null;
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
      state.openGroup = false;
      state.openAnnGroup = false;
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
      render(); window.scrollTo(0, 0);
      return;
    }
    if (act === 'pick-student') { selectStudent(id); return; }
    if (act === 'pview') {
      state.pview = id || '';
      render(); window.scrollTo(0, 0);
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
      else if (el.dataset.kind === 'group') state.pendingGroup = null;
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
    if (act === 'reveal-code') {
      const el = document.querySelector('.code-big[data-code]');
      if (el) { const shown = el.textContent !== '••••••'; el.textContent = shown ? '••••••' : el.getAttribute('data-code'); }
      return;
    }
    if (act === 'copy-code') {
      const st = (state.students || {})[id] || (state.auth && state.auth.student) || {};
      if (!st.code) { toast('مفيش كود متخزن للحساب ده. كلم الإدارة لو محتاجه.', true); return; }
      const ok = await copyText(String(st.code || ''));
      toast(ok ? 'تم نسخ الكود' : 'مش قادر أنسخ', !ok);
      return;
    }
    if (act === 'admin-settings') { state.tab = 'settings'; render(); return; }
    if (act === 'admin-add') { openAdminSheet(); return; }
    if (act === 'regen-req-code') {
      const inp = modalRoot.querySelector('#reqForm input[name="code"]');
      if (inp) inp.value = MH.randCode(6);
      return;
    }
    if (act === 'copy-req-creds') {
      const parts = String(id || '').split('|');
      const ok = await copyText('رقم الدخول: ' + parts[0] + '\nكود الدخول: ' + parts[1] + '\nتطبيق ' + APP);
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
    if (act === 'group-open') {
      /* جروب الإدارة للمالك والمشرفين بس. القواعد بتمنع ولي الأمر من قراءته،
         وده حاجز زيادة في الواجهة فوق منع القواعد. */
      if (!(state.auth && state.auth.role === 'admin')) return;
      state.openGroup = true; state.openAnnGroup = false; state.openChat = null; render(); return;
    }
    if (act === 'anngroup-open') {
      state.openAnnGroup = true; state.openGroup = false; state.openChat = null; render(); return;
    }
    if (act === 'anngroup-back') { state.openAnnGroup = false; render(); return; }
    if (act === 'group-back') { state.openGroup = false; render(); return; }
    if (act === 'group-img') { openGroupImgSheet(); return; }
    if (act === 'archive-open') { state.archiveView = id; render(); return; }
    if (act === 'archive-restore') {
      const rec = (state.archive || {})[id];
      const nm = (rec && rec.meta && rec.meta.name) || 'الطالب';
      confirmSheet({
        title: 'رجّع ' + nm + '؟',
        body: 'هيرجع للقايمة النشطة بملفه ومدفوعاته وحركاته، وحساب ولي الأمر هيتفتح تاني.',
        confirm: 'رجّعه',
        onConfirm: async () => {
          try {
            await state.backend.restoreArchived(id);
            state.archiveView = null;
            toast('تم رجوع ' + nm);
          } catch (err) { toast(errText(err), true); }
        }
      });
      return;
    }
    if (act === 'pay-seg') { state.paySeg = id; state.ledgerFam = null; render(); return; }
    if (act === 'ledger-fam') { state.ledgerFam = id || null; render(); return; }
    if (act === 'ledger-back') { state.ledgerFam = null; render(); return; }
    if (act === 'lx-hist') {
      const el = document.getElementById('lx-hist');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (act === 'pay-new') { state.pendingProof = null; openPaySheet(); return; }
    if (act === 'clear-proof') { state.pendingProof = null; render(); return; }
    if (act === 'pay-approve') {
      const gid = el.dataset.gid;
      el.disabled = true;
      try {
        const res = await B.decidePaymentGroup(gid, 'approved', '', adminName());
        const n = (res && res.count) || 1;
        const sk = (res && res.skipped) || [];
        toast('تم تأكيد الدفعة' + (n > 1 ? ' لـ ' + n + ' طلاب' : '') + ' وتسجيلها' +
          (sk.length ? ' — ' + sk.join(' و ') + ' مش موجودين في السجل' : ''));
        render();
      } catch (err) { el.disabled = false; toast(errText(err), true); }
      return;
    }
    if (act === 'pay-reject') { openRejectSheet(el.dataset.gid); return; }
    if (act === 'ledger-new') { state.ledgerKind = 'add'; openLedgerSheet(); return; }
    if (act === 'ledger-del') {
      /* حذف حركة واحدة من الدفتر — المالك بس، والمنع الحقيقي في القواعد */
      const sid = id;
      const eid = el.dataset.eid;
      const entry = reqList((state.ledger || {})[sid] || {}).filter(x => x.id === eid)[0];
      if (!entry) return;
      const st = (state.students || {})[entry.sid] || null;
      const kid = ledgerKidName(st, entry) || 'الطالب';
      const what = (entry.kind === 'deduct' ? 'خصم ' : 'إضافة ') + Math.abs(Number(entry.amount) || 0) + ' ج.م';
      confirmSheet({
        title: 'حذف الحركة؟',
        body: what + ' («' + String(entry.reason || 'حركة') + '») هتتشال من حساب ' + kid +
          ' خالص، وإجمالي المضاف والمخصوم والصافي هيتحسبوا من جديد.',
        confirm: 'احذف الحركة',
        danger: true,
        onConfirm: async () => {
          await state.backend.deleteLedgerEntry(sid, eid);
          toast('اتحذفت الحركة');
          render();
        }
      });
      return;
    }
    if (act === 'fee-edit') { openFeeSheet(id); return; }
    if (act === 'copy-fam-code') {
      const s = (state.students || {})[id] || {};
      const key = MH.normPhone(s.family || s.parentPhone || '');
      const fam = key ? ((state.families || {})[key] || null) : null;
      const c = String((fam && fam.code) || s.code || '');
      if (!c) { toast('مفيش كود متسجل للعائلة دي', true); return; }
      const ok = await copyText(c);
      toast(ok ? 'اتنسخ الكود' : 'مش قادر أنسخ', !ok);
      return;
    }
    if (act === 'copy-staff-code') {
      const c = staffCode(id);
      if (!c) { toast('مفيش كود محفوظ للمشرف ده', true); return; }
      const ok = await copyText(c);
      toast(ok ? 'اتنسخ الكود' : 'مش قادر أنسخ', !ok);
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
    if (act === 'student-add') { if (state.canManage) openStudentSheet(null); else openAddRequestSheet(); return; }
    if (act === 'staff-pay') {
      const s = (state.students || {})[id] || {};
      try {
        await B.markPaidStaff(id, !currentMonthPaid(s), adminName());
        toast(currentMonthPaid(s) ? 'اتشال تسجيل الدفع' : 'تم تسجيل الدفع');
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
        const res = await B.approveRequest(id, r) || {};
        /* العائلة موجودة بالفعل: الكود الحقيقي هو كود العائلة، مش أي كود اتسلّم قبل كده */
        toast(res.reused && res.code
          ? 'تم اعتماد الطالب — كود العائلة الحالي: ' + res.code
          : 'تم اعتماد الطالب وربطه بولي الأمر');
      } catch (err) { toast(errText(err), true); }
      return;
    }
    if (act === 'student-open') { openStudentSheet(id); return; }
    if (act === 'chat-open') {
      state.openChat = id;
      state.chatChild = '';
      const meta = chatMeta(id);
      if (meta.unread) B.markChatSeen(id, Date.now()).catch(() => {});
      render();
      return;
    }
    if (act === 'chat-child') {
      state.chatChild = id;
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
        await B.addAnnouncement(text, { important: important, img: img, byName: adminName() });
        ta.value = '';
        if (impEl) impEl.checked = false;
        state.pendingAnn = null;
        toast('تم نشر الإعلان');
        render();
      } catch (err) { toast(errText(err), true); }
      btn.disabled = false;
      return;
    }
    if (e.target.id === 'payReminderForm') {
      e.preventDefault();
      if (!state.canManage) { toast(errText({ message: 'OWNER_ONLY' }), true); return; }
      const f = e.target;
      const fromDay = Math.round(Number(f.querySelector('[name="fromDay"]').value));
      const toDay = Math.round(Number(f.querySelector('[name="toDay"]').value));
      if (!(fromDay >= 1 && toDay <= 31 && fromDay <= toDay)) {
        toast('المدى مش مظبوط: «من يوم» 1 على الأقل، «لحد يوم» 31 بالكتير، و«من» لازم يكون قبل «لحد».', true);
        return;
      }
      const feeRaw = String(f.querySelector('[name="feeAmount"]').value || '').trim();
      const feeAmt = feeRaw === '' ? null : Number(feeRaw);
      if (feeAmt !== null && (!isFinite(feeAmt) || feeAmt < 0 || feeAmt > 100000)) {
        toast('قيمة الاشتراك مش مظبوطة', true);
        return;
      }
      const btn = f.querySelector('button[type="submit"]');
      btn.disabled = true;
      try {
        const curSub = (state.settings && state.settings.subscription) || {};
        const curFee = curSub.amount == null ? null : Number(curSub.amount);
        if (feeAmt !== curFee) {
          await B.saveSettings({ subscription: { amount: feeRaw, renewalDay: curSub.renewalDay || 1 } }, adminName());
        }
        await B.savePayReminder({
          on: !!f.querySelector('[name="on"]').checked,
          fromDay: fromDay,
          toDay: toDay,
          toParent: !!f.querySelector('[name="toParent"]').checked,
          toStaff: !!f.querySelector('[name="toStaff"]').checked
        });
        toast('تم حفظ تنبيهات السداد');
      } catch (err) { toast(errText(err), true); }
      btn.disabled = false;
      return;
    }
    if (e.target.id === 'settingsForm') {
      e.preventDefault();
      if (!state.canManage) { toast(errText({ message: 'OWNER_ONLY' }), true); return; }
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
      if (!state.canManage) { toast(errText({ message: 'OWNER_ONLY' }), true); return; }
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
    if (e.target.id === 'groupForm') {
      e.preventDefault();
      const f = e.target;
      const txt = String(f.text.value || '').trim();
      const gimg = state.pendingGroup;
      if (!txt && !gimg) return;
      const btn = f.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;
      try {
        await state.backend.sendAdminGroupMessage(txt, adminName(), { img: gimg });
        f.text.value = '';
        state.pendingGroup = null;
        render();
      } catch (err) { toast(errText(err), true); }
      if (btn) btn.disabled = false;
      return;
    }
    if (e.target.id === 'chatForm') {
      e.preventDefault();
      const form = e.target;
      const fam = form.dataset.fam;
      const input = form.querySelector('input[name="text"]');
      const text = input.value.trim();
      const img = state.pendingChat;
      if (!text && !img) return;
      const role = state.auth && state.auth.role;
      const meta = chatMeta(fam);
      const kids = meta.students || [];
      const about = kids.length > 1 ? (state.chatChild || chatChildOf(fam, (state.chats || {})[fam] && (state.chats || {})[fam].messages)) : (kids[0] ? kids[0].id : '');
      const aboutName = about ? childNameOf(fam, about) : '';
      input.value = '';
      state.pendingChat = null;
      try {
        if (role === 'admin') {
          await B.sendChatMessage(fam, text, 'admin', adminName(), { img: img, sid: about, child: aboutName });
          B.markChatSeen(fam, Date.now()).catch(() => {});
        } else {
          await B.sendChatMessage(fam, text, 'parent', (state.auth.student && state.auth.student.parentName) || 'ولي أمر', { img: img, sid: about, child: aboutName });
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
    if (e.target.dataset && e.target.dataset.amt) {
      const box = document.getElementById('payTotal');
      if (box) {
        let n = 0;
        Array.prototype.slice.call(document.querySelectorAll('#payForm input[data-amt]')).forEach(inp => {
          const v = Number(String(inp.value || '').trim());
          if (isFinite(v) && v > 0) n += v;
        });
        box.textContent = n + ' ج.م';
      }
      return;
    }
    if (e.target.name === 'method' && e.target.closest('#payForm')) {
      const box = document.getElementById('driverField');
      if (box) box.hidden = e.target.value !== 'driver';
      return;
    }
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
    if (el.id === 'payImg') {
      const pf = el.files && el.files[0];
      if (!pf) return;
      try {
        const res = await compressImage(pf);
        state.pendingProof = res;
        render();
        toast('صورة الإثبات اتجهزت · ' + Math.max(1, Math.round(res.size / 1024)) + ' ك.ب');
      } catch (err) { toast(errText(err), true); }
      el.value = '';
      return;
    }
    if (el.id === 'groupImgPick' || el.id === 'groupImgCam') {
      const gfile = el.files && el.files[0];
      if (!gfile) return;
      try {
        const gres = await compressImage(gfile);
        state.pendingGroup = gres;
        render();
        toast('الصورة اتجهزت · ' + Math.max(1, Math.round(gres.size / 1024)) + ' ك.ب');
      } catch (gerr) { toast(errText(gerr), true); render(); }
      el.value = '';
      return;
    }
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
  /* النماذج جوه الشيت: تغيير طريقة الدفع وصورة إثبات الدفع */
  modalRoot.addEventListener('change', async e => {
    const el = e.target;
    if (!el) return;
    if (el.name === 'paidAt' && el.closest && el.closest('#payForm')) {
      const h = document.getElementById('paidAtHint');
      if (h) h.textContent = dayFirst(el.value);
      return;
    }
    if (el.name === 'method' && el.closest && el.closest('#payForm')) {
      const box = document.getElementById('driverField');
      if (box) box.hidden = el.value !== 'driver';
      return;
    }
    if (el.id === 'payImg' || el.id === 'annImg' || el.id === 'chatImg') {
      const file = el.files && el.files[0];
      if (!file) return;
      try {
        const res = await compressImage(file);
        if (el.id === 'payImg') state.pendingProof = res;
        else if (el.id === 'annImg') state.pendingAnn = res;
        else state.pendingChat = res;
        render();
        toast('الصورة اتجهزت · ' + Math.max(1, Math.round(res.size / 1024)) + ' ك.ب');
      } catch (err) { toast(errText(err), true); }
      el.value = '';
      return;
    }
  });

  modalRoot.addEventListener('click', async e => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    const id = el.dataset.id;
    if (act === 'group-img-pick' || act === 'group-img-cam') {
      closeSheet();
      const inp = document.getElementById(act === 'group-img-pick' ? 'groupImgPick' : 'groupImgCam');
      if (inp) inp.click();
      return;
    }
    if (act === 'del-student' && !state.canManage) { toast(errText({ message: 'OWNER_ONLY' }), true); return; }

    if (act === 'ledger-kind') {
      state.ledgerKind = id === 'deduct' ? 'deduct' : 'add';
      const box = document.getElementById('ledgerKind');
      if (box) box.querySelectorAll('.a-chip').forEach(b => b.classList.toggle('on', b.dataset.id === state.ledgerKind));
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
        title: 'حذف ' + st.name + ' وأرشفته؟',
        body: 'الطالب هيتشال من قايمة الطلاب، لكن ملفه ومدفوعاته وحركاته وطلباته هتفضل محفوظة في «الأرشيف» وتقدر ترجّعه منها في أي وقت. وولي الأمر هيتقفل حسابه نهائياً ومش هيعرف يدخل التطبيق تاني.',
        confirm: 'احذف وأرشف',
        danger: true,
        onConfirm: async () => {
          try {
            await state.backend.deleteStudent(id, { byName: adminName() });
            toast('تم حذف ' + st.name + ' وأرشفته');
          } catch (err) { toast(errText(err), true); }
        }
      });
      return;
    }
  });

  modalRoot.addEventListener('submit', async e => {
    if (e.target.id === 'payForm') { submitPayForm(e); return; }
    if (e.target.id === 'rejectForm') {
      e.preventDefault();
      const f = e.target;
      const btn = f.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;
      try {
        await state.backend.decidePaymentGroup(f.dataset.gid, 'rejected', f.reason.value, adminName());
        closeSheet();
        toast('تم رفض الدفعة وإبلاغ ولي الأمر');
        render();
      } catch (err) { if (btn) btn.disabled = false; toast(errText(err), true); }
      return;
    }
    if (e.target.id === 'ledgerForm') {
      e.preventDefault();
      const f = e.target;
      const btn = f.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;
      const amt = Number(String(f.amount.value || '').trim());
      if (!isFinite(amt) || amt <= 0) {
        if (btn) btn.disabled = false;
        toast('المبلغ لازم يكون موجب — اكتب 30 واختار «خصم»، مش -30.', true);
        return;
      }
      try {
        const sid = f.sid.value;
        const st = (state.students || {})[sid] || {};
        /* الاسم بيتحفظ مع الحركة نفسها: الطالب أو ولي الأمر ممكن يتشال بعدين */
        const snap = {
          studentName: String(st.name || '').trim(),
          parentName: String(st.parentName || '').trim(),
          famKey: MH.normPhone(st.family || st.parentPhone || ''),
          parentPhone: MH.normPhone(st.parentPhone || st.family || '')
        };
        await state.backend.addLedgerEntry(sid, state.ledgerKind || 'add', amt, f.reason.value, adminName(), snap);
        /* لو كنا جوه ولي أمر، نفضل عليه — حتى لو الحركة اتسجلت لطالب تاني */
        if (state.ledgerFam) state.ledgerFam = ledgerFamKey((state.students || {})[f.sid.value] || { id: f.sid.value });
        closeSheet();
        toast('اتسجلت الحركة');
        render();
      } catch (err) { if (btn) btn.disabled = false; toast(errText(err), true); }
      return;
    }
    if (e.target.id === 'feeForm') {
      e.preventDefault();
      const f = e.target;
      const btn = f.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;
      try {
        await state.backend.setStudentFee(f.dataset.sid, f.fee.value.trim());
        closeSheet();
        toast('اتحفظت قيمة الاشتراك');
        render();
      } catch (err) { if (btn) btn.disabled = false; toast(errText(err), true); }
      return;
    }
    if (e.target.id === 'pwForm') {
      e.preventDefault();
      if (state.demo) { toast('ده وضع معاينة. حساب الدخول بيتغير على التطبيق الحقيقي بس.', true); return; }
      const f = e.target;
      const cur = String(f.cur.value || '');
      const n1 = String(f.next.value || '');
      const n2 = String(f.next2.value || '');
      if (n1.length < 6) { toast('كلمة السر الجديدة ٦ حروف أو أرقام على الأقل', true); return; }
      if (n1 !== n2) { toast('كلمة السر الجديدة مش متطابقة', true); return; }
      if (n1 === cur) { toast('كلمة السر الجديدة زي القديمة', true); return; }
      const btn = f.querySelector('button[type="submit"]');
      btn.disabled = true;
      try {
        await state.backend.changeAdminPassword(cur, n1);
        closeSheet();
        toast('كلمة السر اتغيرت. إحنا مش بنحفظها في أي مكان، فاكتبها في مكان آمن.');
      } catch (err) { btn.disabled = false; toast(authErrText(err, true), true); }
      return;
    }
    if (e.target.id === 'emailForm') {
      e.preventDefault();
      if (state.demo) { toast('ده وضع معاينة. حساب الدخول بيتغير على التطبيق الحقيقي بس.', true); return; }
      const f = e.target;
      const cur = String(f.cur.value || '');
      const em = String(f.next.value || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { toast('صيغة الإيميل غلط', true); return; }
      if (state.auth && String(state.auth.email || '').toLowerCase() === em) { toast('ده نفس الإيميل الحالي', true); return; }
      const btn = f.querySelector('button[type="submit"]');
      btn.disabled = true;
      try {
        const r = await state.backend.changeAdminEmail(cur, em);
        closeSheet();
        if (r.pending) {
          toast('بعتنالك لينك تأكيد على ' + (r.sentTo || em) + '. الإيميل ما بيتغيّرش غير لما تفتح اللينك، وبعدها ادخل بالإيميل الجديد ونفس كلمة السر.');
        } else {
          if (state.auth) state.auth.email = r.email || em;
          toast('إيميل الدخول بقى ' + (r.email || em) + '.');
          render();
        }
      } catch (err) { btn.disabled = false; toast(authErrText(err, false), true); }
      return;
    }
    if (e.target.id === 'studentForm') { submitStudent(e); return; }
    if (e.target.id === 'adminForm') { submitAdmin(e); return; }
    if (e.target.id === 'reqForm') { submitAddRequest(e); return; }
    if (e.target.id === 'reportForm') {
      e.preventDefault();
      const f = e.target;
      const text = String(f.text.value || '').trim();
      if (!text) { toast('اكتب المشكلة الأول', true); return; }
      const st = (state.auth && state.auth.student) || {};
      const btn = f.querySelector('button[type="submit"]');
      btn.disabled = true;
      try {
        await state.backend.reportIssue(state.chatFam || famOf(st), state.auth.sid, st.parentName || st.name || 'ولي أمر', text);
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

    if (act === 'student-view') { state.studentView = id; state.assignView = null; render(); return; }
    if (act === 'stu-filter') { state.stuFilter = id; render(); return; }
    if (act === 'notif-seg') { state.notifSeg = id; render(); return; }
    if (act === 'ann-seg') { state.annSeg = id; state.openChat = null; render(); return; }
    if (act === 'report-detail') { openReportDetail(); return; }
    if (act === 'pw-change') {
      if (!state.canManage) { toast(errText({ message: 'OWNER_ONLY' }), true); return; }
      openPwSheet();
      return;
    }
    if (act === 'email-change') {
      if (!state.isOwner) { toast(errText({ message: 'OWNER_ONLY' }), true); return; }
      openEmailSheet();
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
    /* جوا APK الأندرويد: توكن FCM من الجسر، وبيتحفظ بنفس خانات الأجهزة */
    try {
      const fcm = window.AndroidBridge && AndroidBridge.getFcmToken && AndroidBridge.getFcmToken();
      if (fcm) {
        let prevF = null;
        try { prevF = localStorage.getItem('madrasati.push.' + scope); } catch (err) {}
        if (prevF) { try { await B.deletePushToken(scope, prevF); } catch (err) {} }
        let tidF = null;
        for (let i = 1; i <= 5 && !tidF; i++) {
          try { await B.savePushToken(scope, { fcm: fcm }, String(i)); tidF = String(i); } catch (err) {}
        }
        if (!tidF) return { ok: false, reason: 'slots-full' };
        try { localStorage.setItem('madrasati.push.' + scope, tidF); } catch (err) {}
        return { ok: true, tid: tidF, fcm: true };
      }
    } catch (err) {}
    if (!pushSupported()) return { ok: false, reason: 'unsupported' };
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') return { ok: false, reason: 'denied' };
    const reg = await navigator.serviceWorker.register('./sw-app.js',{updateViaCache:'none'});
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

  /* نطاق الجهاز: المالك 'owner'، ولي الأمر sid، والمشرف uid نفسه.
     القواعد بتسمح للمشرف النشط يكتب توكن تحت uid بتاعه (كتابة بس، مفيش قراءة). */
  function pushScope() {
    if (state.isOwner) return 'owner';
    if (state.auth && state.auth.level === 'staff' && state.auth.uid) return String(state.auth.uid);
    const sid = state.auth && state.auth.sid;
    return sid || '';
  }

  /* الحالة الحقيقية للجهاز: اشتراك المتصفح، وإلا التوكن المحفوظ */
  async function refreshPushState() {
    try {
      const fcm = window.AndroidBridge && AndroidBridge.getFcmToken && AndroidBridge.getFcmToken();
      const scope0 = pushScope();
      if (fcm && scope0 && !localStorage.getItem('madrasati.push.' + scope0)) {
        const r = await pushSubscribe(scope0);
        if (r && r.ok && state.pushOn !== true) { state.pushOn = true; render(); }
        return;
      }
    } catch (err) {}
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
