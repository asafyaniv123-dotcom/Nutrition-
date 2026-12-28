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
    if (o.nut) await p.evaluate(() => micToggle('fdb-q')); else await p.locator('#rfm-mic').tap();
    await p.waitForTimeout(400);
    const t = await p.evaluate(() => { const e = document.getElementById('micno'); return e ? e.innerText : ''; });
    ok(o.want.every((w) => t.includes(w)) && !(o.not || []).some((w) => t.includes(w)), `${tag}: ${t.replace(/\n+/g, ' | ')}`);
    await p.screenshot({ path: `${out}/${tag}.png` });
    if (o.want.includes('לפתוח בספארי')) ok((await p.locator('#micno a').getAttribute('href')) === 'x-safari-' + p.url() && /try=remember/.test(p.url()), `${tag}: Safari opens the same screen`);
    await p.locator('#micno [data-a]').tap(); await p.waitForTimeout(400);
    ok(await p.evaluate(() => window.__n === 2 && window.__act && !!document.getElementById('micno')), `${tag}: again asks again, from the tap`);
    await p.locator('#micno [data-x]').tap(); ok(!(await p.locator('#micno').count()) && !(await p.locator('.dct.on,.dct-live').count()) && !errs.length, `${tag}: closes clean ${errs}`);
    await c.close();
  };
  const S = 'לא הופיעה שאלה?';
  await Promise.all([
    run('browser', { err: 'NotAllowedError', want: ['לפתוח בספארי', S, 'NotAllowedError: no'] }),
    run('home-icon', { err: 'NotAllowedError', home: 1, want: ['סוגרים את האפליקציה לגמרי', S], not: ['לפתוח בספארי'] }),
    run('session', { err: 'InvalidStateError', msg: 'AudioSession category is not compatible with audio capture.', want: ['אולי הוא תפוס', 'InvalidStateError: AudioSession'], not: [S] }),
  ]);
  await Promise.all([
    run('android', { err: 'NotAllowedError', ua: 'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36', want: ['הסמל שליד הכתובת'], not: ['ספארי'] }),
    run('missing', { err: 'NotFoundError', want: ['לא נמצא מיקרופון'], not: [S] }),
    run('nutrition', { err: 'NotAllowedError', nut: 1, at: 'nutrition', want: ['לפתוח בספארי'.slice(0, 5), S] }),
  ]);
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
