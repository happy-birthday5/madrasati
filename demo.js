/* ============================================================
   Tharwat car — نسخة تجريبية (demo.js)
   بتشتغل بس لما تفتح الرابط بـ ?demo=1
   الهدف: تشوف التطبيق وتجربه قبل ما مشروع Firebase يتظبط.
   البيانات هنا في الذاكرة فقط ومبتتحفظش ومش بتوصل لأي سيرفر.
   ============================================================ */
(function (global) {
  'use strict';

  const params = new URLSearchParams(global.location.search || '');
  if (params.get('demo') !== '1') return;

  const NOW = Date.now();
  const MIN = 60000;
  const HOUR = 3600000;

  function seed() {
    const students = {
      s1: { name: 'أحمد محمد سعيد', parentName: 'محمد سعيد', parentPhone: '01012345678', phone: '01012345678', family: '01012345678', grade: 'الثالث الابتدائي', code: '482913', paid: true, paidAt: NOW - 3 * 24 * HOUR, active: true, createdAt: NOW - 40 * 24 * HOUR },
      s2: { name: 'مريم محمد سعيد', parentName: 'محمد سعيد', parentPhone: '01012345678', phone: '01012345678', family: '01012345678', grade: 'الأول الابتدائي', code: '482913', paid: true, paidAt: NOW - 5 * 24 * HOUR, active: true, createdAt: NOW - 38 * 24 * HOUR },
      s3: { name: 'يوسف محمد سعيد', parentName: 'محمد سعيد', parentPhone: '01012345678', phone: '01012345678', family: '01012345678', grade: 'الخامس الابتدائي', code: '482913', paid: false, paidAt: null, active: true, createdAt: NOW - 30 * 24 * HOUR },
      s4: { name: 'فاطمة عمر محمود', parentName: 'عمر محمود', parentPhone: '01098765432', phone: '01098765432', family: '01098765432', grade: 'الأول الابتدائي', code: '264807', paid: true, paidAt: NOW - 2 * 24 * HOUR, active: true, createdAt: NOW - 28 * 24 * HOUR },
      s5: { name: 'علي مصطفى كامل', parentName: 'مصطفى كامل', parentPhone: '01555667788', phone: '01555667788', family: '01555667788', grade: 'الخامس الابتدائي', code: '908341', paid: false, paidAt: null, active: true, createdAt: NOW - 21 * 24 * HOUR },
      s6: { name: 'نور الدين أحمد', parentName: 'أحمد فتحي', parentPhone: '01011223344', phone: '01011223344', family: '01011223344', grade: 'الثاني الابتدائي', code: '145729', paid: true, paidAt: NOW - 9 * 24 * HOUR, active: true, createdAt: NOW - 20 * 24 * HOUR },
      s7: { name: 'سلمى هشام فؤاد', parentName: 'هشام فؤاد', parentPhone: '01277889900', phone: '01277889900', family: '01277889900', grade: 'الثالث الابتدائي', code: '672095', paid: false, paidAt: null, active: true, createdAt: NOW - 16 * 24 * HOUR },
      s8: { name: 'كريم طارق منصور', parentName: 'طارق منصور', parentPhone: '01166778899', phone: '01166778899', family: '01166778899', grade: 'السادس الابتدائي', code: '389416', paid: true, paidAt: NOW - 12 * 24 * HOUR, active: true, suspended: true, createdAt: NOW - 14 * 24 * HOUR },
      s9: { name: 'حبيبة أشرف', parentName: 'أشرف عبد الرحيم', parentPhone: '01099887766', phone: '01099887766', family: '01099887766', grade: 'الأول الابتدائي', code: '523680', paid: false, paidAt: null, active: true, createdAt: NOW - 6 * 24 * HOUR }
    };

    function demoImg(w, h, label) {
      try {
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const x = c.getContext('2d');
        const g = x.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, '#0e7c6b');
        g.addColorStop(1, '#0a4f45');
        x.fillStyle = g;
        x.fillRect(0, 0, w, h);
        x.fillStyle = 'rgba(255,255,255,.20)';
        x.beginPath();
        x.arc(w * 0.8, h * 0.25, h * 0.32, 0, Math.PI * 2);
        x.fill();
        x.fillStyle = 'rgba(255,255,255,.94)';
        x.font = 'bold ' + Math.round(h * 0.13) + 'px Cairo, Tahoma, sans-serif';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.fillText(label, w / 2, h / 2);
        return c.toDataURL('image/jpeg', 0.6);
      } catch (e) { return null; }
    }

    const imgGroup = demoImg(900, 560, 'الباص الجديد');
    const imgChat = demoImg(900, 560, 'صورة الباص');

    const media = {
      group: { g1: imgGroup },
      fam: { '01012345678': { cm1: imgChat } }
    };

    const announcements = {
      a4: { text: 'دي صورة الباص الجديد اللي هيشتغل من أول الشهر.\nلو عندكم أي ملاحظة عليه اكتبوها في المحادثة.', at: NOW - 30 * MIN, by: 'admin', byUid: 'demo-admin',
            pinned: true, important: true, img: { path: 'media/group/g1', w: 900, h: 560, size: 24000 } },
      a3: { text: 'تنبيه: آخر موعد لدفع اشتراك شهر ديسمبر يوم ٣٠ ديسمبر.\nاللي عنده ظرف، يكلمني على المحادثة الخاصة وأنا أرتبها معاه.', at: NOW - 2 * HOUR, by: 'admin', byUid: 'demo-admin', important: true },
      a2: { text: 'بكرة الخميس الباص هيوصل الساعة ٦:٤٥ صباحاً بدل ٧:٠٠، عشان زحمة الطريق.\nياريت الطلبة تكون جاهزة قبل الموعد بربع ساعة.', at: NOW - 22 * HOUR, by: 'admin', byUid: 'demo-staff', byName: 'أ. محمود سيد' },
      a1: { text: 'أهلاً بيكم في خدمة توصيل «Tharwat car».\nمن هنا هيوصلكم كل الإعلانات والتعليمات المهمة، ولو عندكم أي استفسار اكتبولي في المحادثة الخاصة.', at: NOW - 4 * 24 * HOUR, by: 'admin', byUid: 'demo-admin', byName: 'أحمد' }
    };

    /* المحادثات مفتاحها رقم ولي الأمر: العيلة اللي ليها تلات طلاب (s1,s2,s3)
       ليها محادثة واحدة فيها رسايل عن أكتر من طالب. */
    const chats = {
      '01012345678': {
        meta: { phone: '01012345678', parentName: 'محمد سعيد', at: NOW - 40 * 24 * HOUR },
        messages: {
          m1: { text: 'مساء الخير، أحمد هيكون جاهز من بكرة الصبح.', from: 'parent', at: NOW - 26 * HOUR, byName: 'محمد سعيد', sid: 's1', child: 'أحمد محمد سعيد' },
          m2: { text: 'تمام يا أستاذ محمد، الباص هيقف عندك ٦:٥٠.', from: 'admin', at: NOW - 25 * HOUR, byUid: 'demo-staff', byName: 'أ. محمود سيد', sid: 's1', child: 'أحمد محمد سعيد' },
          m3: { text: 'شكراً جزيلاً، ربنا يكرمكم.', from: 'parent', at: NOW - 24 * HOUR, byName: 'محمد سعيد', sid: 's1', child: 'أحمد محمد سعيد' },
          m4: { text: 'دي صورة مكان الوقوف بالظبط.', from: 'parent', at: NOW - 23 * HOUR, byName: 'محمد سعيد', sid: 's1', child: 'أحمد محمد سعيد',
                delivered: true, read: true, img: { path: 'media/fam/01012345678/cm1', w: 900, h: 560, size: 24000 } },
          m5: { text: 'لو سمحت، مريم عندها موعد دكتور بكرة، ينفع ترجع مع الباص التاني؟', from: 'parent', at: NOW - 40 * MIN, byName: 'محمد سعيد', sid: 's2', child: 'مريم محمد سعيد' }
        }
      },
      '01555667788': {
        meta: { phone: '01555667788', parentName: 'مصطفى كامل', at: NOW - 21 * 24 * HOUR },
        messages: {
          m1: { text: 'السلام عليكم، عايز أعرف ميعاد الدفع بالظبط.', from: 'parent', at: NOW - 3 * HOUR, byName: 'مصطفى كامل', sid: 's5', child: 'علي مصطفى كامل' },
          m2: { text: 'وعليكم السلام، الاشتراك الشهري ٣٠٠ جنيه وآخر ميعاد يوم ٣٠.', from: 'admin', at: NOW - 2.5 * HOUR, byName: 'الإدارة', sid: 's5', child: 'علي مصطفى كامل' }
        }
      }
    };

    const MK = window.MH.monthKey;
    const CUR = MK(NOW);
    const PREV = MK(NOW - 31 * 24 * HOUR);

    const tripSeeds = {
      s1: [{ state: 'waiting', at: NOW - 50 * MIN }, { state: 'picked', at: NOW - 40 * MIN },
           { state: 'enroute', at: NOW - 30 * MIN }, { state: 'arrived', at: NOW - 20 * MIN }],
      s2: [{ state: 'waiting', at: NOW - 50 * MIN }, { state: 'picked', at: NOW - 40 * MIN },
           { state: 'enroute', at: NOW - 8 * MIN }],
      s3: [{ state: 'waiting', at: NOW - 45 * MIN }],
      s4: [{ state: 'arrived', at: NOW - 25 * MIN }],
      s5: [{ state: 'picked_after', at: NOW - 35 * MIN }],
      s6: [{ state: 'waiting', at: NOW - 45 * MIN }, { state: 'picked', at: NOW - 12 * MIN }]
    };

    Object.keys(students).forEach(sid => {
      const list = tripSeeds[sid] || [{ state: 'waiting', at: NOW - 5 * HOUR }];
      students[sid].tripLog = {};
      list.forEach((e, i) => {
        students[sid].tripLog['t' + (i + 1)] = { state: e.state, at: e.at, byUid: 'demo-admin', byName: 'الإدارة' };
      });
      const last = list[list.length - 1];
      students[sid].trip = { state: last.state, at: last.at, byName: 'الإدارة' };
      students[sid].payments = {};
    });

    students.s1.payments[PREV] = { month: PREV, paid: true, amount: 300, at: NOW - 33 * 24 * HOUR, by: 'الإدارة' };
    students.s1.payments[CUR] = { month: CUR, paid: true, amount: 300, at: NOW - 3 * 24 * HOUR, by: 'الإدارة' };
    students.s3.payments[PREV] = { month: PREV, paid: true, amount: 300, at: NOW - 34 * 24 * HOUR, by: 'الإدارة' };
    students.s4.payments[CUR] = { month: CUR, paid: true, amount: 300, at: NOW - 2 * HOUR, by: 'الإدارة' };
    students.s6.payments[CUR] = { month: CUR, paid: true, amount: 300, at: NOW - 5 * HOUR, by: 'الإدارة' };

    const settings = {
      schedule: { depart: '06:45', back: '14:30', days: [0, 1, 2, 3, 4],
        note: 'الباص بيقف ٥ دقايق بس، ياريت الطالب يكون جاهز قبل الموعد.' },
      subscription: { amount: 300, renewalDay: 1 },
      contact: { phone: '01012345678' },
      adminName: 'أحمد',
      holidays: { '2026-12-25': 'إجازة عيد الميلاد', '2027-01-07': 'عيد الميلاد القبطي' },
      updatedAt: NOW - 6 * 24 * HOUR,
      updatedBy: 'الإدارة'
    };

    const notifications = {
      s1: {
        n1: { type: 'trip', text: 'تم وصول أحمد إلى المدرسة بنجاح.', at: NOW - 4 * HOUR, read: false, target: 'home' },
        n2: { type: 'payment', text: 'تم تسجيل دفع اشتراك شهر ' + window.MH.monthLabel(CUR) + '.', at: NOW - 3 * 24 * HOUR, read: true, target: 'sub' },
        n3: { type: 'schedule', text: 'تم تحديث مواعيد الرحلة. راجع مواعيدي.', at: NOW - 6 * 24 * HOUR, read: true, target: 'schedule' }
      },
      s2: {},
      s3: { n1: { type: 'reply', text: 'رد جديد من الإدارة على رسالتك.', at: NOW - 2.5 * HOUR, read: false, target: 'chat' } },
      s5: { n1: { type: 'reply', text: 'رد جديد من الإدارة على رسالتك.', at: NOW - 2.4 * HOUR, read: false, target: 'chat' } }
    };

    const families = {};
    Object.keys(students).forEach(sid => {
      const st = students[sid];
      if (!families[st.family]) {
        families[st.family] = {
          phone: st.family,
          code: st.code,
          email: 'p' + st.family + '@parents.madrasati.app',
          uid: 'demo-uid-' + st.family,
          createdAt: st.createdAt,
          updatedAt: st.createdAt
        };
      }
    });

    const uids = {};
    Object.keys(students).forEach(sid => {
      const st = students[sid];
      const uid = 'demo-uid-' + st.family;
      uids[uid] = uids[uid] || {};
      uids[uid][sid] = true;
    });

    const vehicles = {
      v1: { name: 'العربية الأولى', plate: 'خط سير رقم 1', capacity: 8, active: true, createdAt: NOW - 60 * 24 * HOUR, updatedAt: NOW - 60 * 24 * HOUR },
      v2: { name: 'العربية الثانية', plate: 'خط سير رقم 2', capacity: 7, active: true, createdAt: NOW - 58 * 24 * HOUR, updatedAt: NOW - 58 * 24 * HOUR },
      v3: { name: 'العربية الثالثة', plate: 'خط سير رقم 3', capacity: 14, active: true, createdAt: NOW - 20 * 24 * HOUR, updatedAt: NOW - 20 * 24 * HOUR }
    };

    /* أيام الدراسة من الأحد للخميس، وبنضيف النهاردة لو العرض في يوم تاني
       عشان شاشة «رحلات اليوم» يبقى فيها محتوى في أي وقت */
    const TD = new Date().getDay();
    const SD = [0, 1, 2, 3, 4];
    if (SD.indexOf(TD) < 0) SD.push(TD);
    const SD3 = [SD[0], SD[2]];
    if (SD3.indexOf(TD) < 0) SD3.push(TD);

    const trips = {
      t1: { name: 'خط سير رقم 1', vehicleId: 'v1', days: SD, depart: '06:45', back: '14:30', active: true, createdAt: NOW - 60 * 24 * HOUR, updatedAt: NOW - 60 * 24 * HOUR },
      t2: { name: 'خط سير رقم 2', vehicleId: 'v2', days: SD, depart: '07:00', back: '14:45', active: true, createdAt: NOW - 58 * 24 * HOUR, updatedAt: NOW - 58 * 24 * HOUR },
      t3: { name: 'خط سير رقم 3', vehicleId: 'v3', days: SD3, depart: '07:15', back: '15:00', active: true, createdAt: NOW - 19 * 24 * HOUR, updatedAt: NOW - 19 * 24 * HOUR }
    };

    function routeFor(tid) {
      const t = trips[tid], v = vehicles[t.vehicleId];
      return { id: tid, name: t.name, vehicle: v.name, plate: v.plate, depart: t.depart, back: t.back };
    }
    ['s1', 's2', 's4', 's6'].forEach(k => { students[k].route = routeFor('t1'); });
    ['s3', 's5', 's7'].forEach(k => { students[k].route = routeFor('t2'); });

    const dir = {};
    Object.keys(students).forEach(sid => {
      const st = students[sid];
      dir[sid] = { name: st.name, grade: st.grade, paid: !!st.paid, paidAt: st.paidAt || null, active: st.active !== false, updatedAt: st.updatedAt || NOW };
      if (st.route) dir[sid].route = { id: st.route.id, name: st.route.name };
      if (st.trip) dir[sid].trip = { state: st.trip.state, at: st.trip.at };
    });

    return {
      config: { adminUid: 'demo-admin' },
      dir: dir,
      addRequests: {
        q1: { name: 'يوسف أحمد فتحي', phone: '01055512345', grade: 'الثاني الابتدائي', uid: 'demo-new-uid-q1', by: 'demo-staff', byName: 'أ. محمود سيد', at: NOW - 40 * MIN, status: 'pending' }
      },
      adminGroup: {
        g2: { text: 'يا جماعة، بكرة في طالب جديد هيبدأ من الصف الثالث. راجعوا المدفوعات قبل الحصة.', at: NOW - 3 * HOUR, byUid: 'demo-admin', byName: 'أحمد' },
        g1: { text: 'تمام يا أستاذ، هتأكد من الكود وأبعته لولي الأمر.', at: NOW - 2.5 * HOUR, byUid: 'demo-staff', byName: 'أ. محمود سيد' }
      },
      payRequests: {
        s2: {
          r1: { sid: 's2', name: 'خالد عبد الله', parentName: 'عبد الله محمود', family: '01098765432', amount: 300, method: 'driver', driverName: 'عم صابر', paidAt: NOW - 2 * HOUR, note: '', proof: '', status: 'pending', at: NOW - 2 * HOUR, byUid: 'demo-parent' }
        }
      },
      ledger: {
        s2: {
          e1: { sid: 's2', kind: 'add', amount: 50, reason: 'مصروفات رحلة', at: NOW - 3 * 24 * HOUR, byUid: 'demo-admin', byName: 'أحمد' },
          e2: { sid: 's2', kind: 'deduct', amount: 20, reason: 'خصم غياب يوم', at: NOW - 2 * 24 * HOUR, byUid: 'demo-admin', byName: 'أحمد' }
        }
      },
      mediaPay: {},
      staffCodes: {
        'demo-staff': { code: '73625491', phone: '01055500011', name: 'أ. محمود سيد', at: NOW - 6 * 24 * HOUR, by: 'demo-admin' }
      },
      admins: {
        'demo-staff': { name: 'أ. محمود سيد', phone: '01055500011', active: true, at: NOW - 6 * 24 * HOUR, by: 'demo-admin' },
        'demo-staff2': { name: 'أ. سارة إبراهيم', phone: '01112345678', active: false, at: NOW - 20 * 24 * HOUR, by: 'demo-admin' }
      },
      vehicles: vehicles,
      trips: trips,
      families: families,
      uids: uids,
      settings: settings,
      media: media,
      notifications: notifications,
      alerts: { al1: { sid: 's2', name: 'خالد عبد الله', text: 'الباص اتأخر النهاردة ٢٠ دقيقة عن الميعاد.', at: NOW - 35 * MIN, kind: 'report' } },
      students: students,
      announcements: announcements,
      chats: chats,
      seen: { announcements: {}, chats: { '01012345678': NOW - 24 * HOUR, '01555667788': NOW - 2.5 * HOUR } }
    };
  }

  class DemoBackend {

    constructor(settings) {
      this.s = settings || {};
      this.store = seed();
      this.watchers = [];
      this.role = null;
      this.level = null;
      this.sid = null;
      this.uid = null;
      this._mode = params.get('as') || '';
      /* عرض بس: ?blocked=1 بيسجّل قفل على عيلة الطالب عشان شاشة الرفض تتشاف */
      if (params.get('blocked') === '1') {
        const s0 = this.store.students[params.get('sid') || 's1'] || this.store.students.s1 || {};
        const f0 = global.MH.normPhone(s0.family || s0.parentPhone || '');
        this.store.blockedUids = this.store.blockedUids || {};
        this.store.blockedUids['demo-uid-' + f0] = { fam: f0, at: Date.now(), byUid: 'demo-admin' };
      }
      this._tab = params.get('tab') || '';
      this._chat = params.get('chat') === '1';
    }

    init() { /* لا شيء */ }

    onAuth(cb) {
      this._authCb = cb;
      const mode = this._mode;
      setTimeout(() => {
        if (mode === 'owner' || mode === 'admin') {
          this.role = 'admin'; this.level = 'owner'; this.uid = 'demo-admin';
          cb({ role: 'admin', level: 'owner', uid: 'demo-admin', email: 'admin@madrasati.app' });
        } else if (mode === 'staff') {
          const a = (this.store.admins || {})['demo-staff'] || {};
          this.role = 'admin'; this.level = 'staff'; this.uid = 'demo-staff';
          cb({ role: 'admin', level: 'staff', uid: 'demo-staff', name: a.name || 'مشرف', phone: a.phone || '', email: '' });
        } else if (mode === 'blocked') {
          this.role = 'blocked'; this.level = null; this.uid = 'demo-staff2';
          cb({ role: 'blocked', uid: 'demo-staff2', email: '' });
        } else if (mode === 'parent') {
          const sid = params.get('sid') || 's1';
          const stx = this.store.students[sid] || this.store.students.s1 || {};
          const famx = global.MH.normPhone(stx.family || stx.parentPhone || '');
          const bu = (this.store.blockedUids || {})['demo-uid-' + famx];
          if (bu) { this.role = 'blockedParent'; cb({ role: 'blockedParent', uid: 'demo-uid-' + famx, at: bu.at }); return; }
          const st = this.store.students[sid] || this.store.students.s1;
          const fam = (st && st.family) || '01012345678';
          const ids = Object.keys(this.store.students).filter(k => this.store.students[k].family === fam);
          const map = {};
          ids.forEach(k => { map[k] = Object.assign({ sid: k }, this.store.students[k]); });
          this.role = 'parent'; this.sid = sid;
          cb({ role: 'parent', sid: sid, student: map[sid] || map[ids[0]], students: map, uid: 'demo-uid-' + fam });
        } else {
          cb({ role: null });
        }
      }, 60);
    }

    async recheck() {
      if (this.role === 'admin') {
        if (this.level === 'staff') {
          const a = (this.store.admins || {})[this.uid] || {};
          return { role: 'admin', level: 'staff', uid: this.uid, name: a.name || 'مشرف', phone: a.phone || '', email: '' };
        }
        return { role: 'admin', level: 'owner', uid: 'demo-admin', email: 'admin@madrasati.app' };
      }
      if (this.role === 'blocked') return { role: 'blocked', uid: this.uid, email: '' };
      if (this.role === 'parent') {
        const map = this.loadStudentsSync();
        const sid = this.sid || Object.keys(map)[0];
        return { role: 'parent', sid: sid, student: map[sid], students: map, uid: 'demo-uid' };
      }
      return { role: null };
    }

    loadStudentsSync() {
      const st = this.store.students[this.sid] || {};
      const fam = st.family;
      const map = {};
      Object.keys(this.store.students).forEach(k => {
        if (!fam || this.store.students[k].family === fam) map[k] = Object.assign({ sid: k }, this.store.students[k]);
      });
      return map;
    }

    async loadStudents() { return this.loadStudentsSync(); }

    watchMyUids(uid, cb) {
      const self = this;
      const w = { path: 'uids/' + uid, cb: function (v) { cb(v); } };
      this.watchers.push(w);
      return () => { self.watchers = self.watchers.filter(x => x !== w); };
    }

    async getFamily(phone) {
      const key = global.MH.normPhone(phone);
      const fam = (this.store.families || {})[key];
      if (!fam) return { exists: false };
      const sids = Object.keys(this.store.students).filter(k => this.store.students[k].family === key);
      return { exists: true, phone: key, code: fam.code, uid: fam.uid, sids: sids };
    }
    async signInAdmin() {
      this.role = 'admin'; this.level = 'owner'; this.uid = 'demo-admin';
      if (this._authCb) this._authCb({ role: 'admin', level: 'owner', uid: 'demo-admin', email: 'admin@madrasati.app' });
    }
    async signOut() {
      this.role = null; this.sid = null;
      if (this._authCb) this._authCb({ role: null });
    }

    async signInParent(phone, code) {
      const key = global.MH.normPhone(phone);
      const c = String(code || '').trim();

      /* حساب مشرف: رقمه مسجل في admins — الكود التجريبي 12345678 */
      const admins = this.store.admins || {};
      const aid = Object.keys(admins).filter(k => global.MH.normPhone(admins[k].phone) === key)[0];
      if (aid) {
        if (c !== '12345678') throw new Error('BAD_LOGIN');
        if (admins[aid].active === false) {
          this.role = 'blocked'; this.uid = aid;
          const blocked = { role: 'blocked', uid: aid, email: '' };
          if (this._authCb) this._authCb(blocked);
          return blocked;
        }
        this.role = 'admin'; this.level = 'staff'; this.uid = aid;
        const res = { role: 'admin', level: 'staff', uid: aid, name: admins[aid].name, phone: admins[aid].phone, email: '' };
        if (this._authCb) this._authCb(res);
        return res;
      }

      const fam = (this.store.families || {})[key];
      if (!fam || String(fam.code) !== c) throw new Error('BAD_LOGIN');
      const ids = Object.keys(this.store.students).filter(k => this.store.students[k].family === key);
      if (!ids.length) throw new Error('BAD_LOGIN');
      const map = {};
      ids.forEach(k => { map[k] = Object.assign({ sid: k }, this.store.students[k]); });
      this.sid = ids[0];
      this.family = key;
      if (this._authCb) this._authCb({ role: 'parent', sid: ids[0], student: map[ids[0]], students: map, uid: fam.uid });
      return { sid: ids[0], student: map[ids[0]], students: map, uid: fam.uid };
    }

    _get(path) {
      return path.split('/').filter(Boolean).reduce((o, k) => (o == null ? o : o[k]), this.store);
    }

    _watch(path, cb) {
      const w = { path: path, cb: cb };
      this.watchers.push(w);
      setTimeout(() => cb(this._get(path) || null, null), 0);
      return () => { this.watchers = this.watchers.filter(x => x !== w); };
    }

    _emit() {
      this.watchers.forEach(w => { try { w.cb(this._get(w.path) || null, null); } catch (e) {} });
    }

    watchStudents(cb) { return this._watch('students', cb); }
    watchAnnouncements(cb) { return this._watch('announcements', cb); }
    watchChats(cb) { return this._watch('chats', cb); }
    watchChat(sid, cb) { return this._watch('chats/' + sid + '/messages', cb); }
    watchStudent(sid, cb) { return this._watch('students/' + sid, cb); }
    watchAnnSeen(sid, cb) { return this._watch('seen/announcements/' + sid, cb); }
    watchChatSeen(cb) { return this._watch('seen/chats', cb); }
    watchVehicles(cb) { return this._watch('vehicles', cb); }
    watchDir(cb) { return this._watch('dir', cb); }

    async syncDir() {
      const dir = {};
      Object.keys(this.store.students || {}).forEach(sid => {
        const st = this.store.students[sid];
        dir[sid] = { name: st.name, grade: st.grade || '', paid: !!st.paid, paidAt: st.paidAt || null, active: st.active !== false, updatedAt: st.updatedAt || Date.now() };
        if (st.route) dir[sid].route = { id: st.route.id, name: st.route.name };
        if (st.trip) dir[sid].trip = { state: st.trip.state, at: st.trip.at };
      });
      this.store.dir = dir;
      this._emit();
      return { count: Object.keys(dir).length };
    }
    watchRequests(cb) { return this._watch('addRequests', cb); }

    async markPaidStaff(sid, paid, byName) {
      const st = this.store.students[sid];
      if (!st) throw new Error('NOT_FOUND');
      const now = Date.now();
      const mk = global.MH.monthKey(now);
      st.payments = st.payments || {};
      st.payments[mk] = { month: mk, paid: !!paid, amount: null, at: now, by: byName || 'مشرف', byUid: 'demo-staff' };
      st.paid = !!paid;
      st.paidAt = paid ? now : null;
      this.store.dir = this.store.dir || {};
      this.store.dir[sid] = Object.assign({}, this.store.dir[sid] || {}, { paid: !!paid, paidAt: paid ? now : null });
      this._emit();
      return mk;
    }

    async createAddRequest(input) {
      const name = String((input && input.name) || '').trim();
      const key = global.MH.normPhone(input && input.phone);
      const code = String((input && input.code) || '').trim();
      if (!name) throw new Error('NAME_REQUIRED');
      if (!key) throw new Error('PHONE_REQUIRED');
      if (code.length < 6) throw new Error('CODE_SHORT');
      const rid = 'q' + Date.now().toString(36);
      this.store.addRequests = this.store.addRequests || {};
      this.store.addRequests[rid] = {
        name: name, phone: key, grade: String((input && input.grade) || ''),
        uid: 'demo-uid-' + rid, by: 'demo-staff', byName: 'أ. محمود سيد', at: Date.now(), status: 'pending'
      };
      this._emit();
      return { rid: rid, uid: 'demo-uid-' + rid, code: code, phone: key };
    }

    async approveRequest(rid, req) {
      const r = (this.store.addRequests || {})[rid];
      if (!r) throw new Error('NOT_FOUND');
      const now = Date.now();
      const existing = (this.store.families || {})[r.phone] || null;
      const sid = 's' + now.toString(36);
      this.store.students[sid] = {
        name: r.name, parentName: '', parentPhone: r.phone, phone: r.phone, family: r.phone,
        grade: r.grade || '', paid: false, paidAt: null, active: true, createdAt: now, updatedAt: now
      };
      this.store.dir = this.store.dir || {};
      this.store.dir[sid] = { name: r.name, grade: r.grade || '', paid: false, paidAt: null, active: true, updatedAt: now };
      this.store.families = this.store.families || {};
      if (!this.store.families[r.phone]) this.store.families[r.phone] = { phone: r.phone, code: '', uid: r.uid, createdAt: now };
      this.store.chats = this.store.chats || {};
      if (!this.store.chats[r.phone]) this.store.chats[r.phone] = { messages: {} };
      if (!this.store.chats[r.phone].meta) this.store.chats[r.phone].meta = { phone: r.phone, parentName: '', at: now };
      delete this.store.addRequests[rid];
      this._emit();
      return { sid: sid, reused: !!existing, code: (existing && existing.code) || null };
    }
    watchAdmins(cb) { return this._watch('admins', cb); }
    watchStaffCodes(cb) { return this._watch('staffCodes', cb); }
    watchFamilies(cb) { return this._watch('families', cb); }
    isOwner() { return this.level === 'owner'; }

    async createAdmin(input) {
      const name = String((input && input.name) || '').trim();
      const key = global.MH.normPhone(input && input.phone);
      const code = String((input && input.code) || '').trim();
      if (name.length < 2) throw new Error('NAME_REQUIRED');
      if (!key || key.length < 8) throw new Error('PHONE_REQUIRED');
      if (!/^[0-9]{6,10}$/.test(code) || code.length < 8) throw new Error('ADMIN_CODE_SHORT');
      const admins = this.store.admins = this.store.admins || {};
      if (Object.keys(admins).some(k => global.MH.normPhone(admins[k].phone) === key)) throw new Error('PHONE_TAKEN');
      const id = 'demo-staff-' + Date.now().toString(36);
      admins[id] = { name: name.slice(0, 60), phone: key, active: true, at: Date.now(), by: 'demo-admin' };
      const codes = this.store.staffCodes = this.store.staffCodes || {};
      codes[id] = { code: code, phone: key, name: name.slice(0, 60), at: Date.now(), by: 'demo-admin' };
      this._emit();
      return { uid: id, name: name, phone: key };
    }

    async setAdminActive(uid, active) {
      const admins = this.store.admins || {};
      if (!admins[uid]) throw new Error('NOT_FOUND');
      admins[uid].active = !!active;
      this._emit();
    }

    async removeAdmin(uid) {
      const admins = this.store.admins || {};
      if (!admins[uid]) throw new Error('NOT_FOUND');
      delete admins[uid];
      if (this.store.staffCodes) delete this.store.staffCodes[uid];
      this._emit();
    }
    watchTrips(cb) { return this._watch('trips', cb); }

    _routeOf(trip, veh) {
      return {
        id: trip.id,
        name: String(trip.name || ''),
        vehicle: veh ? String(veh.name || '') : '',
        plate: veh ? String(veh.plate || '') : '',
        depart: String(trip.depart || ''),
        back: String(trip.back || '')
      };
    }

    async saveVehicle(input, vid) {
      const name = String(input.name || '').trim();
      const cap = Number(input.capacity);
      if (!name) throw new Error('NAME_REQUIRED');
      if (!cap || isNaN(cap) || cap < 1 || cap > 60) throw new Error('CAPACITY_BAD');
      this.store.vehicles = this.store.vehicles || {};
      const id = vid || ('v' + Date.now().toString(36));
      const cur = this.store.vehicles[id] || {};
      this.store.vehicles[id] = {
        name: name.slice(0, 40),
        plate: String(input.plate || '').trim().slice(0, 30),
        capacity: Math.round(cap),
        active: true,
        createdAt: cur.createdAt || Date.now(),
        updatedAt: Date.now()
      };
      this._emit();
      return id;
    }

    async deleteVehicle(vid) {
      const trips = this.store.trips || {};
      const used = Object.keys(trips).filter(k => trips[k] && trips[k].vehicleId === vid);
      if (used.length) throw new Error('VEHICLE_IN_USE');
      delete this.store.vehicles[vid];
      this._emit();
    }

    async saveTrip(input, tid) {
      const name = String(input.name || '').trim();
      if (!name) throw new Error('NAME_REQUIRED');
      const vid = String(input.vehicleId || '').trim();
      if (!vid || !(this.store.vehicles || {})[vid]) throw new Error('VEHICLE_REQUIRED');
      this.store.trips = this.store.trips || {};
      const id = tid || ('t' + Date.now().toString(36));
      const cur = this.store.trips[id] || {};
      const rec = {
        name: name.slice(0, 60),
        vehicleId: vid,
        days: (input.days || []).map(Number).filter(d => d >= 0 && d <= 6),
        depart: String(input.depart || '').slice(0, 5),
        back: String(input.back || '').slice(0, 5),
        active: true,
        createdAt: cur.createdAt || Date.now(),
        updatedAt: Date.now()
      };
      this.store.trips[id] = rec;
      const veh = this.store.vehicles[vid];
      Object.keys(this.store.students).forEach(sid => {
        const r = this.store.students[sid].route;
        if (r && r.id === id) this.store.students[sid].route = this._routeOf(Object.assign({ id: id }, rec), veh);
      });
      this._emit();
      return id;
    }

    async deleteTrip(tid) {
      Object.keys(this.store.students).forEach(sid => {
        const r = this.store.students[sid].route;
        if (r && r.id === tid) delete this.store.students[sid].route;
      });
      delete this.store.trips[tid];
      this._emit();
    }

    async assignTrip(sid, tid, scope) {
      const st = this.store.students[sid];
      if (!st) throw new Error('NOT_FOUND');
      const dayScope = scope === 'day';
      if (!tid) {
        if (dayScope) { delete st.routeDay; this._emit(); return { removed: true, scope: 'day' }; }
        delete st.route;
        delete st.routeDay;
        this._emit();
        return { removed: true };
      }
      const trip = (this.store.trips || {})[tid];
      if (!trip) throw new Error('TRIP_NOT_FOUND');
      const veh = (this.store.vehicles || {})[trip.vehicleId] || null;
      let onTrip = 0;
      Object.keys(this.store.students).forEach(k => {
        const r = this.store.students[k].route;
        if (r && r.id === tid && k !== sid) onTrip++;
      });
      const cap = veh && veh.capacity ? Number(veh.capacity) : 0;
      if (cap && onTrip + 1 > cap) throw new Error('TRIP_FULL');
      const route = this._routeOf(Object.assign({ id: tid }, trip), veh);
      if (dayScope) {
        const d = new Date();
        const p2 = n => (n < 10 ? '0' + n : String(n));
        const todayKey = d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
        st.routeDay = Object.assign({}, route, { date: todayKey });
        this._emit();
        return { route: st.routeDay, scope: 'day' };
      }
      st.route = route;
      delete st.routeDay;
      this._emit();
      return { route: route, count: onTrip + 1, capacity: cap };
    }

    async resetAdminPassword() {
      return { sent: true };
    }

    async createStudent(input) {
      const key = global.MH.normPhone(input.parentPhone);
      if (!key) throw new Error('PHONE_REQUIRED');
      this.store.families = this.store.families || {};
      const fam = this.store.families[key];
      const sid = 's' + (Object.keys(this.store.students).length + 1) + Math.random().toString(36).slice(2, 5);
      let code;
      if (fam) {
        code = fam.code;
      } else {
        code = String(input.code || global.MH.randCode(6));
        this.store.families[key] = {
          phone: key, code: code, email: 'p' + key + '@parents.madrasati.app',
          uid: 'demo-uid-' + key, createdAt: Date.now(), updatedAt: Date.now()
        };
      }
      this.store.chats = this.store.chats || {};
      if (!this.store.chats[key]) this.store.chats[key] = { messages: {} };
      if (!this.store.chats[key].meta) {
        this.store.chats[key].meta = { phone: key, parentName: String(input.parentName || '').trim(), at: Date.now() };
      }
      this.store.students[sid] = {
        name: String(input.name || '').trim(),
        parentName: String(input.parentName || '').trim(),
        parentPhone: key,
        phone: key,
        family: key,
        grade: String(input.grade || '').trim(),
        code: code,
        paid: !!input.paid,
        paidAt: input.paid ? Date.now() : null,
        active: true,
        createdAt: Date.now()
      };
      this._emit();
      return Object.assign({ sid: sid, reused: !!fam, code: code }, this.store.students[sid]);
    }

    async updateStudent(sid, patch) {
      const cur = this.store.students[sid] || {};
      const next = Object.assign({}, cur, patch, { updatedAt: Date.now() });
      const key = global.MH.normPhone(next.parentPhone || cur.family);
      if (key && key !== cur.family) {
        this.store.families = this.store.families || {};
        if (!this.store.families[key]) {
          this.store.families[key] = {
            phone: key, code: String(patch.code || global.MH.randCode(6)),
            email: 'p' + key + '@parents.madrasati.app', uid: 'demo-uid-' + key,
            createdAt: Date.now(), updatedAt: Date.now()
          };
        }
        next.family = key;
        next.phone = key;
        next.parentPhone = key;
        next.code = this.store.families[key].code;
      }
      this.store.students[sid] = next;
      this._emit();
      return Object.assign({ sid: sid }, next);
    }

    async regenFamilyCode(phone) {
      const key = global.MH.normPhone(phone);
      const fam = (this.store.families || {})[key];
      if (!fam) throw new Error('NOT_FOUND');
      const code = global.MH.randCode(6);
      fam.code = code;
      fam.uid = 'demo-uid-' + key + '-' + code;
      Object.keys(this.store.students).forEach(k => {
        if (this.store.students[k].family === key) this.store.students[k].code = code;
      });
      this._emit();
      return { code: code, uid: fam.uid };
    }

    async deleteStudent(sid, opts) {
      opts = opts || {};
      const st = (this.store.students || {})[sid] || null;
      if (st) {
        this.store.archive = this.store.archive || {};
        const fam = (this.store.families || {})[global.MH.normPhone(st.family || st.parentPhone || '')] || null;
        const now = Date.now();
        this.store.archive[sid] = {
          meta: {
            sid: sid, name: st.name || '', family: global.MH.normPhone(st.family || st.parentPhone || ''),
            parentName: st.parentName || '', parentPhone: st.parentPhone || '', grade: st.grade || '',
            fee: st.fee == null ? null : st.fee, archivedAt: now,
            archivedBy: this.uid || 'demo-admin', archivedByName: String(opts.byName || ''),
            paymentsCount: st.payments ? Object.keys(st.payments).length : 0,
            ledgerCount: ((this.store.ledger || {})[sid]) ? Object.keys(this.store.ledger[sid]).length : 0,
            requestsCount: ((this.store.payRequests || {})[sid]) ? Object.keys(this.store.payRequests[sid]).length : 0
          },
          student: st, family: fam,
          ledger: ((this.store.ledger || {})[sid]) || null,
          payRequests: ((this.store.payRequests || {})[sid]) || null
        };
        const famKey = global.MH.normPhone(st.family || st.parentPhone || '');
        const uid = fam && fam.uid ? fam.uid : '';
        this.store.blockedUids = this.store.blockedUids || {};
        this.store.blockedFams = this.store.blockedFams || {};
        if (uid) this.store.blockedUids[uid] = { fam: famKey, at: now, byUid: this.uid || 'demo-admin' };
        if (famKey) this.store.blockedFams[famKey] = { uid: uid || null, at: now, byUid: this.uid || 'demo-admin', sid: sid };
        if (this.store.ledger) delete this.store.ledger[sid];
        if (this.store.payRequests) delete this.store.payRequests[sid];
      }
      return this._demoDeleteStudent(sid);
    }

    watchArchive(cb) { return this._watch('archive', cb); }

    async restoreArchived(sid) {
      const rec = (this.store.archive || {})[sid];
      if (!rec) throw new Error('NOT_FOUND');
      this.store.students = this.store.students || {};
      this.store.students[sid] = rec.student;
      this.store.families = this.store.families || {};
      const famKey = global.MH.normPhone(rec.student.family || rec.student.parentPhone || '');
      if (rec.family) this.store.families[famKey] = rec.family;
      if (this.store.blockedFams) delete this.store.blockedFams[famKey];
      if (this.store.blockedUids && rec.family && rec.family.uid) delete this.store.blockedUids[rec.family.uid];
      this.store.ledger = this.store.ledger || {};
      if (rec.ledger) this.store.ledger[sid] = rec.ledger;
      this.store.payRequests = this.store.payRequests || {};
      if (rec.payRequests) this.store.payRequests[sid] = rec.payRequests;
      delete this.store.archive[sid];
      this._emit();
      return true;
    }

    async _demoDeleteStudent(sid) {
      const st = this.store.students[sid];
      delete this.store.students[sid];
      /* المحادثة بتفضل: مفتاحها العائلة مش الطالب */
      if (st && st.family) {
        const left = Object.keys(this.store.students).filter(k => this.store.students[k].family === st.family);
        if (!left.length && this.store.families) delete this.store.families[st.family];
      }
      this._emit();
    }

    /* ---------- المدفوعات (نسخة المعاينة) ---------- */
    async submitPaymentRequest(input) {
      input = input || {};
      const sid = String(input.sid || '');
      const st = (this.store.students || {})[sid];
      if (!st) throw new Error('NOT_FOUND');
      const amount = Number(input.amount || 0);
      if (!(amount > 0) || amount > 100000) throw new Error('AMOUNT_BAD');
      const method = String(input.method || '');
      if (['vodafone', 'cash', 'driver', 'other'].indexOf(method) < 0) throw new Error('METHOD_BAD');
      let proof = '';
      if (input.proof && input.proof.data) {
        this.store.mediaPay = this.store.mediaPay || {};
        this.store.mediaPay[sid] = this.store.mediaPay[sid] || {};
        const mid = 'p' + Date.now();
        this.store.mediaPay[sid][mid] = input.proof.data;
        proof = 'mediaPay/' + sid + '/' + mid;
      }
      const rid = 'r' + Date.now();
      this.store.payRequests = this.store.payRequests || {};
      this.store.payRequests[sid] = this.store.payRequests[sid] || {};
      this.store.payRequests[sid][rid] = {
        sid: sid, name: st.name || '', parentName: st.parentName || '',
        family: st.family || '', amount: amount, method: method,
        driverName: method === 'driver' ? String(input.driverName || '') : '',
        paidAt: Number(input.paidAt) || Date.now(), note: String(input.note || ''),
        proof: proof, status: 'pending', at: Date.now(), byUid: this.uid || 'demo-parent'
      };
      this._emit();
      return { rid: rid, proof: proof };
    }
    /* نفس فكرة الإنتاج: دفعة واحدة لكل الولاد، طلب لكل طالب بمبلغه، ونفس gid */
    async submitPaymentBatch(input) {
      input = input || {};
      const items = Array.isArray(input.items) ? input.items : [];
      if (!items.length) throw new Error('NOT_FOUND');
      const method = String(input.method || '');
      if (['vodafone', 'cash', 'driver', 'other'].indexOf(method) < 0) throw new Error('METHOD_BAD');
      const gid = String(input.gid || '').replace(/[^A-Za-z0-9_-]/g, '');
      if (gid.length < 6) throw new Error('BAD_GROUP');
      const at = Number(input.at) || Date.now();
      const paidAt = Number(input.paidAt) || at;
      const mk = global.MH.monthKey(paidAt);
      const note = String(input.note || '');
      const driverName = method === 'driver' ? String(input.driverName || '') : '';
      const rows = [];
      items.forEach(it => {
        const sid = String((it && it.sid) || '');
        const st = (this.store.students || {})[sid];
        if (!st) throw new Error('NOT_FOUND');
        const amount = Number(it.amount || 0);
        if (!(amount > 0) || amount > 100000) throw new Error('AMOUNT_BAD');
        rows.push({ sid: sid, amount: amount, st: st });
      });
      for (let i = 0; i < rows.length; i++) {
        const box = (this.store.payRequests || {})[rows[i].sid] || {};
        const dup = Object.keys(box).filter(k => {
          const r = box[k] || {};
          return r.status === 'pending' && Number(r.amount) === rows[i].amount && global.MH.monthKey(Number(r.paidAt) || 0) === mk;
        })[0];
        if (dup) return { gid: String(box[dup].gid || ('one:' + rows[i].sid + '/' + dup)), duplicate: true, count: rows.length };
      }
      this.store.payRequests = this.store.payRequests || {};
      this.store.mediaPay = this.store.mediaPay || {};
      rows.forEach(row => {
        let proof = '';
        if (input.proof && input.proof.data) {
          this.store.mediaPay[row.sid] = this.store.mediaPay[row.sid] || {};
          const mid = 'p' + Date.now() + row.sid;
          this.store.mediaPay[row.sid][mid] = input.proof.data;
          proof = 'mediaPay/' + row.sid + '/' + mid;
        }
        this.store.payRequests[row.sid] = this.store.payRequests[row.sid] || {};
        this.store.payRequests[row.sid][gid + '_' + row.sid] = {
          sid: row.sid, name: row.st.name || '', parentName: row.st.parentName || '',
          family: row.st.family || '', amount: row.amount, method: method, driverName: driverName,
          paidAt: paidAt, note: note, proof: proof, status: 'pending', at: at,
          byUid: this.uid || 'demo-parent', gid: gid
        };
      });
      this._emit();
      return { gid: gid, count: rows.length, at: at };
    }

    /* قرار واحد على المجموعة كلها */
    async decidePaymentGroup(gid, decision, reason, byName) {
      const g = String(gid || '');
      if (!g) throw new Error('NOT_FOUND');
      if (['approved', 'rejected'].indexOf(decision) < 0) throw new Error('BAD_STATE');
      const why = String(reason || '').trim();
      if (decision === 'rejected' && why.length < 2) throw new Error('REASON_REQUIRED');
      const box = this.store.payRequests || {};
      const reqs = [];
      Object.keys(box).forEach(sid => {
        Object.keys(box[sid] || {}).forEach(rid => {
          const r = box[sid][rid] || {};
          const key = r.gid ? String(r.gid) : ('one:' + sid + '/' + rid);
          if (key === g) reqs.push({ sid: sid, rid: rid, req: r });
        });
      });
      if (!reqs.length) throw new Error('NOT_FOUND');
      const pending = reqs.filter(x => x.req.status === 'pending');
      if (!pending.length) throw new Error('ALREADY_DECIDED');
      const live = this.store.dir || {};
      const now = Date.now();
      const name = String(byName || 'الإدارة');
      const liveOnes = pending.filter(x => !!live[x.sid]);
      const skipped = pending.filter(x => !live[x.sid]).map(x => String(x.req.name || '')).filter(Boolean);
      if (!liveOnes.length) throw new Error('NOT_FOUND');
      const multi = liveOnes.length > 1;
      this.store.notifications = this.store.notifications || {};
      liveOnes.forEach(x => {
        const req = x.req;
        req.status = decision;
        req.decidedAt = now;
        req.decidedByUid = this.uid || 'demo-admin';
        req.decidedByName = name;
        if (skipped.length) req.skipped = skipped.join(' · ');
        this.store.notifications[x.sid] = this.store.notifications[x.sid] || {};
        const nid = 'n' + now + x.sid;
        if (decision === 'rejected') {
          req.reason = why;
          const head = (multi && req.name) ? ('لم يتم تأكيد دفعة ' + String(req.name).slice(0, 40)) : 'لم يتم تأكيد الدفعة';
          this.store.notifications[x.sid][nid] = { type: 'payment', text: (head + ': ' + why.slice(0, 150)).slice(0, 300), at: now, read: false, target: 'sub' };
        } else {
          const mk = global.MH.monthKey(Number(req.paidAt) || now);
          const st = this.store.students[x.sid];
          if (st) {
            st.payments = st.payments || {};
            st.payments[mk] = { month: mk, paid: true, amount: Number(req.amount) || 0, at: Number(req.paidAt) || now, by: name, byUid: this.uid || 'demo-admin', requestId: x.rid };
            st.paid = true;
            st.paidAt = Number(req.paidAt) || now;
          }
          if (this.store.dir[x.sid]) { this.store.dir[x.sid].paid = true; this.store.dir[x.sid].paidAt = Number(req.paidAt) || now; }
          this.store.notifications[x.sid][nid] = { type: 'payment', text: 'تم تأكيد دفعتك ' + (Number(req.amount) || 0) + ' ج.م. شكراً.', at: now, read: false, target: 'sub' };
        }
      });
      this._emit();
      return { status: decision, count: liveOnes.length, skipped: skipped };
    }

    watchPayRequests(cb) { return this._watch('payRequests', cb); }
    watchMyPayRequests(sid, cb) { return this._watch('payRequests/' + sid, cb); }
    watchLedger(cb) { return this._watch('ledger', cb); }
    watchAdminGroup(cb) { return this._watch('adminGroup', cb); }

    async sendAdminGroupMessage(text, byName, opts) {
      opts = opts || {};
      const t = String(text || '').trim();
      const hasImg = !!(opts.img && opts.img.data);
      if (!t && !hasImg) throw new Error('EMPTY');
      this.store.adminGroup = this.store.adminGroup || {};
      const mid = 'g' + Date.now();
      let img = null;
      if (hasImg) {
        this.store.media = this.store.media || {};
        this.store.media.adminGroup = this.store.media.adminGroup || {};
        const gid = 'g' + Date.now();
        this.store.media.adminGroup[gid] = opts.img.data;
        img = { path: 'media/adminGroup/' + gid, w: opts.img.w || 0, h: opts.img.h || 0, size: opts.img.size || 0 };
      }
      const entry = {
        text: t.slice(0, 2000), at: Date.now(),
        byUid: this.uid || 'demo-admin', byName: String(byName || 'الإدارة')
      };
      if (img) entry.img = img;
      this.store.adminGroup[mid] = entry;
      this._emit();
      return mid;
    }
    watchMyLedger(sid, cb) { return this._watch('ledger/' + sid, cb); }

    async decidePaymentRequest(sid, rid, decision, reason, byName) {
      const req = (((this.store.payRequests || {})[sid] || {})[rid]);
      if (!req) throw new Error('NOT_FOUND');
      if (req.status !== 'pending') throw new Error('ALREADY_DECIDED');
      const now = Date.now();
      const name = String(byName || 'الإدارة');
      req.status = decision;
      req.decidedAt = now;
      req.decidedByUid = this.uid || 'demo-admin';
      req.decidedByName = name;
      if (decision === 'rejected') {
        const why = String(reason || '').trim();
        if (why.length < 2) throw new Error('REASON_REQUIRED');
        req.reason = why;
      } else {
        const mk = global.MH.monthKey(Number(req.paidAt) || now);
        const st = this.store.students[sid];
        st.payments = st.payments || {};
        st.payments[mk] = { month: mk, paid: true, amount: Number(req.amount) || 0, at: Number(req.paidAt) || now, by: name, byUid: this.uid || 'demo-admin', requestId: rid };
        st.paid = true;
        st.paidAt = Number(req.paidAt) || now;
        this.store.dir = this.store.dir || {};
        if (this.store.dir[sid]) { this.store.dir[sid].paid = true; this.store.dir[sid].paidAt = st.paidAt; }
      }
      this.store.notifications = this.store.notifications || {};
      this.store.notifications[sid] = this.store.notifications[sid] || {};
      const nid = 'n' + Date.now();
      this.store.notifications[sid][nid] = decision === 'rejected'
        ? { type: 'payment', text: 'لم يتم تأكيد الدفعة: ' + String(req.reason || ''), at: now, read: false, target: 'sub' }
        : { type: 'payment', text: 'تم تأكيد دفعتك ' + (Number(req.amount) || 0) + ' ج.م. شكراً.', at: now, read: false, target: 'sub' };
      this._emit();
      return { status: decision };
    }

    async addLedgerEntry(sid, kind, amount, reason, byName, snap) {
      const k = kind === 'deduct' ? 'deduct' : 'add';
      const v = Math.abs(Number(amount || 0));
      if (!(v > 0) || v > 100000) throw new Error('AMOUNT_BAD');
      const why = String(reason || '').trim();
      if (why.length < 2) throw new Error('REASON_REQUIRED');
      this.store.ledger = this.store.ledger || {};
      this.store.ledger[sid] = this.store.ledger[sid] || {};
      const eid = 'e' + Date.now();
      const st = (this.store.students || {})[sid] || {};
      snap = snap || {};
      this.store.ledger[sid][eid] = {
        sid: sid, kind: k, amount: v, reason: why, at: Date.now(),
        byUid: this.uid || 'demo-admin', byName: String(byName || 'الإدارة'),
        studentName: String(st.name || snap.studentName || ''),
        parentName: String(st.parentName || snap.parentName || ''),
        parentPhone: String(st.parentPhone || snap.parentPhone || ''),
        famKey: String(st.family || snap.famKey || '')
      };
      this._emit();
      return Object.assign({ id: eid }, this.store.ledger[sid][eid]);
    }

    async deleteLedgerEntry(sid, eid) {
      const box = ((this.store.ledger || {})[sid]) || {};
      if (!box[eid]) throw new Error('ENTRY_MISSING');
      delete box[eid];
      if (!Object.keys(box).length) delete this.store.ledger[sid];
      this._emit();
      return { sid: sid, id: eid };
    }

    async setStudentFee(sid, fee) {
      const st = (this.store.students || {})[sid];
      if (!st) throw new Error('NOT_FOUND');
      const v = fee === '' || fee === null || fee === undefined ? null : Number(fee);
      if (v !== null && (!isFinite(v) || v < 0 || v > 100000)) throw new Error('AMOUNT_BAD');
      st.fee = v;
      this._emit();
      return v;
    }

    async setPaid(sid, paid) {
      const st = this.store.students[sid];
      if (!st) return;
      st.paid = !!paid;
      st.paidAt = paid ? Date.now() : null;
      this._emit();
    }

    async addAnnouncement(text, opts) {
      opts = opts || {};
      const t = String(text || '').trim();
      const hasImg = !!(opts.img && opts.img.data);
      if (!t && !hasImg) throw new Error('EMPTY');
      const id = 'a' + Date.now();
      let img = null;
      if (hasImg) {
        this.store.media = this.store.media || {};
        this.store.media.group = this.store.media.group || {};
        const gid = 'g' + Date.now();
        this.store.media.group[gid] = opts.img.data;
        img = { path: 'media/group/' + gid, w: opts.img.w || 0, h: opts.img.h || 0, size: opts.img.size || 0 };
      }
      const entry = {
        text: t.slice(0, 2000), at: Date.now(), by: 'admin', byUid: this.uid || 'demo-admin',
        important: !!opts.important, img: img
      };
      /* زي السيرفر: مفيش byName فاضي — المفتاح بيتشال خالص */
      const byName = String((opts && opts.byName) || '').trim().slice(0, 80);
      if (byName) entry.byName = byName;
      this.store.announcements[id] = entry;
      this._emit();
      return id;
    }

    async pinAnnouncement(aid) {
      Object.keys(this.store.announcements).forEach(id => {
        if (this.store.announcements[id]) this.store.announcements[id].pinned = (id === aid);
      });
      this._emit();
    }

    async unpinAnnouncement(aid) {
      if (this.store.announcements[aid]) this.store.announcements[aid].pinned = false;
      this._emit();
    }

    async toggleImportant(aid, v) {
      if (this.store.announcements[aid]) this.store.announcements[aid].important = !!v;
      this._emit();
    }

    async getMedia(path) {
      return this._get(path) || null;
    }

    async deleteAnnouncement(aid) {
      delete this.store.announcements[aid];
      this._emit();
    }

    async sendChatMessage(fam, text, from, byName, opts) {
      opts = opts || {};
      const t = String(text || '').trim();
      const hasImg = !!(opts.img && opts.img.data);
      if (!t && !hasImg) throw new Error('EMPTY');
      if (!fam) throw new Error('NOT_FOUND');
      this.store.chats = this.store.chats || {};
      if (!this.store.chats[fam]) this.store.chats[fam] = { messages: {} };
      if (!this.store.chats[fam].messages) this.store.chats[fam].messages = {};
      const id = 'm' + Date.now() + Math.random().toString(36).slice(2, 5);
      let img = null;
      if (hasImg) {
        this.store.media = this.store.media || {};
        this.store.media.fam = this.store.media.fam || {};
        this.store.media.fam[fam] = this.store.media.fam[fam] || {};
        const mid = 'c' + Date.now();
        this.store.media.fam[fam][mid] = opts.img.data;
        img = { path: 'media/fam/' + fam + '/' + mid, w: opts.img.w || 0, h: opts.img.h || 0, size: opts.img.size || 0 };
      }
      const msg = {
        text: t.slice(0, 2000),
        from: from === 'admin' ? 'admin' : 'parent',
        at: Date.now(),
        byName: byName || '',
        delivered: false,
        read: false,
        img: img
      };
      if (opts.sid) { msg.sid = String(opts.sid); if (opts.child) msg.child = String(opts.child); }
      this.store.chats[fam].messages[id] = msg;
      if (from === 'admin' && opts.sid) this.notifyStudent(opts.sid, 'reply', 'رد جديد من الإدارة على رسالتك.', 'chat');
      this._emit();
      return id;
    }

    watchSettings(cb) { return this._watch('settings', cb); }
    watchAlerts(cb) { return this._watch('alerts', cb); }
    watchNotifications(sid, cb) { return this._watch('notifications/' + sid, cb); }
    watchTripLog(sid, cb) { return this._watch('students/' + sid + '/tripLog', cb); }

    async setTripState(sid, state, byName) {
      const st = this.store.students[sid];
      if (!st) throw new Error('NOT_FOUND');
      if (window.MH.TRIP_STATES.indexOf(state) === -1) throw new Error('BAD_STATE');
      const now = Date.now();
      const entry = { state: state, at: now, byUid: 'demo-admin', byName: byName || 'الإدارة' };
      st.trip = { state: state, at: now, byName: entry.byName };
      st.tripLog = st.tripLog || {};
      st.tripLog['t' + now] = entry;
      this.notifyStudent(sid, 'trip', window.MH.tripText(state, st.name), 'home');
      this._emit();
      return entry;
    }

    async markPaid(sid, paid, byName, amount) {
      const st = this.store.students[sid];
      if (!st) return;
      const now = Date.now();
      const month = window.MH.monthKey(now);
      st.payments = st.payments || {};
      st.payments[month] = { month: month, paid: !!paid, amount: amount == null || amount === '' ? null : Number(amount), at: now, by: byName || 'الإدارة', byUid: 'demo-admin' };
      st.paid = !!paid;
      st.paidAt = paid ? now : null;
      if (paid) this.notifyStudent(sid, 'payment', 'تم تسجيل دفع اشتراك شهر ' + window.MH.monthLabel(month) + '.', 'sub');
      this._emit();
      return month;
    }

    async saveSettings(patch, byName) {
      const s = this.store.settings || (this.store.settings = {});
      if (patch.schedule) {
        s.schedule = {
          depart: String(patch.schedule.depart || '06:45').slice(0, 5),
          back: String(patch.schedule.back || '14:30').slice(0, 5),
          days: (patch.schedule.days || []).map(Number),
          note: String(patch.schedule.note || '').slice(0, 300)
        };
      }
      if (patch.subscription) {
        s.subscription = {
          amount: patch.subscription.amount === '' || patch.subscription.amount == null ? null : Number(patch.subscription.amount),
          renewalDay: Math.min(28, Math.max(1, Number(patch.subscription.renewalDay) || 1))
        };
      }
      if (patch.contact) s.contact = { phone: String(patch.contact.phone || '') };
      if (patch.adminName) s.adminName = String(patch.adminName);
      s.updatedAt = Date.now();
      s.updatedBy = byName || 'الإدارة';
      this._emit();
    }

    async savePayReminder(obj) {
      const o = obj || {};
      const s = this.store.settings || (this.store.settings = {});
      const pr = {
        on: o.on === true,
        fromDay: Math.min(31, Math.max(1, Math.round(Number(o.fromDay) || 1))),
        toDay: Math.min(31, Math.max(1, Math.round(Number(o.toDay) || 1))),
        toParent: o.toParent === true,
        toStaff: o.toStaff === true
      };
      if (pr.fromDay > pr.toDay) throw new Error('BAD_RANGE');
      s.payReminder = pr;
      this._emit();
      return pr;
    }

    async setHoliday(dateKey, label) {
      const s = this.store.settings || (this.store.settings = {});
      s.holidays = s.holidays || {};
      if (label) s.holidays[dateKey] = String(label);
      else delete s.holidays[dateKey];
      this._emit();
    }

    async notifyStudent(sid, type, text, target) {
      const all = this.store.notifications || (this.store.notifications = {});
      all[sid] = all[sid] || {};
      const id = 'n' + Date.now() + Math.random().toString(36).slice(2, 5);
      all[sid][id] = { type: type, text: text, at: Date.now(), read: false, target: target || 'home' };
      this._emit();
      return id;
    }

    async notifyAll(sids, type, text, target) {
      (sids || []).forEach(sid => {
        const all = this.store.notifications || (this.store.notifications = {});
        all[sid] = all[sid] || {};
        const id = 'n' + Date.now() + Math.random().toString(36).slice(2, 5);
        all[sid][id] = { type: type, text: text, at: Date.now(), read: false, target: target || 'home' };
      });
      this._emit();
    }

    async markNotifRead(sid, nid) {
      const all = this.store.notifications || {};
      if (all[sid] && all[sid][nid]) all[sid][nid].read = true;
      this._emit();
    }

    async reportIssue(fam, sid, name, text) {
      const t = String(text || '').trim();
      if (!t) throw new Error('EMPTY');
      if (!fam) throw new Error('NOT_FOUND');
      const now = Date.now();
      this.store.chats = this.store.chats || {};
      if (!this.store.chats[fam]) this.store.chats[fam] = { messages: {} };
      if (!this.store.chats[fam].messages) this.store.chats[fam].messages = {};
      const rmsg = { text: t, from: 'parent', at: now, byName: name || 'ولي أمر', urgent: true };
      if (sid) rmsg.sid = String(sid);
      this.store.chats[fam].messages['m' + now] = rmsg;
      this.store.alerts = this.store.alerts || {};
      this.store.alerts['al' + now] = { sid: sid, name: name || '', text: t.slice(0, 300), at: now, kind: 'report' };
      this._emit();
    }

    async resolveAlert(aid) {
      if (this.store.alerts) delete this.store.alerts[aid];
      this._emit();
    }

    async markIncoming(fam, msgs, incomingFrom, read) {
      let n = 0;
      const box = this.store.chats[fam] && this.store.chats[fam].messages;
      if (!box) return 0;
      Object.keys(msgs || {}).forEach(mid => {
        const m = box[mid];
        if (!m || m.from !== incomingFrom) return;
        if (!m.delivered) { m.delivered = true; n++; }
        if (read && !m.read) { m.read = true; n++; }
      });
      if (n) this._emit();
      return n;
    }

    async markAnnSeen(sid, at) {
      this.store.seen.announcements[sid] = at || Date.now();
      this._emit();
    }

    async markChatSeen(fam, at) {
      this.store.seen.chats[fam] = at || Date.now();
      this._emit();
    }
  }

  global.DemoBackend = DemoBackend;
  global.__DEMO_PARAMS = { login: params.get('login') || '', stu: params.get('stu') || '', assign: params.get('assign') || '', stuFilter: params.get('stufilter') || '', tab: params.get('tab') || '', chat: params.get('chat') || '', mode: params.get('as') || '', pview: params.get('pview') || '', trip: params.get('trip') || '', sheet: params.get('sheet') || '', img: params.get('img') || '', addphone: params.get('addphone') || '', seg: params.get('seg') || '', tripview: params.get('tripview') || '', vehicles: params.get('vehicles') || '' };

})(window);
