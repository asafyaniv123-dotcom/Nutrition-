// node gcal-hidden-walk.cjs <app url> <out.png prefix> hidden|shown - Asaf, 27 Dec: the calendar is hidden in the stable app until its setup is done.
//   As an iPhone 13, three phones: a new one, one that connected Google earlier (live token, a cached event), one whose token ran out.
//   Opens the day planner, waits past the sheet's delay, and reads the button, the sheet, the strip, the event, and any trip to Google.
const { chromium, devices } = require('playwright');
const [url, out, want] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(); let fail = 0;
  for (const kind of ['new', 'connected', 'expired']) {
    const c = await b.newContext({ ...devices['iPhone 13'], locale: 'he-IL', serviceWorkers: 'block' }), hits = [], errs = [];
    await c.addInitScript(() => { for (const k of ['', 'dev:']) localStorage.setItem(k + 'app_onboarded', '1'); });
    await c.route(/google(apis)?\.com/, (r) => { if (!/fonts/.test(r.request().url())) hits.push(r.request().url().split('?')[0]); r.abort(); });
    const p = await c.newPage(); p.on('pageerror', (e) => errs.push(String(e)));
    await p.goto(url); await p.waitForTimeout(1500);
    const stored = await p.evaluate((kind) => {
      const d = document.getElementById('door'); if (d) d.remove(); try { asetClose(); } catch (e) {}
      if (kind !== 'new') {
        const t = todayStr(), S = (k, v) => localStorage.setItem(k, JSON.stringify(v));
        S('gcal_conn', { p: 'google', at: 1 }); S('gcal_tok', { t: 'x', exp: Date.now() + (kind === 'connected' ? 3e6 : -1) });
        S('gcal_cache', { [t]: { at: 1, ev: [{ id: 'a', w: 'בנסיעה', s: 0, e: 1440, all: true }, { id: 'b', w: 'פגישה', s: 660, e: 720 }] } });
      }
      const was = localStorage.getItem('gcal_conn'); enterModule('planning'); return was;
    }, kind);
    await p.waitForTimeout(1800);
    const r = await p.evaluate(() => { const n = (s) => document.querySelectorAll(s).length; return { planner: n('.plv'), button: n('.gc-btn'), sheet: n('#gc-sheet'), strip: n('.gc-strip'), event: n('.gc-ev'), conn: localStorage.getItem('gcal_conn'), wide: document.documentElement.scrollWidth - innerWidth }; }).catch((e) => ({ left: String(e).slice(0, 80) }));
    const google = hits.length, seen = r.left || r.button || r.sheet || r.strip || r.event || google;
    const ok = (r.left && want === 'shown' || !errs.length) && (want === 'hidden' ? r.planner === 1 && !seen && r.conn === stored && r.wide <= 0 : !!seen);
    if (!ok) fail = 1; console.log(ok ? 'PASS' : 'FAIL', kind, JSON.stringify({ ...r, google, errs }));
    await p.screenshot({ path: `${out}-${kind}.png` }).catch(() => {}); await c.close();
  }
  await b.close(); process.exit(fail);
})();
