// node exercise-sheets/variants-11dec/ship-approved.mjs - Asaf, 12 Dec: "only the deadlift is not approved, all the rest is approved"
// (he saw every loop on review-frame2c.html). x232 x233 x235 x56 go to dev AND stable: EX_DEMO tail + mp4, status done.
import fs from 'fs';
const IDS = { x232: 'x232/loop', x233: 'x233/loop', x235: 'x235/loop', x56: 'x56/preview' };
for (const f of ['dev/index.html', 'index.html']) {
  let s = fs.readFileSync(f, 'utf8');
  const tail = 'x344:1};';
  const i = s.indexOf(tail, s.indexOf('var EX_DEMO={'));
  if (i < 0) throw new Error('EX_DEMO tail not found in ' + f);
  for (const id of Object.keys(IDS)) if (new RegExp('[{,\\s]' + id + ':1[,}]').test(s.slice(s.indexOf('var EX_DEMO={'), i + tail.length))) throw new Error(id + ' already in ' + f);
  s = s.slice(0, i) + 'x344:1,' + Object.keys(IDS).map((k) => k + ':1').join(',') + '};' + s.slice(i + tail.length);
  fs.writeFileSync(f, s);
}
for (const [id, dir] of Object.entries(IDS)) for (const d of ['assets/exdemo', 'stable/assets/exdemo']) fs.copyFileSync(`exercise-sheets/${dir}/anim.mp4`, `${d}/${id}.mp4`);
const P = 'exercise-sheets/progress.json'; let p = fs.readFileSync(P, 'utf8');
for (const id of Object.keys(IDS)) {
  const re = new RegExp('("' + id + '": \\{\\s*"id": "' + id + '",[\\s\\S]*?"status": ")[^"]*(")');
  if (!re.test(p)) throw new Error('no status for ' + id);
  p = p.replace(re, '$1done$2');
}
fs.writeFileSync(P, p);
JSON.parse(p);
console.log('ok');
