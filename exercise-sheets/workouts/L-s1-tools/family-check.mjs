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
const landmine = (name, k) => (/landmine/i.test(name || '') ? 'landmine' : k);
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

const famOf = (a, b) => !!a && a === b; // the same movement once the kit and the small modifiers are gone - nothing looser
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
    const same = members.filter((x) => x.key !== me && x.key !== was && before(x.key) && x.pt === pt && famOf(x.fam, fam));
    const sameKit = same.filter((x) => x.kit === kit);
    const v = sameKit.length ? 'OUT' : same.length >= 3 ? 'LABEL' : 'pass';
    out[n] = { name, family: fam, pt, kit, verdict: v, ...(v === 'LABEL' ? { label: 'כבר יש מהמשפחה הזו: ' + same.map((x) => x.who).join(' · ') } : {}), why: sameKit.length ? 'אותה תנועה באותו ציוד: ' + sameKit.map((x) => x.who).join('; ')
      : same.length >= 3 ? 'כבר ' + same.length + ' במשפחה: ' + same.map((x) => x.who).join('; ') : same.length ? 'במשפחה ' + same.length + ': ' + same.map((x) => x.who).join('; ') : 'משפחה חדשה' };
    if (v !== 'OUT' && !TEST) members.push({ who: run + ':' + n + ' ' + name + ' (באותה חפיסה)', key: run + ':' + n, fam, pt, kit }); });
  return out;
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
