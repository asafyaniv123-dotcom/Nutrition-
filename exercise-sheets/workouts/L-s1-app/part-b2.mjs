// node exercise-sheets/workouts/L-s1-app/part-b2.mjs <notes dir> <orbs dir> <out.html> - after his answer on part-b (Asaf, 27 Dec):
//   the orbs again with real photographs (free photos from picsum.photos, no credits) and the new sound, and 'לזכור' as it now
//   is in dev with the long-press move. Both are in dev already (his chat line); the page asks only about the sound and the look.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { reviewKit } from '../../../tools/sheets/review-kit.mjs';
const [ND, OD, OUT] = process.argv.slice(2);
const img = (f, cap, w = 520) => {
  const tmp = path.join(path.dirname(f), '_j.jpg');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', f, '-vf', `scale=${w}:-2`, '-q:v', '4', tmp]);
  return `<figure><img src="data:image/jpeg;base64,${fs.readFileSync(tmp).toString('base64')}" alt=""><figcaption>${cap}</figcaption></figure>`;
};
const vid = (f, cap, sound) => `<figure><video src="data:video/mp4;base64,${fs.readFileSync(f).toString('base64')}" ${sound ? 'controls' : 'autoplay muted loop controls'} playsinline preload="auto"></video><figcaption>${cap}</figcaption></figure>`;
const init = { sound: { no: true, pending: true }, orbs: { no: true, pending: true }, notes: { no: true, pending: true } };
const kit = reviewKit('s1-part-b2', 'L-s1-app', { post: '/review/d/L-s1-app/part-b2', init, version: new Date().toISOString(), words: true, name: 'L-s1-app/part-b2',
  lineWords: ['טוב', 'לא'], sum: 'נבחרו: <b id="rk-y">0</b><b id="rk-cr" hidden>0</b>' });
const N = (f) => path.join(ND, f), O = (f) => path.join(OD, f);
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>הכדורים עם תמונות אמיתיות, והצליל החדש</title><style>
body{margin:0;background:#e9e7e3;color:#4a4540;font:16px/1.6 -apple-system,system-ui,"Segoe UI",Arial,sans-serif}
main{max-width:1000px;margin:0 auto;padding:22px 14px 120px}h1{font-size:24px;margin:0 0 4px}h2{font-size:20px;margin:30px 0 8px}
.lead{color:#6d675e}.card{background:#efedea;border-radius:20px;padding:15px 17px;box-shadow:-5px -5px 12px #fff,6px 8px 16px rgba(176,168,156,.44);margin-top:14px}
ul{margin:6px 0;padding-inline-start:20px}li{margin:3px 0}.row{display:flex;gap:12px;flex-wrap:wrap;margin-top:12px}
figure{margin:0 0 10px;flex:1 1 240px;max-width:420px}figure img,figure video{width:100%;border-radius:14px;display:block;box-shadow:0 4px 14px rgba(0,0,0,.12);background:#ddd}
figcaption{font-size:13px;color:#6d675e;margin-top:5px;text-align:center}.me{color:#8a5a12;font-weight:700}
.rk{margin-top:14px}.rc-b{color:#4a4540!important;background:#f6f4f1!important;border-color:#cfc9c0!important}
.rk.rc:not(.no):not(.alt):not(.pend) .rc-yes{background:#2a7a4a!important;border-color:#2a7a4a!important;color:#fff!important}
.rk.rc.no:not(.fix):not(.pend) .rc-no{background:#3a3a3a!important;color:#fff!important}
${kit.css}</style></head><body><main>
<h1>הכדורים שוב: תמונות אמיתיות וצליל חדש</h1>
<div class="lead">27 בדצמבר. לפי מה שכתבת, הכל כבר ב-dev: 'לזכור' בגרסה ב עם הזזה בלחיצה ארוכה, ופתיחת החודש בכדורים, רק לימים עם תמונה. הדף הזה הוא כדי שתראה ותשמע שוב.</div>

<h2>פתיחת החודש</h2>
<div class="card"><b>מה השתנה:</b>
<ul>
<li><b>הצליל כתוב מחדש.</b> הקודם היה צליל זכוכית חד וגבוה, עם נקישה בכל מגע. עכשיו לכל כדור יש תו אחד מסולם פנטטוני: כדור גדול נמוך, כדור קטן גבוה. ככה התווים תמיד מתאימים זה לזה, כמו פעמוני רוח.
<ul><li>הצליל רך, בלי נקישה, עם הד קטן.</li>
<li>שומעים את הנחיתה של כל כדור. מכות נוספות חלשות יותר, ונגיעה קלה לא משמיעה כלום.</li></ul></li>
<li><b>תמונות אמיתיות.</b> 31 תמונות חינמיות מ-picsum.photos, בלי קרדיטים ובלי Higgsfield.</li>
<li><b>התמונות מתיישרות.</b> כשהכדורים נרגעים, התמונות מסתובבות בחזרה לישר, כדי שאף יום לא יישאר הפוך.</li>
</ul>
<span class="me">להפעיל עם קול.</span> מהירות הפריימים של ההקלטה נמוכה מזו של הטלפון. אפשר לראות את זה גם ב-dev: הסיכום החודשי ב-Me, בחודש עם תמונות.</div>
<div class="row">
${vid(O('r31.mp4'), '31 ימים עם תמונה, צליל חדש', true)}
${vid(O('r5.mp4'), '5 ימים עם תמונה, צליל חדש', true)}
</div>
<div class="row">${img(O('r31-settled.png'), 'אחרי שנרגעו: התמונות ישרות', 360)}${img(O('r31still-settled.png'), 'הפחתת תנועה', 360)}</div>
${kit.choice('sound', { yes: 'הצליל טוב', no: 'הצליל עדיין לא טוב', label: 'הצליל של הכדורים' })}
${kit.choice('orbs', { yes: 'הכדורים טובים כך', no: 'צריך לשנות', label: 'פתיחת החודש' })}

<h2>'לזכור': גרסה ב, עם הזזה</h2>
<div class="card">לחיצה ארוכה על פתק מרימה אותו. גוררים למעלה או למטה, ובמקום שעוזבים הוא נשאר. לחיצה ארוכה בלי תזוזה לא משנה כלום, ולחיצה רגילה פותחת לעריכה, כמו קודם. גם העברת סיכום ליום אחר שומרת עכשיו על הסדר שקבעת. הקודם מיין לפי שעה. נבדק כאייפון במגע אמיתי, בעברית ובאנגלית.</div>
<div class="row">${vid(N('b-he.mp4'), 'ההליכה ב-dev, ובסופה הזזה בלחיצה ארוכה')}${img(N('b-he-8-lifted.png'), 'הפתק מורם', 360)}</div>
${kit.choice('notes', { yes: 'טוב', no: 'צריך לשנות', label: 'לזכור עם הזזה' })}
</main>${kit.bar}${kit.js}</body></html>`;
fs.writeFileSync(OUT, html); console.log(OUT, Math.round(html.length / 1024) + ' KB');
