// node tmz-preview-walk.cjs <dev url> <out dir> - the timed workout's preview (Asaf, 19 Dec), walked as an iPhone 13:
//   the fitness tab, 'אימון חדש' → 'אימון על זמן', taps on the equipment tiles, 'להתחיל' → the preview; every row's demo plays;
//   one swap tapped; 'להתחיל' → the player. Asserts the player's names, in order, are the preview's rows (warm, main × rounds, cool)
//   and that the length shown is the plan's. Screenshots in <out dir>. Exits 1 on any failure.
const { chromium, devices } = require('C:/Users/asafy/AppData/Local/Temp/claude/6f550a463564c2b9/33acf6d3-5afe-5f9f-af48-b542f46d5a6f/scratchpad/node_modules/playwright-core');
const fs = require('fs'), path = require('path');
const [url, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const COMBOS = [['bodyweight', []], ['band+mat', ['band', 'mat']], ['db+bench', ['db', 'bench']], ['kb', ['kb']],
  ['gym', ['mat', 'db', 'kb', 'bar', 'band', 'bench', 'pullup', 'rope', 'trx', 'step', 'mball', 'ball']]];
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--autoplay-policy=no-user-gesture-required'] });
  const c = await b.newContext({ ...devices['iPhone 13'] }); const p = await c.newPage();
  await c.addInitScript(() => { try { localStorage.setItem('app_onboarded', '1'); localStorage.setItem('dev:app_onboarded', '1'); } catch (e) {} });
  // the dev sign-up gate (no session in a fresh browser): removed on the page, never answered - a test writes nothing to the server
  const unDoor = () => p.evaluate(() => { const d = document.getElementById('door'); if (d) d.remove(); try { asetClose(); } catch (e) {} });
  const errs = [], bad = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(url); await p.waitForTimeout(3000); await unDoor();
  for (const [name, eq] of COMBOS) {
    await p.evaluate(() => { enterModule('fitness'); }); await p.waitForTimeout(500); await unDoor();
    await p.evaluate(() => fitStartSheet()); await p.waitForTimeout(300);
    await p.locator('#fss-ov button', { hasText: 'אימון על זמן' }).first().click(); await p.waitForTimeout(400);
    // set the equipment by tapping: off what should be off, on what should be on
    const tiles = await p.$$eval('.tmz-t', (L) => L.map((t) => t.getAttribute('onclick').match(/'(\w+)'/)[1]));
    for (const k of tiles) {
      const on = await p.$eval(`.tmz-t[onclick="tmzEq('${k}')"]`, (t) => t.classList.contains('on'));
      if (on !== eq.includes(k)) { await p.locator(`.tmz-t[onclick="tmzEq('${k}')"]`).click(); await p.waitForTimeout(80); }
    }
    await p.locator('.tmz-go').click(); await p.waitForTimeout(2500);
    if (!(await p.$('.tmzp'))) { bad.push(name + ': no preview'); continue; }
    const rows = async () => p.$$eval('.tmzp-sec', (S) => S.map((s) => [...s.querySelectorAll('.tmzp-n')].map((n) => n.textContent)));
    const before = await rows();
    // the demos in the rows play
    const vids = await p.$$eval('.tmzp-v', (V) => V.map((v) => ({ w: v.videoWidth, t: v.currentTime, e: !!v.error })));
    const dead = vids.filter((v) => v.e || !v.w).length; if (dead) bad.push(name + ': ' + dead + '/' + vids.length + ' demos not playing');
    await p.screenshot({ path: path.join(out, name + '-preview.png'), fullPage: true });
    // one swap in circuit A: its second station, the push (the jump at the first has one other, and circuit B holds it)
    const mainSec = (await p.evaluate(() => _tmzPrev.warm.length)) ? 1 : 0;
    await p.locator('.tmzp-sec').nth(mainSec).locator('.tmzp-sw').nth(1).click(); await p.waitForTimeout(600);
    const after = await rows(), swapped = after[mainSec][1] !== before[mainSec][1];
    const shownLen = await p.$eval('.tmzp-sum div:first-child b', (x) => x.textContent);
    const st = await p.evaluate(() => { const q = _tmzPrev, b = tmzPlan(q); return { Rs: q.circ.map((C) => C.R), w: q.warm.length, m: q.circ.map((C) => C.st.length).join('+'), c: q.cool.length, secs: b.secs, mins: _t('{n} דקות', { n: Math.max(1, Math.round(b.secs / 60)) }) }; });
    await p.locator('.tmzp .tmz-go').click(); await p.waitForTimeout(1200);
    const played = await p.evaluate(() => _wtPlan && _wtPlan.names.map((n) => exLabel(n)));
    // the sections in order: warm-up (when there is one), one per circuit, stretches (when there are)
    let expect = [], j = 0;
    if (st.w) expect = expect.concat(after[j++]);
    st.Rs.forEach((R) => { const M = after[j++] || []; for (let r = 0; r < R; r++) expect = expect.concat(M); });
    if (st.c) expect = expect.concat(after[j++] || []);
    const same = JSON.stringify(played) === JSON.stringify(expect);
    if (!same) bad.push(name + ': the player differs from the preview');
    if (shownLen !== st.mins) bad.push(name + ': length shown ' + shownLen + ' vs plan ' + st.mins);
    console.log(`${name}: warm ${st.w}, circuits ${st.m} x ${st.Rs.join('+')} rounds, cool ${st.c}; shown ${shownLen}; demos ${vids.length - dead}/${vids.length}; swap ${swapped ? before[mainSec][1] + ' -> ' + after[mainSec][1] : 'none (toast)'}; player = preview: ${same} (${played ? played.length : 0} intervals)`);
    await p.screenshot({ path: path.join(out, name + '-player.png') });
    await p.evaluate(() => { try { wtStop && wtStop(); } catch (e) {} });
    await p.goto(url); await p.waitForTimeout(2500); await unDoor();
  }
  console.log('failures', bad.length); bad.forEach((x) => console.log('  ' + x)); console.log('errors', errs);
  await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
