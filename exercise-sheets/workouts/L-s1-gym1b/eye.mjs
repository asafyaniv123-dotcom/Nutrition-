// node exercise-sheets/workouts/L-s1-gym1b/eye.mjs - notes.eye: what I saw in each sent clip (6-frame sheets, 18 Dec ~04:00).
//   'כבר הוצג' is cleared on all four: the L-s1-gym1 card each one replaces never reached Asaf (the self-check held it).
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8')), C = ['כבר הוצג'];
N.eye = {
  1: { ok: true, clear: C, t: 'שתי לחיצות שלמות, אין מראה ואין אנשים; כיתוב קטן על המתקן למעלה מימין מכוסה. הלוגו של הערוץ רק בשנייה הראשונה של הסרטון, לפני הקטע.' },
  2: { ok: true, clear: C, t: 'מלפנים, שתי חזרות שלמות, אין מראה ואין אנשים.' },
  3: { ok: true, clear: C, t: 'מאחור, שתי חזרות שלמות; אין מראה.' },
  4: { ok: true, clear: C, t: 'שתי חזרות; הפלטה יורדת לרגע מתחת לקצה התחתון; PIN על הקיר מכוסה; רצועות מריחה מהכיסוי הקודם על הקיר מימין.' },
};
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('eye for', Object.keys(N.eye).length);
