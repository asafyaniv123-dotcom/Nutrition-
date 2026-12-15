/* /review (src/review.js) driven end to end against `wrangler dev` with a local R2 and KV - and the daily reminder beside it,
 * because the route must not touch it: a subscription is stored through /subscribe and the cron handler is run once, before
 * and after the review traffic. Run from push-server/: node test/review.test.mjs */
import { spawn } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';

function killWrangler(tag, port) {
  if (process.platform !== 'win32') return;
  spawn('powershell', ['-NoProfile', '-Command', "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match '" + tag + "' -or ($_.Name -eq 'workerd.exe' -and $_.CommandLine -match '" + port + "') } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"]);
}
const PORT = 8798, B = `http://127.0.0.1:${PORT}`, KEY = 'test-review-key-0123456789';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rvt-'));
fs.writeFileSync(path.join(dir, 'vars'), `REVIEW_KEY=${KEY}\n`);
fs.writeFileSync(path.join(dir, 'wrangler.toml'), `name = "rv-test"\nmain = "${path.resolve('src/worker.js').replace(/\\/g, '/')}"\ncompatibility_date = "2026-08-01"\n[[kv_namespaces]]\nbinding = "SUBS"\nid = "local"\n[[r2_buckets]]\nbinding = "BACKUP"\nbucket_name = "local-backup"\n[[r2_buckets]]\nbinding = "REVIEW"\nbucket_name = "local-review"\n`);
const wr = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['wrangler', 'dev', '--config', path.join(dir, 'wrangler.toml'), '--env-file', path.join(dir, 'vars'), '--port', String(PORT), '--persist-to', path.join(dir, 'state'), '--test-scheduled'], { shell: process.platform === 'win32' });
let log = ''; wr.stdout.on('data', (d) => (log += d)); wr.stderr.on('data', (d) => (log += d));
for (let i = 0; i < 120; i++) { await new Promise((r) => setTimeout(r, 500)); try { await fetch(B + '/review/list'); break; } catch {} }

