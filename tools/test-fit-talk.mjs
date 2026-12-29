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
    saveWorkoutLog([{ date: old, name: 'אימון חזה', duration: 50, exercises: X.map(([i, w, r]) => ({ name: find(i), targetReps: 10, targetSets: 3, sets: r.map((n) => ({ weight: w[0], reps: n, rpe: null })) })) }]);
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
const face = (p) => p.evaluate(() => ({ fonts: [...new Set([...document.querySelectorAll('.ftk *,#hdr-title')].map((e) => getComputedStyle(e).fontFamily))].length, over: document.documentElement.scrollWidth - innerWidth,
  cut: [...document.querySelectorAll('.ftk b,.ftk em,.ftk-o,.ftk-act button')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < 0 || r.right > innerWidth + 0.5 || e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline'); }).map((e) => e.textContent) }));
const shot = async (p, n) => { if (OUT) await p.screenshot({ path: OUT + '/' + n + '.png' }); };
const txt = (p) => p.evaluate(() => document.querySelector('.ftk')?.innerText || '');

const main = async () => {
  const { p, S, c } = await open(); await toEnd(p); await shot(p, '1');
  ok('the last screen leads to the talk', await p.locator('.wsq-talk').count() === 1, await p.evaluate(() => fsqNow(_fitSummaryEntry)));
  const y0 = (await p.locator('.wsq-talk').boundingBox()).y; await p.locator('.wsq-talk').tap(); await p.waitForTimeout(290);
  const y1 = (await p.locator('[data-rise]').boundingBox()).y; await p.waitForTimeout(1500); const y2 = (await p.locator('[data-rise]').boundingBox()).y;
  ok('the cube itself travels up', y0 > y1 && y1 > y2 && y2 < 200, [y0, y1, y2]); await shot(p, '2');
  ok('three questions and nothing else to press but the line', await p.locator('.ftk button.ftk-o').count() === 3, await txt(p));
  ok('praise with the name', /כל הכבוד, אסף/.test(await txt(p)), await txt(p));
  for (const [i, k] of ['rest', 'next', 'food'].entries()) {
    await p.locator('.ftk button.ftk-o').nth(i).tap(); await p.waitForTimeout(1500); await shot(p, '3' + k);
    const f = await face(p), t = await txt(p); ok(k + ': one font, nothing cut, no sideways', f.fonts === 1 && f.over <= 0 && !f.cut.length, f); console.log('     ' + t.replace(/\n+/g, ' | '));
    ok(k + ': the question rose as the cube it was', (await p.locator('.ftk-o.top').boundingBox()).height >= 60, 0);
    ok(k + ': says what the summary says', await p.evaluate((k) => { const t = document.querySelector('.ftk').innerText; return k === 'rest' ? fitRestAdvice(_fitSummaryEntry).every((r) => t.includes(r.text)) : k === 'next' ? _fitSummaryEntry.exercises.every((x) => t.includes(fmtWeight(fsgGoal(x, _fitSummaryEntry).w))) : true; }, k), t);
    await p.evaluate(() => document.querySelector('.hdr-home').click()); await p.waitForTimeout(1200);
    if (await p.locator('.ftk button.ftk-o').count() !== 3) { ok(k + ': back returns to the questions', false, await txt(p)); await p.evaluate(() => ftkShow('')); await p.waitForTimeout(900); }
  }
  /* writing */
  const say = async (q) => { await p.locator('#ftk-in').tap(); await p.locator('#ftk-in').pressSequentially(q); await p.locator('.ftk-s').tap(); await p.waitForTimeout(600); };
  S.reply = { error: 'x' }; S.status = 502; await say('כאבה לי הכתף בלחיצה');
  ok('the first question asks for the AI consent, and nothing is sent before it', await p.locator('#aic').count() === 1 && !S.sent.length, S.sent.length); await p.locator('#aic .olp-cta').tap(); await p.waitForTimeout(1500);
  ok('a failure keeps the question and offers another try', /כאבה לי הכתף/.test(await txt(p)) && /לנסות שוב/.test(await txt(p)), await txt(p));
  S.status = 200; S.reply = { ok: true, message: 'טוב שכתבת. בפעם הבאה כדאי להתחיל קל יותר, ואם זה כואב שוב לעצור.', goals: [{ exercise: 0, weight: 50, reps: 10, ease: true }, { exercise: 7, weight: 5, reps: 5, ease: false }] };
  await p.locator('.ftk-act .y').tap(); await p.waitForTimeout(3000); await shot(p, '4chat');
  const b0 = S.sent.at(-1); ok('Mip is told the workout and the advice already given', b0.workout.exercises.length === 3 && b0.workout.exercises[0].next_time && b0.workout.rest.length && b0.messages.length === 1 && b0.lang === 'he', b0);
  ok('one card, for an exercise that exists', await p.locator('.ftk-m .ftk-l').count() === 1, await txt(p)); const f = await face(p); ok('the talk: one font, nothing cut', f.fonts === 1 && f.over <= 0 && !f.cut.length, f);
  const nm = await p.evaluate(() => _fitSummaryEntry.exercises[0].name);
  ok('nothing has changed before a yes', await p.evaluate((n) => !fitNextAll()[n], nm), 0);
  await p.locator('.ftk-m .ftk-act .y').tap(); await p.waitForTimeout(500);
  ok('a yes saves it', await p.evaluate((n) => fitNextAll()[n]?.w === 50, nm) && /נשמר לאימון הבא/.test(await txt(p)), await txt(p));
  S.reply = { ok: true, message: 'אפשר לנסות 65.', goals: [{ exercise: 0, weight: 65, reps: 10, ease: false }] }; await say('ואם אני רוצה יותר?'); await p.waitForTimeout(2500);
  ok('the talk so far is sent', S.sent.at(-1).messages.length === 3, S.sent.at(-1).messages);
  await p.locator('.ftk-m .ftk-act .n').tap(); await p.waitForTimeout(300); await shot(p, '5edit'); await p.locator('.ftk-e button').nth(0).tap(); await p.locator('.ftk-m .ftk-act .y').tap(); await p.waitForTimeout(400);
  ok('changed by hand: a step down is what is saved', await p.evaluate((n) => fitNextAll()[n]?.w === 62.5, nm), await p.evaluate(() => fitNextAll()));
  await p.evaluate((n) => { _fitWorkout = null; window.__pre = exPrefill({ name: n, sets: [], warm: [], targetReps: 10, targetSets: 3 }); }, nm);
  ok('the next workout opens on it', await p.evaluate(() => JSON.stringify(__pre).includes('62.5')), await p.evaluate(() => __pre));
  await p.evaluate(() => { fitTalk(_fitSummaryEntry); ftkShow('chat'); }); await p.waitForTimeout(500); ok('the talk is still there when they come back', /אפשר לנסות 65/.test(await txt(p)), await txt(p));
  await c.close();
};
const walk = async () => { const { p, c } = await open({ walk: true, still: true }); await toEnd(p); if (!(await p.locator('.wsq-talk').count())) { ok('walk: reaches the talk', false); return c.close(); }
  await p.locator('.wsq-talk').tap(); await p.waitForTimeout(600); const n = await p.locator('.ftk button.ftk-o').count(); ok('a walk has its questions, without motion', n >= 2, await txt(p)); await shot(p, 'w1');
  for (let i = 0; i < n; i++) { await p.evaluate(() => ftkShow('')); await p.waitForTimeout(200); await p.locator('.ftk button.ftk-o').nth(i).tap(); await p.waitForTimeout(400); console.log('     ' + (await txt(p)).replace(/\n+/g, ' | ')); await shot(p, 'w' + (i + 2)); } await c.close(); };
const tongue = async (lang) => { const { p, c } = await open({ lang, still: true }); await toEnd(p); await p.locator('.wsq-talk').tap(); await p.waitForTimeout(500); await shot(p, lang + '1');
  for (const k of ['', 'rest', 'next', 'food']) { await p.evaluate((k) => ftkShow(k), k); await p.waitForTimeout(400); if (k) await shot(p, lang + k); const f = await face(p), t = await txt(p); ok(lang + ' ' + (k || 'questions') + ': fits, no Hebrew left', f.over <= 0 && !f.cut.length && !/[֐-׿]/.test(t.replace(/אסף/g, '')), [f, t]); if (lang !== 'ja') console.log('     ' + t.replace(/\n+/g, ' | ')); } await c.close(); };
await Promise.all([main(), walk(), tongue('en')]); await Promise.all(['de', 'ar', 'ja', 'fr'].map(tongue));
await b.close(); console.log(bad ? bad + ' failed' : 'all good'); process.exit(bad ? 1 : 0);
