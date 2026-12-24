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
      s1: { name: 'أحمد محمد سعيد', parentName: 'محمد سعيد', parentPhone: '01012345678', grade: 'الثالث الابتدائي', code: '482913', paid: true, paidAt: NOW - 3 * 24 * HOUR, active: true, createdAt: NOW - 40 * 24 * HOUR },
      s2: { name: 'مريم خالد عبد الله', parentName: 'خالد عبد الله', parentPhone: '01123456789', grade: 'الثاني الابتدائي', code: '517204', paid: true, paidAt: NOW - 5 * 24 * HOUR, active: true, createdAt: NOW - 38 * 24 * HOUR },
      s3: { name: 'يوسف إبراهيم حسن', parentName: 'إبراهيم حسن', parentPhone: '01234567890', grade: 'الرابع الابتدائي', code: '730518', paid: false, paidAt: null, active: true, createdAt: NOW - 30 * 24 * HOUR },
      s4: { name: 'فاطمة عمر محمود', parentName: 'عمر محمود', parentPhone: '01098765432', grade: 'الأول الابتدائي', code: '264807', paid: true, paidAt: NOW - 2 * 24 * HOUR, active: true, createdAt: NOW - 28 * 24 * HOUR },
      s5: { name: 'علي مصطفى كامل', parentName: 'مصطفى كامل', parentPhone: '01555667788', grade: 'الخامس الابتدائي', code: '908341', paid: false, paidAt: null, active: true, createdAt: NOW - 21 * 24 * HOUR },
      s6: { name: 'نور الدين أحمد', parentName: 'أحمد فتحي', parentPhone: '01011223344', grade: 'الثاني الابتدائي', code: '145729', paid: true, paidAt: NOW - 9 * 24 * HOUR, active: true, createdAt: NOW - 20 * 24 * HOUR },
      s7: { name: 'سلمى هشام فؤاد', parentName: 'هشام فؤاد', parentPhone: '01277889900', grade: 'الثالث الابتدائي', code: '672095', paid: false, paidAt: null, active: true, createdAt: NOW - 16 * 24 * HOUR },
      s8: { name: 'كريم طارق منصور', parentName: 'طارق منصور', parentPhone: '01166778899', grade: 'السادس الابتدائي', code: '389416', paid: true, paidAt: NOW - 12 * 24 * HOUR, active: true, createdAt: NOW - 14 * 24 * HOUR },
      s9: { name: 'حبيبة أشرف', parentName: 'أشرف عبد الرحيم', parentPhone: '01099887766', grade: 'الأول الابتدائي', code: '523680', paid: false, paidAt: null, active: true, createdAt: NOW - 6 * 24 * HOUR }
    };

    const announcements = {
      a3: { text: 'تنبيه: آخر موعد لدفع اشتراك شهر ديسمبر يوم ٣٠ ديسمبر.\nاللي عنده ظرف، يكلمني على المحادثة الخاصة وأنا أرتبها معاه.', at: NOW - 2 * HOUR, by: 'admin' },
      a2: { text: 'بكرة الخميس الباص هيوصل الساعة ٦:٤٥ صباحاً بدل ٧:٠٠، عشان زحمة الطريق.\nياريت الطلبة تكون جاهزة قبل الموعد بربع ساعة.', at: NOW - 22 * HOUR, by: 'admin' },
      a1: { text: 'أهلاً بيكم في خدمة توصيل «مدرستي».\nمن هنا هيوصلكم كل الإعلانات والتعليمات المهمة، ولو عندكم أي استفسار اكتبولي في المحادثة الخاصة.', at: NOW - 4 * 24 * HOUR, by: 'admin' }
    };

    const chats = {
      s1: {
        messages: {
          m1: { text: 'مساء الخير، أحمد هيكون جاهز من بكرة الصبح.', from: 'parent', at: NOW - 26 * HOUR, byName: 'محمد سعيد' },
          m2: { text: 'تمام يا أستاذ محمد، الباص هيقف عندك ٦:٥٠.', from: 'admin', at: NOW - 25 * HOUR, byName: 'الإدارة' },
          m3: { text: 'شكراً جزيلاً، ربنا يكرمكم.', from: 'parent', at: NOW - 24 * HOUR, byName: 'محمد سعيد' }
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

    return {
      config: { adminUid: 'demo-admin' },
      students: students,
      uids: {},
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
          this.role = 'parent'; this.sid = sid;
          cb({ role: 'parent', sid: sid, student: Object.assign({ sid: sid }, this.store.students[sid]) });
        } else {
          cb({ role: null });
        }
      }, 60);
    }

    async recheck() {
      if (this.role === 'admin') return { role: 'admin', uid: 'demo-admin', email: 'admin@madrasati.app' };
      if (this.role === 'parent') {
        const st = this.store.students[this.sid] || {};
        return { role: 'parent', sid: this.sid, student: Object.assign({ sid: this.sid }, st) };
      }
      return { role: null };
    }
    async signInAdmin() {
      this.role = 'admin'; this.uid = 'demo-admin';
      if (this._authCb) this._authCb({ role: 'admin', uid: 'demo-admin', email: 'admin@madrasati.app' });
    }
    async signOut() {
      this.role = null; this.sid = null;
      if (this._authCb) this._authCb({ role: null });
    }

    async signInParent(name, code) {
      const key = global.MH.normName(name);
      const c = String(code || '').trim();
      const found = Object.keys(this.store.students).find(sid => {
        const st = this.store.students[sid];
        return global.MH.normName(st.name) === key && String(st.code) === c;
      });
      if (!found) throw new Error('BAD_LOGIN');
      this.sid = found;
      const st = Object.assign({ sid: found }, this.store.students[found]);
      if (this._authCb) this._authCb({ role: 'parent', sid: found, student: st });
      return st;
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
      const sid = 's' + (Object.keys(this.store.students).length + 1) + Math.random().toString(36).slice(2, 5);
      this.store.students[sid] = {
        name: String(input.name || '').trim(),
        parentName: String(input.parentName || '').trim(),
        parentPhone: String(input.parentPhone || '').trim(),
        grade: String(input.grade || '').trim(),
        code: String(input.code || global.MH.randCode(6)),
        paid: !!input.paid,
        paidAt: input.paid ? Date.now() : null,
        active: true,
        createdAt: Date.now()
      };
      this._emit();
      return Object.assign({ sid: sid }, this.store.students[sid]);
    }

    async updateStudent(sid, patch) {
      this.store.students[sid] = Object.assign({}, this.store.students[sid], patch, { updatedAt: Date.now() });
      this._emit();
      return Object.assign({ sid: sid }, this.store.students[sid]);
    }

    async deleteStudent(sid) {
      delete this.store.students[sid];
      delete this.store.chats[sid];
      this._emit();
    }

    async setPaid(sid, paid) {
      const st = this.store.students[sid];
      if (!st) return;
      st.paid = !!paid;
      st.paidAt = paid ? Date.now() : null;
      this._emit();
    }

    async addAnnouncement(text) {
      const id = 'a' + Date.now();
      this.store.announcements[id] = { text: String(text).trim().slice(0, 2000), at: Date.now(), by: 'admin' };
      this._emit();
      return id;
    }

    async deleteAnnouncement(aid) {
      delete this.store.announcements[aid];
      this._emit();
    }

    async sendChatMessage(sid, text, from, byName) {
      if (!this.store.chats[sid]) this.store.chats[sid] = { messages: {} };
      const id = 'm' + Date.now() + Math.random().toString(36).slice(2, 5);
      this.store.chats[sid].messages[id] = {
        text: String(text).trim().slice(0, 2000),
        from: from === 'admin' ? 'admin' : 'parent',
        at: Date.now(),
        byName: byName || ''
      };
      this._emit();
      return id;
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
  global.__DEMO_PARAMS = { tab: params.get('tab') || '', chat: params.get('chat') === '1', mode: params.get('as') || '' };

})(window);
