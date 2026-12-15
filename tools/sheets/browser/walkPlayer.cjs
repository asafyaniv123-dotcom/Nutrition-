// usage: node walkPlayer.cjs <he|en|ar|...> <out-prefix> [workout-id=w-M0nREQKiAdo] - the follow player's back/pause/next, the
//   "up next" window and the bar, in dev/ (srv.cjs on 8765), by pressing the real buttons: starts the workout, samples the bar
//   five times a second (a smooth bar has no two equal neighbours while running), presses next and back, waits into the last
//   ten seconds for the window, pauses, then ends and reads what would be saved. Prints JSON; screenshots <prefix>-*.png.
const { createRequire } = require('module');
const { chromium } = createRequire((process.env.PW_CORE||'C:/Users/asafy/AppData/Local/Temp/claude/6f550a463564c2b9/33acf6d3-5afe-5f9f-af48-b542f46d5a6f/scratchpad/'))('playwright-core');
const L = process.argv[2] || 'he', OUT = process.argv[3], WID = process.argv[4] || 'w-M0nREQKiAdo';
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' }); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(l => { try { for (const k of ['app_lang','dev:app_lang']) localStorage.setItem(k, l); for (const k of ['app_onboarded','dev:app_onboarded']) localStorage.setItem(k,'1'); } catch (e) {} }, L);
  await p.goto('http://127.0.0.1:8765/dev/', { waitUntil: 'load' }); await p.waitForTimeout(2500);
  await p.evaluate(() => { const d = document.getElementById('door'); if (d) d.style.display = 'none'; enterModule('fitness'); });
  await p.waitForTimeout(800);
  await p.evaluate(() => { const o = document.getElementById('as-ov'); if (o) o.style.display = 'none'; _fwlOpen = ''; _fitView = 'library'; renderFitness(); });
  await p.waitForTimeout(2500);
  await p.click('.fwl-card[onclick*="' + WID + '"]'); await p.waitForTimeout(1200);
  await p.click('[onclick*="fwlStart(\'' + WID + '\')"]'); await p.waitForTimeout(800);
  const st = () => p.evaluate(() => { const at = wtAt((_wtPaused || Date.now()) - _wtFrom), q = (s) => document.querySelector(s);
    return { ph: at.phase, idx: at.idx, left: at.left, nm: (q('#gt-nm') || {}).textContent, fill: (q('#wt-fill') || {}).style && q('#wt-fill').style.width,
      btns: [...document.querySelectorAll('.gt-rb')].map(x => x.textContent), end: (q('.gt-end') || {}).textContent, pip: !!(q('#gt-pip.on')),
      pipSrc: ((q('#gt-pip video') || {}).getAttribute && q('#gt-pip video').getAttribute('data-s') || '').split('/').pop() }; });
  const R = { L };
  R.prep = await st();
  await p.screenshot({ path: OUT + '-prep.png' });
  await p.click('.gt-rb.gt-sk >> nth=1'); await p.waitForTimeout(400); R.nextFromPrep = await st();   // prep -> the first exercise
  // the bar, sampled 5 a second for 3 s
  const w = []; for (let i = 0; i < 15; i++) { w.push(await p.$eval('#wt-fill', e => e.style.width)); await p.waitForTimeout(200); }
  R.barSamples = w; R.barDistinct = new Set(w).size;
  await p.click('.gt-rb.gt-sk >> nth=1'); await p.waitForTimeout(400); R.next1 = await st();
  await p.click('.gt-rb.gt-sk >> nth=1'); await p.waitForTimeout(400); R.next2 = await st();
  await p.waitForTimeout(3600); await p.click('.gt-rb.gt-sk >> nth=0'); await p.waitForTimeout(400); R.backAfter3s = await st();
  await p.click('.gt-rb.gt-sk >> nth=0'); await p.waitForTimeout(400); R.backInside3s = await st();
  // into the last ten seconds of this exercise, in real time
  const left = R.backInside3s.left; await p.waitForTimeout(Math.max(0, (left - 8) * 1000));
  R.last10 = await st(); await p.screenshot({ path: OUT + '-pip.png' });
  await p.click('.gt-rb.big'); await p.waitForTimeout(1500); const a = await st(); await p.waitForTimeout(1500); R.paused = [a.left, (await st()).left, a.btns[1]];
  await p.click('.gt-rb.big'); await p.waitForTimeout(500); R.resumed = (await st()).btns[1];
  R.skips = await p.evaluate(() => JSON.stringify({ skip: _wtPlan.skip || {}, shift: Math.round((_wtPlan.shift || 0) / 1000) }));
  await p.click('.gt-end'); await p.waitForTimeout(1500);
  R.saved = await p.evaluate(() => _gtSum && { secs: _gtSum.secs, ex: _gtSum.ex.map(x => x.name + ' x' + x.n) });
  await p.screenshot({ path: OUT + '-end.png' });
  R.errs = errs; console.log(JSON.stringify(R, null, 1)); await b.close();
})();
