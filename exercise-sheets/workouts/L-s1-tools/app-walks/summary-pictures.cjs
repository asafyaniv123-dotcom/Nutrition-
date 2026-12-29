// node summary-pictures.cjs <url> <out dir> [strength|treadmill|both] [lang=he] - the closing of an example workout, as Asaf is shown it (29 Dec):
//   every screen in order, the whole of the long one, a row that was pressed, and a film of it (webm; ffmpeg makes the mp4 and the gif)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const [url, out, what = 'both', lang = 'he'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const one = async (kind, film) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, ...(film ? { recordVideo: { dir: out, size: { width: 390, height: 844 } } } : {}) });
    await c.addInitScript((l) => { for (const p of ['', 'dev:']) { localStorage.setItem(p + 'app_onboarded', '1'); localStorage.setItem(p + 'app_lang', l); localStorage.setItem(p + 'greet_name', l === 'he' ? 'אסף' : 'Alex'); } }, lang);
    const p = await c.newPage(), t0 = Date.now(); p.setDefaultTimeout(6000); p.on('pageerror', (e) => console.log('ERROR', e.message)); await p.goto(url); await p.waitForTimeout(3300);
    await p.evaluate(() => { window.fitTalk = () => {}; window.beemPR = () => {}; document.querySelectorAll('#door,#splash').forEach((d) => d.remove()); enterModule('fitness'); }); await p.waitForTimeout(900);
    await p.evaluate(() => { try { asetClose(); } catch (e) {} [...document.body.children].forEach((d) => { if (/^DEV/.test(d.textContent)) d.style.opacity = 0; }); beemKit(); }); await p.waitForTimeout(800);
    let cut;
    if (kind === 'strength') {
      await p.evaluate(() => new Promise((r) => exLoad(r))); cut = (Date.now() - t0) / 1000;
      await p.evaluate(() => { const nm = (id) => exAll().find((e) => e.id === id).n, S = (w, r, q) => r.map((x, i) => ({ weight: w, reps: x, rpe: q[i] })), X = (L) => L.map(([id, w, r, q]) => ({ name: nm(id), targetSets: r.length, targetReps: 10, warm: [], sets: S(w, r, q) })), D = 864e5;
        const e = { date: Date.now(), name: _t('אימון חדש'), duration: 52, exercises: X([['x128', 80, [10, 10, 9], [7, 8, 9]], ['x1', 62.5, [10, 10, 10], [7, 7.5, 8]], ['x41', 50, [10, 10, 10], [7, 7.5, 8]]]) };
        saveWorkoutLog([{ date: e.date - 4 * D, name: e.name, duration: 48, exercises: X([['x128', 75, [10, 10, 8], [7, 8, 8.5]], ['x1', 60, [10, 9, 8], [7, 8, 8.5]], ['x41', 50, [10, 9, 8], [7, 8, 8]]]) }, e]); fitEndShow(e); });
    } else {
      const walk = async () => { await p.evaluate(() => { trdOpen(); trdPick('g1'); }); await p.waitForTimeout(300); await p.locator('.trd .tmz-go').tap(); await p.waitForTimeout(2300); cut = (Date.now() - t0) / 1000; await p.evaluate(() => { _trp.from -= (trdSum(_trp.q) + 9) * 1000; trdTick(); }); };
      await walk(); await p.waitForTimeout(700); await p.evaluate(() => { const l = loadWorkoutLog(), e = l[0], q = e.exercises[0].sets[0]; e.date -= 3 * 864e5; for (const o of [q, e.tread, e]) for (const k of ['dist', 'd']) if (o && o[k] > 0) o[k] = Math.round(o[k] * .86 / 10) * 10; saveWorkoutLog(l); fitEndGo(); });
      await walk();
    }
    const S = await p.evaluate(() => fsqSteps(_fitSummaryEntry)), shot = (k) => film ? 0 : p.screenshot({ path: path.join(out, kind + '-' + k + '.png') });
    const glide = (to, ms) => p.evaluate(([to, ms]) => new Promise((r) => { const a = scrollY, b = to < 0 ? document.documentElement.scrollHeight - innerHeight : to, t = performance.now(); (function f(n) { const x = Math.min(1, (n - t) / ms); scrollTo(0, a + (b - a) * x * x * (3 - 2 * x)); x < 1 ? requestAnimationFrame(f) : r(); })(t); }), [to, ms]);
    for (let i = 0; i < S.length; i++) { const k = (i + 1) + '-' + S[i]; await p.waitForTimeout(S[i] === 'win' ? 4600 : film ? 1300 : 800);
      await shot(k);
      if (S[i] === 'win') { await glide(-1, film ? 4200 : 900); await p.waitForTimeout(1300);
        if (!film) { const h = await p.evaluate(() => document.documentElement.scrollHeight); await p.evaluate(() => scrollTo(0, 0)); await p.setViewportSize({ width: 390, height: h - 60 }); await p.waitForTimeout(500); await shot(k + '-all'); await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300); }
        const r = p.locator('details.ws-r').nth(1); if (await r.count()) { await r.evaluate((e) => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(film ? 700 : 100); await r.locator('> summary').tap(); await p.waitForTimeout(film ? 1900 : 900); await shot(k + '-open'); await r.locator('> summary').tap(); await p.waitForTimeout(900); } }
      if (S[i] === 'hard' || S[i] === 'feel') { await p.locator('.wsq-o').nth(S[i] === 'hard' ? 2 : 3).tap(); } else if (i < S.length - 1) await p.locator('.wsq-n button').tap(); else await p.waitForTimeout(1200); }
    await c.close(); if (film) { fs.renameSync(await p.video().path(), path.join(out, kind + '.webm')); fs.writeFileSync(path.join(out, kind + '.cut'), String(cut)); }
  };
  await Promise.all((what === 'both' ? ['strength', 'treadmill'] : [what]).flatMap((k) => [one(k, false), one(k, true)])); await b.close();
})();
