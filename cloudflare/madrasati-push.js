var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/b64.js
function b64urlEncode(bytes) {
  let s = "";
  const b = new Uint8Array(bytes);
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
__name(b64urlEncode, "b64urlEncode");
function b64urlDecode(str) {
  const pad = "=".repeat((4 - str.length % 4) % 4);
  const s = atob((str + pad).replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}
__name(b64urlDecode, "b64urlDecode");
function utf8(str) {
  return new TextEncoder().encode(str);
}
__name(utf8, "utf8");
function concat(...arrs) {
  const total = arrs.reduce((n, a) => n + a.length, 0);
  const out = new Uint8Array(total);
  let at = 0;
  for (const a of arrs) {
    out.set(a, at);
    at += a.length;
  }
  return out;
}
__name(concat, "concat");

// src/auth.js
var JWK_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
var keyCache = { at: 0, keys: null };
async function googleKeys(fetchImpl, force) {
  const now = Date.now();
  if (!force && keyCache.keys && now - keyCache.at < 6 * 3600 * 1e3) return keyCache.keys;
  const res = await fetchImpl(JWK_URL);
  if (!res.ok) throw new Error("KEYS_UNAVAILABLE");
  const json2 = await res.json();
  const map = {};
  for (const k of json2.keys || []) {
    if (k.kid && k.kty === "RSA") map[k.kid] = k;
  }
  keyCache = { at: now, keys: map };
  return map;
}
__name(googleKeys, "googleKeys");
async function verifyIdToken(token, projectId, fetchImpl, keysOverride) {
  if (!token || typeof token !== "string") throw new Error("NO_TOKEN");
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("BAD_TOKEN");
  const header = JSON.parse(new TextDecoder().decode(b64urlDecode(parts[0])));
  const payload = JSON.parse(new TextDecoder().decode(b64urlDecode(parts[1])));
  if (header.alg !== "RS256" || !header.kid) throw new Error("BAD_ALG");
  const now = Math.floor(Date.now() / 1e3);
  if (payload.aud !== projectId) throw new Error("BAD_AUD");
  if (payload.iss !== "https://securetoken.google.com/" + projectId) throw new Error("BAD_ISS");
  if (!payload.sub || typeof payload.sub !== "string") throw new Error("BAD_SUB");
  if (!payload.exp || payload.exp < now) throw new Error("EXPIRED");
  if (payload.iat && payload.iat > now + 300) throw new Error("BAD_IAT");
  let keys = keysOverride || await googleKeys(fetchImpl);
  let jwk = keys[header.kid];
  if (!jwk && !keysOverride) {
    keys = await googleKeys(fetchImpl, true);
    jwk = keys[header.kid];
  }
  if (!jwk) throw new Error("UNKNOWN_KID");
  const key = await crypto.subtle.importKey(
    "jwk",
    { kty: "RSA", n: jwk.n, e: jwk.e, alg: "RS256", ext: true },
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"]
  );
  const ok = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    key,
    b64urlDecode(parts[2]),
    utf8(parts[0] + "." + parts[1])
  );
  if (!ok) throw new Error("BAD_SIGNATURE");
  return { uid: payload.sub, email: payload.email || "" };
}
__name(verifyIdToken, "verifyIdToken");

// src/db.js
function makeDb(env, fetchImpl) {
  const base = String(env.RTDB_URL || "").replace(/\/+$/, "");
  const secret = env.RTDB_SECRET || "";
  if (!base || !secret) throw new Error("DB_NOT_CONFIGURED");
  const url = /* @__PURE__ */ __name((path) => base + "/" + String(path).replace(/^\/+/, "") + ".json?auth=" + encodeURIComponent(secret), "url");
  return {
    async get(path) {
      const r = await fetchImpl(url(path), { method: "GET" });
      if (!r.ok) throw new Error("DB_READ_" + r.status);
      return r.json();
    },
    async put(path, value) {
      const r = await fetchImpl(url(path), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(value === void 0 ? null : value)
      });
      return r.ok;
    },
    async del(path) {
      const r = await fetchImpl(url(path), { method: "DELETE" });
      return r.ok;
    }
  };
}
__name(makeDb, "makeDb");

// src/limits.js
function makeLimiter(kv, opts) {
  const o = opts || {};
  const perMinute = o.perMinute || 30;
  return {
    async alreadySent(key) {
      const v = await kv.get("sent:" + key);
      return !!v;
    },
    async markSent(key, ttlSec) {
      await kv.put("sent:" + key, "1", { expirationTtl: ttlSec || 86400 });
    },
    async allow(uid) {
      const minute = Math.floor(Date.now() / 6e4);
      const k = "rate:" + uid + ":" + minute;
      const cur = Number(await kv.get(k) || 0);
      if (cur >= perMinute) return false;
      await kv.put(k, String(cur + 1), { expirationTtl: 120 });
      return true;
    }
  };
}
__name(makeLimiter, "makeLimiter");

