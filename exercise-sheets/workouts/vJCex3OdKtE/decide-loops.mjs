// node decide-loops.mjs -> loops-now.json: which loop each produced move of vJCex3OdKtE uses today, by the skill's rules as they stand
//   on 15 Dec (step 5): ve-final's loop (loop.mp4) by default; ve-loop's (loop-v2.mp4) when the model stretched the repetition (its
//   rep_end above the sent length by more than 10%), when ve-final's loop is shorter than 90% of the repetition (a loop is never
//   shorter than the rep), or when ve-final made a pingpong - forward then reversed glues two reps together and leaves the stillness doubled, which is
//   what Asaf saw as an uneven pace in M0nREQKiAdo 7 and as one arm twice in M0nREQKiAdo 2 (15 Dec); and ve-final's when the v2 transition
//   doubles or smears a limb (loops-v2-torn.json, Asaf 14 Dec). Prints the reason for each.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const A = JSON.parse(fs.readFileSync(path.join(D,'analysis.json'),'utf8')).moves;
const P = JSON.parse(fs.readFileSync(path.join(D,'prod.json'),'utf8')); const items = P.items || P;
const TORN = JSON.parse(fs.readFileSync(path.join(D,'..','loops-v2-torn.json'),'utf8'));
const DIRS = { 6: 've/6-bosu-extension-crunch-full' };   // the pilot's 6 sent half a rep; production re-ran the whole one
const out = {};
// 14 was the pilot (16 credits with 6), never in prod.json: sent 3.12 s at its own pace
items.push({ n: 14, dir: 've/14-bosu-side-top-leg-lift-arm-up', sent: 3.12 });
items.sort((a, b) => a.n - b.n);
for (const it of items) {
  const dir = DIRS[it.n] || it.dir, m = A.find(x => x.n === it.n);
  const old = JSON.parse(fs.readFileSync(path.join(D,dir,'loop.json'),'utf8'));
  const v2 = JSON.parse(fs.readFileSync(path.join(D,dir,'loop-v2.json'),'utf8'));
  const torn = TORN['exercise-sheets/workouts/vJCex3OdKtE/' + dir];
  const rep = it.sent;   // the model's clip is the sent repetition
  let use = 'old', why = 'ברירת המחדל (ve-final)';
  if (v2.rep_end > it.sent * 1.1) { use = 'v2'; why = `המודל מתח את החזרה (${v2.rep_end} ש' מול ${it.sent})`; }
  else if (old.len < rep * 0.9) { use = 'v2'; why = `הישנה קצרה מהחזרה (${old.len} ש' מול ${rep})`; }
  else if (old.mode === 'pingpong') { use = 'v2'; why = m.sides === 'alternating' ? 'תרגיל לסירוגין - בלי הלוך-חזור' : 'הישנה הלוך-חזור, שמדביק שתי חזרות (הלקח מ-M0nREQKiAdo 7)'; }
  if (use === 'v2' && torn) { use = 'old'; why = 'בחדשה המעבר מעוות: ' + torn; }
  out[it.n] = { dir, use, why, old, v2, sent: it.sent, sides: m.sides, en: m.en };
  console.log(it.n, use, '-', why);
}
fs.writeFileSync(path.join(D,'loops-now.json'), JSON.stringify(out, null, 1));
