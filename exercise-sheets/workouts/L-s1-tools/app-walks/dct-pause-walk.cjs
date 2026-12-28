// node dct-pause-walk.cjs <app url> - the iPhone app's own dictation (its plugin stood in): speaks, five seconds of nothing, speaks on. After a pause
//   Apple begins its text again from nothing. The same sentences go to 'הרגע הכי טוב' and to 'לזכור': no word lost, none twice, and it goes on listening.
const { chromium, devices } = require('playwright'); const [url] = process.argv.slice(2);
const CASES = [
  ["Asaf's sentence", '', 'לדוגמה עכשיו הנה אני עוצר', ['ועכשיו', 'ועכשיו הנה', 'ועכשיו הנה המשכתי לדבר'], 'לדוגמה עכשיו הנה אני עוצר ועכשיו הנה המשכתי לדבר וסיימתי'],
  ['a short word, then a longer beginning', '', 'היום', ['ועכשיו המשכתי', 'ועכשיו המשכתי לדבר'], 'היום ועכשיו המשכתי לדבר וסיימתי'],
  ['the same first words', '', 'היום הלכתי לים', ['היום הלכתי', 'היום הלכתי לישון'], 'היום הלכתי לים היום הלכתי לישון וסיימתי'],
  ['the same text, heard further', '', 'היום הלכתי לים', ['היום הלכנו לים ואז', 'היום הלכנו לים ואז חזרנו'], 'היום הלכתי לים ואז חזרנו וסיימתי'],
  ['the same text, now with its marks', '', 'היום הלכתי לים ואז חזרתי', ['היום הלכתי לים, ואז חזרתי.'], 'היום הלכתי לים ואז חזרתי וסיימתי'],
  ['typed by hand before', 'כתבתי ביד', 'היום הלכתי לים', ['ואז', 'ואז חזרתי'], 'כתבתי ביד היום הלכתי לים ואז חזרתי וסיימתי'],
  ['the whole text handed over at the end', '', 'היום הלכתי לים', ['ואז', 'ואז חזרתי הביתה', '…', 'היום הלכתי לים ואז חזרתי הביתה'], 'היום הלכתי לים ואז חזרתי הביתה וסיימתי'],
];
let bad = 0;
async function field(b, id) {
  const c = await b.newContext({ locale: 'he-IL', ...devices['iPhone 13'] });
  await c.addInitScript(() => { for (const k of ['', 'dev:']) localStorage.setItem(k + 'app_onboarded', '1'); const L = {}; window.T = [];
    const emit = (n, d) => (L[n] || []).slice().forEach((f) => f(d));
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: { Dictation: { addListener: (n, f) => { (L[n] = L[n] || []).push(f); return { remove: () => { L[n] = L[n].filter((g) => g !== f); } }; },
      start: () => { T.push('start'); return Promise.resolve(); }, stop: () => { T.push('stop'); setTimeout(() => emit('end', {}), 200); return Promise.resolve(); } } } };
    window.say = (t) => emit('result', { text: t, segs: t.split(' ') }); window.bye = () => emit('end', {}); });
  const p = await c.newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e))); await c.route(/workers\.dev/, (r) => r.abort());
  await p.goto(url); await p.waitForTimeout(2000);
  const clean = () => p.evaluate(() => { const d = document.getElementById('door'); if (d) d.remove(); try { asetClose(); } catch (e) {} });
  await clean(); await p.evaluate(() => enterModule('endofday')); await p.waitForTimeout(500); await clean();
  await p.evaluate((id) => { if (id === 'rf-in') { _rfView = 'step'; _rfStage = 1; _rfStep = rfSteps().findIndex((q) => q.id === 'moment'); } else _rfView = 'home'; renderReflect(); }, id); await p.waitForTimeout(1900);
  for (const [name, typed, first, more, want] of CASES) {
    await p.evaluate(([id, v]) => { const t = document.getElementById(id); t.value = v; t.dispatchEvent(new Event('input', { bubbles: true })); T.length = 0; t._dct.click(); }, [id, typed]); await p.waitForTimeout(200);
    await p.evaluate((t) => { const w = t.split(' '); w.forEach((_, i) => say(w.slice(0, i + 1).join(' '))); }, first); await p.waitForTimeout(5000);
    for (const s of more) { if (s === '…') { await p.waitForTimeout(1400); continue; } await p.evaluate((s) => say(s), s); await p.waitForTimeout(150); }
    await p.waitForTimeout(1400); await p.evaluate(() => bye()); await p.waitForTimeout(300); await p.evaluate(() => say('וסיימתי')); await p.waitForTimeout(200);
    const on = await p.evaluate(() => !!document.querySelector('.dct.on')); await p.evaluate(() => dctStop()); await p.waitForTimeout(500);
    const got = await p.$eval('#' + id, (e) => e.value), ok = got === want && on; if (!ok) bad++;
    console.log((ok ? 'PASS ' : 'FAIL ') + id + ' ' + name + ': ' + got + (on ? '' : ' (stopped listening)')); }
  if (errs.length) { bad++; console.log('FAIL errors', errs[0]); }
}
(async () => { const b = await chromium.launch(); await Promise.all(['rf-in', 'rfm-in'].map((id) => field(b, id))); await b.close(); console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); })();
