/* ── /backup: THE AUTOMATIC BACKUP (29 Nov) ──
   Until now everything a person wrote lived in one browser on one phone. A new phone, a deleted app, or
   moving from the Safari install to the App Store build - a different store - and the year was gone,
   unless she had exported by hand. This keeps a copy.

   WHAT IS STORED: blobs the PHONE has already encrypted (AES-GCM, see the app's bkAuto*). The server
   never sees a meal, a summary or a photo, only ciphertext and its size:
     records       every record the app keeps, one blob, replaced whenever it changes
     p/<key>       one photo, written once
     v/<key>       one daily video, written once
   and the same under dev/ for the dev copy, so a sandbox can never be restored over the real thing.

   WHO: a person is their Apple or Google sign-in (Asaf, 29 Nov: the simplest for her, and Apple requires
   Sign in with Apple wherever Google is offered). The ID token is verified here against the provider's
   published keys; the account is provider + subject. The account's encryption key is made here and kept
   here, in KV, and handed to the phone after sign-in - which is what lets a NEW phone read the backup.
   The trade, said plainly in the decision: we hold the key, so this is protection against losing the
   phone, not against us. R2 holds only ciphertext; the key is in a different store.

   DELETING: DELETE /backup/all removes every object, the key and the sessions - an account that can be
   created in the app must be deletable in the app (App Store 5.1.1(v)).

   Bindings: BACKUP (R2), SUBS (KV, already here). Settings: APPLE_AUD, GOOGLE_AUD - comma-separated
   client ids; a provider without one answers 503, so nothing works half-configured. */

const JWKS = {
  apple: 'https://appleid.apple.com/auth/keys',
  google: 'https://www.googleapis.com/oauth2/v3/certs',
};
const ISS = {
  apple: ['https://appleid.apple.com'],
  google: ['https://accounts.google.com', 'accounts.google.com'],
};
const SESSION_TTL = 60 * 60 * 24 * 400;          // a year and a bit; every use renews it
const MAX_OBJECT = 60 * 1024 * 1024;              // a 30-second video is a few MB; this is a ceiling, not a size
const NAME = /^(dev\/)?(records|[pv]\/[A-Za-z0-9_-]{1,48})$/;
const BK_CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};
const out = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...BK_CORS, 'Content-Type': 'application/json' } });

const enc = new TextEncoder();
const b64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const rand = (n) => crypto.getRandomValues(new Uint8Array(n));
const b64 = (bytes) => btoa(String.fromCharCode(...bytes));
const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));

/* The provider's signing keys. A local test (wrangler dev on localhost, BK_TEST_JWKS set in .dev.vars)
   brings its own; the host check means a stray setting in production cannot open a back door. */
const _jwks = {};
async function keysFor(provider, env, host) {
  if (env.BK_TEST_JWKS && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) return JSON.parse(env.BK_TEST_JWKS).keys;
  const c = _jwks[provider];
  if (c && c.at > Date.now() - 3600e3) return c.keys;
  const r = await fetch(JWKS[provider]);
  if (!r.ok) throw new Error('jwks ' + r.status);
  const keys = (await r.json()).keys || [];
  _jwks[provider] = { at: Date.now(), keys };
  return keys;
}

/* An ID token, checked: signature (RS256 against the provider's key of that kid), issuer, audience
   (one of OUR client ids), and expiry. Returns the subject, or null. */
export async function verifyIdToken(provider, token, env, host) {
  const aud = String(env[provider === 'apple' ? 'APPLE_AUD' : 'GOOGLE_AUD'] || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!aud.length) return { error: 'not configured', status: 503 };
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;
  let h, p;
  try { h = JSON.parse(new TextDecoder().decode(b64u(parts[0]))); p = JSON.parse(new TextDecoder().decode(b64u(parts[1]))); } catch { return null; }
  if (h.alg !== 'RS256') return null;
  const jwk = (await keysFor(provider, env, host)).find((k) => k.kid === h.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true },
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(parts[2]), enc.encode(parts[0] + '.' + parts[1]));
  if (!ok) return null;
  const now = Math.floor(Date.now() / 1000);
  if (!ISS[provider].includes(p.iss)) return null;
  if (![].concat(p.aud).some((a) => aud.includes(a))) return null;
  if (!(p.exp > now - 60) || !p.sub) return null;
  return { sub: String(p.sub) };
}

/* Accounts and sessions, in R2 under _acct/ (11 Dec): KV's daily writes are shared with every counter in
   the worker, and once they ran out nobody could sign in. A record still only in KV is read there and copied. */
const AK = (k) => '_acct/' + k;
async function recGet(env, k) {
  const o = await env.BACKUP.get(AK(k));
  if (o) { try { return await o.json(); } catch { return null; } }
  const v = await env.SUBS.get(k, 'json');
  if (v) { try { await env.BACKUP.put(AK(k), JSON.stringify(v)); } catch {} }
  return v;
}
const recPut = (env, k, v) => env.BACKUP.put(AK(k), JSON.stringify(v));
async function recDel(env, k) { await env.BACKUP.delete(AK(k)); try { await env.SUBS.delete(k); } catch {} }

