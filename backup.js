/* ============================================================
   Tharwat car — النسخ الاحتياطي والاسترجاع (backup.js)
   نسخ واسترجاع وحذف لكل حساب، على قاعدة البيانات الحقيقية.
   العزل بين الحسابات متطبّق في القواعد (rules) مش هنا:
   كل حساب بيقرا ويكتب backups/<uid> بتاعه بس، والمالك بيقرا الكل.
   ============================================================ */
(function (global) {
  'use strict';

  const CFG = global.MADRASATI || {};
  /* أقصى حجم لنسخة واحدة: 15 ميجا.
     سقف الكتابة الواحدة في Realtime Database هو 16 ميجا من الـSDK
     (256 ميجا من الـREST بس)، فبنقف تحت السقف بميجا أمان. */
  const CAP = 15 * 1024 * 1024;
  const MAX_KEEP = 50;             /* أقصى عدد نسخ لكل حساب */
  const AUTO = 'auto';             /* عقدة الإعداد والتوقيت جوه مجلد الحساب */
  const LOG = 'log';               /* سجل العمليات جوه مجلد الحساب */

  /* كل عقد القاعدة اللي بتدخل في النسخة الكاملة — ما عدا backups و tokens.
     tokens مستثناة عن قصد: استرجاع توكنات قديمة بيوجّه الإشعارات لأجهزة ميتة. */
  const OWNER_NODES = [
    'admins', 'staffCodes', 'students', 'families', 'uids', 'familyLinks',
    'payRequests', 'ledger', 'announcements', 'chats', 'notifications',
    'settings', 'dir', 'trips', 'vehicles', 'alerts', 'addRequests',
    'seen', 'config', 'adminGroup', 'media', 'mediaPay'
  ];

  const LABEL = {
    admins: 'المشرفين', staffCodes: 'أكواد المشرفين', students: 'الطلاب',
    families: 'أولياء الأمور', uids: 'ربط الحسابات', familyLinks: 'روابط العائلات',
    payRequests: 'طلبات الدفع', ledger: 'الحركات المالية', announcements: 'الإعلانات',
    chats: 'المحادثات', notifications: 'الإشعارات', settings: 'إعدادات التطبيق',
    dir: 'دليل المشرفين', trips: 'الرحلات', vehicles: 'العربيات', alerts: 'البلاغات',
    addRequests: 'طلبات الإضافة', seen: 'علامات القراءة', config: 'إعداد الإدارة',
    adminGroup: 'روم المشرفين', media: 'الملفات والصور', mediaPay: 'صور إثبات الدفع'
  };

  /* اللي بيتقرا في النسخة */
  const READ_NODES = {
    owner: OWNER_NODES,
    staff: ['admins', 'payRequests', 'ledger', 'announcements'],
    parent: ['students', 'payRequests', 'ledger', 'notifications', 'seen', 'chats', 'media']
  };

  /* اللي بيترجع من النسخة — أضيق من اللي بيتقرا عن قصد */
  const WRITE_NODES = {
    owner: OWNER_NODES,
    staff: ['admins'],              /* رقم التليفون بس، مش الاسم ولا الصلاحيات */
    parent: ['chats', 'media', 'seen'] /* المحادثة وعلامات القراءة بس */
  };

  const SCOPE_LABEL = {
    owner: 'نسخة كاملة', staff: 'ملفات المشرف', parent: 'بيانات الطالب'
  };

  const ICON = {
    cloudUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18a4.2 4.2 0 0 1-.6-8.36 5.4 5.4 0 0 1 10.4-1.2A3.9 3.9 0 0 1 17.6 18H7z"/><path d="M12 16v-5"/><path d="M9.7 13.3 12 11l2.3 2.3"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v10"/><path d="M8.5 10.5 12 14l3.5-3.5"/><path d="M5 17.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-1.5"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 7h15"/><path d="M9.5 7V5.5A1.5 1.5 0 0 1 11 4h2a1.5 1.5 0 0 1 1.5 1.5V7"/><path d="M6.5 7l.8 12a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4L17.5 7"/><path d="M10.5 11v6M13.5 11v6"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .32 1.77l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.6 1.6 0 0 0 15 19.4a1.6 1.6 0 0 0-.97 1.46V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 9 19.4a1.6 1.6 0 0 0-1.77.32l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.6 1.6 0 0 0 4.6 15a1.6 1.6 0 0 0-1.46-.97H3a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 4.6 9a1.6 1.6 0 0 0-.32-1.77l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.6 1.6 0 0 0 9 4.6a1.6 1.6 0 0 0 .97-1.46V3a2 2 0 1 1 4 0v.1A1.6 1.6 0 0 0 15 4.6a1.6 1.6 0 0 0 1.77-.32l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.6 1.6 0 0 0 19.4 9v0c.28.6.86.99 1.46.97H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5.97z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5 19 6v6c0 4-3 7.2-7 8.5-4-1.3-7-4.5-7-8.5V6z"/><path d="m9 12 2.2 2.2L15.5 10"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8v5"/><circle cx="12" cy="16.5" r=".9" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="9"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M18 16.2H6l1.2-2.3V10a4.8 4.8 0 0 1 9.6 0v3.9z"/><path d="M10.4 18.6a1.7 1.7 0 0 0 3.2 0"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 9.5 17 19 7"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="6" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18" cy="12" r="1.7"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3.5h6.5L18 8v12a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20V5A1.5 1.5 0 0 1 7 3.5z"/><path d="M13 3.5V8h4.5"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.8 20c0-3.4 3.2-5.8 7.2-5.8s7.2 2.4 7.2 5.8"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19.5c0-3 2.5-5.2 5.5-5.2s5.5 2.2 5.5 5.2"/><path d="M16.5 5.2a3 3 0 0 1 0 5.6"/><path d="M18 14.6c1.7.6 3 2.2 3 4.3"/></svg>',
    sync: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 0-13.6-5.1L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 13.6 5.1L20 16"/><path d="M20 20v-4h-4"/></svg>'
  };

  const esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const TIME = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit' });
  const DAY = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });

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
  /* عدد بالعربي: 1 / 2 / 3-10 / 11+ */
  function arN(n, one, two, few, many) {
    n = Number(n) || 0;
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return n + ' ' + few;
    return n + ' ' + many;
  }

  function fmtSize(b) {
    b = Number(b) || 0;
    if (b < 1024) return b + ' بايت';
    if (b < 1048576) return Math.max(1, Math.round(b / 1024)) + ' كيلوبايت';
    return (b / 1048576).toFixed(1) + ' ميجابايت';
  }
  /* حجم UTF-8 من غير ما نبني نص كبير في الذاكرة:
     بنمشي على الشجرة ونحسب كل مفتاح وقيمة. */
  function utf8Len(str) {
    const s = String(str);
    let n = 0;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      if (c < 0x80) n += 1;
      else if (c < 0x800) n += 2;
      else if (c >= 0xd800 && c <= 0xdbff) { n += 4; i++; }
      else n += 3;
    }
    return n;
  }
  function bytesOf(v, depth) {
    depth = depth || 0;
    if (depth > 40) return 0;
    if (v === null || v === undefined) return 4;
    const t = typeof v;
    if (t === 'string') return utf8Len(v) + 2;
    if (t === 'number') return utf8Len(String(v));
    if (t === 'boolean') return v ? 4 : 5;
    if (Array.isArray(v)) {
      let n = 2;
      for (let i = 0; i < v.length; i++) n += bytesOf(v[i], depth + 1) + 1;
      return n;
    }
    if (t === 'object') {
      const keys = Object.keys(v);
      let n = 2;
      for (let i = 0; i < keys.length; i++) {
        n += utf8Len(keys[i]) + 4 + bytesOf(v[keys[i]], depth + 1);
      }
      return n;
    }
    return 0;
  }
  const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
  function countOf(v) {
    if (v == null) return 0;
    if (isObj(v)) return Object.keys(v).length;
    if (Array.isArray(v)) return v.length;
    return 1;
  }
  function nowId() { return Date.now() + '-' + Math.random().toString(36).slice(2, 7); }

  /* ---------------- الحالة ---------------- */
  const S = {
    screen: 'hub',
    busy: false,
    progress: 0,
    steps: [],
    list: null,
    last: null,
    log: null,
    auto: null,
    picked: null,
    more: '',
    preview: null,
    result: null,
    err: '',
    note: '',
    fromFile: null,
    autoChecked: false,
    targetUid: '',
    targetName: '',
    asked: null,
    autoErr: '',
    groupFilter: '',
    bulkResult: null,
    accounts: null,
    loadingAccounts: false
  };

  let CTX = { role: 'owner', uid: '', name: '', sids: [], fam: '', render: function () {}, toast: function () {} };
  let ROOT = null;

  function setCtx(c) {
    CTX = Object.assign({}, CTX, c || {});
    if (c && typeof c.demo === 'boolean') {
      DEMO = c.demo;
      if (DEMO && !Object.keys(D.data).length) seedDemo();
    }
  }

  /* بيانات معاينة واقعية — بتتستخدم في وضع ?demo=1 بس */
  function seedDemo() {
    const now = Date.now();
    D.data = {
      config: { adminUid: 'demo-admin' },
      settings: {
        adminName: 'Tharwat car', contact: { phone: '01505244825' },
        schedule: { depart: '06:45', back: '14:30', days: [0, 1, 2, 3, 4] },
        subscription: { amount: 400, renewalDay: 1 },
        payReminder: { on: true, fromDay: 1, toDay: 5, toParent: true, toStaff: true }
      },
      students: {
        s1: { name: 'بسنت ابوزيد', parentName: 'ابوزيد سليمان', grade: 'الثاني الابتدائي', family: '01018980882', paid: true, paidAt: now - 3600000, fee: 400 },
        s2: { name: 'عمر ابوزيد', parentName: 'ابوزيد سليمان', grade: 'الرابع الابتدائي', family: '01018980882', paid: true, paidAt: now - 3600000 },
        s3: { name: 'كريم مكي', parentName: 'أحمد مكي', grade: 'الثالث الإعدادي', family: '01096453875', paid: false }
      },
      families: { '01018980882': { phone: '01018980882', uid: 'demo-uid-01018980882' }, '01096453875': { phone: '01096453875', uid: 'demo-uid-01096453875' } },
      uids: { 'demo-uid-01018980882': { s1: true, s2: true }, 'demo-uid-01096453875': { s3: true } },
      admins: { 'demo-staff': { name: 'مصطفي ثروت', phone: '01231234123', active: true, by: 'demo-admin', at: now - 7200000 } },
      staffCodes: { 'demo-staff': { code: '12345678', phone: '01231234123', at: now - 7200000 } },
      payRequests: {
        s1: { r1: { sid: 's1', amount: 400, method: 'vodafone', status: 'approved', at: now - 7200000, byUid: 'demo-uid-01018980882', decidedByUid: 'demo-admin', decidedAt: now - 7100000, name: 'بسنت ابوزيد', family: '01018980882' } },
        s3: { r2: { sid: 's3', amount: 400, method: 'cash', status: 'pending', at: now - 3600000, byUid: 'demo-uid-01096453875', name: 'كريم مكي', family: '01096453875' } }
      },
      ledger: {
        s1: { e1: { sid: 's1', kind: 'add', amount: 50, reason: 'رحلة', at: now - 5400000, byUid: 'demo-admin', byName: 'Tharwat car' } },
        s3: { e2: { sid: 's3', kind: 'deduct', amount: 25, reason: 'خصم', at: now - 5400000, byUid: 'demo-staff', byName: 'مصطفي ثروت' } }
      },
      announcements: {
        a1: { text: 'الرحلة هتبدأ ٦:٤٥ الصبح من بكرة', at: now - 86400000, by: 'admin', byUid: 'demo-admin', byName: 'Tharwat car' },
        a2: { text: 'كل سنة وأنتم طيبين', at: now - 172800000, by: 'admin', byUid: 'demo-admin', byName: 'Tharwat car' }
      },
      chats: { '01018980882': { meta: { phone: '01018980882', at: now - 604800000, parentName: 'ابوزيد سليمان' }, messages: { m1: { text: 'تمام يا فندم، شكراً', from: 'parent', at: now - 7200000 } } } },
      notifications: { s1: { n1: { type: 'trip', text: 'تم وصول بسنت إلى المدرسة', at: now - 5000000, read: true } } },
      seen: { announcements: { s1: now - 86400000 } },
      dir: { s1: { name: 'بسنت ابوزيد', grade: 'الثاني الابتدائي', paid: true }, s2: { name: 'عمر ابوزيد', paid: true }, s3: { name: 'كريم مكي', paid: false } },
      trips: { t1: { name: 'رحلة الصبح', vehicleId: 'v1' } },
      vehicles: { v1: { name: 'عربية الإدارة', capacity: 14 } },
      media: { fam: { '01018980882': { i1: 'data:image/jpeg;base64,' + 'A'.repeat(9000) } } },
      mediaPay: { s1: { p1: 'data:image/jpeg;base64,' + 'B'.repeat(12000) } },
      alerts: {}, addRequests: {}, adminGroup: {}, familyLinks: {}
    };
  }

  /* ---------------- مخزن تجريبي (وضع المعاينة والاختبار) ----------------
     نفس الواجهة بالظبط، بس في الذاكرة. بيستخدم في وضع ?demo=1
     وفي اختبارات المنطق اللي بتتشاف من غير قاعدة بيانات. */
  let DEMO = false;
  const D = { data: {} };

  function dWalk(path, make) {
    const parts = String(path).split('/').filter(Boolean);
    let node = D.data;
    for (let i = 0; i < parts.length - 1; i++) {
      const k = parts[i];
      if (!isObj(node[k])) { if (!make) return null; node[k] = {}; }
      node = node[k];
    }
    return { parent: node, key: parts[parts.length - 1] };
  }
  function dGet(path) {
    const w = dWalk(path, false);
    if (!w) return null;
    const v = w.parent[w.key];
    return v === undefined ? null : JSON.parse(JSON.stringify(v));
  }
  function dSet(path, val) {
    const w = dWalk(path, true);
    if (val === null || val === undefined) delete w.parent[w.key];
    else w.parent[w.key] = JSON.parse(JSON.stringify(val));
  }
  function dPush(parent) {
    const k = '-demo' + Math.random().toString(36).slice(2, 12);
    return { key: k };
  }

  function fdb() {
    if (!global.firebase || !global.firebase.apps || !global.firebase.apps.length) {
      const e = new Error('OFFLINE'); throw e;
    }
    return global.firebase.app().database();
  }
  async function get(path) {
    if (DEMO) return dGet(path);
    const snap = await fdb().ref(path).get();
    return snap.exists() ? snap.val() : null;
  }
  async function set(path, val) {
    if (DEMO) return dSet(path, val);
    return fdb().ref(path).set(val);
  }
  async function del(path) {
    if (DEMO) return dSet(path, null);
    return fdb().ref(path).remove();
  }

  /* مفاتيح العقدة بس — من غير ما نحمّل الحمولات كلها في الذاكرة.
     ده اللي بيخلّي قائمة النسخ تفتح على موبايل حتى لو الحمولات كبيرة. */
  async function shallowKeys(path) {
    if (DEMO) {
      const v = dGet(path);
      return isObj(v) ? Object.keys(v) : [];
    }
    const app = global.firebase.app();
    const user = global.firebase.auth().currentUser;
    if (!user) throw new Error('OFFLINE');
    const token = await user.getIdToken();
    const base = String((CFG.firebase && CFG.firebase.databaseURL) || app.options.databaseURL).replace(/\/$/, '');
    const res = await fetch(base + '/' + path + '.json?shallow=true&auth=' + encodeURIComponent(token));
    if (!res.ok) throw new Error(res.status === 401 ? 'permission' : 'network');
    const v = await res.json();
    return isObj(v) ? Object.keys(v) : [];
  }

  function base() { return 'backups/' + CTX.uid; }
  function baseFor(uid) { return 'backups/' + (uid || CTX.uid); }
  function isForeign() { return CTX.role === 'owner' && ((!!S.targetUid && S.targetUid !== CTX.uid) || !!S.groupFilter); }
  function paint() { try { CTX.render(); } catch (e) {} }
  function toast(msg, isErr) { try { CTX.toast(msg, isErr); } catch (e) {} }

  function errText(e) {
    const c = (e && (e.code || e.message)) || '';
    if (c === 'OFFLINE' || c === 'SDK_MISSING') return 'مفيش اتصال بقاعدة البيانات دلوقتي.';
    if (/permission|denied/i.test(c)) return 'مش مسموح بالعملية دي من حسابك.';
    if (/network|unavailable|timeout/i.test(c)) return 'النت اتقطع. جرب تاني.';
    if (c === 'TOO_BIG') return 'النسخة أكبر من ١٥ ميجا، فمرفوضة.';
    if (c === 'EMPTY') return 'مفيش بيانات تتعملها نسخة من الحساب ده.';
    if (c === 'BAD_FILE') return 'الملف ده مش نسخة احتياطية من التطبيق.';
    return 'حصل خطأ. جرب تاني.';
  }

  /* ---------------- بناء الحمولة ---------------- */
  async function buildOwner() {
    const out = {};
    for (let i = 0; i < OWNER_NODES.length; i++) {
      const n = OWNER_NODES[i];
      const v = await get(n);
      /* Firebase ما بترجّعش كائنات فاضية، فمنسجلهاش */
      if (v !== null && !(isObj(v) && !Object.keys(v).length)) out[n] = v;
    }
    return out;
  }

  async function buildStaff(uid) {
    const out = {};
    const rec = await get('admins/' + uid);
    if (rec) out.admins = {} , out.admins[uid] = rec;

    const pr = await get('payRequests');
    const minePr = {};
    if (pr) Object.keys(pr).forEach(sid => {
      const bySid = pr[sid] || {};
      Object.keys(bySid).forEach(rid => {
        const r = bySid[rid];
        if (r && (r.decidedByUid === uid || r.byUid === uid)) {
          if (!minePr[sid]) minePr[sid] = {};
          minePr[sid][rid] = r;
        }
      });
    });
    if (Object.keys(minePr).length) out.payRequests = minePr;

    const led = await get('ledger');
    const mineLed = {};
    if (led) Object.keys(led).forEach(sid => {
      const bySid = led[sid] || {};
      Object.keys(bySid).forEach(eid => {
        const e = bySid[eid];
        if (e && e.byUid === uid) {
          if (!mineLed[sid]) mineLed[sid] = {};
          mineLed[sid][eid] = e;
        }
      });
    });
    if (Object.keys(mineLed).length) out.ledger = mineLed;

    const ann = await get('announcements');
    const mineAnn = {};
    if (ann) Object.keys(ann).forEach(aid => {
      const a = ann[aid];
      if (a && a.byUid === uid) mineAnn[aid] = a;
    });
    if (Object.keys(mineAnn).length) out.announcements = mineAnn;

    return out;
  }

  async function buildParent(c) {
    const out = {};
    const sids = c.sids || [];
    for (let i = 0; i < sids.length; i++) {
      const sid = sids[i];
      const st = await get('students/' + sid);
      if (st) { out.students = out.students || {}; out.students[sid] = st; }
      const pr = await get('payRequests/' + sid);
      if (pr) { out.payRequests = out.payRequests || {}; out.payRequests[sid] = pr; }
      const led = await get('ledger/' + sid);
      if (led) { out.ledger = out.ledger || {}; out.ledger[sid] = led; }
      const nf = await get('notifications/' + sid);
      if (nf) { out.notifications = out.notifications || {}; out.notifications[sid] = nf; }
      const sa = await get('seen/announcements/' + sid);
      if (sa != null) {
        out.seen = out.seen || {};
        out.seen.announcements = out.seen.announcements || {};
        out.seen.announcements[sid] = sa;
      }
    }
    if (c.fam) {
      const ch = await get('chats/' + c.fam);
      if (ch) { out.chats = {}; out.chats[c.fam] = ch; }
      const mf = await get('media/fam/' + c.fam);
      if (mf) { out.media = { fam: {} }; out.media.fam[c.fam] = mf; }
    }
    return out;
  }

  function buildPayload() {
    if (CTX.role === 'staff') return buildStaff(CTX.uid);
    if (CTX.role === 'parent') return buildParent(CTX);
    return buildOwner();
  }

  function countsOf(payload) {
    const o = {};
    Object.keys(payload).forEach(n => { o[n] = countOf(payload[n]); });
    return o;
  }

  /* ---------------- إنشاء نسخة ---------------- */
  const STEPS = {
    owner: ['قراءة بيانات الطلاب وأولياء الأمور', 'قراءة المدفوعات والحركات المالية', 'قراءة المحادثات والإعلانات والإشعارات', 'قراءة الملفات والمرفقات والإعدادات'],
    staff: ['قراءة ملفك وصلاحياتك', 'قراءة العمليات المالية اللي عملتها', 'قراءة سجلات الإضافات والخصومات', 'قراءة الإعلانات اللي نشرتها'],
    parent: ['قراءة بيانات الطالب', 'قراءة سجل الاشتراكات والمدفوعات', 'قراءة المحادثة مع الإدارة', 'قراءة الإشعارات وسجل الرحلات']
  };

  function stepList() {
    const base = STEPS[CTX.role] || STEPS.owner;
    return base.map(t => ({ t: t, s: 'wait' }))
      .concat([
        { t: 'ضغط النسخة وحساب الحجم', s: 'wait' },
        { t: 'حفظ النسخة في السحابة', s: 'wait' },
        { t: 'تسجيل العملية في السجل', s: 'wait' }
      ]);
  }

  function setStep(i, s) {
    if (S.steps[i]) S.steps[i].s = s;
    S.progress = Math.round((i + (s === 'done' ? 1 : s === 'run' ? 0.5 : 0)) / S.steps.length * 100);
    paint();
  }

  async function create(kind, label) {
    S.err = '';
    S.screen = 'create';
    S.busy = true;
    S.progress = 2;
    S.steps = stepList();
    paint();
    let id = null;
    try {
      const payload = await buildPayload();
      const n = Object.keys(payload).length;
      for (let i = 0; i < 4; i++) {
        if (DEMO) await new Promise(r => setTimeout(r, 420));
        setStep(i, 'done');
      }
      const size = bytesOf(payload);
      setStep(4, 'run');
      if (!n) throw new Error('EMPTY');
      if (size > CAP) { const e = new Error('TOO_BIG'); e.size = size; throw e; }
      setStep(4, 'done');

      setStep(5, 'run');
      const ref = DEMO ? dPush(base()) : fdb().ref(base()).push();
      id = ref.key;
      const meta = {
        label: String(label || (kind === 'auto' ? 'نسخة تلقائية' : (SCOPE_LABEL[CTX.role] || 'نسخة'))).slice(0, 80),
        kind: kind || 'manual',
        createdAt: Date.now(),
        createdByUid: CTX.uid,
        createdByName: String(CTX.name || '').slice(0, 80),
        scope: CTX.role,
        sizeBytes: size,
        counts: countsOf(payload)
      };
      await set(base() + '/' + id, { meta: meta, payload: payload });
      setStep(5, 'done');

      setStep(6, 'run');
      await prune();
      await logWrite('create', id, meta.scope, meta.counts);
      setStep(6, 'done');

      S.result = { action: 'create', id: id, meta: meta };
      S.list = null;
      S.screen = 'done';
      S.busy = false;
      paint();
      toast('اتعملت النسخة · ' + fmtSize(size));
    } catch (e) {
      S.busy = false;
      S.err = e && e.message === 'TOO_BIG'
        ? 'النسخة أكبر من ١٥ ميجا (' + fmtSize(e.size) + ') فمرفضتش أحفظها. امسح شوية صور قديمة وجرب تاني.'
        : errText(e);
      S.screen = 'error';
      paint();
    }
  }

  async function prune() {
    const all = await get(base());
    if (!all) return;
    const items = Object.keys(all)
      .filter(k => k !== AUTO && k !== LOG)
      .map(k => ({ id: k, at: (all[k] && all[k].meta && all[k].meta.createdAt) || 0 }))
      .sort((a, b) => b.at - a.at);
    const extra = items.slice(MAX_KEEP);
    for (let i = 0; i < extra.length; i++) await del(base() + '/' + extra[i].id);
  }

  async function logWrite(action, id, scope, counts, target) {
    try {
      const at = Date.now();
      const entry = {
        uid: CTX.uid,
        name: String(CTX.name || '').slice(0, 80),
        action: action,
        backupId: String(id || ''),
        scope: String(scope || CTX.role),
        counts: counts || null,
        at: at
      };
      if (target) entry.target = String(target);
      await set(base() + '/' + LOG + '/' + at + '-' + Math.random().toString(36).slice(2, 6), entry);
    } catch (e) { /* السجل مش بيمنع العملية */ }
  }

  /* ---------------- قراءة القائمة ---------------- */
  async function loadList(force) {
    if (S.list && !force) return S.list;
    const root = baseFor(S.targetUid);
    const keys = (await shallowKeys(root)).filter(k => k !== AUTO && k !== LOG);
    const out = [];
    for (let i = 0; i < keys.length; i++) {
      const meta = await get(root + '/' + keys[i] + '/meta');
      if (!meta) continue;
      out.push({ id: keys[i], meta: meta });
    }
    out.sort((a, b) => (b.meta.createdAt || 0) - (a.meta.createdAt || 0));
    const filt = out.filter(it => !S.groupFilter || (it.meta && it.meta.targetUid === S.groupFilter));
    S.list = filt;
    S.last = filt[0] || null;
    return filt;
  }

  /* حمولة نسخة واحدة بس وقت الحاجة — مش كل النسخ مرة واحدة */
  async function payloadOf(id) {
    const it = itemById(id);
    if (it && it.payload) return it.payload;
    const p = await get(baseFor(S.targetUid) + '/' + id + '/payload');
    if (it) it.payload = p || {};
    return p || {};
  }

  /* المالك: كل حسابات عنده نسخ، بالاسم */
  /* كل الحسابات اللي ليها نسخ: اللي عملها بنفسه في مساحته،
     واللي المالك عملها له في مساحته (النسخ المجمّعة).
     الاسم من النسخة نفسها، فحساب اتمسح أو اتغيّر ايمه لسه بيبان. */
  async function loadAccounts() {
    const groups = {};
    const add = (key, meta, mine) => {
      if (!key) return;
      const g = groups[key] || (groups[key] = { uid: key, n: 0, last: null, name: '', mine: !!mine, phone: '' });
      g.n++;
      if (!g.last || (meta.createdAt || 0) > (g.last.createdAt || 0)) g.last = meta;
      if (!g.name) g.name = meta.targetName || meta.createdByName || '';
      if (!g.phone && meta.targetPhone) g.phone = meta.targetPhone;
    };

    const uids = await shallowKeys('backups');
    for (let i = 0; i < uids.length; i++) {
      const uid = uids[i];
      const ids = (await shallowKeys('backups/' + uid)).filter(k => k !== LOG && k !== AUTO);
      for (let j = 0; j < ids.length; j++) {
        const meta = await get('backups/' + uid + '/' + ids[j] + '/meta');
        if (!meta) continue;
        if (uid === CTX.uid && meta.targetUid) add(meta.targetUid, meta, true);
        else if (uid === CTX.uid && meta.scope === 'owner') add('__self__', meta, true);
        else add(uid, meta, false);
      }
    }
    const out = Object.keys(groups).map(k => {
      const g = groups[k];
      if (k === '__self__') { g.name = g.name || 'حسابي'; g.self = true; }
      if (!g.name) g.name = 'حساب ' + String(k).slice(0, 6);
      return g;
    });
    out.sort((a, b) => ((b.last && b.last.createdAt) || 0) - ((a.last && a.last.createdAt) || 0));
    S.accounts = out;
    return out;
  }

  async function loadLog() {
    const all = await get(base() + '/' + LOG);
    const out = [];
    if (all) Object.keys(all).forEach(k => { out.push(Object.assign({ id: k }, all[k])); });
    out.sort((a, b) => (b.at || 0) - (a.at || 0));
    S.log = out.slice(0, 50);
    return S.log;
  }

  async function loadAuto() {
    const a = await get(base() + '/' + AUTO);
    S.auto = Object.assign({ on: false, hour: 22, lastAt: 0 }, a || {});
    return S.auto;
  }

  async function saveAuto(patch) {
    const next = Object.assign({}, S.auto || {}, patch);
    /* بنكتب الأول، وبعدين بنحدّث الشاشة — عشان ما نقولش «اتحفظ» وهي مرفوضة */
    await set(base() + '/' + AUTO, {
      on: !!next.on,
      hour: Number(next.hour) || 0,
      lastAt: Number(next.lastAt) || 0
    });
    S.auto = next;
    S.autoErr = '';
  }

  /* نسخة تلقائية: بتتنفّذ لما التطبيق يفتح بعد الميعاد المختار */
  async function maybeAuto() {
    if (S.autoChecked || !CTX.uid) return;
    S.autoChecked = true;
    try {
      await loadAuto();
      const a = S.auto;
      if (!a || !a.on) return;
      const now = new Date();
      const due = new Date(now.getFullYear(), now.getMonth(), now.getDate(), Number(a.hour) || 0, 0, 0).getTime();
      if (Date.now() < due) return;
      if ((a.lastAt || 0) >= due) return;
      await create('auto', 'نسخة تلقائية');
      await saveAuto({ lastAt: Date.now() });
    } catch (e) { /* مش هيوقف التطبيق */ }
  }

  /* ---------------- نسخة لكل حساب (المالك) ---------------- */
  async function bulkRun() {
    S.err = '';
    S.screen = 'create';
    S.busy = true;
    S.progress = 2;
    S.steps = [
      { t: 'قراءة المشرفين', s: 'wait' },
      { t: 'قراءة أولياء الأمور وطلابهم', s: 'wait' },
      { t: 'حفظ نسخة لكل حساب في مساحتك', s: 'wait' },
      { t: 'تسجيل العملية', s: 'wait' }
    ];
    paint();
    try {
      const admins = (await get('admins')) || {};
      const fams = (await get('families')) || {};
      const uids = (await get('uids')) || {};
      const accounts = [];
      Object.keys(admins).forEach(uid => {
        const a = admins[uid] || {};
        accounts.push({ uid: uid, scope: 'staff', name: a.name || '', phone: a.phone || '' });
      });
      Object.keys(fams).forEach(phone => {
        const f = fams[phone] || {};
        if (!f.uid) return;
        accounts.push({ uid: f.uid, scope: 'parent', name: f.parentName || f.name || '', phone: phone, fam: phone, sids: Object.keys(uids[f.uid] || {}) });
      });
      for (let i = 0; i < accounts.length; i++) {
        const a = accounts[i];
        if (a.name) continue;
        try {
          if (a.sids && a.sids.length) a.name = String((await get('students/' + a.sids[0] + '/parentName')) || '');
        } catch (e) {}
        if (!a.name && a.phone) {
          try { const cm = await get('chats/' + a.phone + '/meta'); if (cm && cm.parentName) a.name = String(cm.parentName); } catch (e) {}
        }
      }
      setStep(0, 'done');
      setStep(1, 'done');
      setStep(2, 'run');
      let made = 0, skipped = 0, tooBig = 0;
      for (let i = 0; i < accounts.length; i++) {
        const a = accounts[i];
        let payload = null;
        try {
          payload = a.scope === 'staff' ? await buildStaff(a.uid) : await buildParent({ sids: a.sids || [], fam: a.fam });
        } catch (e) { skipped++; continue; }
        if (!payload || !Object.keys(payload).length) { skipped++; continue; }
        const size = bytesOf(payload);
        if (size > CAP) { tooBig++; continue; }
        const id = (DEMO ? dPush(base()) : fdb().ref(base()).push()).key;
        await set(base() + '/' + id, {
          meta: {
            label: ((a.name || 'حساب') + (a.phone ? ' · ' + a.phone : '')).slice(0, 80),
            kind: 'manual',
            createdAt: Date.now(),
            createdByUid: CTX.uid,
            createdByName: String(CTX.name || '').slice(0, 80),
            scope: a.scope,
            sizeBytes: size,
            counts: countsOf(payload),
            targetUid: a.uid,
            targetName: String(a.name || '').slice(0, 80),
            targetPhone: String(a.phone || '')
          },
          payload: payload
        });
        made++;
        S.progress = 10 + Math.round(((i + 1) / accounts.length) * 85);
        if (i % 2 === 0) paint();
      }
      await prune();
      setStep(2, 'done');
      setStep(3, 'run');
      await logWrite('create', 'bulk', 'owner', { accounts: made }, '');
      setStep(3, 'done');
      S.result = { action: 'bulk', made: made, skipped: skipped, tooBig: tooBig, total: accounts.length };
      S.list = null;
      S.accounts = null;
      S.busy = false;
      S.screen = 'done';
      paint();
    } catch (e) {
      S.busy = false;
      S.err = errText(e);
      S.screen = 'error';
      paint();
    }
  }

  /* ---------------- حذف ---------------- */
  async function remove(id) {
    const item = (S.list || []).filter(x => x.id === id)[0];
    await del(base() + '/' + id);
    await logWrite('delete', id, item && item.meta ? item.meta.scope : CTX.role, item && item.meta ? item.meta.counts : null);
    S.list = null;
    S.picked = null;
    S.more = '';
    await loadList(true);
    toast('اتشالت النسخة — البيانات الأصلية زي ما هي');
    paint();
  }

  /* ---------------- تحميل ملف ---------------- */
  function downloadOne(item) {
    const doc = {
      app: CFG.appName || 'Tharwat car',
      version: CFG.version || '',
      exportedAt: Date.now(),
      meta: item.meta,
      payload: item.payload
    };
    const name = 'tharwat-backup-' + (item.meta.scope || 'owner') + '-' + new Date(item.meta.createdAt || Date.now()).toISOString().slice(0, 10) + '.json';
    try {
      const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { try { URL.revokeObjectURL(url); a.remove(); } catch (e) {} }, 2000);
      toast('الملف اتحمّل على الجهاز');
    } catch (e) { toast('المتصفح مش قادر يحمّل الملف', true); }
  }

  function readFile(file) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => {
        try {
          const d = JSON.parse(String(fr.result || ''));
          if (!d || !d.payload || typeof d.payload !== 'object') throw new Error('BAD_FILE');
          resolve(d);
        } catch (e) { reject(new Error('BAD_FILE')); }
      };
      fr.onerror = () => reject(new Error('BAD_FILE'));
      fr.readAsText(file);
    });
  }

  /* ---------------- الاسترجاع: خطة وعدّ ---------------- */
  function allowedWrite(node) {
    /* مفتاح الملكية مش بيدخل في أي استرجاع غير استرجاع المالك نفسه */
    if (node === 'config' && !CTX.ownConfig) return false;
    return (WRITE_NODES[CTX.role] || []).indexOf(node) !== -1;
  }

  /* اسم مقروء للسجل — عشان الحذف يبان بالاسم مش بالرقم بس */
  function recName(node, key, val) {
    const v = val || {};
    if (node === 'students' || node === 'admins') return String(v.name || key).slice(0, 40);
    if (node === 'families') return String(v.phone || key);
    if (node === 'announcements') return String(v.text || key).slice(0, 30);
    if (node === 'payRequests' || node === 'ledger' || node === 'chats' || node === 'notifications') return String(key);
    return String(key);
  }

  function diffNode(node, cur, next) {
    const a = isObj(cur) ? cur : {};
    const b = isObj(next) ? next : {};
    let add = 0, del = 0, upd = 0, same = 0;
    const addN = [], delN = [], updN = [];
    Object.keys(b).forEach(k => {
      if (!(k in a)) { add++; if (addN.length < 4) addN.push(recName(node, k, b[k])); }
      else if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) { upd++; if (updN.length < 4) updN.push(recName(node, k, b[k])); }
      else same++;
    });
    Object.keys(a).forEach(k => { if (!(k in b)) { del++; if (delN.length < 4) delN.push(recName(node, k, a[k])); } });
    return { add: add, del: del, upd: upd, same: same, addN: addN, delN: delN, updN: updN, curN: countOf(cur), nextN: countOf(next) };
  }

  /* خطة الاسترجاع: كل عملية كتابة بمسارها، وصف لكل قسم قبل الكتابة */
  async function planRestore(payload, scope) {
    const ops = [];
    const rows = [];

    if (CTX.role === 'owner') {
      /* نسخة المالك الكاملة بتستبدل العقد كلها.
         نسخة حساب تاني (أو نسخة جزئية) بتندمج سجل بسجل عشان ما تمسحش باقي السجلات. */
      const whole = !isForeign() && scope === 'owner';
      for (let i = 0; i < OWNER_NODES.length; i++) {
        const node = OWNER_NODES[i];
        if (!(node in payload)) continue;
        const cur = await get(node);
        const d = diffNode(node, cur, payload[node]);
        const row = Object.assign({ node: node, label: LABEL[node] || node, merge: !whole }, d);
        if (!whole) { row.keep = d.del || 0; row.keepN = d.delN || []; row.del = 0; row.delN = []; }
        rows.push(row);
        if (whole) {
          if (d.add || d.del || d.upd) ops.push({ path: node, value: payload[node] });
        } else {
          const recs = isObj(payload[node]) ? payload[node] : {};
          Object.keys(recs).forEach(k => {
            const old = isObj(cur) ? cur[k] : undefined;
            if (old === undefined || JSON.stringify(old) !== JSON.stringify(recs[k])) {
              ops.push({ path: node + '/' + k, value: recs[k] });
            }
          });
        }
      }
      return { ops: ops, rows: rows, whole: whole };
    }

    if (CTX.role === 'staff') {
      const cur = await get('admins/' + CTX.uid);
      const rec = (payload.admins || {})[CTX.uid] || null;
      const row = { node: 'admins', label: 'ملفك: رقم التليفون', add: 0, del: 0, upd: 0, curN: countOf(cur), nextN: rec ? 1 : 0 };
      if (rec && cur && rec.phone !== cur.phone) {
        row.upd++;
        ops.push({ path: 'admins/' + CTX.uid + '/phone', value: String(rec.phone || '') });
      }
      rows.push(row);
      rows.push({ node: 'skip-name', label: 'اسمك وصلاحياتك', skip: true, note: 'بتترجع من الإدارة بس' });
      rows.push({ node: 'skip-fin', label: 'العمليات المالية والإعلانات', skip: true, note: 'مش بتترجع — إعادتها كانت هتكرر حركات مالية' });
      return { ops: ops, rows: rows };
    }

    /* ولي الأمر: المحادثة والصور وعلامات القراءة بتترجع على طول.
       البيانات المالية (الطالب، المدفوعات، الطلبات، الإشعارات) القواعد مش بتسمح
       لولي الأمر يكتبها — فبنتحولها لطلب للإدارة، والإدارة بترجعها بضغطة من شاشة نسخ الحسابات. */
    const fam = CTX.fam;
    const ask = [];
    const chNext = (payload.chats || {})[fam] || null;
    const msgsNext = (chNext && chNext.messages) || {};
    const msgsCur = (fam ? await get('chats/' + fam + '/messages') : null) || {};
    let addM = 0;
    Object.keys(msgsNext).forEach(mid => {
      const m = msgsNext[mid];
      if (!m || m.from !== 'parent') return;
      if (!(mid in msgsCur)) { addM++; ops.push({ path: 'chats/' + fam + '/messages/' + mid, value: m }); }
    });
    rows.push({ node: 'chats', label: 'محادثتك مع الإدارة', add: addM, del: 0, upd: 0, curN: countOf(msgsCur), nextN: countOf(msgsNext) });

    const mNext = ((payload.media || {}).fam || {})[fam] || null;
    if (mNext) {
      const mCur = (fam ? await get('media/fam/' + fam) : null) || {};
      let addI = 0;
      Object.keys(mNext).forEach(mid => {
        if (!(mid in mCur)) { addI++; ops.push({ path: 'media/fam/' + fam + '/' + mid, value: mNext[mid] }); }
      });
      rows.push({ node: 'media', label: 'صور المحادثة', add: addI, del: 0, upd: 0, curN: countOf(mCur), nextN: countOf(mNext) });
    }

    const seenNext = ((payload.seen || {}).announcements) || {};
    let seenOps = 0;
    for (const sid of Object.keys(seenNext)) {
      const cur = await get('seen/announcements/' + sid);
      if (Number(seenNext[sid]) !== Number(cur || 0)) {
        seenOps++;
        ops.push({ path: 'seen/announcements/' + sid, value: Number(seenNext[sid]) || 0 });
      }
    }
    rows.push({ node: 'seen', label: 'علامات القراءة', add: 0, del: 0, upd: seenOps, curN: Object.keys(seenNext).length, nextN: Object.keys(seenNext).length });

    /* الباقي: بيتعرض بالاسم والعدد، وبيتبعت طلب للإدارة */
    const stNext = payload.students || {};
    const stCur = {};
    for (const sid of Object.keys(stNext)) { stCur[sid] = await get('students/' + sid); }
    const stRow = { node: 'students', label: 'بيانات الطالب', add: 0, del: 0, upd: 0, curN: 0, nextN: 0, ask: true, note: 'هيتبعت طلب للإدارة' };
    for (const sid of Object.keys(stNext)) {
      stRow.nextN++;
      if (!stCur[sid]) stRow.add++;
      else if (JSON.stringify(stCur[sid]) !== JSON.stringify(stNext[sid])) stRow.upd++;
      if (stCur[sid]) stRow.curN++;
    }
    rows.push(stRow);
    if (stRow.add || stRow.upd) ask.push('بيانات الطالب');

    const prNext = payload.payRequests || {};
    let prN = 0, prCur = 0;
    for (const sid of Object.keys(prNext)) {
      const cur = (await get('payRequests/' + sid)) || {};
      prN += countOf(prNext[sid]);
      prCur += countOf(cur);
    }
    rows.push({ node: 'payRequests', label: 'طلبات الدفع', add: 0, del: 0, upd: prN ? 1 : 0, curN: prCur, nextN: prN, ask: true, note: 'هيتبعت طلب للإدارة' });
    if (prN) ask.push('طلبات الدفع');

    const ledNext = payload.ledger || {};
    let ledN = 0;
    for (const sid of Object.keys(ledNext)) ledN += countOf(ledNext[sid]);
    rows.push({ node: 'ledger', label: 'الحركات المالية', add: 0, del: 0, upd: ledN ? 1 : 0, curN: ledN, nextN: ledN, ask: true, note: 'هيتبعت طلب للإدارة' });
    if (ledN) ask.push('الحركات المالية');

    const nfNext = payload.notifications || {};
    let nfN = 0;
    for (const sid of Object.keys(nfNext)) nfN += countOf(nfNext[sid]);
    rows.push({ node: 'notifications', label: 'الإشعارات', add: 0, del: 0, upd: nfN ? 1 : 0, curN: nfN, nextN: nfN, ask: true, note: 'هيتبعت طلب للإدارة' });
    if (nfN) ask.push('الإشعارات');

    rows.push({ node: 'skip-fam', label: 'ربط الحساب بالعائلة', skip: true, note: 'بيتم من الإدارة لما تسجل دخول من الجهاز الجديد' });
    return { ops: ops, rows: rows, ask: ask };
  }

  async function runRestore(payload, scope, srcId, label) {
    S.busy = true;
    S.err = '';
    S.screen = 'create';
    S.progress = 3;
    S.steps = [
      { t: 'مراجعة البيانات اللي هتترجع', s: 'run' },
      { t: 'أخذ نسخة من الوضع الحالي', s: 'wait' },
      { t: 'كتابة البيانات', s: 'wait' },
      { t: 'تسجيل العملية', s: 'wait' }
    ];
    paint();
    try {
      const plan = await planRestore(payload, scope);
      setStep(0, 'done');

      /* نسخة أمان قبل أي كتابة — العقد اللي هتتلمس بس */
      setStep(1, 'run');
      let before;
      if (CTX.role === 'owner') {
        before = {};
        const nodes = Object.keys(payload);
        for (let k = 0; k < nodes.length; k++) {
          const v = await get(nodes[k]);
          if (v !== null) before[nodes[k]] = v;
        }
      } else {
        before = await buildPayload();
      }
      if (Object.keys(before).length) {
        const size = bytesOf(before);
        if (size <= CAP) {
          const ref = DEMO ? dPush(base()) : fdb().ref(base()).push();
          await set(ref.key ? base() + '/' + ref.key : base(), {
            meta: {
              label: 'قبل الاسترجاع', kind: 'pre', createdAt: Date.now(),
              createdByUid: CTX.uid, createdByName: String(CTX.name || '').slice(0, 80),
              scope: CTX.role, sizeBytes: size, counts: countsOf(before)
            },
            payload: before
          });
          await prune();
        }
      }
      setStep(1, 'done');

      setStep(2, 'run');
      let done = 0;
      for (let i = 0; i < plan.ops.length; i++) {
        const op = plan.ops[i];
        await set(op.path, op.value);
        done++;
        S.progress = Math.round(50 + (done / plan.ops.length) * 40);
        if (i % 3 === 0) paint();
      }
      setStep(2, 'done');

      setStep(3, 'run');
      if (plan.ask && plan.ask.length && CTX.role === 'parent') {
        const sid = (CTX.sids || [])[0] || '';
        const ref = DEMO ? dPush('alerts') : fdb().ref('alerts').push();
        await set('alerts/' + ref.key, {
          sid: sid,
          name: String(CTX.name || 'ولي أمر').slice(0, 60),
          text: ('طلب استرجاع من نسخة احتياطية: ' + plan.ask.join('، ') + (label ? ' — ' + String(label) : '')).slice(0, 300),
          at: Date.now(),
          kind: 'report'
        });
        S.asked = plan.ask;
      }
      const counts = {};
      plan.rows.forEach(r => { if (!r.skip) counts[r.node] = r.nextN; });
      await logWrite('restore', srcId || 'file', scope || CTX.role, counts, isForeign() ? S.targetUid : '');
      setStep(3, 'done');

      S.result = { action: 'restore', ops: plan.ops.length, rows: plan.rows, label: label || '' };
      if (!(plan.ask && plan.ask.length)) S.asked = null;
      S.list = null;
      S.busy = false;
      S.screen = 'done';
      paint();
      toast('تم الاسترجاع · ' + done + ' عملية');
    } catch (e) {
      S.busy = false;
      S.err = errText(e);
      S.screen = 'error';
      paint();
    }
  }

  /* ---------------- الواجهة ---------------- */
  function isP() { return CTX.role === 'parent'; }

  function head(title) {
    const back = '<button class="' + (isP() ? 'icon-btn' : 'a-icon a-icon--ghost') + '" data-bk="back" title="رجوع">' + ICON.back + '</button>';
    return isP()
      ? '<div class="subhead">' + back + '<h2>' + esc(title) + '</h2></div>'
      : '<div class="a-sub">' + back + '<h2>' + esc(title) + '</h2></div>';
  }

  function hero() {
    return '<div class="bk-hero">' +
      '<svg viewBox="0 0 220 120" fill="none" aria-hidden="true">' +
        '<path d="M62 84a22 22 0 0 1-3.2-43.8 28 28 0 0 1 53.6-6.4A20 20 0 0 1 118 84H62z" fill="currentColor" opacity=".16"/>' +
        '<path d="M84 62a12 12 0 1 1 10.5-18" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" opacity=".55"/>' +
        '<path d="M96 44a12 12 0 1 1-9.6 18.6" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" opacity=".55"/>' +
        '<path d="M88 47l-4 6 7 1" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>' +
        '<path d="M146 88V66c0-3.3 2.7-6 6-6h14c3.3 0 6 2.7 6 6v22" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" opacity=".4"/>' +
        '<ellipse cx="159" cy="66" rx="13" ry="5" stroke="currentColor" stroke-width="3.2" opacity=".4"/>' +
        '<ellipse cx="159" cy="77" rx="13" ry="5" stroke="currentColor" stroke-width="3.2" opacity=".4"/>' +
        '<path d="M112 96l16 6 16-6V82c0-8-7-13-16-16-9 3-16 8-16 16v14z" fill="currentColor" opacity=".2"/>' +
        '<path d="M121 88l6 5 10-10" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>' +
      '</svg></div>';
  }

  const BADGE = { owner: 'كل البيانات', staff: 'ملفات المشرف فقط', parent: 'بيانات الطالب' };
  function tagOf(item) {
    const sc = (item.meta && item.meta.scope) || 'owner';
    if (item.meta && item.meta.kind === 'pre') return 'قبل الاسترجاع';
    if (item.meta && item.meta.kind === 'auto') return 'تلقائية';
    return BADGE[sc] || 'نسخة';
  }

  function titleOf(item) {
    const m = item.meta || {};
    return (m.label || SCOPE_LABEL[m.scope] || 'نسخة') + ' - ' + fmtDay(m.createdAt);
  }

  function subOf(item) {
    const m = item.meta || {};
    return 'الساعة ' + fmtTime(m.createdAt) + ' · الحجم ' + fmtSize(m.sizeBytes);
  }

  function countsLine(counts) {
    if (!counts) return '';
    const keys = Object.keys(counts).filter(k => counts[k] > 0).slice(0, 4);
    return keys.map(k => (LABEL[k] || k) + ': ' + counts[k]).join(' · ');
  }

  /* ---- الشاشة 1: المركز ---- */
  function viewHub() {
    ensureList();
    ensureAuto();
    const last = S.last;
    const n = (S.list || []).length;
    const auto = S.auto || { on: false, hour: 22 };
    return '<div class="stack">' +
      head('النسخ الاحتياطي والاسترجاع') +
      '<p class="bk-sub">احفظ بياناتك بأمان، واسترجعها في أي وقت.</p>' +
      hero() +
      '<button class="bk-cta" data-bk="create">' + ICON.cloudUp + '<span>إنشاء نسخة احتياطية الآن</span></button>' +
      '<button class="bk-row" data-bk="restore-list">' + ICON.download + '<span class="bk-row-t">استرجاع نسخة احتياطية</span></button>' +
      '<button class="bk-row" data-bk="list">' + ICON.trash + '<span class="bk-row-t">إدارة النسخ المحفوظة</span>' +
        (n ? '<span class="bk-pill">' + n + '</span>' : '') + '</button>' +
      (CTX.role === 'owner' ? '<button class="bk-row" data-bk="accounts">' + ICON.users +
        '<span class="bk-row-t">نسخ الحسابات التانية' +
          '<span class="bk-row-s">كل حساب ونسخه، وتقدر تسترجع أي نسخة لصاحبها</span></span>' +
        (accountsCount() ? '<span class="bk-pill">' + accountsCount() + '</span>' : '') + '</button>' : '') +
      '<button class="bk-row" data-bk="auto">' + ICON.gear +
        '<span class="bk-row-t">إعدادات النسخ التلقائي' +
          '<span class="bk-row-s">بتتعمل أول ما تفتح التطبيق بعد الميعاد</span></span>' +
        '<span class="bk-pill' + (auto.on ? ' bk-pill--on' : '') + '">' + (auto.on ? 'مفعّل' : 'مش مفعّل') + '</span></button>' +
      '<div class="bk-last">' +
        '<div class="bk-last-c"><span class="bk-last-l">آخر نسخة احتياطية</span>' +
          '<span class="bk-last-v">' + (last ? esc(fmtWhen(last.meta.createdAt)) : 'مفيش نسخة لسه') + '</span></div>' +
        '<div class="bk-last-c"><span class="bk-last-l">حجم النسخة</span>' +
          '<span class="bk-last-v">' + (last ? esc(fmtSize(last.meta.sizeBytes)) : '—') + '</span></div>' +
      '</div>' +
      '<p class="hint">' + esc(scopeHint()) + '</p>' +
      '<button class="bk-link" data-bk="log">سجل عمليات النسخ والاسترجاع</button>' +
    '</div>';
  }

  function scopeHint() {
    if (CTX.role === 'owner') return 'النسخة الكاملة بتشمل كل بيانات التطبيق ما عدا توكنات الإشعارات. كل حساب عنده نسخه لوحده، ومحدش يقدر يقرا نسخة غيره.';
    if (CTX.role === 'staff') return 'نسختك بتشمل ملفك والعمليات المالية والإعلانات اللي عملتها إنت بس. الاسترجاع بيرجّع رقم تليفونك بس؛ اسمك وصلاحياتك وأي حاجة تانية في ملفك بتترجع من الإدارة.';
    return 'نسختك بتشمل بيانات الطالب وسجل المدفوعات والمحادثة والإشعارات. الاسترجاع بيرجّع المحادثة وعلامات القراءة بس، مش المدفوعات.';
  }

  /* ---- الشاشة 2: الإنشاء ---- */
  function viewCreate() {
    const p = Math.max(0, Math.min(100, S.progress || 0));
    const C = 327;
    const items = S.steps.map(st =>
      '<li class="bk-chk bk-chk--' + st.s + '">' +
        '<span class="bk-chk-i">' + (st.s === 'done' ? ICON.check : st.s === 'run' ? '<span class="bk-spin"></span>' : '') + '</span>' +
        '<span class="bk-chk-t">' + esc(st.t) + (st.s === 'run' ? '…' : '') + '</span>' +
      '</li>').join('');
    return '<div class="stack">' +
      head('إنشاء نسخة احتياطية') +
      '<div class="bk-ring">' +
        '<svg viewBox="0 0 120 120">' +
          '<circle class="bk-ring-b" cx="60" cy="60" r="52"></circle>' +
          '<circle class="bk-ring-f" cx="60" cy="60" r="52" stroke-dasharray="' + C + '" stroke-dashoffset="' + (C * (1 - p / 100)).toFixed(1) + '"></circle>' +
        '</svg>' +
        '<div class="bk-ring-in">' + ICON.cloudUp + '<b>' + p + '%</b></div>' +
      '</div>' +
      '<p class="bk-mid"><b>جاري إنشاء النسخة الاحتياطية…</b><span>يرجى الانتظار وعدم إغلاق التطبيق</span></p>' +
      '<ul class="bk-chks">' + items + '</ul>' +
      '<div class="bk-note">' + ICON.alert + '<span>قد تستغرق العملية بضع دقائق حسب حجم البيانات.</span></div>' +
    '</div>';
  }

  /* ---- الشاشة 3: النسخ المحفوظة ---- */
  function viewList() {
    ensureList();
    const list = S.list || [];
    const rows = list.map(it => {
      const open = S.more === it.id;
      return '<div class="bk-item' + (open ? ' bk-item--open' : '') + '">' +
        '<div class="bk-item-top">' +
          '<button class="bk-item-main" data-bk="more" data-id="' + esc(it.id) + '">' +
            '<span class="bk-item-t">' + esc(titleOf(it)) + '</span>' +
            '<span class="bk-item-s">' + esc(subOf(it)) + '</span>' +
          '</button>' +
          '<span class="bk-badge">' + esc(tagOf(it)) + '</span>' +
          '<button class="bk-item-ic" data-bk="more" data-id="' + esc(it.id) + '" title="خيارات">' + ICON.more + '</button>' +
        '</div>' +
        (open && S.confirmDel === it.id
          ? '<div class="bk-actions bk-actions--ask">' +
              '<span class="bk-ask">هتشيل النسخة دي من السحابة. البيانات الأصلية مش هتتأثر.</span>' +
              '<button class="bk-act bk-act--del" data-bk="del-yes" data-id="' + esc(it.id) + '">' + ICON.trash + ' احذف</button>' +
              '<button class="bk-act" data-bk="del-no" data-id="' + esc(it.id) + '">إلغاء</button>' +
            '</div>'
          : open ? '<div class="bk-actions">' +
              '<button class="bk-act bk-act--go" data-bk="pick" data-id="' + esc(it.id) + '">' + ICON.sync + ' استرجاع</button>' +
              '<button class="bk-act" data-bk="download" data-id="' + esc(it.id) + '">' + ICON.download + ' تحميل</button>' +
              (isForeign() ? '' : '<button class="bk-act bk-act--del" data-bk="del" data-id="' + esc(it.id) + '">' + ICON.trash + ' حذف</button>') +
            '</div>' : '') +
      '</div>';
    }).join('');

    return '<div class="stack">' +
      head(isForeign() ? 'نسخ ' + (S.targetName || 'حساب') : 'النسخ المحفوظة') +
      (isForeign() ? '<div class="bk-note bk-note--info">' + ICON.alert +
        '<span>دي نسخ حساب تاني. لو رجّعت أي نسخة، البيانات هتتكتب على حساب «' + esc(S.targetName || '') + '» نفسه، مش على حسابك.</span></div>' : '') +
      (list.length ? rows :
        '<div class="bk-empty">' + ICON.cloudUp + '<b>مفيش نسخ محفوظة</b><p>اعمل نسخة من المركز الرئيسي وهتلاقيها هنا.</p></div>') +
      (list.length ? '<button class="bk-cta bk-cta--ghost" data-bk="download" data-id="' + esc(list[0].id) + '">' +
        ICON.download + '<span>تحميل نسخة خارجية</span></button>' : '') +
      '<label class="bk-row bk-row--file">' + ICON.file +
        '<span class="bk-row-t">استرجاع من ملف على الجهاز</span>' +
        '<input type="file" accept="application/json,.json" data-bk-file hidden>' +
      '</label>' +
      '<p class="hint">' + MAX_KEEP + ' نسخ كحد أقصى لكل حساب. لما تزيد، أقدم نسخة بتتشال لوحدها. حذف النسخة مش بيلمس البيانات الأصلية.</p>' +
    '</div>';
  }

  /* ---- الشاشة 4: اختيار نسخة للاسترجاع ---- */
  function viewRestore() {
    ensureList();
    const list = S.list || [];
    const picked = S.picked;
    const pv = S.preview;

    const rows = list.map(it =>
      '<label class="bk-radio' + (picked === it.id ? ' on' : '') + '">' +
        '<input type="radio" name="bkpick" data-bk="pick" data-id="' + esc(it.id) + '"' + (picked === it.id ? ' checked' : '') + '>' +
        '<span class="bk-dot"></span>' +
        '<span class="bk-radio-t"><b>' + esc(titleOf(it)) + '</b><span>' + esc(subOf(it)) + '</span></span>' +
        '<span class="bk-badge">' + esc(tagOf(it)) + '</span>' +
      '</label>').join('');

    let confirmBox = '';
    if (pv) {
      let totalDel = 0;
      const lines = pv.rows.map(r => {
        if (r.ask) {
          return '<div class="bk-diff bk-diff--ask"><span class="bk-diff-n">' + esc(r.label) + '</span>' +
            '<span class="bk-diff-c">' + r.curN + ' → ' + r.nextN + '</span>' +
            '<span class="bk-diff-v bk-diff-v--ask">' + esc(r.note || 'هيتبعت طلب للإدارة') + '</span></div>';
        }
        if (r.skip) {
          return '<div class="bk-diff bk-diff--skip"><span class="bk-diff-n">' + esc(r.label) + '</span>' +
            '<span class="bk-diff-v">' + esc(r.note || 'مش بتترجع') + '</span></div>';
        }
        totalDel += r.del || 0;
        const bits = [];
        if (r.add) bits.push('إضافة ' + r.add);
        if (r.upd) bits.push('تحديث ' + r.upd);
        if (r.del) bits.push('حذف ' + r.del);
        const chg = bits.length ? bits.join(' · ') : 'مفيش تغيير';
        const more = (list, n) => list.join('، ') + (n > list.length ? '، و' + (n - list.length) + ' كمان' : '');
        let names = '';
        if (r.delN && r.delN.length) names += '<span class="bk-diff-x bk-diff-x--del">هيتشال: ' + esc(more(r.delN, r.del)) + '</span>';
        if (r.addN && r.addN.length) names += '<span class="bk-diff-x">هيرجع: ' + esc(more(r.addN, r.add)) + '</span>';
        if (r.updN && r.updN.length) names += '<span class="bk-diff-x">هيتغير: ' + esc(more(r.updN, r.upd)) + '</span>';
        if (r.keepN && r.keepN.length) names += '<span class="bk-diff-x bk-diff-x--keep">مش في النسخة وهيفضل زي ما هو: ' + esc(more(r.keepN, r.keep)) + '</span>';
        return '<div class="bk-diff"><span class="bk-diff-n">' + esc(r.label) + '</span>' +
          '<span class="bk-diff-c">' + r.curN + ' → ' + r.nextN + '</span>' +
          '<span class="bk-diff-v' + (bits.length ? ' bk-diff-v--chg' : '') + '">' + esc(chg) + '</span>' +
          (names ? '<span class="bk-diff-names">' + names + '</span>' : '') + '</div>';
      }).join('');
      confirmBox = (totalDel
          ? '<div class="bk-note bk-note--err">' + ICON.alert + '<span>في ' + totalDel + ' سجل هيتشال من البيانات الحالية. نسخة «قبل الاسترجاع» بتتعمل الأول وهي طريق الرجوع.</span></div>'
          : '') +
        '<div class="bk-diffbox"><div class="bk-diff-h">اللي هيتغير بالاسم والعدد</div>' + lines + '</div>' +
        (pv.ops.length
          ? '<button class="bk-cta bk-cta--danger" data-bk="do-restore">' + ICON.sync + '<span>تأكيد الاسترجاع</span></button>'
          : (pv.ask && pv.ask.length
            ? '<button class="bk-cta" data-bk="do-restore">' + ICON.bell + '<span>ابعت الطلب للإدارة</span></button>'
            : '<button class="bk-cta bk-cta--off" type="button" disabled>' + ICON.check +
              '<span>مفيش حاجة تتغير — النسخة مطابقة للوضع الحالي</span></button>')) +
        (pv.ops.length || (pv.ask && pv.ask.length) ? '' : '<p class="hint">الاسترجاع متاح بس لما يبقى فيه فرق بين النسخة والبيانات الحالية.</p>');
    }

    return '<div class="stack">' +
      head(isForeign() ? 'استرجاع لـ' + (S.targetName || 'حساب') : 'استرجاع نسخة احتياطية') +
      (isForeign() ? '<div class="bk-note bk-note--warn">' + ICON.alert +
        '<span>هتكتب على بيانات «' + esc(S.targetName || '') + '». نسخة أمان من بياناته الحالية بتتعمل الأول في مساحتك.</span></div>' : '') +
      '<div class="bk-note bk-note--info">' + ICON.alert +
        '<span>' + (pv && pv.ask && pv.ask.length
          ? 'المدفوعات بترجع من المدرسة مش منك، والزرار تحت بيبعت طلب للإدارة.'
          : 'هيتم استرجاع البيانات المختارة واستبدال البيانات الحالية. هتتعمل نسخة من الوضع الحالي الأول باسم «قبل الاسترجاع».') + '</span></div>' +
      (list.length ? '<p class="bk-pick-h">اختر النسخة التي تريد استرجاعها:</p>' + rows
        : '<div class="bk-empty">' + ICON.cloudUp + '<b>مفيش نسخ محفوظة</b><p>اعمل نسخة الأول.</p></div>') +
      (list.length && !pv ? '<button class="bk-cta" data-bk="preview">' + ICON.sync + '<span>بدء الاسترجاع الآن</span></button>' : '') +
      confirmBox +
    '</div>';
  }

  /* ---- المالك: نسخ كل الحسابات ---- */
  function accountsCount() {
    const a = S.accounts || [];
    return a.filter(x => x.uid !== CTX.uid).length;
  }

  function viewAccounts() {
    ensureAccounts();
    const list = (S.accounts || []).filter(x => !x.self);
    const rows = list.map(a =>
      '<button class="bk-item bk-acc" data-bk="acc" data-id="' + esc(a.uid) + '" data-name="' + esc(a.name) + '">' +
        '<span class="bk-acc-i">' + ICON.user + '</span>' +
        '<span class="bk-acc-t"><b>' + esc(a.name) + '</b>' +
          '<span>' + (a.phone ? esc(a.phone) + ' · ' : '') + arN(a.n, 'نسخة واحدة', 'نسختين', 'نسخ', 'نسخة') + (a.last ? ' · ' + esc(fmtWhen(a.last.createdAt)) : '') + '</span></span>' +
        '<span class="bk-item-ic">' + ICON.back + '</span>' +
      '</button>').join('');
    return '<div class="stack">' +
      head('نسخ الحسابات التانية') +
      '<p class="bk-sub">نسخ المشرفين وأولياء الأمور، كل حساب لوحده. الاسترجاع بيكتب على بيانات صاحب النسخة.</p>' +
      '<button class="bk-cta" data-bk="bulk">' + ICON.cloudUp + '<span>اعمل نسخة لكل حساب دلوقتي</span></button>' +
      (list.length ? rows : '<div class="bk-empty">' + ICON.users + '<b>مفيش نسخ لحسابات تانية</b><p>لسه محدش عمل نسخة — الزرار اللي فوق بيعمل نسخة لكل حساب مرة واحدة.</p></div>') +
      '<p class="hint">حذف نسخة حساب تاني مش متاح من هنا: القواعد بتسمح لكل حساب بمساحة نسخه بس، والمالك بيقرا الكل.</p>' +
    '</div>';
  }

  /* ---- النسخ التلقائي ---- */
  function viewAuto() {
    ensureAuto();
    const a = S.auto || { on: false, hour: 22, lastAt: 0 };
    const hours = [];
    for (let h = 0; h < 24; h++) hours.push(h);
    return '<div class="stack">' +
      head('إعدادات النسخ التلقائي') +
      '<div class="bk-card">' +
        '<label class="bk-switch"><span class="bk-switch-t">نسخة تلقائية كل يوم</span>' +
          '<input type="checkbox" data-bk="auto-on"' + (a.on ? ' checked' : '') + '><span class="bk-sw"></span></label>' +
        '<div class="bk-field"><label>ميعاد النسخة</label>' +
          '<select class="bk-select" data-bk="auto-hour">' +
            hours.map(h => '<option value="' + h + '"' + (Number(a.hour) === h ? ' selected' : '') + '>' +
              (h === 0 ? '12 ص' : h < 12 ? h + ' ص' : h === 12 ? '12 م' : (h - 12) + ' م') + '</option>').join('') +
          '</select></div>' +
        '<div class="bk-line"><span>آخر نسخة تلقائية</span><b>' + (a.lastAt ? esc(fmtWhen(a.lastAt)) : 'مفيش') + '</b></div>' +
      '</div>' +
      '<div class="bk-note">' + ICON.alert +
        '<span>مفيش سيرفر مجدول بيشتغل والتطبيق مقفول. النسخة التلقائية بتتعمل أول ما حد يفتح التطبيق بعد الميعاد المختار، ولو محدش فتح التطبيق في اليوم ده مفيش نسخة.</span></div>' +
      (S.autoErr ? '<div class="bk-note bk-note--err">' + ICON.alert + '<span>' + esc(S.autoErr) + '</span></div>' : '') +
      '<p class="hint">' + (a.on ? 'النسخة التلقائية مفعّلة.' : 'النسخة التلقائية مش مفعّلة دلوقتي.') + '</p>' +
    '</div>';
  }

  /* ---- السجل ---- */
  function viewLog() {
    ensureLog();
    const rows = (S.log || []).map(e => {
      const act = e.action === 'create' ? 'إنشاء' : e.action === 'restore' ? 'استرجاع' : 'حذف';
      return '<div class="bk-logrow"><span class="bk-log-a bk-log-a--' + esc(e.action) + '">' + esc(act) + '</span>' +
        '<span class="bk-log-t">' + esc(fmtWhen(e.at)) + '</span>' +
        '<span class="bk-log-n">' + esc(e.name || '') + '</span></div>';
    }).join('');
    return '<div class="stack">' +
      head('سجل العمليات') +
      (rows || '<div class="bk-empty">' + ICON.clock + '<b>مفيش عمليات لسه</b></div>') +
      '<p class="hint">السجل بيتكتب على السيرفر ومحدش يقدر يمسحه من التطبيق.</p>' +
    '</div>';
  }

  /* ---- النتيجة ---- */
  function viewDone() {
    const r = S.result || {};
    let body = '';
    if (r.action === 'create') {
      body = '<b>اتعملت النسخة الاحتياطية</b><p>' + esc(fmtWhen(r.meta.createdAt)) + ' · ' + esc(fmtSize(r.meta.sizeBytes)) + '</p>' +
        '<p class="bk-done-c">' + esc(countsLine(r.meta.counts)) + '</p>';
    } else if (r.action === 'bulk') {
      body = '<b>اتعملت نسخة لكل حساب</b><p>' + arN(r.made, 'نسخة واحدة', 'نسختين', 'نسخ', 'نسخة') +
        ' من ' + arN(r.total, 'حساب واحد', 'حسابين', 'حسابات', 'حساب') + '</p>' +
        (r.skipped ? '<p>اتخطى ' + arN(r.skipped, 'حساب واحد', 'حسابين', 'حسابات', 'حساب') + ' من غير بيانات.</p>' : '') +
        (r.tooBig ? '<p class="bk-done-c">' + arN(r.tooBig, 'حساب واحد', 'حسابين', 'حسابات', 'حساب') + ' حجمه أكبر من الحد فمتعملوش نسخة.</p>' : '');
    } else {
      body = '<b>تم الاسترجاع</b><p>' + (r.ops || 0) + ' عملية كتابة اتعملت</p>' +
        (S.asked && S.asked.length ? '<p class="bk-done-c">واتبعت طلب للإدارة عشان: ' + esc(S.asked.join('، ')) + '</p>' : '');
    }
    return '<div class="stack">' +
      head(r.action === 'create' ? 'النسخة جاهزة' : r.action === 'bulk' ? 'نسخ الحسابات' : 'تم الاسترجاع') +
      '<div class="bk-done"><div class="bk-done-i">' + ICON.check + '</div><div class="bk-done-b">' + body + '</div></div>' +
      '<button class="bk-cta" data-bk="hub"><span>تمام</span></button>' +
      '<button class="bk-row" data-bk="list">' + ICON.cloudUp + '<span class="bk-row-t">النسخ المحفوظة</span></button>' +
    '</div>';
  }

  function viewError() {
    return '<div class="stack">' +
      head('النسخ الاحتياطي') +
      '<div class="bk-note bk-note--err">' + ICON.alert + '<span>' + esc(S.err || 'حصل خطأ.') + '</span></div>' +
      '<button class="bk-cta" data-bk="hub"><span>رجوع</span></button>' +
    '</div>';
  }

  let loading = { list: false, auto: false, log: false, accounts: false };
  function ensureList() {
    if (S.list || loading.list) return;
    loading.list = true;
    loadList(true).then(() => { loading.list = false; paint(); }).catch(() => { loading.list = false; });
  }
  function ensureAuto() {
    if (S.auto || loading.auto) return;
    loading.auto = true;
    loadAuto().then(() => { loading.auto = false; paint(); }).catch(() => { loading.auto = false; });
  }
  function ensureAccounts() {
    if (S.accounts || loading.accounts) return;
    loading.accounts = true;
    loadAccounts().then(() => { loading.accounts = false; paint(); }).catch(() => { loading.accounts = false; });
  }
  function ensureLog() {
    if (S.log || loading.log) return;
    loading.log = true;
    loadLog().then(() => { loading.log = false; paint(); }).catch(() => { loading.log = false; });
  }

  function html(ctx) {
    setCtx(ctx);
    if (!CTX.uid) return '<div class="stack"><div class="bk-note bk-note--err">' + ICON.alert + '<span>محتاج تكون داخل بحساب.</span></div></div>';
    switch (S.screen) {
      case 'create': return viewCreate();
      case 'list': return viewList();
      case 'restore': return viewRestore();
      case 'accounts': return viewAccounts();
      case 'auto': return viewAuto();
      case 'log': return viewLog();
      case 'done': return viewDone();
      case 'error': return viewError();
      default: return viewHub();
    }
  }

  /* ---------------- الأحداث ---------------- */
  function itemById(id) { return (S.list || []).filter(x => x.id === id)[0] || null; }

  async function onPick(id) {
    S.picked = id;
    S.preview = null;
    S.err = '';
    if (S.screen === 'list') S.screen = 'restore';
    paint();
    try {
      const it = itemById(id);
      if (!it) return;
      const payload = await payloadOf(id);
      S.preview = await planRestore(payload || {}, it.meta && it.meta.scope);
      paint();
    } catch (e) { S.err = errText(e); paint(); }
  }

  async function onPreview() {
    if (!S.picked) { toast('اختار نسخة الأول', true); return; }
    if (S.picked === 'file' && S.fileDoc) {
      try {
        S.preview = await planRestore(S.fileDoc.payload || {}, (S.fileDoc.meta && S.fileDoc.meta.scope) || CTX.role);
        paint();
      } catch (e) { S.err = errText(e); paint(); }
      return;
    }
    await onPick(S.picked);
  }

  async function onDoRestore() {
    if (!S.preview) return;
    if (S.picked === 'file' && S.fileDoc) {
      await runRestore(S.fileDoc.payload || {}, (S.fileDoc.meta && S.fileDoc.meta.scope) || CTX.role, 'file', (S.fileDoc.meta && S.fileDoc.meta.label) || 'ملف');
      return;
    }
    const it = itemById(S.picked);
    if (!it) return;
    const payload = await payloadOf(it.id);
    await runRestore(payload || {}, it.meta.scope, it.id, it.meta.label);
  }

  async function onFile(input) {
    const f = input && input.files && input.files[0];
    if (!f) return;
    try {
      const doc = await readFile(f);
      S.fileDoc = doc;
      S.picked = 'file';
      S.screen = 'restore';
      S.preview = await planRestore(doc.payload || {}, (doc.meta && doc.meta.scope) || CTX.role);
      paint();
      toast('الملف اتقرا: ' + (doc.meta && doc.meta.label ? doc.meta.label : 'نسخة'));
    } catch (e) {
      toast(errText(e), true);
      S.err = errText(e);
      S.screen = 'error';
      paint();
    } finally { try { input.value = ''; } catch (e) {} }
  }

  function onClick(e) {
    const el = e.target && e.target.closest ? e.target.closest('[data-bk]') : null;
    if (!el) return;
    const act = el.getAttribute('data-bk');
    const id = el.getAttribute('data-id') || '';
    if (!act) return;
    /* الحقول نفسها (تشيك بوكس، سيليكت، ملف) لازم تاخد فعلها الطبيعي —
       منع السلوك الافتراضي عليها كان بيقفل التوجل ومنتقي الملفات. */
    const tag = (el.tagName || '').toUpperCase();
    if (tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA' && tag !== 'LABEL') e.preventDefault();

    if (act === 'back') {
      if (S.screen !== 'hub' && isForeign()) { S.targetUid = ''; S.list = null; S.screen = 'accounts'; S.preview = null; S.picked = null; paint(); }
      else if (S.screen !== 'hub') { S.screen = 'hub'; S.preview = null; S.picked = null; S.more = ''; S.confirmDel = ''; paint(); }
      else if (CTX.onExit) CTX.onExit();
      return;
    }
    if (act === 'hub') { S.screen = 'hub'; S.targetUid = ''; S.list = null; S.preview = null; S.picked = null; S.result = null; paint(); return; }
    if (act === 'create') { create('manual'); return; }
    if (act === 'accounts') { S.screen = 'accounts'; S.targetUid = ''; S.groupFilter = ''; S.list = null; paint(); return; }
    if (act === 'bulk') { bulkRun(); return; }
    if (act === 'acc') {
      const g = (S.accounts || []).filter(x => x.uid === id)[0] || {};
      S.targetName = g.name || '';
      if (g.self) { S.targetUid = CTX.uid; S.groupFilter = ''; }
      else if (g.mine) { S.targetUid = ''; S.groupFilter = id; }
      else { S.targetUid = id; S.groupFilter = ''; }
      S.list = null; S.more = ''; S.confirmDel = ''; S.screen = 'list';
      paint();
      return;
    }
    if (act === 'list') { S.screen = 'list'; S.more = ''; S.confirmDel = ''; paint(); return; }
    if (act === 'restore-list') { S.screen = 'restore'; S.preview = null; S.picked = null; paint(); return; }
    if (act === 'auto') { S.screen = 'auto'; paint(); return; }
    if (act === 'log') { S.screen = 'log'; paint(); return; }
    if (act === 'more') { S.more = (S.more === id ? '' : id); S.confirmDel = ''; paint(); return; }
    if (act === 'pick') { onPick(id); return; }
    if (act === 'preview') { onPreview(); return; }
    if (act === 'do-restore') { onDoRestore(); return; }
    if (act === 'download') {
      const it = itemById(id) || S.last || (S.list || [])[0];
      if (it) {
        payloadOf(it.id).then(p => downloadOne({ id: it.id, meta: it.meta, payload: p || {} }))
          .catch(e => toast(errText(e), true));
      }
      return;
    }
    if (act === 'del') { S.confirmDel = id; paint(); return; }
    if (act === 'del-no') { S.confirmDel = ''; paint(); return; }
    if (act === 'del-yes') {
      const it = itemById(id);
      if (!it) return;
      remove(id).catch(err => { toast(errText(err), true); });
      return;
    }
  }

  function onChange(e) {
    const el = e.target;
    if (!el || !el.getAttribute) return;
    const act = el.getAttribute('data-bk');
    if (el.hasAttribute && el.hasAttribute('data-bk-file')) { onFile(el); return; }
    if (act === 'auto-on') {
      const want = !!el.checked;
      el.disabled = true;
      saveAuto({ on: want }).then(() => {
        el.disabled = false;
        toast(want ? 'النسخة التلقائية اتشغلت' : 'النسخة التلقائية اتقفلت');
        paint();
      }).catch(err => {
        el.disabled = false;
        el.checked = !want;
        S.autoErr = 'مش قادر أحفظ الإعداد: ' + errText(err);
        toast(S.autoErr, true);
        paint();
      });
      return;
    }
    if (act === 'auto-hour') {
      saveAuto({ hour: Number(el.value) }).then(() => paint()).catch(err => {
        S.autoErr = 'مش قادر أحفظ الميعاد: ' + errText(err);
        toast(S.autoErr, true);
        paint();
      });
      return;
    }
  }

  function attach(root) {
    ROOT = root || document.body;
    ROOT.addEventListener('click', onClick);
    ROOT.addEventListener('change', onChange);
  }

  global.BK = {
    html: html,
    __test: {
      demo: function (on) { DEMO = !!on; },
      store: D,
      seed: function (obj) { D.data = JSON.parse(JSON.stringify(obj)); },
      create: create,
      planRestore: planRestore,
      runRestore: runRestore,
      buildPayload: buildPayload,
      loadList: loadList,
      loadLog: loadLog,
      bytesOf: bytesOf,
      payloadOf: payloadOf,
      shallowKeys: shallowKeys,
      remove: remove,
      downloadOne: downloadOne,
      state: S,
      reset: function () { S.screen = 'hub'; S.list = null; S.log = null; S.preview = null; S.picked = null; S.result = null; }
    },
    attach: attach,
    setCtx: setCtx,
    maybeAuto: maybeAuto,
    reset: function () {
      S.screen = 'hub'; S.preview = null; S.picked = null; S.more = '';
      S.confirmDel = ''; S.result = null; S.err = ''; S.fromFile = null; S.fileDoc = null;
    },
    state: S
  };
})(window);
