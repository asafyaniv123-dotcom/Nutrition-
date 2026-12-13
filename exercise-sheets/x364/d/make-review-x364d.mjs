// node exercise-sheets/x364/d/make-review-x364d.mjs - writes x364/d/review-x364d.html: x364 redone by the batch-4 method (13 Dec, second round), all three
//   frames from one shot (1138.0-1142.0), each beside its video frame with close-ups cut from the full-size final, and the loop.
//   Everything embedded (review pages embed their images). Run from the repo root.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const PY = process.env.TEMP + '/rbg/Scripts/python';
const D = 'exercise-sheets/x364/d/';
const F = [
  ['f-out', '1138.0 - היד הרחוקה יוצאת לצד', 'head:600,380,1040,800;db:600,1040,1060,1300;hand:950,950,1220,1120;feet:40,750,420,980'],
  ['f-db', '1139.75 - היד על המשקולת', 'head:1000,380,1440,760;db:620,1040,1080,1280;hand:1100,1020,1440,1160;feet:100,760,520,1000'],
  ['f-down', '1141.4 - למטה', 'head:1100,880,1536,1300;db:620,1040,1100,1300;feet:60,720,460,980'],
];
const b64 = (p) => fs.readFileSync(p).toString('base64');
const img = (p, t) => `data:image/${t};base64,${b64(p)}`;
let rows = '';
for (const [f, cap, boxes] of F) {
  execFileSync(PY, ['-I', 'tools/sheets/zoom-sheet.py', D + f + '/final.png', D + f + '/zoom.jpg', boxes]);
  rows += `<h2>${cap}</h2><div class="row"><figure><img src="${img(D + f + '/final.png', 'png')}"><figcaption><b>שלנו</b></figcaption></figure>
<figure><img src="${img(D + f + '/ref.png', 'png')}"><figcaption><b>הסרטון</b></figcaption></figure></div>
<figure class="wide"><img src="${img(D + f + '/zoom.jpg', 'jpeg')}"><figcaption>תקריבים מהקובץ בגודל מלא</figcaption></figure>`;
}
const style = fs.readFileSync('exercise-sheets/wave1-1dec/make-review-refs.mjs', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  .replace('</style>', 'video{width:100%;max-width:600px;border-radius:10px;display:block}.wide img{width:100%;max-width:1800px}</style>');
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>x364 - FLUX</title>${style}</head><body>
<h1>x364 שכיבות סמיכה עם הליכה מעל משקולת: מחדש בשיטה של אצווה 4</h1>
<p>שלושה פריימים, כולם מאותו שוט (1138.0–1142.0), בשיטה של אצווה 4 (בלי מילוי פנים, בלי עיגול סביב הראש ובלי הדבקת ראש). בלי תיקון ראש: אין פנים ברורות, רק אוזן וקו עדין. מחיר: 1.5 קרדיט לכל פריים, 4.5 בסך הכל. בשוט הזה יש מחזור שלם ליד אחת בלבד; הצד השני מצולם בשוט אחר, אז הלולאה מראה צד אחד.</p>
<h2>הלולאה</h2>
<figure><video src="data:video/mp4;base64,${b64(D + 'fseq/anim.mp4')}" autoplay loop muted playsinline></video></figure>
${rows}
</body></html>`;
fs.writeFileSync(D + 'review-x364d.html', html);
console.log('ok', (html.length / 1e6).toFixed(1) + ' MB');
