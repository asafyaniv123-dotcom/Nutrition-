// node treadmill-walk.cjs <dev url> <out dir> <lang,lang,…> [width=390] - the treadmill (27 Dec), walked by tapping: the new-workout sheet,
//   every card in every level and incline setting, every plan and week, the + and - of each number, the player (start, jump, pause,
//   minimize, a change of speed and incline, the end), the summary, the diary row, and the plan's next workout. Measures every screen:
//   nothing past the edge, no two labels on the road touching, no NaN or unfilled {hole}, no Hebrew outside the Hebrew build.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [url, out, langs, width] = process.argv.slice(2), W = +width || 390; fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); let bad = 0, n = 0;
  await Promise.all(langs.split(',').map(async (lang) => {
    const imperial = lang === 'en';
    const c = await b.newContext({ viewport: { width: W, height: 780 }, hasTouch: true, isMobile: true });
    await c.addInitScript(([l, im]) => { for (const p of ['', 'dev:']) { localStorage.setItem(p + 'app_onboarded', '1'); localStorage.setItem(p + 'app_lang', l); } window.__said = []; }, [lang, imperial]);
    const p = await c.newPage(), fail = (w, x) => { bad++; console.log(lang, W, w, JSON.stringify(x)); };
    p.on('pageerror', (e) => fail('ERROR', e.message));
    await p.goto(url); await p.waitForTimeout(2500);
    const un = () => p.evaluate(() => { const d = document.getElementById('door'); if (d) d.remove(); try { asetClose(); } catch (e) {} });
    await un(); await p.evaluate((im) => { if (im) APP_UNITS = 'imperial'; for (const f of ['gtSpeak', 'wtSound', 'wtCue', 'sndTone']) window[f] = () => window.__said.push(f); /* the treadmill is silent (Asaf, 27 Dec) */ enterModule('fitness'); }, imperial); await p.waitForTimeout(400); await un();
    const shot = (k) => p.screenshot({ path: path.join(out, lang + '-' + W + '-' + k + '.png') });
    const chk = async (w) => { n++; const x = await p.evaluate((he) => {
      const o = [], root = document.querySelector('#trp') || document.querySelector('.trd') || document.querySelector('.wse') || document.querySelector('#fss-ov');
      if (!root) return ['no screen'];
      const all = root.innerText + ' ' + document.getElementById('hdr-title').innerText + ' ' + [...root.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' ');
      if (/NaN|undefined|\bnull\b|Infinity|\{\w+\}/.test(all)) o.push('hole ' + all.match(/.{0,20}(NaN|undefined|\bnull\b|Infinity|\{\w+\}).{0,20}/)[0]);
      if (!he && /[\u05d0-\u05ea]/.test(all)) o.push('hebrew ' + all.match(/.{0,10}[\u05d0-\u05ea]+.{0,10}/)[0]);
      if (document.documentElement.scrollWidth > innerWidth) o.push('page scrolls sideways');
      root.querySelectorAll('button,b,span,small,p,div.trd-nm,div.trd-nx').forEach((e) => { if (!e.innerText || !e.innerText.trim()) return; const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect();
        if (q.width && (q.left < -1 || q.right > innerWidth + 1)) o.push('out ' + e.innerText.slice(0, 30)); if (e.tagName === 'BUTTON' && e.scrollWidth > e.clientWidth + 2) o.push('button ' + e.innerText.slice(0, 30)); });
      root.querySelectorAll('.trd-rt').forEach((r) => { const L = [...r.querySelectorAll(':scope>span')].map((e) => [e.innerText, e.getBoundingClientRect()]), R = r.closest('.trd-wk,.tmz-card') || r, C = R.getBoundingClientRect();
        L.forEach(([a, q], i) => { if (q.left < C.left || q.right > C.right) o.push('off card ' + a); L.slice(i + 1).forEach(([d, z]) => { if (q.left < z.right - 1 && z.left < q.right - 1 && q.top < z.bottom - 1 && z.top < q.bottom - 1) o.push('touch ' + a + ' / ' + d); }); }); });
      const t = document.getElementById('trp'); if (t && t.scrollHeight > t.clientHeight + 1) o.push('player is taller than the screen ' + t.scrollHeight);
      if (t && t.classList.contains('trp')) { const L = [...t.children].map((e) => e.getBoundingClientRect()); L.forEach((q, i) => { if (i && q.top < L[i - 1].bottom - 1) o.push('player rows overlap ' + i); }); }
      return [...new Set(o)]; }, lang === 'he'); if (x.length) fail(w, x); };
    const top = () => p.evaluate(() => window.scrollTo(0, 0)), click = (s) => p.evaluate((s) => { const e = document.querySelector(s); if (!e) throw new Error('no ' + s); e.click(); }, s);
    await p.evaluate(() => fitStartSheet()); await p.waitForTimeout(250); await chk('sheet'); await shot('0sheet');
    await p.locator('#fss-ov button').nth(1).tap(); await p.waitForTimeout(400); await shot('1setup');
    for (const inc of [15, 10, 0]) {
      await click(`[onclick="trdSet('inc',${inc})"]`);
      for (const lv of ['easy', 'mid', 'hard']) {
        await click(`[onclick="trdSet('lv','${lv}')"]`); await chk(lv + inc);
        for (const id of await p.$$eval('.trd-wk', (a) => a.map((x) => x.getAttribute('onclick')))) {
          await p.evaluate((o) => document.querySelector(`[onclick="${o}"]`).click(), id); await chk(id + inc); if (inc === 15 && /g1|g2|g4|w1|d2|r3|s1/.test(id)) { await p.waitForTimeout(60); await top(); await shot('2' + id.match(/'(\w+)'/)[1]); }
          const go = await p.evaluate(() => { const g = document.querySelector('.trd .tmz-go').getBoundingClientRect(), a = document.elementFromPoint(g.left + g.width / 2, g.bottom - 6); return a && a.closest('.tmz-go') ? 0 : g.bottom; }); if (go) fail(id + inc, 'Start is not whole on the first screen ' + go);
          await click('.trd-ch'); for (const k of ['h', 'e']) { if (k === 'e') { if (!await p.$(`[onclick="trdEdit('e')"]`)) continue; await click(`[onclick="trdEdit('e')"]`); } for (const f of ['s', 'v', 'g']) for (const d of [1, 1, -1]) if (await p.$(`[onclick="trdStep('${k}.${f}',${d})"]`)) await click(`[onclick="trdStep('${k}.${f}',${d})"]`); await chk(id + ' edit ' + k); if (inc === 15 && /g4/.test(id)) { await top(); await shot('2g4-edit'); } }
          if (await p.$(`[onclick="trdStep('n',1)"]`)) { const a = await p.innerText('.trd-st:last-child b'); await click(`[onclick="trdStep('n',1)"]`); if (a === await p.innerText('.trd-st:last-child b')) fail(id, 'rounds stuck'); for (let i = 0; i < 9; i++) await click(`[onclick="trdStep('n',-1)"]`); await chk(id + ' one round'); }
          await click('.trd-ch'); if (await p.$('.trd-ed') || !await p.$('.trd-rt')) fail(id, 'edit does not close');
          await p.evaluate(() => trdShow('setup'));
        } } }
    await click(`[onclick="trdSet('inc',15)"]`); await click(`[onclick="trdSet('tab','plan')"]`); await chk('plans'); await p.waitForTimeout(80); await shot('3plans');
    for (const id of ['p1', 'p2', 'p3', 'p4']) { await p.evaluate((i) => trdPickPlan(i), id); await chk(id); await p.waitForTimeout(60); await shot('4' + id); const k = await p.$$eval('.trd-se', (a) => a.length); for (let j = 0; j < k; j++) { await p.evaluate((j) => document.querySelectorAll('.trd-se')[j].click(), j); await chk(id + ' ' + j); await p.evaluate(() => trdShow('plan')); } }
    // the real path: a plan's first workout, started by a tap and run
    await p.evaluate(() => trdPickPlan('p1')); await p.locator('.trd .tmz-go').tap(); await p.waitForTimeout(200); await p.locator('.trd .tmz-go').tap(); await p.waitForTimeout(500); await chk('player prep'); await shot('5prep');
    const st = (s) => p.evaluate((s) => { _trp.from = Date.now() - s * 1000; trdTick(); }, s); // the wall clock, moved
    await st(0.3); await chk('player warm'); await st(300 - 8); await p.waitForTimeout(300); await chk('player soon'); await shot('6soon');
    await st(310); await chk('player strong'); await p.locator('#trp .trd-rb').nth(1).tap(); await p.locator('#trp .trd-rb').nth(3).tap(); await chk('player changed'); await shot('7run');
    await p.locator('#trp .gt-rb').nth(1).tap(); await p.waitForTimeout(150); const f0 = await p.innerText('#trd-fc'); await p.waitForTimeout(1300); if (f0 !== await p.innerText('#trd-fc')) fail('pause', 'the clock ran'); await chk('player paused');
    await p.locator('#trp .gt-rb').nth(1).tap(); await p.locator('#trp .wtr-min').first().tap(); await p.waitForTimeout(200); await chk('pill'); await shot('8pill'); await p.locator('#trp .wtp-o').tap();
    const r0 = await p.evaluate(() => trdAt(trdEl()).i); await p.locator('#trp .gt-rb').nth(2).tap(); await p.waitForTimeout(100); const r1 = await p.evaluate(() => trdAt(trdEl()).i); if (r1 !== r0 + 1) fail('next', [r0, r1]);
    await p.locator('#trp .gt-rb').nth(0).tap(); await p.waitForTimeout(100); if (await p.evaluate(() => trdAt(trdEl()).i) !== r0) fail('back', r0);
    const T = await p.evaluate(() => trdSum(_trp.q)); await st(T - 20); await chk('player last'); await st(T - 0.4); await p.waitForTimeout(900);
    await chk('summary'); await shot('9done');
    const L = await p.evaluate(() => { const l = loadWorkoutLog(), e = l[l.length - 1]; return { e, n: l.filter((x) => x.tread).length, done: trdS().done, said: window.__said, left: !!document.getElementById('trp') }; });
    if (L.n !== 1 || !L.done.p1 || !L.done.p1['0.0'] || L.left || L.said.length) fail('diary', L); if (lang === 'he' || lang === 'en') console.log(lang, JSON.stringify(L.e));
    const d0 = L.e.exercises[0].sets[0].dist; await p.locator('.wse .trd-rb').nth(1).tap(); const d1 = await p.evaluate(() => { const l = loadWorkoutLog(); return l[l.length - 1].exercises[0].sets[0].dist; }); if (!(d1 > d0)) fail('distance', [d0, d1]);
    await p.locator('.ws-fin').tap(); await p.waitForTimeout(200); await chk('plan after'); await shot('10plan'); if (await p.$$eval('.trd-dn u.on', (a) => a.length) !== 1) fail('dots', 0);
    await p.reload(); await p.waitForTimeout(1800); await un(); await p.evaluate(() => { enterModule('fitness'); trdOpen(); }); await un(); await chk('after reload'); if (await p.evaluate(() => { const x = trdNext(trdPlan('p1')); return x.w + '.' + x.s; }) !== '0.1') fail('plan not kept', 0);
    // by time: 15 minutes, one tap more, and exactly that long
    await p.evaluate(() => { trdS().tab = 'one'; trdOpen(); }); await p.waitForTimeout(100); await p.locator('.trd-fr').tap(); await p.waitForTimeout(150); await shot('13free');
    await p.locator('.trd-ti .trd-rb').nth(1).tap(); await chk('free 20'); await click(`[onclick="trdStep('fk','run')"]`); await chk('free run'); await shot('14freerun'); await click(`[onclick="trdStep('fk','walk')"]`);
    await p.locator('.trd .tmz-go').tap(); await p.waitForTimeout(200); await chk('free prep'); await st(100); await chk('free run on'); await shot('15freeplay');
    const FT = await p.evaluate(() => trdSum(_trp.q)); await st(FT - 0.4); await p.waitForTimeout(900); await chk('free summary'); await shot('16freedone');
    const FE = await p.evaluate(() => { const l = loadWorkoutLog(); return l[l.length - 1]; }); if (FT !== 1200 || FE.duration !== 20 || !(FE.exercises[0].sets[0].dist > 1500)) fail('free diary', [FT, FE]); await p.evaluate(() => fitEndGo());
    await p.evaluate(() => { _fitView = 'history'; renderFitness(); }); await p.waitForTimeout(150); await shot('11history'); await p.evaluate(() => fitOpenSummary(loadWorkoutLog().length - 1)); await p.waitForTimeout(300); await shot('12summary');
    await c.close();
  }));
  console.log(n + ' screens, ' + bad + ' bad'); await b.close();
})();
