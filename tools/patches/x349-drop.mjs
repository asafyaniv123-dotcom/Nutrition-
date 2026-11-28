// node tools/patches/x349-drop.mjs - Asaf cancelled x349 (wall ball isometric hip flexion, 28 Nov: "לא מאושר / מבוטל" - no loop, not in the
//   app). Takes it out of every source x345-x352-src.mjs wrote it into, and pins the ids of the seven that stay: they were numbered by their
//   position in RAW, so deleting a row would have renamed x350-x352 to x349-x351 and broken their sheets. Run once.
import fs from 'node:fs';
const rd = (f) => fs.readFileSync(f, 'utf8'), wr = (f, s) => fs.writeFileSync(f, s);
const cut = (s, re, f) => { const m = s.match(re); if (!m) throw new Error(f + ': not found ' + re); return s.replace(re, ''); };

let B = rd('tools/build-exercises.mjs');
if (!B.includes("'Wall Ball Isometric Hip Flexion'")) throw new Error('already dropped');
B = cut(B, /\['החזקת כפיפת ירך עם כדור מול קיר'[^\n]*\n/, 'row');
B = B.replace('x348 and x349 and x350 are holds: one frame, no movement.', 'x348 and x350 are holds: one frame, no movement. x349 was cancelled (28 Nov); each row names its id.');
for (const [en, id] of [['Stability Ball Pike', 'x345'], ['Curtsy Step Down', 'x346'], ['Single Leg Abducted Romanian Deadlift', 'x347'], ['Bear Plank Hover', 'x348'],
  ['Wedge Split Squat Hold', 'x350'], ['Knee Jump to Squat', 'x351'], ['Barbell Knee Jump to Squat', 'x352']]) {
  const re = new RegExp("('" + en + "',\\[[^\\]]*\\])\\]");
  if (!re.test(B)) throw new Error('row ' + en);
  B = B.replace(re, (_, a) => a + ",'" + id + "']");
}
wr('tools/build-exercises.mjs', B);
wr('tools/exercise-names-3.mjs', cut(rd('tools/exercise-names-3.mjs'), /'Wall Ball Isometric Hip Flexion':[^\n]*\n/, 'names'));
wr('tools/exercise-howto.mjs', cut(rd('tools/exercise-howto.mjs'), /'החזקת כפיפת ירך עם כדור מול קיר':\{\r?\n[^\n]*\n[^\n]*\},\r?\n/, 'howto he'));
wr('tools/exercise-howto-en.mjs', cut(rd('tools/exercise-howto-en.mjs'), /  'החזקת כפיפת ירך עם כדור מול קיר': \{[\s\S]*?\] \},\r?\n/, 'howto en'));
let F = rd('tools/exercise-families-data.mjs');
F = cut(F, / 349(?=')/, 'family');
wr('tools/exercise-families-data.mjs', F);
let P = rd('tools/patches/x345-x352-add.mjs');
P = P.replace("'x348', 'x349', 'x350'", "'x348', 'x350'");
P = cut(P, /  x349: \{[\s\S]*?\n  \},\n/, 'patch L');
P = P.replace('// node tools/patches/x345-x352-add.mjs', '// (x349 was cancelled by Asaf on 28 Nov and is not added.)\n// node tools/patches/x345-x352-add.mjs');
wr('tools/patches/x345-x352-add.mjs', P);
console.log('x349 dropped; ids pinned');