async function sessionUser(req, env) {
  const m = /^Bearer ([A-Za-z0-9+/=_-]{20,})$/.exec(req.headers.get('Authorization') || '');
  if (!m) return null;
  const sk = 'bk:s:' + (await sha(m[1]));
  const s = await recGet(env, sk);
  if (!s || (s.exp && s.exp < Date.now())) return null;
  const u = await recGet(env, s.u);
  /* an account deleted and made again has a new id and a new key: a session from before must not reach it */
  if (!u || (s.id && s.id !== u.id)) return null;
  return { ...u, kvKey: s.u, sk };
}

export async function backupRoute(req, env, url) {
  const p = url.pathname;
  if (!p.startsWith('/backup/')) return null;
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: BK_CORS });

  /* POST /backup/apple-return: Sign in with Apple on the web, asked for the name, can only answer by a
     form POST to a server. This hands the answer straight back to the app in the URL's fragment, which
     never reaches a server log. Only to our own two copies: the state's first letter says which. */
  if (p === '/backup/apple-return' && req.method === 'POST') {
    let f; try { f = await req.formData(); } catch { return out({ error: 'bad form' }, 400); }
    const st = String(f.get('state') || '');
    const q = new URLSearchParams({ p: 'apple', state: st });
    const t = f.get('id_token'), e = f.get('error');
    if (t) q.set('id_token', String(t));
    if (e) q.set('error', String(e));
    try { const n = JSON.parse(String(f.get('user') || '{}')).name; if (n && n.firstName) q.set('name', String(n.firstName).slice(0, 24)); } catch {}
    const base = 'https://asafyaniv123-dotcom.github.io/Nutrition-/' + (st[0] === 'd' ? 'dev/' : '');
    return new Response(null, { status: 303, headers: { Location: base + '#' + q.toString(), 'Cache-Control': 'no-store' } });
  }
  if (!env.BACKUP) return out({ error: 'storage not set up' }, 503);

  /* POST /backup/auth {provider, token} -> {session, key}: sign in, creating the account the first time */
  if (p === '/backup/auth' && req.method === 'POST') {
    let b; try { b = await req.json(); } catch { return out({ error: 'bad json' }, 400); }
    if (b.provider !== 'apple' && b.provider !== 'google') return out({ error: 'bad provider' }, 400);
    const v = await verifyIdToken(b.provider, b.token, env, url.host);
    if (v && v.error) return out({ error: v.error }, v.status);
    if (!v) return out({ error: 'bad token' }, 401);
    const kvKey = 'bk:u:' + b.provider + ':' + (await sha(v.sub));
    let u = await recGet(env, kvKey), fresh = false;
    if (!u) { u = { id: hex(rand(12)), key: b64(rand(32)), at: Date.now() }; fresh = true; await recPut(env, kvKey, u); }
    const token = b64(rand(32)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    await recPut(env, 'bk:s:' + (await sha(token)), { u: kvKey, id: u.id, exp: Date.now() + SESSION_TTL * 1000 });
    return out({ ok: true, session: token, key: u.key, fresh });
  }

  const u = await sessionUser(req, env);
  if (!u) return out({ error: 'signed out' }, 401);
  const prefix = u.id + '/';

  /* GET /backup/list -> [{n, size, at}] */
  if (p === '/backup/list' && req.method === 'GET') {
    const items = []; let cursor;
    do {
      const r = await env.BACKUP.list({ prefix, cursor, limit: 1000 });
      for (const o of r.objects) items.push({ n: o.key.slice(prefix.length), size: o.size, at: o.uploaded.getTime() });
      cursor = r.truncated ? r.cursor : null;
    } while (cursor);
    return out({ ok: true, items });
  }

  /* /backup/o/<name>: PUT the ciphertext, GET it back, DELETE it */
  if (p.startsWith('/backup/o/')) {
    const name = decodeURIComponent(p.slice('/backup/o/'.length));
    if (!NAME.test(name)) return out({ error: 'bad name' }, 400);
    if (req.method === 'PUT') {
      const len = +req.headers.get('Content-Length') || 0;
      if (len > MAX_OBJECT) return out({ error: 'too large' }, 413);
      const body = await req.arrayBuffer();
      if (!body.byteLength || body.byteLength > MAX_OBJECT) return out({ error: 'bad size' }, 400);
      await env.BACKUP.put(prefix + name, body);
      return out({ ok: true, size: body.byteLength });
    }
    if (req.method === 'GET') {
      const o = await env.BACKUP.get(prefix + name);
      if (!o) return out({ error: 'none' }, 404);
      return new Response(o.body, { headers: { ...BK_CORS, 'Content-Type': 'application/octet-stream' } });
    }
    if (req.method === 'DELETE') { await env.BACKUP.delete(prefix + name); return out({ ok: true }); }
  }

  /* DELETE /backup/session: sign out on this phone. The backup stays. */
  if (p === '/backup/session' && req.method === 'DELETE') { await recDel(env, u.sk); return out({ ok: true }); }

  /* DELETE /backup/all: the account and everything in it */
  if (p === '/backup/all' && req.method === 'DELETE') {
    let cursor;
    do {
      const r = await env.BACKUP.list({ prefix, cursor, limit: 1000 });
      if (r.objects.length) await env.BACKUP.delete(r.objects.map((o) => o.key));
      cursor = r.truncated ? r.cursor : null;
    } while (cursor);
    await recDel(env, u.kvKey);
    await recDel(env, u.sk);
    return out({ ok: true });
  }

  return out({ error: 'not found' }, 404);
}
