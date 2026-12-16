// usage: node walkSkipRest.cjs <lang> <out-prefix> [workout-id=w-3guGRzS1oLA] - the follow player's rest (dev/, srv.cjs on 8765): Start,
//   Next to the first exercise, then the clock is moved (the only shortcut: _wtFrom back by what is left of the work, so the
//   rest comes without waiting 30 s), and from there only the real buttons. Reads the next button's word in work, in the rest,
//   presses it in the rest and reads where the clock is and the word again; whether the rest row still has its own skip button.
const { createRequire } = require('module');
const { chromium } = createRequire((process.env.PW_CORE||'C:/Users/asafy/AppData/Local/Temp/claude/6f550a463564c2b9/33acf6d3-5afe-5f9f-af48-b542f46d5a6f/scratchpad/'))('playwright-core');
const L = process.argv[2] || 'he', OUT = process.argv[3], WID = process.argv[4] || 'w-3guGRzS1oLA';
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' }); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => /^http:\/\/127\.0\.0\.1/.test(r.request().url()) ? r.continue() : r.abort());
  await p.addInitScript(l => { try { for (const k of ['app_lang','dev:app_lang']) localStorage.setItem(k, l); for (const k of ['app_onboarded','dev:app_onboarded']) localStorage.setItem(k,'1'); } catch (e) {} }, L);
  await p.goto('http://127.0.0.1:8765/dev/', { waitUntil: 'load' }); await p.waitForTimeout(2500);
  await p.evaluate(() => { const d = document.getElementById('door'); if (d) d.style.display = 'none'; enterModule('fitness'); }); await p.waitForTimeout(800);
  await p.evaluate(() => { const o = document.getElementById('as-ov'); if (o) o.style.display = 'none'; _fwlOpen = ''; _fitView = 'library'; renderFitness(); }); await p.waitForTimeout(2500);
  await p.click('.fwl-card[onclick*="' + WID + '"]'); await p.waitForTimeout(1200);
  await p.click('[onclick*="fwlStart(\'' + WID + '\')"]'); await p.waitForTimeout(800);
  await p.click('#gt-nx'); await p.waitForTimeout(800);
  const read = () => p.evaluate(() => { const at = wtAt((_wtPaused || Date.now()) - _wtFrom), x = document.getElementById('gt-nx'), rr = document.getElementById('gt-rr');
    return { ph: at.phase, idx: at.idx, left: at.left, word: x && x.lastChild.textContent, rs: x && x.classList.contains('rs'),
      rr: rr ? [...rr.querySelectorAll('button')].map(b => b.textContent) : null, rrShown: rr && rr.style.display !== 'none', nm: document.getElementById('gt-nm').textContent }; });
  const work = await read();
  await p.evaluate(() => { const at = wtAt(Date.now() - _wtFrom); _wtFrom -= (at.left - 0.6) * 1000; }); await p.waitForTimeout(1300);
  const rest = await read(); if (OUT) await p.screenshot({ path: OUT + '-rest.png' });
  await p.click('#gt-nx'); await p.waitForTimeout(700);
  const after = await read();
  console.log(JSON.stringify({ L, work, rest, after, errs }));
  await b.close();
})();
