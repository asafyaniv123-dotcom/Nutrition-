/* The closet of one look a day, walked on the real screen with drawn garments: the first three pictures, today's look, a swap, a dress,
 * many pictures at once with a stand-in for /garment (and without it), hand crop, looks, removal, and old season tags left alone.
 *   python3 -m http.server 8123 &  node tools/test-closet-day.mjs
 * The background model's runtime comes from a CDN; ORT=<onnxruntime-web/dist folder> serves it, else the plain fill answers.
 * Not covered: a real iPhone's camera, real photographs, and what the real model calls a garment. */
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
const b = await chromium.launch(), H = { 'access-control-allow-origin': '*' };
async function open(can) {
  const c = await b.newContext({ viewport: { width: 390, height: 760 }, locale: 'he-IL', timezoneId: 'Asia/Jerusalem', isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const st = { kinds: [], sent: 0 };
  await c.route((u) => !/127\.0\.0\.1/.test(u.host), (r) => {
    const u = r.request().url(), m = /onnxruntime-web@[\d.]+\/dist\/(.*)$/.exec(u), j = (o) => r.fulfill({ headers: H, contentType: 'application/json', body: JSON.stringify(o) });
    if (m && process.env.ORT) return r.fulfill({ path: process.env.ORT + '/' + m[1], headers: H });
    if (/\/health/.test(u) && can !== undefined) return j({ ok: true, garment: can });
    if (/\/garment/.test(u)) { if (r.request().method() === 'OPTIONS') return r.fulfill({ headers: { ...H, 'access-control-allow-headers': '*' } }); st.sent++; return j({ ok: true, kind: st.kinds.shift() || '' }); }
    return r.abort();
  });
  const p = await c.newPage(); p.on('pageerror', (e) => ok(false, 'page error: ' + e.message));
  await p.goto('http://127.0.0.1:8123/dev/?try=closet'); await p.waitForTimeout(2500);
  const pic = (kind, col, floor) => p.evaluate(([k, col, floor]) => {
    const c = document.createElement('canvas'); c.width = c.height = 600; const g = c.getContext('2d'); if (floor) { g.fillStyle = floor; g.fillRect(0, 0, 600, 600); } g.fillStyle = col;
    const R = { top: [[150, 150, 300, 300], [80, 150, 440, 90]], bottom: [[190, 90, 90, 420], [310, 90, 90, 420], [190, 90, 210, 120]], shoes: [[120, 260, 160, 90], [320, 260, 160, 90], [200, 300, 200, 50]], dress: [[220, 70, 160, 180], [160, 250, 280, 280]] }[k];
    R.forEach((r) => g.fillRect(...r)); return c.toDataURL('image/png');
  }, [kind, col, floor]);
  const file = async (kind, col) => ({ name: kind + '.png', mimeType: 'image/png', buffer: Buffer.from((await pic(kind, col, '#dcd8cf')).split(',')[1], 'base64') });
  return { c, p, st, pic, file, cur: () => p.evaluate(() => closetCurrent()), n: () => p.evaluate(() => loadCloset().length) };
}
async function firstDay() {
  const { c, p, file, cur, n } = await open();
  const ex = () => p.locator('#cn-look [data-ex]').count(), day = () => p.locator('.cn-day').innerText();
  ok(await ex() === 3 && await p.locator('.cn-tag').count() === 1 && await n() === 0, 'an empty closet shows an example look, marked as one, and stores none of it');
  ok(await p.evaluate(() => Promise.all([...document.querySelectorAll('#cn-look img')].map((i) => i.decode().then(() => i.naturalWidth > 50, () => false))).then((v) => v.every(Boolean))), 'its pictures load');
  await p.setInputFiles('label.cn-go input', await file('top', '#a03020')); await p.waitForSelector('.cn-kinds', { timeout: 40000 }); await p.locator('.cn-kinds button', { hasText: 'חולצה' }).click(); await p.waitForTimeout(400);
  ok(await ex() === 2 && await day() === 'החולצה שלך כבר פה' && await p.locator('.cn-tag').count() === 0, 'the first garment takes the drawn one\'s place', await day());
  { const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.locator('#cn-look [data-cat=shoes]').click({ position: { x: 8, y: 45 } })]); await fc.setFiles(await file('shoes', '#402010')); }
  await p.waitForFunction(() => loadCloset().some((g) => g.cat === 'shoes'), null, { timeout: 40000 }); await p.waitForTimeout(400); ok(await ex() === 1, 'a tap on the drawn shoes takes a picture of shoes');
  await p.reload(); await p.waitForTimeout(2500); ok(await ex() === 1 && await p.locator('label.cn-go').innerText() === 'לצלם את המכנסיים', 'after a reload it still asks only for the trousers');
  await p.setInputFiles('label.cn-go input', await file('bottom', '#203a80')); await p.waitForFunction(() => loadCloset().length === 3, null, { timeout: 40000 }); await p.waitForTimeout(400); ok(await ex() === 0, 'and then the example is gone');
  ok(Object.keys(await cur()).length === 3 && await p.locator('#cn-look').count() === 1, 'three pictures of what is worn today make the first look');
  const a = await p.evaluate(async () => { const s = await photoGet(loadCloset()[0].ref), i = new Image(); await new Promise((r) => { i.onload = r; i.src = s; }); return [i.naturalWidth, i.naturalHeight, s.slice(0, 14)]; });
  ok(a[2] === 'data:image/png' && a[0] > a[1] * 1.2, 'cut to the garment itself', a);
  await p.locator('.cn-go').click(); ok(await p.locator('.cn-go').count() === 0 && await p.evaluate(() => closetSame(closetWornOn(todayStr()).items, closetCurrent())), 'one button marks today');
  await p.reload(); await p.waitForTimeout(2500); ok(await day() === '✓ זה הלוק שלך היום', 'and it is still marked after a reload');
  await p.locator('.cn-two button').first().click(); ok(await p.evaluate(() => !closetWornOn(todayStr())), 'and it can be undone'); ok(await n() === 3, 'nothing doubled'); await c.close();
}
async function full() {
  const { c, p, pic, cur } = await open();
  const G = [['t1', 'top', '#a03020'], ['t2', 'top', '#205030'], ['t3', 'top', '#706020'], ['b1', 'bottom', '#203a80'], ['b2', 'bottom', '#333333'], ['s1', 'shoes', '#402010'], ['d1', 'dress', '#702060']], P = {};
  for (const [id, k, col] of G) P[id] = [k, await pic(k, col)];
  await p.evaluate(async (P) => { const a = []; for (const id in P) a.push({ id, cat: P[id][0], ref: await photoPut(P[id][1]), ts: Date.now() - 90 * 864e5, ...(id === 't2' ? { seasons: ['w'] } : {}) }); saveCloset(a); closetNowSet({ top: 't1', bottom: 'b1', shoes: 's1' }); renderCloset(); }, P); await p.waitForTimeout(500);
  await p.locator('#cn-look [data-cat=top]').click(); ok(await p.locator('.cn-strip .cn-c').count() === 3, 'a tap on the shirt shows the shirts');
  await p.locator('.cn-strip .cn-c[aria-pressed=false]').first().click(); let o = await cur(); ok(o.top !== 't1' && o.bottom === 'b1', 'only the shirt changed', o);
  const q = await p.locator('#cn-look [data-cat=bottom]').boundingBox(); await p.touchscreen.tap(q.x + q.width / 2, q.y + 30); await p.waitForTimeout(200); ok(await p.locator('.cn-sh h3').innerText() === 'אילו מכנסיים?', 'a tap on the trousers behind it moves there');
  await p.locator('.cn-sh .cn-chips button', { hasText: 'שמלה' }).click(); await p.locator('.cn-strip .cn-c').first().click(); o = await cur(); ok(o.dress === 'd1' && !o.top && !o.bottom && o.shoes === 's1', 'a dress replaces the pair', o);
  await p.locator('.cn-sh .cn-chips button', { hasText: 'חולצה' }).click(); await p.locator('.cn-strip .cn-c').first().click(); o = await cur(); ok(!o.dress && o.top && o.bottom, 'a shirt brings trousers back', o);
  await p.locator('.cn-sh .cn-go').click(); await p.locator('.cn-two button').nth(1).click(); await p.locator('.cn-two button').nth(1).click(); ok(await p.evaluate(() => loadOutfits().length) === 1, 'a look is saved once');
  await p.locator('.cn-tb [data-tab=looks]').click(); ok(await p.locator('.cn-lk em').innerText() === 'לא לבשת לאחרונה', 'a saved look says when it was worn');
  await p.locator('.cn-tb [data-tab=items]').click(); ok(await p.locator('label.cn-go').innerText() === '+ להוסיף בגדים' && await p.locator('.cn-grid .cn-c').count() === 7 && await p.evaluate(() => document.querySelector('.cn-grid .cn-c').getAttribute('aria-label')) === 'חולצה', 'the clothes: adding on top, shirts first');
  await p.evaluate(() => closetTapItem('t2')); await p.locator('.cn-sh .cn-ln').first().click(); ok(await p.locator('.cn-sh .cn-ln').count() === 2, 'both picture tools behind one line'); await p.locator('.cn-sh .cn-ln').nth(1).click(); await p.waitForSelector('.crop-ok'); await p.locator('.crop-ok').click(); await p.waitForTimeout(500);
  ok(await p.evaluate(async () => { const s = await photoGet(closetById('t2').ref), i = new Image(); await new Promise((r) => { i.onload = r; i.src = s; }); const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(3, 3, 1, 1).data[3] === 0; }), 'a hand crop keeps the cut-out clear');
  ok(await p.evaluate(() => closetById('t2').seasons.join()) === 'w' && !/חורף|אביב|קיץ|סתיו|עונ/.test(await p.locator('#content').innerText()), 'the old season tag is kept and shown nowhere');
  const S = await p.evaluate(() => { const d = appNow(); for (let i = 1; i < 8; i++) { d.setDate(d.getDate() - 1); localStorage.setItem(CLOSET_WORN + dtStamp(d), JSON.stringify({ items: { top: i % 2 ? 't1' : 't2', bottom: 'b1', shoes: 's1' }, ts: 1 })); } saveOutfits([]); let y = 0, old = 0, said = 0; for (let i = 0; i < 600; i++) { const v = closetSuggest(); if (v.items.top === 't1') y++; if (v.items.top === 't3') { old++; if (v.why === 'oldtop') said++; } } return { y, old, said }; });
  ok(S.y < 90 && S.old > 60 && S.said === S.old, "yesterday's shirt is rarely offered, one long unworn is, and it says so", S);
  await p.evaluate(() => closetTapItem('t3')); await p.locator('.cn-sh .cn-ln.red').click(); await p.locator('#cf-yes').click(); ok(await p.evaluate(() => !closetById('t3')), 'taken out after a question');
  await p.setInputFiles('label.cn-go input[multiple]', [1, 2].map(() => ({ name: 'x.png', mimeType: 'image/png', buffer: Buffer.from(P.t1[1].split(',')[1], 'base64') }))); await p.waitForSelector('.cn-kinds', { timeout: 40000 });
  ok(await p.locator('.cn-sh .cn-sub').innerText() === 'בגד 1 מתוך 2' && await p.locator('.cn-kinds').first().innerText() === 'חולצה\nמכנסיים\nנעליים', 'the kinds: the common three first, and how many are left');
  for (const n of [1, 2]) { await p.waitForFunction((n) => { const s = document.querySelector('.cn-sh .cn-sub'); return s && s.innerText.includes('בגד ' + n); }, n, { timeout: 40000 }); await p.locator('.cn-kinds button', { hasText: 'גרביים' }).click(); }
  await p.waitForFunction(() => !_clAdd.on); await p.locator('.cn-go').click(); ok(await p.locator('.cn-tb .on').innerText() === 'הבגדים', 'a closet that has looks goes back to the clothes, not to a new look');
  await p.evaluate(() => closetTapItem('b2')); await p.locator('.cn-sh .cn-go').click(); ok(await p.locator('.cn-tb .on').innerText() === 'היום' && (await cur()).bottom === 'b2', 'to wear a garment opens today, wearing it'); await c.close();
}
async function dressDay() {
  const { c, p, file, cur } = await open();
  await p.setInputFiles('label.cn-go input', await file('dress', '#702060')); await p.waitForSelector('.cn-kinds', { timeout: 40000 }); await p.mouse.click(195, 40); await p.waitForTimeout(300);
  ok(await p.locator('button.cn-go').innerText() === 'מה זה?', 'a kind left open is asked for again'); await p.locator('button.cn-go').click(); await p.locator('.cn-kinds button', { hasText: 'שמלה' }).click(); await p.waitForTimeout(300);
  ok(await p.locator('#cn-look [data-cat]').count() === 2 && await p.locator('#cn-look [data-ex]').count() === 1, 'a dress leaves only the drawn shoes');
  await p.locator('.cn-quiet').click(); await p.waitForTimeout(300); const o = await cur(); ok(o.dress && Object.keys(o).length === 1 && await p.locator('[data-ex]').count() === 0, 'enough is enough: the look without the example', o); await c.close();
}
async function many(can) {
  const { c, p, st, file } = await open(can); await p.evaluate(() => localStorage.setItem('ai_ok', '1'));
  st.kinds = ['top', '', 'shoes']; const F = [await file('top', '#a03020'), await file('bottom', '#203a80'), await file('shoes', '#402010')];
  await p.setInputFiles('.cn-two input[multiple]', F); await p.waitForSelector('.cn-kinds', { timeout: 40000 });
  if (can) { await p.waitForFunction(() => !_clAdd.on); ok(st.sent === 3 && await p.evaluate(() => loadCloset().map((x) => x.cat).join()) === 'top,,shoes', 'the server names what it can, and only the unsure one is asked about'); await p.locator('.cn-kinds button', { hasText: 'מכנסיים' }).click(); }
  else for (const k of ['חולצה', 'מכנסיים', 'נעליים']) { await p.waitForSelector('.cn-kinds', { timeout: 40000 }); await p.locator('.cn-kinds button', { hasText: k }).click(); }
  await p.waitForFunction(() => !_clAdd.on); ok(await p.evaluate(() => loadCloset().map((x) => x.cat).join()) === 'top,bottom,shoes' && (can || !st.sent), can ? 'one tap finished it' : 'with no such server nothing is sent, and a tap per garment does it');
  await p.locator('.cn-go').click(); ok(await p.locator('#cn-look [data-cat]').count() === 3, 'and they become a look'); await c.close();
}
/* Asaf's first try with a real garment (2 Jan): one picture from the phone, then more, one after the other */
async function oneByOne() {
  const { c, p, file, n, pic } = await open(); const tab = (k) => p.locator('.cn-tb [data-tab=' + k + ']').click();
  const kind = async (k, num) => { await p.waitForSelector('.cn-kinds', { timeout: 40000 }); await p.locator('.cn-kinds button', { hasText: k }).click(); await p.waitForFunction((x) => loadCloset().filter((g) => g.cat).length === x && !_clAdd.on, num); await p.waitForTimeout(200); };
  await p.setInputFiles('.cn-two input[multiple]', [await file('top', '#a03020')]); await kind('חולצה', 1);
  ok(await p.locator('#cn-look [data-ex]').count() === 2 && await p.locator('.cn-two input[multiple]').count() === 1 && await p.locator('.cn-tb').count() === 1, 'one picture from the phone lands in the look, and more can be added right there');
  await tab('items'); await p.setInputFiles('label.cn-go input', [await file('top', '#205030')]); await kind('חולצה', 2);
  ok(await p.locator('.cn-grid .cn-c').count() === 2 && await p.locator('label.cn-go input[multiple]').count() === 1, 'one more from the clothes stays in the clothes, with the button still there');
  const two = async (ks, num) => { for (const k of ks.slice(0, -1)) { await p.waitForSelector('.cn-kinds', { timeout: 40000 }); await p.locator('.cn-kinds button', { hasText: k }).click(); await p.waitForTimeout(300); } await kind(ks[ks.length - 1], num); };
  await p.setInputFiles('label.cn-go input', [await file('top', '#706020'), await file('top', '#333333')]); await two(['חולצה', 'חולצה'], 4);
  ok(await p.locator('label.cn-go').innerText() === 'להוסיף עוד בגדים', 'shirts alone are no look yet, so the next step is another garment');
  await p.setInputFiles('label.cn-go input', [await file('bottom', '#203a80')]); await kind('מכנסיים', 5);
  ok(await p.locator('.cn-grid .cn-c').count() === 3 && await p.locator('.cn-go').innerText() === 'להרכיב מהם לוק' && await p.locator('.cn-two input[multiple]').count() === 1, 'the ones before stay on the page; now a look is possible, and so is another garment');
  await p.locator('.cn-go').click(); ok(await p.locator('#cn-look [data-cat]').count() === 2 && await p.locator('#cn-look [data-ex]').count() === 0 && await n() === 5, 'five garments, a look, nothing lost');
  await tab('items'); await p.setInputFiles('label.cn-go input', [{ name: 'l.png', mimeType: 'image/png', buffer: Buffer.from((await pic('top', '#0a2a20')).split(',')[1], 'base64') }]); await kind('חולצה', 6);
  ok(await p.evaluate(async () => { const s = await photoGet(loadCloset()[5].ref), i = new Image(); await new Promise((r) => { i.onload = r; i.src = s; }); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return s.startsWith('data:image/png') && g.getImageData(2, c.height - 2, 1, 1).data[3] === 0; }), 'a garment already lifted off its background stays clear');
  /* only shirts: still asked for trousers, and every shirt can be seen */
  await p.evaluate(() => { saveCloset(loadCloset().filter((g) => g.cat === 'top')); closetNowSet({}); closetTab('day'); }); ok(await p.locator('label.cn-go').innerText() === 'לצלם את המכנסיים', 'a closet of shirts asks for trousers');
  await tab('items'); ok(await p.locator('.cn-grid .cn-c').count() === 5, 'and shows its shirts'); await c.close();
}
async function sizes() {
  const { c, p } = await open();
  const S = await p.evaluate(async () => {
    const draw = (R, dot) => { const c = document.createElement('canvas'); c.width = 400; c.height = 500; const g = c.getContext('2d'); g.fillStyle = '#254'; R.forEach((r) => g.fillRect(...r)); if (dot) g.fillRect(200, 480, 5, 5); return c; };
    const hood = [[150, 20, 90, 110], [110, 100, 180, 260], [60, 130, 50, 220], [290, 130, 50, 220]], tee = [[120, 60, 160, 220], [60, 60, 280, 70]], jean = [[140, 20, 120, 80], [130, 100, 60, 360], [210, 100, 60, 360]], shorts = [[120, 60, 160, 70], [110, 130, 80, 90], [210, 130, 80, 90]], shoes = [[60, 200, 120, 200], [220, 200, 120, 200]];
    const size = async (k, cv) => { const i = new Image(); await new Promise((r) => { i.onload = r; i.src = cv.toDataURL(); }); const z = lookSize(k, lookInk(i)); return [z.w, z.h]; };
    const spk = draw(hood, true), before = draw(shoes), px = (cv) => { const d = cv.getContext('2d').getImageData(0, 0, 400, 500).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; }, n0 = px(before); const gone = bgSpecks(spk); bgSpecks(before);
    return { h: await size('top', draw(hood)), hd: await size('top', draw(hood, true)), t: await size('top', draw(tee)), j: await size('bottom', draw(jean)), s: await size('bottom', draw(shorts)), gone, pair: px(before) === n0 };
  });
  ok(S.gone === 25 && S.pair, 'a crumb beside the garment goes, the second shoe stays', S); ok(Math.abs(S.h[1] - S.hd[1]) < 1, 'a crumb already stored does not change the size');
  ok(S.h[1] > S.t[1] + 15 && S.h[1] < 110 && S.t[1] > 45 && S.t[1] < 77, 'a hoodie is longer than a T-shirt, by its hood', S); ok(S.j[1] > 95 && S.s[1] < 60 && S.j[1] > S.h[1] * .95, 'jeans are long and shorts are short', S); await c.close();
}
const only = process.env.ONLY;
if (!only) await Promise.all([firstDay(), full(), many(1), many(0), dressDay()]); await Promise.all([oneByOne(), sizes()]);
await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
