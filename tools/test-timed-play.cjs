// node test-timed-play.cjs <dev url with ?try=hour> [lang,lang] [png] - a timed workout played on the clock (2 Jan 2027): nothing is spoken in any language but the
//   coach's English words; the window of what comes next has a picture in it, on a slow network, or stays closed; every one-sided exercise says side 1 and side 2.
const { chromium } = require('playwright');
(async () => {
  const [url, langs, png] = process.argv.slice(2), b = await chromium.launch(); let bad = 0;
  await Promise.all((langs || 'he').split(',').map(async (l) => {
    const c = await b.newContext({ viewport: { width: 390, height: 797 } }), p = await c.newPage(); p.on('pageerror', (e) => { bad++; console.log(l, 'ERR', e.message); });
    await c.addInitScript((l) => {
      for (const k of ['', 'dev:', 'try:']) localStorage.setItem(k + 'app_lang', l);
      window.__said = []; const S = { speak: (u) => window.__said.push(u.text), cancel() {}, speaking: false, pending: false, getVoices: () => ['he-IL', 'en-US', l].map((x) => ({ name: 'Google ' + x, lang: x, localService: true })), addEventListener() {} };
      Object.defineProperty(window, 'speechSynthesis', { value: S, configurable: true }); window.SpeechSynthesisUtterance = function (t) { this.text = t; };
    }, l);
    await p.route(/exdemo\/.*mp4/, async (r) => { await new Promise((z) => setTimeout(z, 6000)); await r.continue().catch(() => {}); });   // six seconds a clip
    await p.goto(url); await p.waitForSelector('.tmz-go', { timeout: 20000 }); await p.evaluate(async (l) => { if (l !== 'he') { langSet(l); await new Promise((z) => setTimeout(z, 4000)); } if (appLang() !== l) throw Error('language'); tmzStart(); }, l); await p.waitForTimeout(7000);
    const N = await p.evaluate(() => { _voiceBuf = {}; window.sndCtx = () => null; return _wtPlan.names.length; }), seen = [];
    for (const i of [0, 2, Math.floor(N / 2), N - 3]) {   // the last ten seconds of an exercise, then its rest
      await p.evaluate((i) => { _wtFrom = Date.now() - gtIvStart(_wtPlan, i) - 12000; wtTick(); }, i); await p.waitForTimeout(13000);
      const r = await p.evaluate((i) => { _wtFrom = Date.now() - gtIvStart(_wtPlan, i) - (wtWork(_wtPlan, i) - 8) * 1000; wtTick(); return new Promise((z) => setTimeout(() => { const w = document.getElementById('gt-nxt'), v = w.querySelector('video'); z([v.offsetWidth > 20 && w.innerText.trim().length > 3, v.readyState, v.videoWidth]); }, 1500)); }, i);
      seen.push(r); if (!r[0] || r[1] < 2) { bad++; console.log(l, 'window', i, r); }
      if (png && i === 2) await p.screenshot({ path: png.replace('.png', '-' + l + '.png') });
      await p.waitForTimeout(7500);
    }
    const sides = await p.evaluate(() => { const o = []; _wtPlan.names.forEach((n, i) => { const e = exByName(n), t = [.2, .8].map((f) => { _wtFrom = Date.now() - gtIvStart(_wtPlan, i) - wtWork(_wtPlan, i) * 1000 * f; wtTick(); return document.getElementById('gt-nm').textContent; }); if (exOneSide(e) !== (t[0] !== t[1])) o.push(n); }); return o; });
    if (sides.length) { bad++; console.log(l, 'sides', sides); }
    const said = [...new Set(await p.evaluate(() => __said))].filter((x) => x.trim()); if (said.some((x) => !/^(Let's go|Half way there|10 seconds|Rest)$/.test(x))) { bad++; console.log(l, 'SPOKEN', said.slice(0, 6)); } else console.log(l, 'said', said.join(' / '));
  }));
  await b.close(); console.log(bad + ' bad'); process.exit(bad ? 1 : 0);
})();
