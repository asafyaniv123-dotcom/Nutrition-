// The morning routine, walked as a person would: node tools/test-morning.mjs [out dir] [--only=0123 4: parts] [--font=<dir with @fontsource assistant woff2>]
// Needs playwright. Serves the repo itself. Checks: setup, each step, the journal, the phone's messages (a stub), every language, a small phone.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright');
const R = path.resolve(import.meta.dirname, '..'), out = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : '/tmp/morning', fd = (process.argv.find((a) => a.startsWith('--font=')) || '').slice(7);
fs.mkdirSync(out, { recursive: true });
const T = { html: 'text/html', js: 'text/javascript', json: 'application/json', png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(R, p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[p.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); });
await new Promise((k) => srv.listen(0, k)); const U = 'http://localhost:' + srv.address().port + '/dev/';
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log((c ? 'PASS ' : 'FAIL ') + m); };
const b = await chromium.launch(), errs = [];
const face = fd ? ['hebrew', 'latin'].map((x) => `@font-face{font-family:Assistant;font-weight:200 800;src:url(data:font/woff2;base64,${fs.readFileSync(`${fd}/assistant-${x}-wght-normal.woff2`).toString('base64')}) format('woff2');unicode-range:${x === 'hebrew' ? 'U+0590-05FF,U+200C-2010,U+20AA,U+FB1D-FB4F' : 'U+0000-00FF,U+2000-206F'}}`).join('') : '';
async function open(go, o = {}) {
  const c = await b.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, deviceScaleFactor: o.s || 1, isMobile: true, hasTouch: true, locale: 'he-IL', timezoneId: 'Asia/Jerusalem', serviceWorkers: 'block' });
  await c.route(/^https:/, (r) => /fonts\.googleapis/.test(r.request().url()) && face ? r.fulfill({ contentType: 'text/css', body: face }) : r.abort());
  if (o.init) await c.addInitScript(o.init);
  const p = await c.newPage(); p.on('pageerror', (e) => errs.push(go + ': ' + e.message)); if (o.clock) await p.clock.install({ time: new Date(o.clock) });
  await p.goto(U + '?try=' + go); await p.waitForSelector('#mrg', { timeout: 8000 }); if (o.clock) await p.clock.runFor(1500); else await p.waitForTimeout(900);
  if (o.s) { await p.addStyleTag({ content: '.dev-badge,#dev-badge{display:none!important}' }); await p.evaluate(() => { greetSetName('אסף'); if (_mrg.steps) mrgOpen(); }); } return p;
}
const fit = (p) => p.evaluate(() => { const m = document.getElementById('mrg'), W = innerWidth; return [m.scrollWidth > W, m.scrollHeight - innerHeight, [...m.querySelectorAll('h1,h2,h3,b,small,em,p,button,select,input,time')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < 4 || r.right > W - 4 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline'); }).map((e) => (e.textContent || e.tagName).slice(0, 24))]; });
const shot = (p, n) => p.screenshot({ path: `${out}/${n}.png` });
const SUN = '2027-01-03T05:00:00Z', S = 2;

async function setup() {
  const p = await open('morningset', { s: S, clock: SUN }); await shot(p, '1-setup');
  ok(!(await p.evaluate(() => mrgCfg().on)), 'off until it is turned on');
  await p.fill('.mrg-tm', '06:45'); await p.locator('.mrg-dy button').nth(5).click(); await p.locator('.mrg-mn').first().selectOption('15'); await p.locator('.mrg-sw').nth(2).click();
  ok(await p.locator('.mrg-mn').count() === 1, 'minutes leave with their switch'); await p.locator('.mrg-go').click();
  const c = await p.evaluate(() => JSON.parse(localStorage.getItem('morning_cfg'))); ok(c.on && c.time === '06:45' && c.days.includes(5) && c.wm === 15 && !c.breath && !(await p.locator('#mrg').count()), 'saved: ' + JSON.stringify(c));
  const row = await p.evaluate(() => { const d = document.createElement('div'); d.innerHTML = mrgSetRow(); return d.textContent; }); ok(/06:45|6:45/.test(row), 'settings row: ' + row);
  await p.evaluate(() => mrgSetup()); await p.locator('.mrg-q').click(); ok(!(await p.evaluate(() => mrgCfg().on)), 'turned off'); await p.context().close();
}
async function flow() {
  const p = await open('morning', { s: S, clock: SUN }); await p.evaluate(() => localStorage.setItem('jrnl_' + todayStr(), 'נכתב קודם'));
  await p.clock.runFor(1500); await shot(p, '3-sleep'); await p.locator('.mrg-fs button').nth(3).click(); await p.clock.runFor(900);
  ok(await p.evaluate(() => mrgLog()[todayStr()].s) === 4 && await p.locator('.mrg-ch').count() === 2, 'sleep kept, then the choice'); ok(/כתיבה[\s\S]*כמו אתמול/.test(await p.locator('.mrg-ch').first().innerText()), 'yesterday first');
  await shot(p, '4-choose'); await p.locator('.mrg-ch').nth(1).click(); await p.clock.runFor(3900); ok(await p.locator('#mrg-say').innerText() === 'לשאוף לאט', 'in'); await p.waitForTimeout(4300); await shot(p, '5-breathe');
  await p.clock.runFor(1000); ok(await p.locator('#mrg-say').innerText() === 'לנשוף לאט', 'out'); await p.clock.fastForward(116000); await p.clock.runFor(700); ok(await p.locator('.mrg-card').count() === 2, 'two minutes end by themselves at the day');
  await shot(p, '7-day'); ok((await p.locator('.mrg-card').first().locator('time').allInnerTexts()).join() === '08:30,10:00,13:00,18:00', 'the schedule in order'); await p.locator('.mrg-go').click(); ok(!(await p.locator('#mrg').count()), 'and out');
  await p.evaluate(() => mrgOpen()); ok(await p.locator('.mrg-fs .on').innerText() === 'טוב', 'the answer is remembered'); await p.locator('.mrg-fs button').nth(3).click(); await p.clock.runFor(900); ok(/כתיבה/.test(await p.locator('.mrg-ch').first().innerText()), 'today does not count as last time');
  await p.locator('.mrg-ch').first().click(); await p.locator('#mrg-tx').pressSequentially('קמתי לפני השעון, וזה כבר משנה את הבוקר.'); await p.clock.fastForward(138000); await p.clock.runFor(400); await shot(p, '6-write');
  const j = () => p.evaluate(() => localStorage.getItem('jrnl_' + todayStr())); ok(await j() === 'נכתב קודם\n\nקמתי לפני השעון, וזה כבר משנה את הבוקר.', 'added under the page: ' + JSON.stringify(await j()));
  await p.clock.fastForward(900000); await p.clock.runFor(400); ok(await p.locator('.mrg-clk').innerText() === '0:00' && await p.locator('#mrg-tx').count() === 1, 'time up, page stays'); await p.fill('#mrg-tx', ''); ok(await j() === 'נכתב קודם', 'erased leaves what was there'); await p.fill('#mrg-tx', 'שורה'); await p.locator('.mrg-go').click();
  await p.locator('.mrg-go').click(); await p.evaluate(() => enterModule('journal')); await p.clock.runFor(800); await p.evaluate(() => mrgOpen()); await p.locator('.mrg-q').click(); await p.locator('.mrg-go').click(); ok(/שורה$/.test(await j()), 'journal open behind does not overwrite'); await p.context().close();
}
async function native() {
  const p = await open('morningset', { clock: SUN, init: () => { window.__n = []; window.Capacitor = { isNativePlatform: () => true, Plugins: { LocalNotifications: { getPending: async () => ({ notifications: [] }), cancel: async () => {}, schedule: async (o) => { window.__n = o.notifications; }, requestPermissions: async () => ({ display: 'granted' }), registerActionTypes: async () => {}, addListener: () => {} } } }; } });
  await p.evaluate(() => { greetSetName('אסף'); weighSave({ on: true, freq: 'daily' }); }); await p.locator('.mrg-go').click(); await p.clock.runFor(1000);
  const n = await p.evaluate(() => window.__n.filter((x) => x.extra.k === 'morning').map((x) => [x.id, x.title, x.body, x.schedule.at.toString().slice(0, 21)])); console.log(n[0], n.length);
  ok(n.length === 9 && n.every((x) => x[1] === 'בוקר טוב, אסף' && / 07:00$/.test(x[3]) && !/Fri|Sat/.test(x[3])), 'two weeks of Sunday to Thursday, 07:00 (this one has passed)');
  ok(await p.evaluate(() => window.__n.filter((x) => x.extra.k === 'weigh').every((x) => (x.title === 'שקילת בוקר') === [0, 1, 2, 3, 4].includes(x.schedule.at.getDay()))), 'good morning is said once');
  await p.evaluate(() => remNativeAct('tap', { extra: { k: 'morning', at: Date.now() - 6e5 } })); ok(await p.locator('.mrg-fs').count() === 1, 'pressing it opens the morning'); await p.evaluate(() => { mrgDown(); remNativeAct('tap', { extra: { k: 'morning', at: Date.now() - 9 * 36e5 } }); }); ok(!(await p.locator('#mrg').count()), 'pressed in the evening: home');
  for (const [o, want] of [[{ sleep: false }, 'pick,day'], [{ sleep: false, write: false, breath: false }, 'day'], [{ plan: false }, 'sleep,pick'], [{ sleep: false, write: false, breath: false, plan: false }, 'day']]) { const r = await p.evaluate((o) => { localStorage.setItem('morning_cfg', JSON.stringify(o)); mrgOpen(); return [_mrg.steps.join(), document.querySelector('#mrg h1').textContent]; }, o); ok(r[0] === want && r[1] === 'בוקר טוב, אסף', JSON.stringify(o) + ' ' + r); }
  await p.context().close();
}
async function langs(w, h, list) {
  const p = await open('morningset', { w, h });
  for (const l of list) {
    if (l !== 'he') { await p.evaluate((l) => new Promise((k) => { langApply(l); langLoad(l, () => { langRepaint(); k(); }); }), l); await p.waitForTimeout(250); }
    const r = {}; if (await p.evaluate(() => innerWidth) !== w) r.wide = [1, 0, []]; const at = async (n, f) => { await p.evaluate(f); const x = await fit(p); if (x[0] || x[2].length) r[n] = x; if (['de', 'ar', 'ja', 'he'].includes(l)) await shot(p, `l-${w}-${l}-${n}`); };
    await at('set', () => { localStorage.removeItem('morning_cfg'); mrgSetup(); }); await at('sleep', () => mrgOpen()); await at('pick', () => mrgNext()); await at('breathe', () => mrgBreathe()); await p.waitForTimeout(200); await at('write', () => mrgWrite()); await at('day', () => mrgNext());
    const he = l === 'he' ? '' : await p.evaluate(() => { let o = ''; mrgSetup(); o += document.getElementById('mrg').innerText; mrgOpen(); o += document.getElementById('mrg').innerText; mrgNext(); o += document.getElementById('mrg').innerText; return (o.match(/[א-ת]+/g) || []).join(); }); ok(!Object.keys(r).length && !he, `${l} ${w}: ${JSON.stringify(r)} ${he}`);
  }
  await p.context().close();
}
const all = ['he', 'en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const want = (process.argv.find((a) => a.startsWith('--only=')) || '--only=').slice(7);
await Promise.all([setup, flow, native, () => langs(390, 844, all), () => langs(375, 667, all)].filter((f, i) => !want || want.includes(i)).map((f) => f().catch((e) => ok(false, String(e).slice(0, 400)))));
ok(!errs.length, 'no page errors ' + errs.slice(0, 3)); await b.close(); srv.close(); console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0);
