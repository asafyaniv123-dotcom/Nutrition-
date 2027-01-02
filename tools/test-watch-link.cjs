// node tools/test-watch-link.cjs - the ?try=watch link with a person's own data already here: the made-up runs stay out of it, and each
// opening starts from the connect button. Needs: python3 -m http.server 8123 in the repo.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'he-IL' }), p = await c.newPage(); let bad = 0;
  const ok = (n, v) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n); }; p.on('pageerror', (e) => ok('no page error: ' + e.message, 0));
  const U = 'http://localhost:8123/dev/';
  await c.addInitScript(() => { const r = window.localStorage; window.__mine = () => { const o = {}; for (let i = 0; i < r.length; i++) { const k = r.key(i); if (/^dev:/.test(k)) o[k] = r.getItem(k); } return JSON.stringify(o); }; if (!r.getItem('dev:app_onboarded')) { r.setItem('dev:__seeded', '1'); r.setItem('dev:app_onboarded', '1'); r.setItem('dev:greet_name', 'x'); r.setItem('dev:workout_log_own', 'kept'); } });
  let was;
  for (const n of [1, 2]) {
    await p.goto(U + '?try=watch'); if (n === 1) was = await p.evaluate(() => window.__mine());
    await p.waitForSelector('.hk-t .ws-fin', { timeout: 15000 }); await p.waitForTimeout(1200);
    ok(n + ': starts unconnected, nothing covers it', await p.evaluate(() => { const e = document.querySelector('.hk-t .ws-fin'), q = e.getBoundingClientRect(); return /healthConnect/.test(e.getAttribute('onclick')) && e.contains(document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2)); }));
    await p.locator('.hk-t .ws-fin').tap(); await p.waitForTimeout(900);
    ok(n + ': four runs and walks came in', await p.evaluate(() => loadWorkoutLog().filter((e) => e.hk).length === 4));
    ok(n + ': own data untouched', was === await p.evaluate(() => window.__mine()));
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
