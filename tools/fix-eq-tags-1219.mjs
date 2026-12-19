// node tools/fix-eq-tags-1219.mjs [--undo] - rule 13 of Asaf's final rules (19 Dec): an exercise's equipment is what its demo shows.
// From a frame of every demo of an exercise tagged body weight or mat only (144 of them), 13 showed kit the tag did not name.
// Only the q arrays of these ids change; --undo puts the old arrays back, and the file must come back byte for byte.
import fs from 'fs';
const F = 'data/exercises.json', UNDO = process.argv.includes('--undo');
const FIX = {
  x19: [['משקל גוף'], ['משטח מוגבה']], x20: [['משקל גוף'], ['משטח מוגבה']], x344: [['משקל גוף'], ['משטח מוגבה']],
  x22: [['משקל גוף'], ['מתקן מקבילים']], x117: [['משקל גוף'], ['מתקן מקבילים']], x23: [['משקל גוף', 'פלטה'], ['מתקן מקבילים', 'פלטה']],
  x55: [['משקל גוף'], ['סמית׳']], x147: [['משקל גוף'], ['כלוב']], x156: [['משקל גוף'], ['מכונה']],
  x194: [['מזרן'], ['מזרן', 'גלגל בטן']], x264: [['מזרן'], ['גלגל בטן']], x203: [['מזרן'], ['מזרן', 'קטלבל']],
  x372: [['מזרן'], ['מזרן', 'משקולות יד']], x219: [['משקל גוף'], ['חבל קפיצה']],
};
let s = fs.readFileSync(F, 'utf8'), n = 0;
for (const [id, [a, b]] of Object.entries(FIX)) {
  const [from, to] = UNDO ? [b, a] : [a, b];
  const re = new RegExp('("id":\\s*"' + id + '"[^{}]*?"q":\\s*)' + JSON.stringify(from).replace(/[[\]]/g, '\\$&').replace(/,/g, ',\\s*'));
  const m = s.match(re);
  if (!m) { console.error('not found', id, JSON.stringify(from)); process.exit(1); }
  s = s.replace(re, (all, pre) => pre + JSON.stringify(to));
  n++;
}
/* the library's equipment row (and the language template) is the file's "equipment" list: the new kit joins it, and so do the
   two tags already in use that it never listed */
const EQA = '"כדור כוח","BOSU"]', EQB = '"כדור כוח","BOSU","מתקן מקבילים","משטח מוגבה","גלגל בטן","כלוב","מיני-בנד","חבל קפיצה"]';
const [ea, eb] = UNDO ? [EQB, EQA] : [EQA, EQB];
if (s.split(ea).length !== 2) { console.error('equipment list anchor'); process.exit(1); }
s = s.replace(ea, () => eb); n++;
fs.writeFileSync(F, s); console.log(UNDO ? 'undone' : 'applied', n);
