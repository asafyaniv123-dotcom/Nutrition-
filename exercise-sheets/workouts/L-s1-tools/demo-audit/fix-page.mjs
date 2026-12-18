// node exercise-sheets/workouts/L-s1-tools/demo-audit/fix-page.mjs <out.html> - the local loop repairs Asaf asked for on L-s1-audit/demos
//   (18 Dec, chat): x435 'a loop without bridge frames, even if the seam is a little over 1.2 - a small jump is better than a figure that
//   changes size'; x394 'find the result I approved, check its whole length, cut a full rep with the hip hinge, no invented frames - a
//   card with the loop in dev now beside the new one'. No credits on this page; default 'לא להכניס' on every card.
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
import { reviewKit } from '../../../../tools/sheets/review-kit.mjs';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), R = path.join(D, '../../../..');
const T = process.env.TEMP, FF = T + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe', W = path.join(R, 'exercise-sheets/workouts');
const OUT = process.argv[2], TMP = path.join(T, 's1/snd/page'); fs.mkdirSync(TMP, { recursive: true });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const small = (f, name) => { const o = path.join(TMP, name); if (!fs.existsSync(o)) execFileSync(FF, ['-v', 'error', '-i', f, '-an', '-vf', 'scale=360:-2', '-c:v', 'libx264', '-crf', '30', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-y', o]); return o; };
const uri = (f) => 'data:video/mp4;base64,' + fs.readFileSync(f).toString('base64');
const LIB = JSON.parse(fs.readFileSync(path.join(R, 'data/exercises.json'), 'utf8')); const LA = Array.isArray(LIB) ? LIB : (LIB.exercises || Object.values(LIB));
const he = (x) => (LA.find((e) => e.id === x) || {}).n || x;
const WO = JSON.parse(fs.readFileSync(path.join(R, 'data/workouts.json'), 'utf8')).workouts; const wname = (id) => ((WO.find((w) => w.id === 'w-' + id) || {}).t || {}).he || id;
const V = (x, f) => path.join(W, x, f);
const C = [
  { x: 'x394', w: 'fJQmoPKvjTg', her: `${W}/fJQmoPKvjTg/clips/db-swing.mp4`, now: path.join(R, 'assets/exdemo/x394.mp4'),
    news: [[V('fJQmoPKvjTg', 've/db-swing/loop-v3.mp4'), 'החדשה: חזרה מלאה, 1.9 ש׳']],
    what: 'מצאתי את התוצאה שאישרת ב-13.12 (ve/db-swing/edit.mp4, 4.04 ש׳, דף התוצאות של האימון). בכל האורך שלה יש חזרה מלאה אחת: מכפיפה בירך עם המשקולת בין הרגליים, עד גובה הכתפיים, ובחזרה לכפיפה. הלולאה שב-dev לקחה ממנה רק 1.1 ש׳ מהאמצע (פריימים 10-35, רק העלייה), ולכן הכפיפה לא נראתה.',
    fix: 'החדשה: מהפריים הראשון ועד 4.00 ש׳ (96 מתוך 97 פריימים), בלי פריים מומצא ובלי גישור. הקצב מואץ אחיד ל-1.9 ש׳, כמו החזרה שלה (1.8 ש׳). זה נעשה בהשמטת פריימים, בלי לייצר חדשים. התפר: 2.07 (מעל 1.2). זו קפיצה קטנה של המשקולת בתחתית, בדיוק בנקודה שבה התנועה מתהפכת. בדיקת הלולאה עברה: חזרה אחת, והאורך בטווח.',
    choice: { yes: 'להכניס ל-dev את החדשה', fix: 'התנועה מאושרת, לתקן את הלולאה בלי קרדיטים', no: 'לא להכניס', noFirst: true } },
  { x: 'x435', w: 'AnYl6Nk9GOA', her: `${W}/AnYl6Nk9GOA/ve/2-crunch-knee-lift/sent.mp4`, now: path.join(R, 'assets/exdemo/x435.mp4'),
    news: [[V('AnYl6Nk9GOA', 've/2-crunch-knee-lift/loop-v3n.mp4'), 'א: בקצב של התוצאה, 1.7 ש׳'], [V('AnYl6Nk9GOA', 've/2-crunch-knee-lift/loop-v3b.mp4'), 'ב: מואטת ל-2.6 ש׳']],
    what: 'למה הדמות שינתה גודל: בתוצאה עצמה יש חיתוך מצלמה ב-2.17 ש׳, ואחריו הדמות גדולה יותר. הלולאה שב-dev עברה דרך החיתוך, ונסגרה עם 6 פריימי גישור.',
    fix: 'החדשות לקוחות רק מהחלק שאחרי החיתוך (2.38-4.04 ש׳), שבו יש חזרה מלאה אחת: רגליים למעלה בכפיפה, כפות הרגליים יורדות לרצפה, ובחזרה למעלה. הגודל אחיד לכל האורך, ואין פריים גישור. התפר: 2.24 (מעל 1.2). זו קפיצה קטנה בגו וברגליים בסוף החזרה.\nא: בלי שום פריים מומצא, אבל מהירה מהחזרה שלה (3.1 ש׳).\nב: מואטת בפריימי ביניים, שהם הדרך שבה כל הלולאות שלנו מואטות (לא גישור). קרובה יותר לקצב שלה.',
    choice: { yes: 'להכניס ל-dev את א', alt: 'להכניס ל-dev את ב', fix: 'התנועה מאושרת, לתקן את הלולאה בלי קרדיטים', no: 'לא להכניס', noFirst: true } },
];
const init = {}; for (const c of C) init[c.x] = { no: true };
const at = new Date().toISOString();
const kit = reviewKit('demo-fix', 'L-s1-audit', { post: '/review/d/L-s1-audit/fix', init, version: at, words: true, name: 'L-s1-audit/fix',
  lineWords: ['להכניס ל-dev', 'לא להכניס'], sum: 'ייכנסו ל-dev: <b id="rk-y">0</b> · בלי קרדיטים<b id="rk-cr" hidden>0</b>' });
const card = (c) => { const vids = [[small(c.her, c.x + '-her.mp4'), 'הקטע שלה'], [c.now, 'ההדגמה שב-dev עכשיו']].concat(c.news);
  return `<section class="card" id="c-${c.x}"><h2>${esc(he(c.x))} <span class="id">${c.x}</span></h2><p class="w">באימון: <b>${esc(wname(c.w))}</b></p>
<div class="row">${vids.map(([f, cap]) => `<figure><video src="${uri(f)}" autoplay loop muted playsinline></video><figcaption>${esc(cap)}</figcaption></figure>`).join('')}</div>
<p>${esc(c.what)}</p><p class="fx">${esc(c.fix).replace(/\n/g, '<br>')}</p>
${kit.choice(c.x, Object.assign({ label: c.x + ' ' + he(c.x) }, c.choice))}</section>`; };
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>תיקון מקומי - x394, x435</title><style>body{margin:0;padding:14px;background:#111;color:#eee;font:16px/1.5 system-ui}h1{font-size:22px;margin:4px 0 8px}
h2{font-size:19px;margin:0 0 4px}.id{color:#999;font-size:14px;font-weight:400}.w{margin:0 0 8px;color:#ccc}.card{border:1px solid #333;border-radius:14px;padding:12px;margin:14px 0;background:#181818}
.row{display:flex;gap:8px;flex-wrap:wrap}figure{margin:0;flex:1 1 150px;max-width:100%}figure video{width:100%;border-radius:10px;background:#000}figcaption{font-size:13px;color:#aaa;text-align:center}
.n{color:#bbb;font-size:14px}.fx{background:#1f3a28;border-radius:10px;padding:8px}.sum{background:#1b1b1b;border-radius:12px;padding:10px;font-size:14px;color:#ccc}${kit.css}</style></head><body>
<h1>תיקון מקומי בלי קרדיטים: x394 ו-x435</h1>
<div class="sum">לפי מה שכתבת על דף הבדיקה (17:11). אף אחד מהכרטיסים לא עולה קרדיטים, וברירת המחדל בכולם היא לא להכניס. x185, x442 ו-x417 נשארים כמו שהם. בשורה המועתקת, "x435" היא א ו-"x435 [החדשה]" היא ב.</div>
${C.map(card).join('\n')}
${kit.bar}${kit.js}</body></html>`;
fs.writeFileSync(OUT, html); console.log(OUT, Math.round(html.length / 1024) + ' KB', C.length + ' cards');
