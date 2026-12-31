// node hobbies-out-walk.cjs <dev url without the patch> <dev url with it> <out dir> - the hobbies area hidden: every place, and the data stays (31 Dec).
const { chromium, devices } = require('playwright'), [A, B, out] = process.argv.slice(2); require('fs').mkdirSync(out, { recursive: true });
let fails = 0; const ok = (c, m) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + m); };
(async () => {
  const b = await chromium.launch();
  for (const [tag, url] of [['before', A], ['after', B]]) {
    const off = tag === 'after', c = await b.newContext({ ...devices['iPhone 13'], locale: 'he-IL', timezoneId: 'Asia/Jerusalem', serviceWorkers: 'block' }); await c.route(/^https:/, (r) => r.abort());
    const p = await c.newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e)));
    const shot = async (n) => { await p.evaluate(() => { if (document.getElementById('door') && _dr.gate) bkaGateClose(); document.querySelectorAll('body *').forEach((e) => { if (!e.children.length && /^DEV \d/.test(e.textContent)) e.style.display = 'none'; }); }); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/${n}-${tag}.png` }); };
    const word = (sel) => p.evaluate((s) => [...document.querySelectorAll(s)].some((e) => /תחביב/.test(e.textContent)), sel);
    // the first run
    await p.goto(url); await p.waitForTimeout(3500);
    await p.evaluate(() => { doorGo('areas'); }); await shot('first-run');
    ok(await word('.dr-chips') === !off, tag + ': first run, area chips');
    // someone who has used the area for two weeks, with a timer still running
    await p.evaluate(() => { localStorage.setItem('app_onboarded', '1'); localStorage.setItem('greet_name', 'דנה'); localStorage.setItem('home_tour_done', '1'); prgDemoSeed(); saveHabitGoals([{ text: 'שיר שלם בגיטרה', done: false }]); ['prg_intro', 'prg_grid', 'prg_seen'].forEach((k) => localStorage.setItem(k, '1'));
      localStorage.setItem('area_tour_done', JSON.stringify(HOME_AREAS.map((a) => a.id))); hbRunSet({ h: 'גיטרה', t: Date.now() - 12 * 6e4 }); });
    const keep = () => p.evaluate(() => JSON.stringify([loadHabits(), loadHabitGoals(), Object.values(loadHabitLog()).reduce((s, v) => s + hbMin(v), 0), !!hbRun()]));
    const was = await keep(); await p.reload(); await p.waitForTimeout(3500); const is = await keep();
    console.log('     data', was, '->', is); const W = JSON.parse(was), I = JSON.parse(is);
    ok(JSON.stringify(W[0]) === JSON.stringify(I[0]) && JSON.stringify(W[1]) === JSON.stringify(I[1]) && I[2] === W[2] + (off ? 12 : 0), tag + ': hobbies, goals and minutes kept');
    await shot('home'); ok(await word('#home-grid') === !off, tag + ': home dial, ' + await p.evaluate(() => document.querySelectorAll('.hdisc').length) + ' areas');
    await p.evaluate(() => openAreas()); await p.waitForTimeout(600); await shot('areas-list'); ok(await word('#areas-list') === !off, tag + ': areas list, "' + await p.evaluate(() => document.getElementById('areas-count').textContent) + '"');
    if (off) {   // switching another area must not break the saved list
      const l = await p.evaluate(() => { areaToggle('closet'); const x = [localStorage.getItem('home_areas'), document.querySelectorAll('.hdisc').length]; areaToggle('closet'); return x; }); ok(l[1] === 5, 'closet off: ' + l); }
    await p.reload(); await p.waitForTimeout(3000);
    await p.evaluate(() => { showMain('me'); prgOpen('me'); }); await p.waitForTimeout(1500); await p.evaluate(() => { const o = document.getElementById('prg'); o.scrollTop = o.scrollHeight; }); await shot('progress'); ok(await word('#prg') === !off, tag + ': my progress');
    await p.evaluate(() => { _prg.after = null; prgClose(); }); await p.waitForTimeout(500);
    if (off) {
      const g = async (j) => { await p.evaluate(() => goHome()); await p.waitForTimeout(500); return p.evaluate(async (j) => { const f = window.fetch; window.fetch = (u, o) => /\/route/.test(u) ? Promise.resolve(new Response(JSON.stringify(j), { status: 200 })) : f(u, o); aicOk = undefined; document.getElementById('hcmd-in').value = 'ללמוד גיטרה'; hcmdGo(); await new Promise((r) => setTimeout(r, 900)); window.fetch = f; return document.getElementById('hcmd-out').innerText + ' / ' + document.body.innerText.includes('תחביב'); }, j); };
      const one = { intent: 'goal', text: 'ללמוד גיטרה' }, wat = { intent: 'water', amount: 250 };
      for (const [n, j] of [['goal', { ok: true, route: one, routes: [one] }], ['open', { ok: true, route: { intent: 'open', area: 'hobbies' }, routes: [] }], ['two', { ok: true, route: one, routes: [one, wat] }]]) { const r = await g(j); ok(!/undefined|true$/.test(r) && r.length > 12, 'command line, ' + n + ': ' + r.replace(/\s+/g, ' ')); }
      await p.evaluate(() => enterModule('hobbies')); await p.waitForTimeout(500); ok(await p.evaluate(() => !currentModule && !!document.querySelector('.hdisc')), 'an old shortcut lands on the home');
    } else { await p.evaluate(() => enterModule('hobbies')); await shot('hobbies'); }
    ok(!errs.length, tag + ': errors ' + errs); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), tag + ': no sideways scroll'); await c.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