// src/recipients.js
var KINDS = ["announcement", "chat", "payment", "request", "payreq", "admingroup", "notice", "noticeall"];
function tagFor(kind, id) {
  const raw = kind + ":" + id;
  return raw.replace(/[^A-Za-z0-9_-]/g, "-").slice(0, 32);
}
__name(tagFor, "tagFor");
function payloadFor(kind, ctx) {
  if (kind === "announcement") {
    return {
      /* العنوان اسم اللي نشر الإعلان */
      title: ctx.byName || "\u0627\u0644\u0625\u062F\u0627\u0631\u0629",
      body: String(ctx.text || "").slice(0, 120) || "\u0627\u0641\u062A\u062D \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0644\u0644\u062A\u0641\u0627\u0635\u064A\u0644.",
      tag: tagFor("ann", ctx.id),
      data: { url: "./?go=parent-home" }
    };
  }
  if (kind === "chat") {
    if (ctx.from === "parent") {
      return {
        title: ctx.parentName || "\u0631\u0633\u0627\u0644\u0629 \u062C\u062F\u064A\u062F\u0629",
        body: String(ctx.text || "").slice(0, 120) || "\u0648\u0635\u0644\u062A \u0631\u0633\u0627\u0644\u0629 \u062C\u062F\u064A\u062F\u0629 \u0641\u064A \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0627\u062A.",
        tag: tagFor("chatp", ctx.sid),
        data: { url: "./?go=owner-chat&sid=" + encodeURIComponent(ctx.sid) }
      };
    }
    return {
      /* العنوان اسم اللي ردّ فعلاً */
      title: ctx.byName || "\u0627\u0644\u0625\u062F\u0627\u0631\u0629",
      body: String(ctx.text || "").slice(0, 120) || "\u0644\u062F\u064A\u0643 \u0631\u0633\u0627\u0644\u0629 \u062C\u062F\u064A\u062F\u0629.",
      tag: tagFor("chat", ctx.id),
      data: { url: "./?go=parent-chat&sid=" + encodeURIComponent(ctx.sid) }
    };
  }
  if (kind === "payment") {
    return {
      title: "\u062A\u0633\u062C\u064A\u0644 \u062F\u0641\u0639",
      body: "\u062A\u0645 \u062A\u0633\u062C\u064A\u0644 \u062F\u0641\u0639 \u0627\u0634\u062A\u0631\u0627\u0643 \u0634\u0647\u0631 " + String(ctx.month || "") + ".",
      tag: tagFor("pay", ctx.sid + ":" + ctx.month),
      data: { url: "./?go=parent-sub" }
    };
  }
  if (kind === "admingroup") {
    return {
      title: ctx.byName || "\u0627\u0644\u0625\u062F\u0627\u0631\u0629",
      body: String(ctx.text || "").slice(0, 120),
      tag: tagFor("ag", ctx.id),
      data: { url: "./?go=owner-group" }
    };
  }
  if (kind === "notice" || kind === "noticeall") {
    return {
      title: "مدرستي",
      body: String(ctx.text || "").slice(0, 120) || "افتح التطبيق للتفاصيل.",
      tag: tagFor("notice", ctx.id),
      data: { url: "./?go=parent-notif" }
    };
  }
  if (kind === "payreq") {
    return {
      title: "\u062F\u0641\u0639\u0629 \u062C\u062F\u064A\u062F\u0629 \u0645\u0646 " + (ctx.parentName || ctx.name || "\u0648\u0644\u064A \u0623\u0645\u0631"),
      body: (Number(ctx.amount) || 0) + " \u062C.\u0645 \xB7 " + ctx.methodLabel + " \xB7 " + (ctx.name || "\u0637\u0627\u0644\u0628"),
      tag: tagFor("payreq", ctx.id),
      data: { url: "./?go=owner-payments" }
    };
  }
  return {
    title: "\u0637\u0644\u0628 \u0639\u0627\u0626\u0644\u0629 \u062C\u062F\u064A\u062F",
    body: "\u0641\u064A\u0647 \u0637\u0644\u0628 \u062C\u062F\u064A\u062F \u0645\u0633\u062A\u0646\u064A \u0645\u0648\u0627\u0641\u0642\u062A\u0643.",
    tag: tagFor("req", ctx.id),
    data: { url: "./?go=owner-requests" }
  };
}
__name(payloadFor, "payloadFor");
async function ownerUid(db) {
  const cfg = await db.get("config");
  return cfg && cfg.adminUid ? cfg.adminUid : null;
}
__name(ownerUid, "ownerUid");
async function loadEvent(db, kind, id, caller, opts) {
  const skipAuthor = !!(opts && opts.skipAuthor);
  if (kind === "announcement") {
    const a = await db.get("announcements/" + id);
    if (!a) return null;
    let authorOk = true;
    if (!skipAuthor) {
      if (a.byUid) authorOk = a.byUid === caller.uid;
      else authorOk = caller.uid === await ownerUid(db);
    }
    let byName = a.byName ? String(a.byName).trim() : "";
    if (!byName && a.byUid) {
      const adm = await db.get("admins/" + a.byUid);
      byName = adm && adm.name ? String(adm.name).trim() : "";
    }
    if (!byName) {
      const st = await db.get("settings");
      byName = st && st.adminName ? String(st.adminName).trim() : "";
    }
    return { id, text: a.text, authorOk, byName };
  }
  if (kind === "chat") {
    const parts = String(id).split("/");
    if (parts.length !== 2) return null;
    const [sid, mid] = parts;
    const st = await db.get("students/" + sid);
    const famKey = st && st.family ? String(st.family) : "";
    if (!famKey) return null;
    const m = await db.get("chats/" + famKey + "/messages/" + mid);
    if (!m || m.from !== "admin" && m.from !== "parent") return null;
    const authorOk = skipAuthor ? true : !!m.byUid && m.byUid === caller.uid;
    const ctx = { id, sid, fam: famKey, text: m.text, from: m.from, byUid: m.byUid, authorOk };
    if (m.from === "parent") {
      const pn = st && st.parentName ? String(st.parentName).trim() : "";
      ctx.parentName = pn;
    } else {
      let name = m.byName ? String(m.byName).trim() : "";
      if (!name && m.byUid) {
        const adm = await db.get("admins/" + m.byUid);
        name = adm && adm.name ? String(adm.name).trim() : "";
      }
      ctx.byName = name;
    }
    return ctx;
  }
  if (kind === "admingroup") {
    const m = await db.get("adminGroup/" + id);
    if (!m) return null;
    const authorOk = skipAuthor ? true : !!m.byUid && m.byUid === caller.uid;
    let byName = m.byName ? String(m.byName).trim() : "";
    if (!byName && m.byUid) {
      const adm = await db.get("admins/" + m.byUid);
      byName = adm && adm.name ? String(adm.name).trim() : "";
    }
    return { id, text: m.text, byUid: m.byUid, byName: byName || "\u0627\u0644\u0625\u062F\u0627\u0631\u0629", authorOk };
  }
  if (kind === "payreq") {
    const parts = String(id).split("/");
    if (parts.length !== 2) return null;
    const [sid, rid] = parts;
    const r = await db.get("payRequests/" + sid + "/" + rid);
    if (!r || r.status !== "pending") return null;
    const authorOk = skipAuthor ? true : !!r.byUid && r.byUid === caller.uid;
    return {
      id,
      sid,
      rid,
      name: r.name || "",
      parentName: r.parentName || "",
      amount: Number(r.amount) || 0,
      methodLabel: methodText(r.method),
      authorOk
    };
  }
  if (kind === "payment") {
    const parts = String(id).split("/");
    if (parts.length !== 2) return null;
    const [sid, month] = parts;
    const p = await db.get("students/" + sid + "/payments/" + month);
    if (!p) return null;
    const authorOk = skipAuthor ? true : p.byUid === caller.uid;
    return { id, sid, month: p.month || month, authorOk };
  }
  if (kind === "request") {
    const r = await db.get("addRequests/" + id);
    if (!r) return null;
    const authorOk = skipAuthor ? true : r.by === caller.uid;
    return { id, authorOk };
  }
  if (kind === "notice" || kind === "noticeall") {
    const parts = String(id).split("/");
    if (parts.length !== 2) return null;
    const nsid = parts[0], nnid = parts[1];
    const n = await db.get("notifications/" + nsid + "/" + nnid);
    if (!n) return null;
    const cfg2 = await db.get("config");
    const isBoss = !!(cfg2 && (cfg2.adminUid === caller.uid || cfg2.superUid === caller.uid));
    let staffOk = false;
    if (!isBoss) {
      const adm = await db.get("admins/" + caller.uid);
      staffOk = !!(adm && adm.active === true);
    }
    return { id, sid: nsid, text: n.text, authorOk: isBoss || staffOk };
  }
  return null;
}
__name(loadEvent, "loadEvent");
function methodText(m) {
  return { vodafone: "\u0641\u0648\u062F\u0627\u0641\u0648\u0646 \u0643\u0627\u0634", cash: "\u0646\u0642\u062F\u0627\u064B", driver: "\u0639\u0646 \u0637\u0631\u064A\u0642 \u0627\u0644\u0633\u0627\u0626\u0642", other: "\u0637\u0631\u064A\u0642\u0629 \u0623\u062E\u0631\u0649" }[m] || "\u062F\u0641\u0639\u0629";
}
__name(methodText, "methodText");
async function adminTokens(db) {
  const out = [];
  const owner = await db.get("tokens/owner");
  for (const tid of Object.keys(owner || {})) out.push({ scope: "owner", tid, sub: owner[tid] });
  const admins = await db.get("admins");
  for (const uid of Object.keys(admins || {})) {
    if (!admins[uid] || admins[uid].active !== true) continue;
    const box = await db.get("tokens/" + uid);
    for (const tid of Object.keys(box || {})) out.push({ scope: uid, tid, sub: box[tid] });
  }
  return out;
}
__name(adminTokens, "adminTokens");
async function recipients(db, kind, ctx) {
  if (kind === "notice") return scopeTokens(db, ctx.sid);
  if (kind === "noticeall") {
    const all = await db.get("tokens");
    const out = [];
    for (const scope of Object.keys(all || {})) {
      for (const tid of Object.keys(all[scope] || {})) out.push({ scope, tid, sub: all[scope][tid] });
    }
    return out;
  }
  if (kind === "request") return scopeTokens(db, "owner");
  if (kind === "payreq") return adminTokens(db);
  if (kind === "admingroup") return adminTokens(db);
  if (kind === "chat" && ctx.from === "parent") return adminTokens(db);
  if (kind === "announcement") {
    const all = await db.get("tokens");
    const out = [];
    for (const scope of Object.keys(all || {})) {
      for (const tid of Object.keys(all[scope] || {})) out.push({ scope, tid, sub: all[scope][tid] });
    }
    return out;
  }
  return scopeTokens(db, ctx.sid);
}
__name(recipients, "recipients");
async function scopeTokens(db, scope) {
  const val = await db.get("tokens/" + scope);
  const out = [];
  for (const tid of Object.keys(val || {})) out.push({ scope, tid, sub: val[tid] });
  return out;
}
__name(scopeTokens, "scopeTokens");

