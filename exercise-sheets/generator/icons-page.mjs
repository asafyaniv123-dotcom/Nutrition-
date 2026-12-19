// node exercise-sheets/generator/icons-page.mjs <out.html> - task 3 (Asaf, 19 Dec): equipment with no picture in the timed workout's picker.
// No credits: the list, the description each icon would be generated from, and per icon 'להפיק (כ-1.5 קרדיטים לאייקון)' / 'לא', default 'לא'.
// The sixteen existing pictures (assets/fit/eq, cut from the approved comp) are embedded as the style reference.
import fs from 'fs';
import { reviewKit } from '../../tools/sheets/review-kit.mjs';
const OUT = process.argv[2];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const STYLE = 'one object alone, in the same porcelain as the reference icons: matte-glazed warm white ceramic, no colour, no text, no logo; soft light from the top left, a soft contact shadow, three-quarter view from slightly above; on the same warm light-grey ground (#e9e7e3); the object fills a wide 140x78 frame, centred, like the references';
export const ICONS = [
  { id: 'miniband', he: 'מיני-בנד', why: 'בבורר היום עם אייקון קו. 2 תרגילים בספרייה מתויגים בו.', d: 'a mini resistance band: a short closed flat loop of elastic, lying on the floor, its flat band slightly twisted in one place' },
  { id: 'sliders', he: 'סליידרים', why: 'בבורר היום עם אייקון קו. אין עדיין תרגיל בספרייה שמתויג בו, כך שהאייקון לבד לא יוסיף תרגילים לאימון.', d: 'a pair of gliding discs (core sliders): two flat round discs, one resting slightly in front of the other' },
  { id: 'chair', he: 'כיסא', why: 'בבורר היום עם אייקון קו, דלוק כברירת מחדל. אין עדיין תרגיל שמתויג בו.', d: 'a simple four-legged chair without armrests, straight back, seen in three-quarter view' },
  { id: 'bosu', he: 'BOSU', why: 'חסר מהבורר לגמרי, ו-17 תרגילים בספרייה מתויגים בו, אז הם אף פעם לא נכנסים לאימון. צריך גם להוסיף אותו לבורר (שינוי קוד קטן, אחרי האישור שלך).', d: 'a BOSU balance trainer: a half ball, dome side up, on a flat round base' },
  { id: 'dips', he: 'מקבילים', why: 'חסר מהבורר. x22, x117 מתויגים היום "משקל גוף" בלבד, אבל בהדגמה רואים מקבילים, ולכן נכנסו לאימון של מי שבחר קטלבל ומזרן (נמצא בתצוגה המקדימה). התיקון של התגיות שייך למשימה 2. האייקון נדרש רק אם מוסיפים פריט לבורר.', d: 'a pair of free-standing parallel dip bars: two low parallel rails on simple stands' },
  { id: 'hyper', he: 'ספסל פשיטת גב', why: 'נבדק לפי בקשתך: בספרייה יש רק x511, פשיטת גב במכונה בישיבה (תג "מכונה"), כלומר ציוד חדר כושר ולא ציוד בית. ההמלצה שלי: לא עכשיו.', d: 'a 45-degree back-extension (hyperextension) bench: an angled padded frame with a foot plate' },
];
const DONE = 'נבדק גם: רולר וטבעת פילאטיס כבר יש להם אייקון מהסט המאושר (רואים אותם למטה), אין מה להפיק.';
if (OUT) {
  const init = {}; for (const r of ICONS) init[r.id] = { no: true };
  const kit = reviewKit('gen-icons', 'L-s1-gen', { post: '/review/d/L-s1-gen/icons', init, version: new Date().toISOString(), words: true, name: 'L-s1-gen/icons',
    lineWords: ['להפיק', 'לא'], sum: 'להפיק: <b id="rk-y">0</b> · כ-<b id="rk-cr">0</b> קרדיטים' });
  const ref = fs.readdirSync('assets/fit/eq').filter((f) => f.endsWith('.webp')).map((f) =>
    `<figure><img src="data:image/webp;base64,${fs.readFileSync('assets/fit/eq/' + f).toString('base64')}"><figcaption>${f.replace('.webp', '')}</figcaption></figure>`).join('');
  let body = '';
  for (const r of ICONS) body += `<section class="card"><p class="t"><b>${esc(r.he)}</b></p><p class="s">${esc(r.why)}</p>
<p class="d"><span>התיאור למודל:</span> ${esc(r.d)}; ${esc(STYLE)}.</p>
${kit.choice(r.id, { yes: 'להפיק (כ-1.5 קרדיטים לאייקון)', no: 'לא', label: r.id + ' ' + r.he, cost: 1.5 })}</section>`;
  const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>אייקונים לציוד שאין לו</title><style>body{margin:0;padding:14px;background:#111;color:#eee;font:16px/1.55 system-ui}h1{font-size:22px;margin:4px 0 8px}
.card{border:1px solid #333;border-radius:14px;padding:12px;margin:10px 0;background:#181818}.t{margin:0 0 4px;font-size:18px}.s{margin:0 0 8px;color:#ccc;font-size:14.5px}
.d{margin:0 0 10px;color:#aaa;font-size:13px;direction:ltr;text-align:left}.d span{color:#fc6;direction:rtl}.sum{background:#1b1b1b;border-radius:12px;padding:10px;font-size:14px;color:#ccc}
.ref{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;background:#e9e7e3;border-radius:14px;padding:10px;margin:10px 0}.ref figure{margin:0;text-align:center}
.ref img{width:100%;aspect-ratio:140/78;object-fit:contain}.ref figcaption{color:#555;font-size:11px}${kit.css}</style></head><body>
<h1>אייקונים לציוד שאין לו תמונה</h1>
<div class="sum">בלי קרדיטים עד שתלחץ. לכל פריט: למה הוא ברשימה, והתיאור שאשלח למודל יחד עם האייקונים הקיימים כרפרנס. ברירת המחדל בכל פריט היא 'לא'. לפני כל הפקה אבדוק מחיר לאייקון. אחרי ההפקה הם נכנסים ל-dev, ואני בודק שהם מופיעים בבורר. ${esc(DONE)}</div>
<p class="s">הסגנון: 16 האייקונים הקיימים בבורר (assets/fit/eq), שנחתכו מהעיצוב המאושר.</p><div class="ref">${ref}</div>
${body}${kit.bar}${kit.js}</body></html>`;
  fs.writeFileSync(OUT, html); console.log(OUT, Math.round(html.length / 1024) + ' KB', ICONS.length + ' icons');
}
