// node exercise-sheets/workouts/fJQmoPKvjTg/results.mjs - stage 5's results page (results.html): for every produced
//   exercise the source clip, the edit, and the three paces from tools/sheets/pace.mjs (x1.3, x1.6, x2) - Asaf picks one
//   pace and it applies to everything. Everything embedded. Run from the repo root.
import fs from 'node:fs';
const D = 'exercise-sheets/workouts/fJQmoPKvjTg/';
const b64 = (p) => fs.readFileSync(p).toString('base64');
const vid = (p, cap) => `<figure><video src="data:video/mp4;base64,${b64(p)}" autoplay loop muted playsinline></video><figcaption>${cap}</figcaption></figure>`;
const style = fs.readFileSync('exercise-sheets/wave1-1dec/make-review-refs.mjs', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  .replace('</style>', 'video{width:100%;max-width:420px;border-radius:10px;display:block}h3{margin-top:28px}.bad{color:#f88}</style>');
const R = [
  { t: 'x364 ve4: Walking Dumbbell Push-Up (מבחן תמונת הייחוס)', dir: 'exercise-sheets/x364/ve4/', src: 'exercise-sheets/x364/ve3/orig.mp4',
    note: 'אותו קטע כמו ve3 (1146.0–1157.5, מואץ פי 2 ל-5.84 שניות), תמונת הייחוס בלי ציוד (x382 פריים 1), ומשפט ציוד חיובי: "A single black matte dumbbell lies on the floor exactly where it is in the video". <b>משקולת אחת לאורך כל הסרטון</b> (ב-ve3 היו שתיים), הדמות שלנו, החדר נעלם. הקצב: הקטע הואץ פי 2, אז ×2 מחזיר אותו לקצב המקורי. 6 שניות, 12 קרדיטים (הערכה 12).' },
  { t: 'Bent Over Rows (alternating) - חתירה ברכינה לסירוגין', dir: D + 've/bent-over-row-alt/', src: D + 'view/bent-over-row-alt.mp4',
    note: '396.0–400.1 מהמקור, בלי האצה. שתי משקולות, יד בכל משקולת; ימין ושמאל חותרות בתורן (השמאלית מאחורי הגוף). 5 שניות, 10 קרדיטים (הערכה 10). הקטע לא הואץ, אז ×1.3 כבר איטי מהמקור.' },
];
let body = '';
for (const r of R) {
  body += `<h3>${r.t}</h3><p>${r.note}</p><div class="row">${vid(r.src, 'המקור')}${vid(r.dir + 'edit.mp4', 'התוצאה, כמו שיצאה')}</div>
<div class="row">${['1.3', '1.6', '2'].map((f) => vid(r.dir + `pace-${f}.mp4`, `×${f}, השלמת פריימים ל-30fps`)).join('')}</div>`;
}
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>fJQmoPKvjTg - תוצרים</title>${style}</head><body>
<h1>fJQmoPKvjTg: התוצרים עד עכשיו</h1>
<p>ve4 רץ ראשון ועבר, ואחריו החתירה. <b class="bad">הלחיצה עם סיבוב נכשלה לפני שהתחילה:</b> המודל לא מקבל קטע קצר מ-3 שניות (הקטע 2.9), והחיוב הוחזר. ההפקה נעצרה שם, לפי הכלל. לכל תרגיל: המקור, התוצאה, ושלוש מהירויות. בחירה אחת חלה על הכול.</p>
${body}
</body></html>`;
fs.writeFileSync(D + 'results.html', html);
console.log('ok', (html.length / 1e6).toFixed(1) + ' MB');
