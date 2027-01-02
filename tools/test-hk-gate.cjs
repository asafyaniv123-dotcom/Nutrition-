// node tools/test-hk-gate.cjs <released-build url> <dev url> - no door to Apple Health where nothing is behind it: a browser and an iPhone app without the
// plugin show none (stable), an iPhone app with it shows both, dev shows both. Serve the repo; the first url is a copy of it with dev's index.html as root.
const { chromium, devices } = require('playwright'), [, , rel, dev] = process.argv;
(async () => {
  const b = await chromium.launch(); let bad = 0;
  await Promise.all([['browser', rel, 0], ['app without the plugin', rel, 1], ['app with the plugin', rel, 2], ['dev', dev, 0]].map(async ([n, url, cap]) => {
    const c = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1, locale: 'he-IL', timezoneId: 'Asia/Jerusalem', serviceWorkers: 'block' }), p = await c.newPage(), errs = [];
    await c.route((u) => !/localhost/.test(u.host), (r) => r.abort()); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(url); await p.waitForTimeout(3000);
    const r = await p.evaluate(async (cap) => {
      document.querySelectorAll('#door').forEach((e) => e.remove());
      const P = { connect: () => Promise.resolve(), read: () => Promise.resolve({ steps: {}, workouts: [] }) };
      if (cap) window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: cap === 2 ? { Health: P } : {} };
      const see = (v) => { _fitView = v; renderFitness(); return document.querySelectorAll('#content [onclick*="hkSetup"]').length; };
      enterModule('fitness'); const o = { history: see('history'), steps: see('steps'), manual: !!document.getElementById('step-in') };
      saveStepsSrc({ kind: 'server', last: new Date().toISOString() }); o.linked = see('steps'); return o;
    }, cap);
    const want = cap === 2 || n === 'dev' ? 1 : 0, ok = r.history === want && r.steps === want && r.manual && r.linked === 1 && !errs.length; if (!ok) bad++;
    console.log(ok ? 'ok  ' : 'FAIL', n, JSON.stringify(r), errs.join(' ')); await c.close();
  }));
  await b.close(); console.log(bad ? 'FAILED ' + bad : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
