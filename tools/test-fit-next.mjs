/* The next workout's targets (31 Dec): what each rule answers, the same on the summary, in the talk and when the next workout opens.
 *   python3 -m http.server 8123 &   node tools/test-fit-next.mjs [folder for pictures] */
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = process.argv[2]; if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (n, v, x) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, v ? '' : JSON.stringify(x)); };
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: OUT ? 3 : 1, locale: 'he-IL', timezoneId: 'Asia/Jerusalem', isMobile: true, hasTouch: true, serviceWorkers: 'block' });
if (!OUT) await c.route((u) => !/localhost/.test(u.host), (r) => r.abort()); else await c.route((u) => !/localhost|fonts\.g/.test(u.host), (r) => r.abort());
const p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => ok('page error', false, e.message));
await p.goto('http://localhost:8123/dev/index.html?try=fitness'); await p.waitForTimeout(2500);
/* the rule itself */
const R = await p.evaluate(() => {
  const N = (id) => exAll().find((x) => x.id === id).n, sq = 'x1', out = {};
  const go = (k, id, w, reps, rpe, target, extra) => { const x = { name: N(id), targetReps: target, sets: reps.map((r) => ({ weight: w, reps: r, rpe })) }, e = Object.assign({ date: Date.now(), name: 'a', exercises: [x] }, extra && extra.e); if (extra && extra.note) x.note = extra.note; const a = nextAdvice(x.name, x.sets, target, e); out[k] = [a.w, a.r, a.dir, a.why]; };
  go('done', sq, 60, [10, 10, 10], null, 10); go('easy', sq, 60, [10, 10, 10], 4, 10); go('very easy', sq, 60, [10, 10, 10], 1, 10); go('light and very easy', sq, 15, [10, 10, 10], 1, 10);
  go('to the end', sq, 60, [10, 10, 10], 10, 10); go('short', sq, 60, [10, 9, 8], null, 10); go('short but easy', sq, 60, [10, 9, 8], 3, 10); go('far short', sq, 60, [5, 4, 4], null, 10);
  go('workout too hard', sq, 60, [10, 10, 10], null, 10, { e: { hard: 5 } }); go('workout very easy', sq, 60, [10, 10, 10], null, 10, { e: { hard: 1 } });
  go('body', 'x67', 0, [10, 10, 10], null, 10); go('body easy', 'x67', 0, [9, 9, 9], 1, 10); go('body short', 'x67', 0, [7, 6, 6], null, 10); go('body many', 'x67', 0, [22, 20, 20], 3, 10); go('body hard', 'x67', 0, [10, 10, 10], 10, 10);
  go('note', 'x67', 0, [9, 9, 9], null, 10, { note: 'היה ממש קל' }); go('note not', 'x67', 0, [9, 9, 9], null, 10, { note: 'לא היה קל מדי' });
  go('workout note, his word', 'x67', 0, [9, 9, 9], null, 10, { e: { note: 'הסקוואט היה קשה. בכסא קומר היה ממש קל' } }); go('note about another', 'x67', 0, [9, 9, 9], null, 10, { e: { note: 'הסקוואט היה ממש קל' } });
  go('a question', 'x67', 0, [9, 9, 9], null, 10, { e: { note: 'כיסא רומי קל מדי?' } }); go('assisted', 'x33', 30, [10, 10, 10], null, 10); go('hold', 'x148', 0, [30, 30], null, 30); go('hold easy', 'x148', 0, [30, 30], 2, 30);
  out.en = feltNamed('Bench press was very easy but the roman chair was too hard', [N('x1'), N('x67')]); out.n = [N('x1'), N('x67')];
  return out;
});
for (const [k, w, r] of [['done', 62.5, 10], ['easy', 65, 10], ['very easy', 70, 10], ['light and very easy', 17.5, 10], ['to the end', 60, 10], ['short', 60, 10], ['short but easy', 60, 10], ['far short', 57.5], ['workout too hard', 60, 10], ['workout very easy', 65, 10],
  ['body', 0, 11], ['body easy', 0, 13], ['body short', 0, 8], ['body many', 0, 20], ['body hard', 0, 10], ['note', 0, 13], ['note not', 0, 10], ['workout note, his word', 0, 13], ['note about another', 0, 10], ['a question', 0, 10], ['assisted', 27.5, 10], ['hold', 0, 35], ['hold easy', 0, 45]])
  { ok(k, R[k][0] === w && (r === undefined || R[k][1] === r) && R[k][3], R[k]); console.log('       ' + R[k].join(' | ')); }
