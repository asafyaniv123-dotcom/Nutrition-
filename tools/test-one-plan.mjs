// test-one-plan.mjs [url] [shots-dir] - the one subscription and the question before the AI, walked in a browser with a fake
// iPhone shell and store. Serve the repo first: python3 -m http.server 8123 &
// Not covered: the real App Store and RevenueCat, which only a sandbox purchase on a phone can show.
import { createRequire } from 'module';
import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = process.argv[2] || 'http://localhost:8123/dev/index.html', shots = process.argv[3];
const b = await chromium.launch(); let bad = 0;
const ok = (n, v, x) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, v ? '' : JSON.stringify(x)); };
async function open(lang, locale, shell) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const seen = [];
  await c.route((u) => !/localhost/.test(u.host), (r) => { const u = new URL(r.request().url());
    if (!/workers\.dev$/.test(u.host)) return r.abort();
    seen.push(u.pathname); return r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: u.pathname === '/pro' ? JSON.stringify({ ok: true, on: shell !== 'off', pro: false }) : '{"ok":true,"text":"hi"}' }); });
  const p = await c.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript((shell) => { if (!shell) return;
    const pk = (id, price, priceString) => ({ product: { identifier: id, price, priceString, pricePerMonthString: '$5.00', introPrice: { price: 0, periodUnit: 'WEEK', periodNumberOfUnits: 1, cycles: 1 } } });
    window.__active = {};
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: { Purchases: { configure: async () => ({}), getCustomerInfo: async () => ({ customerInfo: { entitlements: { active: window.__active } } }),
      getOfferings: async () => ({ current: { availablePackages: [pk('olimei.pro.yearly', 59.99, '$59.99'), pk('olimei.pro.monthly', 9.99, '$9.99')] } }),
      checkTrialOrIntroductoryPriceEligibility: async (o) => Object.fromEntries(o.productIdentifiers.map((i) => [i, { status: window.__elig || 2 }])),
      purchasePackage: async (o) => { window.__bought = o.aPackage.product.identifier; return { customerInfo: { entitlements: { active: { pro: {} } } } }; } } } }; }, shell);
  await p.goto(url); await p.waitForFunction(() => typeof aicAsk === 'function'); await p.waitForTimeout(900);
  await p.evaluate((l) => { doorSkip(); localStorage.setItem('app_lang', l); }, lang);
  await p.reload(); await p.waitForTimeout(3200);
  await p.evaluate(() => { const d = document.getElementById('door'); if (d) d.remove(); });
  return { p, c, errs, seen };
}
async function plan(lang, locale) {
  const { p, c, errs } = await open(lang, locale, 'on'), T = lang + ' ';
  ok(T + 'nothing opens by itself on launch', !(await p.$('#olp')));
  ok(T + 'the evening is free', await p.evaluate(() => { enterModule('endofday'); rfStart(todayStr(), 1); return !document.getElementById('olp') && _rfView === 'intro'; }));
  await p.evaluate(() => olpAfterDay()); await p.waitForTimeout(500);
  const t = await p.locator('#olp').innerText();
  ok(T + 'after the first evening it is offered, with the free week and both prices', /7|٧/.test(await p.locator('.olp-cta').innerText()) && /20|٢٠/.test(t) && t.includes('$59.99') && t.includes('$9.99') && !/Pro/.test(t), t);
  ok(T + 'the box fits', await p.evaluate(() => { const r = document.querySelector('.olp-box').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && document.querySelector('.olp-box').scrollWidth <= document.querySelector('.olp-box').clientWidth + 1; }));
  if (shots) await p.screenshot({ path: shots + '/plan-' + lang + '.png' });
  await p.evaluate(() => { olpClose(); olpAfterDay(); }); ok(T + 'only the first evening', !(await p.$('#olp')));
  await p.evaluate(() => enterModule('nutrition')); ok(T + 'an area asks', !!(await p.$('#olp')));
  await p.locator('.olp-cta').click(); await p.waitForTimeout(400);
  ok(T + 'buying opens the areas', await p.evaluate(() => window.__bought === 'olimei.pro.yearly' && !olpLocked() && !document.getElementById('olp')));
  await p.evaluate(() => { window.__elig = 1; _olp.rc = 'none'; _olp.offer = null; _olp.free = {}; olpOpen(); }); await p.waitForTimeout(400);
  ok(T + 'no free week is promised to someone who had it', !/7|٧/.test(await p.locator('.olp-cta').innerText()));
  await p.evaluate(() => { olpClose(); olpTake({ entitlements: { active: { base: {} } } }); }); ok(T + 'the old level counts as paid', await p.evaluate(() => olpLevel() === 'pro'));
  await p.evaluate(() => olpClose && olpClose());
  const cap = async (body) => { const u = '**/fitcmd*'; await p.evaluate(() => localStorage.setItem('ai_ok', '1'));
    await p.route(u, (r) => r.fulfill({ status: 429, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body }));
    const x = await p.evaluate(async () => { await fetch(SYNC_SERVER + '/fitcmd?u=1', { method: 'POST', body: '{}' }); return [aiLim('DAY'), _t('נגמר ה־AI של שבוע הניסיון. כל השאר ממשיך לעבוד, וה־AI חוזר כשהמנוי מתחיל.'), _t('נגמר ה־AI של החודש. כל השאר ממשיך לעבוד.')]; }); await p.unroute(u); return x; };
  let x = await cap('{"error":"too many for today","cap":"trial"}'); ok(T + 'the trial’s AI ran out: said so', x[0] === x[1], x);
  x = await cap('{"error":"too many for today","cap":"month"}'); ok(T + 'the month’s AI ran out: said so', x[0] === x[2], x);
  x = await cap('{"error":"too many for today"}'); ok(T + 'the daily limit keeps its own line', x[0] === 'DAY', x);
  ok(T + 'no page errors', !errs.length, errs); await c.close();
}
async function consent(lang, locale) {
  const { p, c, errs, seen } = await open(lang, locale, ''), T = lang + ' ai: ';
  const call = (r) => p.evaluate((r) => { window.__r = undefined; fetch(SYNC_SERVER + '/' + r + '?u=1', { method: 'POST', body: '{}' }).then((x) => { window.__r = x.status; }); }, r);
  const n = () => seen.filter((x) => x !== '/ping' && x !== '/err' && x !== '/pro').length;
  await call('ping'); await p.waitForTimeout(200); ok(T + 'a call with no AI is not asked about', !(await p.$('#aic')));
  await call('coach'); await call('route'); await p.waitForTimeout(300);
  ok(T + 'the first AI call asks once, and nothing has left', (await p.$$('#aic')).length === 1 && n() === 0, seen);
  if (shots) await p.screenshot({ path: shots + '/ai-' + lang + '.png' });
  await p.locator('#aic .rf-ghost').click(); await p.waitForTimeout(300);
  ok(T + 'no: nothing leaves', n() === 0 && (await p.evaluate(() => window.__r)) === 451, seen);
  await call('week'); await p.waitForTimeout(200); ok(T + 'no: the app’s own calls stay silent', !(await p.$('#aic')) && n() === 0);
  await call('coach'); await p.waitForTimeout(200); ok(T + 'no: asking by hand offers it again', !!(await p.$('#aic, #aic-s')));
  await p.locator('#aic .olp-cta, #aic-s .undo-b').click(); await p.waitForTimeout(400); ok(T + 'yes: the waiting call goes through', n() === 1 && (await p.evaluate(() => window.__r)) === 200, seen);
  await call('coach'); await p.waitForTimeout(300); ok(T + 'yes is remembered', !(await p.$('#aic')) && n() === 2);
  await p.evaluate(() => aicSet(false)); await call('coach'); await p.waitForTimeout(200); ok(T + 'switched off in settings, it offers', !!(await p.$('#aic, #aic-s')));
  ok(T + 'no page errors', !errs.length, errs); await c.close();
}
/* every model route the server has is asked about, and gated */
const w = fs.readFileSync('push-server/src/worker.js', 'utf8'), h = fs.readFileSync('dev/index.html', 'utf8');
const gate = [...w.match(/const PRO_ROUTES = \[([\s\S]*?)\];/)[1].matchAll(/'\/(\w+)'/g)].map((m) => m[1]).sort(), ask = [...h.match(/AIC_ROUTES=\[(.*?)\]/)[1].matchAll(/'(\w+)'/g)].map((m) => m[1]).sort();
ok('the server gates exactly the routes the app asks about', gate.join() === ask.join(), { gate, ask });
await Promise.all([plan('he', 'he-IL'), plan('en', 'en-US'), consent('he', 'he-IL'), consent('en', 'en-US')]);
await b.close(); console.log(bad ? bad + ' FAILED' : 'all good'); process.exit(bad ? 1 : 0);
