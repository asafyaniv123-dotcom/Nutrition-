// node exercise-sheets/x364/ve/make-review.mjs - writes x364/ve/review.html (13 Dec): the x367 loop that went into the app
//   (x367/ve/loop.mp4) and the x364 video-edit clip that was prepared but NOT sent - the prep left a wall patch around the
//   spare dumbbell while the arm passes in front of it, and in one frame the legs dropped out. Run from the repo root.
import fs from 'node:fs';
const D = 'exercise-sheets/x364/ve/';
const b64 = (p) => fs.readFileSync(p).toString('base64');
const vid = (p, cap) => `<figure><video src="data:video/mp4;base64,${b64(p)}" autoplay loop muted playsinline></video><figcaption><b>${cap}</b></figcaption></figure>`;
const img = (p, cap) => `<figure class="wide"><img src="data:image/jpeg;base64,${b64(p)}"><figcaption>${cap}</figcaption></figure>`;
const style = fs.readFileSync('exercise-sheets/wave1-1dec/make-review-refs.mjs', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  .replace('</style>', 'video{width:100%;max-width:540px;border-radius:10px;display:block}.wide img{width:100%;max-width:1800px}</style>');
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>x367 loop, x364 clip</title>${style}</head><body>
<h1>x367 נכנס לאפליקציה · x364 נעצר לפני ההרצה</h1>
<h2>x367 - הלולאה שנכנסה ל-dev וליציב</h2>
<p>כל ששת השניות של עריכת הווידאו, ריבוע 540. הפריים האחרון והראשון כמעט זהים, אבל הגוף זז מעט, ולכן הסגירה היא מעבר של רבע שנייה (כמו המעברים בכל ההדגמות). ברבע השנייה הזו רואים לרגע גוף כפול קל. בחינם.</p>
<div class="row">${vid('exercise-sheets/x367/ve/loop.mp4', 'x367 באפליקציה')}</div>
<h2>x364 - הקטע המוכן, לא נשלח</h2>
<p>חזרה אחת: 1137.5–1142.25, ‏4.75 שניות. המחיר לפי הערכה: 10 קרדיטים ל-5 שניות. <b>לא הורץ, ולא הוצא אף קרדיט.</b> ההכנה עברה את 15 הדקות, ובקלט נשארו שני פגמים: כשהזרוע עוברת לפני המשקולת השנייה שליד הקיר, נשאר סביבה טלאי אפור של הקיר, בפריימים הראשונים של החזרה; ובפריים 5 נעלמו הרגליים. אחרי הרצה ראשונה המשקולת שביד יצאה חלולה ובלי ידית, וסף כהה של 60 תיקן את רובה.</p>
<div class="row">${vid(D + 'drive.mp4', 'הקטע המוכן (לא נשלח)')}</div>
${img(D + 'drive-patch.jpg', 'הטלאי: פריימים 2, 4, 5 (בלי רגליים), 7, 10 ו-50 (נקי)')}
${img(D + 'drive-check.jpg', 'בדיקת ההכנה, 10 פריימים: מעל המקור, מתחת החיתוך')}
</body></html>`;
fs.writeFileSync(D + 'review.html', html);
console.log('ok', (html.length / 1e6).toFixed(1) + ' MB');