ok('English words, two exercises in one line', R.en[R.n[0]] === 2 && R.en[R.n[1]] === 9.5, R.en);
/* his workout of 31 Dec, as his targets tell it: the weights one step under them, the back raise 9 reps and very easy */
await p.evaluate(() => {
  localStorage.setItem('greet_name', 'אסף');
  const find = (q) => exAll().find((x) => x.n === q).n, S = (w, r, n = 3) => Array.from({ length: n }, () => ({ weight: w, reps: r, rpe: null }));
  const X = [['סקוואט בסמית׳', 15, 10], ['דדליפט על רגל אחת', 10, 10], ['הרמת עקבים בסמית׳', 15, 10], ['קירוב ירך בפלאנק קופנהגן', 0, 10], ['היפ ת׳ראסט בסמית׳', 15, 10], ['הרמת גב 45 מעלות', 0, 9]];
  _fitWorkout = { name: 'אימון חדש', startTime: Date.now() - 48 * 60000, currentEx: 0, exercises: X.map(([n, w, r]) => ({ name: find(n), targetReps: 10, targetSets: 3, warm: [], sets: S(w, r) })) };
  _fitWorkout.exercises[5].note = 'היה ממש קל'; finishWorkout();
}); await p.waitForTimeout(1200);
for (let i = 0; i < 8 && !(await p.locator('.ws-go').count()); i++) { const s = await p.evaluate(() => fsqNow(_fitSummaryEntry)); if (s === 'hard' || s === 'feel') await p.locator('.wsq-o').nth(2).tap(); else await p.evaluate(() => fsqGo(1)); await p.waitForTimeout(900); }
const rows = await p.evaluate(() => [...document.querySelectorAll('.ws-go')].map((e) => e.innerText.replace(/\n+/g, ' | '))); console.log(rows.join('\n'));
ok('six targets, each with its why', rows.length === 6 && await p.locator('.ws-go small').count() === 6, rows);
ok('the back raise went up', /13 חזרות/.test(rows[5]), rows[5]);
const fit = () => p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, cut: [...document.querySelectorAll('.ws-go *,.wtk-r *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < 0 || r.right > innerWidth + 1); }).length, fonts: new Set([...document.querySelectorAll('.ws-go *,.wtk-r *')].map((e) => getComputedStyle(e).fontFamily)).size }));
ok('nothing cut', ((f) => f.over <= 0 && !f.cut && f.fonts === 1)(await fit()), await fit());
if (OUT) { await p.evaluate(() => { document.querySelectorAll('[id*=dev],.dev-badge').forEach((e) => { if (/DEV|דוגמה/.test(e.textContent) && e.textContent.length < 40) e.remove(); }); }); await p.waitForTimeout(500); await p.screenshot({ path: OUT + '/targets.png' }); }
const goals = await p.evaluate(() => _fitSummaryEntry.exercises.map((x) => fsgGoal(x, _fitSummaryEntry)));
await p.evaluate(() => { fitTalk(_fitSummaryEntry); }); await p.waitForTimeout(1200); await p.evaluate(() => ftkShow('next')); await p.waitForTimeout(1600);
const t = await p.evaluate(() => document.querySelector('.wtk').innerText);
ok('the talk says the same, with the why', goals.every((g) => t.includes(g.why)) && /13/.test(t), t); ok('talk: nothing cut', ((f) => f.over <= 0 && !f.cut && f.fonts === 1)(await fit()), await fit());
if (OUT) await p.screenshot({ path: OUT + '/talk-next.png' });
const pre = await p.evaluate(() => _fitSummaryEntry.exercises.map((x) => { const a = exPrefill({ name: x.name, targetReps: 10, sets: [], plan: [{ w: 0, r: 10 }, { w: 0, r: 10 }] }); return [a.w || 0, a.r]; }));
ok('the next workout opens on them', pre.every((a, i) => a[0] === goals[i].w && a[1] === goals[i].r), [pre, goals]);
/* what is written afterwards changes it too; and a target set by hand is kept */
const af = await p.evaluate(() => { const e = _fitSummaryEntry; e.note = 'קופנהגן היה קשה מדי'; const a = fsgGoal(e.exercises[3], e); fitNextPut(e.exercises[0].name, { w: 25, r: 8, at: e.date }); const h = fsgGoal(e.exercises[0], e); return [a.r, h.w, h.r, h.why]; });
ok('written after, and by hand', af[0] === 10 && af[1] === 25 && af[2] === 8 && af[3], af);
/* the longest languages */
for (const l of ['de', 'fr', 'ar', 'ja']) { await p.evaluate((l) => langSet(l), l); await p.waitForTimeout(1500); await p.evaluate(() => { _fitView = 'summary'; _fsq = { at: _fitSummaryEntry.date, i: 0, t: 0 }; const k = fsqSteps(_fitSummaryEntry); for (let i = 0; i < k.length; i++) { _fsq.i = i; renderFitness(); if (document.querySelector('.ws-go')) break; } }); await p.waitForTimeout(700); const f = await fit(), h = await p.evaluate(() => /[א-ת]/.test([...document.querySelectorAll('.ws-go small')].map((e) => e.innerText).join())); ok(l + ': fits, no Hebrew', f.over <= 0 && !f.cut && !h && await p.locator('.ws-go small').count() === 6, [f, h]); if (OUT && l === 'de') await p.screenshot({ path: OUT + '/de.png' }); }
await b.close(); console.log(bad ? bad + ' FAILED' : 'all good'); process.exit(bad ? 1 : 0);
