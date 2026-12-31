/* Planning by voice, walked on the real home screen: typed into the real line, sent, answered by a stand-in for /route, corrected, saved,
 * and then read back from the planner and the fitness week.
 *   python3 -m http.server 8123 &  node tools/test-say-plan.mjs [folder for pictures] [scale]
 * Not covered: what the real model understands (only a deploy shows), and a real iPhone's microphone. */
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [, , OUT, SCALE = '1'] = process.argv; if (OUT) fs.mkdirSync(OUT, { recursive: true });
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
const b = await chromium.launch(), FONT = process.env.FONT_DIR || '/tmp/font';
const T = (o) => ({ intent: 'task', text: 'x', person: '', date: '', time: '', amount: 0, page: 0, area: '', end: '', place: '', remind: -1, repeat: 'none', days: [], until: '', workout: '', ...o });
async function open(lang = 'he') {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: +SCALE, locale: lang === 'he' ? 'he-IL' : lang, timezoneId: 'Asia/Jerusalem', isMobile: true, hasTouch: true, serviceWorkers: 'block', reducedMotion: 'reduce' });
  const st = { answer: null, sent: [] };
  await c.route((u) => !/localhost/.test(u.host), (r) => {
    const u = r.request().url();
    if (/\/route(\?|$)/.test(u)) { st.sent.push(JSON.parse(r.request().postData())); return r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: JSON.stringify(st.answer) }); }
    if (fs.existsSync(FONT + '/css')) { if (/fonts\.googleapis/.test(u)) return r.fulfill({ contentType: 'text/css', body: fs.readFileSync(FONT + '/css') });
      if (/fonts\.gstatic/.test(u)) return r.fulfill({ contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(FONT + '/' + u.split('/').pop()) }); }
    return r.abort();
  });
  const p = await c.newPage(); p.on('pageerror', (e) => ok(false, 'page error: ' + e.message));
  await p.goto('http://localhost:8123/dev/index.html?try=home'); await p.waitForTimeout(3000);
  if (lang !== 'he') { await p.evaluate((l) => langSet(l), lang); await p.waitForTimeout(1500); }
  await p.evaluate(() => { localStorage.setItem('greet_name', 'אסף'); gcalPut('gcal_asked', 1); localStorage.setItem('ai_ok', '1'); renderHomeGrid(); });
  await p.addStyleTag({ content: '#dev-badge{display:none!important}' });
  const say = async (q, routes) => { st.answer = { ok: true, route: routes[0], routes }; await p.fill('#hcmd-in', q); await p.press('#hcmd-in', 'Enter'); await p.waitForTimeout(500); };
  const shot = async (n) => { if (OUT) await p.screenshot({ path: OUT + '/' + n + '.png' }); };
  return { c, p, st, say, shot, D: await p.evaluate(() => [0, 1, 2, 3, 4, 5, 6, 7, 8, 14].map((n) => dayShift(n))) };
}
const items = (p, d) => p.evaluate((d) => { const x = loadDPlan(d); return x.items.map((i) => ({ w: i.w, h: i.h, e: i.e, n: i.n, rem: (x.rem || {})[i.id], rid: !!i.rid })); }, d);
const Q = 'מחר בשמונה בבוקר קפה עם נועה בתל אביב, שעה. מחרתיים בשבע אימון רגליים. וצריך לקבוע תור לרופא שיניים';

