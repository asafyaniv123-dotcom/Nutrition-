// node exercise-sheets/incoming-28nov/make-review-r3.mjs - 28 Nov, 0 credits: the x345 loop (frame 2 approved by name, stage C) for his final
//   yes before dev, and round 1 beside round 2 of frame 1 for x346 x161 x347 x348 x352 (+ x350, which has one version) so he can pick which
//   one to lock. Every image and the loop embedded as base64.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const D = 'exercise-sheets/';
const b64 = (f, t = 'image/jpeg') => `data:${t};base64,` + fs.readFileSync(f).toString('base64');
const jpg = (src, out, h = 720) => { execFileSync(FF, ['-v', 'error', '-y', '-i', src, '-vf', `scale=-2:${h}`, '-q:v', '3', out]); return out; };
const fails = (f) => fs.readFileSync(f, 'utf8').trim().split('\n').filter((l) => l.startsWith('FAIL ')).map((l) => l.replace(/^FAIL\s+/, '').replace(/\s+/g, ' ').replace(/ x height.*$/, ''));

const X = [
  ['x346', 'ירידת מדרגה בקידה', 'Curtsy Step Down', 'בסבב 1 המצלמה בגובה הברך; בסבב 2 מלמעלה ומקדימה, כמו אצלך'],
  ['x161', 'היפ ת׳ראסט ברגל אחת (עם גומייה)', 'Single Leg Hip Thrust', 'בסבב 2 השוק אנכית וכף הרגל מתחת לברך; הגו עדיין זקוף בשניהם'],
  ['x347', 'דדליפט רומני ברגל אחת עם רגל בהרחקה', 'Single Leg Abducted Romanian Deadlift', 'בסבב 2 כף הרגל על הספסל נמוכה יותר; יד המשקולת עברה לצד הירך'],
  ['x348', 'פלאנק דוב מרחף', 'Bear Plank Hover', 'בסבב 1 הברך קרובה יותר למקום שלה אצלך (0.092 מול 0.144 בסבב 2)'],
  ['x352', 'קפיצה מהברכיים לסקוואט עם מוט', 'Barbell Knee Jump to Squat', 'בסבב 2 שתי הידיים קרובות לכתפיים על המוט'],
];
let pick = '';
for (const [id, he, en, diff] of X) {
  const d = D + id + '/';
  const t = process.env.TEMP + '/xb/';
  const ref = jpg(d + 'ref-start.png', t + id + '-ref.jpg'), a = jpg(d + 'r1/start.png', t + id + '-r1.jpg'), c = jpg(d + 'start.png', t + id + '-r2.jpg');
  const f1 = fails(d + 'r1/parity/result.txt'), f2 = fails(d + 'parity/result.txt');
  pick += `<section><h2>${id} · ${he} <small>${en}</small></h2>
<div class="three"><figure><img src="${b64(ref)}" alt="${id} ref"><figcaption>הרפרנס שלך</figcaption></figure>
<figure><img src="${b64(a)}" alt="${id} r1"><figcaption><b>סבב 1</b> · ${f1.length} נקודות מעל 0.08</figcaption></figure>
<figure><img src="${b64(c)}" alt="${id} r2"><figcaption><b>סבב 2</b> · ${f2.length} נקודות מעל 0.08</figcaption></figure></div>
<p>${diff}.</p>
<details><summary>המספרים</summary><p class="num">סבב 1: ${f1.join(', ')}<br>סבב 2: ${f2.join(', ')}</p></details>
<p class="ask">לבחירה: <b><bdi>${id}</bdi> סבב 1</b> / <b><bdi>${id}</bdi> סבב 2</b></p></section>`;
}
{ // x350: one version only
  const d = D + 'x350/', t = process.env.TEMP + '/xb/';
  const ref = jpg(d + 'ref-start.png', t + 'x350-ref.jpg'), c = jpg(d + 'start.png', t + 'x350-r2.jpg');
  pick += `<section><h2>x350 · החזקת סקוואט מפוסק על טריז <small>Wedge Split Squat Hold</small></h2>
<div class="two"><figure><img src="${b64(ref)}" alt="x350 ref"><figcaption>הרפרנס שלך</figcaption></figure>
<figure><img src="${b64(c)}" alt="x350"><figcaption><b>הגרסה היחידה</b> · ${fails(d + 'parity/result.txt').length} נקודות מעל 0.08</figcaption></figure></div>
<p>ל-x350 יש רק גרסה אחת: הוא נוצר לראשונה בסבב 2, אז אין סבב 1 להשוות אליו. העמידה ארוכה מאצלך, ו"effective" לא מופיע. החזקה: פריים אחד, בלי פריים 2.</p>
<p class="ask">לבחירה: <b><bdi>x350</bdi> כן</b> / <b><bdi>x350</bdi> לא</b></p></section>`;
}

