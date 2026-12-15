// usage: node walkM.cjs <he|en|ar|...> <out.png> [workout-id=w-M0nREQKiAdo] - walks dev/ (srv.cjs on 8765) in that language: fitness, the library, the workout card, its rows and demos, then Start; prints JSON with page errors. Needs playwright-core (env PW_CORE = a folder whose node_modules has it) and Chrome.
const { createRequire } = require('module');
const { chromium } = createRequire((process.env.PW_CORE||'C:/Users/asafy/AppData/Local/Temp/claude/6f550a463564c2b9/33acf6d3-5afe-5f9f-af48-b542f46d5a6f/scratchpad/'))('playwright-core');
const L = process.argv[2] || 'he', OUT = process.argv[3], WID = process.argv[4] || 'w-M0nREQKiAdo';
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' }); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(l => { try { localStorage.setItem('app_lang', l); localStorage.setItem('dev:app_lang', l); localStorage.setItem('app_onboarded','1'); localStorage.setItem('dev:app_onboarded','1'); } catch (e) {} }, L);
  await p.goto('http://127.0.0.1:8765/dev/', { waitUntil: 'load' }); await p.waitForTimeout(2500);
  // the fitness area, then the library through its own button
  await p.evaluate(() => { const d = document.getElementById('door'); if (d) d.style.display = 'none'; enterModule('fitness'); });
  await p.waitForTimeout(800);
  await p.evaluate(() => { const o = document.getElementById('as-ov'); if (o) o.style.display = 'none'; _fwlOpen = ''; _fitView = 'library'; renderFitness(); });
  await p.waitForTimeout(2500);
  const cards = await p.$$eval('.fwl-card', cs => cs.map(c => c.innerText.replace(/\s+/g, ' ').slice(0, 90)));
  const card = await p.$('.fwl-card[onclick*="'+WID+'"]');
  if (!card) { console.log(JSON.stringify({ L, cards, err: 'no card', errs })); await p.screenshot({ path: OUT }); await b.close(); return; }
  const cardText = (await card.innerText()).replace(/\s+/g, ' ');
  await card.scrollIntoViewIfNeeded(); try { await card.click({ timeout: 5000 }); } catch (e) { await p.screenshot({ path: OUT.replace(/\.png$/, '-block.png') }); console.log(JSON.stringify({ L, block: e.message.split('\n').filter(x => /intercept/.test(x)).slice(0, 2) })); await b.close(); return; } await p.waitForTimeout(3000);
  const r = await p.evaluate(() => {
    const rows = [...document.querySelectorAll('.fw-ex')];
    const vids = [...document.querySelectorAll('.fw-ex video')];
    return { heads: [...document.querySelectorAll('.fwl-part')].map(x => x.textContent), title: document.getElementById('hdr-title').textContent, head: (document.querySelector('.fwl-hd') || {}).innerText,
      rows: rows.length, names: rows.map(x => (x.querySelector('b') || {}).textContent),
      vids: vids.length, playing: vids.filter(v => !v.paused && v.readyState >= 2).length, ready: vids.filter(v => v.readyState >= 2).length,
      srcs: vids.map(v => (v.currentSrc || v.src || '').split('/').pop()), dir: document.documentElement.dir };
  });
  await p.screenshot({ path: OUT, fullPage: true });
  const start = await p.$('[onclick*="fwlStart(\''+WID+'\')"]');
  let player = null;
  if (start) { await start.click(); await p.waitForTimeout(2500);
    player = await p.evaluate(() => { const v = [...document.querySelectorAll('video')].filter(v => v.offsetParent); return { visibleVideos: v.length, srcs: v.map(x => (x.currentSrc || '').split('/').pop()), text: document.body.innerText.replace(/\s+/g, ' ').slice(0, 160) }; });
    await p.screenshot({ path: OUT.replace(/\.png$/, '-player.png') });
    await p.waitForTimeout(8000);
    player.after8 = await p.evaluate(() => [...document.querySelectorAll('video')].filter(v => v.offsetParent).map(x => (x.currentSrc || '').split('/').pop()));
    await p.screenshot({ path: OUT.replace(/\.png$/, '-player2.png') });
  }
  console.log(JSON.stringify({ L, cardText, ...r, start: !!start, player, errs }, null, 1));
  await b.close();
})();