// src/webpush.js
var PUSH_HOSTS = [
  "fcm.googleapis.com",
  "push.services.mozilla.com",
  "notify.windows.com",
  "web.push.apple.com"
];
function allowedEndpoint(endpoint) {
  let u;
  try {
    u = new URL(endpoint);
  } catch (e) {
    return null;
  }
  if (u.protocol !== "https:") return null;
  const host = u.hostname.toLowerCase();
  const ok = PUSH_HOSTS.some((h) => host === h || host.endsWith("." + h));
  return ok ? u : null;
}
__name(allowedEndpoint, "allowedEndpoint");
async function hkdf(salt, ikm, info, len) {
  const key = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "HKDF", hash: "SHA-256", salt, info },
    key,
    len * 8
  );
  return new Uint8Array(bits);
}
__name(hkdf, "hkdf");
function makeVapidSigner(keys, nowSec) {
  const cache = /* @__PURE__ */ new Map();
  return /* @__PURE__ */ __name(async function sign(endpoint) {
    const u = allowedEndpoint(endpoint);
    if (!u) throw new Error("BAD_ENDPOINT");
    if (cache.has(u.origin)) return cache.get(u.origin);
    const headers = await vapidHeaders(endpoint, keys, nowSec);
    cache.set(u.origin, headers);
    return headers;
  }, "sign");
}
__name(makeVapidSigner, "makeVapidSigner");
async function vapidHeaders(endpoint, keys, nowSec) {
  const u = allowedEndpoint(endpoint);
  if (!u) throw new Error("BAD_ENDPOINT");
  const pub = b64urlDecode(keys.publicKey);
  const priv = b64urlDecode(keys.privateKey);
  const jwk = {
    kty: "EC",
    crv: "P-256",
    x: b64urlEncode(pub.slice(1, 33)),
    y: b64urlEncode(pub.slice(33, 65)),
    d: b64urlEncode(priv)
  };
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const header = b64urlEncode(utf8(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64urlEncode(utf8(JSON.stringify({
    aud: u.origin,
    exp: (nowSec || Math.floor(Date.now() / 1e3)) + 12 * 3600,
    sub: keys.subject
  })));
  const sig = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    key,
    utf8(header + "." + body)
  );
  const pubB64 = b64urlEncode(pub);
  return {
    /* آبل بتقرا المفتاح من Authorization (k=)، وفايربوكس من Crypto-Key — بنبعت الاتنين */
    Authorization: "vapid t=" + header + "." + body + "." + b64urlEncode(sig) + ", k=" + pubB64,
    "Crypto-Key": "p256ecdsa=" + pubB64
  };
}
__name(vapidHeaders, "vapidHeaders");
async function encryptPayload(plaintext, sub, nowSec) {
  const uaPub = b64urlDecode(sub.keys.p256dh);
  const authSecret = b64urlDecode(sub.keys.auth);
  const eph = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPubRaw = new Uint8Array(await crypto.subtle.exportKey("raw", eph.publicKey));
  const uaKey = await crypto.subtle.importKey(
    "raw",
    uaPub,
    { name: "ECDH", namedCurve: "P-256" },
    false,
    []
  );
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, eph.privateKey, 256));
  const ikm = await hkdf(authSecret, ecdh, concat(utf8("WebPush: info\0"), uaPub, asPubRaw), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, utf8("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, utf8("Content-Encoding: nonce\0"), 12);
  const aesKey = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const padded = concat(utf8(plaintext), new Uint8Array([2]));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, aesKey, padded));
  const rs = new Uint8Array(4);
  new DataView(rs.buffer).setUint32(0, 4096, false);
  return concat(salt, rs, new Uint8Array([asPubRaw.length]), asPubRaw, ct);
}
__name(encryptPayload, "encryptPayload");
async function sendFcm(token, payload, env, fetchImpl) {
  const now = Math.floor(Date.now()/1000);
  const header = b64urlEncode(utf8(JSON.stringify({alg:"RS256",typ:"JWT"})));
  const claims = b64urlEncode(utf8(JSON.stringify({iss:env.FCM_CLIENT_EMAIL,scope:"https://www.googleapis.com/auth/firebase.messaging",aud:"https://oauth2.googleapis.com/token",iat:now,exp:now+3600})));
  const pem = String(env.FCM_PRIVATE_KEY||"").replace(/\\n/g,"\n");
  const der = b64urlDecode(pem.replace(/-----[^-]+-----/g,"").replace(/\s+/g,"").replace(/\+/g,"-").replace(/\//g,"_"));
  const key = await crypto.subtle.importKey("pkcs8", der, {name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"}, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, utf8(header+"."+claims)));
  const jwt = header+"."+claims+"."+b64urlEncode(sig);
  const tr = await fetchImpl("https://oauth2.googleapis.com/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:"grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion="+jwt});
  if(!tr.ok) return {ok:false,dead:false,status:tr.status,reason:"fcm-auth"};
  const tj = await tr.json();
  const r = await fetchImpl("https://fcm.googleapis.com/v1/projects/"+env.FIREBASE_PROJECT_ID+"/messages:send",{method:"POST",headers:{Authorization:"Bearer "+tj.access_token,"Content-Type":"application/json"},body:JSON.stringify({message:{token:token,notification:{title:payload.title||"Tharwat Car",body:payload.body||""},data:{url:String((payload.data&&payload.data.url)||""),tag:String(payload.tag||"")},android:{priority:"HIGH",notification:{channel_id:"default",tag:String(payload.tag||"")}}}})});
  if(r.status===404||r.status===410) return {ok:false,dead:true,status:r.status};
  return {ok:r.ok,dead:false,status:r.status};
}
async function sendPush(sub, payload, vapid, opts) {
  const o = opts || {};
  const fetchImpl = o.fetchImpl || fetch;
  const endpoint = String(sub.endpoint || "");
  if (endpoint.startsWith("fcm:")) return sendFcm(endpoint.slice(4), payload, o.env || {}, fetchImpl);
  if (!allowedEndpoint(endpoint)) return { ok: false, dead: false, reason: "bad-endpoint" };
  const body = await encryptPayload(JSON.stringify(payload), sub, o.nowSec);
  const auth = o.signer ? await o.signer(endpoint) : await vapidHeaders(endpoint, vapid, o.nowSec);
  const headers = Object.assign({
    "Content-Encoding": "aes128gcm",
    "Content-Type": "application/octet-stream",
    TTL: String(o.ttl || 3600),
    Urgency: o.urgency || "normal"
  }, auth);
  if (o.topic) headers.Topic = o.topic;
  const res = await fetchImpl(endpoint, { method: "POST", headers, body, redirect: "manual" });
  if (res.status === 404 || res.status === 410) return { ok: false, dead: true, status: res.status };
  if (res.status >= 300 && res.status < 400) return { ok: false, dead: false, status: res.status, reason: "redirect" };
  return { ok: res.ok, dead: false, status: res.status };
}
__name(sendPush, "sendPush");

// src/cron.js
var CLAIM_STALE_MS = 30 * 60 * 1e3;
function payReminderOf(settings) {
  const r = settings && settings.payReminder;
  if (!r || typeof r !== "object" || Array.isArray(r)) return null;
  if (r.on !== true) return null;
  if (typeof r.toParent !== "boolean" || typeof r.toStaff !== "boolean") return null;
  const fromDay = Number(r.fromDay), toDay = Number(r.toDay);
  if (!isFinite(fromDay) || !isFinite(toDay)) return null;
  if (Math.floor(fromDay) !== fromDay || Math.floor(toDay) !== toDay) return null;
  if (fromDay < 1 || toDay > 31 || fromDay > toDay) return null;
  return { on: true, fromDay, toDay, toParent: r.toParent, toStaff: r.toStaff };
}
__name(payReminderOf, "payReminderOf");
function cairoDay(now) {
  const t = Number(now || Date.now());
  const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" });
  return fmt.format(new Date(t));
}
__name(cairoDay, "cairoDay");
function monthOfDay(day) {
  return String(day).slice(0, 7);
}
__name(monthOfDay, "monthOfDay");
function feeOf(student, settings) {
  const own = student && student.fee != null ? Number(student.fee) : null;
  if (own != null && isFinite(own)) return own;
  const d = Number(((settings || {}).subscription || {}).amount || 0);
  return isFinite(d) ? d : 0;
}
__name(feeOf, "feeOf");
function paidThisMonth(student, month) {
  const p = (student && student.payments || {})[month];
  if (p && p.paid) return true;
  return !!(student && student.paid && student.paidAt && monthOfDay(cairoDay(student.paidAt)) === month);
}
__name(paidThisMonth, "paidThisMonth");
function createCron(deps) {
  const openDb = deps.makeDb;
  const push = deps.sendPush;
  const signerFor = deps.makeVapidSigner;
  return {
    async scheduled(event, env, ctx) {
      const now = Number(event && event.scheduledTime) || Date.now();
      const day = cairoDay(now);
      const month = monthOfDay(day);
      const dom = Number(String(day).slice(8, 10));
      let db;
      try {
        db = openDb(env, fetch);
      } catch (e) {
        return { error: "DB_NOT_CONFIGURED" };
      }
      const settings = await db.get("settings");
      const reminder = payReminderOf(settings);
      if (!reminder) return { skipped: "REMINDER_OFF", day };
      if (dom < reminder.fromDay || dom > reminder.toDay) {
        return { skipped: "OUT_OF_WINDOW", day, window: reminder.fromDay + "-" + reminder.toDay };
      }
      const [families, students, requests] = await Promise.all([
        db.get("families"),
        db.get("students"),
        db.get("payRequests")
      ]);
      const late = [];
      for (const phone of Object.keys(families || {})) {
        const fam = families[phone] || {};
        const uids = fam && fam.uid ? await db.get("uids/" + fam.uid) : null;
        const sids = Object.keys(uids || {});
        if (!sids.length) continue;
        const unpaid = [];
        let pending = false;
        for (const sid of sids) {
          const st = students && students[sid];
          if (!st) continue;
          const reqBox = (requests || {})[sid] || {};
          const hasPending = Object.keys(reqBox).some((rid) => reqBox[rid] && reqBox[rid].status === "pending");
          if (hasPending) pending = true;
          if (!paidThisMonth(st, month)) unpaid.push({ sid, name: st.name || "", fee: feeOf(st, settings) });
        }
        if (pending || !unpaid.length) continue;
        late.push({ phone, unpaid });
      }
      const vapid = {
        publicKey: env.VAPID_PUBLIC_KEY,
        privateKey: env.VAPID_PRIVATE_KEY,
        subject: env.VAPID_SUBJECT || "mailto:admin@madrasati.app"
      };
      if (!vapid.publicKey || !vapid.privateKey) return { error: "NO_VAPID", day };
      const signer = signerFor(vapid);
      const sendTo = /* @__PURE__ */ __name(async (scope, sub, payload) => {
        if (!sub || !sub.endpoint) return false;
        try {
          const r = await push(sub, payload, vapid, { topic: payload.tag, ttl: 3600, fetchImpl: fetch, signer, env });
          if (r && r.dead) {
            try {
              await db.del("tokens/" + scope + "/" + sub.tid);
            } catch (e) {
            }
          }
          return !!(r && r.ok);
        } catch (e) {
          return false;
        }
      }, "sendTo");
      let familiesSent = 0, familiesSkipped = 0;
      for (const item of reminder.toParent ? late : []) {
        const key = "notifyLog/late/" + day + "/" + item.phone;
        const log = await db.get(key);
        if (log && log.state === "sent") {
          familiesSkipped++;
          continue;
        }
        if (log && log.state === "claimed" && now - Number(log.at || 0) < CLAIM_STALE_MS) {
          familiesSkipped++;
          continue;
        }
        await db.put(key, { state: "claimed", at: now, count: item.unpaid.length });
        const total = item.unpaid.reduce((n, u) => n + u.fee, 0);
        const knownTotal = total > 0 && item.unpaid.every((u) => Number(u.fee) > 0);
        const names = item.unpaid.map((u) => u.name).filter(Boolean).slice(0, 3).join("\u060C ");
        const prefix = item.unpaid.length > 1 && names ? names + " \u2014 " : "";
        const payload = {
          title: "\u062A\u0630\u0643\u064A\u0631 \u0628\u0633\u062F\u0627\u062F \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643",
          body: prefix + (knownTotal ? "\u0627\u0644\u0645\u0633\u062A\u062D\u0642 " + total + " \u062C.\u0645 \u0644\u0634\u0647\u0631 " + month + "." : "\u0644\u0633\u0647 \u0645\u0633\u062C\u0644\u0646\u0627\u0634 \u0633\u062F\u0627\u062F \u0627\u0634\u062A\u0631\u0627\u0643 \u0634\u0647\u0631 " + month + "."),
          tag: "late-" + item.phone,
          data: { url: "./?go=parent-sub" }
        };
        const fam = families[item.phone] || {};
        const box = fam.uid ? await db.get("tokens/" + fam.uid) : null;
        let ok = false;
        for (const tid of Object.keys(box || {})) {
          const sub = Object.assign({ tid }, box[tid]);
          if (await sendTo(fam.uid, sub, payload)) ok = true;
        }
        await db.put(key, { state: ok ? "sent" : "failed", at: now, count: item.unpaid.length });
        if (ok) familiesSent++;
      }
      let digest = "skipped";
      if (late.length && reminder.toStaff) {
        const dkey = "notifyLog/lateDigest/" + day;
        const dlog = await db.get(dkey);
        const fresh = !dlog || dlog.state !== "sent" && !(dlog.state === "claimed" && now - Number(dlog.at || 0) < CLAIM_STALE_MS);
        if (fresh) {
          await db.put(dkey, { state: "claimed", at: now, families: late.length });
          const names = late.map((f) => f.unpaid[0] && f.unpaid[0].name || f.phone).slice(0, 5).join("\u060C ");
          const payload = {
            title: "\u0645\u062A\u0623\u062E\u0631\u064A\u0646 \u0639\u0646 \u0627\u0644\u0633\u062F\u0627\u062F: " + late.length + " \u0639\u0627\u0626\u0644\u0629",
            body: names + (late.length > 5 ? " \u0648\u063A\u064A\u0631\u0647\u0645" : ""),
            tag: "late-digest",
            data: { url: "./?go=owner-payments" }
          };
          const adminBox = await db.get("tokens/owner");
          let ok = false;
          for (const tid of Object.keys(adminBox || {})) {
            const sub = Object.assign({ tid }, adminBox[tid]);
            if (await sendTo("owner", sub, payload)) ok = true;
          }
          const admins = await db.get("admins");
          for (const uid of Object.keys(admins || {})) {
            if (!admins[uid] || admins[uid].active !== true) continue;
            const box = await db.get("tokens/" + uid);
            for (const tid of Object.keys(box || {})) {
              const sub = Object.assign({ tid }, box[tid]);
              if (await sendTo(uid, sub, payload)) ok = true;
            }
          }
          await db.put(dkey, { state: ok ? "sent" : "failed", at: now, families: late.length });
          digest = ok ? "sent" : "failed";
        } else {
          digest = "already";
        }
      }
      return { day, month, window: reminder.fromDay + "-" + reminder.toDay, toParent: reminder.toParent, toStaff: reminder.toStaff, late: late.length, familiesSent, familiesSkipped, digest };
    }
  };
}
__name(createCron, "createCron");

// src/index.js
var MAX_RECIPIENTS = 10;
function cors(origin) {
  return {
    "Access-Control-Allow-Origin": origin || "null",
    "Access-Control-Allow-Headers": "authorization, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin"
  };
}
__name(cors, "cors");
function json(status, body, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: Object.assign({
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }, cors(origin))
  });
}
__name(json, "json");
function createWorker(deps) {
  const verify = deps.verifyIdToken;
  const openDb = deps.makeDb;
  const push = deps.sendPush;
  return {
    async fetch(request, env) {
      const origin = request.headers.get("Origin") || "";
      const allowed = String(env.ALLOWED_ORIGIN || "").split(",").map((s) => s.trim()).filter(Boolean);
      if (allowed.length && !allowed.includes(origin)) return json(403, { error: "ORIGIN" }, "");
      if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
      const url = new URL(request.url);
      if (request.method !== "POST" || url.pathname !== "/send") return json(404, { error: "NOT_FOUND" }, origin);
      let body;
      try {
        body = await request.json();
      } catch (e) {
        return json(400, { error: "BAD_JSON" }, origin);
      }
      const kind = String(body.kind || "");
      const id = String(body.id || "");
      const skip = Math.max(0, Math.floor(Number(body.skip) || 0));
      if (!KINDS.includes(kind) || !id) return json(400, { error: "BAD_REQUEST" }, origin);
      const authz = request.headers.get("Authorization") || "";
      const token = authz.startsWith("Bearer ") ? authz.slice(7) : "";
      let caller;
      try {
        caller = await verify(token, env.FIREBASE_PROJECT_ID, fetch, deps.keys);
      } catch (e) {
        return json(401, { error: "UNAUTHENTICATED", detail: String(e.message || e) }, origin);
      }
      let db;
      try {
        db = openDb(env, fetch);
      } catch (e) {
        return json(500, { error: "NOT_CONFIGURED" }, origin);
      }
      const cfg = await db.get("config");
      const isOwner = !!(cfg && (cfg.adminUid === caller.uid || cfg.superUid === caller.uid));
      let isStaff = false;
      if (!isOwner) {
        const adm = await db.get("admins/" + caller.uid);
        isStaff = !!(adm && adm.active === true);
      }
      const ctx = await loadEvent(db, kind, id, caller);
      if (!ctx) return json(404, { error: "EVENT_NOT_FOUND" }, origin);
      if (!ctx.authorOk) return json(403, { error: "NOT_AUTHOR" }, origin);
      const isParentAuthor = kind === "chat" && ctx.from === "parent" || kind === "payreq";
      if (!isOwner && !isStaff && !isParentAuthor) return json(403, { error: "NOT_SENDER" }, origin);
      const limiter = makeLimiter(env.PUSH_KV, { perMinute: Number(env.PER_MINUTE_CAP || 30) });
      if (!await limiter.allow(caller.uid)) return json(429, { error: "RATE" }, origin);
      const sendKey = kind + ":" + id + (skip ? "#" + skip : "");
      if (await limiter.alreadySent(sendKey)) return json(200, { ok: true, duplicate: true, sent: 0, next: null }, origin);
      const vapid = {
        publicKey: env.VAPID_PUBLIC_KEY,
        privateKey: env.VAPID_PRIVATE_KEY,
        subject: env.VAPID_SUBJECT || "mailto:admin@madrasati.app"
      };
      if (!vapid.publicKey || !vapid.privateKey) return json(500, { error: "NO_VAPID" }, origin);
      const list = (await recipients(db, kind, ctx)).filter((it) => {
        const s = it.sub || {};
        return s.endpoint && ((s.keys && s.keys.p256dh && s.keys.auth) || String(s.endpoint).startsWith("fcm:"));
      });
      const rawMax = Number(env.MAX_RECIPIENTS);
      const max = Number.isFinite(rawMax) && rawMax > 0 ? rawMax : MAX_RECIPIENTS;
      const total = list.length;
      const chunk = list.slice(skip, skip + max);
      const next = skip + max < total ? skip + max : null;
      const payload = payloadFor(kind, ctx);
      const signer = makeVapidSigner(vapid);
      let sent = 0, dead = 0, failed = 0, failStatus = 0, failErr = "";
      for (const item of chunk) {
        let r;
        try {
          r = await push(item.sub, payload, vapid, { topic: payload.tag, ttl: 3600, fetchImpl: fetch, signer, env });
        } catch (e) {
          failed++; failErr = String(e && e.message || e).slice(0, 120);
          continue;
        }
        if (r.ok) sent++;
        else if (r.dead) {
          dead++;
          try {
            await db.del("tokens/" + item.scope + "/" + item.tid);
          } catch (e) {
          }
        } else { failed++; failStatus = r.status || 0; failErr = String(r.reason || ""); }
      }
      if (sent > 0) await limiter.markSent(sendKey, 86400);
      return json(200, { ok: true, sent, dead, failed, total, next, failStatus, failErr }, origin);
    }
  };
}
__name(createWorker, "createWorker");
var httpWorker = createWorker({ verifyIdToken, makeDb, sendPush });
var cronWorker = createCron({ makeDb, sendPush, makeVapidSigner });
var index_default = {
  fetch: /* @__PURE__ */ __name((request, env, ctx) => httpWorker.fetch(request, env, ctx), "fetch"),
  scheduled: /* @__PURE__ */ __name((event, env, ctx) => cronWorker.scheduled(event, env, ctx), "scheduled")
};
export {
  MAX_RECIPIENTS,
  createWorker,
  index_default as default
};
//# sourceMappingURL=index.js.map
