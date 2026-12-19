// node gen-proof.cjs <dev url> <out.json> - the proof of Asaf's rules (19 Dec): the five equipment sets x three levels, built by the
// app's own tmzPick/tmzPlan in Chrome as an iPhone, and every rule checked by THIS file from what the player is handed - the names,
// the gt arrays, the adj of each rest - and the library, not by asking the builder what it meant to do. Also every set x level at
// 10-90 minutes (failures only), rule 12 by building twice, and rule 14 with a marked limit and a 'להחזיר לאימון'.
const { chromium, devices } = require('C:/Users/asafy/AppData/Local/Temp/claude/6f550a463564c2b9/33acf6d3-5afe-5f9f-af48-b542f46d5a6f/scratchpad/node_modules/playwright-core');
const fs = require('fs');
const [url, out] = process.argv.slice(2);
const COMBOS = [['bodyweight', 'משקל גוף בלבד', []], ['band+mat', 'גומייה ומזרן', ['band', 'mat']], ['db+bench', 'משקולות יד וספסל', ['db', 'bench']],
  ['gym', 'חדר כושר מלא', ['mat', 'db', 'kb', 'bar', 'band', 'bench', 'pullup', 'rope', 'trx', 'step', 'mball', 'ball', 'sball', 'roller', 'ring', 'ankle', 'miniband', 'sliders', 'chair', 'bosu', 'dips', 'hyper']],
  ['kb', 'קטלבל', ['kb']]];
