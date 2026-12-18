// node exercise-sheets/workouts/L-s1-gym4/eye.mjs - notes.eye: what I saw in each sent clip (6-frame sheet, 18 Dec), and notes.range for
//   the two where ranges found no repetition ('window too short'): one repetition read off the source by eye, at 2 frames a second.
//   7 comes with the family label (label.mjs): the lunge family already has 5, and his rule of 18 Dec lets him decide.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8'));
N.range = {
  3: { start: 21.0, end: 25.0, moving: ['hip', 'knee'], posture: 'standing', facing: 'side', src: 'by eye: upright 21.0, leg back and down 23, upright again 25.0' },
  6: { start: 9.75, end: 12.55, moving: ['hip', 'shoulder'], posture: 'standing', facing: 'front', src: 'by eye: upright 9.75, down to the cable side 11.6, upright 12.55' },
};
N.eye = {
  1: { ok: true, t: 'מהצד, רגל אחת על הפלטפורמה וירידה מלאה, אין אנשים; שלט המכון למעלה מחוץ לריבוע.' },
  2: { ok: true, t: 'מלפנים-מהצד, ירידה ועלייה שלמות, אין אנשים; חץ קטן שמצויר ליד הירך - לכסות.' },
  3: { ok: true, t: 'מאחור-מהצד, רגל אחורה וירידה שלמה (טווח ביד), אין אנשים; כתובת על הקיר מאחור, לא על הגוף.' },
  4: { ok: false, t: 'הגוף נוגע בשולי התמונה, חיתוך לריבוע חותך, וכיתוב 15 / 10. מוחלף: L-s1-gym4b 2.' },
  5: { ok: false, t: 'הקטע שנבחר הוא עמידה בלי כפיפה - הכפיפה עצמה בתחילת הסרטון, והכלי בחר טווח אחר. מוחלף: L-s1-gym4b 3.' },
  6: { ok: true, t: 'מלפנים, כפיפה לצד הכבל וחזרה (טווח ביד), הכבל והגלגלת בתמונה, אין אנשים; כתובת על הקיר מאחור.' },
  7: { ok: true, t: 'מהצד, המוט בלנדמיין, רגל אחורה וירידה שלמה ועלייה, אין אנשים. משפחת הלאנג׳ - מגיע עם התווית.' },
};
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('eye for', Object.keys(N.eye).length, '| range by hand:', Object.keys(N.range).join(', '));
