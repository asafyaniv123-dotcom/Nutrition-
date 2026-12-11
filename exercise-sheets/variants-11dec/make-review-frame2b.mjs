// node exercise-sheets/variants-11dec/make-review-frame2b.mjs - writes variants-11dec/review-frame2b.html: frame 2 of batch 1 after the
//   MASK test (12 Dec). Every exercise carries its loop (frame 1 -> latest frame 2, <id>/preview/anim.mp4 from gif.mjs), failures too -
//   Asaf, 12 Dec: the animation is part of every frame-2 page, not something he has to ask for. Images and videos embedded as base64.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const D = 'exercise-sheets/', V = D + 'variants-11dec/';
const jpg = (f, w) => 'data:image/jpeg;base64,' + execFileSync(FF, ['-v', 'error', '-i', D + f, '-vf', 'scale=' + w + ':-1:flags=lanczos,format=yuvj444p', '-q:v', '3', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-'], { maxBuffer: 64 << 20 }).toString('base64');
const img = (f, cap, w = 600) => `<figure><img src="${jpg(f, w)}" alt="${cap}"><figcaption>${cap}</figcaption></figure>`;
const vid = (f) => `<figure class="loop"><video src="data:video/mp4;base64,${fs.readFileSync(D + f).toString('base64')}" autoplay loop muted playsinline></video><figcaption>האנימציה: פריים 1 ← פריים 2, כמו שהם עכשיו (לפני נעילה וסנכרון צבע)</figcaption></figure>`;
const style = fs.readFileSync(D + 'wave1-1dec/make-review-refs.mjs', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  .replace('</style>', '.row.three{display:grid;grid-template-columns:repeat(3,1fr);gap:.6em;direction:ltr}@media(max-width:640px){.row.three{grid-template-columns:1fr}}.loop video{width:100%;max-width:540px;border-radius:10px;display:block;margin:0 auto}.bad{background:#7a1f1f;color:#fff;padding:.5em .8em;border-radius:8px;font-weight:800;display:inline-block;margin:.4em 0}.good{background:#1d6b3a;color:#fff;padding:.5em .8em;border-radius:8px;font-weight:800;display:inline-block;margin:.4em 0}.ok{color:#1d6b3a;font-weight:800}.no{color:#a32020;font-weight:800}dd{min-width:0}</style>');
const ok = '<span class="ok">עבר</span>', no = '<span class="no">נכשל</span>';
const EX = [
  { id: 'x232', he: 'כפיפת מרפק בגומייה', end: 'end.png', how: 'עריכה רגילה (gpt_image_2_6), מהסבב הקודם', ok: true,
    rows: [['מה שקבוע', ok + ' נעליים 0.6 ו-1.2 פיקסלים, ראש 0.2'], ['טווח', ok + ' ידיים 110% ו-112% מהרפרנס'], ['גפיים', ok + ' 2 ידיים, 2 רגליים'], ['גוון', ok + ' אחרי מסנן צבע אחד']],
    eye: 'עובר את כל הבדיקות. מחכה לאישור שלך בשם.' },
  { id: 'x233', he: 'שראג בגומייה', end: 'mask-raw.png', how: 'עריכה עם מסכה (Nano Banana 3, 0.75 קרדיט): מותר היה לשנות רק כתפיים, ידיים וגומיות', ok: true,
    rows: [['מה שקבוע', ok + ' נעליים וראש: 0.0 פיקסלים - זהים לפריים 1 בדיוק (בסבב הקודם זזו 38)'], ['טווח', ok + ' כתפיים כ-73% מהרפרנס, ידיים כ-76% (נקרא מרשת, מינימום 60%)'], ['גפיים', ok + ' 2 ידיים, 2 רגליים'], ['גוון', 'סטייה קטנה בבהירות - מתוקנת בחינם בסנכרון הצבע של שלב ג']],
    eye: 'הרגליים לא זזות בכלל, והכתפיים עולות לאוזניים. מה שכדאי לך לבדוק בעין באנימציה: פלג הגוף העליון נעשה מעט רחב יותר בפריים 2, ובלולאה זה נראה כמו "התנפחות" קלה של החזה והכתפיים.' },
  { id: 'x235', he: 'הרחקת ירכיים בגומייה', end: 'mask-raw.png', how: 'עריכה עם מסכה (Nano Banana 3, 0.75 קרדיט): מותר היה לשנות רק מהמותניים עד הנעליים', ok: false,
    rows: [['מה שקבוע', ok + ' נעליים, ראש וידיים: 0.0 פיקסלים (בסבב הקודם השוקיים התקצרו)'], ['טווח', no + ' הברכיים נפתחות רק כשליש מהרפרנס (כ-34%, מינימום 60%)']],
    eye: 'המסכה פתרה את מה שנכשל קודם - הרגליים לא מתקצרות. אבל המודל פתח את הברכיים מעט מדי: בלולאה רואים תנועה, אבל קטנה.',
    fix: 'ניסיון מסכה נוסף, עם יעד מספרי חזק יותר לברכיים - 0.75 קרדיט.' },
  { id: 'x334', he: 'דדליפט סומו בקטלבל', end: 'end-raw.png', how: 'עריכה עם מסכה נשלחה פעמיים, ו-Higgsfield החזיר שגיאה בשתיהן (לא חויב). האנימציה מציגה את הניסיון הקודם', ok: false,
    rows: [['מה שקבוע', no + ' (הניסיון הקודם) הדמות קטנה ב-8% וכף הרגל הרחוקה זזה']],
    eye: 'כאן כמעט כל הגוף זז, ולכן המסכה צריכה לשחרר כמעט את כל התמונה - ובמצב הזה המודל הזול מסרב. באנימציה רואים את הקפיצה בגודל.',
    fix: 'אותה מסכה במודל FLUX 3.1, שמקבל מסכה גדולה - 2 קרדיטים.' },
  { id: 'x56', he: 'חתירה ברצועות TRX', end: 'end-raw.png', how: 'עריכה עם מסכה נשלחה פעמיים, ו-Higgsfield החזיר שגיאה בשתיהן (לא חויב). האנימציה מציגה את הניסיון הקודם', ok: false,
    rows: [['מה שקבוע', ok + ' (הניסיון הקודם) העקבים 4.6 פיקסלים'], ['טווח', no + ' (הניסיון הקודם) המרפק 57%, מינימום 60%']],
    eye: 'כאן הבעיה אף פעם לא הייתה רגליים שזזות, אלא מרפקים שעוצרים גבוה - ומסכה לא פותרת את זה. באנימציה רואים שהגוף מתקרב נכון, והמרפקים נשארים בגובה החזה.',
    fix: 'ניסיון חוזר בעריכה הרגילה (כמו x232), עם ההוראה "המרפקים יורדים לצלעות התחתונות" - 1.75 קרדיט.' },
];
const sec = (e) => `
<section class="ex" id="${e.id}">
  <header class="exh"><h2>${e.he}</h2><p class="sub"><span dir="ltr">${e.id}</span> · ${e.how}</p>
  ${e.ok ? '<p class="good">לאישור</p>' : '<p class="bad">לא לאישור</p>'}</header>
  ${vid(e.id + '/preview/anim.mp4')}
  <div class="row three">${img(e.id + '/start.png', 'פריים 1 (אישרת)')}${img(e.id + '/' + e.end, 'פריים 2')}${img(e.id + '/ref-end-1024.png', 'הרפרנס - סוף')}</div>
  <dl><dt>בעין</dt><dd>${e.eye}</dd>${e.rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}${e.fix ? `<dt>מה אני מציע</dt><dd>${e.fix}</dd>` : ''}</dl>
</section>`;
const html = `<title>פריים 2 - אצווה 1, עם אנימציה</title>
<link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;600;800&display=swap" rel="stylesheet">
${style}
<main class="band">
  <h1>פריים 2 - אצווה 1, אחרי ניסיון המסכה</h1>
  <p class="lead">לכל תרגיל יש אנימציה - גם לאלה שנכשלו - כדי שתראה בדיוק איפה כל אחד עומד. מסכה = סימון של החלק היחיד שהמודל רשאי לשנות; כל השאר נשאר מפריים 1 בדיוק.</p>
  <ul class="facts"><li>קרדיטים בסבב הזה: <b>1.5</b> (שני ניסיונות מסכה הצליחו; ארבעה נכשלו אצל Higgsfield ולא חויבו)</li><li>לאישור: כפיפת מרפק בגומייה, שראג בגומייה</li><li>לא לאישור: הרחקת ירכיים, דדליפט סומו, חתירה ב-TRX</li></ul>
  <nav>${EX.map((e) => `<a href="#${e.id}">${e.he}${e.ok ? '' : ' ✕'}</a>`).join('')}</nav>
  ${EX.map(sec).join('')}
  <section class="close"><h2>מחכה לך</h2>
  <p>(1) לאשר בשם את פריים 2 של כפיפת מרפק בגומייה ושל שראג בגומייה - ואז שלב ג (נעילה וסנכרון צבע) והלולאה הסופית, בחינם. (2) לאשר את שלושת הניסיונות שתחת "מה אני מציע": 0.75 + 2 + 1.75 = 4.5 קרדיטים.</p></section>
</main>`;
fs.writeFileSync(V + 'review-frame2b.html', html);
console.log('review-frame2b.html', (html.length / 1e6).toFixed(2), 'MB', (html.match(/<video /g) || []).length, 'videos', (html.match(/<img /g) || []).length, 'images');
