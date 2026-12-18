// node exercise-sheets/workouts/L-s1-gym2c/held-show.mjs - after self-check.mjs --write: held cards with NO clean replacement stay on his
//   page with the reason.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8')); N.held = N.held || {};
const WHY = {
  1: 'זו כבר החלופה השנייה. הלולאה כמעט נסגרת (1.27, הסף 1.2). בשאר הסרטונים: מכון צפוף, כלב ושלד לידה, או מצלמה ביד.',
  2: 'זו כבר החלופה השנייה. הספסל ארוך ושוכב: בחיתוך לריבוע הרגליים או המוט נוגעים בקצה. בשאר הסרטונים: גרפיקה על כל פריים, כותרות או מצלמה שזזה.',
  3: 'זו כבר החלופה השנייה (בראשונה לא נמצאה חזרה). כאן שם היצרן על הקופסאות מאחוריו, בגובה הגוף - כלי הכיסוי סירב.',
};
for (const [n, t] of Object.entries(WHY)) { if (!N.held[n]) { console.log(n, 'not held - nothing to show'); continue; }
  N.held[n].show = true; if (!String(N.show[n]).includes(t)) N.show[n] = N.show[n] + ' · ' + t; }
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('shown with reason:', Object.keys(WHY).filter((n) => N.held[n]).join(', '), '| off the page:', Object.keys(N.held).filter((n) => !N.held[n].show).join(', '));
