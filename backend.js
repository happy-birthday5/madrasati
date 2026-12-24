/* ============================================================
   مدرستي — طبقة البيانات (backend.js)
   كل التعامل مع Firebase هنا، والواجهة بتتكلم مع الكلاس ده بس.
   نفس الكلاس موجود في نسخة تجريبية (demo.js) للعرض بدون مشروع.
   ============================================================ */
(function (global) {
  'use strict';

  /* ---------------- SHA-256 (من غير crypto.subtle عشان يشتغل على أي بروتوكول) ---------------- */
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];

  function utf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str);
    const out = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return new Uint8Array(out);
  }

  function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }

  function sha256Hex(str) {
    const bytes = utf8Bytes(String(str));
    const len = bytes.length;
    const total = Math.ceil((len + 9) / 64) * 64;
    const buf = new Uint8Array(total);
    buf.set(bytes);
    buf[len] = 0x80;
    const dv = new DataView(buf.buffer);
    dv.setUint32(total - 8, Math.floor(len / 536870912));
    dv.setUint32(total - 4, (len << 3) >>> 0);

    const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
               0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const w = new Uint32Array(64);

    for (let off = 0; off < total; off += 64) {
      for (let t = 0; t < 16; t++) w[t] = dv.getUint32(off + t * 4);
      for (let t = 16; t < 64; t++) {
        const s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
        const s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
      }
      let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (let t = 0; t < 64; t++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[t] + w[t]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0;
        d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0;
      H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0;
      H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    return H.map(x => ('00000000' + x.toString(16)).slice(-8)).join('');
  }

  /* ---------------- تطبيع الاسم العربي ---------------- */
  /* الهدف: "أحمد  محمّد" و"احمد محمد" و"أحمد محمد " كلهم نفس المفتاح. */
  function normName(s) {
    return String(s == null ? '' : s)
      .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, '')  // تشكيل وتطويل
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')          // أ إ آ ٱ ← ا
      .replace(/\u0649/g, '\u064A')                              // ى ← ي
      .replace(/\u0629/g, '\u0647')                              // ة ← ه
      .replace(/\u0624/g, '\u0648')                              // ؤ ← و
      .replace(/\u0626/g, '\u064A')                              // ئ ← ي
      .replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660))
      .replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x06F0))
      .replace(/[\u200E\u200F\u061C]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function loginKey(name, code) {
    return sha256Hex(normName(name) + '|' + String(code == null ? '' : code).trim());
  }

  /* بريد الحساب الداخلي: مشتق من الاسم والكود نفسه على الجهاز،
     فمفيش أي فهرس عام يدل حد على حساب طالب.
     نفس الاسم والكود = نفس البريد دايماً. */
  const TRIP_STATES = ['waiting', 'picked', 'enroute', 'arrived', 'picked_after'];

  function monthKey(ts) {
    const d = new Date(ts || Date.now());
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  }

  function firstName(name) {
    const s = String(name || '').trim();
    return s ? s.split(/\s+/)[0] : 'الطالب';
  }

  function tripText(state, name) {
    const n = firstName(name);
    if (state === 'picked') return 'تم استلام ' + n + ' من المنزل.';
    if (state === 'enroute') return n + ' الآن في الطريق إلى المدرسة.';
    if (state === 'arrived') return 'تم وصول ' + n + ' إلى المدرسة بنجاح.';
    if (state === 'picked_after') return 'تم استلام ' + n + ' بعد المدرسة.';
    return n + ' في انتظار التوصيل.';
  }

  function accountEmail(name, code, domain) {
    return 'p' + loginKey(name, code).slice(0, 32) + '@' + (domain || 'parents.madrasati.app');
  }

  function randToken(n) {
    const a = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let out = '';
    const rnd = new Uint32Array(n);
    if (global.crypto && global.crypto.getRandomValues) global.crypto.getRandomValues(rnd);
    for (let i = 0; i < n; i++) {
      const v = (global.crypto && global.crypto.getRandomValues) ? rnd[i] : Math.floor(Math.random() * 4294967296);
      out += a[v % a.length];
    }
    return out;
  }

  function randCode(n) {
    let out = '';
    const buf = new Uint8Array(n || 6);
    if (global.crypto && global.crypto.getRandomValues) global.crypto.getRandomValues(buf);
    for (let i = 0; i < buf.length; i++) {
      out += String((buf[i] % 10));
    }
    return out;
  }

  const MH = { sha256Hex, normName, loginKey, accountEmail, randToken, randCode, monthKey, monthLabel, tripText, TRIP_STATES };
  global.MH = MH;

  /* ---------------- Firebase backend ---------------- */
  class FirebaseBackend {

    constructor(settings) {
      this.s = settings || {};
      this.app = null;
      this.auth = null;
      this.db = null;
      this.role = null;
      this.sid = null;
      this.uid = null;
      this._refs = [];
    }

    init() {
      if (!global.firebase || !global.firebase.initializeApp) throw new Error('SDK_MISSING');
      this.app = global.firebase.apps && global.firebase.apps.length
        ? global.firebase.app()
        : global.firebase.initializeApp(this.s.firebase);
      this.auth = this.app.auth();
      this.db = this.app.database();
      try { this.auth.setPersistence(global.firebase.auth.Auth.Persistence.LOCAL); } catch (e) { /* ignore */ }
    }

    /* ---------- auth ---------- */

    onAuth(cb) {
      this.auth.onAuthStateChanged(async user => {
        let res;
        try { res = await this._resolve(user); }
        catch (e) { res = { role: null, error: (e && e.code) || 'AUTH_ERROR' }; }
        cb(res);
      });
    }

    async _resolve(user) {
      if (!user) {
        this.role = null; this.sid = null; this.uid = null;
        return { role: null };
      }
      this.uid = user.uid;
      let adminUid = null;
      try {
        const snap = await this.db.ref('config/adminUid').get();
        adminUid = snap.exists() ? snap.val() : null;
      } catch (e) { /* rules may deny before setup */ }

      if (adminUid && adminUid === user.uid) {
        this.role = 'admin';
        return { role: 'admin', uid: user.uid, email: user.email || '' };
      }
      if (!adminUid) {
        return { role: 'unclaimed', uid: user.uid, email: user.email || '' };
      }
      try {
        const map = await this.db.ref('uids/' + user.uid).get();
        if (!map.exists()) return { role: 'orphan', uid: user.uid, email: user.email || '' };
        const sid = map.val();
        const st = await this.db.ref('students/' + sid).get();
        if (!st.exists()) return { role: 'orphan', uid: user.uid, email: user.email || '' };
        this.role = 'parent'; this.sid = sid;
        return { role: 'parent', sid: sid, student: Object.assign({ sid: sid }, st.val()) };
      } catch (e) {
        return { role: 'orphan', uid: user.uid, email: user.email || '' };
      }
    }

    /* إعادة قراءة الدور بعد ما تتغير إعدادات الكونسول */
    async recheck() {
      const user = this.auth.currentUser;
      return await this._resolve(user);
    }

    async signInAdmin(email, password) {
      await this.auth.signInWithEmailAndPassword(String(email || '').trim(), String(password || ''));
    }

    async signOut() {
      this._clearRefs();
      await this.auth.signOut();
    }

    /* ---------- parent login ---------- */

    async signInParent(name, code) {
      const cleanCode = String(code == null ? '' : code).trim();
      if (!normName(name) || !cleanCode) throw new Error('MISSING');

      /* مفيش أي قراءة من قاعدة البيانات قبل الدخول:
         الاسم والكود بيتحولوا هنا على الجهاز لبريد الحساب الداخلي،
         وبعدها محاولة دخول واحدة لـ Firebase Auth — ودي اللي عليها
         حد المحاولات والقفل، فالتخمين بيتقفل عند الباب. */
      const email = accountEmail(name, cleanCode, this.s.parentDomain);

      try {
        await this.auth.signInWithEmailAndPassword(email, cleanCode);
      } catch (e) {
        const c = (e && e.code) || '';
        if (c === 'auth/too-many-requests') throw new Error('TOO_MANY');
        throw new Error('BAD_LOGIN');
      }

      /* التحقق بعد الدخول: الحساب مربوط فعلاً بطالب،
         والاسم اللي اتكتب هو نفسه الاسم المسجل. */
      const uid = this.auth.currentUser.uid;
      let sid = null;
      let st = null;
      try {
        const map = await this.db.ref('uids/' + uid).get();
        sid = map.exists() ? map.val() : null;
        if (sid) {
          const s = await this.db.ref('students/' + sid).get();
          st = s.exists() ? s.val() : null;
        }
      } catch (e) { st = null; }

      const ok = !!(st && st.uid === uid && normName(st.name) === normName(name));
      if (!ok) {
        await this.auth.signOut();
        throw new Error('BAD_LOGIN');
      }
      if (st.active === false) {
        await this.auth.signOut();
        throw new Error('INACTIVE');
      }
      return Object.assign({ sid: sid }, st);
    }

    /* ---------- listeners ---------- */

    _watch(path, cb) {
      const ref = this.db.ref(path);
      const handler = ref.on('value', snap => cb(snap.val(), null), err => cb(null, err));
      this._refs.push({ ref: ref, handler: handler });
      return () => { try { ref.off('value', handler); } catch (e) {} };
    }

    _clearRefs() {
      this._refs.forEach(r => { try { r.ref.off('value', r.handler); } catch (e) {} });
      this._refs = [];
    }

    watchStudents(cb) { return this._watch('students', cb); }
    watchAnnouncements(cb) { return this._watch('announcements', cb); }
    watchChats(cb) { return this._watch('chats', cb); }
    watchChat(sid, cb) { return this._watch('chats/' + sid + '/messages', cb); }
    watchStudent(sid, cb) { return this._watch('students/' + sid, cb); }
    watchAnnSeen(sid, cb) { return this._watch('seen/announcements/' + sid, cb); }
    watchChatSeen(cb) { return this._watch('seen/chats', cb); }

    /* ---------- admin writes ---------- */

    async _createAuthUser(email, password) {
      const name = 'creator' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      let sec = null;
      try {
        sec = global.firebase.initializeApp(this.s.firebase, name);
        const cred = await sec.auth().createUserWithEmailAndPassword(email, password);
        const uid = cred.user.uid;
        try { await sec.auth().signOut(); } catch (e) {}
        return uid;
      } finally {
        if (sec) { try { await sec.delete(); } catch (e) {} }
      }
    }

    _emailFor(name, code) {
      return accountEmail(name, code, this.s.parentDomain);
    }

    async createStudent(input) {
      const name = String(input.name || '').trim();
      if (!name) throw new Error('NAME_REQUIRED');
      const code = String(input.code || randCode(6)).trim();
      if (code.length < 6) throw new Error('CODE_SHORT');

      const sid = this.db.ref('students').push().key;
      const email = this._emailFor(name, code);
      let uid;
      try { uid = await this._createAuthUser(email, code); }
      catch (e) {
        const c = (e && e.code) || '';
        if (c === 'auth/email-already-in-use') throw new Error('EMAIL_TAKEN');
        if (c === 'auth/operation-not-allowed') throw new Error('PROVIDER_OFF');
        if (c === 'auth/weak-password') throw new Error('CODE_SHORT');
        throw new Error('AUTH_CREATE');
      }

      const now = Date.now();
      const rec = {
        name: name,
        parentName: String(input.parentName || '').trim(),
        parentPhone: String(input.parentPhone || '').trim(),
        grade: String(input.grade || '').trim(),
        code: code,
        email: email,
        uid: uid,
        paid: !!input.paid,
        paidAt: input.paid ? now : null,
        active: true,
        createdAt: now,
        updatedAt: now
      };

      const updates = {};
      updates['students/' + sid] = rec;
      updates['uids/' + uid] = sid;
      await this.db.ref().update(updates);
      return Object.assign({ sid: sid }, rec);
    }

    async updateStudent(sid, patch) {
      const snap = await this.db.ref('students/' + sid).get();
      if (!snap.exists()) throw new Error('NOT_FOUND');
      const cur = snap.val();
      const now = Date.now();
      const next = Object.assign({}, cur, patch, { updatedAt: now });
      const updates = {};

      const nextCode = String(next.code == null ? '' : next.code).trim();
      if (!normName(next.name)) throw new Error('NAME_REQUIRED');
      if (nextCode.length < 6) throw new Error('CODE_SHORT');

      const identityChanged = normName(next.name) !== normName(cur.name) ||
                              nextCode !== String(cur.code || '').trim();

      if (identityChanged) {
        /* الاسم أو الكود اتغيروا = الحساب القديم مبقاش يطابق.
           بنعمل حساب جديد على البريد الجديد ونشيل ربط القديم. */
        const email = this._emailFor(next.name, nextCode);
        let uid;
        try { uid = await this._createAuthUser(email, nextCode); }
        catch (e) {
          const c = (e && e.code) || '';
          if (c === 'auth/email-already-in-use') throw new Error('EMAIL_TAKEN');
          if (c === 'auth/weak-password') throw new Error('CODE_SHORT');
          throw new Error('AUTH_CREATE');
        }
        next.code = nextCode;
        next.email = email;
        next.uid = uid;
        updates['uids/' + uid] = sid;
        if (cur.uid) updates['uids/' + cur.uid] = null;
      } else {
        next.code = nextCode;
      }

      updates['students/' + sid] = next;
      await this.db.ref().update(updates);
      return Object.assign({ sid: sid }, next);
    }

    async deleteStudent(sid) {
      let st = null;
      try {
        const s = await this.db.ref('students/' + sid).get();
        st = s.exists() ? s.val() : null;
      } catch (e) { st = null; }

      const updates = {};
      updates['students/' + sid] = null;
      updates['chats/' + sid] = null;
      updates['seen/announcements/' + sid] = null;
      updates['seen/chats/' + sid] = null;
      if (st) {
        if (st.uid) updates['uids/' + st.uid] = null;
      }
      await this.db.ref().update(updates);
    }

    async setPaid(sid, paid) {
      await this.db.ref('students/' + sid).update({
        paid: !!paid,
        paidAt: paid ? Date.now() : null,
        updatedAt: Date.now()
      });
    }

    async addAnnouncement(text, opts) {
      opts = opts || {};
      const t = String(text || '').trim();
      const hasImg = !!(opts.img && opts.img.data);
      if (!t && !hasImg) throw new Error('EMPTY');

      const aid = this.db.ref('announcements').push().key;
      let img = null;
      if (hasImg) {
        const mediaId = this.db.ref('media/group').push().key;
        await this.db.ref('media/group/' + mediaId).set(opts.img.data);
        img = {
          path: 'media/group/' + mediaId,
          w: Number(opts.img.w) || 0,
          h: Number(opts.img.h) || 0,
          size: Number(opts.img.size) || 0
        };
      }
      await this.db.ref('announcements/' + aid).set({
        text: t.slice(0, 2000),
        at: Date.now(),
        by: 'admin',
        important: !!opts.important,
        img: img
      });
      return aid;
    }

    async pinAnnouncement(aid, allIds) {
      const updates = {};
      (allIds || []).forEach(id => { if (id !== aid) updates['announcements/' + id + '/pinned'] = false; });
      updates['announcements/' + aid + '/pinned'] = true;
      await this.db.ref().update(updates);
    }

    async unpinAnnouncement(aid) {
      await this.db.ref('announcements/' + aid + '/pinned').set(false);
    }

    async toggleImportant(aid, v) {
      await this.db.ref('announcements/' + aid + '/important').set(!!v);
    }

    async getMedia(path) {
      const snap = await this.db.ref(path).get();
      return snap.exists() ? snap.val() : null;
    }

    async deleteAnnouncement(aid) {
      await this.db.ref('announcements/' + aid).remove();
    }

    async sendChatMessage(sid, text, from, byName, opts) {
      opts = opts || {};
      const t = String(text || '').trim();
      const hasImg = !!(opts.img && opts.img.data);
      if (!t && !hasImg) throw new Error('EMPTY');

      const mid = this.db.ref('chats/' + sid + '/messages').push().key;
      let img = null;
      if (hasImg) {
        const mediaId = this.db.ref('media/' + sid).push().key;
        await this.db.ref('media/' + sid + '/' + mediaId).set(opts.img.data);
        img = {
          path: 'media/' + sid + '/' + mediaId,
          w: Number(opts.img.w) || 0,
          h: Number(opts.img.h) || 0,
          size: Number(opts.img.size) || 0
        };
      }
      await this.db.ref('chats/' + sid + '/messages/' + mid).set({
        text: t.slice(0, 2000),
        from: from === 'admin' ? 'admin' : 'parent',
        at: Date.now(),
        byName: String(byName || '').slice(0, 80),
        delivered: false,
        read: false,
        img: img
      });
      if (from === 'admin') {
        await this.notifyStudent(sid, 'reply', 'رد جديد من الإدارة على رسالتك.', 'chat');
      }
      return mid;
    }

    /* تعليم الرسائل الواردة «اتسلمت» و/أو «اتقرأت» */
    async markIncoming(sid, msgs, incomingFrom, read) {
      const updates = {};
      Object.keys(msgs || {}).forEach(mid => {
        const m = msgs[mid] || {};
        if (m.from !== incomingFrom) return;
        if (!m.delivered) updates['chats/' + sid + '/messages/' + mid + '/delivered'] = true;
        if (read && !m.read) updates['chats/' + sid + '/messages/' + mid + '/read'] = true;
      });
      const keys = Object.keys(updates);
      if (!keys.length) return 0;
      await this.db.ref().update(updates);
      return keys.length;
    }

    async markAnnSeen(sid, at) {
      await this.db.ref('seen/announcements/' + sid).set(at || Date.now());
    }

    async markChatSeen(sid, at) {
      await this.db.ref('seen/chats/' + sid).set(at || Date.now());
    }

    /* ---------- v2: الحالة، المواعيد، الإشعارات ---------- */

    watchSettings(cb) { return this._watch('settings', cb); }
    watchAlerts(cb) { return this._watch('alerts', cb); }
    watchNotifications(sid, cb) { return this._watch('notifications/' + sid, cb); }
    watchTripLog(sid, cb) { return this._watch('students/' + sid + '/tripLog', cb); }

    _uid() { return (this.auth && this.auth.currentUser && this.auth.currentUser.uid) || ''; }

    async setTripState(sid, state, byName) {
      if (TRIP_STATES.indexOf(state) === -1) throw new Error('BAD_STATE');
      const snap = await this.db.ref('students/' + sid).get();
      const st = snap.exists() ? snap.val() : null;
      if (!st) throw new Error('NOT_FOUND');
      const now = Date.now();
      const entry = {
        state: state,
        at: now,
        byUid: this._uid(),
        byName: String(byName || 'الإدارة').slice(0, 60)
      };
      const updates = {};
      updates['students/' + sid + '/trip'] = { state: state, at: now, byName: entry.byName };
      updates['students/' + sid + '/tripLog/' + this.db.ref('students/' + sid + '/tripLog').push().key] = entry;
      updates['students/' + sid + '/updatedAt'] = now;
      const nid = this.db.ref('notifications/' + sid).push().key;
      updates['notifications/' + sid + '/' + nid] = {
        type: 'trip', text: tripText(state, st.name), at: now, read: false, target: 'home'
      };
      await this.db.ref().update(updates);
      return entry;
    }

    async markPaid(sid, paid, byName, amount) {
      const now = Date.now();
      const month = monthKey(now);
      const snap = await this.db.ref('students/' + sid).get();
      const st = snap.exists() ? snap.val() : null;
      const updates = {};
      updates['students/' + sid + '/payments/' + month] = {
        month: month,
        paid: !!paid,
        amount: (amount == null || amount === '' ? null : Number(amount)),
        at: now,
        by: String(byName || 'الإدارة').slice(0, 60),
        byUid: this._uid()
      };
      updates['students/' + sid + '/paid'] = !!paid;
      updates['students/' + sid + '/paidAt'] = paid ? now : null;
      updates['students/' + sid + '/updatedAt'] = now;
      if (paid) {
        const nid = this.db.ref('notifications/' + sid).push().key;
        updates['notifications/' + sid + '/' + nid] = {
          type: 'payment',
          text: 'تم تسجيل دفع اشتراك شهر ' + monthLabel(month) + '.',
          at: now, read: false, target: 'sub'
        };
      }
      await this.db.ref().update(updates);
      return month;
    }

    async saveSettings(patch, byName) {
      const now = Date.now();
      const updates = {};
      if (patch.schedule) {
        const sc = patch.schedule;
        updates['settings/schedule'] = {
          depart: String(sc.depart || '06:45').slice(0, 5),
          back: String(sc.back || '14:30').slice(0, 5),
          days: (sc.days || []).map(Number).filter(d => d >= 0 && d <= 6),
          note: String(sc.note || '').slice(0, 300)
        };
      }
      if (patch.subscription) {
        const sb = patch.subscription;
        const amt = sb.amount === '' || sb.amount == null ? null : Number(sb.amount);
        updates['settings/subscription'] = {
          amount: (amt == null || isNaN(amt)) ? null : amt,
          renewalDay: Math.min(28, Math.max(1, Number(sb.renewalDay) || 1))
        };
      }
      if (patch.contact) updates['settings/contact'] = { phone: String(patch.contact.phone || '').slice(0, 20) };
      if (patch.adminName) updates['settings/adminName'] = String(patch.adminName).slice(0, 60);
      updates['settings/updatedAt'] = now;
      updates['settings/updatedBy'] = String(byName || 'الإدارة').slice(0, 60);
      await this.db.ref().update(updates);
    }

    async setHoliday(dateKey, label) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateKey))) throw new Error('BAD_DATE');
      if (label) await this.db.ref('settings/holidays/' + dateKey).set(String(label).slice(0, 80));
      else await this.db.ref('settings/holidays/' + dateKey).remove();
    }

    async notifyStudent(sid, type, text, target) {
      const nid = this.db.ref('notifications/' + sid).push().key;
      await this.db.ref('notifications/' + sid + '/' + nid).set({
        type: String(type || 'info').slice(0, 24),
        text: String(text || '').slice(0, 300),
        at: Date.now(),
        read: false,
        target: String(target || 'home').slice(0, 16)
      });
      return nid;
    }

    async notifyAll(sids, type, text, target) {
      const now = Date.now();
      const updates = {};
      (sids || []).forEach(sid => {
        const nid = this.db.ref('notifications/' + sid).push().key;
        updates['notifications/' + sid + '/' + nid] = {
          type: String(type || 'info').slice(0, 24),
          text: String(text || '').slice(0, 300),
          at: now, read: false, target: String(target || 'home').slice(0, 16)
        };
      });
      if (Object.keys(updates).length) await this.db.ref().update(updates);
    }

    async markNotifRead(sid, nid) {
      await this.db.ref('notifications/' + sid + '/' + nid + '/read').set(true);
    }

    async reportIssue(sid, name, text) {
      const t = String(text || '').trim();
      if (!t) throw new Error('EMPTY');
      const now = Date.now();
      const mid = this.db.ref('chats/' + sid + '/messages').push().key;
      const aid = this.db.ref('alerts').push().key;
      const updates = {};
      updates['chats/' + sid + '/messages/' + mid] = {
        text: t.slice(0, 2000), from: 'parent', at: now,
        byName: String(name || 'ولي أمر').slice(0, 80), urgent: true
      };
      updates['alerts/' + aid] = {
        sid: sid, name: String(name || '').slice(0, 80), text: t.slice(0, 300),
        at: now, kind: 'report'
      };
      await this.db.ref().update(updates);
    }

    async resolveAlert(aid) {
      await this.db.ref('alerts/' + aid).remove();
    }
  }

  function monthLabel(key) {
    const parts = String(key || '').split('-');
    const y = Number(parts[0]) || new Date().getFullYear();
    const m = (Number(parts[1]) || 1) - 1;
    try {
      return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { month: 'long', year: 'numeric' })
        .format(new Date(y, m, 1));
    } catch (e) { return String(key || ''); }
  }

  global.FirebaseBackend = FirebaseBackend;

})(window);
