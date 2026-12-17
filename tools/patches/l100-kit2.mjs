// node tools/patches/l100-kit2.mjs [--undo] - L-100 wave 2 (17 Dec): the catalogue kinds pullup-bar, box, dip-bars, roman-chair meet the
//   library's words (מתח, מדרגה; the dip bars and the roman chair are tagged bodyweight in the library, so they carry none), and the
//   pilates ring meets 'טבעת פילאטיס', the word the app's picker already uses. מתח and מדרגה count as kit that changes the exercise.
import fs from 'fs';
const F = 'tools/sheets/workout-dups.mjs', UNDO = process.argv.includes('--undo');
let s = fs.readFileSync(F, 'utf8');
const E = [["'ball-small': [], 'pilates-ring': [] };", "'ball-small': [], 'pilates-ring': ['טבעת פילאטיס'], 'pullup-bar': ['מתח'], box: ['מדרגה'], 'dip-bars': [], 'roman-chair': [] };"],
  ["'סמית׳', 'מוט EZ']);", "'סמית׳', 'מוט EZ', 'מתח', 'מדרגה']);"]];
for (const [a, b] of E) { const [f, t] = UNDO ? [b, a] : [a, b]; if (s.split(f).length !== 2) { console.error('anchor', f.slice(0, 60)); process.exit(1); } s = s.replace(f, () => t); }
fs.writeFileSync(F, s); console.log(UNDO ? 'undone' : 'applied');
