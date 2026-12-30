/* The talk about a workout, driven as a person does it on a phone: finish a workout, walk the summary, press the cube, ask,
 * write to Mip (a stand-in server), accept a weight and see the next workout open on it.
 *   python3 -m http.server 8123 &   node tools/test-fit-talk.mjs [folder for pictures]
 * Not covered: the real model's words, and the keyboard of a real iPhone. */
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = process.argv[2]; if (OUT) fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch(); let bad = 0;
const ok = (n, v, x) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, v ? '' : JSON.stringify(x)); };
async function open({ lang = 'he', still = false, walk = false, hard = true } = {}) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: OUT ? 2 : 1, locale: lang === 'he' ? 'he-IL' : lang, timezoneId: 'Asia/Jerusalem', isMobile: true, hasTouch: true, serviceWorkers: 'block', reducedMotion: still ? 'reduce' : 'no-preference' });
  const S = { sent: [], reply: null, status: 200 };
  await c.route((u) => !/localhost/.test(u.host), (r) => {
    if (/\/talk(\?|$)/.test(r.request().url()) && r.request().method() === 'POST') { S.sent.push(r.request().postDataJSON()); return r.fulfill({ status: S.status, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: JSON.stringify(S.reply) }); }
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    return r.abort(); });
  const p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => ok(lang + ' page error', false, e.message));
  await p.goto('http://localhost:8123/dev/index.html?try=fitness'); await p.waitForTimeout(2500);
  if (lang !== 'he') { await p.evaluate((l) => langSet(l), lang); await p.waitForTimeout(1500); }
  await p.evaluate(({ walk }) => {
    localStorage.setItem('greet_name', 'אסף'); const find = (a) => exAll().find((x) => x.id === a).n, old = Date.now() - 5 * 864e5;
    const X = [['x1', [60, 62.5], [10, 9, 8]], ['x6', [20, 20], [10, 10, 10]], ['x2', [22.5, 22.5], [10, 9, 9]]];
    saveTemplates([{ name: 'אימון חזה', exercises: X.map(([i, w, r]) => ({ name: find(i), plan: r.map((n) => ({ w: w[0], r: n })) })) }]);
    saveWorkoutLog([[3, 0.9], [2, 0.95], [1, 1]].map(([k, f]) => ({ date: old - (k - 1) * 7 * 864e5, name: 'אימון חזה', duration: 50, exercises: X.map(([i, w, r]) => ({ name: find(i), targetReps: 10, targetSets: 3, sets: r.map((n) => ({ weight: w[0] * f, reps: n, rpe: null })) })) })));
    if (walk) { const e = { date: Date.now() - 60000, name: 'הליכה', duration: 30, hard: 0, exercises: [{ name: exAll().find((x) => x.c === 'cardio' || /הליכון|הליכה/.test(x.n)).n, targetSets: 1, sets: [{ mins: 30, dist: 2500, weight: 0, reps: 0 }] }] };
      const L = loadWorkoutLog(); L.push(e); saveWorkoutLog(L); _fitSummaryEntry = e; fsqStart(e); _fitView = 'summary'; renderFitness(); return; }
    _fitWorkout = { name: 'אימון חזה', startTime: Date.now() - 51 * 60000, currentEx: 0, exercises: X.map(([i, w, r]) => ({ name: find(i), targetReps: 10, targetSets: 3, warm: [], sets: r.map((n) => ({ weight: w[1], reps: n, rpe: null })) })) };
    finishWorkout();
  }, { walk });
  await p.waitForTimeout(1200);
  return { p, S, c };
}
/* to the last screen, by its own buttons */
async function toEnd(p) {
  for (let i = 0; i < 8 && !(await p.locator('.wsq-talk').count()); i++) {
    const step = await p.evaluate(() => fsqNow(_fitSummaryEntry));
    if (step === 'hard' || step === 'feel') await p.locator('.wsq-o').nth(3).tap(); else await p.evaluate(() => fsqGo(1));
    await p.waitForTimeout(900);
  }
}
const face = (p) => p.evaluate(() => ({ fonts: [...new Set([...document.querySelectorAll('.wtk *,#hdr-title')].map((e) => getComputedStyle(e).fontFamily))].length, over: document.documentElement.scrollWidth - innerWidth,
  cut: [...document.querySelectorAll('.wtk b,.wtk em,.wtk-o,.wtk-act button')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < 0 || r.right > innerWidth + 0.5 || e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline'); }).map((e) => e.textContent) }));
const shot = async (p, n) => { if (OUT) await p.screenshot({ path: OUT + '/' + n + '.png' }); };
const txt = (p) => p.evaluate(() => document.querySelector('.wtk')?.innerText || '');

const main = async () => {
  const { p, S, c } = await open(); await toEnd(p); await shot(p, '1');
  ok('the last screen leads to the talk', await p.locator('.wsq-talk').count() === 1, await p.evaluate(() => fsqNow(_fitSummaryEntry)));
  const y0 = (await p.locator('.wsq-talk').boundingBox()).y; await p.locator('.wsq-talk').tap(); await p.waitForTimeout(290);
  const y1 = (await p.locator('[data-rise]').boundingBox()).y; await p.waitForTimeout(1500); const y2 = (await p.locator('[data-rise]').boundingBox()).y;
  ok('the cube itself travels up', y0 > y1 && y1 > y2 && y2 < 200, [y0, y1, y2]); await shot(p, '2');
  ok('six questions and nothing else to press but the line', await p.locator('.wtk button.wtk-o').count() === 6, await txt(p));
  ok('praise with the name', /כל הכבוד, אסף/.test(await txt(p)), await txt(p));
  for (const [i, k] of ['tech', 'pain', 'rest', 'next', 'prog', 'food'].entries()) {
    await p.locator('.wtk button.wtk-o').nth(i).tap(); await p.waitForTimeout(1500); await shot(p, '3' + k);
    const f = await face(p), t = await txt(p); ok(k + ': one font, nothing cut, no sideways', f.fonts === 1 && f.over <= 0 && !f.cut.length, f); console.log('     ' + t.replace(/\n+/g, ' | '));
    ok(k + ': the question rose as the cube it was', (await p.locator('.wtk-o.top').boundingBox()).height >= 60, 0);
    ok(k + ': says what the summary says', await p.evaluate((k) => { const t = document.querySelector('.wtk').innerText; return k === 'rest' ? fitRestAdvice(_fitSummaryEntry).every((r) => t.includes(r.text)) : k === 'next' ? _fitSummaryEntry.exercises.every((x) => t.includes(fmtWeight(fsgGoal(x, _fitSummaryEntry).w))) : true; }, k), t);
    await p.evaluate(() => document.querySelector('.hdr-home').click()); await p.waitForTimeout(1200);
    if (await p.locator('.wtk button.wtk-o').count() !== 6) { ok(k + ': back returns to the questions', false, await txt(p)); await p.evaluate(() => ftkShow('')); await p.waitForTimeout(900); }
  }
  /* 'ftk' is the home card's name for its styles; the talk's own must stay under another */
  ok('the talk has its own style names', await p.locator('.wtk').count() === 1 && await p.locator('.ftk, .ftk-l').count() === 0);
  /* one exercise's line, the same as the summary's */
  const back = async () => { await p.evaluate(() => document.querySelector('.hdr-home').click()); await p.waitForTimeout(1100); };
  await p.locator('.wtk button.wtk-o').nth(4).tap(); await p.waitForTimeout(1500);
  const up = await p.evaluate(() => { const R = ftkRise(_fitSummaryEntry), o = fsaHead(_fitSummaryEntry), m = R.find((x) => x.x === o.x); return { say: document.querySelector('.wtk-x small').innerText, same: !o.p || JSON.stringify(m.P) === JSON.stringify(o.p) }; });
  ok('progress: the same points as the summary', up.same && /עלייה של/.test(up.say), up);
  await p.locator('.wtk button.wtk-x').first().tap(); await p.waitForTimeout(1600); await shot(p, '6line'); { const f = await face(p); ok('an exercise opens its line', (await p.locator('.fsa-g').boundingBox()).width > 300 && await p.locator('.fsa-g svg').count() === 1 && f.fonts === 1 && f.over <= 0, f); }
  await back(); ok('back to the exercises, and back again to the questions', await p.locator('.wtk button.wtk-x').count() === 3, await txt(p)); await back(); ok('questions again', await p.locator('.wtk button.wtk-o').count() === 6, await txt(p));
  /* did I do it right: every mistake says what to do instead */
  await p.locator('.wtk button.wtk-o').nth(0).tap(); await p.waitForTimeout(1500); await p.locator('.wtk button.wtk-x').first().tap(); await p.waitForTimeout(1500); await shot(p, '7tech');
  { const r = await p.evaluate(() => { const K = [...document.querySelectorAll('.wtk-k')]; return { n: K.length, want: exByName(_fitSummaryEntry.exercises[0].name).k.length, fix: K.every((k) => k.querySelector('p')?.innerText.length > 20), muscle: !!document.querySelector('.wtk-2 img.m'), video: !!document.querySelector('.wtk-2 video') }; }), f = await face(p); ok('technique: the exercise, where it is felt, and a fix for every mistake', r.n === r.want && r.fix && r.muscle && r.video && f.over <= 0 && f.fonts === 1, [r, f]); }
  await back(); await back();
  /* it hurt: exercise, a press on the body itself (not on a dot), how it felt, an answer; a sharp pain offers no weight */
  const pain = async (x, y, how) => { await p.locator('.wtk button.wtk-o').nth(1).tap(); await p.waitForTimeout(1300); await p.locator('.wtk button.wtk-x').first().tap(); await p.waitForTimeout(1400); await shot(p, '7map'); const q = await p.locator('.wtk-map span').first().boundingBox(); await p.touchscreen.tap(q.x + q.width * x, q.y + q.height * y); await p.waitForTimeout(2100); await p.locator('.wtk button.wtk-o').nth(how).tap(); await p.waitForTimeout(1500); return txt(p); };
  const home = async () => { await p.evaluate(() => ftkShow('')); await p.waitForTimeout(1100); };
  let t1 = await pain(.76, .19, 0); await shot(p, '7sharp'); ok('sharp: stop, a doctor, and the emergency number of the country', /כתף/.test(t1) && /לעצור את התרגיל/.test(t1) && /רופא/.test(t1) && await p.locator('a[href="tel:101"]').count() === 1 && !await p.locator('.wtk-act button').count(), t1);
  await home(); await p.locator('.wtk button.wtk-o').nth(3).tap(); await p.waitForTimeout(1400); ok('after a sharp pain the next workout waits', /לחכות עד שהכאב עובר/.test(await txt(p)), await txt(p)); await home();
  t1 = await pain(.5, .14, 1); ok('neck, in part of the movement: its own first step', /כתפיים רחוקות מהאוזניים/.test(t1), t1); await home();
  t1 = await pain(.76, .19, 1); await shot(p, '7part'); ok('shoulder in part of the movement: elbows, a fifth lighter, and other exercises last', /מרפקים קרובים/.test(t1) && /50/.test(t1) && /תרגיל אחר/.test(t1), t1);
  await p.locator('.wtk-act .y').tap(); await p.waitForTimeout(400); ok('lighter next time is kept', await p.evaluate(() => fitNextAll()[_fitSummaryEntry.exercises[0].name]?.w === 50) && /נשמר לאימון הבא/.test(await txt(p)), await txt(p)); await p.evaluate(() => localStorage.removeItem(FIT_NEXT));
  /* a swap is the last step in there: only a yes changes the routine */
  await p.locator('.wtk-act .n').tap(); await p.waitForTimeout(1500); await shot(p, '7alts');
  const old = await p.evaluate(() => JSON.stringify(loadTemplates())), alt = await p.locator('.wtk button.wtk-x b').first().innerText(); console.log('     ' + (await txt(p)).replace(/\n+/g, ' | '));
  await p.locator('.wtk button.wtk-x').first().tap(); await p.waitForTimeout(1500); await shot(p, '8yes'); ok('nothing has changed before a yes to the swap', await p.evaluate((o) => JSON.stringify(loadTemplates()) === o, old));
  await p.locator('.wtk-act .y').tap(); await p.waitForTimeout(500); await shot(p, '9done');
  const T = await p.evaluate(() => loadTemplates()[0].exercises); ok('the routine has the new one, reps kept, no weight of the old', T.length === 3 && T[0].name === alt && T[0].plan.map((r) => r.r).join() === '10,9,8' && T[0].plan.every((r) => r.w === ''), [T[0], alt]);
  await p.evaluate(() => ftkShow('pain/0/shoulder/part')); await p.waitForTimeout(900); ok('the swapped one is not offered again', !await p.locator('.wtk-act button').count(), await txt(p)); await home();
  await p.locator('.wtk button.wtk-o').nth(3).tap(); await p.waitForTimeout(1500); ok('the next workout shows the new one', (await txt(p)).includes(alt) && /במקום/.test(await txt(p)), await txt(p)); await back();
  await p.evaluate(() => { const T = loadTemplates(); T[0].exercises[0] = { name: _fitSummaryEntry.exercises[0].name, plan: [] }; saveTemplates(T); ftkKeep([], {}); });
  /* writing */
  const say = async (q) => { await p.locator('#wtk-in').tap(); await p.locator('#wtk-in').pressSequentially(q); await p.locator('.wtk-s').tap(); await p.waitForTimeout(600); };
  S.reply = { error: 'x' }; S.status = 502; await say('כאבה לי הכתף בלחיצה');
  ok('the first question asks for the AI consent, and nothing is sent before it', await p.locator('#aic').count() === 1 && !S.sent.length, S.sent.length); await p.locator('#aic .olp-cta').tap(); await p.waitForTimeout(1500);
  ok('a failure keeps the question and offers another try', /כאבה לי הכתף/.test(await txt(p)) && /לנסות שוב/.test(await txt(p)), await txt(p));
  S.status = 200; S.reply = { ok: true, message: 'טוב שכתבת. בפעם הבאה כדאי להתחיל קל יותר, ואם זה כואב שוב לעצור.', goals: [{ exercise: 0, weight: 50, reps: 10, ease: true }, { exercise: 7, weight: 5, reps: 5, ease: false }] };
  await p.locator('.wtk-act .y').tap(); await p.waitForTimeout(3000); await shot(p, '4chat');
  const b0 = S.sent.at(-1); ok('Mip is told the workout and the advice already given', b0.workout.exercises.length === 3 && b0.workout.exercises[0].next_time && b0.workout.rest.length && b0.messages.length === 1 && b0.lang === 'he', b0);
  ok('one card, for an exercise that exists', await p.locator('.wtk-m .wtk-l').count() === 1, await txt(p)); const f = await face(p); ok('the talk: one font, nothing cut', f.fonts === 1 && f.over <= 0 && !f.cut.length, f);
  const nm = await p.evaluate(() => _fitSummaryEntry.exercises[0].name);
  ok('nothing has changed before a yes', await p.evaluate((n) => !fitNextAll()[n], nm), 0);
  await p.locator('.wtk-m .wtk-act .y').tap(); await p.waitForTimeout(500);
  ok('a yes saves it', await p.evaluate((n) => fitNextAll()[n]?.w === 50, nm) && /נשמר לאימון הבא/.test(await txt(p)), await txt(p));
  S.reply = { ok: true, message: 'אפשר לנסות 65.', goals: [{ exercise: 0, weight: 65, reps: 10, ease: false }] }; await say('ואם אני רוצה יותר?'); await p.waitForTimeout(2500);
  ok('the talk so far is sent', S.sent.at(-1).messages.length === 3, S.sent.at(-1).messages);
  await p.locator('.wtk-m .wtk-act .n').tap(); await p.waitForTimeout(300); await shot(p, '5edit'); await p.locator('.wtk-e button').nth(0).tap(); await p.locator('.wtk-m .wtk-act .y').tap(); await p.waitForTimeout(400);
  ok('changed by hand: a step down is what is saved', await p.evaluate((n) => fitNextAll()[n]?.w === 62.5, nm), await p.evaluate(() => fitNextAll()));
  await p.evaluate((n) => { _fitWorkout = null; window.__pre = exPrefill({ name: n, sets: [], warm: [], targetReps: 10, targetSets: 3 }); }, nm);
  ok('the next workout opens on it', await p.evaluate(() => JSON.stringify(__pre).includes('62.5')), await p.evaluate(() => __pre));
  await p.evaluate(() => { fitTalk(_fitSummaryEntry); ftkShow('chat'); }); await p.waitForTimeout(500); ok('the talk is still there when they come back', /אפשר לנסות 65/.test(await txt(p)), await txt(p));
  await c.close();
};
const walk = async () => { const { p, c } = await open({ walk: true, still: true }); await toEnd(p); if (!(await p.locator('.wsq-talk').count())) { ok('walk: reaches the talk', false); return c.close(); }
  await p.locator('.wsq-talk').tap(); await p.waitForTimeout(600); const n = await p.locator('.wtk button.wtk-o').count(); ok('a walk has its questions, without motion', n >= 2, await txt(p)); await shot(p, 'w1');
  for (let i = 0; i < n; i++) { await p.evaluate(() => ftkShow('')); await p.waitForTimeout(200); await p.locator('.wtk button.wtk-o').nth(i).tap(); await p.waitForTimeout(400); console.log('     ' + (await txt(p)).replace(/\n+/g, ' | ')); await shot(p, 'w' + (i + 2)); } await c.close(); };
const tongue = async (lang) => { const { p, c } = await open({ lang, still: true }); await toEnd(p); await p.locator('.wsq-talk').tap(); await p.waitForTimeout(500); await shot(p, lang + '1');
  for (const k of ['', 'rest', 'next', 'food', 'prog', 'prog/0', 'tech', 'tech/0', 'pain/0', 'pain/0/shoulder', 'pain/0/shoulder/sharp', 'pain/0/shoulder/part', 'pain/0/shoulder/part/swap', 'pain/0/shoulder/part/swap/0', 'pain/0/lowback/tight', 'pain/1/calf/after']) { await p.evaluate((k) => ftkShow(k), k); await p.waitForTimeout(400); if (k) await shot(p, lang + k.replace(/\//g, '-')); const f = await face(p), t = await txt(p); ok(lang + ' ' + (k || 'questions') + ': fits, no Hebrew left', f.over <= 0 && !f.cut.length && !/[֐-׿]/.test(t.replace(/אסף|אימון חזה/g, '')), [f, t]); if (lang !== 'ja') console.log('     ' + t.replace(/\n+/g, ' | ')); } await c.close(); };
/* every exercise in the library, every place, every feeling: an answer, with no page error and nothing undefined */
const all = async () => { const { p, c } = await open({ still: true }); const r = await p.evaluate(() => { const P = Object.keys(ftkPlaces()), F = Object.keys(ftkFeels()), out = [], T = {}; let n = 0;
    exAll().forEach((r) => { const e = { date: Date.now(), name: 'x', exercises: [{ name: r.n, targetReps: 10, sets: r.pt === 'cardio' ? [{ mins: 9, reps: 0 }] : [{ weight: 40, reps: 10 }] }] }; _fitSummaryEntry = e; const t = ftkTech(e, ['tech', '0']); n++; if (/undefined|NaN/.test(t) || (r.k || []).length !== (t.match(/<u>/g) || []).length) out.push(r.n + ' tech');
      P.forEach((q) => F.forEach((f) => { const h = ftkPain(e, ['pain', '0', q, f]); n++; if (!h || /undefined|NaN/.test(h) || !/רופא|מיון/.test(h)) out.push([r.n, q, f].join()); if (f === 'part') { const k = ftkEase(r, q, 1)[0]; T[k] = (T[k] || 0) + 1; } })); }); return { n, out: out.slice(0, 9), T }; });
  ok('every exercise, place and feeling has an answer (' + r.n + ')', !r.out.length, r.out); console.log(r.T); await c.close(); };
const group = process.env.ONLY; if (group) await Promise.all(group.split(',').map((g) => g === 'main' ? main() : g === 'walk' ? walk() : g === 'all' ? all() : tongue(g)));
else { await Promise.all([main(), walk(), all(), tongue('en')]); await Promise.all(['de', 'ar', 'ja', 'fr'].map(tongue)); }
await b.close(); console.log(bad ? bad + ' failed' : 'all good'); process.exit(bad ? 1 : 0);
