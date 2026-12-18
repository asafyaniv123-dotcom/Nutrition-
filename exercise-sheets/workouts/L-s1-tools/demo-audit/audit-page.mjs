// node exercise-sheets/workouts/L-s1-tools/demo-audit/audit-page.mjs <out.html> - ONE card page for the demos in the six dev workouts
//   that failed (Asaf, 18 Dec: "לכל הדגמה שנכשלת: תיקון מקומי בלי קרדיטים אם אפשר. אם אי אפשר, כרטיס עם הסיבה וכפתור 'להפיק מחדש
//   (כ-8 קרדיטים)', עם ברירת מחדל 'לא'. דף אחד בכרטיסים, עם 'העתק החלטה', ולכל כרטיס שם התרגיל והאימון שבו הוא נמצא.").
//   Each card: the exercise and its workout by name, the loop that is in dev now beside her clip, what is wrong in words, and why a
//   local repair is not possible (the best closure pair-scan.py found and what it loses). Videos are embedded (data URIs) so the
//   page works on his phone as one file. Default 'לא' on every card; nothing is produced from this page without his click.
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
const C = [
  { x: 'x185', w: 'AnYl6Nk9GOA', her: `${W}/AnYl6Nk9GOA/ve/7-roll-in/sent.mp4`, src2: `${T}/yt-L-s1-rc/w/c1/sent.mp4`,
    what: 'הבעיה במקור, כמו שכתבת: אצל המאמנת הרגליים רק עולות לאנכי והאגן כמעט לא זז. הדמות עושה בדיוק את מה שהיא עשתה, ולכן הבדיקה עברה.',
    why: 'אין תיקון מקומי: בסרטון המקור אין חזרה עם טווח מלא.',
    fix: 'מקור חדש, בלי קרדיטים (PrayFit, מהצד, TJO19eOmax0): הברכיים מגיעות עד החזה והאגן מתגלגל מהרצפה, בשתי חזרות. זה הקטע שיישלח אם תסמן להפיק.' },
  { x: 'x435', w: 'AnYl6Nk9GOA', her: `${W}/AnYl6Nk9GOA/ve/2-crunch-knee-lift/sent.mp4`,
    what: 'באמצע הלולאה הדמות משנה גודל וקופצת למקום אחר. הלולאה נסגרה ב-6 פריימים מומצאים (תפר 7.1), ובתוצאה עצמה יש פריים כפול בשנייה 2.',
    why: 'אין תיקון מקומי: הסגירה הכי טובה בתוצאה (תפר 1.09, 0.08-1.25 ש׳) מחזיקה רק חלק מהתנועה (ברך 11 מתוך 184 שלה), ובקצב של 3 ש׳ התפר עולה ל-5.8.' },
  { x: 'x442', w: 'AnYl6Nk9GOA', her: `${W}/AnYl6Nk9GOA/ve/12-seated-oblique-knee-tuck/sent.mp4`,
    what: 'צל כפול (רוח רפאים) של הרגליים בפריים האחרון של הלולאה ובאמצעה. הלולאה נסגרה ב-12 פריימים מומצאים (תפר 13.3), ובתוצאה עצמה יש פריים כפול בשנייה 2.',
    why: 'אין תיקון מקומי: אין בתוצאה זוג פריימים שנסגר עד 1.2 בלי לעבור דרך הפריים הכפול (הכי טוב: 1.78).' },
  { x: 'x394', w: 'fJQmoPKvjTg', her: `${W}/fJQmoPKvjTg/clips/db-swing-slow.mp4`,
    what: 'בלי כפיפת ירך: אצלה המשקולת יורדת בין הרגליים בגב נטוי, והדמות נשארת כמעט זקופה ומניפה מהכתפיים (ירך 27 מתוך 77 שלה, גו 11 מתוך 56).',
    why: 'אין תיקון מקומי: התוצאה מתחילה בכפיפה ונגמרת בעמידה, ולא חוזרת לכפיפה. הסגירה הכי טובה 1.98, ובלי הכפיפה.' },
  { x: 'x417', w: '3guGRzS1oLA', her: `${W}/3guGRzS1oLA/ve/57-roll-up/sent.mp4`,
    what: 'קל: בשכיבה היא מותחת את הידיים מעל הראש עד הרצפה, והדמות רק עד האנך (כתף 93 מתוך 150).',
    why: 'אין תיקון מקומי: יש סגירה טובה (0.54), אבל היא מחזיקה רק חצי מהגלגול (ירך 28 מתוך 104).' },
];
const init = {}; for (const c of C) init[c.x] = { no: true };
const at = new Date().toISOString();
const kit = reviewKit('demo-audit', 'L-s1-audit', { post: '/review/d/L-s1-audit/demos', init, version: at, words: true, name: 'L-s1-audit/demos',
  lineWords: ['להפיק', 'לא להפיק'], sum: 'יופקו <b id="rk-y">0</b> הדגמות · כ-<b id="rk-cr">0</b> קרדיטים' });
