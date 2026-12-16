// node exercise-sheets/workouts/phone-check.mjs -> phone-check.html: ONE phone check for everything waiting in dev (Asaf, 16 Dec; the
//   four-workout page of 15 Dec, grown): at the top, what a release would carry into stable, one line per workout - read from
//   stable/ and dev/ (is the workout in stable's workouts.json, how many of its exercises stable's library lacks, how many of its
//   demos stable's EX_DEMO lacks), so it says what the files say. Then the six workouts (how to reach each, its parts from
//   data/workouts.json, its length, what to look at), the player checks of 15-16 Dec, and the loops in one line - from
//   tools/sheets/seam-scan.py over every demo the six use. A box per item (tools/sheets/review-kit.mjs) and "copy decisions".
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
import {reviewKit} from '../../tools/sheets/review-kit.mjs';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const W = JSON.parse(fs.readFileSync(path.join(D,'../../data/workouts.json'),'utf8')).workouts;
const HE = { warm:'חימום', main:'אימון', end:'סיום', cool:'שחרור' };
const plan = (w) => { const t = w.timed, p = [];
  if (t.warm) p.push(['warm', t.warm.ex.length, t.warm.work, t.warm.rest]);
  p.push(['main', t.blocks.reduce((a,b)=>a+b.rounds*b.ex.length,0), t.work, t.rest]);
  if (t.end) p.push(['end', t.end.ex.length, t.end.work, t.end.rest]);
  if (t.cool) p.push(['cool', t.cool.ex.length, t.cool.work, t.cool.rest]);
  return p; };
const NOTE = {
  'w-3guGRzS1oLA': 'אימון ארוך, חלק אחד, בלי כותרות חלקים. כמה החזקות מוצגות כתמונה עומדת, וזה מכוון.',
  'w-AnYl6Nk9GOA': 'רצף בלי מנוחה (30 שניות עבודה, 0 מנוחה), חלק אחד, בלי כותרות חלקים.',
  'w-M0nREQKiAdo': 'ארבעה חלקים, כל אחד עם כותרת ברשימה: חימום, אימון, סיום, שחרור. בנגן החימום מגיע ראשון, בקצב שלו (30/0), ואז העיקרי (45/15).',
  'w-fJQmoPKvjTg': 'זוג משקולות ומזרן: חמישה בלוקים של שלושה תרגילים, כל בלוק פעמיים, ופיניש קצר בסוף. 40 שניות עבודה ו-20 מנוחה.',
  'w-VCcar3MA07w': 'קטלבל אחד: כל תרגיל ואחריו סווינג, 30/0 בלי מנוחה. הלאנג׳ (x476) עוד בלי הדגמה, ולכן במסגרת שלו כתוב "אין עדיין הדגמה לתרגיל הזה". זה המצב הנכון, לא באג.',
  'w-vJCex3OdKtE': 'שני חלקים עם כותרת: אימון ושחרור (x297, מתיחה בישיבה מפוסקת). 2 ו-3 הן החזקות, ומוצגות כתמונה עומדת. כל צד בנפרד, ופולס מופיע אחרי התרגיל שלו עם אותה הדגמה.',
};
const kit = reviewKit('phone-check-16dec', 'dev', { post: '/review/d/dev/phone-check', version: 'srv1' });   // on the review server (16 Dec)
const ORDER = ['w-3guGRzS1oLA','w-AnYl6Nk9GOA','w-M0nREQKiAdo','w-vJCex3OdKtE','w-fJQmoPKvjTg','w-VCcar3MA07w'];
// what a release carries, per workout: read from the two trees, not remembered
const R0 = path.join(D,'../..'), rd = (p) => fs.readFileSync(path.join(R0,p),'utf8');
const SW = new Set(JSON.parse(rd('stable/data/workouts.json')).workouts.map((w) => w.id));
const SE = new Set(JSON.parse(rd('stable/data/exercises-core.json')).exercises.map((e) => e.id));
const dem = (t) => new Set([...t.match(/var EX_DEMO=\{[^}]*\}/)[0].matchAll(/(x\d+):/g)].map((m) => m[1]));
const SD = dem(rd('index.html')), DD = dem(rd('dev/index.html'));
const uniq = (t) => [...new Set([...(t.warm?t.warm.ex:[]), ...t.blocks.flatMap((b)=>b.ex), ...(t.end?t.end.ex:[]), ...(t.cool?t.cool.ex:[])])];
let top = '';
for (const id of ORDER) {
  const w = W.find((x) => x.id === id), u = uniq(w.timed), ne = u.filter((x) => !SE.has(x)).length, nd = u.filter((x) => DD.has(x) && !SD.has(x)).length;
  top += `<li><b>${w.t.he}</b>: ${SW.has(id) ? 'כבר ביציב' : 'אימון חדש ליציב'}, ${ne ? ne + ' תרגילים חדשים לספרייה' : 'בלי תרגילים חדשים'}${nd ? ', ' + nd + ' הדגמות חדשות' : ', ההדגמות כבר ביציב'}.</li>`;
}
top += '<li><b>הנגן</b> (לכל האימונים' + (rd('index.html').includes('gt-sk') ? ', <b>כבר ביציב</b>: שוחרר עם תיקון הצלילים, 16.12 15:21' : '') + '): חימום ושחרור כחלקים, הקודם · עצור · הבא, חלון "בהמשך" ב-10 השניות האחרונות, פס שיורד חלק, × במצב הקטן, ו"אין עדיין הדגמה" לתרגיל בלי הדגמה.</li>';
// the loops, measured: tools/sheets/seam-scan.py over every demo the six workouts use
const by = {}; const OF = eval('(' + rd('dev/index.html').match(/var EX_DEMO_OF=(\{[^}]*\})/)[1] + ')');
for (const id of ORDER) for (const x of uniq(W.find((w) => w.id === id).timed)) { const d = DD.has(x) ? x : (OF[x] && DD.has(OF[x]) ? OF[x] : null); if (d) (by[d] = by[d] || []).push(id); }
// kept in exercise-sheets/workouts/seams.json, so a rebuild measures only loops it has not measured (all 127 take over ten minutes);
// delete a file's entry - or the file - to measure again after a loop changes
const SJ = path.join(D, 'seams.json'), SEAM0 = fs.existsSync(SJ) ? JSON.parse(fs.readFileSync(SJ,'utf8')) : {};
const todo = Object.keys(by).filter((x) => !SEAM0[x+'.mp4']), TJ = path.join(process.env.TEMP, 'phone-check-seams-new.json');
if (todo.length) { execFileSync(path.join(process.env.TEMP,'rbg/Scripts/python.exe'), ['-I', path.join(R0,'tools/sheets/seam-scan.py'), TJ, ...todo.map((x) => path.join(R0,'assets/exdemo',x+'.mp4'))], {stdio:'ignore'});
  Object.assign(SEAM0, JSON.parse(fs.readFileSync(TJ,'utf8'))); fs.writeFileSync(SJ, JSON.stringify(SEAM0, null, 1)); }
