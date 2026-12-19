// node tmz-eq-walk.cjs <dev url> <out dir> - Asaf, 19 Dec 13:17: "לבדוק כאייפון שבחירת BOSU מכניסה לאימון תרגילי BOSU, ושבחירת מקבילים
//   מכניסה את המקבילים לטרייספס". Walked as an iPhone 13: the fitness tab, 'אימון על זמן', the tiles tapped (only BOSU, then only the dip
//   station), 'להתחיל' → the preview, 'לבנות אחר' up to 8 times; counts the BOSU exercises / the dips in each preview, that x117 (the
//   triceps dips) appears, that every new tile draws its porcelain picture, and that 'להתחיל' hands the player exactly the preview.
const { chromium, devices } = require('C:/Users/asafy/AppData/Local/Temp/claude/6f550a463564c2b9/33acf6d3-5afe-5f9f-af48-b542f46d5a6f/scratchpad/node_modules/playwright-core');
const fs = require('fs'), path = require('path');
const [url, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--autoplay-policy=no-user-gesture-required'] });
  const c = await b.newContext({ ...devices['iPhone 13'] }); const p = await c.newPage();
  await c.addInitScript(() => { try { localStorage.setItem('app_onboarded', '1'); localStorage.setItem('dev:app_onboarded', '1'); } catch (e) {} });
  const unDoor = () => p.evaluate(() => { const d = document.getElementById('door'); if (d) d.remove(); try { asetClose(); } catch (e) {} });
  const errs = [], bad = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(url); await p.waitForTimeout(3000); await unDoor();
  // the tiles: every picture the same rendered size as the existing ones (the box is the tile's, so a picture of another size would show)
  await p.evaluate(() => { enterModule('fitness'); }); await p.waitForTimeout(500); await unDoor();
  await p.evaluate(() => fitStartSheet()); await p.waitForTimeout(300);
  await p.locator('#fss-ov button', { hasText: 'אימון על זמן' }).first().click(); await p.waitForTimeout(800);
  const sizes = await p.$$eval('.tmz-t', (L) => L.map((t) => { const i = t.querySelector('img'), r = i ? i.getBoundingClientRect() : null, k = t.getAttribute('onclick').match(/'(\w+)'/)[1];
    return { k, w: r && Math.round(r.width), h: r && Math.round(r.height), ok: !!i && i.complete && i.naturalWidth > 0, tw: Math.round(t.getBoundingClientRect().width), th: Math.round(t.getBoundingClientRect().height) }; }));
  const NEW = ['miniband', 'sliders', 'chair', 'bosu', 'dips', 'hyper'], ref = sizes.find((x) => x.k === 'band');
  for (const x of sizes) if (!x.ok || x.w !== ref.w || x.h !== ref.h || x.tw !== ref.tw || x.th !== ref.th) bad.push('tile ' + x.k + ': picture ' + x.w + 'x' + x.h + ' tile ' + x.tw + 'x' + x.th + ' (band ' + ref.w + 'x' + ref.h + ', ' + ref.tw + 'x' + ref.th + ')' + (x.ok ? '' : ' not loaded'));
  console.log('tiles: ' + sizes.length + ', every picture ' + ref.w + 'x' + ref.h + ' in a ' + ref.tw + 'x' + ref.th + ' tile; new: ' + NEW.map((k) => { const x = sizes.find((y) => y.k === k); return k + (x ? ' ' + x.w + 'x' + x.h : ' MISSING'); }).join(', '));
  for (const k of NEW) if (!sizes.find((x) => x.k === k)) bad.push('no tile ' + k);
  await p.locator(".tmz-t[onclick=\"tmzEq('miniband')\"]").scrollIntoViewIfNeeded(); await p.screenshot({ path: path.join(out, 'tiles.png') });
  await p.goto(url); await p.waitForTimeout(2500); await unDoor();
  for (const [name, want, tag] of [['BOSU', 'bosu', 'BOSU'], ['dips', 'dips', 'מתקן מקבילים'], ['hyper', 'hyper', 'ספסל הרמת גב']]) {
    await p.evaluate(() => { enterModule('fitness'); }); await p.waitForTimeout(500); await unDoor();
    await p.evaluate(() => fitStartSheet()); await p.waitForTimeout(300);
    await p.locator('#fss-ov button', { hasText: 'אימון על זמן' }).first().click(); await p.waitForTimeout(400);
    const tiles = await p.$$eval('.tmz-t', (L) => L.map((t) => t.getAttribute('onclick').match(/'(\w+)'/)[1]));
    if (!tiles.includes(want)) { bad.push(name + ': no tile'); continue; }
    for (const k of tiles) {
      const on = await p.$eval(`.tmz-t[onclick="tmzEq('${k}')"]`, (t) => t.classList.contains('on'));
      if (on !== (k === want)) { await p.locator(`.tmz-t[onclick="tmzEq('${k}')"]`).click(); await p.waitForTimeout(80); }
    }
    // the tile: its porcelain picture loaded, and its name in the reader's language
    const tile = await p.$eval(`.tmz-t[onclick="tmzEq('${want}')"]`, (t) => { const i = t.querySelector('img'); return { img: !!i && i.complete && i.naturalWidth > 0, src: i && i.getAttribute('src'), text: t.textContent.trim(), on: t.classList.contains('on') }; });
    if (!tile.img) bad.push(name + ': the tile has no picture'); if (!tile.on) bad.push(name + ': the tile is not on');
    await p.locator(`.tmz-t[onclick="tmzEq('${want}')"]`).scrollIntoViewIfNeeded();
    await p.screenshot({ path: path.join(out, name + '-picker.png') });
    await p.locator('.tmz-go').click(); await p.waitForTimeout(2000);
    const builds = [];
    for (let i = 0; i < 8; i++) {
      const r = await p.evaluate((tag) => { const q = _tmzPrev, m = q.circ.flatMap((C) => C.st);
        return { n: m.length, hit: m.filter((e) => (e.q || []).indexOf(tag) >= 0).map((e) => e.id + ' ' + e.n), x117: m.some((e) => e.id === 'x117') }; }, tag);
      builds.push(r);
      if (i === 0) await p.screenshot({ path: path.join(out, name + '-preview.png'), fullPage: true });
      if (name === 'dips' ? r.x117 : r.hit.length) break;
      await p.locator('.tmzp-again').click(); await p.waitForTimeout(1500);
    }
    const last = builds[builds.length - 1];
    if (!last.hit.length) bad.push(name + ': no ' + tag + ' exercise in ' + builds.length + ' builds');
    if (name === 'dips' && !last.x117) bad.push('dips: x117 never in ' + builds.length + ' builds');
    // the row is on the screen and the player gets it
    const rows = await p.$$eval('.tmzp-n', (N) => N.map((n) => n.textContent));
    const shown = await p.evaluate((ids) => ids.map((s) => exLabel(exAll().find((e) => e.id === s.split(' ')[0]).n)), last.hit);
    if (!shown.every((x) => rows.includes(x))) bad.push(name + ': not on the preview');
    await p.locator('.tmzp .tmz-go').click(); await p.waitForTimeout(1200);
    const played = await p.evaluate(() => _wtPlan && _wtPlan.names.map((n) => exLabel(n)));
    if (!shown.every((x) => played.includes(x))) bad.push(name + ': not in the player');
    await p.screenshot({ path: path.join(out, name + '-player.png') });
    console.log(`${name}: tile "${tile.text}" ${tile.src}; ${builds.length} build(s); in the workout: ${last.hit.join(', ')}${name === 'dips' ? '; x117 ' + last.x117 : ''}; per build: ${builds.map((x) => x.hit.length).join(',')}`);
    await p.evaluate(() => { try { wtStop && wtStop(); } catch (e) {} });
    await p.goto(url); await p.waitForTimeout(2500); await unDoor();
  }
  // without the dip station the dips never come in: every other item on, 40 builds a level, through the app's own pick
  await p.evaluate(() => new Promise((r) => exLoad(r)));   // after the reload the library is not loaded yet
  const nodip = await p.evaluate(() => { const all = TMZ_EQ.map((x) => x[0]).filter((k) => k !== 'dips'), sets = [[], ['mat', 'step'], ['db', 'bench'], all]; let n = 0, hit = 0;
    sets.forEach((eq) => ['easy', 'mid', 'hard'].forEach((lvl) => [15, 30].forEach((min) => { for (let i = 0; i < 40; i++) { const q = tmzPick({ min, lvl, eq, back: {} }); n++;
      if (q.circ.some((C) => C.st.some((e) => (e.q || []).indexOf('מתקן מקבילים') >= 0))) hit++; } })));
    return { n, hit }; });
  if (nodip.hit) bad.push('without the dip station, dips came in ' + nodip.hit + ' times'); console.log('without the dip station: ' + nodip.n + ' builds, dips in ' + nodip.hit);
  console.log('failures', bad.length); bad.forEach((x) => console.log('  ' + x)); console.log('errors', errs);
  await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
