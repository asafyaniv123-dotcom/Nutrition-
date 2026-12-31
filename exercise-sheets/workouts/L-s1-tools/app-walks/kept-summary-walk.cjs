// node kept-summary-walk.cjs <url> - a workout opened from the log shows the summary its owner saw when it ended (Asaf, 31 Dec).
//   Every workout of six sample weeks is ended on its own day, with only what came before it in the log; then it is answered,
//   noted and photographed, later workouts are added, and it is opened from "tracking" today. The parts must read the same.
const { chromium } = require('playwright'); const url = process.argv[2];
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 797 }, isMobile: true, hasTouch: true }), p = await c.newPage(); let bad = 0, n = 0;
  p.on('pageerror', (e) => { bad++; console.log('ERROR', e.message); });
  await c.addInitScript(() => { for (const k of ['', 'dev:']) { localStorage.setItem(k + 'app_onboarded', '1'); localStorage.setItem(k + 'app_lang', 'he'); localStorage.setItem(k + 'greet_name', 'א'); } });
  await p.goto(url); await p.waitForTimeout(3300);
  const L = await p.evaluate(async () => {
    document.querySelectorAll('#door,#splash').forEach((d) => d.remove()); enterModule('fitness'); try { asetClose(); } catch (e) {} await new Promise((r) => exLoad(r));
    const N = new Date(); N.setHours(9, 40, 0, 0); const at = (d) => +N - d * 864e5, S = (w, r, k, q) => Array.from({ length: k }, (_, i) => ({ weight: w, reps: r - (i > 1 && r > 9 ? 1 : 0), rpe: q + i * .5 })), X = (a, q) => a.map((x) => ({ name: x[0], targetSets: 3, targetReps: 10, sets: S(x[1], x[2], 3, q) }));
    const l = []; const add = (d, o) => l.push(Object.assign({ date: at(d) }, o));
    const legs = [[15, 10, 15, 15], [15, 10, 15, 15], [17.5, 10, 17.5, 15], [15, 10, 17.5, 17.5], [20, 12.5, 17.5, 20]], arms = [[30, 10, 9], [32.5, 10, 9], [32.5, 9, 10], [35, 10, 10]];
    [37, 30, 23, 9, 0].forEach((d, k) => add(d, { name: 'רגליים', duration: 45 - k, exercises: X([['סקוואט בסמית׳', legs[k][0], 10], ['דדליפט על רגל אחת', legs[k][1], 8 + k], ['הרמת עקבים בסמית׳', legs[k][2], 10], ['היפ ת׳ראסט בסמית׳', legs[k][3], 10]], k % 2 ? 9 : 6) }));
    [35, 27, 12, 4].forEach((d, k) => add(d, { name: 'חזה', duration: 38, exercises: X([['לחיצת חזה במכונה', arms[k][0], 10], ['לחיצת כתפיים עם משקולות', arms[k][1], 9], ['כפיפת מרפקים עם משקולות', arms[k][2], 10]], 7) }));
    [33, 21, 8, 2].forEach((d, k) => add(d, { name: 'הליכה בהליכון', duration: 30 + k, exercises: [{ name: 'הליכה בהליכון', sets: [{ mins: 30 + k, dist: [2100, 2500, 2400, 3100][k] }] }], tread: { secs: (30 + k) * 60, q: [['w', 300, 4.5, 0], ['h', 1200, 6, 4], ['c', 300, 4, 0]], c: 'x' } }));
    [19, 6].forEach((d, k) => add(d, { name: 'משקל גוף', duration: 20, exercises: [{ name: 'שכיבות סמיכה', targetReps: 12, sets: S(0, 10 + 2 * k, 3, 7) }, { name: 'סקוואט', targetReps: 12, sets: S(0, 15, 3, 6) }] }));
    [14, 3].forEach((d) => add(d, { name: 'Tabata', timer: 'tabata', duration: 4, rounds: 8, work: 20, rest: 10, exercises: [] }));
    [16, 5].forEach((d) => add(d, { name: 'אימון על זמן', duration: 12, follow: { work: 30, rest: 15, sets: 3, secs: 720, cool: 0 }, exercises: [{ name: 'שכיבות סמיכה', sets: [], timed: [30, 30, 30] }, { name: 'סקוואט', sets: [], timed: [30, 30, 30] }] }));
    return l.sort((a, z) => a.date - z.date); });
  const read = () => p.evaluate(() => { const o = {}; document.querySelectorAll('#content .fsa-n,#content .fsa-x,#content .fsa-h,#content .fsa-i,#content .fsq-m,#content .wse-c').forEach((e) => { const q = e.cloneNode(true); q.querySelectorAll('.fsa-g small,.wse-w>small:first-child').forEach((x) => x.remove()); o[e.className.replace(/\b(ws-s|wsq-\w+)\b/g, '').trim()] = q.textContent.replace(/\s+/g, ' ').trim(); }); return o; });
  const now = Date.now(), seen = [];
  for (let i = 0; i < L.length; i++) { await p.clock.setFixedTime(L[i].date + 6e4);
    await p.evaluate(([l, i]) => { saveWorkoutLog(l.slice(0, i + 1)); fitEndShow(loadWorkoutLog()[i]); _fsq.seen = 1; renderFitness(); }, [L, i]); await p.waitForTimeout(60); seen.push(await read());
    L[i] = Object.assign(L[i], { hard: 1 + i % 5, feel: 1 + (i + 2) % 5, note: 'הערה ' + i, photo: 'data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=' }); }
  await p.clock.setFixedTime(now);
  await p.evaluate((l) => { saveWorkoutLog(l); }, L);
  for (let i = 0; i < L.length; i++) { n++; await p.evaluate((i) => fitOpenSummary(i), i); await p.waitForTimeout(60); const o = await read();
    for (const k of new Set([...Object.keys(o), ...Object.keys(seen[i])])) if (o[k] !== seen[i][k]) { bad++; console.log(i, L[i].name, k, '\n   then:', seen[i][k], '\n   now: ', o[k]); }
    const a = await p.evaluate(() => [[...document.querySelectorAll('.wse-h')].findIndex((x) => x.classList.contains('on')) + 1, [...document.querySelectorAll('.wse-f')].findIndex((x) => x.classList.contains('on')) + 1, (document.getElementById('ws-no') || {}).value, !!document.querySelector('.ws-ph img')]);
    if (a.join() !== [L[i].hard, L[i].feel, L[i].note, true].join()) { bad++; console.log(i, L[i].name, 'answers, note, photo', a); } }
  console.log(n + ' workouts, ' + bad + ' bad'); await b.close(); process.exit(bad ? 1 : 0);
})();
