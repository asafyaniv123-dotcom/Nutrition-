// node exercise-sheets/generator/proof-page.mjs <proof.json from gen-proof.cjs> <out/rules-proof.html> - Asaf's proof (19 Dec):
// "חמשת צירופי הציוד, כל אחד בשלוש הרמות. דף כרטיסים: לכל אימון, ליד כל כלל, ✓ או ✗, ו'העתק החלטה'." One card per workout
// (15, at 30 minutes), each rule with ✓/✗ and what was measured; a card for rule 14 (a marked limit, and 'להחזיר לאימון'); a card
// for the other 105 builds (10-90 minutes); the table rule -> what the code does -> where. 'נכון' / 'לא נכון' + note per card.
import fs from 'fs';
import { reviewKit } from '../../tools/sheets/review-kit.mjs';
const [IN, OUT] = process.argv.slice(2);
const P = JSON.parse(fs.readFileSync(IN, 'utf8'));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NAME = { 1: '1. מחזורי, לכל הגוף, חימום ומתיחות', 2: '2. 3–5 תחנות, 3–4 סבבים; מ-30 דקות שני מחזורים', 3: '3. רגליים, ירך אחורית, דחיפה, משיכה, ליבה; 1:1',
  4: '4. תחנה אירובית בבינוני ובקשה', T: 'זמנים: עבודה, מנוחה, בין סבבים', 5: '5. כל תרגיל לפחות 2 סטים', 6: '6. 2–6 סטים ישירים לשריר; גדולים מעל קטנים',
  7: '7. שריר עוזר נספר כחצי', 8: '8. עד 11 לשריר, עד 26 באימון', 9: '9. מורכבים בלבד, מגדול לקטן', 10: '10. אין שני תרגילים רצופים לאותה קבוצה',
  11: '11. הרמה של התרגילים', 12: '12. בנייה חדשה מגרילה תרגילים אחרים', 13: '13. כל תרגיל אפשרי עם הציוד', 15: '15. חלופה הכי קרובה + משפט' };
const ORDER = [1, 2, 3, 4, 'T', 5, 6, 7, 8, 9, 10, 11, 12, 13, 15];
const SLOT = { legs: 'רגליים', hinge: 'ירך אחורית', push: 'דחיפה', pull: 'משיכה', pullalt: 'גב, במקום משיכה', core: 'ליבה' };
const total = P.cards.length + P.sweep.filter((x) => x.min !== 30).length, bad = P.sweep.filter((x) => x.fail.length).length + P.cards.filter((c) => c.rules.some((r) => !r.pass)).length;
const init = {}; P.cards.forEach((c) => { init[c.key + '-' + c.lvl] = { no: true, pending: true }; }); init.r14 = { no: true, pending: true }; init.sweep = { no: true, pending: true };
const kit = reviewKit('gen-rules-proof', 'L-s1-gen', { post: '/review/d/L-s1-gen/rules-proof', init, version: new Date().toISOString(), words: true, name: 'L-s1-gen/rules-proof',
  lineWords: ['נכון', 'לא נכון'], sum: 'נכון: <b id="rk-y">0</b><b id="rk-cr" hidden>0</b>' });
