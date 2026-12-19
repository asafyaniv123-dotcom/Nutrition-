// node exercise-sheets/generator/icons-result-page.mjs <out/icons-result.html> - the six icons he asked for (19 Dec, 13:17), produced on
// Higgsfield (nano_banana_3, 0.75 credits each, ref = eight of the existing icons), cut to the picker's frame by icon-cut.cjs.
// Each card: the new icon as a picker tile beside three existing tiles, my check against the set, 'להכניס ל-dev' / 'לא' + note, 'העתק החלטה'.
import fs from 'fs';
import { reviewKit } from '../../tools/sheets/review-kit.mjs';
const OUT = process.argv[2];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const b64 = (f) => 'data:image/webp;base64,' + fs.readFileSync(f).toString('base64');
export const ICONS = [
  { id: 'miniband', he: 'מיני-בנד', job: 'ca2d9ddf', near: ['band', 'ring', 'mat'], chk: 'החומר, האור והזווית כמו בסט. שים לב: הצורה קרובה מאוד לאייקון של הגומייה (השני מימין בשורה). ההבדל הוא שהרצועה עבה וקצרה יותר. בגודל של הבורר אפשר להתבלבל ביניהם.' },
  { id: 'sliders', he: 'סליידרים', job: 'eb0b5f9d', near: ['sball', 'mball', 'ring'], chk: 'עובר: שתי דסקיות חרסינה, אותו חומר ואור. ברור שזה זוג.' },
  { id: 'chair', he: 'כיסא', job: '7418bb37', near: ['bench', 'step', 'mat'], chk: 'עובר: אותו חומר, אותן רגליים מעוגלות כמו בספסל. הכיסא גבוה ולכן נראה קצת קטן יותר מהאחרים.' },
  { id: 'bosu', he: 'BOSU', job: '5f1c1e2c', near: ['ball', 'sball', 'step'], chk: 'עובר: חצי כדור על בסיס, עם הפסים של כדור הפיזיו מהסט.' },
  { id: 'dips', he: 'מקבילים', job: '867cfbc7', near: ['pullup', 'bench', 'bar'], chk: 'החומר והאור כמו בסט. שים לב: יצאו מקבילים נמוכים (פרלטס, לשכיבות סמיכה ולפלאנק), לא מעמד מקבילים גבוה. לתרגילי המקבילים בספרייה (x22, x117) צריך מעמד גבוה.' },
  { id: 'hyper', he: 'ספסל פשיטת גב', job: 'bb4b88bc', near: ['bench', 'step', 'trx'], chk: 'עובר: ספסל 45 מעלות עם כרית ומחזיק קרסוליים, באותו חומר. הרקע בתמונה המקורית מעט כהה יותר, ותיקנתי את הגוון לרקע של הסט.' },
];
const LBL = { band: 'גומייה', ring: 'טבעת פילאטיס', mat: 'מזרן', sball: 'כדור קטן', mball: 'כדור כוח', bench: 'ספסל', step: 'מדרגה', ball: 'כדור פילאטיס', pullup: 'מתח', bar: 'מוט', trx: 'רצועות TRX' };
if (OUT) {
  const init = {}; for (const r of ICONS) init[r.id] = { no: true, pending: true };
  const kit = reviewKit('gen-icons-result', 'L-s1-gen', { post: '/review/d/L-s1-gen/icons-result', init, version: new Date().toISOString(), words: true, name: 'L-s1-gen/icons-result',
    lineWords: ['להכניס ל-dev', 'לא'], sum: 'להכניס: <b id="rk-y">0</b><b id="rk-cr" hidden>0</b>' });
  const tile = (src, name, isNew) => `<div class="t${isNew ? ' new' : ''}"><img src="${src}" alt=""><b>${esc(name)}</b><i></i></div>`;
  let body = '';
  for (const r of ICONS) body += `<section class="card"><p class="h"><b>${esc(r.he)}</b> <span>החדש מסומן במסגרת</span></p>
<div class="row">${tile(b64('exercise-sheets/generator/icons/' + r.id + '.webp'), r.he, true)}${r.near.map((k) => tile(b64('assets/fit/eq/' + k + '.webp'), LBL[k])).join('')}</div>
<div class="big"><img src="${b64('exercise-sheets/generator/icons/' + r.id + '.webp')}" alt=""></div>
<p class="s"><span>הבדיקה שלי מול הסט:</span> ${esc(r.chk)}</p>
${kit.choice(r.id, { yes: 'להכניס ל-dev', no: 'לא', label: r.id + ' ' + r.he })}</section>`;
  const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>האייקונים החדשים</title><style>body{margin:0;padding:14px;background:#111;color:#eee;font:16px/1.55 system-ui}h1{font-size:22px;margin:4px 0 8px}
.card{border:1px solid #333;border-radius:14px;padding:12px;margin:12px 0;background:#181818}.h{margin:0 0 8px;font-size:18px}.h span{color:#999;font-size:13px}
.row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;background:#e9e7e3;border-radius:16px;padding:12px}
.t{border-radius:18px;padding:8px 4px 9px;display:flex;flex-direction:column;align-items:center;gap:3px;background:#e9e7e3;box-shadow:-4px -4px 9px rgba(255,255,255,.95),5px 5px 11px rgba(176,168,156,.44)}
.t.new{outline:2px solid #f2a93b;outline-offset:2px}
.t img{display:block;width:100%;max-width:84px;aspect-ratio:140/78;object-fit:contain;-webkit-mask-image:radial-gradient(ellipse 60% 62% at 50% 50%,#000 62%,transparent 100%);mask-image:radial-gradient(ellipse 60% 62% at 50% 50%,#000 62%,transparent 100%)}
.t b{font-size:12px;font-weight:800;color:#3d3832;line-height:1.2;text-align:center;min-height:2.4em;display:flex;align-items:center}.t i{width:7px;height:7px;border-radius:50%;background:rgba(176,168,156,.6)}
.big{background:#e9e7e3;border-radius:12px;margin:10px 0;text-align:center}.big img{width:100%;max-width:420px}
.s{margin:6px 0 10px;color:#ccc;font-size:14.5px}.s span{color:#fc6}.sum{background:#1b1b1b;border-radius:12px;padding:10px;font-size:14px;color:#ccc}${kit.css}</style></head><body>
<h1>האייקונים החדשים לבחירת הציוד</h1>
<div class="sum">הופקו שישה, 0.75 קרדיט לאייקון (בדקתי מחיר לפני, 4.5 בסך הכל), כל אחד עם 8 אייקונים מהסט כרפרנס. בכל כרטיס: החדש כמו שהוא ייראה בבורר, ליד שלושה קיימים, והבדיקה שלי מול הסט. 'להכניס ל-dev' מכניס את האייקון. ב-BOSU ובמקבילים זה גם מוסיף כפתור חדש בבחירת הציוד, עם שם בכל 11 השפות. אייקון שתסמן 'לא' לא יופק מחדש בלי לחיצה שלך. לא סימנתי מראש כלום.</div>
${body}${kit.bar}${kit.js}</body></html>`;
  fs.writeFileSync(OUT, html); console.log(OUT, Math.round(html.length / 1024) + ' KB');
}
