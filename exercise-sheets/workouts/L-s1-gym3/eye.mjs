// node exercise-sheets/workouts/L-s1-gym3/eye.mjs - notes.eye: what I saw in each sent clip (6-frame sheet, 18 Dec), and the cards the
//   family check (family-check.mjs, w/family.json) holds back as the same family on the same kit - those never reach him. A LABEL card (a
//   family of 3+) does reach him, labelled by label.mjs.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8')), FAM = JSON.parse(fs.readFileSync(path.join(D, 'w', 'family.json'), 'utf8')).items;
N.eye = {
  2: { ok: true, t: 'מהצד, כף הרגל האחורית על הספסל, ירידה ישרה ועלייה, אין אנשים.' },
  3: { ok: true, t: 'מלפנים, צעד לצד וחזרה לשני הצדדים, אין אנשים; חיצים קטנים מצוירים על הרצפה ליד כפות הרגליים.' },
  4: { ok: true, t: 'מהצד, מרים מהרצפה ביד אחת וחוזר, אין אנשים; כתובת המכון על הקיר מאחור, לא על הגוף.' },
  5: { ok: false, t: 'הלולאה לא נסגרת (5.13) והגוף נוגע בשולי התמונה. מוחלף: L-s1-fix2 3 (ספליט סקוואט בפולי, רגל קדמית מוגבהת).' },
  6: { ok: true, t: 'מהצד, שוכב, הברכיים נמשכות אל החזה וחוזרות, אין אנשים.' },
  7: { ok: false, t: 'הסרטון קטן וממוסגר, והלולאה לא נסגרת (3.9). מחליפים.' },
  10: { ok: true, t: 'מלפנים-מהצד, בסמית׳, המוט עולה לגובה החזה וחוזר, אין אנשים.' },
  12: { ok: false, t: 'המצלמה מתקרבת ומתרחקת בתוך הסט - לא נמצאה חזרה. מחליפים.' },
  14: { ok: false, t: 'אין חזרה שהכלי מוצא, והתנועה זעירה במסגרת הרחבה; שלושה סרטונים אחרים נבדקו - מראה מאחור או כתוביות על הגוף. אין חלופה נקייה.' },
  15: { ok: true, t: 'מהצד, הברכיים נוסעות על המסילה לצד וחוזרות, אין אנשים; הכתובת INNOVATE על הקיר מאחור.' },
};
for (const [n, x] of Object.entries(FAM)) if (x.verdict === 'OUT') N.eye[n] = { ok: false, t: 'בדיקת משפחות: ' + x.why + ' - לא מגיע לאסף.' };
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('eye for', Object.keys(N.eye).length);
