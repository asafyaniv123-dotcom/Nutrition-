// node tools/fix-eq-tags-hyper.mjs [--undo] - the back-extension bench (Asaf, 19 Dec: a picker item for it). Rule 13: an exercise's equipment
// is what its demo shows - x66 and x67 are on a 45-degree back-extension bench in their demos (frames checked); x65, x312 and x317 have no
// demo and name the same bench (Hyperextension, 45 Degree). The GHD ones (x311, x316) and the seated machine (x511) stay 'מכונה'.
// Only these q arrays and the equipment list change; --undo restores the file byte for byte.
import fs from 'fs';
const F = 'data/exercises.json', UNDO = process.argv.includes('--undo'), T = 'ספסל הרמת גב';
const FIX = { x65: [['משקל גוף'], [T]], x66: [['פלטה'], [T, 'פלטה']], x67: [['מכונה'], [T]], x312: [['מכונה', 'גומייה'], [T, 'גומייה']], x317: [['מכונה'], [T]] };
let s = fs.readFileSync(F, 'utf8'), n = 0;
for (const [id, [a, b]] of Object.entries(FIX)) {
  const [from, to] = UNDO ? [b, a] : [a, b];
  const re = new RegExp('("id":\\s*"' + id + '"[^{}]*?"q":\\s*)' + JSON.stringify(from).replace(/[[\]]/g, '\\$&').replace(/,/g, ',\\s*'));
  if (!re.test(s)) { console.error('not found', id, JSON.stringify(from)); process.exit(1); }
  s = s.replace(re, (all, pre) => pre + JSON.stringify(to)); n++;
}
const EQA = '"מיני-בנד","חבל קפיצה"]', EQB = '"מיני-בנד","חבל קפיצה","' + T + '"]';
const [ea, eb] = UNDO ? [EQB, EQA] : [EQA, EQB];
if (s.split(ea).length !== 2) { console.error('equipment list anchor'); process.exit(1); }
s = s.replace(ea, () => eb); n++;
fs.writeFileSync(F, s); console.log(UNDO ? 'undone' : 'applied', n);