{ // the main walk
  const { c, p, st, say, shot, D } = await open();
  await p.evaluate(() => { localStorage.removeItem('fit_week_plan'); Object.keys(localStorage).filter((k) => /fit_day_/.test(k)).forEach((k) => localStorage.removeItem(k)); saveTemplates([]); });
  await say(Q, [T({ text: 'קפה עם נועה', date: D[1], time: '08:00', end: '09:00', place: 'תל אביב', remind: 25 }), T({ text: 'אימון רגליים', date: D[2], time: '07:00', workout: 'strength' }), T({ text: 'לקבוע תור לרופא שיניים' })]);
  ok(st.sent[0].v === 2 && st.sent[0].q === Q, 'the sentence goes out as it was said, asking for the new fields');
  const top = await p.evaluate(() => ({ slot: Math.round(document.getElementById('hcmd-slot').getBoundingClientRect().top), grid: getComputedStyle(document.getElementById('home-grid')).display, bar: getComputedStyle(document.querySelector('.tabbar')).display, over: document.documentElement.scrollWidth - innerWidth, grow: (() => { const e = document.getElementById('hcmd-in'), h = e.offsetHeight; rfmGrow(e); return h - e.offsetHeight; })(), fonts: new Set([...document.querySelectorAll('.say *:not(input),#hcmd-in')].map((e) => getComputedStyle(e).fontFamily)).size }));
  ok(top.slot < 200 && top.grid === 'none' && top.bar === 'none' && top.over <= 0 && top.fonts === 1 && !top.grow, 'it rises to the top, nothing sideways, one font', top);
  ok(await p.locator('.say-r').count() === 3 && await p.locator('.say-r.ask').count() === 1, 'three lines, one of them asks');
  ok(await p.locator('.say-b .y').isDisabled(), 'and nothing goes in before the day is known');
  await shot('2-list');
  await p.click('.say-r.ask .say-c button:nth-child(2)');
  ok(!(await p.locator('.say-b .y').isDisabled()) && /ללא שעה/.test(await p.locator('.say-r').nth(2).innerText()), 'a day chosen, and the missing hour is said, not invented');
  ok(/תזכורת 30|תזכורת 15/.test(await p.locator('.say-r').nth(0).innerText()), 'the reminder is said as the phone will ring it');
  await p.fill('.say-r:nth-of-type(4) textarea', 'תור לרופא שיניים').catch(() => {}); await p.locator('.say-r textarea').nth(2).fill('תור לרופא שיניים');
  await p.locator('.say-r button.say-w').nth(0).click(); await shot('2b-change');
  ok(await p.locator('.say-r').nth(0).locator('.say-c>*').count() === 4, 'pressing the day of a line opens it for a change, with the hour');
  await p.locator('.say-r').nth(0).locator('input[type=date]').fill(D[3]);
  await p.click('.say-b .y'); await p.waitForTimeout(300); await shot('3-saved');
  let it = await items(p, D[3]);
  ok(it.some((x) => x.w === 'קפה עם נועה' && x.h === 8 && x.e === 540 && x.n === 'תל אביב' && x.rem === 30 || x.rem === 15), 'the corrected day holds it, with end, place and reminder', it);
  ok((await items(p, D[1])).some((x) => x.w === 'תור לרופא שיניים' && x.h === undefined) && !(await items(p, D[1])).some((x) => /קפה/.test(x.w)), 'the chosen day holds the other, without an hour, with the corrected words');
  ok((await items(p, D[2])).some((x) => x.w === 'אימון רגליים' && x.h === 7) && await p.evaluate((d) => plannedWorkoutFor(d)?.label, D[2]) === 'אימון רגליים', 'the workout is in the day and in the fitness week');
  await p.locator('.say-r').nth(0).click(); await p.waitForTimeout(700); await shot('4-day');
  ok(await p.evaluate(() => _dpDate) === D[3] && /קפה עם נועה/.test(await p.locator('#content').innerText()) && !(await p.evaluate(() => document.body.classList.contains('say-on'))), 'a saved line opens its day');
  ok(await p.locator('.tabbar').isVisible(), 'and the bar is back');
  await p.evaluate(() => { enterModule('fitness'); }); await p.waitForTimeout(700); await p.evaluate(() => { _fitView = 'weekly-plan'; renderFitness(); }); await p.waitForTimeout(300); await shot('5-fitness');
  const wd = await p.evaluate((d) => new Date(d + 'T12:00:00').getDay(), D[2]), same = await p.evaluate((d) => { const n = appNow().getDay(), w = new Date(d + 'T12:00:00').getDay(); return dayShift(w - n) === d; }, D[2]);
  if (same) { ok(/אימון רגליים/.test(await p.locator('.fwp-r').nth(wd).innerText()), 'the fitness week draws it');
    await p.locator('.fwp-r').nth(wd).click(); await p.click('#fwp-c [data-wt=yoga]'); await p.fill('#fwp-n', ''); await p.click('#fwp-ok'); await p.waitForTimeout(200);
    ok(/יוגה/.test(await p.locator('.fwp-r').nth(wd).innerText()), 'and a change made there by hand wins'); }
  await c.close();
}
{ // repeats, other areas, what stays as it was
  const { c, p, st, say, shot, D } = await open();
  const plan = await p.evaluate(() => { Object.keys(localStorage).filter((k) => /fit_day_/.test(k)).forEach((k) => localStorage.removeItem(k)); const n = new Date(dayShift(2) + 'T12:00:00').getDay(), W = { ['w0d' + n]: { type: 'strength', label: 'חזה', note: '' } }; saveWeekPlan(W); saveTemplates([{ name: 'רגליים', exercises: [] }]); return n; });
  const free = (plan + 1) % 7;
  await say('כל שבוע שחייה', [T({ text: 'שחייה', repeat: 'weekly', days: [plan, free], time: '18:00', end: '19:00', place: 'הבריכה', remind: 0, workout: 'swim' }), T({ intent: 'water', amount: 500, text: '' }), T({ intent: 'moment', text: 'שקיעה' }), T({ intent: 'steps', amount: 4000, text: '' })]);
  await shot('6-mixed'); await p.click('.say-b .y'); await p.waitForTimeout(400);
  const W = await p.evaluate(() => loadWeekPlan());
  ok(W['w0d' + plan].label === 'חזה' && W['w0d' + free].type === 'swim', 'a weekly workout fills the free day and leaves the planned one', W);
  const n = await p.evaluate(() => { let n = 0, bad = 0; for (let i = 0; i < 60; i++) { const x = loadDPlan(dayShift(i)); x.items.filter((t) => t.w === 'שחייה').forEach((t) => { n++; if (t.n !== 'הבריכה' || (x.rem || {})[t.id] !== 0 || !t.rid || t.e !== 1140) bad++; }); } return [n, bad]; });
  ok(n[0] >= 16 && !n[1], 'and is on each of its days, with place and reminder', n);
  ok(await p.evaluate(() => loadDay(todayStr()).water >= 500 && rfmLoad(todayStr()).some((m) => m.w === 'שקיעה')), 'water and a moment go where they always went');
  await p.click('.say-b .y');
  await say('אימון רגליים', [T({ text: 'אימון רגליים', date: D[2], time: '07:00', workout: 'strength' })]);
  ok(/במקום חזה/.test(await p.locator('.say-r').innerText()), 'one thing gets the same list, and says which workout it replaces');
  await p.click('.say-b .y'); ok(await p.evaluate((d) => fitMoved(d)?.label, D[2]) === 'רגליים', 'under the name of their own workout, so the plan opens it'); await p.click('.say-b .y');
  await p.evaluate((d) => localStorage.setItem('fit_day_' + d, JSON.stringify({ type: 'strength', label: 'חזה' })), D[2]);
  await say('אימון', [T({ text: 'אימון', date: D[2], workout: 'strength' })]); await p.click('.say-b .y');
  ok(await p.evaluate((d) => fitMoved(d)?.label, D[2]) === 'חזה', 'a bare "workout" never erases the one that is planned'); await p.click('.say-b .y');
  await say('מילואים', [T({ text: 'מילואים', repeat: 'daily', date: D[1], until: D[3] })]); await p.click('.say-b .y');
  ok((await Promise.all([D[0], D[1], D[2], D[3], D[4]].map((d) => items(p, d)))).map((x) => +x.some((t) => t.w === 'מילואים')).join('') === '01110', 'a span of days starts and ends where it was said'); await p.click('.say-b .y');
  const old = { intent: 'task', text: 'להתקשר לדנה', person: '', date: D[0], time: '17:00', amount: 0, page: 0, area: '' };
  await say('להתקשר לדנה בחמש', [old]); await p.click('.say-b .y');
  ok((await items(p, D[0])).some((x) => x.w === 'להתקשר לדנה' && x.h === 17 && x.rem === undefined), 'a server without the new fields still works'); await p.click('.say-b .y');
  await say('מה', [{ ...old, intent: 'unknown' }]); ok(await p.locator('.hcmd-card .hcmd-b').count() === 2, 'not sure is still asked'); await p.click('.hcmd-b.ghost');
  await say('לבטל', [T({ text: 'א' }), T({ text: 'ב' })]); await p.locator('.say-d').first().click(); await p.locator('.say-d').first().click();
  ok(!(await p.evaluate(() => document.body.classList.contains('say-on'))) && await p.locator('#home-grid').isVisible(), 'all lines removed, the home is back');
  await say('אכלתי בננה', [{ ...old, intent: 'food', text: 'אכלתי בננה' }]); ok(await p.evaluate(() => currentModule) === 'nutrition' && !(await p.evaluate(() => document.body.classList.contains('say-on'))), 'food goes to nutrition, as before');
  await p.evaluate(() => goHome()); await p.waitForTimeout(300);
  st.answer = { ok: true, areas: ['planning', 'fitness'] }; st.sent.length = 0;
  await p.evaluate(() => { _hv = { hintAt: 0, hintWords: 0, hintN: 0 }; hcmdHint('מחר בבוקר אימון'); }); await p.waitForTimeout(400);
  ok(st.sent[0].hint === 1 && await p.evaluate(() => [...document.querySelectorAll('#home-grid .heard')].map((e) => e.dataset.area).sort().join()) === 'fitness,planning', 'while speaking, a small question lights the areas');
  await shot('1-speak'); await c.close();
}
for (const lang of ['en', 'de', 'ar']) {
  const { c, p, say, shot, D } = await open(lang);
  await say('x y', [T({ text: 'Coffee with Noa', date: D[1], time: '08:00', end: '09:00', place: 'Tel Aviv', remind: 30 }), T({ text: 'Leg workout', repeat: 'weekly', days: [1, 3], workout: 'strength' }), T({ text: 'Dentist' })]);
  const r = await p.evaluate(() => ({ he: (document.getElementById('hcmd-out').innerText.match(/[א-ת]+/g) || []), over: document.documentElement.scrollWidth - innerWidth, cut: [...document.querySelectorAll('.say-c>*,.say-b button')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent) }));
  ok(await p.locator('.say-r').count() === 3 && !r.he.length && r.over <= 0 && !r.cut.length, lang + ': no Hebrew, nothing cut, nothing sideways', r); await shot('lang-' + lang); await c.close();
}
await b.close(); console.log(fails ? fails + ' FAILED' : 'all good'); process.exit(fails ? 1 : 0);
