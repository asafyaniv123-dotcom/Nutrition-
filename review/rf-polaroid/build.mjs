// node review/rf-polaroid/build.mjs <shots-dir> - the review page for סיום יום's summed-up day (Asaf, 17 Dec, IMG_6430): the screen
//   now, and the patch tools/patches/rf-polaroid.mjs in its two placements, each shot from the real dev app with an invented photo.
//   Images are embedded (a side file shows "?" on his phone). Writes review/rf-polaroid/index.html.
import fs from 'fs';
import { reviewKit } from '../../tools/sheets/review-kit.mjs';
const D = process.argv[2];
const img = (n) => 'data:image/jpeg;base64,' + fs.readFileSync(D + '/rfp-' + n + '.jpg').toString('base64');
const kit = reviewKit('rf-polaroid', 'rf-polaroid', { words: true, init: { A: { no: true, pending: true }, B: { no: true, pending: true } },
  sum: 'נבחרו <b id="rk-y">0</b><b id="rk-cr" hidden>0</b>' });
const fig = (n, cap, cls) => `<figure class="${cls || ''}"><figcaption>${cap}</figcaption><div class="ph"><img src="${img(n)}" alt=""></div></figure>`;
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>סיום יום - היום אחרי שסוכם</title><style>
body{margin:0;padding:18px 14px 120px;background:#f3f1ec;color:#2f2b26;font:16px/1.55 system-ui,-apple-system,sans-serif}
h1{font-size:22px;margin:0 0 6px}h2{font-size:19px;margin:30px 0 6px}.q{background:#fff;border-radius:14px;padding:10px 12px;margin:8px 0;color:#5a544c;font-size:15px}
.q b{color:#2f2b26}.pr{display:flex;gap:10px;align-items:flex-start}.pr figure{flex:1;margin:0;min-width:0}figure{margin:0}
figcaption{font:700 13px system-ui;color:#8a8278;margin:6px 2px}
.ph{border-radius:22px;overflow:hidden;box-shadow:0 10px 26px rgba(60,45,30,.16);animation:fl 5.5s ease-in-out infinite}
.pr figure:nth-child(2) .ph{animation-delay:-2.7s}
.ph img{width:100%;display:block}
@keyframes fl{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.rec{margin-top:26px;background:#2f2b26;color:#fff;border-radius:14px;padding:12px 14px}
@media (prefers-reduced-motion:reduce){.ph{animation:none}}
${kit.css}</style></head><body>
<h1>סיום יום: היום אחרי שסיכמת</h1>
<div class="q">מה שביקשת (IMG_6430): <b>"ולוג יומי" ו"לזכור" עולים ישר מתחת למיפ</b>, <b>התאריך עולה</b>, וכרטיס התאריך עם העיגול הקטן מתחלף ב<b>פולרואיד עם תמונת היום</b>, והתאריך כתוב עליו. צילומים מהאפליקציה עצמה, עם תמונה בדויה. עוד לא ב-dev: נכנס אחרי ה"כן" שלך.</div>

<h2>א. הפולרואיד נשען על הצלחת של מיפ</h2>
<div class="q">התאריך והתמונה באותה שורה עם מיפ, ומיד מתחתיהם שתי הכרטיסיות. הכל רואים בלי לגלול. נגיעה בפולרואיד פותחת את כרטיס היום, כמו קודם.</div>
<div class="pr">${fig('now', 'היום')}${fig('side', 'אחרי - א׳')}</div>
${kit.choice('A', { yes: 'כן, ככה', no: 'לא', label: 'א. ליד הצלחת' })}

<h2>ב. הפולרואיד מעל הצלחת</h2>
<div class="q">הפולרואיד גדול יותר ומעל מיפ. אבל אז שתי הכרטיסיות נדחפות מתחת לקצה המסך, וזה בדיוק ההפך ממה שביקשת.</div>
<div class="pr">${fig('now', 'היום')}${fig('top', 'אחרי - ב׳')}</div>
${kit.choice('B', { yes: 'כן, ככה', no: 'לא', label: 'ב. מעל הצלחת' })}

<div class="q">"יום 6 ברצף", "סיכמת את היום שלך" ו"פתח שוב" לא נדונו, ולכן הם נשארים, מתחת לכרטיסיות.</div>
<div class="rec"><b>ההמלצה שלי: א.</b> היא עושה את שלושת הדברים שביקשת, ונשארת במסך אחד.</div>
${kit.bar}${kit.js}</body></html>`;
fs.writeFileSync(new URL('./index.html', import.meta.url), html);
console.log('wrote review/rf-polaroid/index.html', html.length);
