/* "Did I do the exercises right?" and "it hurt during an exercise" (30 Dec): the answers of tools/patches/fit-talk/ask.tsv go into
 * every language, and the question that is no longer asked goes out. Safe to run again: node tools/add-keys-fit-ask.mjs */
import fs from 'fs';
const [head, ...R] = fs.readFileSync(new URL('./patches/fit-talk/ask.tsv', import.meta.url), 'utf8').trim().split('\n').map((l) => l.split('\t'));
head.slice(1).forEach((l, i) => {
  const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const r of R) { if (r.length !== head.length || !r[i + 1]) throw new Error(l + ': ' + r[0]); d[r[0]] = r[i + 1]; }
  delete d['איזה תרגיל לא הרגיש נוח?'];
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
});
