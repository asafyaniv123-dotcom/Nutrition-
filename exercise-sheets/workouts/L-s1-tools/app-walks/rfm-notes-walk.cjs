// node rfm-notes-walk.cjs <app url> <out dir> <a|b> <photo.jpg> [lang] - the 'לזכור' notes (Asaf, 25 Dec, part B item 6), walked as an iPhone 13:
//   a short moment, a very long one (folds after 4 lines, 'עוד' opens it) and one with a photo; add a moment with a photo
//   through the real file input; edit (type, add a photo, save); edit and cancel (nothing changes, the added photo leaves the
//   store); the full screen (replace, remove); delete and undo; look B's swipe (real touch events); reload - all of it stays.
//   Screenshots <look>-<lang>-*.png. Exits 1 on any failed check.
const { chromium, devices } = require('C:/Users/asafy/AppData/Local/Temp/claude/6f550a463564c2b9/33acf6d3-5afe-5f9f-af48-b542f46d5a6f/scratchpad/node_modules/playwright-core');
const fs = require('fs'), path = require('path');
const [url, out, look, photo, lang = 'he', rec] = process.argv.slice(2);   // rec: also record the walk as <look>-<lang>.mp4 fs.mkdirSync(out, { recursive: true });
const PH = 'data:image/jpeg;base64,' + fs.readFileSync(photo).toString('base64');
const M = {
  he: ['היום ישבנו בסטארבקס ודיברנו שם והיה כיף.', 'בבוקר הלכתי ברגל לעבודה במקום לנסוע, והשמש בדיוק עלתה מעל הגגות. עצרתי ליד המאפייה של יוסי, והוא נתן לי לטעום את הלחם החדש שהוא אופה, עם זיתים ורוזמרין. דיברנו כמה דקות על הבת שלו שמתחילה ללמוד באוניברסיטה, והוא היה כל כך גאה. הגעתי לעבודה עם חיוך, ובכלל לא שמתי לב שאיחרתי בעשר דקות. אני רוצה לזכור שהדברים הקטנים האלה הם מה שעושה את היום.', 'שקיעה מהמרפסת'],
  en: ['We sat at Starbucks today and talked, it was fun.', 'In the morning I walked to work instead of driving, and the sun was just coming up over the roofs. I stopped by the bakery and the owner let me taste the new bread he bakes, with olives and rosemary. We talked for a few minutes about his daughter who is starting university, and he was so proud. I got to work smiling and did not even notice I was ten minutes late. I want to remember that these small things are what make the day.', 'Sunset from the balcony'],
}[lang];
const fails = []; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m); };
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const vdir = path.join(out, 'v-' + look + '-' + lang);
  const c = await b.newContext({ ...devices['iPhone 13'], ...(rec ? { recordVideo: { dir: vdir, size: { width: 390, height: 844 } } } : {}) });
  await c.addInitScript((lang) => { try { for (const k of ['', 'dev:']) { localStorage.setItem(k + 'app_onboarded', '1'); localStorage.setItem(k + 'app_lang', lang); } } catch (e) {}
    window.SpeechRecognition = window.webkitSpeechRecognition = class { start() {} stop() {} }; }, lang);
  const p = await c.newPage(); const tPage = Date.now(); let tA = 0, tB = 0; p.on('console', (x) => { if (x.type() === 'error') console.log('console:', x.text()); }); p.on('pageerror', (e) => ok(false, 'page error: ' + e.message));
  const tmp = path.join(out, 'pick.jpg'); fs.copyFileSync(photo, tmp);
  const open = async () => {
    await p.addStyleTag({ content: '#dev-badge{display:none!important}' });   // dev's own corner badge is not part of the screen being shown
    await p.evaluate((look) => { const d = document.getElementById('door'); if (d) d.remove(); try { asetClose(); } catch (e) {} RFM_LOOK = look; enterModule('endofday'); document.getElementById('rfm').scrollIntoView({ block: 'center' }); }, look);
    await p.waitForTimeout(900);
    await p.evaluate(() => { const i = document.getElementById('rfm-in'); if (i) i.blur(); });
  };
  const st = () => p.evaluate(() => rfmLoad(todayStr()));
  const shot = async (n) => { await p.screenshot({ path: path.join(out, look + '-' + lang + '-' + n + '.png') }); };
  const idbHas = (k) => p.evaluate((k) => photoGet(k).then((v) => !!v), k);

  await p.goto(url); await p.waitForTimeout(2500);
  await p.evaluate(async ({ M, PH }) => {
    const k = await photoPut(PH), d = todayStr(), t = Date.now();
    rfmSave(d, [{ ts: t - 9e6, w: M[0] }, { ts: t - 6e6, w: M[1] }, { ts: t - 3e6, w: M[2], ph: [k] }]);
  }, { M, PH });
  await open(); tA = Date.now();
  let m = await p.evaluate(() => ({ rows: document.querySelectorAll('.rfm-list .rfm-row').length, at: document.querySelectorAll('.rfm-at').length,
    orbs: document.querySelectorAll('.rfm-list .rfm-orb').length, more: [...document.querySelectorAll('.rfm-more')].filter((x) => !x.hidden).length,
    img: [...document.querySelectorAll('.rfm-list img')].map((i) => i.naturalWidth) }));
  ok(m.rows === 3 && m.orbs === 3, 'three notes, each with its orb');
  ok(m.at === 0, 'no times shown');
  ok(m.more === 1, "only the long note folds and shows 'עוד'");
  ok(m.img.length === 1 && m.img[0] > 0, 'the photo note shows its thumbnail');
  await shot('1-list');
  await p.locator('.rfm-more:visible').click(); await p.waitForTimeout(200);
  ok(await p.evaluate(() => !document.querySelector('.rfm-fold') || document.querySelectorAll('.rfm-fold').length === 2), "'עוד' opens the long note");
  await shot('2-unfolded');

  // add a moment with a photo, through the real input
  await p.locator('.rfm-add:not(.rfm-add-ed) .rfm-cam input').setInputFiles(tmp); await p.waitForSelector('.rfm-pend .rfm-ph', { timeout: 8000 }).catch(() => {});
  ok(await p.locator('.rfm-pend .rfm-ph').count() === 1, 'a picked photo waits under the box');
  await p.locator('#rfm-in').fill(lang === 'he' ? 'ארוחת ערב עם כולם' : 'Dinner with everyone');
  await p.locator('.rfm-add:not(.rfm-add-ed) .rfm-b').click(); await p.waitForTimeout(500);
  let s = await st();
  ok(s.length === 4 && s[3].ph && s[3].ph.length === 1 && s[3].w, 'the new moment is kept with its photo, at the end');
  ok(await idbHas(s[3].ph[0]), 'its photo is in the store');
  await shot('3-added');

  // edit: same box, type, add a photo, save
  await p.locator('.rfm-list .rfm-row').nth(0).locator('.rfm-body').click(); await p.waitForTimeout(400);
  ok(await p.evaluate((w) => { const e = document.getElementById('rfm-ed'); return !!e && e.value === w && document.activeElement === e; }, M[0]), 'tapping a note opens it in a box holding its words, focused');
  ok(await p.evaluate(() => !!document.getElementById('rfm-ed-mic')), 'the edit box has the microphone');
  await p.locator('#rfm-ed').press('End'); await p.keyboard.type(lang === 'he' ? ' ואחר כך הלכנו לים.' : ' Then we went to the beach.');
  await p.locator('.rfm-ed .rfm-cam input').setInputFiles(tmp); await p.waitForSelector('.rfm-ed .rfm-pend .rfm-ph', { timeout: 8000 }).catch(() => {});
  ok(await p.evaluate(() => document.getElementById('rfm-ed').value.length > 0 && document.querySelectorAll('.rfm-ed .rfm-pend .rfm-ph').length === 1), 'a photo added while editing keeps the typed words');
  await shot('4-editing');
  await p.locator('.rfm-ok').click(); await p.waitForTimeout(400);
  s = await st();
  ok(s[0].w.endsWith(lang === 'he' ? 'לים.' : 'beach.') && s[0].ph && s[0].ph.length === 1, "'שמור' keeps the new words and the photo");

  // edit and cancel: nothing changes, the photo added in it leaves the store
  await p.locator('.rfm-list .rfm-row').nth(1).locator('.rfm-body').click(); await p.waitForTimeout(400);
  await p.locator('#rfm-ed').fill('xxx');
  await p.locator('.rfm-ed .rfm-cam input').setInputFiles(tmp); await p.waitForSelector('.rfm-ed .rfm-pend .rfm-ph', { timeout: 8000 }).catch(() => {});
  const added = await p.evaluate(() => _rfmEdPh[0]);
  await p.locator('.rfm-no').click(); await p.waitForTimeout(400);
  s = await st();
  ok(s[1].w === M[1] && !s[1].ph, "'ביטול' leaves the note exactly as it was");
  ok(!(await idbHas(added)), "the photo added before 'ביטול' left the store");

  // the full screen: replace, then remove
  const before = s[2].ph[0];
  await p.locator('.rfm-list .rfm-row').nth(2).locator('.rfm-phb').first().click(); await p.waitForTimeout(500);
  ok(await p.evaluate(() => { const i = document.querySelector('#rfm-vw img'); return !!i && i.naturalWidth > 0; }), 'a tap opens the photo full screen');
  await p.screenshot({ path: path.join(out, `${look}-${lang}-5-full.png`) });
  await p.locator('#rfm-vw input[type=file]').setInputFiles(tmp); await p.waitForFunction(() => !document.getElementById('rfm-vw'), null, { timeout: 8000 }).catch(() => console.log('viewer still open'));
  s = await st();
  ok(s[2].ph && s[2].ph[0] !== before && !(await idbHas(before)), 'replace: a new photo, the old one gone from the store');
  await p.locator('.rfm-list .rfm-row').nth(2).locator('.rfm-phb').first().click(); await p.waitForTimeout(400);
  const rep = s[2].ph[0];
  await p.locator('#rfm-vw .rfm-vw-btn').nth(1).click(); await p.waitForTimeout(400);
  s = await st();
  ok(s.length === 4 && !s[2].ph && s[2].w === M[2] && !(await idbHas(rep)), 'remove: the photo goes, the words stay');

  // delete and undo
  if (look === 'b') {
    const cdp = await c.newCDPSession(p);
    const r = await p.locator('.rfm-list .rfm-row').nth(1).boundingBox();
    const y = r.y + 30, x0 = r.x + r.width * 0.4, sg = lang === 'he' ? 1 : -1;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y }] });
    for (let k = 1; k <= 8; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + sg * k * 12, y }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(400);
    ok(await p.evaluate(() => document.querySelectorAll('.rfm-row.sw').length === 1 && !document.getElementById('rfm-ed')), "a swipe shows 'מחק' and does not open the note");
    await shot('6-swiped');
    await p.locator('.rfm-row.sw .rfm-x').click(); await p.waitForTimeout(300);
  } else {
    await shot('6-x');
    await p.locator('.rfm-list .rfm-row').nth(1).locator('.rfm-x').click(); await p.waitForTimeout(300);
  }
  s = await st();
  ok(s.length === 3 && (await p.locator('#undo-bar').count()) === 1, 'deleted, with an undo bar');
  await p.locator('#undo-bar .undo-b').click(); await p.waitForTimeout(300);
  s = await st();
  ok(s.length === 4 && s[1].w === M[1], 'undo puts it back in its place');

  // a long press lifts a note; moved up past two others and let go, it stays there (Asaf, 27 Dec)
  {
    const cdp = await c.newCDPSession(p);
    const before = (await st()).map((m) => m.w);
    const r = await p.locator('.rfm-list .rfm-row').nth(3).boundingBox();
    const x = r.x + r.width * 0.5; let y = r.y + 24;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await p.waitForTimeout(650);
    ok(await p.evaluate(() => document.querySelectorAll('.rfm-row.lift').length === 1), 'a long press lifts the note');
    await shot('8-lifted');
    const to = (await p.locator('.rfm-list .rfm-row').nth(1).boundingBox()).y + 10;
    for (let k = 1; k <= 14; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + (to - y) * k / 14 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(500);
    const after = (await st()).map((m) => m.w);
    ok(after[1] === before[3] && after.length === before.length && !(await p.evaluate(() => !!document.getElementById('rfm-ed'))), 'let go two notes higher, it is kept there, and nothing opened for editing');
    // a long press that does not move changes nothing
    const r2 = await p.locator('.rfm-list .rfm-row').nth(0).boundingBox();
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: r2.y + 20 }] });
    await p.waitForTimeout(650);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(400);
    ok(JSON.stringify((await st()).map((m) => m.w)) === JSON.stringify(after), 'a long press without moving changes nothing');
  }
  // reload: everything stays
  tB = Date.now(); await p.reload(); await p.waitForTimeout(2500); await open();
  m = await p.evaluate(() => ({ n: rfmLoad(todayStr()).length, img: [...document.querySelectorAll('.rfm-list img')].map((i) => i.naturalWidth) }));
  ok(m.n === 4 && m.img.length === 2 && m.img.every((w) => w > 0), 'after a reload: four notes, both photos drawn');
  await shot('7-reloaded');
  // the day's card and the month take the photo
  ok(await p.evaluate(() => !!rfmPic(todayStr()) && dayCardHTML(todayStr()).indexOf('sm2-mph') > 0), "the day's card shows the moment's photo; the month can take it");
  console.log(fails.length ? `${fails.length} FAILED` : 'ALL PASS');
  const vid = rec ? await p.video().path() : null;
  await c.close(); await b.close();
  if (vid) require('child_process').execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', ((tA - tPage) / 1000 - 0.4).toFixed(2), '-t', ((tB - tA) / 1000 + 0.6).toFixed(2), '-i', vid, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '26', '-preset', 'veryfast', '-an', path.join(out, look + '-' + lang + '.mp4')]);
  process.exit(fails.length ? 1 : 0);
})();
