// node exercise-sheets/variants-11dec/make-review-frame2c.mjs - writes variants-11dec/review-frame2d.html: batch 1, frame 2, after the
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
  { id: 'x334', he: 'דדליפט סומו בקטלבל', end: 'flux-raw.png', loop: 'preview-flux/anim.mp4', cap: RAW + ' (FLUX 3.1 עם מסכה)', ok: false, how: 'FLUX 3.1 עם מסכה - 2 קרדיטים',
    rows: [['מה שקבוע', no + ' הנעליים הודבקו מעל התמונה כשני מלבנים עם קצוות גלויים, והדמות ציירה לעצמה רגליים במקום אחר: כף הרגל השמאלית כפולה'], ['טווח', ok + ' הדמות עומדת זקופה, הקטלבל תלוי בין הירכיים'], ['מצלמה', no + ' הסתובבה כמעט לחזית']],
    eye: 'כנראה המודל לא עבד עם המסכה: הוא צייר תמונה חדשה, והאזורים הנעולים הודבקו מעליה. לכן התפרים גלויים.',
    extra: 'flux-feet.png',
    fix: 'לא לנסות שוב באותה דרך. יש שתי אפשרויות: (1) Nano Banana 3 עם מסכה שמשחררת רק את הגוף, בלי הרקע (0.75 קרדיט). (2) לבנות את הסוף מהניסיון הראשון (הדמות קטנה ב-8%) בתיקון חינמי של קנה המידה בשלב ג. או לוותר על התרגיל.' },
];
const sec = (e) => `
<section class="ex" id="${e.id}">
  <header class="exh"><h2>${e.he}</h2><p class="sub"><span dir="ltr">${e.id}</span> · ${e.how}</p>
  ${e.ok ? '<p class="good">לאישור</p>' : '<p class="bad">לא לאישור</p>'}</header>
  ${vid(e.id + '/' + e.loop, e.cap)}
  <div class="row three">${img(e.id + '/start.png', 'פריים 1 (אישרת)')}${img(e.id + '/' + e.end, 'פריים 2')}${img(e.id + '/ref-end-1024.png', 'הרפרנס - סוף')}</div>${e.extra ? img(e.id + '/' + e.extra, 'הרגליים בפריים 2, מוגדל', 900) : ''}
  <dl><dt>בעין</dt><dd>${e.eye}</dd>${e.rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}${e.fix ? `<dt>מה אני מציע</dt><dd>${e.fix}</dd>` : ''}</dl>
</section>`;
const html = `<title>דדליפט סומו - FLUX 3.1</title>
<link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;600;800&display=swap" rel="stylesheet">
${style}
<main class="band">
  <h1>דדליפט סומו - ניסיון FLUX 3.1 עם מסכה</h1>
  <p class="lead">ניסיון אחד, באישור שלך. נכשל. האנימציה כאן כדי שתראה בדיוק מה קרה.</p><ul class="facts"><li>קרדיטים: <b>2</b></li></ul>
  <nav>${EX.map((e) => `<a href="#${e.id}">${e.he}${e.ok ? '' : ' ✕'}</a>`).join('')}</nav>
  ${EX.map(sec).join('')}
  <section class="close"><h2>מחכה לך</h2><p>לבחור: Nano Banana 3 עם מסכה צרה יותר (0.75 קרדיט), תיקון חינמי לניסיון הראשון, או לוותר על התרגיל.</p></section>
</main>`;
fs.writeFileSync(V + 'review-frame2d.html', html);
console.log('review-frame2d.html', (html.length / 1e6).toFixed(2), 'MB', (html.match(/<video /g) || []).length, 'videos', (html.match(/<img /g) || []).length, 'images');
