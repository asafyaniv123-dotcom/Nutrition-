// node exercise-sheets/workouts/L-s1-tools/label.mjs <L-s1-run>... - puts the family label on the card (Asaf, 18 Dec: "משפחה עם 3 תרגילים
//   או יותר: הכרטיס מגיע אליי, עם תווית בולטת 'כבר יש מהמשפחה הזו:' ושמות התרגילים. אני מחליט."). Reads w/family.json (family-check.mjs
//   --write) and writes the label as notes.family[n], which gate-page.mjs prints first on the card, bold on amber (session 2, a2e9499),
//   and takes an older copy of it off notes.show[n]. Idempotent: an earlier label is taken off first. Run family-check.mjs --write before it.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), WS = path.join(D, '..'), MARK = 'כבר יש מהמשפחה הזו:';
for (const run of process.argv.slice(2)) {
  const W = path.join(WS, run, 'w'), F = path.join(W, 'notes.json'), N = JSON.parse(fs.readFileSync(F, 'utf8'));
  const FAM = JSON.parse(fs.readFileSync(path.join(W, 'family.json'), 'utf8')).items; N.show = N.show || {}; N.family = {};
  const out = [];
  for (const [n, x] of Object.entries(FAM)) {
    const base = String(N.show[n] || '').replace(new RegExp('^' + MARK + '.*? — '), ''); // the page prints show[] in one <p>, so ' — ' and not a line break
    N.show[n] = base; if (x.verdict === 'LABEL') { N.family[n] = x.label; out.push(n); } // gate-page.mjs prints notes.family first, bold on amber (session 2, a2e9499)
  }
  fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log(run, 'labelled:', out.join(', ') || '-');
}
