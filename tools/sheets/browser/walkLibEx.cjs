// usage: node walkLibEx.cjs <he|en|ar|...> <search words> <out.png> - the exercise library in dev (srv.cjs on 8765, or WALK_PORT), by the real path: fitness, the
//   library, TYPE into the search box, tap the first tile, and read the detail: name, muscles, the demo (file, plays, length) and the
//   steps behind 'how to do it'. Written for x484/x485 (L-opex-puregym, 16 Dec). Prints JSON with page errors.
const { createRequire } = require('module');
const { chromium } = createRequire((process.env.PW_CORE||'C:/Users/asafy/AppData/Local/Temp/claude/6f550a463564c2b9/33acf6d3-5afe-5f9f-af48-b542f46d5a6f/scratchpad/'))('playwright-core');
const L = process.argv[2], Q = process.argv[3], OUT = process.argv[4];
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' }); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => /^http:\/\/127\.0\.0\.1/.test(r.request().url()) ? r.continue() : r.abort());
  await p.addInitScript(l => { try { for (const k of ['app_lang','dev:app_lang']) localStorage.setItem(k, l); for (const k of ['app_onboarded','dev:app_onboarded']) localStorage.setItem(k,'1'); } catch (e) {} }, L);
  await p.goto('http://127.0.0.1:' + (process.env.WALK_PORT || 8765) + '/dev/', { waitUntil: 'load' }); await p.addStyleTag({ content: '#as-ov{display:none!important}' });   /* the sign-in sheet comes back on a timer */ await p.waitForTimeout(2500);
  await p.evaluate(() => { const d = document.getElementById('door'); if (d) d.style.display = 'none'; enterModule('fitness'); const o = document.getElementById('as-ov'); if (o) o.style.display = 'none'; exOpen(); });   /* as-ov: the sign-in sheet, hidden as in walkLoops */ await p.waitForTimeout(2500);
  await p.fill('#ex-q', ''); await p.type('#ex-q', Q, { delay: 30 }); await p.waitForTimeout(1200);
  const tiles = await p.evaluate(() => [...document.querySelectorAll('.ex-tile')].slice(0, 4).map(t => t.textContent.trim().slice(0, 60)));
  if (!tiles.length) { console.log(JSON.stringify({ L, Q, tiles, errs, found: false })); await b.close(); return; }
  await p.click('.ex-tile >> nth=0'); await p.waitForTimeout(2000);
  const r = await p.evaluate(async () => { const v = document.querySelector('.xd-demo video'); const t0 = v ? v.currentTime : -1; await new Promise(x => setTimeout(x, 700));
    return { name: (document.querySelector('.xd-name') || {}).textContent, meta: [...document.querySelectorAll('.xd-meta')].map(m => m.textContent.trim()),
      demo: v ? (v.currentSrc || '').split('/').pop() : null, plays: v ? v.currentTime !== t0 && !v.paused : false, dur: v ? +v.duration.toFixed(2) : null }; });
  await p.screenshot({ path: OUT });
  console.log(JSON.stringify({ L, Q, tiles, ...r, errs }));
  await b.close();
})();
