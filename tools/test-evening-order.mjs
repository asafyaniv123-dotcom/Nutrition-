// test-evening-order.mjs [url] [shots-dir] - the evening opens with "הרגע הכי טוב" and then the same questions as the
// stable app, on a full day as on an empty one, and on a phone that still holds the question removed on 28 Dec.
// Serve the repo first: python3 -m http.server 8123 &
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = process.argv[2] || 'http://localhost:8123/dev/index.html', shots = process.argv[3];
const b = await chromium.launch();
let bad = 0;
const ok = (n, v, x) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, v ? '' : JSON.stringify(x)); };
for (const [lang, locale] of [['he', 'he-IL'], ['en', 'en-US']]) for (const old of [false, true]) {
  const tag = lang + (old ? ' old list: ' : ' fresh: ');
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale, timezoneId: 'Asia/Jerusalem', isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  await c.route((u) => !/localhost/.test(u.host), (r) => r.abort());
  const p = await c.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.clock.install({ time: new Date('2026-12-28T21:35:00+02:00') });
  await p.goto(url);
  await p.waitForFunction(() => typeof doorSkip === 'function' && typeof rfSteps === 'function');
  await p.waitForTimeout(1200);
  await p.evaluate(([l, o]) => {
    doorSkip(); localStorage.setItem('app_lang', l);
    const t = todayStr();
    saveDay(t, { meals: [{ kind: 'dinner', name: 'Pasta', kcal: 600, p: 20, c: 80, f: 15 }], water: 2 });
    saveDPlan(t, { items: [{ id: 'a', w: 'Dentist', h: 9, c: 'lav' }], hours: {}, mins: {}, ends: {}, notes: {}, rem: {} });
    localStorage.setItem('fit_log', JSON.stringify([{ date: appNow().toISOString(), name: 'Push', exercises: [] }]));
    if (o) {
      localStorage.setItem('rf_nightly', JSON.stringify({ on: ['dayAsk', 'moment', 'photo', 'song', 'more'], asked: ['more', 'quote', 'dayAsk'] }));
      saveSummary(t, { date: t, dayAskQ: { k: 'plan', what: 'Dentist' }, dayAsk: 'fine' });
    }
  }, [lang, old]);
  await p.reload(); await p.waitForTimeout(1500);
  await p.evaluate(() => { const d = document.getElementById('door'); if (d) d.remove(); enterModule('endofday'); });
  await p.waitForTimeout(900);
  const ids = await p.evaluate(() => { _rfDate = todayStr(); _rfStage = 1; return [rfSteps().map((q) => q.id), rfNightly().on.length]; });
  ok(tag + 'the four, best moment first', JSON.stringify(ids) === '[["moment","photo","song","more"],4]', ids);
  await p.evaluate(() => rfStart(todayStr(), 1));
  await p.locator('.rf .rf-next').click(); await p.waitForTimeout(1200);
  const q = await p.locator('.rf-q').innerText();
  ok(tag + 'the first screen asks it', /הרגע הכי טוב|best moment|best part/i.test(q), q); console.log('     ', q);
  if (shots) await p.screenshot({ path: `${shots}/first-${lang}-${old ? 'old' : 'fresh'}.png` });
  await p.locator('#rf-in').fill('Dana'); await p.locator('.rf .rf-next').click(); await p.waitForTimeout(400);
  const s = await p.evaluate(() => { openDayCard(todayStr()); return { m: loadSummary(todayStr()).moment, step: _rfStep, body: summaryBodyHTML(todayStr()), undef: /undefined/.test(summaryBodyHTML(todayStr())) }; });
  ok(tag + 'the answer is kept and on the page', s.m === 'Dana' && s.step === 1 && s.body.includes('Dana') && !s.undef, s);
  const v = await p.evaluate(() => { _vlDate = todayStr(); return vlogAsks(); });
  ok(tag + 'the vlog still has its own questions', v.length > 5 && v.some((x) => /Pasta/.test(x)), v);
  ok(tag + 'no page errors', !errs.length, errs);
  await c.close();
}
await b.close();
console.log(bad ? bad + ' FAILED' : 'all good');
process.exit(bad ? 1 : 0);
