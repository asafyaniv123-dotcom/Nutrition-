/* The automatic backup's server half, driven end to end against `wrangler dev` with a local R2 and KV.
 * A test RSA key signs the "Apple" and "Google" ID tokens; the worker trusts it only on localhost.
 * Run from push-server/: node test/backup.test.mjs */
import { spawn } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';

function killWrangler(tag, port) {
  if (process.platform !== 'win32') return;
  spawn('powershell', ['-NoProfile', '-Command', "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match '" + tag + "' -or ($_.Name -eq 'workerd.exe' -and $_.CommandLine -match '" + port + "') } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"]);
}
const PORT = 8799, B = `http://127.0.0.1:${PORT}`;
const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const pub = await crypto.subtle.exportKey('jwk', kp.publicKey);
const other = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const b64u = (b) => Buffer.from(b).toString('base64url');
async function jwt(claims, key = kp.privateKey, kid = 'k1') {
  const h = b64u(JSON.stringify({ alg: 'RS256', kid })), p = b64u(JSON.stringify(claims));
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(h + '.' + p));
  return h + '.' + p + '.' + b64u(sig);
}
const now = Math.floor(Date.now() / 1000);
const apple = (sub, extra = {}) => jwt({ iss: 'https://appleid.apple.com', aud: 'com.asafyaniv.betterme', sub, exp: now + 600, ...extra });
const google = (sub) => jwt({ iss: 'https://accounts.google.com', aud: 'test-google-client', sub, exp: now + 600 });

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bkt-'));
fs.writeFileSync(path.join(dir, 'vars'), `BK_TEST_JWKS='${JSON.stringify({ keys: [{ ...pub, kid: 'k1' }] })}'\nAPPLE_AUD=com.asafyaniv.betterme,test-apple-web\nGOOGLE_AUD=test-google-client\n`);
fs.writeFileSync(path.join(dir, 'wrangler.toml'), `name = "bk-test"\nmain = "${path.resolve('src/worker.js').replace(/\\/g, '/')}"\ncompatibility_date = "2026-08-01"\n[[kv_namespaces]]\nbinding = "SUBS"\nid = "local"\n[[r2_buckets]]\nbinding = "BACKUP"\nbucket_name = "local-backup"\n`);
const wr = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['wrangler', 'dev', '--config', path.join(dir, 'wrangler.toml'), '--env-file', path.join(dir, 'vars'), '--port', String(PORT), '--persist-to', path.join(dir, 'state')], { shell: process.platform === 'win32' });
let log = ''; wr.stdout.on('data', (d) => (log += d)); wr.stderr.on('data', (d) => (log += d));
for (let i = 0; i < 120; i++) { await new Promise((r) => setTimeout(r, 500)); try { await fetch(B + '/backup/list'); break; } catch {} }