const card = (c) => { const loop = path.join(R, 'assets/exdemo', c.x + '.mp4');
  const vids = [[small(c.her, c.x + '-her.mp4'), 'הקטע שלה (המקור הנוכחי)'], [loop, 'ההדגמה שב-dev עכשיו']].concat(c.src2 ? [[small(c.src2, c.x + '-new.mp4'), 'המקור החדש שהכנתי']] : []);
  return `<section class="card" id="c-${c.x}"><h2>${esc(he(c.x))} <span class="id">${c.x}</span></h2><p class="w">באימון: <b>${esc(wname(c.w))}</b></p>
<div class="row">${vids.map(([f, cap]) => `<figure><video src="${uri(f)}" autoplay loop muted playsinline></video><figcaption>${esc(cap)}</figcaption></figure>`).join('')}</div>
<p><b>מה לא בסדר:</b> ${esc(c.what)}</p><p class="n">${esc(c.why)}</p>${c.fix ? `<p class="fx">${esc(c.fix)}</p>` : ''}
${kit.choice(c.x, { yes: 'להפיק (כ-8 קרדיטים)', no: 'לא', cost: 8, noFirst: true, label: c.x + ' ' + he(c.x) })}</section>`; };
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>בדיקת ההדגמות באימונים - 18.12</title><style>body{margin:0;padding:14px;background:#111;color:#eee;font:16px/1.5 system-ui}h1{font-size:22px;margin:4px 0 8px}
h2{font-size:19px;margin:0 0 4px}.id{color:#999;font-size:14px;font-weight:400}.w{margin:0 0 8px;color:#ccc}.card{border:1px solid #333;border-radius:14px;padding:12px;margin:14px 0;background:#181818}
.row{display:flex;gap:8px;flex-wrap:wrap}figure{margin:0;flex:1 1 150px;max-width:100%}figure video{width:100%;border-radius:10px;background:#000}figcaption{font-size:13px;color:#aaa;text-align:center}
.n{color:#bbb;font-size:14px}.fx{background:#1f3a28;border-radius:10px;padding:8px}.sum{background:#1b1b1b;border-radius:12px;padding:10px;font-size:14px;color:#ccc}${kit.css}</style></head><body>
<h1>בדיקת ההדגמות בששת האימונים שב-dev</h1>
<div class="sum">נבדקו 123 הדגמות: תפר בכולן, ותנוחה וטווח מול הקטע שלה ב-83 שיש להן קטע מקור (40 הן הדגמות ישנות מהספרייה, בלי קטע מהסרטונים האלה). הכלי סימן 35, ועברתי על כולם בעין: 31 הם קריאה שגויה של הכלי, והדמות זהה לה. 4 אמיתיים, ועוד כפיפות הבטן ההפוכות שראית (שם הכלי עבר, כי הבעיה במקור). עברתי גם בעין על כל 15 הלולאות של 'בטן - 10 דקות', פריים-פריים. לאף אחד מהם אין תיקון מקומי, אז בכל כרטיס כפתור להפקה, וברירת המחדל 'לא'.<br>
לא כאן, כי כבר החלטת: x476 (לאנג׳ לסירוגין עם קטלבל, 16.12: "תשאיר את התוצאה ששולמה כמו שהיא"), ו-x391 ו-x427 (דף התפרים, 16.12).</div>
${C.map(card).join('\n')}
${kit.bar}${kit.js}</body></html>`;
fs.writeFileSync(OUT, html); console.log(OUT, Math.round(html.length / 1024) + ' KB', C.length + ' cards');
