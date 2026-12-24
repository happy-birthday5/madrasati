/* ============================================================
   مدرستي — نسخة تجريبية (demo.js)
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
      s8: { name: 'كريم طارق منصور', parentName: 'طارق منصور', parentPhone: '01166778899', phone: '01166778899', family: '01166778899', grade: 'السادس الابتدائي', code: '389416', paid: true, paidAt: NOW - 12 * 24 * HOUR, active: true, createdAt: NOW - 14 * 24 * HOUR },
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
      s1: { cm1: imgChat }
    };

    const announcements = {
      a4: { text: 'دي صورة الباص الجديد اللي هيشتغل من أول الشهر.\nلو عندكم أي ملاحظة عليه اكتبوها في المحادثة.', at: NOW - 30 * MIN, by: 'admin',
            pinned: true, important: true, img: { path: 'media/group/g1', w: 900, h: 560, size: 24000 } },
      a3: { text: 'تنبيه: آخر موعد لدفع اشتراك شهر ديسمبر يوم ٣٠ ديسمبر.\nاللي عنده ظرف، يكلمني على المحادثة الخاصة وأنا أرتبها معاه.', at: NOW - 2 * HOUR, by: 'admin', important: true },
      a2: { text: 'بكرة الخميس الباص هيوصل الساعة ٦:٤٥ صباحاً بدل ٧:٠٠، عشان زحمة الطريق.\nياريت الطلبة تكون جاهزة قبل الموعد بربع ساعة.', at: NOW - 22 * HOUR, by: 'admin' },
      a1: { text: 'أهلاً بيكم في خدمة توصيل «مدرستي».\nمن هنا هيوصلكم كل الإعلانات والتعليمات المهمة، ولو عندكم أي استفسار اكتبولي في المحادثة الخاصة.', at: NOW - 4 * 24 * HOUR, by: 'admin' }
    };

    const chats = {
      s1: {
        messages: {
          m1: { text: 'مساء الخير، أحمد هيكون جاهز من بكرة الصبح.', from: 'parent', at: NOW - 26 * HOUR, byName: 'محمد سعيد' },
          m2: { text: 'تمام يا أستاذ محمد، الباص هيقف عندك ٦:٥٠.', from: 'admin', at: NOW - 25 * HOUR, byName: 'الإدارة' },
          m3: { text: 'شكراً جزيلاً، ربنا يكرمكم.', from: 'parent', at: NOW - 24 * HOUR, byName: 'محمد سعيد' },
          m4: { text: 'دي صورة مكان الوقوف بالظبط.', from: 'parent', at: NOW - 23 * HOUR, byName: 'محمد سعيد',
                delivered: true, read: true, img: { path: 'media/s1/cm1', w: 900, h: 560, size: 24000 } }
        }
      },
      s2: {
        messages: {
          m1: { text: 'لو سمحت، مريم عندها موعد دكتور بكرة، ينفع ترجع مع الباص التاني؟', from: 'parent', at: NOW - 40 * MIN, byName: 'خالد عبد الله' }
        }
      },
      s5: {
        messages: {
          m1: { text: 'السلام عليكم، عايز أعرف ميعاد الدفع بالظبط.', from: 'parent', at: NOW - 3 * HOUR, byName: 'مصطفى كامل' },
          m2: { text: 'وعليكم السلام، الاشتراك الشهري ٣٠٠ جنيه وآخر ميعاد يوم ٣٠.', from: 'admin', at: NOW - 2.5 * HOUR, byName: 'الإدارة' }
        }
      }
    };

    const MK = window.MH.monthKey;
    const CUR = MK(NOW);
    const PREV = MK(NOW - 31 * 24 * HOUR);

    const tripSeeds = {
      s1: [{ state: 'waiting', at: NOW - 5 * HOUR }, { state: 'picked', at: NOW - 4.6 * HOUR },
           { state: 'enroute', at: NOW - 4.5 * HOUR }, { state: 'arrived', at: NOW - 4 * HOUR }],
      s2: [{ state: 'waiting', at: NOW - 5 * HOUR }, { state: 'picked', at: NOW - 4.6 * HOUR }],
      s3: [{ state: 'waiting', at: NOW - 5 * HOUR }],
      s4: [{ state: 'arrived', at: NOW - 4 * HOUR }],
      s5: [{ state: 'picked_after', at: NOW - 1 * HOUR }]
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

    const settings = {
      schedule: { depart: '06:45', back: '14:30', days: [0, 1, 2, 3, 4],
        note: 'الباص بيقف ٥ دقايق بس، ياريت الطالب يكون جاهز قبل الموعد.' },
      subscription: { amount: 300, renewalDay: 1 },
      contact: { phone: '01012345678' },
      adminName: 'الإدارة',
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

    return {
      config: { adminUid: 'demo-admin' },
      families: families,
      uids: uids,
      settings: settings,
      media: media,
      notifications: notifications,
      alerts: { al1: { sid: 's2', name: 'خالد عبد الله', text: 'الباص اتأخر النهاردة ٢٠ دقيقة عن الميعاد.', at: NOW - 35 * MIN, kind: 'report' } },
      students: students,
      announcements: announcements,
      chats: chats,
      seen: { announcements: {}, chats: { s1: NOW - 24 * HOUR, s5: NOW - 2.5 * HOUR } }
    };
  }

  class DemoBackend {

    constructor(settings) {
      this.s = settings || {};
      this.store = seed();
      this.watchers = [];
      this.role = null;
      this.sid = null;
      this.uid = null;
      this._mode = params.get('as') || '';
      this._tab = params.get('tab') || '';
      this._chat = params.get('chat') === '1';
    }

    init() { /* لا شيء */ }

    onAuth(cb) {
      this._authCb = cb;
      const mode = this._mode;
      setTimeout(() => {
        if (mode === 'admin') {
          this.role = 'admin'; this.uid = 'demo-admin';
          cb({ role: 'admin', uid: 'demo-admin', email: 'admin@madrasati.app' });
        } else if (mode === 'parent') {
          const sid = params.get('sid') || 's1';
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
      if (this.role === 'admin') return { role: 'admin', uid: 'demo-admin', email: 'admin@madrasati.app' };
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
      this.role = 'admin'; this.uid = 'demo-admin';
      if (this._authCb) this._authCb({ role: 'admin', uid: 'demo-admin', email: 'admin@madrasati.app' });
    }
    async signOut() {
      this.role = null; this.sid = null;
      if (this._authCb) this._authCb({ role: null });
    }

    async signInParent(phone, code) {
      const key = global.MH.normPhone(phone);
      const c = String(code || '').trim();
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
      return Object.assign({ sid: sid, reused: !!fam }, this.store.students[sid]);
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

    async deleteStudent(sid) {
      const st = this.store.students[sid];
      delete this.store.students[sid];
      delete this.store.chats[sid];
      if (st && st.family) {
        const left = Object.keys(this.store.students).filter(k => this.store.students[k].family === st.family);
        if (!left.length && this.store.families) delete this.store.families[st.family];
      }
      this._emit();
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
      this.store.announcements[id] = {
        text: t.slice(0, 2000), at: Date.now(), by: 'admin',
        important: !!opts.important, img: img
      };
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

    async sendChatMessage(sid, text, from, byName, opts) {
      opts = opts || {};
      const t = String(text || '').trim();
      const hasImg = !!(opts.img && opts.img.data);
      if (!t && !hasImg) throw new Error('EMPTY');
      if (!this.store.chats[sid]) this.store.chats[sid] = { messages: {} };
      const id = 'm' + Date.now() + Math.random().toString(36).slice(2, 5);
      let img = null;
      if (hasImg) {
        this.store.media = this.store.media || {};
        this.store.media[sid] = this.store.media[sid] || {};
        const mid = 'c' + Date.now();
        this.store.media[sid][mid] = opts.img.data;
        img = { path: 'media/' + sid + '/' + mid, w: opts.img.w || 0, h: opts.img.h || 0, size: opts.img.size || 0 };
      }
      this.store.chats[sid].messages[id] = {
        text: t.slice(0, 2000),
        from: from === 'admin' ? 'admin' : 'parent',
        at: Date.now(),
        byName: byName || '',
        delivered: false,
        read: false,
        img: img
      };
      if (from === 'admin') this.notifyStudent(sid, 'reply', 'رد جديد من الإدارة على رسالتك.', 'chat');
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

    async reportIssue(sid, name, text) {
      const t = String(text || '').trim();
      if (!t) throw new Error('EMPTY');
      const now = Date.now();
      if (!this.store.chats[sid]) this.store.chats[sid] = { messages: {} };
      this.store.chats[sid].messages['m' + now] = { text: t, from: 'parent', at: now, byName: name || 'ولي أمر', urgent: true };
      this.store.alerts = this.store.alerts || {};
      this.store.alerts['al' + now] = { sid: sid, name: name || '', text: t.slice(0, 300), at: now, kind: 'report' };
      this._emit();
    }

    async resolveAlert(aid) {
      if (this.store.alerts) delete this.store.alerts[aid];
      this._emit();
    }

    async markIncoming(sid, msgs, incomingFrom, read) {
      let n = 0;
      const box = this.store.chats[sid] && this.store.chats[sid].messages;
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

    async markChatSeen(sid, at) {
      this.store.seen.chats[sid] = at || Date.now();
      this._emit();
    }
  }

  global.DemoBackend = DemoBackend;
  global.__DEMO_PARAMS = { tab: params.get('tab') || '', chat: params.get('chat') === '1', mode: params.get('as') || '', pview: params.get('pview') || '', trip: params.get('trip') || '', sheet: params.get('sheet') || '', img: params.get('img') || '', addphone: params.get('addphone') || '' };

})(window);
