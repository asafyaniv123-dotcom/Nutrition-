// node empty-flow-walk.cjs <dev url> <out dir> <lang,lang,…> [width=390] [height=797] - "empty workout" by tapping (27 Dec): the sheet, a
//   muscle, exercises one after another with "start workout" waiting under the list, taking one out, the start, a set, a second and a third exercise, an exercise that was done before, a stretch.
//   On every screen: each button of the dock is whole and on top without scrolling, nothing past the edge, no Hebrew outside Hebrew.
//   Insets of an iPhone are added by hand (47 / 34), because Chrome answers 0 to env(safe-area-inset-*).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [url, out, langs, width, height] = process.argv.slice(2), W = +width || 390, H = +height || 797; fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(); let bad = 0, n = 0;
  await Promise.all(langs.split(',').map(async (lang) => {
    const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    await c.addInitScript((l) => { for (const p of ['', 'dev:']) { localStorage.setItem(p + 'app_onboarded', '1'); localStorage.setItem(p + 'app_lang', l); } }, lang);
    const p = await c.newPage(), fail = (w, x) => { bad++; console.log(lang, W, w, JSON.stringify(x)); };
    p.on('pageerror', (e) => fail('ERROR', e.message));
    await p.route((u) => u.href === url, async (r) => { const q = await r.fetch(); let t = await q.text(); t = t.replace(/env\(safe-area-inset-top(,0px)?\)/g, '47px').replace(/env\(safe-area-inset-bottom(,0px)?\)/g, '34px'); await r.fulfill({ response: q, body: t }); });
    await p.goto(url); await p.waitForTimeout(2500);
    const un = () => p.evaluate(() => { for (const i of ['door', 'dev-badge']) { const d = document.getElementById(i); if (d) d.remove(); } try { asetClose(); } catch (e) {} });
    await un(); await p.evaluate(() => { enterModule('fitness'); if (typeof beemPR === 'function') window.beemPR = () => {}; }); await p.waitForTimeout(400); await un();
    const shot = (k) => p.screenshot({ path: path.join(out, lang + '-' + W + 'x' + H + '-' + k + '.png') });
    const chk = async (w, root, need) => { n++; const x = await p.evaluate(([he, root, need]) => {
      const o = [], R = document.querySelector(root); if (!R) return ['no ' + root];
      if (/NaN|undefined|\bnull\b|\{\w+\}/.test(R.innerText)) o.push('hole');
      if (!he && /[\u05d0-\u05ea]/.test(R.innerText)) o.push('hebrew ' + R.innerText.match(/.{0,10}[\u05d0-\u05ea]+.{0,10}/)[0]);
      if (document.documentElement.scrollWidth > innerWidth) o.push('page scrolls sideways');
      R.querySelectorAll('button').forEach((e) => { if (e.scrollWidth > e.clientWidth + 2 && !e.matches('.fx-tab')) o.push('clipped ' + e.innerText.slice(0, 30)); });
      const rl = R.querySelector('.fw2-rs span'); if (rl && rl.offsetParent && rl.scrollWidth > rl.clientWidth) o.push('rest label squeezed');
      for (const s of need) { const L = [...R.querySelectorAll(s)].filter((e) => e.offsetParent && getComputedStyle(e).visibility !== 'hidden'); if (!L.length) o.push('missing ' + s);
        L.forEach((e) => { const q = e.getBoundingClientRect(); for (const y of [q.top + 3, q.bottom - 3]) { const a = document.elementFromPoint(q.left + q.width / 2, y); if (!a || !(e.contains(a) || a === e)) o.push('covered ' + s + ' ' + e.innerText.slice(0, 20)); } if (q.bottom > innerHeight - 34 || q.left < 0 || q.right > innerWidth) o.push('off screen ' + s + ' ' + Math.round(q.bottom)); }); }
      return [...new Set(o)]; }, [lang === 'he', root, need]); if (x.length) fail(w, x); };
    const PICK = ['.xd-back', '.ex-x', '.xd-two>button', '.xd-dock .xd-pick'], DOCK = ['.fw2-x', '.fw2-dock button', '.fw2-more'];
    const pick = async (mu, i, k) => { await p.locator('.gp[data-k="' + mu + '"]').tap(); await p.locator('.ex-go').tap(); await p.waitForTimeout(300); await p.locator('.ex-tile').nth(i).tap(); await p.waitForTimeout(700); await chk('page ' + k, '.ex-sheet', PICK.map((s) => (s === '.ex-x' ? '.xd-hd .ex-x' : s))); await shot('1page' + k); await p.locator('.xd-dock .xd-pick').tap(); await p.waitForTimeout(700); };
    const st = () => p.evaluate(() => ({ n: _fitWorkout.exercises.length, c: _fitWorkout.currentEx, s: _fitWorkout.exercises.map((e) => e.sets.length + '/' + e.targetSets), sheet: !!document.getElementById('ex-ov') }));
    // the start: Mip over the ready workout, on nobody's way out for more than two seconds and a half
    const start = async () => { await p.locator('.fws .xd-pick').tap(); await p.waitForTimeout(750); if (!await p.$('.fgo')) fail('go', 'no Mip'); else { if (!await p.$('.fgo-b canvas')) fail('go', 'words without Mip'); await shot('1go'); } await p.waitForTimeout(1900); if (await p.$('.fgo')) fail('go', 'still there'); };
    // through the sheet, by tapping its own row
    await p.evaluate(() => fitStartSheet()); await p.waitForTimeout(250); await p.locator('#fss-ov button[onclick*="startEmptyWorkout"]').tap(); await p.waitForTimeout(700);
    await shot('0picker'); await p.locator('#ex-ov .ex-hd .ex-x').tap(); await p.waitForTimeout(200); await chk('empty', '#content', ['button']); await shot('0empty'); await p.locator('#content button').first().tap(); await p.waitForTimeout(400);
    const BAG = ['.ex-bag-n', '.ex-bag .xd-pick'], bag = () => p.evaluate(() => ({ n: _fitWorkout.exercises.length, setup: !!_fitWorkout.setup, sheet: !!document.getElementById('ex-ov'), top: document.getElementById('ex-body') && document.getElementById('ex-body').scrollTop, inn: document.querySelectorAll('.ex-tile.in').length }));
    if (await p.$('.ex-bag:not(:empty)')) fail('bag', 'shown with nothing in it');
    await pick('חזה', 7, 'A'); let g = await bag(); if (g.n !== 1 || !g.sheet || !g.setup || g.inn !== 1 || !(g.top > 100)) fail('did not go back to the list', g); await chk('list', '.ex-sheet', BAG); await shot('1list'); if (await p.$('#ex-ov .ex-chips')) fail('kind row', 'on the list');
    await p.locator('.ex-tile.in').tap(); await p.waitForTimeout(300); if (await p.innerText('.xd-dock .xd-pick') !== await p.evaluate(() => _t('הסר מהאימון'))) fail('in', 'no remove'); await p.locator('.xd-dock .xd-pick').tap(); await p.waitForTimeout(300); g = await bag(); if (g.n !== 0 || g.inn) fail('remove', g);
    await p.locator('.ex-tile').nth(3).tap(); await p.waitForTimeout(300); await p.locator('.xd-dock .xd-pick').tap(); await p.waitForTimeout(300);
    await p.locator('.ex-back').tap(); await p.waitForTimeout(200); await chk('muscles', '.ex-sheet', BAG.concat('.ex-foot button')); await shot('1muscles'); if (await p.$('.gp.on')) fail('muscles', 'the last muscle is still chosen'); await pick('ארבע ראשי', 1, 'E');
    await p.fill('#ex-own', 'My own move'); await p.locator('.ex-add').tap(); await p.waitForTimeout(200); g = await bag(); if (g.n !== 3 || !g.sheet) fail('own', g);
    await p.locator('.ex-bag .xd-pick').tap(); await p.waitForTimeout(700); const lit = await p.evaluate(() => [document.querySelectorAll('.fws-ml span').length, [...document.querySelectorAll('.fws-mb img')].filter((i) => i.naturalWidth).length]); if (lit[0] < 2 || lit[1] !== lit[0] + 2) fail('body', lit); await chk('chosen', '#content', ['.fw2-x', '.fw2-dock button'].concat(H >= 700 ? '.fws-x' : [])); await shot('1chosen');
    // left before the start: the hub, with the choice waiting; and it comes back whole
    await p.reload(); await p.waitForTimeout(1500); await un(); await p.evaluate(() => enterModule('fitness')); await p.waitForTimeout(700); await shot('1hub'); if (!await p.$('.fw-res')) fail('hub', 'no resume card'); else await p.locator('.fw-res').tap(); await p.waitForTimeout(400);
    await p.locator('.fws-x').nth(2).tap(); await p.waitForTimeout(200); await p.locator('.fws-x').nth(1).tap(); await p.waitForTimeout(200); await p.locator('.fw2-dock .fw2-nx').tap(); await p.waitForTimeout(400); g = await bag(); if (g.n !== 1 || !g.sheet) fail('add from the chosen', g);
    await p.locator('.ex-bag .xd-pick').tap(); await p.waitForTimeout(300); await start(); let s = await st(); g = await bag(); if (s.n !== 1 || s.sheet || g.setup || s.c !== 0) fail('not started', [s, g]);
    await chk('set 1', '#content', DOCK); await shot('2set'); console.log(lang, W, H, 'below the fold:', await p.evaluate(() => document.documentElement.scrollHeight - innerHeight));
    await p.locator('.fw2-of2').tap(); await p.waitForTimeout(400); if (!await p.$('.fw2-pane')) fail('set pill', 'no pane'); await p.evaluate(() => fw2Pane('')); await p.evaluate(() => scrollTo(0, 0));
    // the bar line only when there are discs to put on; it opens the drawing
    await p.locator('.fw2-rk').nth(1).tap(); if (await p.$('.fw2-load')) fail('bar line', 'shown for a dumbbell'); await p.evaluate(() => { loadKindSet(_fitWorkout.exercises[0].name, 'bar'); renderFitness(); }); await p.fill('#fit-w', '70'); await p.waitForTimeout(150); if (!await p.$('.fw2-load')) fail('bar line', 'missing'); else { await chk('bar', '#content', DOCK.concat('.fw2-load')); await shot('2bar'); await p.locator('.fw2-load').tap(); await p.waitForTimeout(400); await chk('bar drawing', '#xg-ov', []); await shot('2drawing'); await p.evaluate(() => exGearClose()); }
    await p.fill('#fit-w', '40'); await p.fill('#fit-r', '9'); await p.locator('.fw2-log').tap(); await p.waitForTimeout(500); s = await st(); if (s.s[0] !== '1/3') fail('set not logged', s);
    // the rest: chosen before the set, counted in its row after it, and nothing over the screen
    const rs = () => p.evaluate(() => { const r = document.getElementById('fw2-rs'); return { on: r.classList.contains('on'), n: Math.ceil((_restEnd - Date.now()) / 1000), t: r.querySelector('b').textContent, len: restLen(), pill: !!document.getElementById('fw-rest') }; });
    let q = await rs(); if (!q.on || q.pill || q.n < 115 || q.len !== 120) fail('rest after the set', q); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(150); await chk('after a set', '#content', DOCK); await shot('3resting');
    await p.locator('.fw2-rk').nth(1).tap(); q = await rs(); if (q.n < 130) fail('rest +15', q); await p.locator('.fw2-rk').nth(0).tap(); await p.locator('.fw2-rk').nth(0).tap(); q = await rs(); if (q.n > 106 || q.len !== 120) fail('rest -15', q);
    await p.evaluate(() => fitBack()); await p.waitForTimeout(600); if (!await p.$('#fw-rest')) fail('pill', 'none outside the workout'); await p.locator('.fw-res').tap(); await p.waitForTimeout(600); q = await rs(); if (!q.on || q.pill) fail('back to the row', q);
    await p.evaluate(() => { _restEnd = Date.now() + 600; }); await p.waitForTimeout(1200); q = await rs(); if (q.on || q.pill) fail('rest ends', q); await p.locator('.fw2-rg').tap(); q = await rs(); if (!q.on) fail('start by hand', q); await p.locator('.fw2-rg').tap(); q = await rs(); if (q.on) fail('skip', q);
    for (let i = 0; i < 7; i++) await p.locator('.fw2-rk').nth(0).tap(); q = await rs(); if (q.len !== 0) fail('off', q); await chk('rest off', '#content', DOCK); await p.locator('.fw2-rk').nth(1).tap(); await shot('3logged');
    await p.locator('.fw2-dock .fw2-nx').first().tap(); await p.waitForTimeout(400); await pick('רחב גבי', 1, 'B'); s = await st(); if (s.n !== 2 || s.c !== 1) fail('second', s);
    if (await p.inputValue('#fit-w') !== '') fail('typed carried over', await p.inputValue('#fit-w'));
    await chk('two', '#content', DOCK.concat('.fw2-plus')); await shot('4two');
    await p.locator('.fw2-plus').tap(); await p.waitForTimeout(400); await pick('ארבע ראשי', 0, 'C'); await chk('three', '#content', DOCK.concat('.fw2-plus', '.fx-tab.on')); await shot('5three');
    await p.locator('.fw2-ex .fx-tab').first().tap(); await p.waitForTimeout(300); s = await st(); if (s.c !== 0) fail('strip', s); await chk('back on the first', '#content', DOCK.concat('.fw2-plus', '.fx-tab.on')); await shot('6first');
    // finish, then the same exercise again: last time is there, and the page has its history
    await p.evaluate(() => { restStop(); finishWorkout(); }); await p.waitForTimeout(500); await p.evaluate(() => { const y = document.querySelector('.cf-yes'); if (y) y.click(); }); await p.waitForTimeout(700);
    const lg = await p.evaluate(() => loadWorkoutLog().length); if (lg !== 1) fail('log', lg);
    await p.evaluate(() => { fitwClear(); _fitView = 'home'; renderFitness(); startEmptyWorkout(); }); await p.waitForTimeout(500); await pick('חזה', 3, 'D'); await p.locator('.ex-bag .xd-pick').tap(); await p.waitForTimeout(300); await start(); await chk('again', '#content', DOCK); await shot('7again'); if (await p.inputValue('#fit-w') === '') fail('last time not offered', '');
    // the kind row is gone and a stretch is still found: under a muscle, and alone from its own screen
    await p.evaluate(() => workoutAddExercise()); await p.waitForTimeout(300); if (await p.$('#ex-ov .ex-chips')) fail('kind row', 'still there');
    const lost = await p.evaluate(() => exShown().filter((e) => !e.m.some((m) => MU_SECTIONS.some((s) => s.m.includes(m)))).map((e) => e.n)); if (lost.length) fail('no muscle leads to', lost);
    await p.evaluate(() => { exClose(); stBrowse(); }); await p.waitForTimeout(400); if (await p.evaluate(() => exList().some((e) => !e.st) || !exList().length)) fail('stretch screen', 'not stretches alone'); await shot('8stretches'); if (await p.$('.ex-tile')) { await p.locator('.ex-tile').first().tap(); await p.waitForTimeout(500); await chk('stretch', '.ex-sheet', ['.xd-back', '.xd-two>button']); await shot('8stretch'); }
    // a swap says "pick", not "add"; a run has no "log set"; a superset and the menu still open
    await p.evaluate(() => { exClose(); wxSwap(0); }); await p.waitForTimeout(300); await p.locator('.gp').first().tap(); await p.locator('.ex-go').tap(); await p.waitForTimeout(300); await p.locator('.ex-tile').first().tap(); await p.waitForTimeout(400);
    if (await p.innerText('.xd-dock .xd-pick') !== await p.evaluate(() => _t('בחר את התרגיל הזה'))) fail('swap label', await p.innerText('.xd-dock .xd-pick')); await p.locator('.xd-dock .xd-pick').tap(); await p.waitForTimeout(400); s = await st(); if (s.n !== 1) fail('swap added', s);
    const run = await p.evaluate(() => { const e = exAll().find((x) => isCardioEx(x.n)); if (!e) return ''; workoutAddExercise(); exClose(); _exPick(e.n); return e.n; }); await p.waitForTimeout(500); if (run) { await chk('cardio', '#content', DOCK); await shot('9cardio'); if (await p.$('.fw2-log')) fail('cardio', 'log set'); }
    await p.locator('.fw2-more').tap(); await p.waitForTimeout(250); await chk('menu', '#fss-ov', []); await p.evaluate(() => { fitSheetClose(); ssPickOpen(0); }); await p.waitForTimeout(250); await chk('superset', '#content', ['.fw2-dock button']);
    await p.reload(); await p.waitForTimeout(1500); await un(); await p.evaluate(() => enterModule('fitness')); await p.waitForTimeout(600); if (!await p.$('.fw2-dock')) fail('reload', 'the workout did not come back');
    await c.close();
  }));
  console.log(n + ' screens, ' + bad + ' bad'); await b.close();
})();
