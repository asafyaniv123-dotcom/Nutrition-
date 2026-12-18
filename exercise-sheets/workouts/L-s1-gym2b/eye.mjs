// node exercise-sheets/workouts/L-s1-gym2b/eye.mjs - notes.eye: what I saw in each sent clip (6-frame sheet, 18 Dec morning).
//   'כבר הוצג' is cleared: the L-s1-gym2 cards these replace never reached Asaf. 2, 3, 4, 6, 8 have no clip (ranges found no repetition /
//   the video is 2.3 s) - 3, 4, 6 go on to L-s1-gym2c.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8')), C = ['כבר הוצג'], NONE = { ok: false, t: 'אין קטע: לא נמצאה חזרה (המצלמה זזה) או שהסרטון קצר מדי.' };
N.eye = {
  1: { ok: true, clear: C, t: 'מהצד-מלפנים, עלייה וירידה שלמות, אין אנשים; כתובית בשנייה וחצי הראשונות מתחת לכפות הרגליים.' },
  2: NONE, 3: NONE, 4: NONE, 6: NONE, 8: NONE,
  5: { ok: true, clear: C, t: 'מהצד על רקע לבן, פשיטה וחזרה שלמות, אין אנשים; לוגו של היצרן בפינה למטה משמאל מכוסה.' },
  7: { ok: true, clear: C, t: 'מהצד על רקע לבן, מהברכיים לעמידה ובחזרה, אין אנשים; הכותרת למטה מכוסה.' },
};
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('eye for', Object.keys(N.eye).length);