const LEVELS = [['easy', 'קל'], ['mid', 'בינוני'], ['hard', 'קשה']];
function check(s, p, b, again) {
  // everything below reads the plan as the player gets it, and the library
  const lib = {}; exAll().forEach((e) => { lib[e.n] = e; });
  const PACE = { easy: [30, 30, 90], mid: [40, 20, 60], hard: [45, 15, 50] }[s.lvl];
  const prim = (e) => (e.m || []).concat(e.m2 || []).filter((m) => m !== 'אירובי')[0];
  const mus = (e) => { const o = []; (e.m || []).concat(e.m2 || []).forEach((m) => { if (m !== 'אירובי' && o.indexOf(m) < 0) o.push(m); }); return o; };
  const pat = (e) => e.pt;
  const isJump = (e) => e.pt === 'cardio' && ['ארבע ראשי', 'ישבן', 'ירך אחורית'].indexOf(prim(e)) >= 0 && /סקוואט|קפיצה לרוחק|קפיצה לקופסה|לאנג/.test(e.n);
  const slotOf = (e) => e.pt === 'hinge' ? 'hinge' : e.pt !== 'pull' && e.pt !== 'cardio' && G[prim(e)] === 'pull' ? 'pullalt' : isJump(e) || ['squat', 'single-leg'].indexOf(e.pt) >= 0 ? 'legs' : e.pt === 'hinge' ? 'hinge' : ['push-h', 'push-v'].indexOf(e.pt) >= 0 ? 'push' : e.pt === 'pull' ? 'pull' : ['core', 'rotation'].indexOf(e.pt) >= 0 ? 'core' : (['רחב גבי', 'מעוינים וטרפז אמצעי', 'זוקפי גב'].indexOf(prim(e)) >= 0 ? 'pullalt' : e.pt);
  const G = { 'ארבע ראשי': 'leg', 'ירך אחורית': 'leg', 'ישבן': 'leg', 'מקרבים': 'leg', 'מרחיקים': 'leg', 'שוקיים': 'leg', 'חזה': 'push', 'כתפיים': 'push', 'יד אחורית': 'push',
    'רחב גבי': 'pull', 'מעוינים וטרפז אמצעי': 'pull', 'טרפז עליון': 'pull', 'יד קדמית': 'pull', 'אמה': 'pull', 'זוקפי גב': 'pull', 'כתף אחורית': 'pull', 'בטן': 'core', 'אלכסונים': 'core' };
  const BIG = ['ארבע ראשי', 'ירך אחורית', 'ישבן', 'מקרבים', 'מרחיקים', 'חזה', 'רחב גבי', 'מעוינים וטרפז אמצעי', 'זוקפי גב'];
  const SMALL = ['כתפיים', 'כתף אחורית', 'יד קדמית', 'יד אחורית', 'אמה', 'שוקיים', 'טרפז עליון'];
  const g = b.gt, N = b.names.length, R = [], warm = [], cool = [], main = [];
  for (let i = 0; i < N; i++) { const e = lib[b.names[i]]; if (g.part[i] === 'w') warm.push(e); else if (g.part[i] === 'c') cool.push(e); else main.push({ e, i, r: g.setn[i], k: g.exi[i], rt: g.rt[i], et: g.et[i] }); }
  // circuits, from the plan: a new circuit starts where the station count or the round total changes, or round 1 station 1 comes again after another round
  const circ = []; let cur = null;
  main.forEach((m) => { if (!cur || (m.r === 1 && m.k === 0 && cur.last && cur.last.r !== 1) || (m.r === 1 && m.k === 0 && cur.st.length && cur.st.indexOf(m.e) < 0)) { cur = { st: [], R: m.rt, last: null }; circ.push(cur); }
    if (m.r === 1) cur.st.push(m.e); cur.last = m; });
  const notes = p.notes || [], tags = {}; const ok = { 'משקל גוף': 1, 'מזרן': 1 };
  TMZ_EQ.forEach((x) => { if (s.eq.indexOf(x[0]) >= 0) x[1].forEach((t) => { ok[t] = 1; }); });
  const rule = (id, pass, why) => R.push({ id, pass: !!pass, why });
  const cnt = {}; main.forEach((m) => { const ms = mus(m.e); cnt[ms[0]] = cnt[ms[0]] || { d: 0, h: 0 }; cnt[ms[0]].d++; ms.slice(1).forEach((x) => { cnt[x] = cnt[x] || { d: 0, h: 0 }; cnt[x].h += 0.5; }); });
  // a back-led hinge is the hinge station, unless the circuit has no pull and two hinges: then the back-led one is the nearest pull
  const slotsC = circ.map((c) => { const sl = c.st.map(slotOf);
    if (sl.indexOf('pull') < 0 && sl.indexOf('pullalt') < 0 && sl.filter((x) => x === 'hinge').length > 1) { const j = c.st.findIndex((e, i) => sl[i] === 'hinge' && G[prim(e)] === 'pull'); if (j >= 0) sl[j] = 'pullalt'; }
    return sl; });
  // 1
  const groups = {}; main.forEach((m) => { groups[G[prim(m.e)]] = 1; });
  rule(1, warm.length > 0 && cool.length > 0 && circ.length >= 1 && groups.leg && groups.push && groups.core,
    'חימום ' + warm.length + ' · ' + circ.length + ' ' + (circ.length > 1 ? 'מחזורים' : 'מחזור') + ' · מתיחות ' + cool.length + ' · קבוצות: ' + Object.keys(groups).join(', '));
  // 2
  const st2 = circ.every((c) => c.st.length >= 3 && c.st.length <= 5);
  const rOk = s.min >= 30 ? circ.length === 2 && circ[0].R === 3 && circ[1].R === 2 && circ[0].st.every((e) => circ[1].st.indexOf(e) < 0)
    : circ.length === 1 && (circ[0].R >= 3 && circ[0].R <= 4 || (circ[0].R === 2 && notes.some((n) => /2 סבבים/.test(n))));
  rule(2, st2 && rOk, circ.map((c, i) => (circ.length > 1 ? 'אב'[i] + ': ' : '') + c.st.length + ' תחנות × ' + c.R + ' סבבים').join(' · ') + (s.min >= 30 ? ' (מ-30 דקות: א׳ 3 + ב׳ 2, לפי תשובתך)' : ''));
  // 3
  const need = ['legs', 'hinge', 'push', 'pull', 'core'];
  const r3 = slotsC.every((sl) => need.every((n) => sl.indexOf(n) >= 0 || (n === 'pull' && sl.indexOf('pullalt') >= 0 && notes.some((x) => /משיכה/.test(x)))));
  const pp = slotsC.every((sl) => sl.filter((x) => x === 'push').length === sl.filter((x) => x === 'pull' || x === 'pullalt').length);
  rule(3, r3 && pp, slotsC.map((sl) => sl.map((x) => ({ legs: 'רגליים', hinge: 'ירך אחורית', push: 'דחיפה', pull: 'משיכה', pullalt: 'גב במקום משיכה', core: 'ליבה' }[x] || x)).join(', ')).join(' | ') + (pp ? ' · דחיפה:משיכה 1:1' : ' · דחיפה:משיכה לא 1:1'));
  // 4
  if (s.lvl === 'easy') rule(4, true, 'ברמה קלה לא נדרש');
  else rule(4, circ.every((c) => c.st.some((e) => e.pt === 'cardio')), circ.map((c) => (c.st.filter((e) => e.pt === 'cardio').map((e) => e.n)[0] || 'אין')).join(' · ') + ' (תרגיל כפול, לפי תשובתך)');
  // times
  const ends = []; main.forEach((m, j) => { if (m.k === m.et - 1 && j < main.length - 1) ends.push((g.adj[m.i] || 0) / 1000 + b.rest); });
  rule('T', b.work === PACE[0] && b.rest === PACE[1] && ends.every((x) => x === PACE[2]), 'עבודה ' + b.work + ' · מנוחה ' + b.rest + ' · בין סבבים ' + (ends[0] || '-') + ' (צריך ' + PACE.join('/') + ')');
  // 5
  const times = {}; main.forEach((m) => { times[m.e.n] = (times[m.e.n] || 0) + 1; });
  const minSets = Math.min.apply(null, Object.values(times));
  rule(5, minSets >= 2, 'הכי מעט סטים לתרגיל: ' + minSets);
  // 6
  const inW = Object.keys(cnt).filter((k) => cnt[k].d > 0);
  const bad6 = inW.filter((k) => cnt[k].d < 2 || cnt[k].d > 6);
  const maxBig = Math.max.apply(null, [0].concat(inW.filter((k) => BIG.indexOf(k) >= 0).map((k) => cnt[k].d)));
  const maxSmall = Math.max.apply(null, [0].concat(inW.filter((k) => SMALL.indexOf(k) >= 0).map((k) => cnt[k].d)));
  rule(6, !bad6.length && maxSmall <= maxBig, inW.map((k) => k + ' ' + cnt[k].d).join(' · ') + (maxSmall ? ' · קטנה הכי הרבה ' + maxSmall + ' ≤ גדולה ' + maxBig : ''));
  // 7 and 8
  const tot = Object.keys(cnt).map((k) => [k, cnt[k].d + cnt[k].h]).sort((a, b) => b[1] - a[1]);
  rule(7, true, 'הכי עמוסים, כולל חצאים: ' + tot.slice(0, 3).map((x) => x[0] + ' ' + x[1]).join(' · '));
  rule(8, tot[0][1] <= 11 && main.length <= 26, 'שריר הכי עמוס ' + tot[0][1] + ' (≤11) · סטים באימון ' + main.length + ' (≤26)');
  // 9
  const iso = main.filter((m) => m.e.pt === 'isolation' || m.e.pt === 'mobility');
  const firstBig = circ.every((c) => BIG.indexOf(prim(c.st[0])) >= 0);
  rule(9, !iso.length && firstBig, (iso.length ? 'בידוד במחזור: ' + iso.map((m) => m.e.n).join(', ') : 'רק תרגילים מורכבים') + ' · כל מחזור נפתח בשריר גדול');
  // 10
  const seq = main.map((m) => m.e); let bad10 = [];
  for (let i = 1; i < seq.length; i++) { const a = seq[i - 1], c = seq[i]; if (prim(a) === prim(c) || G[prim(a)] === G[prim(c)]) bad10.push(a.n + ' → ' + c.n); }
  rule(10, !bad10.length, bad10.length ? bad10.slice(0, 2).join(' · ') : 'אין שני תרגילים רצופים לאותה קבוצה, גם בין סבבים ובין מחזורים');
  // 11
  const LV = { easy: ['מתחיל'], mid: ['מתחיל', 'בינוני'], hard: ['מתחיל', 'בינוני', 'מתקדם'] }[s.lvl];
  const bad11 = main.filter((m) => LV.indexOf(m.e.lv || 'בינוני') < 0);
  rule(11, !bad11.length, 'רמות: ' + [...new Set(main.map((m) => m.e.lv))].join(', '));
  // 12
  const a1 = circ.flatMap((c) => c.st.map((e) => e.n)), diff = a1.filter((n) => again.indexOf(n) < 0).length;
  rule(12, diff > 0, diff + ' מתוך ' + a1.length + ' תרגילים התחלפו בבנייה נוספת');
  // 13
  const bad13 = main.concat(warm.map((e) => ({ e })), cool.map((e) => ({ e }))).filter((m) => (m.e.q || []).some((t) => !ok[t]) || !EX_DEMO[exDemoId(m.e)]);
  rule(13, !bad13.length, bad13.length ? 'לא מתאים לציוד: ' + bad13.map((m) => m.e.n + ' (' + m.e.q + ')').join(', ') : 'כל התרגילים אפשריים עם: ' + (s.eq.length ? s.eq.join(', ') : 'משקל גוף') + ', ולכולם הדגמה');
  // 15
  const anyAlt = slotsC.some((sl) => sl.indexOf('pullalt') >= 0 || need.some((n) => sl.indexOf(n) < 0));
  rule(15, !anyAlt || notes.length > 0, notes.length ? notes.join(' ') : 'לא נדרשה חלופה');
  return { rules: R, circ: circ.map((c) => ({ R: c.R, st: c.st.map((e) => ({ n: e.n, slot: slotOf(e), lv: e.lv, q: e.q })) })), warm: warm.map((e) => e.n), cool: cool.map((e) => e.n), notes, mins: Math.round(b.secs / 60), sets: main.length };
}
(async () => {
  const br = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const c = await br.newContext({ ...devices['iPhone 13'] }); const p = await c.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(url); await p.waitForTimeout(3000);
  await p.evaluate(() => new Promise((r) => exLoad(r)));
  await p.evaluate('window.__check=' + check.toString());
  const res = { cards: [], sweep: [], r14: null, errs };
  for (const [key, he, eq] of COMBOS) for (const [lvl, lhe] of LEVELS) for (const min of [30, 10, 15, 20, 25, 45, 60, 90]) {
    const r = await p.evaluate(({ eq, lvl, min }) => { const s = { min, lvl, eq, back: {} }; const pk = tmzPick(s); if (!pk) return null; const b = tmzPlan(pk);
      const again = tmzPick(s); const an = again.circ.flatMap((c) => c.st.map((e) => e.n)); return window.__check(s, pk, b, an); }, { eq, lvl, min });
    if (!r) { res.sweep.push({ key, lvl, min, fail: ['no workout'] }); continue; }
    const fail = r.rules.filter((x) => !x.pass).map((x) => x.id + ': ' + x.why);
    if (min === 30) res.cards.push({ key, he, lvl, lhe, min, ...r });
    res.sweep.push({ key, lvl, min, mins: r.mins, sets: r.sets, fail });
  }
  // rule 14: mark a knee limit, build, the knee exercises are out and listed; bring one back and it may be picked again
  res.r14 = await p.evaluate(() => { const before = fitMe().limits || []; if (before.indexOf('knee') < 0) fitMeLimit('knee');
    const lim = genLimitSet(), s = { min: 30, lvl: 'mid', eq: ['mat', 'step'], back: {} }; const pk = tmzPick(s);
    const inMain = pk.circ.flatMap((c) => c.st).filter((e) => lim[e.id]).map((e) => e.n);
    const outN = pk.out.filter((e) => lim[e.id]).map((e) => e.n);
    const one = pk.out.filter((e) => lim[e.id])[0]; s.back[one.id] = 1; const pk2 = tmzPick(s);
    const back = pk2.out.every((e) => e.id !== one.id) && exShown().some((e) => e.id === one.id);
    if (before.indexOf('knee') < 0) fitMeLimit('knee');
    return { inMain, out: outN, restored: one.n, back }; });
  fs.writeFileSync(out, JSON.stringify(res, null, 1));
  const bad = res.sweep.filter((x) => x.fail.length);
  console.log('cards', res.cards.length, '· sweep', res.sweep.length, '· with a ✗', bad.length); bad.slice(0, 30).forEach((x) => console.log(' ', x.key, x.lvl, x.min, x.fail.join(' | ')));
  console.log('r14', JSON.stringify(res.r14).slice(0, 300)); console.log('errors', errs);
  await br.close();
})();
