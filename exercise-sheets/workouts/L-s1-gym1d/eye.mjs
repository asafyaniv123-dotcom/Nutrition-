// node exercise-sheets/workouts/L-s1-gym1d/eye.mjs - notes.eye: what I saw in each sent clip (6-frame sheet, 18 Dec ~05:20).
//   'כבר הוצג' is cleared on both: the L-s1-gym1 / L-s1-gym1b cards they replace never reached Asaf (the self-check held them).
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8')), C = ['כבר הוצג'];
N.eye = {
  1: { ok: true, clear: C, t: 'מהצד, בסמית\', הורדה ולחיצה שלמות, כפות הרגליים בתוך התמונה, אין מראה ואין אנשים.' },
  2: { ok: true, clear: C, t: 'מאחור-מהצד, עלייה על קצות האצבעות וירידה, הראש בתוך התמונה, אין מראה ואין אנשים.' },
};
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('eye for', Object.keys(N.eye).length);
