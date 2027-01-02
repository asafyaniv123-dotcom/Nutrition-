// node tools/test-watch.cjs [out dir] [language] - what comes in from Apple Health, with a made-up watch (?try=watch's shapes): one run is one
// entry whichever way it was also written, a deleted one stays deleted, the day's energy is counted once, and nothing of it reaches
// the AI before the full privacy screen was approved. With an out dir it also takes the pictures. Needs: python3 -m http.server 8123 in the repo.
const { chromium } = require('playwright'), path = require('path'), out = process.argv[2], lang = process.argv[3] || 'he';
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: out ? 2 : 1, locale: 'he-IL', timezoneId: 'Asia/Jerusalem' });
  await c.addInitScript((lang) => { const s = (k, v) => { if (!localStorage.getItem('dev:' + k)) localStorage.setItem('dev:' + k, v); }; s('app_onboarded', '1'); s('app_lang', lang); s('greet_name', 'נועה'); }, lang);
  await c.route((u) => u.pathname.endsWith('/dev/'), async (r) => { const q = await r.fetch(); let t = await q.text(); t = t.replaceAll('env(safe-area-inset-top)', '47px').replaceAll('env(safe-area-inset-top,0px)', '47px').replaceAll('env(safe-area-inset-bottom)', '34px').replaceAll('env(safe-area-inset-bottom,0px)', '34px'); await r.fulfill({ response: q, body: t }); });
  const p = await c.newPage(); let bad = 0; p.on('pageerror', (e) => { bad++; console.log('ERROR', e.message); });
  await p.goto('http://localhost:8123/dev/'); await p.waitForTimeout(3500);
  const clean = () => p.evaluate(() => { document.querySelectorAll('#door,#splash').forEach((d) => d.remove()); [...document.body.children].forEach((d) => { if (/^DEV /.test(d.textContent)) d.style.opacity = 0; }); try { asetClose(); } catch (e) {} });
  await clean();
  const R = await p.evaluate(() => {
    const T = [], ok = (n, v, x) => T.push([n, v, x]), day = new Date(appNow()); day.setHours(12, 0, 0, 0); const noon = day.getTime() - 864e5, H = 36e5;   // yesterday
    const W = (id, kind, at, secs, dist, o) => Object.assign({ id, kind, start: at, end: at + secs * 1e3, secs, dist, steps: 9000, source: 'x' }, o), run = W('a', 'run', noon - 4 * H, 3796, 11020);
    const go = (log, list) => { saveWorkoutLog(log); localStorage.removeItem('health_off'); hkTake(list); return loadWorkoutLog(); };
    let L = go([], [run]); ok('comes in', L.length === 1 && fitMetres(L[0]) === 11020 && L[0].duration === 63, L);
    hkTake([run]); ok('twice the same', loadWorkoutLog().length === 1);
    ok('pace', fmtPace(11020, L[0].exercises[0].sets[0].mins, 1).replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 1632) === '5:44', fmtPace(11020, L[0].exercises[0].sets[0].mins, 1));
    L = go([], [run, W('b', 'run', noon - 4 * H + 2e4, 3790, 11060)]); ok('watch and Strava', L.length === 1);
    const hand = (o) => Object.assign({ date: noon, name: 'ריצה', type: 'cardio', duration: 60, exercises: [], feel: 5 }, o);
    L = go([hand()], [run]); ok('by hand first', L.length === 1 && L[0].feel === 5 && fitMetres(L[0]) === 11020 && L[0].date === run.end, L);
    hkTake([run]); ok('by hand, again', loadWorkoutLog().length === 1);
    L = go([hand({ duration: 20 })], [run]); ok('another run that day', L.length === 2);
    L = go([hand({ type: 'yoga', name: 'יוגה', date: run.end })], [run]); ok('yoga is not a run', L.length === 2);
    L = go([{ date: run.end + 6e4, name: 'הליכון', duration: 62, tread: { secs: 3720, q: [] }, exercises: [{ name: 'הליכון', sets: [{ mins: 62, dist: 10000 }] }] }], [run]); ok('our treadmill', L.length === 1 && fitMetres(L[0]) === 10000);
    L = go([{ date: run.end + 6e4, name: 'רגליים', duration: 90, exercises: [{ name: 'סקוואט', sets: [{ weight: 60, reps: 8 }] }] }], [run]); ok('a run inside a lifting session is kept', L.length === 2);
    L = go([], [run]); let l2 = loadWorkoutLog(); ok('by hand later', hkLate(l2, hand({ feel: 4 })) && l2[0].feel === 4 && !hkLate(l2, hand()), l2);
    hkForget(l2[0]); saveWorkoutLog([]); hkTake([run]); ok('deleted stays deleted', loadWorkoutLog().length === 0);
    L = go([], [W('w', 'walk', noon, 300, 400)]); ok('a short walk is steps', L.length === 0);
    const d = appDayOf(run.end); L = go([], [run]); localStorage.removeItem('steps_' + d); hkSteps({ [d]: 14380 });
    ok('energy once', actState(d).steps === 5380 && actState(d).cardio_min === 63, actState(d)); ok('not to the coach', actCtx(d) === null, actCtx(d)); ok('not to the chat', JSON.stringify(ftkFacts(L[0])).indexOf('11020') < 0);
    localStorage.setItem('ai_ok', '1'); ok('an older yes is not enough', actCtx(d) === null && !hkAI());
    localStorage.setItem('privacy_ok', '1'); ok('after the full screen it is told', actCtx(d).cardio_min === 63 && actCtx(d).steps === 5380 && JSON.stringify(ftkFacts(L[0])).indexOf('11020') > 0, [actCtx(d), ftkFacts(L[0])]);
    ok('the chat about the week too', JSON.stringify(HCH_READ.get_fitness().recent_workouts).indexOf('"distance_m":11020') > 0, HCH_READ.get_fitness().recent_workouts);
    { const R = go([], [W('r', 'cycle', noon, 3600, 25000)]); ok('a ride stays out', R.length === 1 && !HCH_READ.get_fitness().recent_workouts.length && actState(d, 1).cardio_min === 0 && JSON.stringify(ftkFacts(R[0])).indexOf('25000') < 0, actState(d, 1)); saveWorkoutLog(L); }
    localStorage.setItem('ai_ok', '0'); ok('switched off, it stops', actCtx(d) === null && JSON.stringify(ftkFacts(L[0])).indexOf('11020') < 0 && !HCH_READ.get_fitness().recent_workouts.length); localStorage.removeItem('ai_ok'); localStorage.removeItem('privacy_ok');
    saveSteps(d, 20000, 'manual'); hkSteps({ [d]: 15000 }); ok('a higher number by hand stays', stepsOf(d) === 20000);
    localStorage.removeItem('steps_' + d); saveWorkoutLog([]); return T;
  });
  R.forEach((r) => { if (!r[1]) { bad++; console.log('FAIL', r[0], JSON.stringify(r[2])); } }); console.log(R.length, 'checks,', bad, 'failed');
  if (out) {
    const shot = async (n, full) => { await p.waitForTimeout(900); await clean(); const w = await p.evaluate(() => document.documentElement.scrollWidth); if (w > 390) { bad++; console.log(n, 'sideways', w); } await p.screenshot({ path: path.join(out, n + '.png'), fullPage: !!full }); };
    await p.evaluate(() => { enterModule('fitness'); }); await p.waitForTimeout(600); await p.evaluate(() => { _fitView = 'history'; renderFitness(); }); await shot('0-history');
    await p.evaluate(() => { const g = enterModule; window.__TRY__ = { go: 'watch', sample: false }; TRY_ROUTES.watch(); }); await p.waitForTimeout(700); await shot('1-connect');
    await p.evaluate(() => document.querySelectorAll('.hk-w')[1].open = true); await p.evaluate(() => scrollTo(0, 9999)); await shot('2-garmin');
    await p.evaluate(() => scrollTo(0, 0)); await p.locator('.hk-t .ws-fin').tap(); await shot('3-connected');
    await p.evaluate(() => { _fitView = 'home'; renderFitness(); scrollTo(0, 0); }); await shot('4-arrived');
    await p.locator('.hk-new').tap(); await p.waitForTimeout(3600); await shot('5-summary', 0); await p.screenshot({ path: path.join(out, '5-summary-whole.png'), fullPage: true });
    await p.evaluate(() => { _fitView = 'steps'; renderFitness(); scrollTo(0, 0); }); await shot('6-steps', 1);
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
