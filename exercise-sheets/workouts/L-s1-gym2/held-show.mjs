// node exercise-sheets/workouts/L-s1-gym2/held-show.mjs - after self-check.mjs --write: held cards with NO clean replacement stay on his
//   page with the reason. Replaced (off the page): 1, 4, 6, 9, 14, 20 -> L-s1-gym2b / L-s1-gym2c. 3 and 13 have no clip and no clean
//   replacement - off the page, named in the report.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8')); N.held = N.held || {};
const WHY = {
  10: 'חיפשתי חלופה: בסרטון של Rogue שני אנשים מדברים, ובשל RehabFix אדם שני וכתוביות. כאן כותרת על המכונה ואדם ברקע משמאל.',
  12: 'כיתוב: אותיות קטנות של היצרן על המתקן, ליד הידיים - כלי הכיסוי סירב (על הגוף).',
  18: 'כיתוב: מספרים על הצלחות שזזות עם המוט - אי אפשר לכסות בלי לגעת בגוף.',
  19: 'כיתוב: שם היצרן על הקופסאות ועל הצלחות, ליד כפות הרגליים - כלי הכיסוי סירב (על הגוף).',
  22: 'חיפשתי חלופה: הסרטון של Calvin Dietz ארוך 2.3 שניות בלבד, והשאר עם סיבוב שונה. כאן הלולאה לא נסגרת (2.46), המצלמה מתקרבת בתוך הקטע, ושם היצרן על הספסל.',
};
for (const [n, t] of Object.entries(WHY)) { if (!N.held[n]) { console.log(n, 'not held - nothing to show'); continue; }
  N.held[n].show = true; if (!String(N.show[n]).includes(t)) N.show[n] = N.show[n] + ' · ' + t; }
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('shown with reason:', Object.keys(WHY).filter((n) => N.held[n]).join(', '), '| off the page:', Object.keys(N.held).filter((n) => !N.held[n].show).join(', '));
