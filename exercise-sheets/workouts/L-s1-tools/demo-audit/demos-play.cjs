// node demos-play.cjs <app url> [--stable] - before a release (Asaf, 18 Dec): every exercise of every library workout has a demo that
//   PLAYS in the app's own path (stVidSrc: liveBase() + assets/exdemo), and every demo new against stable carries a Hebrew name.
//   Chrome as an iPhone 13 (WebKit here plays no H.264). Prints one line per workout and the failures; exits 1 on any.
const { chromium, devices } = require('C:/Users/asafy/AppData/Local/Temp/claude/6f550a463564c2b9/33acf6d3-5afe-5f9f-af48-b542f46d5a6f/scratchpad/node_modules/playwright-core');
const url = process.argv[2];
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--autoplay-policy=no-user-gesture-required'] });
  const c = await b.newContext({ ...devices['iPhone 13'] }); const p = await c.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(url); await p.waitForTimeout(3000);
  const r = await p.evaluate(() => new Promise((res) => exLoad(async () => {
    const W = (await (await fetch(liveBase() + 'data/workouts.json', { cache: 'no-store' })).json()).workouts;
    const all = exAll(), by = {}; all.forEach((e) => { by[e.id] = e; });
    const play = (src) => new Promise((ok) => { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto';
      const t = setTimeout(() => ok('timeout'), 15000);
      v.onerror = () => { clearTimeout(t); ok('error'); };
      v.onloadeddata = () => { v.play().then(() => setTimeout(() => { clearTimeout(t); ok(v.videoWidth > 0 && v.currentTime > 0 ? 'ok' : 'no-advance ' + v.currentTime); v.remove(); }, 700)).catch((e) => { clearTimeout(t); ok('play ' + e.name); }); };
      v.src = src; document.body.appendChild(v); });
    const out = { workouts: [], bad: [], demos: 0 }, seen = {};
    for (const w of W) { const ids = []; JSON.stringify(w, (k, v) => { if (typeof v === 'string' && /^x\d+$/.test(v) && !ids.includes(v)) ids.push(v); return v; });
      let n = 0; for (const id of ids) { const e = by[id]; if (!e) { out.bad.push(w.id + ' ' + id + ' not in library'); continue; }
        if (!EX_DEMO[exDemoId(e)]) { out.bad.push(w.id + ' ' + id + ' no demo'); continue; }
        if (!/[\u0590-\u05FF]/.test(e.n || '')) out.bad.push(w.id + ' ' + id + ' no Hebrew name');
        const src = stVidSrc(e); const s = seen[src] || (seen[src] = await play(src)); if (s !== 'ok') out.bad.push(w.id + ' ' + id + ' ' + s); else n++; }
      out.workouts.push(w.id + ' ' + ((w.t && w.t.he) || '') + ': ' + n + '/' + ids.length); }
    // every demo in EX_DEMO plays (the new ones included), and has a Hebrew name
    for (const id of Object.keys(EX_DEMO)) { const e = by[id] || { id }; const src = liveBase() + 'assets/exdemo/' + id + '.mp4' + (EX_DEMO[id] > 1 ? '?v=' + EX_DEMO[id] : '');
      const s = seen[src] || (seen[src] = await play(src)); out.demos++; if (s !== 'ok') out.bad.push('demo ' + id + ' ' + s);
      if (by[id] && !/[\u0590-\u05FF]/.test(by[id].n || '')) out.bad.push('demo ' + id + ' no Hebrew name'); }
    res(out); })));
  console.log(r.workouts.join('\n')); console.log('demos checked', r.demos, '· failures', r.bad.length); r.bad.forEach((x) => console.log('  ' + x));
  console.log('errors', errs); await b.close(); process.exit(r.bad.length || errs.length ? 1 : 0);
})();
