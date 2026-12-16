// usage: node walkNoDemo.cjs <he|en|ar|...> <out-prefix> [workout-id=w-VCcar3MA07w] - an exercise without a demo in the follow
//   player (dev/, srv.cjs on 8765), by the real buttons: Start, then Next through the workout; at each exercise reads the name,
//   whether the frame is in its no-demo state, its words, and what the video actually holds and plays (currentSrc, paused).
//   A demo-less exercise passes when the frame says so and the video holds nothing; the one after it must have its demo back.
const { createRequire } = require('module');
const { chromium } = createRequire((process.env.PW_CORE||'C:/Users/asafy/AppData/Local/Temp/claude/6f550a463564c2b9/33acf6d3-5afe-5f9f-af48-b542f46d5a6f/scratchpad/'))('playwright-core');
const L = process.argv[2] || 'he', OUT = process.argv[3], WID = process.argv[4] || 'w-VCcar3MA07w';
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' }); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => /^http:\/\/127\.0\.0\.1/.test(r.request().url()) ? r.continue() : r.abort());   // offline-safe: only the local server
  await p.addInitScript(l => { try { for (const k of ['app_lang','dev:app_lang']) localStorage.setItem(k, l); for (const k of ['app_onboarded','dev:app_onboarded']) localStorage.setItem(k,'1'); } catch (e) {} }, L);
  await p.goto('http://127.0.0.1:8765/dev/', { waitUntil: 'load' }); await p.waitForTimeout(2500);
  await p.evaluate(() => { const d = document.getElementById('door'); if (d) d.style.display = 'none'; enterModule('fitness'); }); await p.waitForTimeout(800);
  await p.evaluate(() => { const o = document.getElementById('as-ov'); if (o) o.style.display = 'none'; _fwlOpen = ''; _fitView = 'library'; renderFitness(); }); await p.waitForTimeout(2500);
  await p.click('.fwl-card[onclick*="' + WID + '"]'); await p.waitForTimeout(1200);
  await p.click('[onclick*="fwlStart(\'' + WID + '\')"]'); await p.waitForTimeout(800);
  const rows = []; let shot = 0;
  for (let k = 0; k < 6; k++) {
    await p.click('.gt-rb.gt-sk >> nth=1'); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => { const v = document.getElementById('wt-vid'), d = v.parentNode, t = d.querySelector('.wtr-nod');
      return { nm: document.getElementById('gt-nm').textContent, nod: d.classList.contains('nod'), words: t && getComputedStyle(t).display !== 'none' ? t.textContent : '',
        src: (v.currentSrc || '').split('/').pop(), playing: !v.paused && v.readyState >= 2, visible: getComputedStyle(v).visibility }; });
    rows.push(r);
    if (r.nod && !shot++) await p.screenshot({ path: OUT + '-nodemo.png' });
    if (k && rows[k - 1].nod && !r.nod) await p.screenshot({ path: OUT + '-after.png' });
  }
  console.log(JSON.stringify({ L, rows, errs }, null, 1)); await b.close();
})();
