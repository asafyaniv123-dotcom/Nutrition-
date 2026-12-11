// node exercise-sheets/variants-11dec/make-review-frame2c.mjs - writes variants-11dec/review-frame2c.html: batch 1, frame 2, after the
//   retries Asaf approved on 12 Dec. A loop for every exercise, failures too (Asaf, 12 Dec). x232 and x233 show their FINAL stage-C loop
//   (<id>/loop: feet lock + colour sync); the rest show <id>/preview. Images and videos embedded as base64.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const D = 'exercise-sheets/', V = D + 'variants-11dec/';
const jpg = (f, w) => 'data:image/jpeg;base64,' + execFileSync(FF, ['-v', 'error', '-i', D + f, '-vf', 'scale=' + w + ':-1:flags=lanczos,format=yuvj444p', '-q:v', '3', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-'], { maxBuffer: 64 << 20 }).toString('base64');
const img = (f, cap, w = 600) => `<figure><img src="${jpg(f, w)}" alt="${cap}"><figcaption>${cap}</figcaption></figure>`;
const vid = (f, cap) => `<figure class="loop"><video src="data:video/mp4;base64,${fs.readFileSync(D + f).toString('base64')}" autoplay loop muted playsinline></video><figcaption>${cap}</figcaption></figure>`;
const style = fs.readFileSync(D + 'wave1-1dec/make-review-refs.mjs', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  .replace('</style>', '.row.three{display:grid;grid-template-columns:repeat(3,1fr);gap:.6em;direction:ltr}@media(max-width:640px){.row.three{grid-template-columns:1fr}}.loop video{width:100%;max-width:540px;border-radius:10px;display:block;margin:0 auto}.bad{background:#7a1f1f;color:#fff;padding:.5em .8em;border-radius:8px;font-weight:800;display:inline-block;margin:.4em 0}.good{background:#1d6b3a;color:#fff;padding:.5em .8em;border-radius:8px;font-weight:800;display:inline-block;margin:.4em 0}.ok{color:#1d6b3a;font-weight:800}.no{color:#a32020;font-weight:800}dd{min-width:0}</style>');
const ok = '<span class="ok">עבר</span>', no = '<span class="no">נכשל</span>';
const FINAL = 'הלולאה הסופית - אחרי נעילת הרגליים וסנכרון הצבע (שלב ג)';
const RAW = 'האנימציה: פריים 1 ← פריים 2, כמו שהם עכשיו';
const EX = [
  { id: 'x232', he: 'כפיפת מרפק בגומייה', end: 'end.png', loop: 'loop/anim.mp4', cap: FINAL, ok: true, how: 'עריכה רגילה',
    rows: [['מה שקבוע', ok + ' נעליים 0.6 ו-1.2 פיקסלים; אחרי שלב ג הסוליות זהות (0.001/255)'], ['טווח', ok + ' ידיים 110% ו-112% מהרפרנס'], ['צבע', ok + ' מסונכרן בין הפריימים']],
    eye: 'מוכן. מחכה לאישור שלך בשם - ואז הוא נכנס לאפליקציה.' },
  { id: 'x233', he: 'שראג בגומייה', end: 'mask-raw.png', loop: 'loop/anim.mp4', cap: FINAL, ok: true, how: 'עריכה עם מסכה',
    rows: [['מה שקבוע', ok + ' נעליים וראש 0.0 פיקסלים'], ['טווח', ok + ' כתפיים כ-73%, ידיים כ-76% מהרפרנס'], ['צבע', ok + ' מסונכרן בין הפריימים']],
    eye: 'מוכן. לבדוק בעין: פלג הגוף העליון מעט רחב יותר בפריים 2 ("התנפחות" קלה בלולאה). מחכה לאישור שלך בשם.' },
  { id: 'x56', he: 'חתירה ברצועות TRX', end: 'end2-raw.png', loop: 'preview/anim.mp4', cap: 'האנימציה, אחרי נעילת העקבים בחינם (שלב ג)', ok: false, how: 'ניסיון חוזר בעריכה רגילה, עם ההוראה על המרפקים (1.75 קרדיט)',
    rows: [['מרפק', ok + ' 112% מהרפרנס, ונוחת במקום שלו (בניסיון הקודם 57%) - זה מה שנכשל קודם, ותוקן'], ['כתף', no + ' 59% מהרפרנס (מינימום 60%)'], ['כיוון הידיים', no + ' 48° מהכיוון של הרפרנס (מקסימום 45°)'], ['מה שקבוע', 'העקבים עלו 50 פיקסלים והדמות גדלה ב-1.25% - תוקן בחינם בשלב ג (העקבים זהים בלולאה)']],
    eye: 'בעין זה נראה נכון: הגוף מתקרב כקרש ישר והמרפקים יורדים מאחורי הגב. שתי הבדיקות שנכשלו הן על הגבול (59% מול 60%, 48° מול 45°) ומבוססות על נקודות שקראתי מרשת. לפי הכלל הוא מסומן "לא לאישור" - אם בעין שלך הוא טוב, תגיד.' },
  { id: 'x235', he: 'הרחקת ירכיים בגומייה', end: 'mask2-raw.png', loop: 'preview/anim.mp4', cap: RAW, ok: false, how: 'ניסיון מסכה שני, עם יעד חזק יותר לברכיים (0.75 קרדיט)',
    rows: [['מה שקבוע', ok + ' נעליים, ראש וידיים 0.0 פיקסלים'], ['טווח', no + ' הברכיים נפתחות כ-52% מהרפרנס (בניסיון הקודם 34%, מינימום 60%)']],
    eye: 'התקדם, אבל עדיין לא מספיק. המודל הזול "מהסס" לפתוח את הברכיים עד הסוף גם כשכתוב לו במספרים.',
    fix: 'אותה מסכה במודל FLUX 3.1 (2 קרדיטים) - יחד עם הדדליפט, כדי לבדוק את המודל הזה פעם אחת על שניהם.' },
  { id: 'x334', he: 'דדליפט סומו בקטלבל', end: 'end-raw.png', loop: 'preview/anim.mp4', cap: RAW + ' (הניסיון הראשון)', ok: false, how: 'לא נשלח בסבב הזה',
    rows: [['מה שקבוע', no + ' (הניסיון הראשון) הדמות קטנה ב-8% וכף הרגל הרחוקה זזה']],
    eye: 'הניסיון עם FLUX 3.1 נחסם אצלי בבדיקת ההרשאות האוטומטית, כי לא היה ברור לה שאישרת אותו במפורש. לא שלחתי.',
    fix: 'מסכה במודל FLUX 3.1 - 2 קרדיטים.' },
];
const sec = (e) => `
<section class="ex" id="${e.id}">
  <header class="exh"><h2>${e.he}</h2><p class="sub"><span dir="ltr">${e.id}</span> · ${e.how}</p>
  ${e.ok ? '<p class="good">לאישור</p>' : '<p class="bad">לא לאישור</p>'}</header>
  ${vid(e.id + '/' + e.loop, e.cap)}
  <div class="row three">${img(e.id + '/start.png', 'פריים 1 (אישרת)')}${img(e.id + '/' + e.end, 'פריים 2')}${img(e.id + '/ref-end-1024.png', 'הרפרנס - סוף')}</div>
  <dl><dt>בעין</dt><dd>${e.eye}</dd>${e.rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}${e.fix ? `<dt>מה אני מציע</dt><dd>${e.fix}</dd>` : ''}</dl>
</section>`;
const html = `<title>פריים 2 - אצווה 1, סבב 3</title>
<link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;600;800&display=swap" rel="stylesheet">
${style}
<main class="band">
  <h1>פריים 2 - אצווה 1, אחרי הניסיונות החוזרים</h1>
  <p class="lead">לכל תרגיל אנימציה, גם למה שנכשל. לשניים הראשונים - כבר הלולאה הסופית, כמו שהיא תיכנס לאפליקציה.</p>
  <ul class="facts"><li>קרדיטים בסבב הזה: <b>2.5</b> (חתירה 1.75, הרחקת ירכיים 0.75)</li><li>מוכנים, מחכים לאישור בשם: כפיפת מרפק בגומייה, שראג בגומייה</li><li>על הגבול: חתירה ב-TRX</li><li>עוד לא: הרחקת ירכיים, דדליפט סומו</li></ul>
  <nav>${EX.map((e) => `<a href="#${e.id}">${e.he}${e.ok ? '' : ' ✕'}</a>`).join('')}</nav>
  ${EX.map(sec).join('')}
  <section class="close"><h2>מחכה לך</h2>
  <p>(1) לאשר בשם את כפיפת מרפק בגומייה ואת שראג בגומייה - ואז הן נכנסות ל-dev וליציב. (2) להגיד אם החתירה ב-TRX טובה בעין שלך. (3) לאשר במפורש FLUX 3.1 להרחקת ירכיים ולדדליפט סומו - 4 קרדיטים.</p></section>
</main>`;
fs.writeFileSync(V + 'review-frame2c.html', html);
console.log('review-frame2c.html', (html.length / 1e6).toFixed(2), 'MB', (html.match(/<video /g) || []).length, 'videos', (html.match(/<img /g) || []).length, 'images');