const SEAM = Object.fromEntries(Object.keys(by).map((x) => [x+'.mp4', SEAM0[x+'.mp4']])), J = Object.entries(SEAM).filter(([,o]) => o.flag.startsWith('jump')).map(([f]) => f.replace('.mp4',''));
const jw = ORDER.map((id) => [W.find((w)=>w.id===id).t.he, J.filter((x) => by[x].includes(id)).length]).filter(([,n]) => n).map(([t,n]) => t + ' ' + n).join(', ');
const start = Object.values(SEAM).filter((o) => o.start).length, audio = Object.values(SEAM).filter((o) => o.audio).length;
const LOOPS = `נמדדו ${Object.keys(SEAM).length} לולאות: ל-${J.length} יש קפיצה בתפר (${jw}), השאר חלקות או תמונה עומדת. תוקן קודם: פלג גוף עליון (13.12) ו-BOSU/גוף מלא עם גומייה (קצב, 15.12), וב-16.12 הוחלפו 9 שסימנת (x407 x423 x426 x454 x462 x392 x393 x395, ו-x192 כתמונה עומדת); x391 ו-x427 נשארו כמו שהם. בקבצים אין מה שעוצר את הנגן באייפון בתפר (זמן התחלה ${start ? 'לא 0 ב-' + start : '0 בכולם'}, ${audio ? 'קול ב-' + audio : 'בלי קול'}). ${J.length ? `עדיין עם קפיצה: ה-${J.length} האלה, לפי ההחלטה שלך. ` : ''}פתוח: הבדיקה באייפון עצמו, שאני לא יכול להריץ מכאן.`;
const JL = J.map((x) => `${x} ×${SEAM[x+'.mp4'].ratio}`).join(' · ');
let body = '';
for (const id of ORDER) {
  const w = W.find((x) => x.id === id), p = plan(w);
  const sec = p.reduce((a,[,n,wk,r]) => a + n*(wk+r), 0);
  const parts = p.map(([k,n,wk,r]) => `<li><b>${HE[k]}</b>: ${n} מרווחים, ${wk} שניות עבודה ו-${r} מנוחה</li>`).join('');
  body += `<section><h2>${w.t.he}</h2><div class="src">${id.slice(2)} · כ-${Math.round(sec/60)} דקות</div>
<p><b>איך מגיעים:</b> אפליקציית DEV ← כושר ← "להתחיל" ← "מאגר האימונים" ← "${w.t.he}" ← "להתחיל את האימון".</p>
<p><b>מה אמור להיות:</b></p><ul>${parts}</ul><p class="note">${NOTE[id]}</p>
<p><b>מה לבדוק:</b></p><ol>
<li>ברשימה לפני ההתחלה: לכל שורה יש הדגמה שזזה, וכל הדגמה מתנגנת.</li>
<li>הסדר והזמנים: כמו למעלה. השעון סופר את זמן העבודה ואת המנוחה הנכונים, ועובר לבד לתרגיל הבא.</li>
<li>${p.length > 1 ? 'החלקים: הכותרות מופיעות ברשימה, והחימום (אם יש) והשחרור מגיעים במקומם ובקצב שלהם.' : 'אין חימום ושחרור באימון הזה, ולכן גם אין כותרות חלקים. אם מופיעה כותרת, זה באג.'}</li>
<li>הלולאות חלקות: אין קפיצה בסוף לולאה, אין חזרה כפולה, והקצב נראה טבעי.${J.some((x)=>by[x].includes(id)) ? ' במדידה יש קפיצה ב: ' + J.filter((x)=>by[x].includes(id)).join(', ') + '.' : ''}</li></ol>
${kit.box(id.slice(2), w.t.he)}</section>`;
}
fs.writeFileSync(path.join(D,'phone-check.html'), `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>בדיקה בטלפון - כל מה שמחכה ב-dev</title>
<style>body{font-family:system-ui,sans-serif;background:#111;color:#eee;padding:12px;line-height:1.55;max-width:760px;margin:auto}h2{font-size:18px;margin:26px 0 2px}.src{color:#999;font-size:13px}ul,ol{padding-inline-start:20px;margin:4px 0}.note{color:#f5c26b}.top{background:#1b1b1b;border:1px solid #444;border-radius:12px;padding:10px 12px}.top li{margin:4px 0}section{border-top:1px solid #333;padding-top:6px}${kit.css}</style>
<h1 style="font-size:20px">בדיקה בטלפון: כל מה שמחכה ב-dev</h1>
<div class="top"><b>בשחרור ייכנס ליציב</b> (שום דבר מזה לא ביציב היום; השחרור מחכה לך):<ul>${top}</ul></div>
<p>פותחים את אפליקציית <b>DEV</b> (האייקון השני, או https://asafyaniv123-dotcom.github.io/Nutrition-/dev/). אם אימון לא מופיע, יוצאים מהאפליקציה וחוזרים אליה: היא מושכת את הגרסה החדשה כשהיא חוזרת לחזית. לכל פריט ✅ או ❌, ובסוף "העתק החלטות".</p>
<h2 style="font-size:20px;margin-top:30px">א. שישה אימונים</h2>
${body}
<section><h2 style="font-size:20px">ב. הנגן</h2><p>בכל אימון, אחרי "להתחיל את האימון":</p>
<h3>1. "אין עדיין הדגמה"</h3><p>ב"${W.find((w)=>w.id==='w-VCcar3MA07w').t.he}", המרווח השלישי (הלאנג׳ עם ההעברה מתחת לרגל): במסגרת כתוב "אין עדיין הדגמה לתרגיל הזה", בלי הסווינג שלפניו. במרווח הבא הסווינג חוזר ומתנגן.</p>${kit.box('P-nodemo','אין עדיין הדגמה')}
<h3>2. הקודם והבא</h3><p>"הבא" עובר לתחילת התרגיל הבא, ובמנוחה מדלג עליה. "הקודם" אחרי 3 שניות מתחיל את התרגיל מחדש, ובתוך 3 השניות הראשונות חוזר לתרגיל הקודם. "עצור" הופך ל"המשך".</p>${kit.box('P-skip','הקודם והבא')}
<h3>3. חלון "בהמשך"</h3><p>ב-10 השניות האחרונות של תרגיל (באורך 15 שניות לפחות) נכנס בפינת ההדגמה חלון קטן עם ההדגמה של התרגיל הבא. כשהבא מתחיל, החלון נעלם.</p>${kit.box('P-pip','חלון בהמשך')}
<h3>4. הפס החלק</h3><p>הפס הצהוב מתחת לשעון יורד ברצף, בלי קפיצה כל שנייה.</p>${kit.box('P-bar','הפס החלק')}
<h3>5. × במצב הקטן</h3><p>"הקטן" ואז "עצור" בפס הקטן: ליד "המשך" מופיע ×, ולחיצה עליו סוגרת. בזמן שהשעון רץ אין ×.</p>${kit.box('P-close','× במצב הקטן')}</section>
<h3>6. אותו נגן ביציב (באפליקציה הרגילה, לא dev)</h3><p>השחרור של 16.12 ב-15:21 (תיקון הצלילים, מסשן אחר) הכניס את הנגן החדש גם ליציב. ביציב אין עדיין אימונים על זמן מהספרייה, ולכן הדרך אליו: כושר ← אימון שמור ← כפתור השעון שלידו ("אימון על זמן") ← להתחיל. לבדוק: הקודם · עצור · הבא בעיגולים ו"סיום האימון" מתחת; חלון "בהמשך" ב-10 השניות האחרונות (בקצב של 15 שניות ומעלה); "הקטן" ואז "עצור" - ה-× סוגר; ותרגיל שאין לו הדגמה ביציב (למשל לחיצת חזה בשיפוע חיובי) אומר "אין עדיין הדגמה לתרגיל הזה" ולא מראה את הקודם. נבדק אצלי ביציב בעברית, אנגלית וערבית.</p>${kit.box('P-stable','הנגן ביציב')}
<section><h2 style="font-size:20px">ג. הלולאות</h2><p>${LOOPS}</p><p class="note" style="font-size:13px">${JL}</p>${kit.box('LOOPS','הלולאות')}</section>${kit.bar}${kit.js}</html>`);
console.log('ok');
