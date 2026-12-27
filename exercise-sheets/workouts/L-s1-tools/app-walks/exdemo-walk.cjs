// node exdemo-walk.cjs <repo root> <out dir> <x1,x2,...> [he,en,ar] - new demos through the real screen, as an iPhone: opens the exercise
//   library, types the exercise's own name in the search box, taps its tile, and checks that the open exercise is the right one, its film
//   moves, its steps are there, and nothing threw. A screenshot per exercise in the first language and one per further language.
const { chromium, devices } = (() => { try { return require('playwright'); } catch (e) { return require(process.env.PW); } })(), http = require('http'), fs = require('fs'), path = require('path');
const [root, out, idsS, langsS = 'he,en,ar'] = process.argv.slice(2), ids = idsS.split(','), langs = langsS.split(',');
const L = JSON.parse(fs.readFileSync(path.join(root, 'data/exercises.json'), 'utf8')).exercises;
const T = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.js': 'text/javascript', '.mp4': 'video/mp4', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const srv = http.createServer((q, s) => { let f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/Nutrition-/, '')); if (f.endsWith(path.sep)) f += 'index.html';
  fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); s.end(d); }); });
(async () => {
  await new Promise((r) => srv.listen(8995, r)); let fail = 0;
  const ch = 'C:/Program Files/Google/Chrome/Application/chrome.exe', b = await chromium.launch(fs.existsSync(ch) ? { executablePath: ch } : {});   // real Chrome: it decodes H.264
  for (const lang of langs) {
    const c = await b.newContext({ ...devices['iPhone 13'], locale: { he: 'he-IL', en: 'en-US', ar: 'ar' }[lang] || lang, serviceWorkers: 'block' }), p = await c.newPage(), errs = [];
    await c.addInitScript((l) => { for (const k of ['', 'dev:']) { localStorage.setItem(k + 'app_onboarded', '1'); } }, lang);
    p.on('pageerror', (e) => errs.push(String(e))); await p.goto('http://127.0.0.1:8995/Nutrition-/dev/'); await p.waitForTimeout(4000);
    await p.evaluate(async (l) => { const d = document.getElementById('door'); if (d) d.remove(); if (typeof langSet === 'function' && l !== 'he') await langSet(l); }, lang).catch((e) => errs.push('lang ' + e));
    await p.waitForTimeout(1500);
    for (const id of ids) {
      const e = L.find((x) => x.id === id), name = lang === 'he' ? e.n : e.t[lang];
      await p.evaluate(() => { try { exClose(); } catch (x) {} exOpen(); }); await p.waitForTimeout(1200);
      await p.locator('#ex-q').fill(name); await p.waitForTimeout(500);
      const tile = p.locator('.ex-tile', { has: p.locator('.ex-tile-n', { hasText: name }) }).first();
      if (!(await tile.count())) { fail = 1; console.log('FAIL', lang, id, 'no tile for', name, await p.locator('.ex-tile-n').allTextContents().then((a) => a.slice(0, 4).join(' | '))); continue; }
      await tile.click(); await p.waitForTimeout(1800);
      const r = await p.evaluate(async () => { const v = document.querySelector('#ex-body .xd-demo video'), t0 = v && v.currentTime; await new Promise((x) => setTimeout(x, 500));
        return { id: _exDetail && _exDetail.id, src: v && v.src.split('/').pop(), moves: !!v && v.currentTime !== t0 && v.videoWidth > 0, text: document.getElementById('ex-body').innerText }; });
      const ok = r.id === id && r.src === id + '.mp4' && r.moves && r.text.includes(name) && !(lang !== 'he' && /[\u0590-\u05FF]/.test(r.text)) && !errs.length;
      if (!ok) fail = 1; console.log(ok ? 'PASS' : 'FAIL', lang, id, name, JSON.stringify({ ...r, text: r.text.length }), errs.slice(0, 2).join(' '));
      if (lang === langs[0] || id === ids[0]) await p.screenshot({ path: path.join(out, `${lang}-${id}.png`) });
    }
    await c.close();
  }
  await b.close(); srv.close(); process.exit(fail);
})();
