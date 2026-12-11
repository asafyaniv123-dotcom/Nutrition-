/* backup-r2-accounts: signing in no longer depends on KV (11 Dec; Asaf: "this must never happen again - my
 * tests must not stop people signing in. a serious fault"). The accounts and sessions lived in KV, whose
 * free plan allows 1,000 writes a day SHARED with every counter in the worker; my test calls spent them and
 * sign-in failed. They now live in R2, beside the backups themselves: its own allowance (a million writes a
 * month free), which no counter touches. Records sit under "_acct/", which no user prefix can reach (a user
 * prefix is 24 hex digits and a slash, and object names are checked against NAME).
 * Existing accounts and sessions are still in KV: read there when R2 has nothing, and copied across on that
 * read, so nobody is signed out and nobody gets a second, empty account. R2 has no expiry, so a session
 * carries its own (exp) and is checked on read.
 * Run: node tools/patches/backup-r2-accounts.mjs [file] [--reverse]   (file defaults to push-server/src/backup.js)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'push-server/src/backup.js';
const PAIRS = [
  [`async function sessionUser(req, env) {
  const m = /^Bearer ([A-Za-z0-9+/=_-]{20,})$/.exec(req.headers.get('Authorization') || '');
  if (!m) return null;
  const sk = 'bk:s:' + (await sha(m[1]));
  const s = await env.SUBS.get(sk, 'json');
  if (!s) return null;
  const u = await env.SUBS.get(s.u, 'json');`,
   `/* Accounts and sessions, in R2 under _acct/ (11 Dec): KV's daily writes are shared with every counter in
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
  const u = await recGet(env, s.u);`],
  [`    let u = await env.SUBS.get(kvKey, 'json'), fresh = false;
    if (!u) { u = { id: hex(rand(12)), key: b64(rand(32)), at: Date.now() }; fresh = true; await env.SUBS.put(kvKey, JSON.stringify(u)); }
    const token = b64(rand(32)).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, '');
    await env.SUBS.put('bk:s:' + (await sha(token)), JSON.stringify({ u: kvKey, id: u.id }), { expirationTtl: SESSION_TTL });`,
   `    let u = await recGet(env, kvKey), fresh = false;
    if (!u) { u = { id: hex(rand(12)), key: b64(rand(32)), at: Date.now() }; fresh = true; await recPut(env, kvKey, u); }
    const token = b64(rand(32)).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, '');
    await recPut(env, 'bk:s:' + (await sha(token)), { u: kvKey, id: u.id, exp: Date.now() + SESSION_TTL * 1000 });`],
  [`  if (p === '/backup/session' && req.method === 'DELETE') { await env.SUBS.delete(u.sk); return out({ ok: true }); }`,
   `  if (p === '/backup/session' && req.method === 'DELETE') { await recDel(env, u.sk); return out({ ok: true }); }`],
  [`    await env.SUBS.delete(u.kvKey);
    await env.SUBS.delete(u.sk);
    return out({ ok: true });`,
   `    await recDel(env, u.kvKey);
    await recDel(env, u.sk);
    return out({ ok: true });`],
];
let s = fs.readFileSync(file, 'utf8');
const list = rev ? PAIRS.map(([a, b]) => [b, a]).reverse() : PAIRS;
for (const [from, to] of list) {
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor found ' + n + ' times:\n' + from.slice(0, 300)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + list.length + ' pairs to ' + file);
