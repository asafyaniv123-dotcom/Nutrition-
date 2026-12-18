// node tools/patches/batch-pool-s1.mjs [--reverse] - batch-page.mjs reads session 1's pool too (exercise-sheets/lists/pool-s1.json,
//   Asaf 18 Dec: "10 קטעים מאושרים מכל המאגרים, כולל של הסשן הראשון"), and names the gym kit in Hebrew. Reverses byte for byte.
import fs from 'node:fs';
const F = 'tools/sheets/batch-page.mjs', REV = process.argv.includes('--reverse');
const P = [
 ["const pool = JSON.parse(fs.readFileSync(path.join(R, 'exercise-sheets', 'l100-pool.json'), 'utf8')), PI = pool.items || pool;",
  "const pool = JSON.parse(fs.readFileSync(path.join(R, 'exercise-sheets', 'l100-pool.json'), 'utf8')), S1 = path.join(R, 'exercise-sheets', 'lists', 'pool-s1.json'),\n  PI = [...(pool.items || pool), ...(fs.existsSync(S1) ? JSON.parse(fs.readFileSync(S1, 'utf8')).items : [])];   // session 1's approved gym clips (18 Dec)"],
 ["bench: 'ספסל', 'ball-large': 'כדור פיזיו' };",
  "bench: 'ספסל', 'ball-large': 'כדור פיזיו',\n  cable: 'פולי', machine: 'מכונה', 'dumbbell-single': 'משקולת יד', kettlebell: 'קטלבל' };"],
 ["he: nm.he || '', en: nm.en || p.label,", "he: nm.he || p.he || '', en: nm.en || p.label,"],
 ["not an approved clip (not in l100-pool.json)", "not an approved clip (not in l100-pool.json or pool-s1.json)"]];
let t = fs.readFileSync(F, 'utf8');
for (const [a, b] of P) { const [x, y] = REV ? [b, a] : [a, b]; if (t.split(x).length !== 2) throw new Error('anchor count != 1: ' + x.slice(0, 60)); t = t.replace(x, () => y); }
fs.writeFileSync(F, t); console.log(REV ? 'reversed' : 'applied');
