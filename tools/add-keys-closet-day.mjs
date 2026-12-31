/* The closet's one look a day (31 Dec): the texts of tools/patches/closet-day/keys.tsv go into every language, and what only the
 * old rails and the seasons asked for leaves. Safe to run again: node tools/add-keys-closet-day.mjs (then build-lang-template.mjs) */
import fs from 'fs';
const [head, ...R] = fs.readFileSync(new URL('./patches/closet-day/keys.tsv', import.meta.url), 'utf8').trim().split('\n').map((l) => l.split('\t'));
const T = JSON.parse(fs.readFileSync('data/lang/_template.json', 'utf8'));
const GONE = JSON.parse(fs.readFileSync(new URL('./patches/closet-day/gone.json', import.meta.url), 'utf8')).filter((k) => !(k in T));
const save = (f, d) => fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
head.slice(1).forEach((l, i) => {
  const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const r of R) { if (r.length !== head.length || !r[i + 1]) throw new Error(l + ': ' + r[0]); if (!(r[0] in d) || !['מה זה?', 'להשאיר'].includes(r[0])) d[r[0]] = r[i + 1]; }
  for (const k of GONE) delete d[k];
  save(f, d);
});
for (const [g, W] of [['x', { 'את החולצה הזאת לא לבשת כבר חודש.': 'את החולצה הזאת לא לבשתם כבר חודש.', 'את השמלה הזאת לא לבשת כבר חודש.': 'את השמלה הזאת לא לבשתם כבר חודש.',
  'זה לוק ששמרת.': 'זה לוק ששמרתם.', 'כמה לבשת ב-30 הימים האחרונים': 'כמה לבשתם ב-30 הימים האחרונים' }], ['f', {}]]) {
  const f = 'data/he-' + g + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  Object.assign(d, W); for (const k of GONE) delete d[k]; save(f, d);
}
