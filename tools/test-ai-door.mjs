// test-ai-door.mjs [url] [shots-dir] - the yes to the AI, given once: a new person (one answer, yes), somebody already here 
// and the switch in settings, with calls from nutrition, fitness and the closet. Serve the repo first: python3 -m http.server 8123 &
// Not covered: a real phone, and the sign-in with Apple or Google in front of it (its return is called directly).
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = process.argv[2] || 'http://localhost:8123/dev/index.html', shots = process.argv[3];
const b = await chromium.launch(); let bad = 0;
const ok = (n, v, x) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, v ? '' : JSON.stringify(x)); };
async function open(lang, set, h = 844) {
  const c = await b.newContext({ viewport: { width: 390, height: h }, deviceScaleFactor: shots ? 3 : 1, locale: lang, timezoneId: 'Asia/Jerusalem', isMobile: true, hasTouch: true, serviceWorkers: 'block' }), seen = [];
  await c.route((u) => !/localhost/.test(u.host), (r) => { const u = new URL(r.request().url());
    if (shots && /^fonts\.g/.test(u.host)) return r.continue();
    if (!/workers\.dev$/.test(u.host)) return r.abort();
    seen.push(u.pathname); return r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{"ok":true,"text":"hi"}' }); });
  const p = await c.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript((s) => { if (sessionStorage.x) return; sessionStorage.x = 1; for (const k in s) localStorage.setItem('dev:' + k, s[k]); localStorage.setItem('dev:__seeded', '1'); }, set);
  await p.goto(url); await p.waitForFunction(() => typeof aicAsk === 'function' && typeof doorSteps === 'function'); await p.waitForTimeout(3600);
  const ai = (r) => p.evaluate((r) => { window.__r = 0; fetch(SYNC_SERVER + '/' + r + '?u=1', { method: 'POST', body: '{}' }).then((x) => { window.__r = x.status; }); }, r);
  const sent = (r) => seen.filter((x) => x === '/' + r).length, st = () => p.evaluate(() => ({ step: document.querySelector('#door .dr2')?.className, ok: localStorage.getItem('ai_ok'), win: !!document.getElementById('aic'), bar: !!document.getElementById('aic-s'), r: window.__r }));
  const shot = async (n) => { if (!shots) return; await p.evaluate(() => document.querySelectorAll('body > *').forEach((e) => { if (/^DEV/.test(e.textContent.trim()) && e.textContent.length < 40) e.remove(); })); await p.screenshot({ path: shots + '/' + n + '.png' }); };
  return { p, c, errs, ai, sent, st, shot };
}
const AREAS = ['coach', 'vision', 'fitcmd', 'talk', 'garment', 'route', 'act'];
for (const lang of (process.env.LANGS || 'he,en,ar,de,ja,fr').split(',')) {
  const { p, c, errs, ai, sent, st, shot } = await open(lang, {}, lang === 'de' ? 667 : 844), T = lang + ' new: ';
  const steps = await p.evaluate(() => _doorSteps); ok(T + 'one step, before the name, and only one', steps.filter((x) => x === 'ai').length === 1 && steps.indexOf('ai') === steps.indexOf('name') - 1, steps);
  await p.evaluate(() => { _doorStep = _doorSteps.indexOf('ai'); doorPaint(); }); await p.waitForTimeout(1500);
  if (lang === 'he') { await p.evaluate(() => { _doorStep = 1; doorPaint(); }); await p.waitForTimeout(500); await p.locator('#door .dr-btn').click(); if ((await st()).step.includes('acct')) await p.evaluate(() => doorNext()); await p.waitForTimeout(1500); }
  const g = await p.evaluate(() => { const q = (s) => document.querySelector('#door ' + s), v = q('.prv'), a = q('.prv-k').getBoundingClientRect(); v.scrollTop = 9e9; const end = v.lastElementChild.getBoundingClientRect().bottom; const o = { long: v.scrollHeight > v.clientHeight, bottom: q('.dr-btn').getBoundingClientRect().bottom, h: innerHeight, side: Math.max(v.scrollWidth - v.clientWidth, document.documentElement.scrollWidth - innerWidth), end, k: a.top, t: q('.dr-step').textContent }; v.scrollTop = 0; return o; });
  ok(T + 'the text scrolls to its end, the answer stays on screen, nothing sideways', g.long && g.bottom <= g.h && g.side <= 0 && g.end <= g.k, g); ok(T + 'both companies are named', /Anthropic \(Claude\)/.test(g.t) && /Google \(Gemini\)/.test(g.t));
  await shot('door-' + lang);
  if (lang === 'en' || lang === 'he') {
    const yes = lang === 'he';
    ok(T + 'one answer, no way on without it', await p.evaluate(() => document.querySelectorAll('#door .dr-btn,#door .dr-later').length) === 1); await p.locator('#door .dr-btn').click(); await p.waitForTimeout(700);
    let s = await st(); ok(T + 'yes leads on to the name', s.step.includes('at-name') && s.ok === '1', s); if (!yes) await p.evaluate(() => aicSet(false));   // off in settings, later
    await p.evaluate(() => { doorFinish(); localStorage.setItem('home_tour_done', '1'); }); await p.reload(); await p.waitForTimeout(3600);
    ok(T + 'the next opening does not ask it again', !/at-ai/.test((await st()).step || '')); await p.evaluate(() => { const d = document.getElementById('door'); if (d) d.remove(); _dr.gate = 0; document.body.classList.remove('mod-door'); });
    if (yes) for (const a of AREAS) { await ai(a); await p.waitForTimeout(150); s = await st(); ok(T + 'after the yes, /' + a + ' just works', s.r === 200 && !s.win && !s.bar, s); }
    else {
      await ai('garment'); await p.waitForTimeout(150); s = await st(); ok(T + 'switched off, the app’s own calls are silent', s.r === 451 && !s.bar && !s.win && !sent('garment'), s);
      await ai('coach'); await p.waitForTimeout(300); s = await st(); ok(T + 'switched off, no window: a thin bar, and nothing has left', s.bar && !s.win && !sent('coach'), s);
      await shot('off-' + lang);
      await p.waitForTimeout(7000); s = await st(); ok(T + 'left alone it goes, and it is still off', !s.bar && s.ok === '0' && s.r === 451 && !sent('coach'), s);
      await ai('talk'); await p.waitForTimeout(200); await p.locator('#aic-s .undo-b').click(); await p.waitForTimeout(400); s = await st(); ok(T + 'turned on: the same request goes on', s.ok === '1' && s.r === 200 && !s.bar && sent('talk') === 1, s);
      for (const a of AREAS) { await ai(a); await p.waitForTimeout(150); s = await st(); ok(T + 'and then /' + a + ' asks nothing', s.r === 200 && !s.win && !s.bar, s); }
    }
  }
  ok(T + 'no page errors', !errs.length, errs); await c.close();
}
const SIGNED = { app_onboarded: '1', greet_name: 'אסף', app_lang: 'he', home_tour_done: '1' };
{ // already here
  const { p, c, errs, ai, st, shot } = await open('he', SIGNED), T = 'already here: ';
  let s = await st(); const acct = await p.evaluate(() => bkaLive() && !bkaSess());
  if (acct) { ok(T + 'the sign-in comes first', /at-acct/.test(s.step), s); await p.evaluate(() => bkaGateClose()); await p.waitForTimeout(900); s = await st(); }
  ok(T + 'the one screen, by itself', /at-ai/.test(s.step) && (await p.evaluate(() => _doorSteps.length)) === 1, s);
  await p.locator('#door .dr-btn').click(); await p.waitForTimeout(600); s = await st(); ok(T + 'yes, and the app is there', !(await p.$('#door')) && s.ok === '1' && !(await p.evaluate(() => document.body.classList.contains('mod-door'))), s);
  for (const a of AREAS) { await ai(a); await p.waitForTimeout(150); s = await st(); ok(T + '/' + a + ' asks nothing', s.r === 200 && !s.win && !s.bar, s); }
  await p.evaluate(() => { aicSet(false); }); await ai('coach'); await p.waitForTimeout(200); s = await st(); ok(T + 'off in settings: the bar, no window', s.bar && !s.win, s);
  await p.evaluate(() => { _aicSay(false); document.body.insertAdjacentHTML('beforeend', '<div id="tst">' + aicSetRow() + '</div>'); }); ok(T + 'settings says off', /כבוי/.test(await p.locator('#tst').innerText())); await p.evaluate(() => { document.querySelector('#tst button').onclick(); document.getElementById('tst').remove(); openAreas(); aioOpen(); document.querySelector('#settings-view [role=switch]').click(); closeAreas(); });
  await ai('coach'); await p.waitForTimeout(200); s = await st(); ok(T + 'on in settings: works, no question', s.r === 200 && !s.bar && !s.win, s);
  ok(T + 'no page errors', !errs.length, errs); await c.close();
}
{ // the gate without a sign-in keeps what was opened under it
  const { p, c, errs, st } = await open('he', { ...SIGNED, ai_ok: '1' }), T = 'gate: ';
  await p.evaluate(() => { const d = document.getElementById('door'); if (d) d.remove(); _dr.gate = 0; enterModule('fitness'); localStorage.removeItem('ai_ok'); localStorage.removeItem('privacy_ok'); aicGate(); }); await p.waitForTimeout(600);
  await p.locator('#door .dr-btn').click(); await p.waitForTimeout(300); const s = await st();
  ok(T + 'the area under it is still open, and the yes is kept', s.ok === '1' && !(await p.$('#door')) && await p.evaluate(() => document.body.classList.contains('mod-fitness')), s);
  ok(T + 'no page errors', !errs.length, errs); await c.close();
}
await b.close(); console.log(bad ? bad + ' FAILED' : 'all good'); process.exit(bad ? 1 : 0);
