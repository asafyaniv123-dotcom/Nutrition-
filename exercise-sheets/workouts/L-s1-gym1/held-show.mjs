// node exercise-sheets/workouts/L-s1-gym1/held-show.mjs - after self-check.mjs --write: the held cards that have NO clean replacement
//   stay on his page with the reason (his "רק אם אין, הוא מגיע עם הסבר"), and what was searched is added to the card's text.
//   The held cards that DO have a replacement stay off: 2, 16, 17, 19 -> L-s1-gym1b / L-s1-gym1d; 4, 9, 14 -> L-s1-gym1c.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8')); N.held = N.held || {};
const WHY = {
  7: 'חיפשתי חלופה: הסרטונים האחרים של משיכה בין הרגליים בכריעה הם הדמיות מצוירות או בעמידה (תרגיל אחר). כאן הראש יורד נמוך ונוגע לרגע בקצה.',
  13: 'חיפשתי חלופה: הסרטון היחיד האחר (TC Fit) עם מראה מאחוריו. כאן הכיתוב של OPEX בפינה מגיע עד כף הרגל הקדמית, ולכן לא כוסה.',
  18: 'חיפשתי חלופה: לאחרים מראה עם השתקפות, כיתוב על המסך או אנשים מאחור. כאן יש הדפס על הגופייה (על הגוף - לא מכסים), והראש קרוב לקצה העליון.',
  20: 'חיפשתי חלופה: בשל RP יש הדפס על החזה. כאן הכיתוב בפינה כוסה; נשארו מספרים על הפלטות שזזות עם המכונה, ליד הגוף - אי אפשר לכסות.',
};
for (const [n, t] of Object.entries(WHY)) { if (!N.held[n]) { console.log(n, 'not held - nothing to show'); continue; }
  N.held[n].show = true; if (!String(N.show[n]).includes(t)) N.show[n] = N.show[n] + ' · ' + t; }
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('shown with reason:', Object.keys(WHY).filter((n) => N.held[n]).join(', '), '| off the page:', Object.keys(N.held).filter((n) => !N.held[n].show).join(', '));