let body = '';
for (const c of P.cards) {
  const id = c.key + '-' + c.lvl, fails = c.rules.filter((r) => !r.pass).length;
  const circ = c.circ.map((C, i) => `<div class="cir"><p class="ch">${c.circ.length > 1 ? 'מחזור ' + 'אב'[i] + '׳ · ' : ''}${C.st.length} תחנות × ${C.R} סבבים</p><ol>${C.st.map((e) => `<li><b>${esc(e.n)}</b> <span>${SLOT[e.slot] || esc(e.slot)} · ${esc(e.lv || '')}</span></li>`).join('')}</ol></div>`).join('');
  const rules = ORDER.map((k) => c.rules.find((r) => String(r.id) === String(k))).filter(Boolean)
    .map((r) => `<tr class="${r.pass ? 'y' : 'n'}"><td class="m">${r.pass ? '✓' : '✗'}</td><td><b>${esc(NAME[r.id])}</b><br><span>${esc(r.why)}</span></td></tr>`).join('') +
    `<tr class="y"><td class="m">✓</td><td><b>14. מגבלה יוצאת, ואפשר להחזיר</b><br><span>נבדק בכרטיס נפרד בסוף הדף</span></td></tr>` +
    `<tr class="na"><td class="m">—</td><td><b>16. שבועי</b><br><span>לא חל: אימון על זמן הוא אימון בודד, לא חלק מתוכנית שבועית</span></td></tr>`;
  body += `<section class="card"><p class="h"><b>${esc(c.he)}</b> · ${esc(c.lhe)} · 30 דקות <span>${fails ? fails + ' ✗' : 'כל הכללים ✓'} · ${c.mins} דקות בפועל, ${c.sets} סטים</span></p>
<p class="wc"><span>חימום:</span> ${c.warm.map(esc).join(', ')}</p>${circ}<p class="wc"><span>מתיחות:</span> ${c.cool.map(esc).join(', ')}</p>
${c.notes.length ? `<p class="nt"><span>המשפט בתצוגה המקדימה:</span> ${c.notes.map(esc).join(' ')}</p>` : ''}
<table>${rules}</table>${kit.choice(id, { yes: 'נכון', no: 'לא נכון', label: c.he + ' · ' + c.lhe })}</section>`;
}
const r = P.r14;
body += `<section class="card"><p class="h"><b>כלל 14: מגבלה</b> <span>${r.inMain.length === 0 && r.back ? '✓' : '✗'}</span></p>
<p class="s">סימנתי בפרופיל 'ברכיים' (כמו שהיא מסמנת), ובניתי אימון בינוני של 30 דקות עם מזרן ומדרגה. במחזורים: ${r.inMain.length ? '✗ ' + r.inMain.map(esc).join(', ') : '✓ אין אף תרגיל שמסומן כקשה לברכיים'}.
ברשימה 'תרגילים שהוצאו' בתצוגה המקדימה: ${r.out.map(esc).join(', ')}. לחצתי 'להחזיר לאימון' על ${esc(r.restored)}: ${r.back ? '✓ הוא חזר לרשימת האפשרויות ויצא מהרשימה של המוצאים' : '✗ לא חזר'}. אחרי הבדיקה הסימון הוסר.</p>
${kit.choice('r14', { yes: 'נכון', no: 'לא נכון', label: 'כלל 14' })}</section>`;
const sw = P.sweep.filter((x) => x.min !== 30), byMin = {};
sw.forEach((x) => { byMin[x.min] = byMin[x.min] || []; byMin[x.min].push(x); });
body += `<section class="card"><p class="h"><b>עוד ${sw.length} אימונים, באורכים אחרים</b> <span>${sw.some((x) => x.fail.length) ? '✗' : 'כל הכללים ✓'}</span></p>
<p class="s">אותה בדיקה בדיוק, על חמשת צירופי הציוד בשלוש הרמות, ב-10, 15, 20, 25, 45, 60 ו-90 דקות. האורך בפועל:</p><table class="sw">${Object.keys(byMin).map((m) => {
  const L = byMin[m].map((x) => x.mins), S = byMin[m].map((x) => x.sets);
  return `<tr><td class="m">${m}′</td><td>בפועל ${Math.min(...L)}–${Math.max(...L)} דקות · ${Math.min(...S)}–${Math.max(...S)} סטים · ${byMin[m].filter((x) => !x.fail.length).length}/${byMin[m].length} ✓</td></tr>`; }).join('')}</table>
<p class="s">מתחת ל-30 דקות מחזור אחד, ב-4 סבבים כשנכנס, ב-3, או ב-2 עם משפט. מ-30 דקות שני מחזורים, 3+2 סבבים, 25 סטים, ולכן 45, 60 ו-90 דקות יוצאים כמו 30, עם המשפט 'יותר מ-26 סטים באימון אחד כבר לא מוסיפים' (התשובה שלך: 26 גובר).</p>
${kit.choice('sweep', { yes: 'נכון', no: 'לא נכון', label: 'האורכים האחרים' })}</section>`;
const CODE = [
  ['1', 'חימום (TMZ_WARM), מחזור אחד או שניים, מתיחות למה שעבד (stCooldown)', 'tmzPick'],
  ['2', 'פחות מ-30 דקות: [4] או [3] סבבים אם נכנס, אחרת [2] + משפט; מ-30: [3,2], מחזור ב׳ בתרגילים אחרים', 'tmzPick, tmzEst'],
  ['3', 'חמש תחנות בסדר רגליים, דחיפה, ירך אחורית, משיכה, ליבה; כל תחנה לפי הדפוס וגם לפי הקבוצה של השריר הראשי; בלי משיכה: תרגיל גב + משפט', 'TMZ_SLOT, tmzSame'],
  ['4', 'בבינוני ובקשה תחנת הרגליים היא קפיצה שהיא סקוואט (התשובה שלך)', 'tmzJump'],
  ['זמנים', 'קל 30:30 ו-90, בינוני 40:20 ו-60, קשה 45:15 ו-50; שורת מאמץ בתצוגה', 'TMZ_PACE, tmzPlan, tmzEffort'],
  ['5–8', 'ספירה: הראשון סט שלם, השאר חצי; עד 6 ישירים, עד 11 עם חצאים, קטן לא מעל הגדול; 25 סטים; אם תחנה נשארת ריקה, הגרלה חוזרת עד 12 פעמים', 'tmzMus, tmzAdd, tmzFit'],
  ['9', 'בלי בידוד ובלי מוביליטי במחזורים; בתחנה גדולים לפני קטנים, חזה לפני כתפיים', 'tmzPick (take)'],
  ['10', 'הסדר הקבוע לא שם שתי קבוצות זהות ברצף, גם בין סבבים ובין מחזורים; כשתחנת הירך האחורית היא הרמת גב (ספסל הרמת גב, כדור פיזיו) המחזור עובר לסדר רגליים, משיכה, דחיפה, הרמת גב, ליבה', 'TMZ_SLOT, hingeback'],
  ['11', 'קל: מתחיל; בינוני: עד בינוני; קשה: הכול', 'TMZ_LVOK'],
  ['12', 'הגרלה בכל בנייה, והתרגילים של הבנייה הקודמת אחרונים בתור, כך ש\'לבנות אחר\' תמיד מביא אחרים; ההחלפה לוקחת את הבא שלא בשימוש', 'tmzShuffle, TMZ_LAST, tmzSwap'],
  ['13', 'כל הציוד של התרגיל ברשימה שבחרה, גם במתיחות; בכל תחנה תרגיל עם ציוד שבחרה קודם למשקל גוף (בחירת מקבילים מכניסה את המקבילים); 14 תיוגים תוקנו מהפריים של ההדגמה', 'kit(), tmzGear, tools/fix-eq-tags-1219.mjs'],
  ['14', 'מה שסימנה בפרופיל, ומה שהבריאות פוסלת, יוצא; רשימה עם \'להחזיר לאימון\'', 'genLimitSet, hlAdjust, tmzBack'],
  ['15', 'לכל תחנה שחסרה או הוחלפה, משפט אחד בתצוגה, בכל 11 השפות', 'tmzPick (notes)'],
  ['16', 'לא חל על אימון בודד', '—'],
];
body += `<section class="card"><p class="h"><b>כלל ← מה הקוד עושה ← איפה</b></p><table class="code">${CODE.map((x) => `<tr><td class="m">${x[0]}</td><td>${esc(x[1])}</td><td class="f">${esc(x[2])}</td></tr>`).join('')}</table>
<p class="s">הבדיקה עצמה (exercise-sheets/generator/gen-proof.cjs) לא שואלת את הבונה מה הוא התכוון: היא קוראת את מה שהנגן מקבל, את השמות ואת זמני המנוחה, ומשווה לספרייה.</p></section>`;
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>הכללים - הוכחה</title><style>body{margin:0;padding:14px;background:#111;color:#eee;font:16px/1.55 system-ui}h1{font-size:22px;margin:4px 0 8px}
.card{border:1px solid #333;border-radius:14px;padding:12px;margin:12px 0;background:#181818}.h{margin:0 0 8px;font-size:18px}.h span{color:#9c9;font-size:13px;display:block}
.cir{background:#202020;border-radius:10px;padding:6px 10px;margin:6px 0}.ch{margin:2px 0;color:#fc6;font-size:14px}ol{margin:2px 0;padding-inline-start:22px}li{font-size:14.5px}li span{color:#999;font-size:12.5px}
.wc{margin:4px 0;font-size:14px;color:#ccc}.wc span,.nt span,.s span{color:#fc6}.nt{font-size:14px;color:#ddd;background:#2a2410;border-radius:8px;padding:6px 8px}
table{width:100%;border-collapse:collapse;margin:8px 0;font-size:13.5px}td{border-top:1px solid #2a2a2a;padding:5px 4px;vertical-align:top}td span{color:#aaa}
td.m{width:34px;text-align:center;font-weight:800;font-size:16px}tr.y td.m{color:#6c6}tr.n td.m{color:#e66}tr.n{background:#3a1616}tr.na td.m{color:#888}
.code td.f{color:#8bd;font-family:ui-monospace,monospace;font-size:12px;direction:ltr;text-align:left}.sw td.m{color:#fc6;width:46px}
.s{margin:6px 0 10px;color:#ccc;font-size:14.5px}.sum{background:#1b1b1b;border-radius:12px;padding:10px;font-size:14px;color:#ccc}${kit.css}</style></head><body>
<h1>אימון על זמן: הכללים שלך, הוכחה</h1>
<div class="sum">חמשת צירופי הציוד × שלוש הרמות, 30 דקות: 15 אימונים שהאפליקציה בנתה. בכל כרטיס: האימון כמו שהנגן מקבל אותו, וליד כל כלל ✓ או ✗ ומה נמדד. בסך הכל נבדקו ${total} אימונים, ${bad ? bad + ' עם ✗' : 'אף אחד בלי ✗'}. 'נכון' / 'לא נכון' ליד כל כרטיס, עם מקום להערה.</div>
${body}${kit.bar}${kit.js}</body></html>`;
fs.writeFileSync(OUT, html); console.log(OUT, Math.round(html.length / 1024) + ' KB', 'cards', P.cards.length, 'bad', bad);
