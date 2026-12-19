// node exercise-sheets/generator/rules-page.mjs <out.html> - THE RULES the timed-workout generator will follow, one line each in plain
//   Hebrew beside its source, for Asaf to mark 'נכון' / 'לא נכון' before any code changes (Asaf, 19 Dec: "לפני שמשנים קוד: לבנות לי
//   דף עם רשימת הכללים שאתה עומד לממש... ככה אוודא שהכללים הם שלי"). The source is his GoodNotes notebook, read in full into
//   docs/fitness-catalogue.md (pages 135-148), and the research note research_notes/שילוב כוח וספורט בשבוע/strength_dose.md; a rule
//   the app follows today with no source in either is marked as the app's own, so he can strike it. Nothing is preselected.
import fs from 'fs';
import { reviewKit } from '../../tools/sheets/review-kit.mjs';
const OUT = process.argv[2];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NB = 'המחברת שלך', RS = 'מחקר הסטים (strength_dose.md)', APP = 'האפליקציה היום, בלי מקור במחברת';
export const RULES = [
  { id: 'r1', g: 'מבנה', t: 'אימון על זמן הוא אימון מחזורי: 3 עד 5 תחנות במחזור, עבודה לפי זמן ולא לפי חזרות, ו-3 עד 4 מחזורים.', src: NB + ', עמ׳ 141 (שיטות אימון)' },
  { id: 'r2', g: 'מבנה', t: 'מעבר מהיר בין התחנות, מנוחה קצרה בתוך המחזור.', src: NB + ', עמ׳ 141' },
  { id: 'r3', g: 'מבנה', t: 'אימון על זמן הוא אימון לכל הגוף (Full Body), כמו שמתאים למתחילים ולמי שמתאמן 2–3 פעמים בשבוע.', src: NB + ', עמ׳ 140' },
  { id: 'r4', g: 'סטים', t: 'כל תרגיל נעשה לפחות פעמיים, כלומר לפחות 2 סטים מכל תרגיל.', src: NB + ', עמ׳ 138' },
  { id: 'r5', g: 'סטים', t: 'באימון לכל הגוף: 2 עד 6 סטים לכל קבוצת שריר באימון אחד.', src: NB + ', עמ׳ 140' },
  { id: 'r6', g: 'סטים', t: 'עד 26 סטים בסך הכל באימון אחד.', src: NB + ', עמ׳ 140' },
  { id: 'r7', g: 'איפה המאמץ', t: 'קבוצות שריר גדולות (רגליים, גב, חזה) מקבלות יותר סטים מקבוצות קטנות (כתפיים, ידיים, שוקיים).', src: NB + ', עמ׳ 138' },
  { id: 'r8', g: 'איפה המאמץ', t: 'סדר התרגילים: מהקבוצות הגדולות לקטנות.', src: NB + ', עמ׳ 138, 140' },
  { id: 'r9', g: 'איפה המאמץ', t: 'דגש על תרגילים מורכבים (כמה מפרקים), ומבודדים רק כתוספת.', src: NB + ', עמ׳ 140' },
  { id: 'r10', g: 'איפה המאמץ', t: 'שני תרגילים רצופים לא עובדים על אותה קבוצת שריר (כמו בסופר-סט: קבוצות שונות בלי מנוחה ביניהן).', src: NB + ', עמ׳ 141 (Super Set)' },
  { id: 'r11', g: 'קושי', t: 'הקושי לפי רמה: קל = מאמץ 4–6 מתוך 10, בינוני = 6–8, קשה = 8–10.', src: NB + ', עמ׳ 137, 139 (RPE)' },
  { id: 'r12', g: 'קושי', t: 'מנוחה קצרה מכוונת לסיבולת שרירית, וזה מה שאימון על זמן נותן. מנוחה של דקה וחצי עד 2 היא להיפרטרופיה, ולא באימון הזה.', src: NB + ', עמ׳ 139' },
  { id: 'r13', g: 'קושי', t: 'רמה קלה בוחרת רק תרגילים למתחילים; רמה קשה רשאית גם למתקדמים.', src: NB + ', עמ׳ 135 (הדרגתיות) + ' + APP },
  { id: 'r14', g: 'מבנה', t: 'במחזור יש לפחות תחנה אירובית אחת, כדי שהדופק יישאר גבוה (כשבחרת רמה בינונית או קשה).', src: NB + ', עמ׳ 141 (מחזורי עם תחנה אירובית)' },
  { id: 'r15', g: 'גיוון', t: '"לבנות אחר" מגריל תרגילים אחרים לאותו מבנה, כי הגוף מפסיק להגיב לאותו גירוי.', src: NB + ', עמ׳ 135 (הסתגלות, גיוון)' },
  { id: 'r16', g: 'ספירה', t: 'סט של תרגיל שבו השריר רק עוזר (למשל יד אחורית בלחיצת חזה) נספר כחצי סט לאותו שריר.', src: RS },
  { id: 'r17', g: 'ספירה', t: 'יותר מ-11 סטים לשריר באימון אחד כמעט לא מוסיפים, ולכן אין טעם לרכז את כל האימון על שריר אחד.', src: RS },
  { id: 'r18', g: 'מבנה', t: 'חימום קצר בהתחלה ומתיחות בסוף, למה שעבד.', src: APP },
  { id: 'r19', g: 'בריאות', t: 'תרגיל שסימנת כמגבלה או ככאב לא נכנס לאימון.', src: APP + '. שים לב: לפי המחברת (עמ׳ 132) שואלים על כאב ורושמים, ולא מסננים תרגילים' },
  { id: 'r20', g: 'ציוד', t: 'כל תרגיל באימון אפשרי עם הציוד שבחרת. אם כלל מהרשימה לא מתקיים בציוד הזה, נבחרת החלופה הכי קרובה, ומשפט אחד במסך התצוגה המקדימה אומר מה השתנה.', src: 'ההוראה שלך, 19.12' },
];
if (OUT) {
  const init = {}; for (const r of RULES) init[r.id] = { no: true, pending: true };
  const kit = reviewKit('gen-rules', 'L-s1-gen', { post: '/review/d/L-s1-gen/rules', init, version: new Date().toISOString(), words: true, name: 'L-s1-gen/rules',
    lineWords: ['נכון', 'לא נכון'], sum: 'נכון: <b id="rk-y">0</b><b id="rk-cr" hidden>0</b>' });
  let g = '', body = '';
  for (const r of RULES) { if (r.g !== g) { g = r.g; body += `<h2>${esc(g)}</h2>`; }
    body += `<section class="card" id="c-${r.id}"><p class="t"><span class="n">${r.id.slice(1)}.</span> ${esc(r.t)}</p><p class="s">מקור: ${esc(r.src)}</p>
${kit.choice(r.id, { yes: 'נכון', no: 'לא נכון', label: r.id + ' ' + r.t.slice(0, 60) })}</section>`; }
  const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>הכללים של מחולל האימון על זמן</title><style>body{margin:0;padding:14px;background:#111;color:#eee;font:16px/1.55 system-ui}h1{font-size:22px;margin:4px 0 8px}
h2{font-size:17px;color:#fc6;margin:22px 0 4px}.card{border:1px solid #333;border-radius:14px;padding:12px;margin:10px 0;background:#181818}.t{margin:0 0 6px;font-size:17px}
.n{color:#999}.s{margin:0 0 10px;color:#aaa;font-size:13.5px}.sum{background:#1b1b1b;border-radius:12px;padding:10px;font-size:14px;color:#ccc}${kit.css}</style></head><body>
<h1>הכללים שהמחולל יבנה לפיהם</h1>
<div class="sum">לפני שאני משנה קוד: כל כלל בשורה, ולידו המקור. המקור העיקרי הוא המחברת שלך (GoodNotes, "אימון התנגדות"), שקראנו במלואה באוקטובר. היא שמורה ב-docs/fitness-catalogue.md, וכללי בניית התוכנית בה הם בעמודים 135–148. כלל בלי מקור במחברת מסומן "האפליקציה היום", כדי שתוכל לפסול אותו. לא סימנתי מראש כלום. לכל כלל: 'נכון' או 'לא נכון', ובתיבה אפשר לתקן את הניסוח.</div>
${body}${kit.bar}${kit.js}</body></html>`;
  fs.writeFileSync(OUT, html); console.log(OUT, Math.round(html.length / 1024) + ' KB', RULES.length + ' rules');
}
