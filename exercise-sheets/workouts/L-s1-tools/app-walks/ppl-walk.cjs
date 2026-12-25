// node ppl-walk.cjs <app url> <out dir> <tag> - Asaf, 25 Dec: "האנשים שלי בלי הפיצ'ר". As an iPhone 13: three people, one spoken to
//   40 days ago with a weekly rhythm (overdue on the old code), one never, one today. Reads the list, a person's page, the edit
//   sheet, the contact sheet and the sort choices for any trace of 'how long since', checks the 18:00 nudge is empty, and that the
//   stored lastContact / contactFreq are still in the records after an edit is saved. Screenshots <tag>-*.png.
const { chromium, devices } = require('C:/Users/asafy/AppData/Local/Temp/claude/6f550a463564c2b9/33acf6d3-5afe-5f9f-af48-b542f46d5a6f/scratchpad/node_modules/playwright-core');
const fs = require('fs'), path = require('path');
const [url, out, tag] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const TRACE = /דיברתם|דיברנו לפני|עברו \d+ ימים|הכי מזמן|כל כמה זמן תזכורת|נרשום שדיברתם/;
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const c = await b.newContext({ ...devices['iPhone 13'] });
  await c.addInitScript(() => { try { for (const k of ['', 'dev:']) localStorage.setItem(k + 'app_onboarded', '1'); } catch (e) {} });
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  const bad = [], seen = [];
  await p.goto(url); await p.waitForTimeout(2500);
  await p.evaluate(() => {
    const now = Date.now();
    savePeople([
      { name: 'נועה', relationship: 'חברה', place: 'עבודה', currentUpdate: 'מתחילה ללמוד ציור', contactFreq: 'weekly', lastContact: now - 40 * 864e5, memories: [], importantDates: [], pid: 'p1' },
      { name: 'אמא', relationship: 'משפחה', contactFreq: 'daily', lastContact: null, memories: [], importantDates: [], pid: 'p2' },
      { name: 'דני', relationship: 'חבר', place: 'חדר כושר', contactFreq: 'monthly', lastContact: now, memories: [], importantDates: [], pid: 'p3' },
    ]);
    const d = document.getElementById('door'); if (d) d.remove(); try { asetClose(); } catch (e) {}
    enterModule('people');
  });
  await p.waitForTimeout(800);
  const grab = async (where) => { const t = await p.evaluate(() => document.getElementById('content').innerText + ' ' + [...document.querySelectorAll('.summary-overlay,.rf-secs-ov')].map((e) => e.innerText).join(' ')); const m = t.match(TRACE); if (m) seen.push(where + ': "' + m[0] + '"'); };
  await p.evaluate(() => { document.querySelectorAll('.tour-ov,.asheet,#aset,.ob-sheet').forEach((e) => e.remove()); try { tourClose(); } catch (e) {} });
  await grab('home'); await p.screenshot({ path: path.join(out, tag + '-home.png') });
  await p.evaluate(() => { _peopleView = 'all'; renderPeople(); }); await p.waitForTimeout(500);
  await grab('all'); await p.screenshot({ path: path.join(out, tag + '-all.png') });
  const sorts = await p.evaluate(() => PPL_SORTS.map((s) => s.t)); if (sorts.some((s) => TRACE.test(s))) seen.push('sorts: ' + sorts.join(', '));
  const cols = await p.$$eval('.pp-row-w', (L) => L.length); if (cols) seen.push('list: ' + cols + ' days columns');
  const dots = await p.$$eval('.pp-row-n i', (L) => L.length); if (dots) seen.push('list: ' + dots + ' overdue dots');
  const nudge = await p.evaluate(() => pplNudgeNative().length); if (nudge) seen.push('18:00 nudge: ' + nudge);
  const coach = await p.evaluate(() => { try { return JSON.stringify(COACH_TOOLS ? 1 : 0); } catch (e) { return ''; } });
  // a person's page, the edit sheet, the contact sheet
  await p.evaluate(() => { _peopleView = 'home'; renderPeople(); }); await p.waitForTimeout(400);
  await p.locator('.ppx-p', { hasText: 'נועה' }).first().click(); await p.waitForTimeout(600);
  await grab('person page'); await p.screenshot({ path: path.join(out, tag + '-person.png') });
  await p.evaluate(() => ppxEditOpen()); await p.waitForTimeout(400);
  await grab('edit sheet'); await p.screenshot({ path: path.join(out, tag + '-edit.png') });
  await p.locator('.ppx-ed-go').click(); await p.waitForTimeout(400);
  const rec = await p.evaluate(() => { const x = loadPeople().find((q) => q.name === 'נועה'); return { f: x.contactFreq, l: !!x.lastContact }; });
  if (rec.f !== 'weekly' || !rec.l) bad.push('stored data changed: ' + JSON.stringify(rec));
  await p.evaluate(() => { const P = loadPeople(); P.forEach((q) => { if (q.name === 'נועה') q.phone = '0500000000'; }); savePeople(P); renderPeople(); pplReachOpen(); }); await p.waitForTimeout(400);
  await grab('contact sheet'); await p.screenshot({ path: path.join(out, tag + '-reach.png') });
  console.log(tag + ': ' + (seen.length ? seen.length + ' traces\n  ' + seen.join('\n  ') : 'no trace of "how long since"') + '; stored ' + JSON.stringify(rec) + '; errors ' + errs.length + (errs.length ? '\n' + errs.join('\n') : ''));
  if (bad.length) console.log('FAIL ' + bad.join('; '));
  await b.close(); process.exit(seen.length || bad.length || errs.length ? 1 : 0);
})();
