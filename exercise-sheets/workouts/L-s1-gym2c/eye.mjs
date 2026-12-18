// node exercise-sheets/workouts/L-s1-gym2c/eye.mjs - notes.eye: what I saw in each sent clip (6-frame sheet, 18 Dec morning).
//   'כבר הוצג' is cleared: the L-s1-gym2 / L-s1-gym2b cards these replace never reached Asaf.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8')), C = ['כבר הוצג'];
N.eye = {
  1: { ok: true, clear: C, t: 'מהצד, שתי חזרות שלמות, אין אנשים; שלט גדול של המכון (THE YARD) על הקיר מעל הראש - הסריקה לא קראה אותו, ולא כיסיתי כי הראש מגיע לקצה שלו.' },
  2: { ok: true, clear: C, t: 'מהצד, הורדה ולחיצה שלמות, כל הגוף והמוט בתמונה, אין אנשים ואין מראה.' },
  3: { ok: true, clear: C, t: 'מלפנים-מהצד, סיבוב לשני הצדדים, אין אנשים; שם היצרן על הקופסאות מאחוריו.' },
};
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('eye for', Object.keys(N.eye).length);