let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const H = (h = {}) => ({ redirect: 'manual', ...h });
const auth = { Authorization: 'Bearer ' + KEY };
try {
  /* the reminder, before */
  const sub = { endpoint: 'https://push.example/abc', keys: { p256dh: 'x', auth: 'y' } };
  let r = await fetch(B + '/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subscription: sub, time: '21:30', tz: 'Asia/Jerusalem' }) });
  ok(r.status === 200, '/subscribe still answers: ' + r.status);
  r = await fetch(B + '/__scheduled?cron=*+*+*+*+*');
  ok(r.status === 200, 'the cron handler runs (before): ' + r.status);

  /* no key: the route does not exist */
  for (const [m, p] of [['GET', '/review/list'], ['GET', '/review/p/v1/page.html'], ['POST', '/review/d/v1/gate'], ['PUT', '/review/p/v1/x.html']]) {
    r = await fetch(B + p, H({ method: m, body: m === 'GET' ? undefined : '{}' }));
    ok(r.status === 404, `no key: ${m} ${p} -> 404 (${r.status})`);
  }
  r = await fetch(B + '/review/list', H({ headers: { Authorization: 'Bearer wrong-key-wrong-key-wrong' } }));
  ok(r.status === 404, 'a wrong key -> 404');

  /* the tool uploads a page and a video */
  const html = '<!doctype html><title>t</title><video src="clip.mp4"></video>';
  r = await fetch(B + '/review/p/v1/gate.html', { method: 'PUT', headers: auth, body: html });
  ok(r.status === 200, 'PUT a page with the key');
  const mp4 = new Uint8Array(5000).map((_, i) => i % 251);
  r = await fetch(B + '/review/p/v1/clip.mp4', { method: 'PUT', headers: auth, body: mp4 });
  ok(r.status === 200, 'PUT a video with the key');
  r = await fetch(B + '/review/p/../secret', { method: 'PUT', headers: auth, body: 'x' });
  ok(r.status === 404, 'a path that climbs -> 404');

  /* he opens the link with ?k=: a redirect without it, and a cookie */
  r = await fetch(B + '/review/p/v1/gate.html?k=' + KEY, H());
  const cookie = (r.headers.get('set-cookie') || '').split(';')[0];
  ok(r.status === 303 && r.headers.get('location') === '/review/p/v1/gate.html', 'the link redirects to the same address without the key: ' + r.headers.get('location'));
  ok(/HttpOnly/i.test(r.headers.get('set-cookie') || '') && /Path=\/review/.test(r.headers.get('set-cookie') || ''), 'the cookie is HttpOnly and scoped to /review');
  r = await fetch(B + '/review/p/v1/gate.html', H({ headers: { Cookie: cookie } }));
  ok(r.status === 200 && (await r.text()) === html && /text\/html/.test(r.headers.get('content-type')), 'the page with the cookie');
  ok(/no-store/.test(r.headers.get('cache-control')) && /noindex/.test(r.headers.get('x-robots-tag')), 'private, no-store, noindex');
  r = await fetch(B + '/review/p/v1/clip.mp4', H({ headers: { Cookie: cookie, Range: 'bytes=100-199' } }));
  const part = new Uint8Array(await r.arrayBuffer());
  ok(r.status === 206 && r.headers.get('content-range') === 'bytes 100-199/5000' && part.length === 100 && part[0] === mp4[100], 'Range on the video (Safari): 206 ' + r.headers.get('content-range'));
  r = await fetch(B + '/review/p/v1/clip.mp4', H({ headers: { Cookie: cookie, Range: 'bytes=4990-' } }));
  ok(r.status === 206 && (await r.arrayBuffer()).byteLength === 10, 'an open-ended Range');
  r = await fetch(B + '/review/p/v1/clip.mp4', H({ headers: { Cookie: cookie, Range: 'bytes=6000-' } }));
  ok(r.status === 416, 'a Range past the end -> 416');
  r = await fetch(B + '/review/p/v1/gate.html', { method: 'PUT', headers: { Cookie: cookie }, body: 'overwrite' });
  ok(r.status === 404, 'the cookie alone cannot upload');

  /* his decisions */
  r = await fetch(B + '/review/d/v1/gate', { method: 'POST', headers: { Cookie: cookie, 'Content-Type': 'application/json' }, body: JSON.stringify({ line: 'v1 אושרו: הכול חוץ מ-3 (כיוון)', decisions: { 3: { no: true, tags: ['כיוון'] } } }) });
  const at1 = (await r.json()).at;
  ok(r.status === 200 && at1, 'POST decisions with the cookie');
  await new Promise((res) => setTimeout(res, 20));
  r = await fetch(B + '/review/d/v1/gate', { method: 'POST', headers: { Cookie: cookie, 'Content-Type': 'application/json' }, body: JSON.stringify({ line: 'v1 אושרו: הכול', decisions: {} }) });
  ok(r.status === 200, 'a second tap');
  r = await fetch(B + '/review/d/v1/gate', { headers: auth });
  const d = await r.json();
  ok(r.status === 200 && d.line === 'v1 אושרו: הכול' && d.page === 'v1/gate', 'GET the latest decisions (Hebrew intact): ' + d.line);
  r = await fetch(B + '/review/list?prefix=h/v1/gate/', { headers: auth });
  ok((await r.json()).items.length === 2, 'both versions kept in the history');
  r = await fetch(B + '/review/d/v1/gate', { method: 'POST', headers: { Cookie: cookie, 'Content-Type': 'application/json' }, body: '{"nope":1}' });
  ok(r.status === 400, 'decisions without "decisions" -> 400');
  r = await fetch(B + '/review/d/v1/gate', { method: 'POST', headers: { Cookie: cookie, 'Content-Type': 'application/json' }, body: JSON.stringify({ decisions: { x: 'a'.repeat(70000) } }) });
  ok(r.status === 413, 'oversized decisions -> 413');

  /* the reminder, after */
  r = await fetch(B + '/__scheduled?cron=*+*+*+*+*');
  ok(r.status === 200, 'the cron handler runs (after): ' + r.status);
  ok(!/review\.js|reviewRoute/.test(log.split('\n').filter((l) => /error/i.test(l)).join('\n')), 'no error from the review module in the log');
} catch (e) { console.log('FAIL threw: ' + e.stack); fails++; }
finally { wr.kill(); killWrangler('rvt-', PORT); }
if (fails) console.log(log.slice(-3000));
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
