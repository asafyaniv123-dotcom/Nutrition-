// node exercise-sheets/workouts/L-s1-gym3/eye.mjs - notes.eye: what I saw in each sent clip (6-frame sheet, 18 Dec), and the cards the
//   family check (family-check.mjs, w/family.json) holds back - those never reach him.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8')), FAM = JSON.parse(fs.readFileSync(path.join(D, 'w', 'family.json'), 'utf8')).items;
N.eye = {
  3: { ok: true, t: 'מלפנים, צעד לצד וחזרה לשני הצדדים, אין אנשים; חיצים קטנים מצוירים על הרצפה ליד כפות הרגליים.' },
  4: { ok: true, t: 'מהצד, מרים מהרצפה ביד אחת וחוזר, אין אנשים; כתובת המכון על הקיר מאחור, לא על הגוף.' },
  6: { ok: true, t: 'מהצד, שוכב, הברכיים נמשכות אל החזה וחוזרות, אין אנשים.' },
  7: { ok: false, t: 'הסרטון קטן וממוסגר, והלולאה לא נסגרת (3.9). מחליפים.' },
  12: { ok: false, t: 'המצלמה מתקרבת ומתרחקת בתוך הסט - לא נמצאה חזרה. מחליפים.' },
  15: { ok: true, t: 'מהצד, הברכיים נוסעות על המסילה לצד וחוזרות, אין אנשים; הכתובת INNOVATE על הקיר מאחור.' },
};
for (const [n, x] of Object.entries(FAM)) if (x.verdict === 'OUT') N.eye[n] = { ok: false, t: 'בדיקת משפחות: ' + x.why + ' - לא מגיע לאסף.' };
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('eye for', Object.keys(N.eye).length);