const L = D + 'x345/loop/';
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>28.11 · לולאת x345 ובחירת פריים 1</title>
<style>body{margin:0;background:#1a1410;color:#f3e6d6;font:16px/1.6 system-ui,sans-serif;padding:16px;max-width:1000px;margin:auto}
img,video{width:100%;border-radius:10px;display:block}h1{font-size:20px}h2{font-size:17px;margin:0 0 8px}h2 small{color:#c9b49a;font-weight:400}
h3{font-size:18px;margin:30px 0 0;color:#e8cfa6}section{border:1px solid #3a2e24;border-radius:12px;padding:14px;margin:18px 0}
.three,.two,.pair{direction:ltr;display:grid;gap:8px}.three{grid-template-columns:1fr 1fr 1fr}.two,.pair{grid-template-columns:1fr 1fr}
figure{margin:0}figcaption{text-align:center;font-size:13px;color:#c9b49a;margin-top:4px}
.ok{color:#9fd49a}.bad{color:#f0a08a}.ask{color:#e8cfa6}.num{direction:ltr;text-align:left;font:12px/1.5 monospace}ul{padding-inline-start:20px}summary{cursor:pointer;color:#c9b49a}</style></head><body>
<h1>28.11 · לולאת x345, ובחירה בין סבב 1 לסבב 2</h1>
<p>0 קרדיטים בעמוד הזה: לא נוצר שום דבר חדש.</p>
<h3>1 · x345 פייק על כדור פיזיו: הלולאה</h3>
<section><p>פריים 2 אושר בשם. הלולאה נבנתה בקוד, בלי עלות: הידיים נעולות על המזרן, הרקע והצבע מושווים בין שני הפריימים, ומחזור של 2.2 שניות כמו בכל הלולאות.
היא נכנסת ל-dev וליציב רק אחרי האישור הסופי שלך עליה.</p>
<video src="${b64(L + 'anim.mp4', 'video/mp4')}" autoplay loop muted playsinline></video>
<div class="pair" style="margin-top:8px"><figure><img src="${b64(L + 'start.jpg')}" alt="x345 start"><figcaption>פריים 1</figcaption></figure><figure><img src="${b64(L + 'end.jpg')}" alt="x345 end"><figcaption>פריים 2</figcaption></figure></div>
<ul><li class="ok">ref-gate פריים 2: PASS (befd2aaf6bf9) · ספירת גפיים: 2 זרועות, 2 רגליים</li>
<li class="ok">contact-check: PASS - ידיים 4.1, מזרן 0.9 פיקסלים (סף 6)</li>
<li class="ok">rom-check: PASS - האגן 121% מהמסלול שלך, באותו כיוון (4°), ונוחת 0.071 מהמקום שלו (סף 0.10); הכדור מתגלגל לכיוון הידיים</li>
<li class="ok">הידיים נעולות בקוד: הפרש 0.007/255 · צבע מסונכרן (פער רוויה 0.007) · רקע: 36 מול 34</li>
<li>הגו נטוי מעט פחות מאצלך: 66° מתוך 89° (74%, מעל הסף של 60%)</li>
<li class="bad">בדיקה 10 (המעבר) - לא עוברת, כמו ב-x344: באמצע המעבר רואים לרגע שני גופים ושני כדורים שקופים (הפריים למטה). התיקון לפי הטבלה הוא תנוחת אמצע, קרדיט אחד, ולכן לא נעשה בלי אישור.</li></ul>
<figure><img src="${b64(L + 'mid-f20.jpg')}" alt="x345 mid"><figcaption>אמצע המעבר (פריים 20)</figcaption></figure>
<div style="margin-top:8px"><div class="pair"><img src="${b64(D + 'x345/stage-b-check.jpg')}" alt="x345 ref end vs ours" style="grid-column:1/3"></div><p style="text-align:center;font-size:13px;color:#c9b49a">הסוף שלך מול שלנו</p></div>
<p class="ask">לאישור: <b><bdi>x345</bdi> הלולאה מאושרת</b> ← dev + יציב · או <b><bdi>x345</bdi> תנוחת אמצע</b> (קרדיט 1)</p></section>
<h3>2 · פריים 1: סבב 1 מול סבב 2, לבחירה</h3>
<p>שום פריים לא נוצר מחדש. בכל תרגיל: הרפרנס שלך, סבב 1 וסבב 2, ומספר הנקודות מעל הסף של 0.08 - לידיעה בלבד; ההחלטה בעין היא שלך. הגרסה שתבחר תינעל ותהיה פריים 1, ופריים 2 יחכה לאישור נפרד בשם.</p>
${pick}
<p>שום קרדיט על פריים 2 או 3 לפני אישור בשם.</p></body></html>`;
fs.writeFileSync(D + 'incoming-28nov/review-r3.html', html);
console.log('review-r3.html', Math.round(html.length / 1024) + ' KB');
