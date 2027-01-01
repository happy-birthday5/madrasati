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

  /* توحيد رقم الهاتف: 01089653586 = +201089653586 = 00201089653586 */
  function normPhone(p) {
    let d = String(p == null ? '' : p).replace(/[^0-9]/g, '');
    if (!d) return '';
    if (d.indexOf('00') === 0) d = d.slice(2);
    if (d.indexOf('20') === 0 && d.length > 10) d = d.slice(2);
    if (d.charAt(0) !== '0' && d.length === 10) d = '0' + d;
    return d;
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

  /* حساب المشرف: المُعرِّف من رقم الهاتف بس — الكود عمره ما بيدخل في المُعرِّف.
     الكود بيفضل كلمة مرور في Firebase Auth ومش بيتخزن في القاعدة. */
  function staffEmail(phone, domain) {
    return 'staff.' + normPhone(phone) + '@' + (domain || 'staff.madrasati.app');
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

  const MH = { sha256Hex, normName, normPhone, loginKey, accountEmail, staffEmail, randToken, randCode, monthKey, monthLabel, tripText, TRIP_STATES };
  global.MH = MH;

  /* ---------------- Firebase backend ---------------- */
  class FirebaseBackend {

    constructor(settings) {
      this.s = settings || {};
      this.app = null;
      this.auth = null;
      this.db = null;
      this.role = null;
      this.level = null;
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
      /* قراءات متوازية عشان الدخول ما يطولش */
      const [adminSnap, superSnap, staffSnap, blockedSnap] = await Promise.all([
        this.db.ref('config/adminUid').get().catch(() => null),
        this.db.ref('config/superUid').get().catch(() => null),
        this.db.ref('admins/' + user.uid).get().catch(() => null),
        this.db.ref('blockedUids/' + user.uid).get().catch(() => null)
      ]);
      const adminUid = adminSnap && adminSnap.exists() ? adminSnap.val() : null;
      const superUid = superSnap && superSnap.exists() ? superSnap.val() : null;
      if (superUid && superUid === user.uid) {
        this.role = 'admin';
        this.level = 'super';
        return { role: 'admin', level: 'super', uid: user.uid, email: user.email || '' };
      }

      /* المالك: الحساب المكتوب في config/adminUid — كل الصلاحيات */
      if (adminUid && adminUid === user.uid) {
        this.role = 'admin';
        this.level = 'owner';
        return { role: 'admin', level: 'owner', uid: user.uid, email: user.email || '' };
      }

      /* مشرف معيّن من المالك: سجله في admins/<uid>.
         لو القاعدة لسه مش منشورة أو مفيش سجل، بيكمل كولي أمر عادي. */
      const staff = staffSnap && staffSnap.exists() ? staffSnap.val() : null;
      if (staff) {
        if (staff.active === false) {
          this.role = 'blocked';
          this.level = null;
          return { role: 'blocked', uid: user.uid, email: user.email || '' };
        }
        this.role = 'admin';
        this.level = 'staff';
        return {
          role: 'admin', level: 'staff', uid: user.uid, email: user.email || '',
          name: String(staff.name || ''), phone: String(staff.phone || '')
        };
      }

      /* ولي أمر اتشال نهائياً مع طالب: الحساب مرفوض من غير ما يشوف حاجة.
         القواعد كمان بتمنعه من كل قراية، والفحص ده عشان يعرف السبب. */
      const blockedRec = blockedSnap && blockedSnap.exists() ? blockedSnap.val() : null;
      if (blockedRec) {
        this.role = 'blockedParent';
        this.level = null;
        return { role: 'blockedParent', uid: user.uid, email: user.email || '', at: Number(blockedRec.at) || 0 };
      }

      if (!adminUid) {
        return { role: 'unclaimed', uid: user.uid, email: user.email || '' };
      }
      try {
        const students = await this._loadStudents(user.uid);
        const ids = Object.keys(students);
        if (!ids.length) return { role: 'orphan', uid: user.uid, email: user.email || '' };
        this.role = 'parent';
        this.sid = ids[0];
        return { role: 'parent', sid: ids[0], student: students[ids[0]], students: students, uid: user.uid };
      } catch (e) {
        return { role: 'orphan', uid: user.uid, email: user.email || '' };
      }
    }

    /* كل طلاب الحساب — uids/<uid> خريطة sid→true */
    async _loadStudents(uid) {
      const out = {};
      const map = await this.db.ref('uids/' + uid).get();
      if (!map.exists()) return out;
      const val = map.val() || {};
      const sids = Object.keys(val).filter(k => val[k] === true);
      for (let i = 0; i < sids.length; i++) {
        const snap = await this.db.ref('students/' + sids[i]).get();
        if (snap.exists()) out[sids[i]] = Object.assign({ sid: sids[i] }, snap.val());
      }
      return out;
    }

    async loadStudents() {
      if (!this.uid) return {};
      return await this._loadStudents(this.uid);
    }

    async _family(key) {
      try {
        const snap = await this.db.ref('families/' + key).get();
        return snap.exists() ? snap.val() : null;
      } catch (e) { return null; }
    }

    async _familySids(uid) {
      try {
        const snap = await this.db.ref('uids/' + uid).get();
        const val = snap.exists() ? (snap.val() || {}) : {};
        return Object.keys(val).filter(k => val[k] === true);
      } catch (e) { return []; }
    }

    /* بيانات عرض محادثة العائلة: بتتكتب أول مرة، وبعدها الاسم بس لو كان فاضي.
       موجودة عشان المحادثة تفضل معروفة (اسم ولي الأمر والرقم) حتى بعد حذف الطلاب. */
    async _chatMeta(key, parentName, now) {
      const path = 'chats/' + key + '/meta';
      const at = now || Date.now();
      const name = String(parentName || '').trim().slice(0, 60);
      const snap = await this.db.ref(path).get();
      const cur = snap.exists() ? (snap.val() || {}) : null;
      if (!cur) {
        const out = {};
        out[path] = { phone: key, parentName: name, at: at, updatedAt: at };
        return out;
      }
      if (name && !cur.parentName) {
        const out = {};
        out[path + '/parentName'] = name;
        out[path + '/updatedAt'] = at;
        return out;
      }
      return {};
    }

    async getFamily(phone) {
      const key = normPhone(phone);
      if (!key) return { exists: false };
      const fam = await this._family(key);
      if (!fam) return { exists: false };
      const sids = await this._familySids(fam.uid);
      return { exists: true, phone: key, code: fam.code, uid: fam.uid, sids: sids };
    }

    watchMyUids(uid, cb) { return this._watch('uids/' + uid, cb); }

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

    async signInParent(phone, code) {
      const cleanCode = String(code == null ? '' : code).trim();
      const key = normPhone(phone);
      if (!key || !cleanCode) throw new Error('MISSING');

      /* مفيش أي قراءة من قاعدة البيانات قبل الدخول:
         رقم الهاتف والكود بيتحولوا هنا على الجهاز لبريد الحساب الداخلي،
         وبعدها محاولة دخول واحدة لـ Firebase Auth. */
      const email = accountEmail(key, cleanCode, this.s.parentDomain);

      try {
        await this.auth.signInWithEmailAndPassword(email, cleanCode);
      } catch (e) {
        const c = (e && e.code) || '';
        if (c === 'auth/too-many-requests') throw new Error('TOO_MANY');
        /* ممكن يكون حساب مشرف: المُعرِّف من الرقم بس */
        try {
          await this.auth.signInWithEmailAndPassword(staffEmail(key, this.s.staffDomain), cleanCode);
        } catch (e2) {
          const c2 = (e2 && e2.code) || '';
          if (c2 === 'auth/too-many-requests') throw new Error('TOO_MANY');
          throw new Error('BAD_LOGIN');
        }
      }

      /* كود ولي الأمر بيتحفظ على الجهاز ده بس، عشان يظهر له صريح في «كود الدخول» */
      try { localStorage.setItem('madrasati.pcode.' + key, cleanCode); } catch (e) {}

      /* الدور بيتحدد من السيرفر بعد الدخول: مالك، مشرف، أو ولي أمر.
         المشرف مالوش طلاب، فمينفعش الشرط القديم (لازم يكون عنده طالب). */
      const res = await this._resolve(this.auth.currentUser);

      if (res.role === 'blocked') return res;

      if (res.role === 'parent') {
        const ids = Object.keys(res.students || {});
        if (!ids.length) {
          /* دخل صح، بس مفيش طلاب مربوطة بالحساب: دي مش غلطة كود */
          await this.auth.signOut();
          throw new Error('NO_ROLE');
        }
        if (ids.every(id => res.students[id].active === false)) {
          await this.auth.signOut();
          throw new Error('INACTIVE');
        }
        return res;
      }

      if (res.role !== 'admin') {
        /* authenticated, but no admins record and no family: no role at all */
        await this.auth.signOut();
        throw new Error('NO_ROLE');
      }
      return res;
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
    /* المحادثات مفتاحها العائلة (رقم ولي الأمر بعد التطبيع)، مش الطالب.
       يعني أخ وأخته على نفس الرقم = محادثة واحدة، ولو الطالب اتحذف الشات بيفضل. */
    watchChats(cb) { return this._watch('chats', cb); }
    watchChat(fam, cb) { return this._watch('chats/' + fam + '/messages', cb); }
    watchStudent(sid, cb) { return this._watch('students/' + sid, cb); }
    watchAnnSeen(sid, cb) { return this._watch('seen/announcements/' + sid, cb); }
    watchChatSeen(cb) { return this._watch('seen/chats', cb); }

    /* دفع من المشرف: مفيش قراءة لسجل الطالب (ممنوعة عليه) ومفيش إشعار */
    async markPaidStaff(sid, paid, byName) {
      if (!sid) throw new Error('NOT_FOUND');
      const now = Date.now();
      const month = monthKey(now);
      const updates = {};
      updates['students/' + sid + '/payments/' + month] = {
        month: month,
        paid: !!paid,
        amount: null,
        at: now,
        by: String(byName || 'مشرف').slice(0, 60),
        byUid: this._uid()
      };
      updates['students/' + sid + '/paid'] = !!paid;
      updates['students/' + sid + '/paidAt'] = paid ? now : null;
      updates['dir/' + sid + '/paid'] = !!paid;
      updates['dir/' + sid + '/paidAt'] = paid ? now : null;
      await this.db.ref().update(updates);
      if (paid) this._notifyPush('payment', sid + '/' + month);
      return month;
    }

    /* ---------- إشعارات الدفع: تسجيل جهاز ---------- */

    /* بعد أي كتابة محتاجة إشعار: بنكلّم الـWorker ومش بنستناه.
       أي فشل هنا (شبكة، Worker مقفول، توكن قديم) مش بيأثر على الحفظ. */
    _notifyPush(kind, id) {
      try {
        const url = String((this.s && this.s.workerUrl) || '').replace(/\/+$/, '');
        if (!url || !this.auth || !this.auth.currentUser) return;
        const u = this.auth.currentUser;
        if (typeof u.getIdToken !== 'function') return;
        Promise.resolve(u.getIdToken()).then(tok => {
          if (!tok) return null;
          /* الإشعار لكل الأجهزة ممكن يعدّي سقف الطلب الواحد في الـWorker:
             الـWorker بيرجّع next، وإحنا بنكمّل الدفعات ورا بعض. */
          const chunked = kind === 'noticeall' || kind === 'announcement';
          const send = (skip) => fetch(url + '/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok },
            body: JSON.stringify({ kind: kind, id: id, skip: skip || 0 })
          }).then(res => {
            if (!chunked) return null;
            return res.json().then(d => {
              if (d && typeof d.next === 'number' && d.next > (skip || 0)) return send(d.next);
              return null;
            }).catch(() => null);
          }).catch(() => null);
          return send(0);
        }).catch(() => {});
      } catch (e) {}
    }

    async savePushToken(scope, sub, slot) {
      if (!scope || !sub || (!sub.endpoint && !sub.fcm)) throw new Error('NOT_FOUND');
      /* خانة الجهاز 1..5: القواعد بتمنع أكتر من كده، والكتابة إنشاء أو مسح بس */
      const tid = String(slot || '1');
      if (!/^[1-5]$/.test(tid)) throw new Error('BAD_SLOT');
      const keys = sub.keys || {};
      await this.db.ref('tokens/' + scope + '/' + tid).set({
        endpoint: sub.fcm ? ('fcm:' + String(sub.fcm)).slice(0, 500) : String(sub.endpoint).slice(0, 500),
        keys: {
          p256dh: String(keys.p256dh || '').slice(0, 200),
          auth: String(keys.auth || '').slice(0, 100)
        },
        by: this._uid(),
        at: Date.now()
      });
      return tid;
    }

    async deletePushToken(scope, tid) {
      if (!scope || !tid) throw new Error('NOT_FOUND');
      await this.db.ref('tokens/' + scope + '/' + tid).remove();
    }

    /* ---------- المالك الأعلى (تعيين/إزالة من المالك الحقيقي بس) ---------- */
    watchConfig(cb) { return this._watch('config', cb); }

    async setSuperAccount(email, password) {
      const em = String(email || '').trim().toLowerCase();
      const pw = String(password || '');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) throw new Error('EMAIL_REQUIRED');
      if (pw.length < 8) throw new Error('ADMIN_CODE_SHORT');
      let uid = null;
      try {
        uid = await this._createAuthUser(em, pw);
      } catch (e) {
        const c = (e && e.code) || '';
        if (c === 'auth/email-already-in-use') {
          uid = await this._existingUid(em, pw);
          if (!uid) throw new Error('SUPER_EXISTS');
        } else if (c === 'auth/weak-password') {
          throw new Error('ADMIN_CODE_SHORT');
        } else if (c === 'auth/operation-not-allowed') {
          throw new Error('PROVIDER_OFF');
        } else {
          throw new Error('AUTH_CREATE');
        }
      }
      const updates = {};
      updates['config/superUid'] = uid;
      updates['config/superEmail'] = em;
      await this.db.ref().update(updates);
      return { uid: uid, email: em };
    }

    async removeSuperAccount() {
      const updates = {};
      updates['config/superUid'] = null;
      updates['config/superEmail'] = null;
      await this.db.ref().update(updates);
    }

    /* ---------- المشرفين (المالك بس) ---------- */

    isOwner() { return this.level === 'owner' || this.level === 'super'; }

    watchAdmins(cb) { return this._watch('admins', cb); }
    /* أكواد المشرفين: المالك بس اللي بيقراها (القواعد بتمنع غير كده) */
    watchStaffCodes(cb) { return this._watch('staffCodes', cb); }
    /* سجلات العائلات: الكود الحقيقي بيتقرا من هنا (المالك بس) */
    watchFamilies(cb) { return this._watch('families', cb); }

    async _adminByPhone(key) {
      try {
        const snap = await this.db.ref('admins').get();
        const val = (snap.exists() && snap.val()) || {};
        const id = Object.keys(val).filter(k => normPhone(val[k] && val[k].phone) === key)[0];
        return id ? Object.assign({ uid: id }, val[id]) : null;
      } catch (e) { return null; }
    }

    /* حساب المشرف: نفس طريقة أولياء الأمور — بريد مشتق من الرقم والكود،
       فمفيش أي فهرس بيدل على الحساب، والكود نفسه مش بيتخزن في القاعدة. */
    async createAdmin(input) {
      const name = String((input && input.name) || '').trim();
      const key = normPhone(input && input.phone);
      const code = String((input && input.code) || '').trim();
      if (name.length < 2) throw new Error('NAME_REQUIRED');
      if (!key || key.length < 8) throw new Error('PHONE_REQUIRED');
      if (!/^[0-9]{6,10}$/.test(code) || code.length < 8) throw new Error('ADMIN_CODE_SHORT');

      const dup = await this._adminByPhone(key);
      if (dup) throw new Error('PHONE_TAKEN');

      const email = staffEmail(key, this.s.staffDomain);
      let uid;
      try {
        uid = await this._createAuthUser(email, code);
      } catch (e) {
        const c = (e && e.code) || '';
        if (c === 'auth/email-already-in-use') {
          uid = await this._existingUid(email, code);
          if (!uid) throw new Error('STAFF_EXISTS');
        } else if (c === 'auth/weak-password') {
          throw new Error('ADMIN_CODE_SHORT');
        } else if (c === 'auth/operation-not-allowed') {
          throw new Error('PROVIDER_OFF');
        } else {
          throw new Error('AUTH_CREATE');
        }
      }

      const now = Date.now();
      /* الكود بيتكتب مع السجل في نفس التحديث: admins للمشرف نفسه،
         وstaffCodes للمالك بس — عشان يقدر يشوف الكود في أي وقت.
         الاتنين في update واحد على الجذر، فلو أي واحد فشل مفيش نص سجل. */
      const updates = {};
      updates['admins/' + uid] = {
        name: name.slice(0, 60),
        phone: key,
        active: true,
        at: now,
        by: this._uid()
      };
      updates['staffCodes/' + uid] = {
        code: code,
        phone: key,
        name: name.slice(0, 60),
        at: now,
        by: this._uid()
      };
      await this.db.ref().update(updates);
      return { uid: uid, name: name, phone: key };
    }

    /* الحساب موجود بالفعل (نفس الرقم ونفس الكود): نرجّع الـuid بدل ما نعمل واحد جديد */
    async _existingUid(email, code) {
      const appName = 'lookup' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      let sec = null;
      try {
        sec = global.firebase.initializeApp(this.s.firebase, appName);
        const cred = await sec.auth().signInWithEmailAndPassword(email, code);
        const uid = cred.user.uid;
        try { await sec.auth().signOut(); } catch (e) {}
        return uid;
      } catch (e) {
        return null;
      } finally {
        if (sec) { try { await sec.delete(); } catch (e) {} }
      }
    }

    /* المشرف بيجهّز حساب ولي الأمر على جهازه وبيسلّم الرقم والكود،
       والطلب بيحمل مُعرِّف الحساب بس — مفيش كود في القاعدة */
    async createAddRequest(input) {
      const name = String((input && input.name) || '').trim();
      const key = normPhone(input && input.phone);
      const grade = String((input && input.grade) || '').trim();
      const school = String((input && input.school) || '').trim();
      if (!name) throw new Error('NAME_REQUIRED');
      if (!key || key.length < 8) throw new Error('PHONE_REQUIRED');

      const code = String((input && input.code) || randCode(6)).trim();
      if (code.length < 6) throw new Error('CODE_SHORT');
      const email = accountEmail(key, code, this.s.parentDomain);
      let uid = null;
      try {
        uid = await this._createAuthUser(email, code);
      } catch (e) {
        const c = (e && e.code) || '';
        if (c === 'auth/email-already-in-use') {
          /* الرقم عنده حساب بالفعل: بنبعت طلب «عائلة موجودة» للمالك،
             من غير أي كود ومن غير ما نقرا فهرس أرقام. */
          uid = null;
        } else if (c === 'auth/weak-password') {
          throw new Error('CODE_SHORT');
        } else {
          throw new Error('AUTH_CREATE');
        }
      }

      const rid = this.db.ref('addRequests').push().key;
      const rec = {
        name: name.slice(0, 80),
        phone: key,
        grade: grade.slice(0, 60),
        school: school.slice(0, 80),
        by: this._uid(),
        byName: String((this.auth && this.auth.currentUser && this.auth.currentUser.displayName) || '').slice(0, 60),
        at: Date.now(),
        status: 'pending'
      };
      if (uid) rec.uid = uid;
      else rec.existing = true;
      await this.db.ref('addRequests/' + rid).set(rec);
      this._notifyPush('request', rid);
      /* الكود بيرجع للجهاز مرة واحدة بس، وبيبقى null لو العائلة موجودة */
      return { rid: rid, uid: uid, code: uid ? code : null, phone: key, existing: !uid };
    }

    watchRequests(cb) { return this._watch('addRequests', cb); }

    /* اعتماد المالك: إنشاء عائلة (من غير كود) + طالب + ربط + حذف الطلب */
    async approveRequest(rid, req) {
      if (!rid || !req) throw new Error('NOT_FOUND');
      const key = normPhone(req.phone);
      if (!key) throw new Error('NOT_FOUND');

      const fam = await this.db.ref('families/' + key).get();
      const famVal = fam.exists() ? fam.val() : null;
      let uid;
      let createFamily = false;
      /* العائلة موجودة بالفعل (ولو المشرف عمل كود جديد للطلب ده): الأخ بيتعلّق على
         حساب العائلة الأصلي ونفس كودها، والكود اللي المشرف سلّمه بيبقى ملغي عملياً.
         قبل كده كان بيرمي FAMILY_EXISTS، فمكانش ينفع يتضاف أخ أصلاً من طريق المشرف. */
      if (famVal && famVal.uid) {
        uid = String(famVal.uid);
      } else if (req.existing === true || (!req.uid && famVal)) {
        /* أخ لطالب موجود: بنستخدم ربط العائلة الحالي زي ما هو، من غير أي كود */
        /* العائلة ممكن تكون متسجلة بمفتاح رقم قديم، فبندور في فهرس المالك */
        if (famVal && famVal.uid) uid = String(famVal.uid);
        else {
          const link = await this.db.ref('familyLinks/' + key).get();
          const lv = link.exists() ? link.val() : null;
          if (!lv || !lv.uid) throw new Error('PARENT_LINK_MISSING');
          /* فهرس قديم مش كفاية: لازم الحساب لسه موجود وعنده ربط طلاب */
          const bound = await this.db.ref('uids/' + lv.uid).get();
          if (!bound.exists()) throw new Error('PARENT_LINK_MISSING');
          /* تأكيد تاني: لازم فيه طالب واحد على الأقل تحت الحساب ده فعلاً على نفس الرقم */
          const sids2 = Object.keys((bound.val() || {}));
          let sameFamily = false;
          for (const s2 of sids2) {
            const st2 = await this.db.ref('students/' + s2 + '/family').get();
            if (st2.exists() && st2.val() === key) { sameFamily = true; break; }
          }
          if (!sameFamily) throw new Error('PARENT_LINK_MISSING');
          uid = String(lv.uid);
        }
      } else {
        uid = String(req.uid || '');
        if (!uid) throw new Error('NOT_FOUND');
        if (famVal) throw new Error('FAMILY_EXISTS');
        createFamily = true;
      }

      const sid = this.db.ref('students').push().key;
      const now = Date.now();
      const rec = {
        name: String(req.name || '').slice(0, 80),
        parentName: '',
        parentPhone: key,
        phone: key,
        family: key,
        grade: String(req.grade || '').slice(0, 60),
        school: String(req.school || '').slice(0, 80),
        paid: false,
        paidAt: null,
        active: true,
        createdAt: now,
        updatedAt: now
      };
      const updates = {};
      if (createFamily) updates['families/' + key] = { phone: key, uid: uid, createdAt: now, updatedAt: now };
      updates['uids/' + uid + '/' + sid] = true;
      updates['students/' + sid] = rec;
      updates['dir/' + sid] = this._dirRecord(rec);
      updates['addRequests/' + rid] = null;
      Object.assign(updates, await this._chatMeta(key, '', now));
      await this.db.ref().update(updates);
      /* كود العائلة الحقيقي بيرجع للمالك عشان يسلّمه صح لو المشرف كان سلّم كود تاني */
      return { sid: sid, reused: !!famVal, code: (famVal && famVal.code) || null };
    }

    async setAdminActive(uid, active) {
      if (!uid) throw new Error('NOT_FOUND');
      await this.db.ref('admins/' + uid).update({ active: !!active, updatedAt: Date.now() });
    }

    async removeAdmin(uid) {
      if (!uid) throw new Error('NOT_FOUND');
      const updates = {};
      updates['admins/' + uid] = null;
      updates['staffCodes/' + uid] = null;
      await this.db.ref().update(updates);
    }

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

    /* دليل المشرف: نسخة من سجل الطالب من غير أي كود أو مفتاح عائلة */
    _dirRecord(st) {
      const out = {
        name: String(st.name || '').slice(0, 80),
        grade: String(st.grade || '').slice(0, 60),
        school: String(st.school || '').slice(0, 80),
        paid: !!st.paid,
        paidAt: st.paidAt || null,
        active: st.active !== false,
        updatedAt: st.updatedAt || Date.now()
      };
      if (st.route && st.route.name) out.route = { id: String(st.route.id || ''), name: String(st.route.name).slice(0, 60) };
      if (st.trip && st.trip.state) out.trip = { state: st.trip.state, at: st.trip.at || 0 };
      return out;
    }

    watchDir(cb) { return this._watch('dir', cb); }

    /* مزامنة دليل المشرفين: بتتشنّن بقرار المالك، idempotent، وبتكتب نفس القيم.
       مش بتتشغّل لوحدها أبدًا. */
    async syncDir() {
      const snap = await this.db.ref('students').get();
      const all = (snap.exists() && snap.val()) || {};
      const updates = {};
      const sids = Object.keys(all);
      sids.forEach(sid => { updates['dir/' + sid] = this._dirRecord(all[sid]); });
      if (sids.length) await this.db.ref().update(updates);
      /* فهرس ربط الرقم بحساب ولي الأمر (للمالك بس) — بيخلّي اعتماد طلب الأخ ممكن
         حتى لو العائلة متسجلة بمفتاح رقم قديم. مفيهوش أي كود. */
      const famSnap = await this.db.ref('families').get();
      const fams = (famSnap.exists() && famSnap.val()) || {};
      const links = {};
      Object.keys(fams).forEach(phone => {
        const f = fams[phone];
        if (f && f.uid) links['familyLinks/' + phone] = { uid: String(f.uid), at: Date.now() };
      });
      if (Object.keys(links).length) await this.db.ref().update(links);
      return { count: sids.length, links: Object.keys(links).length };
    }

    async createStudent(input) {
      const name = String(input.name || '').trim();
      if (!name) throw new Error('NAME_REQUIRED');
      const key = normPhone(input.parentPhone);
      if (!key || key.length < 8) throw new Error('PHONE_REQUIRED');

      const sid = this.db.ref('students').push().key;
      const now = Date.now();
      const updates = {};

      const fam = await this._family(key);
      let code, uid, reused = false;

      if (fam && fam.uid) {
        /* ولي أمر موجود بالفعل: نفس الحساب ونفس الكود */
        reused = true;
        code = fam.code;
        uid = fam.uid;
        updates['uids/' + uid + '/' + sid] = true;
      } else {
        code = String(input.code || randCode(6)).trim();
        if (code.length < 6) throw new Error('CODE_SHORT');
        const email = accountEmail(key, code, this.s.parentDomain);
        try { uid = await this._createAuthUser(email, code); }
        catch (e) {
          const c = (e && e.code) || '';
          if (c === 'auth/email-already-in-use') throw new Error('EMAIL_TAKEN');
          if (c === 'auth/operation-not-allowed') throw new Error('PROVIDER_OFF');
          if (c === 'auth/weak-password') throw new Error('CODE_SHORT');
          throw new Error('AUTH_CREATE');
        }
        updates['families/' + key] = {
          phone: key, code: code, email: email, uid: uid, createdAt: now, updatedAt: now
        };
        updates['uids/' + uid + '/' + sid] = true;
      }

      const rec = {
        name: name,
        parentName: String(input.parentName || '').trim(),
        parentPhone: key,
        phone: key,
        family: key,
        grade: String(input.grade || '').trim(),
        school: String(input.school || '').trim(),
        paid: !!input.paid,
        paidAt: input.paid ? now : null,
        active: true,
        createdAt: now,
        updatedAt: now
      };

      updates['students/' + sid] = rec;
      updates['dir/' + sid] = this._dirRecord(rec);
      updates['familyLinks/' + key] = { uid: uid, at: now };
      Object.assign(updates, await this._chatMeta(key, rec.parentName, now));
      await this.db.ref().update(updates);
      return Object.assign({ sid: sid, reused: reused, code: code }, rec);
    }

    async updateStudent(sid, patch) {
      const snap = await this.db.ref('students/' + sid).get();
      if (!snap.exists()) throw new Error('NOT_FOUND');
      const cur = snap.val();
      const now = Date.now();
      const next = Object.assign({}, cur, patch, { updatedAt: now });
      /* الكود مش مكانه سجل الطالب — بيتشال في أي تعديل، مش في نقل العائلة بس */
      delete next.code;
      if (!normName(next.name)) throw new Error('NAME_REQUIRED');

      const updates = {};
      const newKey = normPhone(next.parentPhone || cur.parentPhone || cur.family);
      if (!newKey || newKey.length < 8) throw new Error('PHONE_REQUIRED');

      if (newKey !== cur.family) {
        /* نقل الطالب لعائلة تانية */
        const fam = await this._family(newKey);
        let uid, code;
        if (fam && fam.uid) {
          uid = fam.uid;
          code = fam.code;
        } else {
          code = String(patch.code || randCode(6)).trim();
          if (code.length < 6) throw new Error('CODE_SHORT');
          const email = accountEmail(newKey, code, this.s.parentDomain);
          try { uid = await this._createAuthUser(email, code); }
          catch (e) { throw new Error('AUTH_CREATE'); }
          updates['families/' + newKey] = {
            phone: newKey, code: code, email: email, uid: uid, createdAt: now, updatedAt: now
          };
        }
        updates['uids/' + uid + '/' + sid] = true;

        if (cur.family) {
          const oldFam = await this._family(cur.family);
          if (oldFam && oldFam.uid) {
            const left = await this._familySids(oldFam.uid);
            updates['uids/' + oldFam.uid + '/' + sid] = null;
            if (left.filter(x => x !== sid).length === 0) {
              updates['families/' + cur.family] = null;
              /* مسح الابن والأب في نفس التحديث بيرجع 400 (مسارات متداخلة) */
              delete updates['uids/' + oldFam.uid + '/' + sid];
              updates['uids/' + oldFam.uid] = null;
            }
          }
        }
        next.family = newKey;
        next.phone = newKey;
        next.parentPhone = newKey;
      }

      updates['students/' + sid] = next;
      updates['dir/' + sid] = this._dirRecord(next);
      if (newKey !== cur.family) Object.assign(updates, await this._chatMeta(newKey, next.parentName, now));
      await this.db.ref().update(updates);
      return Object.assign({ sid: sid }, next);
    }

    /* الحذف بقى أرشفة: بناخد نسخة كاملة من الطالب ومدفوعاته وحركاته وطلباته
       ونسجلها في archive/<sid>، وبعدها بنشيله من الطلبة النشطين زي الأول.
       ولي الأمر بيتقفل نهائياً: blockedUids/<uid> عشان التطبيق يرفضه،
       و blockedFams/<phone> عشان القواعد تمنع إن حد يعيد تسجيل نفس الرقم. */
    async deleteStudent(sid, opts) {
      opts = opts || {};
      let st = null;
      try {
        const s = await this.db.ref('students/' + sid).get();
        st = s.exists() ? s.val() : null;
      } catch (e) { st = null; }

      let ledger = null, payReq = null;
      try { const s = await this.db.ref('ledger/' + sid).get(); ledger = s.exists() ? s.val() : null; } catch (e) { ledger = null; }
      try { const s = await this.db.ref('payRequests/' + sid).get(); payReq = s.exists() ? s.val() : null; } catch (e) { payReq = null; }

      const famKey = normPhone((st && (st.family || st.parentPhone)) || '');
      let famRec = null, famUid = '';
      if (famKey) {
        famRec = await this._family(famKey);
        famUid = String((famRec && famRec.uid) || '');
      }

      const now = Date.now();
      const payKeys = (st && st.payments) ? Object.keys(st.payments) : [];
      const ledKeys = ledger ? Object.keys(ledger) : [];
      const reqKeys = payReq ? Object.keys(payReq) : [];
      const archive = {
        meta: {
          sid: sid,
          name: String((st && st.name) || ''),
          family: famKey,
          parentName: String((st && st.parentName) || ''),
          parentPhone: String((st && st.parentPhone) || ''),
          grade: String((st && st.grade) || ''),
          school: String((st && st.school) || ''),
          fee: (st && st.fee != null) ? st.fee : null,
          archivedAt: now,
          archivedBy: this._uid(),
          archivedByName: String(opts.byName || '').slice(0, 80),
          paymentsCount: payKeys.length,
          ledgerCount: ledKeys.length,
          requestsCount: reqKeys.length
        },
        student: st || null,
        family: famRec || null,
        ledger: ledger,
        payRequests: payReq
      };

      const arcUpdates = {};
      arcUpdates['archive/' + sid] = archive;
      if (famUid) {
        arcUpdates['blockedUids/' + famUid] = { fam: famKey, at: now, byUid: this._uid(), name: String((st && st.parentName) || '') };
      }
      if (famKey) {
        arcUpdates['blockedFams/' + famKey] = { uid: famUid || null, at: now, byUid: this._uid(), sid: sid };
      }

      /* المحادثة مش بتتمسح: مفتاحها العائلة مش الطالب، وطلب المستخدم إن الشات يفضل
         موجود وقابل للقراءة بعد حذف الطالب. سجل الطالب ومدفوعاته وربطه بس هما اللي بيشيلوا. */
      const updates = {};
      Object.assign(updates, arcUpdates);
      updates['students/' + sid] = null;
      updates['dir/' + sid] = null;
      updates['seen/announcements/' + sid] = null;
      updates['notifications/' + sid] = null;
      updates['media/' + sid] = null;
      updates['ledger/' + sid] = null;
      updates['payRequests/' + sid] = null;
      /* أجهزة العائلة: من غير كده العائلة المحذوفة تفضل تستقبل كل إعلان */
      updates['tokens/' + sid] = null;

      if (st && st.family) {
        const fam = await this._family(st.family);
        if (fam && fam.uid) {
          const left = await this._familySids(fam.uid);
          updates['uids/' + fam.uid + '/' + sid] = null;
          if (left.filter(x => x !== sid).length === 0) {
            updates['families/' + st.family] = null;
            updates['familyLinks/' + st.family] = null;
            /* لو فضل طالب واحد بس، مسح العقدة الأب في نفس التحديث بيتعارض مع مسح الابن
               (RTDB بيرفض المسارات المتداخلة بـ400)، فبنشيل الابن ونخلي الأب هو اللي يتمسح. */
            delete updates['uids/' + fam.uid + '/' + sid];
            updates['uids/' + fam.uid] = null;
          }
        }
      }
      await this.db.ref().update(updates);
      return archive.meta;
    }

    watchArchive(cb) { return this._watch('archive', cb); }

    /* رجوع الطالب من الأرشيف: بيمسح القفل عن ولي الأمر وبيرجع الملف والعائلة */
    async restoreArchived(sid) {
      const snap = await this.db.ref('archive/' + sid).get();
      if (!snap.exists()) throw new Error('NOT_FOUND');
      const rec = snap.val() || {};
      const st = rec.student || null;
      if (!st) throw new Error('NOT_FOUND');
      const fam = rec.family || null;
      const famKey = normPhone(st.family || st.parentPhone || '');
      const uid = String((fam && fam.uid) || '');
      const now = Date.now();

      /* القفل بيتمسح الأول في تحديث لوحده: قاعدة families بتتأكد إن مفيش قفل على
         الرقم، والتحقق (root) بيشوف حالة قاعدة البيانات قبل الكتابة، فلو مسحنا
         القفل في نفس التحديث اللي بيرجّع العائلة التحديث كله بيترفض. */
      const unlock = {};
      if (famKey) unlock['blockedFams/' + famKey] = null;
      if (uid) unlock['blockedUids/' + uid] = null;
      if (Object.keys(unlock).length) await this.db.ref().update(unlock);

      const updates = {};
      updates['students/' + sid] = st;
      updates['dir/' + sid] = this._dirRecord(Object.assign({}, st, { updatedAt: now }));
      if (famKey && fam) {
        updates['families/' + famKey] = fam;
        updates['familyLinks/' + famKey] = { uid: fam.uid || '', at: now };
      }
      if (uid) {
        updates['uids/' + uid + '/' + sid] = true;
      }
      if (rec.ledger) updates['ledger/' + sid] = rec.ledger;
      if (rec.payRequests) updates['payRequests/' + sid] = rec.payRequests;
      updates['archive/' + sid] = null;
      await this.db.ref().update(updates);
      return true;
    }

    /* كود جديد للعائلة كلها: الكود القديم يبقى ملغي لكل الطلاب */
    async regenFamilyCode(phone) {
      const key = normPhone(phone);
      const fam = await this._family(key);
      if (!fam || !fam.uid) throw new Error('NOT_FOUND');
      const sids = await this._familySids(fam.uid);
      if (!sids.length) throw new Error('NOT_FOUND');

      const code = randCode(6);
      const email = accountEmail(key, code, this.s.parentDomain);
      let uid;
      try { uid = await this._createAuthUser(email, code); }
      catch (e) {
        const c = (e && e.code) || '';
        if (c === 'auth/weak-password') throw new Error('CODE_SHORT');
        throw new Error('AUTH_CREATE');
      }

      const updates = {};
      updates['families/' + key + '/code'] = code;
      updates['families/' + key + '/email'] = email;
      updates['families/' + key + '/uid'] = uid;
      updates['families/' + key + '/updatedAt'] = Date.now();
      const map = {};
      sids.forEach(sid => {
        map[sid] = true;
        /* الكود مكانه سجل العائلة بس، مش سجل الطالب */
      });
      updates['uids/' + uid] = map;
      updates['uids/' + fam.uid] = null;
      await this.db.ref().update(updates);
      return { code: code, uid: uid, count: sids.length };
    }

    /* ---------- المدفوعات: طلب من ولي الأمر، مراجعة، دفتر إضافات وخصومات ---------- */

    /* ولي الأمر بيبعت دفعة: بتتحفظ كطلب «قيد المراجعة» وبس.
       المبلغ مبيتحسبش في حساب الطالب غير لما الإدارة تأكّد. */
    async submitPaymentRequest(input) {
      input = input || {};
      const sid = String(input.sid || '');
      if (!sid) throw new Error('NOT_FOUND');
      const amount = Number(input.amount || 0);
      if (!isFinite(amount) || amount <= 0 || amount > 100000) throw new Error('AMOUNT_BAD');
      const method = String(input.method || '');
      if (['vodafone', 'cash', 'driver', 'other'].indexOf(method) < 0) throw new Error('METHOD_BAD');
      const snap = await this.db.ref('students/' + sid).get();
      if (!snap.exists()) throw new Error('NOT_FOUND');
      const student = snap.val() || {};

      let proof = '';
      if (input.proof && input.proof.data) {
        const mid = this.db.ref('mediaPay/' + sid).push().key;
        await this.db.ref('mediaPay/' + sid + '/' + mid).set(input.proof.data);
        proof = 'mediaPay/' + sid + '/' + mid;
      }

      const rid = this.db.ref('payRequests/' + sid).push().key;
      await this.db.ref('payRequests/' + sid + '/' + rid).set({
        sid: sid,
        name: String(student.name || '').slice(0, 80),
        parentName: String(student.parentName || '').slice(0, 80),
        family: String(student.family || student.parentPhone || ''),
        amount: amount,
        method: method,
        driverName: method === 'driver' ? String(input.driverName || '').slice(0, 60) : '',
        paidAt: Number(input.paidAt) || Date.now(),
        note: String(input.note || '').slice(0, 200),
        proof: proof,
        status: 'pending',
        at: Date.now(),
        byUid: this._uid()
      });
      this._notifyPush('payreq', sid + '/' + rid);
      return { rid: rid, proof: proof };
    }

    watchPayRequests(cb) { return this._watch('payRequests', cb); }
    watchMyPayRequests(sid, cb) { return this._watch('payRequests/' + sid, cb); }
    watchLedger(cb) { return this._watch('ledger', cb); }
    watchAdminGroup(cb) { return this._watch('adminGroup', cb); }

    /* جروب الإدارة والمشرفين: القواعد بتفرض إن byUid هو الكاتب */
    /* Photos go to media/adminGroup: parents have no read there, unlike
       media/group which holds the announcement photos they must see. */
    async sendAdminGroupMessage(text, byName, opts) {
      opts = opts || {};
      const t = String(text || '').trim();
      const hasImg = !!(opts.img && opts.img.data);
      if (!t && !hasImg) throw new Error('EMPTY');

      const mid = this.db.ref('adminGroup').push().key;
      let img = null;
      if (hasImg) {
        const mediaId = this.db.ref('media/adminGroup').push().key;
        await this.db.ref('media/adminGroup/' + mediaId).set(opts.img.data);
        img = {
          path: 'media/adminGroup/' + mediaId,
          w: Number(opts.img.w) || 0,
          h: Number(opts.img.h) || 0,
          size: Number(opts.img.size) || 0
        };
      }

      const entry = {
        text: t.slice(0, 2000),
        at: Date.now(),
        byUid: this._uid(),
        byName: String(byName || 'الإدارة').slice(0, 80)
      };
      if (img) entry.img = img;
      await this.db.ref('adminGroup/' + mid).set(entry);
      this._notifyPush('admingroup', mid);
      return mid;
    }
    watchMyLedger(sid, cb) { return this._watch('ledger/' + sid, cb); }

    /* قرار الإدارة على الطلب: تأكيد بيسجل المبلغ في سجل مدفوعات الشهر،
       ورفض لازم يكون معاه سبب وبيوصل لولي الأمر */
    async decidePaymentRequest(sid, rid, decision, reason, byName) {
      if (['approved', 'rejected'].indexOf(decision) < 0) throw new Error('BAD_STATE');
      const path = 'payRequests/' + sid + '/' + rid;
      const snap = await this.db.ref(path).get();
      if (!snap.exists()) throw new Error('NOT_FOUND');
      const req = snap.val() || {};
      if (req.status !== 'pending') throw new Error('ALREADY_DECIDED');

      const now = Date.now();
      const name = String(byName || 'الإدارة').slice(0, 60);
      const updates = {};
      updates[path + '/status'] = decision;
      updates[path + '/decidedAt'] = now;
      updates[path + '/decidedByUid'] = this._uid();
      updates[path + '/decidedByName'] = name;

      const nid = this.db.ref('notifications/' + sid).push().key;
      const pushIds = [];
      if (decision === 'rejected') {
        const why = String(reason || '').trim();
        if (why.length < 2) throw new Error('REASON_REQUIRED');
        updates[path + '/reason'] = why.slice(0, 200);
        /* الإشعار لكل ولاد العائلة: ولي الأمر بيشوف إشعارات الطالب المختار بس،
           فإشعار واحد على طالب واحد بيضيع لو كان فاتح أخوه. */
        const kids = await this._familyKids(req);
        const multi = kids.length > 1;
        kids.forEach(k => {
          const kidNid = this.db.ref('notifications/' + k.sid).push().key;
          const head = (multi && k.name) ? ('لم يتم تأكيد دفعة ' + k.name) : 'لم يتم تأكيد الدفعة';
          pushIds.push(k.sid + '/' + kidNid);
          updates['notifications/' + k.sid + '/' + kidNid] = {
            type: 'payment',
            text: (head + ': ' + why.slice(0, 150)).slice(0, 300),
            at: now, read: false, target: 'sub'
          };
        });
      } else {
        const mk = monthKey(Number(req.paidAt) || now);
        const amount = Number(req.amount) || 0;
        updates['students/' + sid + '/payments/' + mk] = {
          month: mk, paid: true, amount: amount, at: Number(req.paidAt) || now,
          by: name, byUid: this._uid(), requestId: rid
        };
        updates['students/' + sid + '/paid'] = true;
        updates['students/' + sid + '/paidAt'] = Number(req.paidAt) || now;
        updates['students/' + sid + '/updatedAt'] = now;
        updates['dir/' + sid + '/paid'] = true;
        updates['dir/' + sid + '/paidAt'] = Number(req.paidAt) || now;
        pushIds.push(sid + '/' + nid);
        updates['notifications/' + sid + '/' + nid] = {
          type: 'payment', text: 'تم تأكيد دفعتك ' + amount + ' ج.م. شكراً.', at: now, read: false, target: 'sub'
        };
      }
      await this.db.ref().update(updates);
      pushIds.forEach(pid => this._notifyPush('notice', pid));
      return { status: decision };
    }

    /* ولي الأمر بيدفع لكل ولاده مرة واحدة: طلب لكل طالب بمبلغه، كلهم بنفس gid ونفس at.
       المفاتيح محسوبة من gid + sid، فإعادة الإرسال بتصطدم بنفس المفاتيح ومبتعملش مجموعة تانية. */
    async submitPaymentBatch(input) {
      input = input || {};
      const items = Array.isArray(input.items) ? input.items : [];
      if (!items.length) throw new Error('NOT_FOUND');
      const method = String(input.method || '');
      if (['vodafone', 'cash', 'driver', 'other'].indexOf(method) < 0) throw new Error('METHOD_BAD');
      const gid = String(input.gid || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 60);
      if (gid.length < 6) throw new Error('BAD_GROUP');
      const at = Number(input.at) || Date.now();
      const paidAt = Number(input.paidAt) || at;
      const mk = monthKey(paidAt);
      const note = String(input.note || '').slice(0, 200);
      const driverName = method === 'driver' ? String(input.driverName || '').slice(0, 60) : '';

      /* 1) كل طالب موجود في السجل، وبمبلغه هو */
      const rows = [];
      for (let i = 0; i < items.length; i++) {
        const it = items[i] || {};
        const sid = String(it.sid || '');
        if (!sid) throw new Error('NOT_FOUND');
        const amount = Number(it.amount || 0);
        if (!isFinite(amount) || amount <= 0 || amount > 100000) throw new Error('AMOUNT_BAD');
        const snap = await this.db.ref('students/' + sid).get();
        if (!snap.exists()) throw new Error('NOT_FOUND');
        rows.push({ sid: sid, amount: amount, student: snap.val() || {} });
      }

      /* 2) نفس الدفعة اتبعتت قبل كده؟ نفس الشهر ونفس المبلغ ولسه قيد المراجعة = مش مجموعة جديدة */
      for (let i = 0; i < rows.length; i++) {
        const box = await this.db.ref('payRequests/' + rows[i].sid).get();
        const all = box.exists() ? (box.val() || {}) : {};
        const dup = Object.keys(all).filter(k => {
          const r = all[k] || {};
          return r.status === 'pending' && Number(r.amount) === rows[i].amount && monthKey(Number(r.paidAt) || 0) === mk;
        })[0];
        if (dup) return { gid: String(all[dup].gid || ('one:' + rows[i].sid + '/' + dup)), duplicate: true, count: rows.length };
      }

      /* 3) الصورة مرة واحدة، بس مسارها لكل طالب بمفتاحه */
      const updates = {};
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i], st = row.student;
        let proof = '';
        if (input.proof && input.proof.data) {
          const mid = this.db.ref('mediaPay/' + row.sid).push().key;
          await this.db.ref('mediaPay/' + row.sid + '/' + mid).set(input.proof.data);
          proof = 'mediaPay/' + row.sid + '/' + mid;
        }
        const rid = gid + '_' + row.sid;
        updates['payRequests/' + row.sid + '/' + rid] = {
          sid: row.sid,
          name: String(st.name || '').slice(0, 80),
          parentName: String(st.parentName || '').slice(0, 80),
          family: String(st.family || st.parentPhone || ''),
          amount: row.amount, method: method, driverName: driverName,
          paidAt: paidAt, note: note, proof: proof,
          status: 'pending', at: at, byUid: this._uid(), gid: gid
        };
      }
      await this.db.ref().update(updates);
      rows.forEach(row => this._notifyPush('payreq', row.sid + '/' + gid + '_' + row.sid));
      return { gid: gid, count: rows.length, at: at };
    }

    /* قرار الإدارة على المجموعة كلها: تأكيد أو رفض لكل طلبات نفس الـgid.
       الطالب اللي اتشال من السجل بينزل في skipped ومبيتكتبلهش أي حاجة. */
    async decidePaymentGroup(gid, decision, reason, byName) {
      const g = String(gid || '');
      if (!g) throw new Error('NOT_FOUND');
      if (['approved', 'rejected'].indexOf(decision) < 0) throw new Error('BAD_STATE');
      const why = String(reason || '').trim();
      if (decision === 'rejected' && why.length < 2) throw new Error('REASON_REQUIRED');

      const snap = await this.db.ref('payRequests').get();
      const all = snap.exists() ? (snap.val() || {}) : {};
      const reqs = [];
      Object.keys(all).forEach(sid => {
        const box = all[sid] || {};
        Object.keys(box).forEach(rid => {
          const r = box[rid] || {};
          const key = r.gid ? String(r.gid) : ('one:' + sid + '/' + rid);
          if (key === g) reqs.push({ sid: sid, rid: rid, req: r });
        });
      });
      if (!reqs.length) throw new Error('NOT_FOUND');
      const pending = reqs.filter(x => x.req.status === 'pending');
      if (!pending.length) throw new Error('ALREADY_DECIDED');

      /* الطلاب اللي لسه موجودين: دليل المشرفين مقروء للمالك والمشرف الاتنين */
      let live = {};
      try {
        const d = await this.db.ref('dir').get();
        live = d.exists() ? (d.val() || {}) : {};
      } catch (e) { live = null; }
      const isLive = sid => (live === null ? true : !!live[sid]);

      const now = Date.now();
      const name = String(byName || 'الإدارة').slice(0, 60);
      const updates = {};
      const liveOnes = pending.filter(x => isLive(x.sid));
      const skipped = pending.filter(x => !isLive(x.sid)).map(x => String((x.req && x.req.name) || '')).filter(Boolean);
      if (!liveOnes.length) throw new Error('NOT_FOUND');
      const multi = liveOnes.length > 1;
      const pushIds = [];
      liveOnes.forEach(x => {
        const path = 'payRequests/' + x.sid + '/' + x.rid;
        updates[path + '/status'] = decision;
        updates[path + '/decidedAt'] = now;
        updates[path + '/decidedByUid'] = this._uid();
        updates[path + '/decidedByName'] = name;
        if (skipped.length) updates[path + '/skipped'] = skipped.join(' · ').slice(0, 200);
        const nid = this.db.ref('notifications/' + x.sid).push().key;
        pushIds.push(x.sid + '/' + nid);
        if (decision === 'rejected') {
          updates[path + '/reason'] = why.slice(0, 200);
          const head = (multi && x.req.name) ? ('لم يتم تأكيد دفعة ' + String(x.req.name).slice(0, 40)) : 'لم يتم تأكيد الدفعة';
          updates['notifications/' + x.sid + '/' + nid] = {
            type: 'payment', text: (head + ': ' + why.slice(0, 150)).slice(0, 300), at: now, read: false, target: 'sub'
          };
        } else {
          const mk = monthKey(Number(x.req.paidAt) || now);
          const amount = Number(x.req.amount) || 0;
          updates['students/' + x.sid + '/payments/' + mk] = {
            month: mk, paid: true, amount: amount, at: Number(x.req.paidAt) || now,
            by: name, byUid: this._uid(), requestId: x.rid
          };
          updates['students/' + x.sid + '/paid'] = true;
          updates['students/' + x.sid + '/paidAt'] = Number(x.req.paidAt) || now;
          updates['students/' + x.sid + '/updatedAt'] = now;
          updates['dir/' + x.sid + '/paid'] = true;
          updates['dir/' + x.sid + '/paidAt'] = Number(x.req.paidAt) || now;
          updates['notifications/' + x.sid + '/' + nid] = {
            type: 'payment', text: 'تم تأكيد دفعتك ' + amount + ' ج.م. شكراً.', at: now, read: false, target: 'sub'
          };
        }
      });
      await this.db.ref().update(updates);
      pushIds.forEach(pid => this._notifyPush('notice', pid));
      return { status: decision, count: liveOnes.length, skipped: skipped };
    }

    /* ولاد العائلة اللي الطلب متسجل عليها، من سجل الطلاب.
       لو مفيش ولاد متطابقين (رقم مش متطابق، عائلة اتحذفت، أو القراءة فشلت)
       بنرجع للطالب اللي الطلب متسجل باسمه — نفس سلوك ما قبل التغيير. */
    async _familyKids(req) {
      const fam = String((req && req.family) || '');
      const out = [];
      try {
        const snap = await this.db.ref('students').get();
        const all = snap.exists() ? (snap.val() || {}) : {};
        Object.keys(all).forEach(k => {
          const st = all[k] || {};
          if (fam && normPhone(st.family || st.parentPhone || '') === fam) {
            out.push({ sid: k, name: String(st.name || '').slice(0, 80) });
          }
        });
      } catch (e) { /* القراءة فشلت: بنكمل بالطالب اللي في الطلب */ }
      if (!out.length && req && req.sid) {
        out.push({ sid: String(req.sid), name: String(req.name || '').slice(0, 80) });
      }
      return out;
    }

    /* دفتر مستقل تماماً عن الاشتراك: إضافة أو خصم على حساب الطالب.
       اسم الطالب واسم ولي الأمر بيتخزنوا مع الحركة نفسها، عشان لو الطالب
       أو ولي الأمر اتشال من التطبيق بعدين، الحركة تفضل باسمها في الدفتر. */
    async addLedgerEntry(sid, kind, amount, reason, byName, snap) {
      const k = kind === 'deduct' ? 'deduct' : 'add';
      const v = Math.abs(Number(amount || 0));
      if (!(v > 0) || v > 100000) throw new Error('AMOUNT_BAD');
      const why = String(reason || '').trim();
      if (why.length < 2) throw new Error('REASON_REQUIRED');
      const names = await this._ledgerNames(sid, snap);
      const eid = this.db.ref('ledger/' + sid).push().key;
      const entry = Object.assign({
        sid: sid, kind: k, amount: v, reason: why.slice(0, 200),
        at: Date.now(), byUid: this._uid(), byName: String(byName || 'الإدارة').slice(0, 60)
      }, names);
      await this.db.ref('ledger/' + sid + '/' + eid).set(entry);
      return Object.assign({ id: eid }, entry);
    }

    /* الأسماء المحفوظة مع الحركة: سجل الطالب لو موجود، وإلا اللي جاي من الشاشة.
       لو الاتنين مش موجودين، الحركة بتتسجل من غيرهم والواجهة بتتصرف. */
    async _ledgerNames(sid, snap) {
      const out = {};
      const put = (key, val) => {
        const s = String(val == null ? '' : val).trim();
        if (s) out[key] = s.slice(0, 80);
      };
      let st = null;
      /* سجل الطالب الكامل للمالك، ودليل الطلاب للمشرف */
      try { st = await this.db.ref('students/' + sid).once('value').then(s => s.val()); } catch (e) { st = null; }
      if (!st || !st.name) {
        try { st = await this.db.ref('dir/' + sid).once('value').then(s => s.val()); } catch (e) { /* المشرف مش قادر يقرا */ }
      }
      snap = snap || {};
      put('studentName', (st && st.name) || snap.studentName);
      put('parentName', (st && st.parentName) || snap.parentName);
      put('parentPhone', normPhone((st && (st.parentPhone || st.family)) || snap.parentPhone || ''));
      put('famKey', normPhone((st && (st.family || st.parentPhone)) || snap.famKey || ''));
      return out;
    }

    /* حذف حركة واحدة من الدفتر — للمالك بس، والمنع الحقيقي في القواعد */
    async deleteLedgerEntry(sid, eid) {
      const s = String(sid || '');
      const e = String(eid || '');
      if (!s || !e) throw new Error('ENTRY_MISSING');
      await this.db.ref('ledger/' + s + '/' + e).remove();
      return { sid: s, id: e };
    }

    /* قيمة اشتراك الطالب: بتتخزن على سجله، ومفيش قيمة ثابتة هنا */
    async setStudentFee(sid, fee) {
      const v = fee === '' || fee === null || fee === undefined ? null : Number(fee);
      if (v !== null && (!isFinite(v) || v < 0 || v > 100000)) throw new Error('AMOUNT_BAD');
      /* القيمة بتتكتب في مكانين: سجل الطالب (المالك)، والدليل (اللي المشرف بيقرا منه).
         من غير التانية المشرف بيحفظ القيمة ويفضل شايف القيمة الافتراضية. */
      const updates = {};
      updates['students/' + sid + '/fee'] = v;
      updates['dir/' + sid + '/fee'] = v;
      await this.db.ref().update(updates);
      return v;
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
      const entry = {
        text: t.slice(0, 2000),
        at: Date.now(),
        by: 'admin',
        byUid: this._uid(),
        important: !!opts.important,
        img: img
      };
      /* الاسم وقت النشر — عشان ولي الأمر يشوف مين كتب الإعلان
         (القراءة من admins ممنوعة على أولياء الأمور، فبنكتب الاسم مع الإعلان).
         لو الاسم فاضي، المفتاح بيتشال خالص بدل ما يتخزن نص فاضي —
         والقارئ بيرجع لسجل المشرف أو «الإدارة» بعد كده. */
      const byName = String(opts.byName || '').trim().slice(0, 80);
      if (byName) entry.byName = byName;
      await this.db.ref('announcements/' + aid).set(entry);
      this._notifyPush('announcement', aid);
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

    /* fam = مفتاح العائلة. opts.sid/opts.child = الطالب اللي الرسالة عنه (اختياري،
       وبيتحفظ مع الرسالة عشان المحادثة تفضل مفهومة لما يكون فيه أكتر من طالب). */
    async sendChatMessage(fam, text, from, byName, opts) {
      opts = opts || {};
      const t = String(text || '').trim();
      const hasImg = !!(opts.img && opts.img.data);
      if (!t && !hasImg) throw new Error('EMPTY');
      if (!fam) throw new Error('NOT_FOUND');
      const about = String(opts.sid || '').slice(0, 80);

      const mid = this.db.ref('chats/' + fam + '/messages').push().key;
      let img = null;
      if (hasImg) {
        const mediaId = this.db.ref('media/fam/' + fam).push().key;
        await this.db.ref('media/fam/' + fam + '/' + mediaId).set(opts.img.data);
        img = {
          path: 'media/fam/' + fam + '/' + mediaId,
          w: Number(opts.img.w) || 0,
          h: Number(opts.img.h) || 0,
          size: Number(opts.img.size) || 0
        };
      }
      const msg = {
        text: t.slice(0, 2000),
        from: from === 'admin' ? 'admin' : 'parent',
        at: Date.now(),
        delivered: false,
        read: false,
        img: img
      };
      /* الهوية مربوطة بالجلسة في الاتجاهين — المرسل بيفضل معروف للطرف التاني */
      msg.byUid = this._uid();
      if (msg.from === 'admin') msg.byName = String(byName || '').slice(0, 80);
      /* الطالب اللي الرسالة عنه: اسمه محفوظ وقت الإرسال، فلو الطالب اتحذف أو اسمه اتغيّر
         الرسالة القديمة تفضل زي ما كانت */
      if (about) {
        msg.sid = about;
        if (opts.child) msg.child = String(opts.child).slice(0, 80);
      }
      await this.db.ref('chats/' + fam + '/messages/' + mid).set(msg);
      if (from === 'admin' && about) {
        /* قرار المستخدم: ردود الطاقم كمان لازم توصل إشعار لولي الأمر */
        await this.notifyStudent(about, 'reply', 'رد جديد من الإدارة على رسالتك.', 'chat');
      }
      /* الاتجاهين: رد الإدارة بيروح لولي الأمر، ورسالة ولي الأمر بتروح للمالك (في الـWorker).
         الإشعار لسه مربوط بالطالب (tokens/<sid>) زي ما الـWorker متوقع. */
      if (about) this._notifyPush('chat', about + '/' + mid);
      return mid;
    }

    /* تعليم الرسائل الواردة «اتسلمت» و/أو «اتقرأت» */
    async markIncoming(fam, msgs, incomingFrom, read) {
      const updates = {};
      Object.keys(msgs || {}).forEach(mid => {
        const m = msgs[mid] || {};
        if (m.from !== incomingFrom) return;
        if (!m.delivered) updates['chats/' + fam + '/messages/' + mid + '/delivered'] = true;
        if (read && !m.read) updates['chats/' + fam + '/messages/' + mid + '/read'] = true;
      });
      const keys = Object.keys(updates);
      if (!keys.length) return 0;
      await this.db.ref().update(updates);
      return keys.length;
    }

    async markAnnSeen(sid, at) {
      await this.db.ref('seen/announcements/' + sid).set(at || Date.now());
    }

    /* علامة «قريت» بتاعت الإدارة: مفتاحها العائلة زي المحادثة نفسها */
    async markChatSeen(fam, at) {
      if (!fam) return;
      await this.db.ref('seen/chats/' + fam).set(at || Date.now());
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
      updates['dir/' + sid + '/trip'] = { state: state, at: now };
      updates['students/' + sid + '/tripLog/' + this.db.ref('students/' + sid + '/tripLog').push().key] = entry;
      updates['students/' + sid + '/updatedAt'] = now;
      const nid = this.db.ref('notifications/' + sid).push().key;
      updates['notifications/' + sid + '/' + nid] = {
        type: 'trip', text: tripText(state, st.name), at: now, read: false, target: 'home'
      };
      await this.db.ref().update(updates);
      this._notifyPush('notice', sid + '/' + nid);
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
      if (paid) this._notifyPush('payment', sid + '/' + month);
      return month;
    }

    /* ---------- العربيات والرحلات ---------- */

    watchVehicles(cb) { return this._watch('vehicles', cb); }
    watchTrips(cb) { return this._watch('trips', cb); }

    _routeOf(trip, veh) {
      return {
        id: trip.id,
        name: String(trip.name || '').slice(0, 60),
        vehicle: veh ? String(veh.name || '').slice(0, 40) : '',
        plate: veh ? String(veh.plate || '').slice(0, 30) : '',
        depart: String(trip.depart || '').slice(0, 5),
        back: String(trip.back || '').slice(0, 5)
      };
    }

    async saveVehicle(input, vid) {
      const now = Date.now();
      const name = String(input.name || '').trim();
      const cap = Number(input.capacity);
      if (!name) throw new Error('NAME_REQUIRED');
      if (!cap || isNaN(cap) || cap < 1 || cap > 60) throw new Error('CAPACITY_BAD');
      const id = vid || this.db.ref('vehicles').push().key;
      let createdAt = now;
      if (vid) {
        const cur = (await this.db.ref('vehicles/' + vid).get()).val();
        if (!cur) throw new Error('NOT_FOUND');
        createdAt = cur.createdAt || now;
      }
      const rec = {
        name: name.slice(0, 40),
        plate: String(input.plate || '').trim().slice(0, 30),
        capacity: Math.round(cap),
        active: true,
        createdAt: createdAt,
        updatedAt: now
      };
      await this.db.ref('vehicles/' + id).set(rec);
      return id;
    }

    async deleteVehicle(vid) {
      const trips = (await this.db.ref('trips').get()).val() || {};
      const used = Object.keys(trips).filter(k => trips[k] && trips[k].vehicleId === vid);
      if (used.length) throw new Error('VEHICLE_IN_USE');
      await this.db.ref('vehicles/' + vid).remove();
    }

    async saveTrip(input, tid) {
      const now = Date.now();
      const name = String(input.name || '').trim();
      if (!name) throw new Error('NAME_REQUIRED');
      const vid = String(input.vehicleId || '').trim();
      if (!vid) throw new Error('VEHICLE_REQUIRED');
      const veh = (await this.db.ref('vehicles/' + vid).get()).val();
      if (!veh) throw new Error('VEHICLE_REQUIRED');
      const id = tid || this.db.ref('trips').push().key;
      let createdAt = now;
      if (tid) {
        const cur = (await this.db.ref('trips/' + tid).get()).val();
        if (!cur) throw new Error('NOT_FOUND');
        createdAt = cur.createdAt || now;
      }
      const rec = {
        name: name.slice(0, 60),
        vehicleId: vid,
        days: (input.days || []).map(Number).filter(d => d >= 0 && d <= 6),
        depart: String(input.depart || '').slice(0, 5),
        back: String(input.back || '').slice(0, 5),
        active: true,
        createdAt: createdAt,
        updatedAt: now
      };
      await this.db.ref('trips/' + id).set(rec);
      await this._syncRoute(id, rec, veh);
      return id;
    }

    /* لو اسم الرحلة أو عربيتها اتغير، بنحدّث نسخة الطريق في ملف كل طالب عليها */
    async _syncRoute(tid, trip, veh) {
      const students = (await this.db.ref('students').get()).val() || {};
      const updates = {};
      Object.keys(students).forEach(sid => {
        const r = students[sid] && students[sid].route;
        if (r && r.id === tid) updates['students/' + sid + '/route'] = this._routeOf(Object.assign({ id: tid }, trip), veh);
      });
      if (Object.keys(updates).length) await this.db.ref().update(updates);
    }

    async deleteTrip(tid) {
      const students = (await this.db.ref('students').get()).val() || {};
      const updates = {};
      Object.keys(students).forEach(sid => {
        const r = students[sid] && students[sid].route;
        if (r && r.id === tid) updates['students/' + sid + '/route'] = null;
      });
      updates['trips/' + tid] = null;
      await this.db.ref().update(updates);
    }

    /* تعيين طالب لرحلة — بيرفض لو العربية مليانة */
    async assignTrip(sid, tid, scope) {
      const st = (await this.db.ref('students/' + sid).get()).val();
      if (!st) throw new Error('NOT_FOUND');
      const dayScope = scope === 'day';
      if (!tid) {
        if (dayScope) {
          await this.db.ref('students/' + sid + '/routeDay').remove();
          return { removed: true, scope: 'day' };
        }
        await this.db.ref('students/' + sid + '/route').remove();
        await this.db.ref('students/' + sid + '/routeDay').remove();
        return { removed: true };
      }
      const trip = (await this.db.ref('trips/' + tid).get()).val();
      if (!trip) throw new Error('TRIP_NOT_FOUND');
      const veh = trip.vehicleId ? (await this.db.ref('vehicles/' + trip.vehicleId).get()).val() : null;
      const students = (await this.db.ref('students').get()).val() || {};
      let onTrip = 0;
      Object.keys(students).forEach(k => {
        const r = students[k] && students[k].route;
        if (r && r.id === tid && k !== sid) onTrip++;
      });
      const cap = veh && veh.capacity ? Number(veh.capacity) : 0;
      if (cap && onTrip + 1 > cap) throw new Error('TRIP_FULL');
      const route = this._routeOf(Object.assign({ id: tid }, trip), veh);
      if (dayScope) {
        const d = new Date();
        const p2 = n => (n < 10 ? '0' + n : String(n));
        const todayKey = d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
        const day = Object.assign({}, route, { date: todayKey });
        await this.db.ref('students/' + sid + '/routeDay').set(day);
        return { route: day, scope: 'day' };
      }
      await this.db.ref('students/' + sid + '/route').set(route);
      await this.db.ref('students/' + sid + '/routeDay').remove();
      return { route: route, count: onTrip + 1, capacity: cap };
    }

    /* تغيير كلمة سر الأدمن من غير أي إيميل: تأكيد بكلمة السر الحالية،
       وبعدها الكتابة مباشرة على المستخدم المسجّل دخوله. الـ uid ما بيتغيرش. */
    async changeAdminPassword(currentPassword, newPassword) {
      const u = this.auth && this.auth.currentUser;
      if (!u || !u.email) throw new Error('NO_USER');
      const cred = firebase.auth.EmailAuthProvider.credential(u.email, String(currentPassword || ''));
      await u.reauthenticateWithCredential(cred);
      await u.updatePassword(String(newPassword || ''));
      return { ok: true, email: u.email || '', uid: u.uid };
    }

    /* تغيير إيميل الدخول على نفس الحساب.
       updateEmail مش متاح على المشروع ده: بيرجع auth/operation-not-allowed
       (حماية تعداد الإيميلات مفعّلة)، فالطريق الوحيد هو verifyBeforeUpdateEmail:
       بيبعت لينك على العنوان الجديد، والإيميل ما بيتغيرش غير لما صاحبه يفتح اللينك.
       الـ uid ما بيتغيرش في الحالتين. */
    async changeAdminEmail(currentPassword, newEmail) {
      const u = this.auth && this.auth.currentUser;
      if (!u || !u.email) throw new Error('NO_USER');
      const em = String(newEmail || '').trim().toLowerCase();
      const cred = firebase.auth.EmailAuthProvider.credential(u.email, String(currentPassword || ''));
      await u.reauthenticateWithCredential(cred);
      if (typeof u.verifyBeforeUpdateEmail === 'function') {
        await u.verifyBeforeUpdateEmail(em);
        return { ok: true, pending: true, sentTo: em, email: u.email || '', uid: u.uid };
      }
      if (typeof u.updateEmail === 'function') {
        await u.updateEmail(em);
        return { ok: true, pending: false, email: u.email || em, uid: u.uid };
      }
      throw new Error('NO_EMAIL_API');
    }

    async resetAdminPassword(email) {
      const em = String(email || '').trim();
      if (!em) throw new Error('NO_EMAIL');
      await this.auth.sendPasswordResetEmail(em);
      return { sent: true };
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

    async savePayReminder(obj) {
      const o = obj || {};
      const pr = {
        on: o.on === true,
        fromDay: Math.min(31, Math.max(1, Math.round(Number(o.fromDay) || 1))),
        toDay: Math.min(31, Math.max(1, Math.round(Number(o.toDay) || 1))),
        toParent: o.toParent === true,
        toStaff: o.toStaff === true
      };
      if (pr.fromDay > pr.toDay) throw new Error('BAD_RANGE');
      await this.db.ref('settings/payReminder').set(pr);
      return pr;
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
      /* كل إشعار جوه التطبيق بيوصل كمان على الموبايل والتليفون مقفول.
         رد المحادثة له إشعار محادثة مخصص بالفعل، فمش بنكرره. */
      if (String(type || '') !== 'reply') this._notifyPush('notice', sid + '/' + nid);
      return nid;
    }

    async notifyAll(sids, type, text, target) {
      const now = Date.now();
      const updates = {};
      let firstNid = null, firstSid = null;
      (sids || []).forEach(sid => {
        const nid = this.db.ref('notifications/' + sid).push().key;
        if (!firstNid) { firstNid = nid; firstSid = sid; }
        updates['notifications/' + sid + '/' + nid] = {
          type: String(type || 'info').slice(0, 24),
          text: String(text || '').slice(0, 300),
          at: now, read: false, target: String(target || 'home').slice(0, 16)
        };
      });
      if (Object.keys(updates).length) await this.db.ref().update(updates);
      /* إشعار جماعي (مواعيد/إجازة): دفعة واحدة لكل الأجهزة المسجلة */
      if (firstNid) this._notifyPush('noticeall', firstSid + '/' + firstNid);
    }

    async markNotifRead(sid, nid) {
      await this.db.ref('notifications/' + sid + '/' + nid + '/read').set(true);
    }

    async reportIssue(fam, sid, name, text) {
      const t = String(text || '').trim();
      if (!t) throw new Error('EMPTY');
      if (!fam) throw new Error('NOT_FOUND');
      const now = Date.now();
      const mid = this.db.ref('chats/' + fam + '/messages').push().key;
      const aid = this.db.ref('alerts').push().key;
      const updates = {};
      const msg = {
        text: t.slice(0, 2000), from: 'parent', at: now,
        byName: String(name || 'ولي أمر').slice(0, 80), urgent: true
      };
      if (sid) msg.sid = String(sid);
      updates['chats/' + fam + '/messages/' + mid] = msg;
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
