// node exercise-sheets/x367/d/make-review-x367d.mjs - writes x367/d/review-x367d.html: x367 (renegade row drag) in FLUX (13 Dec),
//   six frames from one shot (1674.5-1678.8), each beside its video frame with close-ups, the loop and the price per frame.
//   Everything embedded (review pages embed their images). Run from the repo root.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const PY = process.env.TEMP + '/rbg/Scripts/python';
const D = 'exercise-sheets/x367/d/';
const Z = '';
const F = [
  ['f-plank', '1674.50 - פלאנק', '1.5. תקין'],
  ['f-grab', '1675.25 - יד תופסת', '1.5. תקין, והמשקולת מאחורי האמה התומכת כמו בסרטון'],
  ['f-mid', '1675.90 - משקולת באמצע הגרירה', '1.5. נכשל: שעון על שורש כף היד התומכת'],
  ['f-side', '1677.25 - משקולת בצד השני', '1.5. נכשל: שעון על שורש כף היד התומכת'],
  ['f-grab2', '1678.50 - יד שנייה תופסת', '1.5. נכשל: רצועה על שורש כף היד שאוחזת'],
  ['f-back', '1678.80 - חזרה', '1.5. תקין'],
];
const b64 = (p) => fs.readFileSync(p).toString('base64');
const img = (p, t) => `data:image/${t};base64,${b64(p)}`;
let rows = '';
for (const [f, cap, price] of F) {
  rows += `<h2>${cap}</h2><p>מחיר בפועל ומצב: ${price}</p><div class="row"><figure><img src="${img(D + f + '/final.png', 'png')}"><figcaption><b>שלנו</b></figcaption></figure>
<figure><img src="${img(D + f + '/ref.png', 'png')}"><figcaption><b>הסרטון</b></figcaption></figure></div>
<figure class="wide"><img src="${img(D + f + '/zoom.jpg', 'jpeg')}"><figcaption>תקריבים מהקובץ בגודל מלא</figcaption></figure>`;
}
const style = fs.readFileSync('exercise-sheets/wave1-1dec/make-review-refs.mjs', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  .replace('</style>', 'video{width:100%;max-width:600px;border-radius:10px;display:block}.wide img{width:100%;max-width:1800px}</style>');
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>x367 - FLUX</title>${style}</head><body>
<h1>x367 גרירת משקולת בפלאנק: שיטת ההכנה החדשה</h1>
<p>FLUX מצייר מחדש רק את הגוף: המשקולת נשארת מהסרטון מחוץ ל-mask, עם צל רך. הראש והשיער מוחלפים בעיגול כהה שנמצא אוטומטית (נקודות פוזה) ונכנס ל-mask. החיתוך ב-isnet. ששה פריימים בהגשה אחת, 6 קריאות, 9 קרדיטים.</p>
<p><b>שלושה פריימים נכשלו ולא קיבלו ניסיון חוזר:</b> שעון או רצועה על שורש כף היד (אמצע הגרירה, צד שני, יד שנייה תופסת). בהכנה הרצועה הוסרה. ב-in.png שורש כף היד נקי, ו-FLUX צייר שעון חדש בעצמו.</p>
<h2>הלולאה (פלאנק ← ... ← חזרה ← פלאנק)</h2>
<figure><video src="data:video/mp4;base64,${b64(D + 'fseq/anim.mp4')}" autoplay loop muted playsinline></video></figure>
${rows}
</body></html>`;
fs.writeFileSync(D + 'review-x367d.html', html);
console.log('ok', (html.length / 1e6).toFixed(1) + ' MB');
