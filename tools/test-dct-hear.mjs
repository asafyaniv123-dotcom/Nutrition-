// node tools/test-dct-hear.mjs <dev url> [shots dir] - speaking on an iPhone's browser: a real recorder and a real sound (a wav fed to
//   Chromium's microphone), only the server is a stand-in. Words must write themselves at each pause, with no second press.
import { createRequire } from 'module'; import fs from 'fs'; import os from 'os'; import path from 'path';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const [url = 'http://localhost:8123/dev/', shots] = process.argv.slice(2);
/* a voice-like buzz (120 Hz with overtones, four syllables a second) over a faint room; plan = [seconds, loud?] */
function wav(plan, room) {
  const R = 48000, n = plan.reduce((a, p) => a + p[0], 0) * R, d = Buffer.alloc(44 + n * 2); let i = 0;
  d.write('RIFF', 0); d.writeUInt32LE(36 + n * 2, 4); d.write('WAVEfmt ', 8); d.writeUInt32LE(16, 16); d.writeUInt16LE(1, 20); d.writeUInt16LE(1, 22);
  d.writeUInt32LE(R, 24); d.writeUInt32LE(R * 2, 28); d.writeUInt16LE(2, 32); d.writeUInt16LE(16, 34); d.write('data', 36); d.writeUInt32LE(n * 2, 40);
  for (const [sec, loud] of plan) for (let k = 0; k < sec * R; k++, i++) {
    const t = i / R; let v = (Math.random() * 2 - 1) * room;
    if (loud) for (let h = 1; h < 9; h++) v += 0.12 / h * Math.sin(2 * Math.PI * 120 * h * t) * (0.35 + 0.65 * Math.abs(Math.sin(4 * Math.PI * t)));
    d.writeInt16LE(Math.max(-1, Math.min(1, v)) * 32000, 44 + i * 2);
  }
  const f = path.join(os.tmpdir(), 'dct-' + process.pid + '-' + Math.random().toString(36).slice(2) + '.wav'); fs.writeFileSync(f, d); return f;
}
let failed = 0; const ok = (n, v, x = '') => { console.log((v ? 'ok     ' : 'FAIL   ') + n + ' ' + x); if (!v) failed++; };
async function run(name, plan, o, fn) {
  const f = wav(plan, o.room || 0.002);
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--use-file-for-fake-audio-capture=' + f + '%noloop', '--disable-features=WebRtcAecDump'] });
  const c = await b.newContext({ ...devices['iPhone 13'], locale: 'he-IL', permissions: ['microphone'], ...(shots ? {} : { deviceScaleFactor: 1 }) });
  /* the browser's own recogniser: none, or one that starts and hears nothing, or one that writes as it hears */
  await c.addInitScript((sr) => {
    delete window.SpeechRecognition; delete window.webkitSpeechRecognition; if (!sr) return;
    window.__sr = []; window.webkitSpeechRecognition = class extends EventTarget {
      start() { window.__sr.push(this); this.res = []; } abort() { setTimeout(() => this.bye(), 50); }
      stop() { setTimeout(() => { this.res.forEach((r) => { r.isFinal = true; }); if (this.res.length) this.onresult({ results: this.res }); this.bye(); }, 100); }
      bye() { this.dispatchEvent(new Event('end')); if (this.onend) this.onend(); }
      say(t, f) { const r = [{ transcript: t }]; r.isFinal = !!f; const l = this.res[this.res.length - 1]; if (l && !l.isFinal) this.res.pop(); this.res.push(r); this.onresult({ results: this.res }); } };
  }, o.sr || 0);
  if (o.init) await c.addInitScript(o.init);
  const got = [], says = ['בוקר טוב', 'היום הלכתי לים', 'ואז חזרתי'];
  await c.route(/workers\.dev/, async (r) => {
    if (!/transcribe/.test(r.request().url())) return r.abort();
    got.push({ t: Date.now(), ...r.request().postDataJSON() }); await new Promise((x) => setTimeout(x, 500));
    if (o.status && got.length <= (o.fails || 99)) return r.fulfill({ status: o.status, body: '{}' });
    r.fulfill({ json: { text: o.empty ? '' : says[Math.min(2, got.length - 1 - (o.status ? o.fails || 0 : 0))] } });
  });
  const p = await c.newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  let said = ''; p.on('console', (m) => { if (m.text().startsWith('dictation: ')) said = m.text().slice(11); });
  await p.goto(url + '?try=remember'); await p.waitForSelector('#rfm-mic'); await p.waitForTimeout(1200);
  await p.evaluate(() => document.getElementById('rfm').scrollIntoView({ block: 'center' }));
  const u = { p, got, val: () => p.$eval('#rfm-in', (e) => e.value), on: () => p.evaluate(() => !!document.querySelector('#rfm-mic.on')),
    strip: () => p.evaluate(() => (document.querySelector('.dct-live') || {}).textContent || ''),
    dbg: () => said,   // what it did goes to the console; on the screen it must never be (2 Jan)
    bars: () => p.evaluate(() => Math.max(0, ...[].map.call(document.querySelectorAll('.dct-bars u'), (x) => x.offsetHeight))),
    shot: (n) => shots && p.screenshot({ path: `${shots}/${name}-${n}.png` }) };
  console.log('— ' + name); if (!o.ask) await p.evaluate(() => aicSet(true));
  await p.locator('#rfm-mic').tap(); if (o.ask) { ok('the AI is asked about before the microphone opens', await p.locator('#aic .olp-cta').count() === 1 && !await u.on()); await p.locator('#aic .olp-cta').tap(); } await fn(u);
  ok('nothing technical on the screen', !/recogniser|speechstart|meter |parts \d/.test(await p.evaluate(() => document.body.innerText)) && !await p.locator('.dct-dbg').count());
  ok('no page errors', !errs.length, errs[0] || ''); await b.close(); fs.unlinkSync(f);
}
if (shots) fs.mkdirSync(shots, { recursive: true });
await Promise.all([
  run('two sentences', [[1, 0], [2, 1], [4, 0], [2, 1], [30, 0]], { ask: 1 }, async (u) => {
    await u.p.waitForTimeout(2200); ok('the bars move with the voice', await u.bars() > 7, await u.bars()); await u.shot('speaking');
    await u.p.waitForTimeout(3300); ok('the first sentence wrote itself at the pause', await u.val() === 'בוקר טוב', await u.val()); ok('and it still listens', await u.on()); await u.shot('written');
    await u.p.waitForTimeout(7000); ok('so did the second, after the first', await u.val() === 'בוקר טוב היום הלכתי לים', await u.val());
    ok('two requests, no more', u.got.length === 2, u.got.length); ok('a type the server knows', u.got.every((g) => /audio\/(webm|m4a)/.test(g.mime)), u.got[0]?.mime);
    await u.p.locator('#rfm-mic').tap(); await u.p.waitForTimeout(900);
    ok('the press ends it, and the silence is not sent', !await u.on() && u.got.length === 2 && await u.strip() === '', await u.strip());
    ok('the microphone is let go', await u.p.evaluate(() => !sndMicOn())); ok('dev says what happened', /parts 2.*server 200/.test(await u.dbg()), await u.dbg());
  }),
  run('pressed while speaking, then add', [[0.5, 0], [6, 1], [9, 0]], {}, async (u) => {
    await u.p.waitForTimeout(2500); await u.p.locator('.rfm-add .rfm-b').tap(); await u.p.waitForTimeout(1500);
    ok('add waits for the words', await u.p.evaluate(() => rfmLoad(todayStr()).some((m) => m.w === 'בוקר טוב')) && await u.val() === '');
  }),
  run('nobody speaks', [[40, 0]], {}, async (u) => {
    await u.p.waitForTimeout(4000); ok('the bars rest', await u.bars() < 8, await u.bars()); await u.shot('quiet');
    await u.p.waitForTimeout(18500); ok('it stops by itself and sends no silence it can measure', !await u.on(), u.got.length + ' sent');
  }),
  run('a loud fan', [[2, 0], [2, 1], [30, 0]], { room: 0.03 }, async (u) => { await u.p.waitForTimeout(13000); ok('the pause is still found', await u.val() === 'בוקר טוב', await u.dbg()); }),
  run('nothing can be measured', [[30, 1]], { init: () => { delete window.AudioContext; delete window.webkitAudioContext; } }, async (u) => {
    await u.p.waitForTimeout(12000); ok('it writes every ten seconds', await u.val() === 'בוקר טוב', await u.dbg()); }),
  run('the server fails', [[0.5, 0], [2, 1], [30, 0]], { status: 502, fails: 2 }, async (u) => {
    await u.p.waitForTimeout(8500); ok('it says so and stops', /לא הצלחתי/.test(await u.strip()) && !await u.on(), await u.strip()); ok('dev has the answer', /server 502/.test(await u.dbg()), await u.dbg()); await u.shot('failed');
    await u.p.locator('.dct-live.bad').tap(); await u.p.waitForTimeout(1500); ok('a press writes the same words', await u.val() === 'בוקר טוב', await u.val()); }),
  run('a long talk', Array.from({ length: 12 }, () => [[2, 1], [3, 0]]).flat(), {}, async (u) => {
    await u.p.waitForTimeout(60000); ok('twelve sentences in a minute are a few requests', u.got.length >= 3 && u.got.length <= 5, u.got.length); }),
  run("the day's limit", [[0.5, 0], [2, 1], [30, 0]], { status: 429 }, async (u) => {
    await u.p.waitForTimeout(6000); ok('it says it is the limit, not a failure', await u.strip() === 'הגעת למגבלה של היום.' && !await u.on(), await u.strip()); await u.shot('limit'); }),
  run('live, as it is said', [[1, 0]], { sr: 1 }, async (u) => {
    const say = (t, f) => u.p.evaluate(([t, f]) => __sr[__sr.length - 1].say(t, f), [t, f]);
    await u.p.locator('#rfm-in').tap(); await u.p.keyboard.type('שלום');
    await say('היום'); ok('the first word is in the box at once', await u.val() === 'שלום היום', await u.val());
    await say('היום הלכתי'); await say('היום הלכנו לים'); ok('and changes in place as it is heard better', await u.val() === 'שלום היום הלכנו לים', await u.val()); await u.shot('live');
    await u.p.keyboard.type(' יפה'); await say('היום הלכנו לים ואז'); ok('typing in the middle of it is kept', await u.val() === 'שלום היום הלכנו לים יפה ואז', await u.val());
    await say('היום הלכנו לים ואז חזרנו.', true); await u.p.waitForTimeout(12000); ok('no recording, no request, never cut', !u.got.length && await u.on() && await u.p.evaluate(() => __sr.length === 1 && !_dct.tape));
    await u.p.locator('#rfm-mic').tap(); await u.p.waitForTimeout(500); ok('final, once', await u.val() === 'שלום היום הלכנו לים יפה ואז חזרנו.', await u.val());
    await u.p.locator('#rfm-mic').tap(); await u.p.waitForTimeout(600); ok('pressed again at once, when the phone would be deaf: it records', await u.p.evaluate(() => !!(_dct && _dct.tape))); await u.p.locator('#rfm-mic').tap(); await u.p.waitForTimeout(1500);
    await u.p.evaluate(() => { localStorage.setItem('dct_end', Date.now() - 130000); document.getElementById('rfm-in').value = ''; }); await u.p.locator('#rfm-mic').tap(); await u.p.waitForTimeout(300); ok('two minutes later it is live again', await u.p.evaluate(() => !!(_dct && _dct.rec)));
    await say('ואז'); await u.p.evaluate(() => __sr[__sr.length - 1].bye()); await u.p.waitForTimeout(600); ok('ended by the phone: the word stays and the same press records on', await u.val() === 'ואז' && await u.p.evaluate(() => !!(_dct && _dct.tape && !dctDeafN())), await u.val());
  }),
  run('the recogniser hears nothing', [[30, 1]], { sr: 1 }, async (u) => {
    await u.p.waitForTimeout(8500); ok('still the recogniser', await u.on() && await u.p.evaluate(() => !_dct.tape));
    await u.p.waitForTimeout(3000); ok('the same press goes on as a recording', await u.on() && await u.p.evaluate(() => !!_dct.tape)); ok('dev keeps what the recogniser did', /recogniser/.test(await u.dbg()), await u.dbg()); ok('the miss is counted', await u.p.evaluate(() => dctDeafN()) === 1);
    await u.p.locator('#rfm-mic').tap(); await u.p.waitForTimeout(1500); ok('and its words are written', await u.val() === 'בוקר טוב', await u.val());
    await u.p.evaluate(() => { dctDeafSet(2); localStorage.removeItem('dct_end'); }); await u.p.locator('#rfm-mic').tap(); await u.p.waitForTimeout(600); ok('after two misses it records at once', await u.p.evaluate(() => !!(_dct && _dct.tape && __sr.length === 1)));
  }),
]);
console.log(failed ? failed + ' FAILED' : 'all passed'); process.exit(failed ? 1 : 0);
