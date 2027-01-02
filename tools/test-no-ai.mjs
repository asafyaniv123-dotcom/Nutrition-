// test-no-ai.mjs [url] [shots-dir] - the app with the AI switched off: food by search, barcode result and own values, a home sentence to each
// place, planning by hand, the switch both ways; nothing may reach the AI. LANGS=he,en… Serve the repo first: python3 -m http.server 8123 &
// Not covered: a real phone, a real camera.
import { createRequire } from 'module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = process.argv[2] || 'http://localhost:8123/dev/index.html', shots = process.argv[3];
if (shots) fs.mkdirSync(shots, { recursive: true });
const b = await chromium.launch(); let bad = 0;
const ok = (n, v, x) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, v ? '' : JSON.stringify(x)); };
const PLAIN = /^\/(off|ping|err|health|pro)$/; // food and barcode tables, counters, errors: no AI behind them
for (const lang of (process.env.LANGS || 'he,en,ar,de').split(',')) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: shots ? 3 : 1, locale: lang, timezoneId: 'Asia/Jerusalem', isMobile: true, hasTouch: true, serviceWorkers: 'block' }), seen = [];
  await c.route((u) => !/localhost/.test(u.host), (r) => { const u = new URL(r.request().url());
    if (shots && /^fonts\.g/.test(u.host)) return r.continue();
    if (/openfoodfacts/.test(u.host) && /729000/.test(u.pathname)) return r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: JSON.stringify({ status: 1, product: { product_name: 'Test bar', nutriments: { 'energy-kcal_100g': 400, proteins_100g: 20, carbohydrates_100g: 40, fat_100g: 10 } } }) });
    if (!/workers\.dev$/.test(u.host)) return r.abort();
    seen.push(u.pathname); return r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{}' }); });
  const p = await c.newPage(), errs = [], T = lang + ': '; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url + '?try=home'); await p.waitForFunction(() => typeof aicOff === 'function'); await p.waitForTimeout(3500);
  await p.evaluate((l) => { localStorage.setItem('ai_ok', '0'); localStorage.setItem('privacy_ok', '1'); aicPaint(); const d = document.getElementById('door'); if (d) d.remove(); if (appLang() !== l) langSet(l); }, lang); await p.waitForTimeout(1500);
  await p.evaluate(() => { document.querySelectorAll('body > *').forEach((e) => { if (/^DEV/.test(e.textContent.trim()) && e.textContent.length < 40) e.remove(); }); document.body.classList.remove('mod-door'); });
  ok(T + 'in its language', await p.evaluate((l) => appLang() === l && (l === 'he' || _t('מה אכלת?') !== 'מה אכלת?'), lang));
  const shot = async (n) => { const g = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(T + n + ' nothing sideways', g <= 0, g); if (shots) { await p.waitForTimeout(600); await p.screenshot({ path: shots + '/' + lang + '-' + n + '.png' }); } };
  const last = () => p.evaluate(() => { const m = loadDay(curDate).meals; return m[m.length - 1]; });
  // the menu
  await p.evaluate(() => openAreas()); await p.waitForTimeout(600); await p.locator('#areas-list .aio-row').scrollIntoViewIfNeeded(); await shot('1-menu');
  await p.locator('#areas-list .aio-row').click(); await p.waitForTimeout(400); await shot('2-off');
  await p.locator('#settings-view [role=switch]').click(); await p.waitForTimeout(300); ok(T + 'switched on', await p.evaluate(() => aicOk() && !document.body.classList.contains('ai-off'))); await shot('3-on');
  await p.locator('#settings-view .aio-t').click(); await p.waitForTimeout(300); ok(T + 'the text opens', await p.evaluate(() => /Anthropic/.test(document.getElementById('settings-view').textContent))); await shot('3b-text');
  await p.locator('#areas-gear').click(); await p.waitForTimeout(200); await p.locator('#settings-view [role=switch]').click(); ok(T + 'switched off', await p.evaluate(() => aicOff() && document.body.classList.contains('ai-off')));
  await p.locator('#areas-gear').click(); ok(T + 'back to the menu', await p.evaluate(() => !drawerIsSettings())); await p.evaluate(() => closeAreas()); await p.waitForTimeout(500);
  // food
  const q = { he: 'חזה עוף', en: 'chicken', ar: 'chicken', de: 'chicken' }[lang] || 'chicken';
  await p.evaluate(() => enterModule('nutrition')); await p.waitForTimeout(900); ok(T + 'search instead of the chat', await p.evaluate(() => !!document.getElementById('nf') && !document.querySelector('.co-bar')));
  await p.locator('#nf-q').fill(q); await p.waitForTimeout(2500); let n = await p.locator('.nf-r').count(); ok(T + 'finds food', n > 0, n); await p.locator('#nf').scrollIntoViewIfNeeded(); await shot('4-food');
  if (n) { await p.locator('.nf-r').first().click(); await p.waitForTimeout(600); await p.locator('.nf-s button').first().click(); await shot('5-amount'); await p.locator('.nf .nf-c').last().locator('button').nth(2).click(); await p.locator('.nf-go').click(); await p.waitForTimeout(400); const m = await last(); ok(T + 'logged', m && m.kcal > 0 && m.kind === 'dinner' && m.amount, m); }
  await p.locator('.nf-b button').nth(1).click(); await p.locator('.nf-go').click(); ok(T + 'own values: a name is needed', (await p.evaluate(() => document.activeElement.id)) === 'nf-on');
  await p.locator('#nf-on').fill('Soup "x" <b>'); await p.locator('#nf-ok').fill('210'); await p.locator('#nf-op').fill('8'); await p.locator('.nf .nf-c button').nth(1).click(); await shot('5b-own'); await p.locator('.nf-go').click(); await p.waitForTimeout(400); let m = await last(); ok(T + 'own values logged', m && m.kcal === 210 && m.p === 8 && m.kind === 'lunch', m);
  await p.locator('.nf-b button').first().click(); await p.locator('#scan-code').fill('7290001234567'); await p.locator('.scan-go').click(); await p.waitForTimeout(900); await p.locator('.nf-go').click(); await p.waitForTimeout(400); m = await last(); ok(T + 'barcode logged', m && m.name === 'Test bar' && m.kcal === 400 && m.p === 20, m);
  await p.evaluate(() => kindToChat('snack')); await p.waitForTimeout(500); ok(T + 'a meal pressed opens the search for it', await p.evaluate(() => document.activeElement.id === 'nf-q' && addKind() === 'snack'));
  await p.evaluate(() => { beemHelpOpen(); }); await p.waitForTimeout(700); ok(T + 'Mip shows the area', await p.evaluate(() => !!document.getElementById('tour'))); await shot('8-tour'); await p.evaluate(() => { const t = document.getElementById('tour'); if (t) t.remove(); });
  // home
  const say = { he: 'לקנות מתנה לאמא', en: 'Buy a gift for mom', ar: 'شراء هدية لأمي', de: 'Geschenk für Mama kaufen' }[lang] || 'Buy a gift';
  const home = async () => { await p.evaluate(() => { goHome(); hcmdReset(); }); await p.waitForTimeout(700); await p.locator('#hcmd-in').fill(say); await p.evaluate(() => hcmdGo()); await p.waitForTimeout(500); };
  await home(); await shot('6-home'); await p.locator('.aio-w .aio-row').first().click(); await p.waitForTimeout(300); await p.locator('.nf .nf-c button').nth(1).click(); await p.locator('.nf-s button').first().click(); await shot('7-when');
  await p.locator('.nf-go').click(); await p.waitForTimeout(500); ok(T + 'home task is tomorrow', await p.evaluate((s) => Array.from({ length: localStorage.length }, (_, i) => localStorage.getItem(localStorage.key(i))).join().includes(s), say)); await shot('7b-saved');
  await home(); await p.locator('.aio-w .aio-row').nth(1).click(); await p.waitForTimeout(400); ok(T + 'moment saved', await p.evaluate(() => !!_hcmd.done)); 
  await home(); await p.locator('.aio-w .aio-row').nth(2).click(); await p.waitForTimeout(1200); ok(T + 'to food, with the words', (await p.locator('#nf-q').inputValue()) === say);
  // planning
  await p.evaluate(() => { goHome(); enterModule('planning'); }); await p.waitForTimeout(1200); await p.evaluate(() => { const g = document.getElementById('gc-sheet'); if (g) g.remove(); }); const ps = await p.locator('#psay-in').count();
  if (ps) { await p.locator('#psay-in').fill(say + ' 2'); await p.evaluate(() => psayGo()); await p.waitForTimeout(400); await p.locator('#psay .nf').scrollIntoViewIfNeeded(); await shot('9-plan'); await p.locator('#psay .aio-t').first().click(); await p.locator('#psay .aio-t').first().click(); await p.locator('#psay .nf-go').click(); await p.waitForTimeout(500); ok(T + 'planning saved', await p.evaluate((s) => Array.from({ length: localStorage.length }, (_, i) => localStorage.getItem(localStorage.key(i))).join().includes(s), say + ' 2')); await shot('9b-saved'); } else ok(T + 'planning line is there', false);
  for (const mod of ['fitness', 'closet', 'people', 'endofday']) { await p.evaluate((x) => { goHome(); enterModule(x); }, mod); await p.waitForTimeout(700); await shot('z-' + mod); }
  ok(T + 'nothing sent to the AI', !seen.some((x) => !PLAIN.test(x)), seen); console.log('   server calls:', [...new Set(seen)].join(' ') || 'none'); ok(T + 'no errors', !errs.length, errs); await c.close();
}
await b.close(); console.log(bad ? bad + ' failed' : 'all good'); process.exit(bad ? 1 : 0);
