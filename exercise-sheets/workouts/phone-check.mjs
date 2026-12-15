// node exercise-sheets/workouts/phone-check.mjs -> phone-check.html: the phone check of the four workouts in dev (Asaf, 15 Dec):
//   for each, how to reach it and what to look at - demos play, order and times, warm-up and cool-down, smooth loops - with one
//   approve/reject box per workout and "copy decisions" (tools/sheets/review-kit.mjs). The numbers are read from data/workouts.json,
//   so the page says what the file says.
import fs from 'fs'; import path from 'path';
import {reviewKit} from '../../tools/sheets/review-kit.mjs';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const W = JSON.parse(fs.readFileSync(path.join(D,'../../data/workouts.json'),'utf8')).workouts;
const HE = { warm:'חימום', main:'אימון', end:'סיום', cool:'שחרור' };
const plan = (w) => { const t = w.timed, p = [];
  if (t.warm) p.push(['warm', t.warm.ex.length, t.warm.work, t.warm.rest]);
  p.push(['main', t.blocks.reduce((a,b)=>a+b.rounds*b.ex.length,0), t.work, t.rest]);
  if (t.end) p.push(['end', t.end.ex.length, t.end.work, t.end.rest]);
  if (t.cool) p.push(['cool', t.cool.ex.length, t.cool.work, t.cool.rest]);
  return p; };
const NOTE = {
  'w-3guGRzS1oLA': 'אימון ארוך, חלק אחד, בלי כותרות חלקים. כמה החזקות מוצגות כתמונה עומדת, וזה מכוון.',
  'w-AnYl6Nk9GOA': 'רצף בלי מנוחה (30 שניות עבודה, 0 מנוחה), חלק אחד, בלי כותרות חלקים.',
  'w-M0nREQKiAdo': 'ארבעה חלקים, כל אחד עם כותרת ברשימה: חימום, אימון, סיום, שחרור. בנגן החימום מגיע ראשון, בקצב שלו (30/0), ואז העיקרי (45/15).',
  'w-vJCex3OdKtE': 'שני חלקים עם כותרת: אימון ושחרור (x297, מתיחה בישיבה מפוסקת). 2 ו-3 הן החזקות, ומוצגות כתמונה עומדת. כל צד בנפרד, ופולס מופיע אחרי התרגיל שלו עם אותה הדגמה.',
};
const kit = reviewKit('phone-check-15dec', 'dev');
let body = '';
for (const id of ['w-3guGRzS1oLA','w-AnYl6Nk9GOA','w-M0nREQKiAdo','w-vJCex3OdKtE']) {
  const w = W.find((x) => x.id === id), p = plan(w);
  const sec = p.reduce((a,[,n,wk,r]) => a + n*(wk+r), 0);
  const parts = p.map(([k,n,wk,r]) => `<li><b>${HE[k]}</b>: ${n} מרווחים, ${wk} שניות עבודה ו-${r} מנוחה</li>`).join('');
  body += `<section><h2>${w.t.he}</h2><div class="src">${id.slice(2)} · כ-${Math.round(sec/60)} דקות</div>
<p><b>איך מגיעים:</b> אפליקציית DEV ← כושר ← "להתחיל" ← "מאגר האימונים" ← "${w.t.he}" ← "להתחיל את האימון".</p>
<p><b>מה אמור להיות:</b></p><ul>${parts}</ul><p class="note">${NOTE[id]}</p>
<p><b>מה לבדוק:</b></p><ol>
<li>ברשימה לפני ההתחלה: לכל שורה יש הדגמה שזזה, וכל הדגמה מתנגנת.</li>
<li>הסדר והזמנים: כמו למעלה. השעון סופר את זמן העבודה ואת המנוחה הנכונים, ועובר לבד לתרגיל הבא.</li>
<li>${p.length > 1 ? 'החלקים: הכותרות מופיעות ברשימה, והחימום (אם יש) והשחרור מגיעים במקומם ובקצב שלהם.' : 'אין חימום ושחרור באימון הזה, ולכן גם אין כותרות חלקים. אם מופיעה כותרת, זה באג.'}</li>
<li>הלולאות חלקות: אין קפיצה בסוף לולאה, אין חזרה כפולה, והקצב נראה טבעי.</li></ol>
${kit.box(id.slice(2), w.t.he)}</section>`;
}
fs.writeFileSync(path.join(D,'phone-check.html'), `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>בדיקה בטלפון - ארבעת האימונים ב-dev</title>
<style>body{font-family:system-ui,sans-serif;background:#111;color:#eee;padding:12px;line-height:1.55;max-width:760px;margin:auto}h2{font-size:18px;margin:26px 0 2px}.src{color:#999;font-size:13px}ul,ol{padding-inline-start:20px;margin:4px 0}.note{color:#f5c26b}section{border-top:1px solid #333;padding-top:6px}${kit.css}</style>
<h1 style="font-size:20px">בדיקה בטלפון: ארבעת האימונים ב-dev</h1>
<p>פותחים את אפליקציית <b>DEV</b> (האייקון השני, או https://asafyaniv123-dotcom.github.io/Nutrition-/dev/). אם אימון לא מופיע, יוצאים מהאפליקציה וחוזרים אליה: היא מושכת את הגרסה החדשה כשהיא חוזרת לחזית. לכל אימון ✅ או ❌, ובסוף "העתק החלטות".</p>
${body}${kit.bar}${kit.js}</html>`);
console.log('ok');
