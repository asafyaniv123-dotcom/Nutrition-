// node summary-walk.cjs <dev url> <out dir> <lang,lang,…> [width=390] [height=844] - three example workouts and their summaries (27 Dec): strength
//   with two earlier ones behind it (records, more, less, a first time), body weight with a hold, a run. Notes on the exercise from the set
//   screen and from the summary, kept with that workout and waiting on the exercise. Example data lives in the browser it opens and nowhere else.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [url, out, langs, width, height] = process.argv.slice(2), W = +width || 390, H = +height || 844; fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(); let bad = 0, n = 0;
  await Promise.all(langs.split(',').map(async (lang) => {
    const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    await c.addInitScript((l) => { for (const p of ['', 'dev:']) { localStorage.setItem(p + 'app_onboarded', '1'); localStorage.setItem(p + 'app_lang', l); localStorage.setItem(p + 'greet_name', l === 'he' ? 'אסף' : 'Alex'); } }, lang);
    const NX = lang === 'he' ? 'בפעם הבאה 24' : 'Next time 24', p = await c.newPage(), fail = (w, x) => { bad++; console.log(lang, W, w, JSON.stringify(x)); };
    p.on('pageerror', (e) => fail('ERROR', e.message));
    await p.goto(url); await p.waitForTimeout(2500);
    const un = () => p.evaluate(() => { for (const i of ['door', 'dev-badge']) { const d = document.getElementById(i); if (d) d.remove(); } try { asetClose(); } catch (e) {} });
    await un(); await p.evaluate(() => { enterModule('fitness'); window.beemPR = () => {}; }); await p.waitForTimeout(700); await un();
    const shot = async (k, full) => { if (full) { const h = await p.evaluate(() => document.documentElement.scrollHeight); await p.setViewportSize({ width: W, height: Math.min(h, 4200) }); await p.waitForTimeout(500); } await p.screenshot({ path: path.join(out, lang + '-' + W + '-' + k + '.png') }); if (full) await p.setViewportSize({ width: W, height: H }); };
    const chk = async (w) => { n++; const x = await p.evaluate((he) => { const o = [], R = document.getElementById('content'), t = R.innerText.replace(/המושב על 4|בפעם הבאה 24/g, '');
      if (/NaN|undefined|\bnull\b|\{\w+\}/.test(t)) o.push('hole'); if (!he && /[\u05d0-\u05ea]/.test(t)) o.push('hebrew ' + t.match(/.{0,10}[\u05d0-\u05ea]+.{0,10}/)[0]);
      if (document.documentElement.scrollWidth > innerWidth) o.push('sideways'); R.querySelectorAll('button,.ws-z span,.wsh-st b,.wsh-w b,.wsh-w em').forEach((e) => { if (e.scrollWidth > e.clientWidth + 2 && !e.matches('.fx-tab')) o.push('clipped ' + e.innerText.slice(0, 30)); }); return o; }, lang === 'he'); if (x.length) fail(w, x); };
    // the same summary as it is met: screen by screen, then back to the one page the rest of the walk reads
    const steps = async (k) => { const S = await p.evaluate(() => fsqSteps(_fitSummaryEntry)); if (S.join() !== 'win,hard,feel,did,' + (k === 'q3run' ? '' : 'next,') + 'end') fail(k, S); await p.evaluate(() => { window.fitTalk = () => {}; });
      for (let i = 0; i < S.length; i++) { await p.waitForTimeout(700); await chk(k + ' ' + S[i]); const x = await p.evaluate((s) => { const N = document.querySelector('.wsq-n button').getBoundingClientRect(), L = [...document.querySelectorAll(s === 'did' ? '.wsq-o' : '.wsq-o,.wsh,.ws-s,.wsq-l,.wsq-talk')].map((e) => e.getBoundingClientRect().bottom), F = new Set([...document.querySelectorAll('.wsq *')].filter((e) => e.offsetWidth).map((e) => getComputedStyle(e).fontFamily)); return [N.bottom <= innerHeight, Math.max(0, ...L) < N.top, F.size, scrollY]; }, S[i]); if (x + '' !== 'true,true,1,0') fail(k + ' ' + S[i], x);
        await shot(k + '-' + (i + 1) + S[i]); if (S[i] === 'did' || S[i] === 'end') { for (const d of await p.locator('.wsq-d > summary').all()) await d.tap(); await chk(k + ' open ' + S[i]); await shot(k + '-' + (i + 1) + S[i] + '-open', true); } if (S[i] === 'hard' || S[i] === 'feel') { await p.locator('.wsq-o').nth(S[i] === 'hard' ? 2 : 3).tap(); } else if (i < S.length - 1) await p.locator('.wsq-n button').tap(); }
      const a = await p.evaluate(() => { const e = loadWorkoutLog().slice(-1)[0]; _fsq.at = 0; renderFitness(); return [e.hard, e.feel]; }); if (a + '' !== '3,4') fail(k + ' answers', a); await p.waitForTimeout(300); };
    // two weeks behind, then today: by the app's own functions, one set at a time through its own boxes
    await p.evaluate(() => { const D = 864e5, now = Date.now(), nm = (id) => exAll().find((e) => e.id === id).n; window.__n = nm;
      const S = (w, r) => r.map((x, i) => ({ weight: w[i] ?? w[0], reps: x, rpe: 7 + i * 0.5 })), mk = (d, m, L) => ({ date: now - d * D, name: _t('אימון חדש'), duration: m, exercises: L.map(([id, w, r]) => ({ name: nm(id), targetSets: r.length, targetReps: 10, sets: S(w, r), warm: [] })) });
      saveWorkoutLog([mk(10, 48, [['x1', [55], [10, 9, 8]]]), mk(4, 52, [['x1', [60], [10, 9, 8]], ['x6', [22], [10, 10, 9]]])]); prsRebuild(); });
    const go = async (names) => { await p.evaluate((L) => { startEmptyWorkout(); L.forEach((i) => { const e = exAll().find((x) => x.id === i); _exPick(e.n, e); }); exClose(); renderFitness(); }, names); await p.waitForTimeout(300); await p.locator('.fws .xd-pick').tap(); await p.waitForTimeout(400); await p.locator('.fgo').tap().catch(() => {}); await p.waitForTimeout(500); };
    const set = async (w, r, e) => { if (w !== null) await p.fill('#fit-w', String(w)); await p.fill('#fit-r', String(r)); await p.evaluate((x) => { _fitRpe = x; }, e); await p.locator('.fw2-log').tap(); await p.waitForTimeout(150); };
    await go(['x1', 'x6', 'x2']);
    await p.locator('.fw2-note').tap(); await p.waitForTimeout(500); if (!await p.evaluate(() => document.activeElement.matches('.fx-note'))) fail('note', 'the box is not ready to write in'); await p.keyboard.type(lang === 'he' ? 'המושב על 4' : 'Seat on 4'); await shot('n1writing'); await p.locator('.fw2-pc').tap(); await p.waitForTimeout(300);
    if (!await p.$('.fw2-note.has')) fail('note', 'not shown after writing'); await p.evaluate(() => scrollTo(0, 0)); await chk('set screen'); await shot('n2set');
    const set3 = async (L) => { for (const s of L) await set(...s); };
    await set3([[62.5, 10, 7], [62.5, 9, 8], [62.5, 8, 9]]); await set3([[22, 10, 7], [22, 9, 8], [22, 8, 9]]); await set3([[20, 12, 6], [20, 12, 7], [20, 10, 8]]);
    await p.evaluate(() => { _fitWorkout.startTime = Date.now() - 51 * 6e4; restStop(); finishWorkout(); }); await p.waitForTimeout(1800);
    await p.evaluate(() => { const c = document.querySelector('.beem-card'); if (c) c.remove(); }); await steps('q1strength'); await chk('summary'); const nt = await p.evaluate(() => [...document.querySelectorAll('.ws-xn')].map((e) => e.classList.contains('has'))); if (JSON.stringify(nt) !== '[true,false,false]') fail('summary notes', nt);
    await p.locator('.ws-xn').nth(1).tap(); await p.keyboard.type(NX); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(150);
    const kept = await p.evaluate(() => { const l = loadWorkoutLog(), e = l[l.length - 1]; return [e.exercises[0].note, e.exercises[1].note, exNoteGet(__n('x6')), document.querySelectorAll('.ws-xn.has').length]; }); if (!kept[0] || kept[1] !== NX || kept[2] !== NX || kept[3] !== 2) fail('summary note', kept);
    await shot('s1strength', true);
    // an old summary keeps its own words; writing there does not touch what waits for next time
    await p.evaluate(() => { _fitSummaryEntry = loadWorkoutLog()[1]; renderFitSummary(); }); await p.waitForTimeout(300); await p.locator('.ws-xn').first().tap(); await p.keyboard.type('old'); await p.evaluate(() => document.activeElement.blur()); const o = await p.evaluate(() => [loadWorkoutLog()[1].exercises[0].note, exNoteGet(__n('x1'))]); if (o[0] !== 'old' || o[1] === 'old') fail('old note', o); await chk('old summary');
    // body weight with a hold, then a run
    const ids = await p.evaluate(() => ['x18', exAll().find((e) => FIT_HOLD[e.id] && !e.st && !/wall/i.test(e.en)).id, exAll().find((e) => /^(run|running|treadmill run)/i.test(e.en)).id]);
    // both had an earlier one: they get the comparison and the record that a workout with weights gets
    await p.evaluate((I) => { const N = (i) => exAll().find((e) => e.id === i).n, l = loadWorkoutLog(), D = Date.now() - 5 * 864e5; l.splice(0, 0, { date: D, name: _t('אימון חדש'), duration: 15, exercises: [{ name: N(I[0]), targetSets: 3, targetReps: 10, warm: [], sets: [12, 12, 10].map((r) => ({ reps: r })) }, { name: N(I[1]), targetSets: 3, targetReps: 10, warm: [], sets: [40, 40, 40].map((r) => ({ reps: r })) }] }, { date: D + 1e3, name: _t('אימון חדש'), duration: 30, exercises: [{ name: N(I[2]), targetSets: 1, targetReps: 0, warm: [], sets: [{ mins: 30, dist: 4600 }] }] }); l.sort((a, b) => a.date - b.date); saveWorkoutLog(l); }, ids);
    const two = async (w, pr) => { const x = await p.evaluate(() => [document.querySelectorAll('.ws-cmp').length, document.querySelectorAll('.ws-r .ws-pr').length, !!document.querySelector('.wsh-w em,.wse-w .ws-pr')]); if (JSON.stringify(x) !== JSON.stringify([1, pr, true])) fail(w + ' against last time', x); };
    await p.evaluate(() => { _fitView = 'home'; renderFitness(); }); await go([ids[0], ids[1]].filter(Boolean));
    for (let k = 0; k < 6; k++) { const w = await p.$('#fit-w'); await set(w ? '' : null, k < 3 ? 15 - k : 40, 6 + k % 3); }
    await p.evaluate(() => { _fitWorkout.startTime = Date.now() - 18 * 6e4; restStop(); finishWorkout(); }); await p.waitForTimeout(900); await p.evaluate(() => { const c = document.querySelector('.beem-card'); if (c) c.remove(); }); await steps('q2body'); await chk('body weight'); await two('body weight', 1); await shot('s2body', true);
    await p.evaluate(() => { _fitView = 'home'; renderFitness(); }); await go([ids[2]]); await p.fill('#fit-mins', '32'); await p.fill('#fit-dist', '5.2'); await p.locator('.fw-addcell .fw-add').tap(); await p.waitForTimeout(200);
    await p.evaluate(() => { _fitWorkout.startTime = Date.now() - 32 * 6e4; finishWorkout(); }); await p.waitForTimeout(900); await p.evaluate(() => { const c = document.querySelector('.beem-card'); if (c) c.remove(); }); await steps('q3run'); await chk('run'); await two('run', 0); if (await p.$('.ws-go')) fail('run', 'a goal of 0 reps'); await shot('s3run', true);
    await c.close();
  }));
  console.log(n + ' screens, ' + bad + ' bad'); await b.close();
})();
