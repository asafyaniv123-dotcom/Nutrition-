// test-first-run-same.mjs [base] - every screen of the first run in dev says exactly what it says in the stable app: the
// same steps in the same order and the same words, morning and evening (Asaf, 28 Dec: "להחזיר כמו שהיה").
// Serve the repo first: python3 -m http.server 8123 &
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.argv[2] || 'http://localhost:8123/';
const b = await chromium.launch();
let bad = 0;
async function walk(path, lang, hour, drop) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: lang, timezoneId: 'Asia/Jerusalem', isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  await c.route((u) => !/localhost/.test(u.host), (r) => r.abort());
  const p = await c.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.clock.install({ time: new Date('2026-12-28T' + hour + ':10:00+02:00') });
  await p.goto(base + path);
  await p.waitForFunction(() => typeof doorSteps === 'function' && document.getElementById('door') && _doorSteps && _doorSteps.length);
  await p.waitForTimeout(1500);
  const n = await p.evaluate(() => _doorSteps.length), out = { steps: await p.evaluate(() => _doorSteps), screens: [], errs };
  for (let i = 0; i < n; i++) {
    await p.evaluate((k) => { _doorStep = k; doorPaint(); }, i); await p.waitForTimeout(500);
    // the one approved difference (Asaf, 31 Dec): dev has no hobbies chip, so it is taken off stable's side; nothing else is forgiven
    if (drop) await p.evaluate(() => { document.querySelectorAll('#door .dr-chip').forEach((e) => { if (/'hobbies'/.test(e.getAttribute('onclick') || '')) e.remove(); }); });
    out.screens.push(await p.evaluate(() => document.getElementById('door').innerText.replace(/\s+/g, ' ').trim()));
  }
  // the one consent screen (Asaf, 2 Jan) is dev's alone until it is released; everything around it must stay the same
  const ai = out.steps.indexOf('ai'); if (ai >= 0) { out.steps.splice(ai, 1); out.screens.splice(ai, 1); }
  await c.close(); return out;
}
for (const lang of ['he', 'en', 'ar', 'de', 'ja']) for (const hour of ['09', '21']) {
  const [s, d] = await Promise.all([walk('index.html', lang, hour, 1), walk('dev/index.html', lang, hour)]);
  const same = JSON.stringify(s) === JSON.stringify(d) && d.screens.every((x) => x) && !d.errs.length;
  if (!same) bad++;
  console.log(same ? 'ok  ' : 'FAIL', lang, hour, d.steps.join(' '), same ? '' : JSON.stringify([s, d], null, 1));
}
await b.close(); console.log(bad ? bad + ' FAILED' : 'all good'); process.exit(bad ? 1 : 0);
