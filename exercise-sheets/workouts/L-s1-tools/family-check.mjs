// node exercise-sheets/workouts/L-s1-tools/family-check.mjs <L-s1-run>... [--write] [--test]
//   Session 1's duplicate check by MOVEMENT FAMILY (Asaf, 18 Dec: "your check missed 7 cards" - three already had a demo in the
//   library, two were variants of a card he had just approved). The name check (workout-dups.mjs nameScore) compares whole
//   names, so 'Cable Goblet Squat' never meets 'Goblet Squat' when the kit word is what differs, and an exercise picked as "new"
//   was only ever compared with rows that HAVE no demo. This one strips the kit and the small modifiers (paused, deficit, from
//   blocks, decline, behind the neck, half-kneeling, single arm ...) down to the movement, and counts the family:
//     the library rows with a demo (EX_DEMO in dev/index.html), every approved pool clip (pool-s1.json, l100-pool.json), and the
//     cards earlier in the same runs that pass. Same pattern (pt) only.
//   A card is OUT (never reaches him) only when its family already has a member in the same kit class: the same movement on the
//     same kit as a demo, an approved clip, or an earlier card of the same deck (Asaf, 18 Dec midday).
//   A family that already has 3 or more: LABEL - the card reaches him with 'כבר יש מהמשפחה הזו:' and their names, and he decides
//     (Asaf, 18 Dec midday: "I decide"; the first version dropped these too, and would have held back 6 cards he had approved).
//   A replacement card (notes.replaces) is not compared with the card it replaces.
//   --write puts the verdict into each run's w/family.json; the gate list for that deck then leaves the OUT cards off.
//   --test runs decks 1-2 against what HE said (the 7 he marked duplicate must be OUT) and prints what else it would drop.
import fs from 'fs'; import path from 'path';
const args = process.argv.slice(2), WRITE = args.includes('--write'), TEST = args.includes('--test');
const LIB = JSON.parse(fs.readFileSync('data/exercises.json', 'utf8')).exercises;
const SRC = fs.readFileSync('dev/index.html', 'utf8'), m = /EX_DEMO\s*=\s*\{([\s\S]*?)\}/.exec(SRC);
const DEMO = new Set([...(m ? m[1].replace(/\/\*[\s\S]*?\*\//g, '') : '').matchAll(/\b(x\d+)\s*:/g)].map((a) => a[1]));
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

// the kit class: two members on the same class are "the same movement on the same kit"
const KIT_HE = [['סמית', 'smith'], ['פולי', 'cable'], ['מכונה', 'machine'], ['מוט', 'barbell'], ['משקולות', 'free'], ['קטלבל', 'free'], ['גומייה', 'band'], ['כדור', 'ball'], ['TRX', 'trx']];
const KIT_EN = { barbell: 'barbell', landmine: 'barbell', smith: 'smith', machine: 'machine', cable: 'cable', 'dumbbell-single': 'free', dumbbell: 'free', dumbbells: 'free', kettlebell: 'free', band: 'band', 'medicine-ball': 'ball', 'stability-ball': 'ball', trx: 'trx', 'roman-chair': 'machine' };
// a landmine is its own kit (his rule of 11 Dec: equipment is a variant of its own), though its tags say מוט: a landmine lunge is
//   not 'the same kit' as a barbell on the back. Read from the name, since no tag carries it.
// and a band added to another kit (Banded Sumo Deadlift = barbell + band) is a kit of its own too
const landmine = (name, k) => (/landmine/i.test(name || '') ? 'landmine' : /\bband(ed|s)?\b/i.test(name || '') && k !== 'band' ? k + '+band' : k);
const kitHe = (q) => { for (const [w, k] of KIT_HE) if ((q || []).some((x) => x.includes(w))) return k; return 'body'; };
const kitKinds = (ks) => { for (const k of ks || []) if (KIT_EN[k] && k !== 'bench' && k !== 'box') return KIT_EN[k]; return 'body'; };

// the movement: the name with the kit and the small modifiers taken away
const SYN = [[/\b(rear|front)[- ]foot[- ]elevated\b/g, ' '], [/\brdls?\b|\brdl's\b/g, 'romanian deadlift'], [/(rear|front)[- ]foot[- ]elevated split squat|bulgarian split squat/g, 'split squat'],
  [/\b(military|overhead|shoulder|push) press\b/g, 'shoulder press'], [/\b(bench|chest) press\b/g, 'chest press'],
  [/\bpress\b(?!.*\b(shoulder|chest)\b)/g, 'press'], [/\bstep[- ]ups?\b/g, 'step up'], [/\blunges\b/g, 'lunge'], [/\b(reverse|forward|walking|front|back|step[- ]back) lunge\b/g, 'lunge'], [/\bgoblet squat\b/g, 'gobletsquat'], [/\bsquats\b/g, 'squat'],
  [/\bshrugs\b/g, 'shrug'], [/\brows\b/g, 'row'], [/\bdeadlifts\b/g, 'deadlift'], [/\bfacepull\b/g, 'face pull'],
  [/\b(back extension|hyperextension|hip extension)\b/g, 'back extension'], [/\bcrunches\b/g, 'crunch'], [/\bwood ?chop(per)?\b/g, 'woodchop'],
  [/\bside bends?\b/g, 'side bend'], [/\bcalf raises\b/g, 'calf raise']];
const DROP = /\b(barbell|cable|smith machine|smith|dumbbells?|kettlebells?|landmine|machine|banded|band|resistance|with|on|the|a|an|to|from|of|in|and|paused|pause|deficit|blocks?|chains?|below|knee|tempo|1½ rep|decline|incline|flat|seated|standing|kneeling|half[- ]kneeling|tall[- ]kneeling|single arm|one arm|single-arm|one-arm|alternating|behind|neck|close grip|wide grip|narrow|back rack|front rack|goblet|overhead reach|reach|lat focused|chest supported|bench-supported|bench supported|supported|hammer strength|select|ez[- ]bar|plate|rope|low|high|exercise|demo|library|how|do)\b/g;
const stem = (name) => { let s = (name || '').toLowerCase().replace(/\(.*?\)|\|.*$| - .*$|exercise.*$/g, ' ').replace(/[’'`]/g, "'").replace(/[^a-z0-9½' -]/g, ' ');
  for (const [r, t] of SYN) s = s.replace(r, t); s = s.replace(DROP, ' ').replace(/\s+/g, ' ').trim(); return s; };

// a bare 'press' (behind the neck, landmine) is the shoulder press when it goes up and the chest press when it goes forward
//   and in rotation a lift (low to high) or a chop is the woodchopper (x207) - the same diagonal on the same cable
const famPt = (name, pt) => { const f = stem(name); if (pt === 'rotation' && /\b(lift|chops?|chopper|woodchop)\b/.test(f)) return 'woodchop'; return f === 'press' ? (pt === 'push-v' ? 'shoulder press' : pt === 'push-h' ? 'chest press' : f) : f; };
// the family's members that exist already
const members = [];
for (const e of LIB) if (DEMO.has(e.id)) members.push({ who: e.id + ' ' + e.en + ' (הדגמה בספרייה)', fam: famPt(e.en, e.pt), pt: e.pt, kit: landmine(e.en, kitHe(e.q)) });
const poolAdd = (f, tag) => { if (!fs.existsSync(f)) return; for (const p of J(f).items || []) { const lib = p.lib_id && LIB.find((e) => e.id === p.lib_id);
  const name = lib ? lib.en : (p.label || '').split('|')[0]; const pt = (p.tags && p.tags.pt) || (lib && lib.pt) || null;
  if (lib && DEMO.has(lib.id)) continue; members.push({ who: p.key + ' ' + name.trim() + ' (' + tag + ')', key: p.key, fam: famPt(name, pt), pt, kit: landmine(name, p.tags && p.tags.q ? kitHe(p.tags.q) : lib ? kitHe(lib.q) : kitKinds(p.kinds)), at: p.approved_at || '' }); } };
poolAdd('exercise-sheets/lists/pool-s1.json', 'אושר בחפיסה'); poolAdd('exercise-sheets/l100-pool.json', 'אושר ב-L-100');
// and every card he swiped 'כן' on any gate page (Asaf, 18 Dec: "להשוות גם לכל מה שאישרתי בכל הדפים, ולא רק לספרייה") - a page
//   whose approvals never reached a pool still counts. The name and kit come from that run's notes when it has them.
{ const WS = 'exercise-sheets/workouts', seen = new Set(members.map((m) => m.key).filter(Boolean));
  for (const run of fs.readdirSync(WS)) { const f = path.join(WS, run, 'w', 'decisions-gate.json'); if (!fs.existsSync(f)) continue;
    let N = {}; try { N = J(path.join(WS, run, 'w', 'notes.json')); } catch {}
    for (const d of J(f).items || []) { if (d.decision !== 'כן') continue; const key = run + ':' + d.move; if (seen.has(key)) continue; seen.add(key);
      const n = String(d.move), lib = N.lib_id && N.lib_id[n] && LIB.find((e) => e.id === N.lib_id[n]); if (lib && DEMO.has(lib.id)) continue;
      const name = lib ? lib.en : String(d.name || '').split('|')[0].trim(), pt = (N.tags && N.tags[n] && N.tags[n].pt) || (lib && lib.pt) || null;
      const kit = landmine(name, N.tags && N.tags[n] && N.tags[n].q ? kitHe(N.tags[n].q) : lib ? kitHe(lib.q) : kitKinds((N.kinds || {})[n]));
      members.push({ who: key + ' ' + name + ' (אישרת בדף ' + run + ')', key, fam: famPt(name, pt), pt, kit, at: d.at || '' }); } } }

const famOf = (a, b) => !!a && a === b;
// what he took out for good (Asaf, 18 Dec: "תרגיל שנפסל אצלי פעמיים לא חוזר בפעם השלישית") and the videos he banned: claims-s1.txt lines
//   ending '- removed', and its '# Banned videos' line. A card that is one of them is OUT before anything else.
const CLAIMS = fs.existsSync('exercise-sheets/lists/claims-s1.txt') ? fs.readFileSync('exercise-sheets/lists/claims-s1.txt', 'utf8') : '';
const REMOVED = CLAIMS.split(/\r?\n/).filter((l) => / - removed\b/.test(l) && !l.startsWith('#')).map((l) => { const c = l.split(' | '); return { id: c[0].trim(), en: (c[1] || '').trim(), kit: (c[3] || '').trim(), why: l.split(' - removed')[1].trim() }; });
const BANNED = ((CLAIMS.match(/^# Banned videos[^\n]*/m) || [''])[0].match(/[A-Za-z0-9_-]{11}/g) || []);
// one leg of the same movement on the same kit is not removed but labelled (his 'no' on gym4 1, 18 Dec: the single-leg hack squat
//   'יש כבר הדגמה' = x137 Hack Squat; yet he approved both the cable RDL and the single-leg cable RDL) - he decides
const oneLeg = (f) => (f || '').replace(/\b(single|one)[- ]leg(ged)?\b/g, ' ').replace(/\s+/g, ' ').trim(); // the same movement once the kit and the small modifiers are gone - nothing looser
//   (a suffix match made 'squat' the family of every squat and 'deadlift' of every RDL: 40 of the 49 cards on decks 1-2 OUT)
const RUNS = ['L-s1-gym1', 'L-s1-gym1b', 'L-s1-gym1c', 'L-s1-gym1d', 'L-s1-gym1e', 'L-s1-gym2', 'L-s1-gym2b', 'L-s1-gym2c', 'L-s1-gym3', 'L-s1-gym4'];
function judge(run) {
  const W = path.join('exercise-sheets/workouts', run, 'w'), N = J(path.join(W, 'notes.json'));
  const list = fs.readdirSync(path.join('exercise-sheets/workouts', run)).find((f) => f.endsWith('.txt'));
  const lines = fs.readFileSync(path.join('exercise-sheets/workouts', run, list), 'utf8').split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#'));
  const out = {};
  lines.forEach((l, i) => { const n = String(i + 1), name = l.replace(/\s*\(.*$|:\s*https.*$/, '').trim();
    const lib = N.lib_id && N.lib_id[n] && LIB.find((e) => e.id === N.lib_id[n]);
    const pt = (N.tags[n] || {}).pt || (lib && lib.pt), fam = famPt(lib ? lib.en : name, pt), kit = landmine(name, (N.tags[n] && N.tags[n].q) ? kitHe(N.tags[n].q) : kitKinds(N.kinds[n]));
    const me = run + ':' + n, order = (k) => { const [r, i] = k.split(':'); return [RUNS.indexOf(r), +i]; }, before = (k) => { if (!TEST || !k || !k.startsWith('L-s1-')) return true;
      const [a, b] = order(k), [c, d] = order(me); return a < c || (a === c && b < d); };
    const was = ((N.replaces || {})[n] || '').replace(' #', ':');
    const vid = (l.match(/(?:youtu\.be\/|v=)([A-Za-z0-9_-]{11})/) || [])[1], gone = REMOVED.find((x) => (lib && x.id === lib.id) || x.en.toLowerCase() === name.toLowerCase());
    if (gone || (vid && BANNED.includes(vid))) { out[n] = { name, family: fam, pt, kit, verdict: 'OUT', why: gone ? 'הוצא מהתביעות לתמיד: ' + gone.why : 'סרטון פסול (' + vid + ')' }; return; }
    const same = members.filter((x) => x.key !== me && x.key !== was && before(x.key) && famOf(x.fam, fam));
    const sameKit = same.filter((x) => x.kit === kit);
    const leg = sameKit.length ? [] : members.filter((x) => x.key !== me && x.key !== was && before(x.key) && x.kit === kit && !famOf(x.fam, fam) && famOf(oneLeg(x.fam), oneLeg(fam)));
    const v = sameKit.length ? 'OUT' : (same.length >= 3 || leg.length) ? 'LABEL' : 'pass';
    out[n] = { name, family: fam, pt, kit, verdict: v, ...(v === 'LABEL' ? { label: 'כבר יש מהמשפחה הזו: ' + [...leg.map((x) => x.who + ' - אותו תרגיל באותו ציוד, ברגל אחת או בשתיים'), ...same.map((x) => x.who)].join(' · ') } : {}), why: sameKit.length ? 'אותה תנועה באותו ציוד: ' + sameKit.map((x) => x.who).join('; ')
      : leg.length ? 'אותו תרגיל באותו ציוד, ההבדל רק רגל אחת או שתיים: ' + leg.map((x) => x.who).join('; ') : same.length >= 3 ? 'כבר ' + same.length + ' במשפחה: ' + same.map((x) => x.who).join('; ') : same.length ? 'במשפחה ' + same.length + ': ' + same.map((x) => x.who).join('; ') : 'משפחה חדשה' };
    if (v !== 'OUT' && !TEST) members.push({ who: run + ':' + n + ' ' + name + ' (באותה חפיסה)', key: run + ':' + n, fam, pt, kit }); });
  return out;
}

// --audit: the two pools against each other and against the demos (Asaf, 18 Dec: "לעבור על כל הקטעים המאושרים, ב-pool-s1.json וב-
//   l100-pool.json, וגם על ההדגמות ב-dev. לחפש שני קטעים של אותו תרגיל עם אותו ציוד. כל כפילות: להשאיר רק אחד, את הטוב יותר לפי הבדיקה
//   העצמית, ולסמן את השני 'כפול' עם הסיבה"). The same exercise = the same family on the same kit (the OUT rule). A clip already produced
//   is kept; then the one that passed its self-check; then the lower loop measure r (05-ranges best). A pool clip of a move that has a
//   demo in dev is the duplicate. --write sets dup: {of, why} on the entry (an entry that is no longer a duplicate loses it).
if (args.includes('--audit')) {
  // The same exercise = his own reading on decks 1-2: paused and from-blocks sumo were 'the one I just approved' (deficit sumo), the
  //   decline Smith press was 'at least 4 like it' - so the family (small modifiers gone) on the same kit, as the OUT rule. A stricter
  //   name match was tried and found 0, which his own 'no' cards contradict.
  const POOLS = { 'exercise-sheets/lists/pool-s1.json': 'pool-s1', 'exercise-sheets/l100-pool.json': 'l100-pool' }, all = [];
  const quality = (e) => { const W = path.join('exercise-sheets/workouts', e.run, 'w'); let pass = null, rr = 99;
    try { const sc = J(path.join(W, 'selfcheck.json')).items[String(e.n)]; if (sc) pass = sc.pass; } catch {}
    try { const g = J(path.join(W, '05-ranges.json')); const it = (g.items || g).find((x) => x.n === e.n); if (it && it.best && it.best.r != null) rr = it.best.r; } catch {}
    return { produced: !!e.produced, pass, r: rr }; };
  for (const [f, tag] of Object.entries(POOLS)) for (const e of J(f).items || []) { const lib = e.lib_id && LIB.find((x) => x.id === e.lib_id);
    const name = lib ? lib.en : (e.label || '').split('|')[0].trim(), pt = (e.tags && e.tags.pt) || (lib && lib.pt) || null;
    all.push({ f, tag, e, name, fam: famPt(name, pt), kit: landmine(name, e.tags && e.tags.q ? kitHe(e.tags.q) : lib ? kitHe(lib.q) : kitKinds(e.kinds)), demo: lib && DEMO.has(lib.id) ? lib.id : null, q: quality(e) }); }
  const demos = LIB.filter((x) => DEMO.has(x.id)).map((x) => ({ id: x.id, en: x.en, fam: famPt(x.en, x.pt), kit: landmine(x.en, kitHe(x.q)) }));
  const better = (a, b) => (a.q.produced !== b.q.produced ? a.q.produced : a.q.pass !== b.q.pass ? a.q.pass === true : a.q.r <= b.q.r);
  const marks = new Map();
  for (const a of all) { if (a.e.dup) delete a.e.dup;
    const d = a.demo ? demos.find((x) => x.id === a.demo) : demos.find((x) => x.kit === a.kit && famOf(x.fam, a.fam));
    if (d && !a.q.produced) marks.set(a, { of: d.id, why: 'יש כבר הדגמה ב-dev: ' + d.id + ' ' + d.en + ' (אותו תרגיל, אותו ציוד)' }); }
  const groups = {}; for (const a of all) if (!marks.has(a)) (groups[a.fam + '|' + a.kit] = groups[a.fam + '|' + a.kit] || []).push(a);
  for (const g of Object.values(groups)) if (g.length > 1) { const keep = g.reduce((x, y) => (better(x, y) ? x : y));
    for (const a of g) if (a !== keep) marks.set(a, { of: keep.e.key, why: 'אותו תרגיל באותו ציוד כמו ' + keep.e.key + ' ' + keep.name + ' (' + keep.tag + '); נשאר הוא - ' + (keep.q.produced ? 'כבר הופק' : keep.q.pass !== a.q.pass ? 'עבר את הבדיקה העצמית' : 'הלולאה שלו נסגרת טוב יותר (r ' + keep.q.r + ' מול ' + a.q.r + ')') }); }
  // what he ruled NOT a duplicate (notdup on the entry: Asaf, 18 Dec - close grip x116 and incline x3 are not x1) is never marked
  for (const a of [...marks.keys()]) if (a.e.notdup) marks.delete(a);
  for (const [a, m] of marks) console.log('DUP ' + a.e.key + ' ' + a.name + ' (' + a.tag + ') [' + a.fam + '/' + a.kit + '] -> ' + m.why);
  console.log('\n' + all.length + ' approved clips in the two pools, ' + marks.size + ' marked duplicate');
  if (WRITE) for (const f of Object.keys(POOLS)) { const P = J(f); for (const e of P.items || []) { const a = all.find((x) => x.f === f && x.e.key === e.key); if (a && marks.has(a)) e.dup = marks.get(a); else delete e.dup; }
    fs.writeFileSync(f, JSON.stringify(P, null, 1) + '\n'); }
  process.exit(0);
}
if (TEST) { // decks 1-2 as he saw them: the pool holds what he approved, so judge only what he rejected or approved against the rest
  const HIS = { 'L-s1-gym1': [11, 13], 'L-s1-gym2': [18, 19], 'L-s1-gym2c': [2] };
  const runs = ['L-s1-gym1', 'L-s1-gym1b', 'L-s1-gym1c', 'L-s1-gym1d', 'L-s1-gym1e', 'L-s1-gym2', 'L-s1-gym2b', 'L-s1-gym2c'];
  let caught = 0, total = 0, app = 0; const appOut = [], pool = new Set(J('exercise-sheets/lists/pool-s1.json').items.map((p) => p.key));
  for (const r of runs) { const v = judge(r);
    for (const [n, x] of Object.entries(v)) { const his = (HIS[r] || []).includes(+n); if (his) { total++; if (x.verdict !== 'pass') caught++; }
      const ok = pool.has(r + ':' + n); if (ok) { app++; if (x.verdict === 'OUT') appOut.push(r + ':' + n + ' ' + x.name); }
      if (his || (ok && x.verdict !== 'pass')) console.log((his ? (x.verdict === 'OUT' ? 'CAUGHT ' : x.verdict === 'LABEL' ? 'LABELLED ' : 'MISSED ') : 'APPROVED-but-OUT ') + r + ':' + n + ' ' + x.name + ' [' + x.family + '/' + x.pt + '/' + x.kit + '] ' + x.why); } }
  console.log(`\nhis duplicates caught: ${caught} of ${total}; of the ${app} he approved, held back: ${appOut.length}`); process.exit(caught === total ? 0 : 1);
}
for (const r of args.filter((a) => !a.startsWith('--'))) { const v = judge(r);
  for (const [n, x] of Object.entries(v)) console.log(r + ':' + n, x.verdict, x.name, '[' + x.family + '/' + x.pt + '/' + x.kit + ']', x.why);
  if (WRITE) fs.writeFileSync(path.join('exercise-sheets/workouts', r, 'w', 'family.json'), JSON.stringify({ _: 'family-check.mjs (18 Dec): OUT = the same movement on the same kit; LABEL = a family that already has 3 (he decides)', at: new Date().toISOString(), items: v }, null, 1) + '\n'); }
