// node summary-pictures.cjs <url> <out dir> [lang=he] - the questionnaire after a treadmill walk with an earlier one behind it, phone screens in order (29 Dec)
const { chromium } = require('playwright'), path = require('path');
const [url, out, lang = 'he'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  await c.addInitScript((l) => { for (const p of ['', 'dev:']) { localStorage.setItem(p + 'app_onboarded', '1'); localStorage.setItem(p + 'app_lang', l); localStorage.setItem(p + 'greet_name', l === 'he' ? 'אסף' : 'Alex'); } }, lang);
  const p = await c.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', (e) => console.log('ERROR', e.message)); await p.goto(url); await p.waitForTimeout(3300);
  await p.evaluate(() => { document.querySelectorAll('#door,#splash,#dev-badge').forEach((d) => d.remove()); enterModule('fitness'); }); await p.waitForTimeout(700);
  const walk = async () => { await p.evaluate(() => { try { asetClose(); } catch (e) {} }); await p.waitForTimeout(400); await p.evaluate(() => { trdOpen(); trdPick('g1'); }); await p.waitForTimeout(300); await p.locator('.trd .tmz-go').tap(); await p.waitForTimeout(2300); await p.evaluate(() => { _trp.from -= (trdSum(_trp.q) + 9) * 1000; trdTick(); }); await p.waitForTimeout(1200); };
  await walk(); await p.evaluate(() => { const l = loadWorkoutLog(), e = l[0], q = e.exercises[0].sets[0]; e.date -= 3 * 864e5; for (const o of [q, e.tread, e]) for (const k of ['dist', 'd']) if (o && o[k] > 0) o[k] = Math.round(o[k] * .86 / 10) * 10; saveWorkoutLog(l); fitEndGo(); });
  await walk(); const S = await p.evaluate(() => fsqSteps(_fitSummaryEntry)); console.log(S.join()); await p.evaluate(() => { window.fitTalk = () => {}; });
  for (let i = 0; i < S.length; i++) { await p.waitForTimeout(800); await p.evaluate(() => [...document.body.children].forEach((d) => { if (/^DEV/.test(d.textContent)) d.style.opacity = 0; })); await p.screenshot({ path: path.join(out, 'treadmill-' + (i + 1) + S[i] + '.png') }); if (S[i] === 'hard' || S[i] === 'feel') { await p.locator('.wsq-o').nth(3).tap(); } else if (i < S.length - 1) await p.locator('.wsq-n button').tap(); }
  await b.close();
})();