let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const call = async (method, p, { body, s, raw } = {}) => {
  const r = await fetch(B + p, { method, headers: { ...(s ? { Authorization: 'Bearer ' + s } : {}), ...(body && !raw ? { 'Content-Type': 'application/json' } : {}) }, body: raw ? body : body ? JSON.stringify(body) : undefined });
  const t = r.headers.get('content-type') || '';
  return { status: r.status, j: t.includes('json') ? await r.json() : null, buf: t.includes('json') ? null : new Uint8Array(await r.arrayBuffer()) };
};
try {
  ok((await call('GET', '/backup/list')).status === 401, 'no session: 401');
  ok((await call('POST', '/backup/auth', { body: { provider: 'apple', token: 'x.y.z' } })).status === 401, 'garbage token: 401');
  ok((await call('POST', '/backup/auth', { body: { provider: 'apple', token: await jwt({ iss: 'https://appleid.apple.com', aud: 'com.asafyaniv.betterme', sub: 'a', exp: now + 600 }, other.privateKey) } })).status === 401, 'token signed by another key: 401');
  ok((await call('POST', '/backup/auth', { body: { provider: 'apple', token: await apple('a', { aud: 'someone-else' }) } })).status === 401, 'token for another app: 401');
  ok((await call('POST', '/backup/auth', { body: { provider: 'apple', token: await apple('a', { exp: now - 3600 }) } })).status === 401, 'expired token: 401');
  ok((await call('POST', '/backup/auth', { body: { provider: 'google', token: await jwt({ iss: 'https://appleid.apple.com', aud: 'test-google-client', sub: 'a', exp: now + 600 }) } })).status === 401, 'Google token with Apple issuer: 401');

  const s1 = (await call('POST', '/backup/auth', { body: { provider: 'apple', token: await apple('dana') } })).j;
  ok(s1.ok && s1.session && s1.key && s1.fresh, 'first sign-in: a session, a key, a new account');
  const s2 = (await call('POST', '/backup/auth', { body: { provider: 'apple', token: await apple('dana') } })).j;
  ok(s2.key === s1.key && !s2.fresh && s2.session !== s1.session, 'the new phone signs in: the same key, its own session');
  const blob = new Uint8Array(3 * 1024 * 1024).map((_, i) => i % 251);
  ok((await call('PUT', '/backup/o/v/vabc123', { s: s1.session, body: blob, raw: true })).j.size === blob.length, 'a 3 MB video goes up');
  ok((await call('PUT', '/backup/o/records', { s: s1.session, body: new Uint8Array([1, 2, 3]), raw: true })).j.ok, 'records go up');
  ok((await call('PUT', '/backup/o/dev/records', { s: s1.session, body: new Uint8Array([9]), raw: true })).j.ok, 'dev keeps its own records');
  const got = await call('GET', '/backup/o/v/vabc123', { s: s2.session });
  ok(got.buf && got.buf.length === blob.length && got.buf[1000] === blob[1000], 'the other phone reads the same bytes back');
  const L = (await call('GET', '/backup/list', { s: s2.session })).j.items.map((x) => x.n).sort();
  ok(JSON.stringify(L) === JSON.stringify(['dev/records', 'records', 'v/vabc123']), 'list: ' + JSON.stringify(L));
  ok((await call('PUT', '/backup/o/..%2Fother', { s: s1.session, body: new Uint8Array([1]), raw: true })).status === 400, 'a name outside the pattern: 400');
  ok((await call('PUT', '/backup/o/records', { s: s1.session, body: new Uint8Array(0), raw: true })).status === 400, 'an empty body: 400');

  const g = (await call('POST', '/backup/auth', { body: { provider: 'google', token: await google('dana') } })).j;
  ok(g.key !== s1.key, 'the same subject at Google is a different account');
  ok((await call('GET', '/backup/o/records', { s: g.session })).status === 404, 'and cannot read the Apple account');
  ok((await call('GET', '/backup/list', { s: g.session })).j.items.length === 0, 'its list is empty');

  ok((await call('DELETE', '/backup/session', { s: s2.session })).j.ok && (await call('GET', '/backup/list', { s: s2.session })).status === 401, 'signing out ends that session only');
  ok((await call('GET', '/backup/list', { s: s1.session })).status === 200, 'the first phone is still in');
  ok((await call('DELETE', '/backup/all', { s: s1.session })).j.ok, 'delete everything');
  ok((await call('GET', '/backup/list', { s: s1.session })).status === 401, 'after deleting: signed out');
  const s3 = (await call('POST', '/backup/auth', { body: { provider: 'apple', token: await apple('dana') } })).j;
  ok(s3.fresh && s3.key !== s1.key, 'signing in again starts a new account with a new key');
  ok((await call('GET', '/backup/list', { s: s3.session })).j.items.length === 0, 'with nothing in it');

  const fd = new URLSearchParams({ state: 'dAbc123', id_token: 'h.p.s', user: JSON.stringify({ name: { firstName: 'Dana', lastName: 'L' } }) });
  const ar = await fetch(B + '/backup/apple-return', { method: 'POST', body: fd, redirect: 'manual' });
  const loc = ar.headers.get('location') || '';
  ok(ar.status === 303 && loc.startsWith('https://asafyaniv123-dotcom.github.io/Nutrition-/dev/#'), 'Apple answer goes back to dev: ' + loc.slice(0, 60));
  const fq = new URLSearchParams(loc.split('#')[1]);
  ok(fq.get('id_token') === 'h.p.s' && fq.get('state') === 'dAbc123' && fq.get('name') === 'Dana' && fq.get('p') === 'apple', 'with the token, state and first name in the fragment');
  const ar2 = await fetch(B + '/backup/apple-return', { method: 'POST', body: new URLSearchParams({ state: 'sX', error: 'user_cancelled_authorize' }), redirect: 'manual' });
  const l2 = ar2.headers.get('location') || '';
  ok(/Nutrition-\/#/.test(l2) && new URLSearchParams(l2.split('#')[1]).get('error') === 'user_cancelled_authorize', 'a cancel goes back to the stable copy with the error');
} catch (e) { console.log('ERROR', e.stack); fails++; console.log(log.slice(-2000)); }
console.log(fails + ' FAIL');
wr.kill(); killWrangler(path.basename(dir), PORT);
setTimeout(() => process.exit(fails ? 1 : 0), 500);
