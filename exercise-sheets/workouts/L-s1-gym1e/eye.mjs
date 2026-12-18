// node exercise-sheets/workouts/L-s1-gym1e/eye.mjs - notes.eye: what I saw in the sent clip (6-frame sheet, 18 Dec ~05:40).
//   'כבר הוצג' is cleared: the cards this one replaces (L-s1-gym1 #2, L-s1-gym1b #1, L-s1-gym1d #1) never reached Asaf.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8')), C = ['כבר הוצג'];
N.eye = {
  1: { ok: true, clear: C, t: 'מהצד ומרחוק, הורדה ולחיצה שלמות, כל הגוף והמוט בתוך התמונה, אין אנשים; חלון זכוכית מאחור בלי השתקפות שלו; @LIVELEANTV בפינה מכוסה.' },
};
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('eye for', Object.keys(N.eye).length);
