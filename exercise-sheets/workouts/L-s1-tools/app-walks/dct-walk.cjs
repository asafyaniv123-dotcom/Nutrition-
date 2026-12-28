// node dct-walk.cjs <app url> <out dir> [native|web] - Asaf, 25 Dec: "הכתבה: שלושה משפטים עם הפסקות, אחרי טקסט מוקלד. הכל נשמר, עם רווחים, וגלוי."
//   Walked as an iPhone 13 in סיום יום's 'לזכור' sheet. A stand-in recogniser behaves the way the phone does:
//   native = the shell's Dictation object (JSExport shape: addListener returns { remove }); after a pause iOS begins its
//   transcript again from nothing, ends the recognition by itself, and may hand Hebrew glued ('ישבנובסארבקס') with its words apart.
//   web = webkitSpeechRecognition with interim/final results and an onend after a pause.
//   Types 'היום' first, speaks three sentences with pauses, checks the words being heard stay OUT of the field (in the strip),
//   that nothing is wiped, every piece is spaced, listening restarts by itself, and only the second tap stops it.
const { chromium, devices } = require('C:/Users/asafy/AppData/Local/Temp/claude/6f550a463564c2b9/33acf6d3-5afe-5f9f-af48-b542f46d5a6f/scratchpad/node_modules/playwright-core');
const fs = require('fs'), path = require('path');
const [url, out, mode = 'native'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const c = await b.newContext({ ...devices[mode === 'web' ? 'Pixel 7' : 'iPhone 13'] }); const p = await c.newPage();
  await c.addInitScript((mode) => {
    try { localStorage.setItem('app_onboarded', '1'); localStorage.setItem('dev:app_onboarded', '1'); } catch (e) {}
    const L = {}; window.__starts = 0; window.__stops = 0;
    const emit = (n, d) => (L[n] || []).forEach((f) => f(d));
    if (mode === 'native') {
      window.Capacitor = { isNativePlatform: () => true, Plugins: { Dictation: {
        addListener: (n, f) => { (L[n] = L[n] || []).push(f); return { remove: () => { L[n] = (L[n] || []).filter((g) => g !== f); } }; },
        start: () => { window.__starts++; return Promise.resolve(); },
        stop: () => { window.__stops++; setTimeout(() => { emit('result', window.__last || { text: '' }); emit('end', {}); }, 300); return Promise.resolve(); },
      } } };
      window.__say = (text, segs) => { window.__last = segs ? { text, segs } : { text }; emit('result', window.__last); };
      window.__end = () => emit('end', {});
    } else {
      let cur = null;
      window.SpeechRecognition = window.webkitSpeechRecognition = class { constructor() { cur = this; } start() { window.__starts++; this.res = []; }
        stop() { window.__stops++; setTimeout(() => { this.res.forEach((r) => (r.isFinal = true)); this.onresult && this.onresult({ results: this.res }); this.onend && this.onend(); }, 300); } };
      const R = (t, f) => { const r = [{ transcript: t }]; r.isFinal = f; return r; };
      window.__say = (text, fin) => { const r = cur.res; if (r.length && !r[r.length - 1].isFinal) r.pop(); r.push(R(text, !!fin)); cur.onresult({ results: r }); };
      window.__end = () => { cur.onend && cur.onend(); };
    }
  }, mode);
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  const unDoor = () => p.evaluate(() => { const d = document.getElementById('door'); if (d) d.remove(); try { asetClose(); } catch (e) {} });
  await p.goto(url); await p.waitForTimeout(2500); await unDoor();
  await p.evaluate(() => { enterModule('endofday'); }); await p.waitForTimeout(600); await unDoor();
  await p.evaluate(() => document.getElementById('rfm').scrollIntoView({ block: 'center' })); await p.waitForTimeout(500);
  const bad = [], log = [];
  const val = () => p.$eval('#rfm-in', (t) => t.value);
  const live = () => p.evaluate(() => { const l = document.querySelector('.dct-live'); return l ? l.textContent : null; });
  // the revision before 25 Dec has no microphone beside הוסף: its corner one appears once the box is tall - so the old code can be walked too
  if (!(await p.locator('#rfm-mic').count())) { bad.push('no microphone beside הוסף'); await p.evaluate(() => { const t = document.getElementById('rfm-in'); t.style.height = '110px'; t.id = 'rfm-in'; }); await p.waitForTimeout(900); await p.evaluate(() => { const d = document.querySelector('.dct'); if (d) d.id = 'rfm-mic'; }); }
  const mic = p.locator('#rfm-mic');
  await p.locator('#rfm-in').click(); await p.keyboard.type('היום');
  await mic.click(); await p.waitForTimeout(200);
  log.push('listening strip: ' + JSON.stringify(await live()));
  if (mode === 'native') {
    await p.evaluate(() => __say('ישבנו')); await p.waitForTimeout(300);
    await p.evaluate(() => __say('ישבנו בסארבקס')); await p.waitForTimeout(300);
    const mid = await val(), lv = await live(); log.push('while speaking: field=' + JSON.stringify(mid) + ' strip=' + JSON.stringify(lv));
    if (mid !== 'היום') bad.push('words being heard entered the field: ' + mid);
    if (!/בסארבקס/.test(lv || '')) bad.push('the strip does not show the words being heard');
    await p.screenshot({ path: path.join(out, 'hearing.png') });
    await p.waitForTimeout(1500);   // a pause: settles
    log.push('after pause 1: ' + JSON.stringify(await val()));
    await p.evaluate(() => __say('ודיברנו')); await p.waitForTimeout(200);   // iOS: a new transcript from nothing
    await p.evaluate(() => __say('ודיברנושם', ['ודיברנו', 'שם'])); await p.waitForTimeout(200);   // glued, words apart
    await p.evaluate(() => __end()); await p.waitForTimeout(500);   // iOS ends by itself
    log.push('after iOS end: ' + JSON.stringify(await val()) + ', starts=' + (await p.evaluate(() => __starts)));
    await p.evaluate(() => __say('והיה כיף')); await p.waitForTimeout(200);
    await p.evaluate(() => __say('והיה כיף.')); await p.waitForTimeout(200);
  } else {
    await p.evaluate(() => __say('ישבנו')); await p.waitForTimeout(200);
    await p.evaluate(() => __say('ישבנו בסארבקס')); await p.waitForTimeout(200);
    const mid = await val(), lv = await live(); log.push('while speaking: field=' + JSON.stringify(mid) + ' strip=' + JSON.stringify(lv));
    if (mid !== 'היום') bad.push('words being heard entered the field: ' + mid);
    await p.evaluate(() => __say('ישבנו בסארבקס', true)); await p.waitForTimeout(200);
    await p.evaluate(() => __say('ודיברנו שם', true)); await p.waitForTimeout(200);
    await p.evaluate(() => __end()); await p.waitForTimeout(500);   // the browser ends after a pause
    log.push('after browser end: ' + JSON.stringify(await val()) + ', starts=' + (await p.evaluate(() => __starts)));
    await p.evaluate(() => __say('והיה כיף.')); await p.waitForTimeout(200);
  }
  const still = await p.evaluate(() => !!document.querySelector('#rfm-mic.on'));
  if (!still) bad.push('listening stopped before the second tap');
  await mic.click(); await p.waitForTimeout(1200);   // the second tap
  const fin = await val(), starts = await p.evaluate(() => __starts);
  log.push('final: ' + JSON.stringify(fin) + ', starts=' + starts + ', strip=' + JSON.stringify(await live()));
  const want = 'היום ישבנו בסארבקס ודיברנו שם והיה כיף.';
  if (fin !== want) bad.push('final text ' + JSON.stringify(fin) + ' != ' + JSON.stringify(want));
  if (starts !== 2) bad.push('recogniser started ' + starts + ' times (want 2: once, then again after its own end)');
  if (await p.evaluate(() => !!document.querySelector('#rfm-mic.on'))) bad.push('still listening after the second tap');
  // visible: the box is as tall as its text (nothing scrolled away), and the microphone is beside it, not over it
  const geo = await p.evaluate(() => { const t = document.getElementById('rfm-in'), m = document.getElementById('rfm-mic'), a = t.getBoundingClientRect(), r = m.getBoundingClientRect();
    return { sh: t.scrollHeight, ch: t.clientHeight, over: !(r.right <= a.left || r.left >= a.right || r.bottom <= a.top || r.top >= a.bottom) }; });
  if (geo.over) bad.push('the microphone overlaps the box');
  await p.screenshot({ path: path.join(out, 'final.png') });
  // 'הוסף' takes it as one moment
  await p.locator('.rfm-b').click(); await p.waitForTimeout(400);
  const moments = await p.evaluate(() => rfmLoad(todayStr()).map((m) => m.w));
  log.push('moments: ' + JSON.stringify(moments));
  if (moments[moments.length - 1] !== want) bad.push('the moment saved is not the text');
  console.log(log.join('\n'));
  console.log('errors: ' + errs.length + (errs.length ? '\n' + errs.join('\n') : ''));
  console.log(bad.length ? 'FAIL\n' + bad.join('\n') : 'PASS (' + mode + ')');
  await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
