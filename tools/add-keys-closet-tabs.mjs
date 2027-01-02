/* The closet in three short screens (31 Dec): tools/patches/closet-tabs/keys.json goes into every language, and the long screen's texts leave.
 * Safe to run again: node tools/build-lang-template.mjs && node tools/add-keys-closet-tabs.mjs && node tools/build-lang-template.mjs --check */
import fs from 'fs';
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), save = (f, d) => fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
const { langs, keys } = J(new URL('./patches/closet-tabs/keys.json', import.meta.url)), T = J('data/lang/_template.json');
const GONE = ['עוד לא', 'אולי זה, להיום?', 'הלוק של היום', 'זהו, ככה', 'כמה לבשת ב-30 הימים האחרונים', 'סוג הבגד', '✓ נרשם להיום'].filter((k) => !(k in T));
langs.forEach((l, i) => {
  const f = 'data/lang/' + l + '.json', d = J(f);
  for (const k in keys) { if (!keys[k][i]) throw new Error(l + ': ' + k); d[k] = keys[k][i]; }
  for (const k of GONE) delete d[k];
  save(f, d);
});
const d = J('data/he-x.json'); for (const k of GONE) delete d[k];
Object.assign(d, { '✓ זה הלוק שלך היום': '✓ זה הלוק שלכם היום', 'לא לבשת ב-30 הימים האחרונים': 'לא לבשתם ב-30 הימים האחרונים', 'לא לבשת לאחרונה': 'לא לבשתם לאחרונה', 'לבשת היום': 'לבשתם היום',
  'לבשת לפני {n} ימים': { one: 'לבשתם אתמול', two: 'לבשתם לפני יומיים', other: 'לבשתם לפני {n} ימים' },
  'לבשת {n} פעמים ב-30 הימים האחרונים': { one: 'לבשתם פעם אחת ב-30 הימים האחרונים', two: 'לבשתם פעמיים ב-30 הימים האחרונים', other: 'לבשתם {n} פעמים ב-30 הימים האחרונים' } });
save('data/he-x.json', d);
