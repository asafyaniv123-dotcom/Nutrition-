// node rf-move-walk.cjs <app url> <out dir> [HH:MM] - Asaf, 25 Dec: "העברת יום: ליום ריק, ליום עם סיכום, ביטול, השאלה בבוקר, ושעה בין 00:00 ל-04:00."
//   As an iPhone 13, through the buttons: today's card → 'העבר ליום אחר' → yesterday (the default) → 'להעביר'; checks that every
//   key moved (record, moments, photo key, vlog), the streak follows, 'ביטול' writes every key back byte for byte; then into a day
//   that has a summary: the clashing answers are offered, one is chosen, moments are added and nothing is deleted; a future day
//   cannot be chosen; and 'נתחיל' asks 'על אתמול או על היום?' while yesterday is open, and does not once it is summed up.
//   With [HH:MM] the phone's clock is set to that time (e.g. 02:30: the app's day is still the calendar's yesterday).
const { chromium, devices } = require('C:/Users/asafy/AppData/Local/Temp/claude/6f550a463564c2b9/33acf6d3-5afe-5f9f-af48-b542f46d5a6f/scratchpad/node_modules/playwright-core');
const fs = require('fs'), path = require('path');
const [url, out, hhmm] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const c = await b.newContext({ ...devices['iPhone 13'] });
  await c.addInitScript((hhmm) => {
    try { for (const k of ['', 'dev:']) localStorage.setItem(k + 'app_onboarded', '1'); } catch (e) {}
    if (hhmm) {   // shift the clock: every new Date() / Date.now() reads as today at hh:mm
      const [h, m] = hhmm.split(':').map(Number), R = Date, base = new R(); const want = new R(base.getFullYear(), base.getMonth(), base.getDate(), h, m).getTime(), off = want - R.now();
      class D extends R { constructor(...a) { super(...(a.length ? a : [R.now() + off])); } static now() { return R.now() + off; } }
      window.Date = D;
    }
  }, hhmm || '');
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  const bad = [], log = [];
  const unDoor = () => p.evaluate(() => { const d = document.getElementById('door'); if (d) d.remove(); try { asetClose(); } catch (e) {} });
  await p.goto(url); await p.waitForTimeout(2500); await unDoor();
  // the seed: a finished evening five days ago (so she has summed up before), today summed up with a photo, two moments and a vlog
  const D = await p.evaluate(async () => {
    const t = todayStr(), y = dayShift(-1), o = dayShift(-5);
    for (const d of [t, y, dayShift(-2), o]) ['sum_', 'moments_', 'vlog_'].forEach((k) => localStorage.removeItem(k + d));
    saveSummary(o, { date: o, done: true, mood: 3, createdAt: '2026-01-01T20:00:00Z' });
    const ph = await photoPut('data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="#d9a35b"/></svg>'));
    saveSummary(t, { date: t, done: true, mood: 5, moment: 'קפה עם נועה בסטארבקס', photo: ph, photoCaption: 'הקפה', lastStage: 1, lastStep: 9, createdAt: new Date().toISOString() });
    rfmSave(t, [{ ts: Date.now() - 3600e3, w: 'ראיתי קשת' }, { ts: Date.now() - 1800e3, w: 'השיר ברדיו' }]);
    saveVlog(t, { cover: ph, at: Date.now() });
    return { t, y, o, ph, cal: new Date().toString() };
  });
  log.push('clock: ' + D.cal + ' → app day ' + D.t + ', yesterday ' + D.y);
  const snap = (days) => p.evaluate((days) => { const o = {}; days.forEach((d) => ['sum_', 'moments_', 'vlog_'].forEach((k) => { o[k + d] = localStorage.getItem(k + d); })); return o; }, days);
  const streak = () => p.evaluate(() => { const s = streakNow(); return s.n + (s.today ? ' (today done)' : ' (today open)'); });
  const before = await snap([D.t, D.y]), st0 = await streak();
  // 1. into an empty yesterday, through the buttons
  await p.evaluate((t) => { enterModule('endofday'); openDayCard(t); }, D.t); await p.waitForTimeout(600);
  const link = p.locator('#daycard-ov .rfmv-l'); if (!(await link.count())) bad.push('no "move to another day" under the card');
  await link.scrollIntoViewIfNeeded(); await p.screenshot({ path: path.join(out, '1-card-link.png') });
  await link.click(); await p.waitForTimeout(400);
  const def = await p.$eval('.rfmv-days .rf-chip.on', (e) => e.textContent);
  if (def !== 'אתמול') bad.push('default day is ' + def);
  // a future day is never taken: the calendar's max is today, and a future value is refused
  const fut = await p.evaluate(() => { const i = document.querySelector('.rfmv-cal input'); return { max: i.max, today: todayStr() }; });
  if (fut.max !== fut.today) bad.push('calendar max ' + fut.max);
  await p.evaluate(() => { const i = document.querySelector('.rfmv-cal input'); i.value = dayShift(3); i.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(200);
  if ((await p.$eval('.rfmv-days .rf-chip.on', (e) => e.textContent)) !== 'אתמול') bad.push('a future day was accepted');
  await p.screenshot({ path: path.join(out, '2-sheet-empty-day.png') });
  await p.locator('.rfmv-go').click(); await p.waitForTimeout(500);
  const bar = await p.evaluate(() => { const u = document.getElementById('undo-bar'); return u && u.textContent; });
  log.push('undo bar: ' + bar);
  if (!/הועבר לאתמול/.test(bar || '')) bad.push('no "הועבר לאתמול" bar');
  await p.screenshot({ path: path.join(out, '3-moved-undo.png') });
  const moved = await p.evaluate((D) => ({ t: localStorage.getItem('sum_' + D.t), y: loadSummary(D.y), m: rfmLoad(D.y).length, mt: localStorage.getItem('moments_' + D.t), v: loadVlog(D.y), vt: localStorage.getItem('vlog_' + D.t) }), D);
  if (moved.t || moved.mt || moved.vt) bad.push('something stayed on today');
  if (!moved.y || moved.y.date !== D.y || moved.y.mood !== 5 || moved.y.photo !== D.ph || moved.y.photoCaption !== 'הקפה') bad.push('yesterday does not hold the summary: ' + JSON.stringify(moved.y));
  if (moved.m !== 2) bad.push('moments on yesterday: ' + moved.m);
  if (!moved.v || moved.v.cover !== D.ph) bad.push('the vlog did not move');
  const st1 = await streak(); log.push('streak before ' + st0 + ', after ' + st1);
  if (!/today open/.test(st1)) bad.push('the streak still counts today');
  // 2. undo: every key back exactly
  await p.locator('#undo-bar .undo-b').click(); await p.waitForTimeout(400);
  const back = await snap([D.t, D.y]);
  const diff = Object.keys(before).filter((k) => before[k] !== back[k]);
  log.push('after ביטול: ' + (diff.length ? 'DIFFERENT ' + diff.join(', ') : 'every key byte for byte as before') + '; streak ' + (await streak()));
  if (diff.length) bad.push('undo left ' + diff.join(', '));
  // 3. into a day that has a summary: yesterday with its own mood and moment and one moment
  await p.evaluate((D) => { saveSummary(D.y, { date: D.y, done: true, mood: 2, moment: 'ארוחת ערב אצל אמא', createdAt: '2026-01-01T19:00:00Z' }); rfmSave(D.y, [{ ts: Date.now() - 86400e3, w: 'הליכה בים' }]); }, D);
  await p.evaluate((t) => { openDayCard(t); }, D.t); await p.waitForTimeout(400);
  await p.locator('#daycard-ov .rfmv-l').click(); await p.waitForTimeout(400);
  const qs = await p.$$eval('.rfmv-q .rfmv-qt', (L) => L.map((e) => e.textContent));
  log.push('asked about: ' + JSON.stringify(qs));
  if (qs.length !== 2) bad.push('expected 2 clashing answers (mood, best moment), got ' + qs.length);
  await p.screenshot({ path: path.join(out, '4-sheet-clash.png') });
  await p.locator('.rfmv-q').first().locator('.rfmv-o').first().click(); await p.waitForTimeout(200);   // the first clash: keep today's
  const firstQ = qs[0];
  await p.locator('.rfmv-go').click(); await p.waitForTimeout(500);
  const merged = await p.evaluate((D) => ({ y: loadSummary(D.y), m: rfmLoad(D.y).map((x) => x.w), t: localStorage.getItem('sum_' + D.t) }), D);
  log.push('merged: ' + JSON.stringify({ mood: merged.y.mood, moment: merged.y.moment, photo: !!merged.y.photo, moments: merged.m }));
  if (merged.m.length !== 3 || merged.m[0] !== 'הליכה בים') bad.push('moments not added in order: ' + JSON.stringify(merged.m));
  const moodQ = /הרגשת/.test(firstQ);
  if (moodQ ? merged.y.mood !== 5 || merged.y.moment !== 'ארוחת ערב אצל אמא' : merged.y.moment !== 'קפה עם נועה בסטארבקס' || merged.y.mood !== 2) bad.push('the choice was not kept');
  if (merged.y.photo !== D.ph) bad.push('the photo was lost in the merge');
  if (merged.t) bad.push('today still has the summary');
  await p.evaluate(() => { const u = document.getElementById('undo-bar'); if (u) u.querySelector('.undo-b').click(); }); await p.waitForTimeout(300);
  // 4. the question: today has nothing, yesterday open → 'נתחיל' asks
  await p.evaluate((D) => { ['sum_', 'moments_', 'vlog_'].forEach((k) => { localStorage.removeItem(k + D.t); localStorage.removeItem(k + D.y); }); enterModule('endofday'); }, D); await p.waitForTimeout(600); await unDoor();
  await p.locator('button', { hasText: 'התחל סיכום' }).first().click(); await p.waitForTimeout(500);
  const ask = await p.evaluate(() => { const s = document.querySelector('.rfmv-ask'); return s && s.textContent; });
  log.push('ask: ' + (ask ? ask.replace(/\s+/g, ' ').slice(0, 120) : 'none'));
  if (!ask || !/על אתמול או על היום/.test(ask)) bad.push('no question with yesterday open');
  await p.screenshot({ path: path.join(out, '5-ask.png') });
  await p.locator('.rfmv-ask .rfmv-a').first().click(); await p.waitForTimeout(500);
  const rd = await p.evaluate(() => ({ d: _rfDate, sub: (document.querySelector('.hdr-sub') || {}).textContent || '' }));
  if (rd.d !== D.y) bad.push('"על אתמול" opened ' + rd.d); log.push('"על אתמול" → ' + rd.d + ' ' + rd.sub);
  // yesterday summed up → no question
  await p.evaluate((D) => { saveSummary(D.y, { date: D.y, done: true, mood: 3 }); enterModule('endofday'); }, D); await p.waitForTimeout(600); await unDoor();
  await p.locator('button', { hasText: 'התחל סיכום' }).first().click(); await p.waitForTimeout(500);
  const ask2 = await p.evaluate(() => !!document.querySelector('.rfmv-ask'));
  const rd2 = await p.evaluate(() => _rfDate);
  if (ask2) bad.push('asked although yesterday is summed up'); if (rd2 !== D.t) bad.push('"נתחיל" opened ' + rd2);
  log.push('yesterday summed up: asked=' + ask2 + ', opened ' + rd2);
  console.log(log.join('\n'));
  console.log('errors: ' + errs.length + (errs.length ? '\n' + errs.join('\n') : ''));
  console.log(bad.length ? 'FAIL\n' + bad.join('\n') : 'PASS' + (hhmm ? ' at ' + hhmm : ''));
  await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
