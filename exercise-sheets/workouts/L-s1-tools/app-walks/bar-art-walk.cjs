// node bar-art-walk.cjs <dev url> <out dir> <lang,lang,…> [width=390] [height=844] - the drawing of the loaded bar (27 Dec): for every weight, kg and
//   pounds, the discs drawn are the discs of the sentence and every number is inside the picture; then the bar is loaded by hand; then the other gear.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [url, out, langs, width, height] = process.argv.slice(2), W = +width || 390, H = +height || 844; fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(); let bad = 0, n = 0;
  await Promise.all(langs.split(',').map(async (lang) => {
    const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    await c.addInitScript((l) => { for (const p of ['', 'dev:']) { localStorage.setItem(p + 'app_onboarded', '1'); localStorage.setItem(p + 'app_lang', l); } }, lang);
    const p = await c.newPage(), fail = (w, x) => { bad++; console.log(lang, W, w, JSON.stringify(x)); };
    p.on('pageerror', (e) => fail('ERROR', e.message)); p.on('response', (r) => { if (r.status() === 404 && /assets\/fit\/bar/.test(r.url())) fail('404', r.url()); });
    await p.goto(url); await p.waitForTimeout(2500);
    const un = () => p.evaluate(() => { for (const i of ['door', 'dev-badge']) { const d = document.getElementById(i); if (d) d.remove(); } try { asetClose(); } catch (e) {} });
    await un(); await p.evaluate(() => enterModule('fitness')); await p.waitForTimeout(600); await un();
    await p.evaluate(() => { startEmptyWorkout(); const e = exAll().find((x) => x.id === 'x1'); _exPick(e.n, e); exClose(); renderFitness(); }); await p.waitForTimeout(300);
    await p.locator('.fws .xd-pick').tap(); await p.waitForTimeout(400); await p.locator('.fgo').tap().catch(() => {}); await p.waitForTimeout(400);
    for (const u of ['metric', 'imperial']) {
      const r = await p.evaluate((u) => { const was = APP_UNITS, o = []; APP_UNITS = u; exGearOpen(); let k = 0;
        for (let t = barWeight(); t <= (u === 'metric' ? 260 : 585); t += 2.5) { document.getElementById('fit-w').value = t; plateHint(); k++;
          const L = plateSplit(t, barWeight()).plates, A = document.querySelector('#xg-body .brt'), R = A.getBoundingClientRect(), B = [...A.querySelectorAll('b')];
          if (A.querySelectorAll('.pt').length !== L.length || B.map((x) => x.textContent).join() !== L.map((x) => nfmt(x)).join()) o.push(t + ' not the same discs');
          const q = B.map((x) => x.getBoundingClientRect()); if (q.some((x) => x.top < R.top - 1 || x.left < R.left || x.right > R.right)) o.push(t + ' number outside');
          for (let i = 1; i < q.length; i++) if (q[i].left < q[i - 1].right - 1 && q[i].top < q[i - 1].bottom - 5) o.push(t + ' numbers touch: ' + L.join()); }
        APP_UNITS = was; exGearClose(); return [k, o]; }, u); n += r[0]; if (r[1].length) fail(u, r[1].slice(0, 12).concat(r[1].length)); }
    await p.fill('#fit-w', '65'); await p.evaluate(() => { exGearOpen(); }); await p.waitForTimeout(500); await p.screenshot({ path: path.join(out, lang + '-' + W + '-b1.png') });
    await p.evaluate(() => rackOpen()); await p.waitForTimeout(300); const has = await p.evaluate(() => _bld.join()); if (has !== '20,2.5') fail('by hand', has);
    await p.locator('.bld-p').nth(4).scrollIntoViewIfNeeded(); const box = await p.locator('.bld-p').nth(4).boundingBox(); await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await p.waitForTimeout(400);
    const now = await p.evaluate(() => [_bld.join(), document.getElementById('fit-w').value, plateSet().length, document.documentElement.scrollWidth > innerWidth]); if (JSON.stringify(now) !== '["20,5,2.5","75",7,false]') fail('added by hand', now);
    await p.screenshot({ path: path.join(out, lang + '-' + W + '-b2.png') }); await p.evaluate(() => rackOpen());
    for (const k of ['plate', 'fixed', 'stack']) { await p.evaluate((k) => { loadKindSet(_fitWorkout.exercises[0].name, k); exGearPaint(); }, k); await p.waitForTimeout(300); if (!await p.$('#xg-body .brt,#xg-body .brt-o')) fail(k, 'no picture'); await p.screenshot({ path: path.join(out, lang + '-' + W + '-' + k + '.png') }); }
    await c.close();
  }));
  console.log(n + ' weights, ' + bad + ' bad'); await b.close();
})();
