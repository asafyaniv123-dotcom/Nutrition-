// node review/bar-porcelain/build.mjs <shots-dir> - the review page for the bottom bar (Better | book | Me) in the app's porcelain
//   (Asaf, 20 Dec: "שיהיה בעיצוב של האפליקציה", credits given; brief approved "3. מאושר"). Two Higgsfield renders made with his own
//   screenshots as reference (cropped below the greeting): the bar at rest, and with Me pressed in and lit from inside. The third
//   figure plays the press: rest -> pressed -> rest. Images are embedded (a side file shows "?" on his phone).
import fs from 'fs';
import { reviewKit } from '../../tools/sheets/review-kit.mjs';
const D = process.argv[2];
const img = (n) => 'data:image/jpeg;base64,' + fs.readFileSync(D + '/bb-' + n + '.jpg').toString('base64');
const kit = reviewKit('bar-porcelain', 'bar-porcelain', { words: true, init: { B: { no: true, pending: true } },
  sum: 'נבחרו <b id="rk-y">0</b><b id="rk-cr" hidden>0</b>' });
const fig = (n, cap) => `<figure><figcaption>${cap}</figcaption><div class="ph"><img src="${img(n)}" alt=""></div></figure>`;
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>הסרגל התחתון בפורצלן</title><style>
body{margin:0;padding:18px 14px 120px;background:#f3f1ec;color:#2f2b26;font:16px/1.55 system-ui,-apple-system,sans-serif}
h1{font-size:22px;margin:0 0 6px}h2{font-size:19px;margin:30px 0 6px}.q{background:#fff;border-radius:14px;padding:10px 12px;margin:8px 0;color:#5a544c;font-size:15px}
.q b{color:#2f2b26}.pr{display:flex;gap:10px;align-items:flex-start}.pr figure{flex:1;margin:0;min-width:0}figure{margin:0}
figcaption{font:700 13px system-ui;color:#8a8278;margin:6px 2px}
.ph{border-radius:22px;overflow:hidden;box-shadow:0 10px 26px rgba(60,45,30,.16);animation:fl 5.5s ease-in-out infinite;position:relative}
.pr figure:nth-child(2) .ph{animation-delay:-2.7s}
.ph img{width:100%;display:block}
@keyframes fl{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.press{max-width:420px;margin:0 auto}
.press .top{position:absolute;inset:0;opacity:0;animation:pr 4s ease-in-out infinite}
@keyframes pr{0%,30%{opacity:0}42%,72%{opacity:1}84%,100%{opacity:0}}
.rec{margin-top:26px;background:#2f2b26;color:#fff;border-radius:14px;padding:12px 14px}
@media (prefers-reduced-motion:reduce){.ph,.press .top{animation:none}}
${kit.css}</style></head><body>
<h1>הסרגל התחתון: Better · ספר · Me</h1>
<div class="q">מה שביקשת: <b>שהסרגל יהיה בעיצוב של האפליקציה</b>, ואיך הוא נראה <b>אחרי לחיצה</b>. שתי תמונות שנוצרו מצילומי המסך שלך (2 קרדיטים). עוד לא ב-dev: נכנס רק אחרי ה"כן" שלך.</div>

<h2>במנוחה</h2>
<div class="q">מגש פורצלן אחד, שקוע קלות, מאותו חומר של הגלגל. Better ו-Me בולטים מתוכו, והספר הוא דיסק עגול קטן שבולט קצת יותר. בלי קווים ובלי צבע.</div>
${fig('now', 'היום')}
<div class="press" style="margin-top:14px">${fig('rest', 'אחרי, במנוחה')}</div>

<h2>אחרי לחיצה על Me</h2>
<div class="q">הכפתור נלחץ פנימה, ואור ענברי עדין נדלק בתוכו. זה סימן שאתה נמצא ב-Me, כל עוד אתה שם. אותו דבר קורה ב-Better כשנמצאים בו. המסך עצמו שנפתח לא משתנה.</div>
<div class="press"><figure><figcaption>הלחיצה, בתנועה</figcaption><div class="ph"><img src="${img('rest')}" alt=""><img class="top" src="${img('pressed')}" alt=""></div></figure></div>
<div class="pr" style="margin-top:14px">${fig('rest', 'לפני')}${fig('pressed', 'Me לחוץ')}</div>
<div class="q"><b>קיבלתי (20.12): "כן אהבתי את הלחצנים, לא אהבתי איך שהיומן באמצע נראה".</b> הלחצנים מאושרים. את הספר באמצע עשיתי מחדש, למטה (קרדיט 1).</div>

<h2>הספר באמצע, מחדש</h2>
<div class="q">במקום הקו השטוח: מחברת פורצלן קטנה, באותו סגנון כמו האייקונים של הגלגל (הקערה, המשקולת, הפלטה). יש לה סימנייה, ואור חם עדין בין הדפים, כמו האור בתעלה של הירח. כל השאר לא השתנה.</div>
<div class="pr">${fig('restzoom', 'קודם')}${fig('bookzoom', 'עכשיו')}</div>
<div class="press" style="margin-top:14px">${fig('book', 'במסך')}</div>
${kit.choice('B', { yes: 'כן, הסרגל עם הספר הזה ל-dev', no: 'לא', label: 'הספר באמצע' })}

<div class="q">איך זה ייבנה: מ-CSS בלבד, לפי התמונה, בלי תמונות בתוך האפליקציה. כך זה חד בכל גודל מסך ונראה טוב גם בלילה. השדה, המיקרופון והגלגל שמעל לא משתנים. הם מופיעים בתמונה רק בשביל ההקשר.</div>
<div class="rec"><b>ההמלצה שלי: כן.</b> עכשיו גם הספר נראה כמו חלק מהגלגל. את הספר אשמור כתמונה קטנה ושקופה, כמו האייקונים בגלגל, ואת הסרגל עצמו אבנה ב-CSS.</div>
${kit.bar}${kit.js}</body></html>`;
fs.writeFileSync(new URL('./index.html', import.meta.url), html);
console.log('wrote review/bar-porcelain/index.html', html.length);
