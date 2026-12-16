// usage: node walkLoops.cjs <he|en|ar|...> <workout-id> <id,id,...> [out-prefix] - the follow player in dev (srv.cjs on 8765), by the
//   real buttons: Start, then Next until each named exercise is on screen; for each, what the video holds (file and ?v=), whether it
//   plays (currentTime moves), its length, and whether the frame stays the same (a still: two samples 0.6 s apart, mean pixel
//   difference). Written for the seam-fix replacements (16 Dec): new loops carry ?v=2, x192 is one standing image.
const { createRequire } = require('module');
const { chromium } = createRequire((process.env.PW_CORE||'C:/Users/asafy/AppData/Local/Temp/claude/6f550a463564c2b9/33acf6d3-5afe-5f9f-af48-b542f46d5a6f/scratchpad/'))('playwright-core');
const L = process.argv[2], WID = process.argv[3], WANT = process.argv[4].split(','), OUT = process.argv[5];
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' }); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => /^http:\/\/127\.0\.0\.1/.test(r.request().url()) ? r.continue() : r.abort());
  await p.addInitScript(l => { try { for (const k of ['app_lang','dev:app_lang']) localStorage.setItem(k, l); for (const k of ['app_onboarded','dev:app_onboarded']) localStorage.setItem(k,'1'); } catch (e) {} }, L);
  await p.goto('http://127.0.0.1:8765/dev/', { waitUntil: 'load' }); await p.waitForTimeout(2500);
  await p.evaluate(() => { const d = document.getElementById('door'); if (d) d.style.display = 'none'; enterModule('fitness'); }); await p.waitForTimeout(800);
  await p.evaluate(() => { const o = document.getElementById('as-ov'); if (o) o.style.display = 'none'; _fwlOpen = ''; _fitView = 'library'; renderFitness(); }); await p.waitForTimeout(2500);
  await p.click('.fwl-card[onclick*="' + WID + '"]'); await p.waitForTimeout(1200);
  await p.click('[onclick*="fwlStart(\'' + WID + '\')"]'); await p.waitForTimeout(1000);
  const found = {}, left = new Set(WANT);
  for (let k = 0; k < 120 && left.size; k++) {
    const src = await p.evaluate(() => (document.getElementById('wt-vid').currentSrc || '').split('/').pop());
    const id = src.split('.')[0];
    if (left.has(id)) {
      await p.waitForTimeout(900);
      const r = await p.evaluate(async () => { const v = document.getElementById('wt-vid');
        const grab = () => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d'); x.drawImage(v, 0, 0, 64, 64); return x.getImageData(0, 0, 64, 64).data; };
        const t0 = v.currentTime, a = grab(); await new Promise(r => setTimeout(r, 600)); const t1 = v.currentTime, c2 = grab();
        let d = 0; for (let i = 0; i < a.length; i += 4) d += Math.abs(a[i] - c2[i]) + Math.abs(a[i+1] - c2[i+1]) + Math.abs(a[i+2] - c2[i+2]);
        return { nm: document.getElementById('gt-nm').textContent, src: (v.currentSrc || '').split('/').pop(), dur: +v.duration.toFixed(2),
                 plays: t1 !== t0 && !v.paused, diff: +(d / (a.length / 4) / 3).toFixed(2), nod: v.parentNode.classList.contains('nod') }; });
      found[id] = r; left.delete(id);
      if (OUT) await p.screenshot({ path: OUT + '-' + id + '.png' });
    }
    await p.click('.gt-rb.gt-sk >> nth=1'); await p.waitForTimeout(450);
  }
  console.log(JSON.stringify({ L, WID, found, missing: [...left], errs }));
  await b.close();
})();
