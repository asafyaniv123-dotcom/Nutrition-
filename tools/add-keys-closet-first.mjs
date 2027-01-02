/* The closet's first screen (31 Dec): tools/patches/closet-first/keys.tsv goes into every language, and the old screen's texts leave.
 * Safe to run again: node tools/build-lang-template.mjs && node tools/add-keys-closet-first.mjs && node tools/build-lang-template.mjs --check */
import fs from 'fs';
const [head, ...R] = fs.readFileSync(new URL('./patches/closet-first/keys.tsv', import.meta.url), 'utf8').trim().split('\n').map((l) => l.split('\t'));
const T = JSON.parse(fs.readFileSync('data/lang/_template.json', 'utf8')), save = (f, d) => fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
const GONE = ['מתחילים ממה שלובשים היום', 'כמה תמונות, ויש לוק ראשון. מחר עוד בגד או שניים, והארון מתמלא מהבגדים שבאמת לובשים.', 'לצלם את הבגדים של היום', 'לצלם את השמלה',
  'יש לי כבר תמונות בטלפון', 'היום שמלה', 'היום חולצה ומכנסיים'].filter((k) => !(k in T));
head.slice(1).forEach((l, i) => {
  const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const r of R) { if (r.length !== head.length || !r[i + 1]) throw new Error(l + ': ' + r[0]); d[r[0]] = r[i + 1]; }
  for (const k of GONE) delete d[k];
  save(f, d);
});
const d = JSON.parse(fs.readFileSync('data/he-x.json', 'utf8'));
for (const r of R) if (/ שלך | לך /.test(r[0])) d[r[0]] = r[0].replace(' שלך ', ' שלכם ').replace(' לך ', ' לכם ');
save('data/he-x.json', d);
