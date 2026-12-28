// node mic-refused-walk.cjs <dev url> <out dir> - a microphone that does not open, in each place the app can be (28 Dec): the right words, the
// real reason in dev, and "again" asking from the tap. A fake getUserMedia; not a real iPhone.
const { chromium, devices } = require('playwright'); const [url, out] = process.argv.slice(2); require('fs').mkdirSync(out, { recursive: true });
let fails = 0; const ok = (c, m) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + m); };
const UA = (v) => `Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/${v} Mobile/15E148 Safari/604.1`;
(async () => {
  const b = await chromium.launch();
  const run = async (tag, o) => {
    const c = await b.newContext({ ...devices['iPhone 13'], userAgent: o.ua || UA('27.0'), locale: o.lang || 'he-IL', timezoneId: 'Asia/Jerusalem', serviceWorkers: 'block' });
    await c.route(/^https:/, (r) => r.abort());
    await c.addInitScript((o) => {
      if (o.home) Object.defineProperty(navigator, 'standalone', { value: true });
      window.MediaRecorder = class { constructor() { this.state = 'inactive'; } static isTypeSupported() { return true; } start() {} stop() {} };
      window.webkitSpeechRecognition = window.SpeechRecognition = undefined;
      window.__n = 0; Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => { window.__n++; window.__act = navigator.userActivation.isActive; return Promise.reject(Object.assign(new Error(o.msg || 'no'), { name: o.err })); } } });
    }, { home: o.home, err: o.err, msg: o.msg });
    const p = await c.newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e)));
    await p.goto(url + '?try=' + (o.at || 'remember')); await p.waitForTimeout(1800);
    await p.evaluate(() => aicSet(true));
    if (o.nut) await p.evaluate(() => micToggle('fdb-q')); else await p.locator('#rfm-mic').tap();
    await p.waitForTimeout(400);
    const t = await p.evaluate((nut) => [].map.call(document.querySelectorAll(nut ? '#mic-err,.toast' : '.mic-no'), (x) => x.innerText).join(''), !!o.nut);
    ok(o.want.every((w) => t.includes(w)) && !(o.not || []).some((w) => t.includes(w)) && !(await p.locator('.olp').count()), `${tag}: ${t.replace(/\n+/g, ' | ')}`);
    await p.screenshot({ path: `${out}/${tag}.png` });
    if (!o.nut) { await p.locator('.mic-no').tap(); await p.waitForTimeout(400);
      ok(await p.evaluate(() => window.__n === 2 && window.__act && document.querySelectorAll('.mic-no').length === 1), `${tag}: a press on the line asks again, from the tap`);
      await p.locator('#rfm-mic').tap(); await p.waitForTimeout(400);
      ok(await p.evaluate(() => window.__n === 3 && document.querySelectorAll('.mic-no').length === 1) && !(await p.locator('.dct.on').count()), `${tag}: so does the microphone, and the line is not doubled`); }
    ok(!errs.length, `${tag}: no errors ${errs}`);
    await c.close();
  };
  const S = 'אין אישור למיקרופון';
  await Promise.all([
    run('browser', { err: 'NotAllowedError', want: [S, 'תחת Safari', 'NotAllowedError: no'] }),
    run('session', { err: 'InvalidStateError', msg: 'AudioSession category is not compatible with audio capture.', want: ['InvalidStateError: AudioSession'], not: [S, 'המיקרופון'] }),
    run('android', { err: 'NotAllowedError', ua: 'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36', want: [S, 'ליד הכתובת'] }),
  ]);
  await Promise.all([
    run('missing', { err: 'NotFoundError', want: ['NotFoundError'], not: ['מיקרופון'] }),
    run('nutrition', { err: 'NotAllowedError', nut: 1, at: 'nutrition', want: [S, 'תחת Safari'] }),
  ]);
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
