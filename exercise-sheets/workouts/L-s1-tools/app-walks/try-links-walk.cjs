// node try-links-walk.cjs <site root url> <out dir> - every ?try= link: an empty browser, a browser with a profile, and stable (28 Dec).
const { chromium, devices } = require('playwright'); const [root, out] = process.argv.slice(2); require('fs').mkdirSync(out, { recursive: true });
const D = root + 'dev/', S = ['home', 'endofday', 'remember', 'vlog', 'nutrition', 'recipes', 'profile', 'fitness', 'workout', 'timer', 'treadmill', 'weights', 'history', 'steps', 'plan', 'day', 'week', 'summary', 'journal', 'people', 'hobbies', 'insights', 'closet', 'me'];
let fails = 0; const ok = (c, m) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + m); };
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const ctx = async (init) => { const c = await b.newContext({ ...devices['iPhone 13'], locale: 'en-US', timezoneId: 'Asia/Jerusalem', serviceWorkers: 'block' }); await c.route(/^https:/, (r) => r.abort()); if (init) await c.addInitScript(init); return c; };
  const look = (p) => p.evaluate(() => ({ over: ['door', 'splash', 'as-ov', 'tour', 'prg'].filter((i) => document.getElementById(i)).join(), lang: document.documentElement.lang + '/' + document.documentElement.dir, mod: currentModule, wide: document.documentElement.scrollWidth - innerWidth, keys: (() => { const r = {}; for (const k of Object.keys(window.__raw || {})) r[k] = 1; return r; })() }));
  const one = async (s) => {   // an empty browser each time, as his is
    const c = await ctx(), p = await c.newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e)));
    const t = Date.now(); await p.goto(D + '?try=' + s); await p.waitForTimeout(3600);
    const r = await look(p); ok(!r.over && r.lang === 'he/rtl' && r.wide <= 0 && !errs.length, `${s}: ${JSON.stringify([r.over, r.lang, r.mod, r.wide])} ${errs}`);
    await p.screenshot({ path: `${out}/${s}.png` }); await c.close();
  };
  const q = [...S]; await Promise.all([0, 1, 2].map(async () => { while (q.length) await one(q.shift()); }));
  { // a refresh comes back; the store is its own; the plain dev address still starts at the door; then a try link leaves that profile alone
    const c = await ctx(), p = await c.newPage(); await p.goto(D + '?try=remember'); await p.waitForTimeout(1500);
    const vals = () => p.evaluate(() => { const f = document.createElement('iframe'); document.body.appendChild(f); const l = f.contentWindow.localStorage, o = {}; for (let i = 0; i < l.length; i++) o[l.key(i)] = l.getItem(l.key(i)); f.remove(); return o; });
    ok(Object.keys(await vals()).every((k) => k.startsWith('try:')), 'the sample writes only under its own prefix');
    await p.fill('#rfm-in', 'רגע לבדיקה'); await p.locator('.rfm-add .rfm-b').click(); await p.reload(); await p.waitForTimeout(1500);
    ok((await p.locator('#rfm').innerText()).includes('רגע לבדיקה'), 'a refresh returns to the screen, with what was written');
    await p.goto(D); await p.waitForTimeout(1500); ok(await p.locator('#door').count() === 1 && !(await p.evaluate(() => Object.keys(localStorage).join() + localStorage.length)).includes('try:'), 'the plain dev address still opens the door, without the sample');
    ok(!Object.keys(await vals()).some((k) => k.startsWith('dev:try:')), 'the sample is not copied into dev');
    await c.close();
  }
  { // a profile that exists
    const c = await ctx(() => { if (localStorage.getItem('dev:app_onboarded')) return; for (const [k, v] of [['dev:__seeded', '1'], ['dev:app_onboarded', '1'], ['dev:app_lang', 'he'], ['dev:greet_name', 'בדיקה']]) localStorage.setItem(k, v); });
    const p = await c.newPage(); await p.goto(D + '?try=endofday'); await p.waitForTimeout(1500); const r = await look(p);
    const st = await p.evaluate(() => { const f = document.createElement('iframe'); document.body.appendChild(f); const l = f.contentWindow.localStorage; let t = 0, s = 0; for (let i = 0; i < l.length; i++) { if (/^try:/.test(l.key(i))) t++; if (/^dev:sum_\d|^dev:day_/.test(l.key(i))) s++; } return [t, s, localStorage.getItem('greet_name'), location.search]; });
    ok(!r.over && r.mod === 'endofday' && st[0] === 0 && st[1] === 0 && st[2] === 'בדיקה' && st[3] === '', 'an existing profile is used and nothing is added: ' + JSON.stringify([r.over, r.mod, st])); await c.close();
  }
  if (process.argv[4]) { // the same file served outside /dev/ must ignore it
    const c = await ctx(), p = await c.newPage(); await p.goto(process.argv[4] + '?try=endofday'); await p.waitForTimeout(4200);
    ok(await p.evaluate(() => !window.__TRY__ && !!document.getElementById('door') && currentModule !== 'endofday'), 'outside dev the link does nothing'); await c.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
