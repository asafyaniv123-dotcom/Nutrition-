// node exercise-sheets/x367/c/make-review-x367.mjs - writes x367/c/review-x367.html: x367 (renegade row drag) in FLUX (13 Dec),
//   six frames from one shot (1674.5-1678.8), each beside its video frame with close-ups, the loop and the price per frame.
//   Everything embedded (review pages embed their images). Run from the repo root.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const PY = process.env.TEMP + '/rbg/Scripts/python';
const D = 'exercise-sheets/x367/c/';
const F = [
  ['f-plank', '1674.50 - פלאנק', '3 (נוצר פעמיים: בראשון נשאר "מדף" שחור מאחורי המשקולת, תוקן בחיתוך)', 'head:850,250,1300,650;db:900,800,1400,1150'],
  ['f-grab', '1675.25 - יד תופסת', '3 (נוצר פעמיים). פגם פתוח: המשקולת נמצאת לפני האמה התומכת, בסרטון היא מאחוריה', 'head:900,250,1350,650;db:1050,750,1450,1100'],
  ['f-mid', '1675.90 - משקולת באמצע הגרירה', '3 (פריים + תיקון ראש)', 'head:900,300,1350,750;db:250,850,750,1150'],
  ['f-side', '1677.25 - משקולת בצד השני', '3 (פריים + תיקון ראש)', 'head:900,300,1350,750;db:100,900,600,1250'],
  ['f-grab2', '1678.50 - יד שנייה תופסת', '3 (פריים + תיקון ראש). פגם פתוח: רצועה על שורש כף היד. התיקון פספס אותה כי הקופסה שלי הייתה במקום הלא נכון', 'head:900,300,1350,750;wrist:400,850,850,1150'],
  ['f-back', '1678.80 - חזרה', '1.5', 'head:950,250,1400,700;db:1050,800,1450,1150'],
];
const b64 = (p) => fs.readFileSync(p).toString('base64');
const img = (p, t) => `data:image/${t};base64,${b64(p)}`;
let rows = '';
for (const [f, cap, price, boxes] of F) {
  execFileSync(PY, ['-I', 'tools/sheets/zoom-sheet.py', D + f + '/final.png', D + f + '/zoom.jpg', boxes]);
  rows += `<h2>${cap}</h2><p>מחיר בפועל: ${price} קרדיטים</p><div class="row"><figure><img src="${img(D + f + '/final.png', 'png')}"><figcaption><b>שלנו</b></figcaption></figure>
<figure><img src="${img(D + f + '/ref.png', 'png')}"><figcaption><b>הסרטון</b></figcaption></figure></div>
<figure class="wide"><img src="${img(D + f + '/zoom.jpg', 'jpeg')}"><figcaption>תקריבים מהקובץ בגודל מלא</figcaption></figure>`;
}
const style = fs.readFileSync('exercise-sheets/wave1-1dec/make-review-refs.mjs', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  .replace('</style>', 'video{width:100%;max-width:600px;border-radius:10px;display:block}.wide img{width:100%;max-width:1800px}</style>');
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>x367 - FLUX</title>${style}</head><body>
<h1>x367 גרירת משקולת בפלאנק: FLUX</h1>
<p>שישה פריימים מאותו שוט (1674.5–1678.8), עם מילוי פנים בהכנה. סך הכל 11 קריאות, 16.5 קרדיטים.</p>
<p><b>שני פריימים נכשלו פעמיים, ולכן עצרתי בהם:</b> ביד תופסת המשקולת מצוירת לפני האמה התומכת. ביד שנייה תופסת נשארה רצועה על שורש כף היד.</p>
<h2>הלולאה (פלאנק ← ... ← חזרה ← פלאנק)</h2>
<figure><video src="data:video/mp4;base64,${b64(D + 'fseq/anim.mp4')}" autoplay loop muted playsinline></video></figure>
${rows}
</body></html>`;
fs.writeFileSync(D + 'review-x367.html', html);
console.log('ok', (html.length / 1e6).toFixed(1) + ' MB');
