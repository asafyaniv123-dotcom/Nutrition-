// node exercise-sheets/workouts/L-s1-gym1c/eye.mjs - notes.eye: what I saw in each sent clip (6-frame sheets, 18 Dec ~05:00).
//   'כבר הוצג' is cleared on all three: the L-s1-gym1 card each one replaces never reached Asaf (the self-check held it).
//   The writing is NOT cleared: cover-from-scan refused both boxes (on the body), so the self-check decides and held-show.mjs explains.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8')), C = ['כבר הוצג'];
N.eye = {
  1: { ok: true, clear: C, t: 'מהצד, חזרה שלמה מלמטה ללמעלה ובחזרה, אין מראה ואין אנשים; הסריקה מצאה אותיות על בסיס המכונה, מתחת לגוף.' },
  2: { ok: true, clear: C, t: 'מהצד על רקע שחור, שתי חזרות שלמות, אין אנשים; הלוגו של היצרן על הצלחת זז עם המוט.' },
  3: { ok: true, clear: C, t: 'מהצד, כריעה על ברך אחת, לחיצות שלמות, אין מראה ואין כיתוב.' },
};
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('eye for', Object.keys(N.eye).length);
