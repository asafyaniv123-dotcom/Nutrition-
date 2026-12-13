// node exercise-sheets/workouts/fJQmoPKvjTg/results.mjs - stage 5's results page (results.html), at the FINAL pace (Asaf,
//   13 Dec: relative to each clip - a sped-up clip at x1.6 of its sped pace, an untouched one at the source pace, a short one
//   slowed to ~3.1 s for the model returned exactly to the source pace). For every exercise: the source clip beside the
//   loop that goes into the app (tools/sheets/ve-final.py), with what it cost. Everything embedded. Run from the repo root.
import fs from 'node:fs';
const D = 'exercise-sheets/workouts/fJQmoPKvjTg/';
const b64 = (p) => fs.readFileSync(p).toString('base64');
const img = (p, cap) => `<figure><img src="data:image/jpeg;base64,${b64(p)}" style="width:100%;max-width:540px"><figcaption>${cap}</figcaption></figure>`;
const MODE = { dissolve: 'נסגרת: מעבר של 3 פריימים', cut: 'נסגרת: חיתוך חד', pingpong: 'קדימה ואחורה (תרגיל סימטרי)', bad: '<span class="bad">לא נסגרת יפה</span>' };
const vid = (p, cap, cls = '') => `<figure${cls}><video src="data:video/mp4;base64,${b64(p)}" autoplay loop muted playsinline></video><figcaption>${cap}</figcaption></figure>`;
const style = fs.readFileSync('exercise-sheets/wave1-1dec/make-review-refs.mjs', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  .replace('</style>', 'video{width:100%;max-width:400px;border-radius:10px;display:block}h3{margin-top:28px}td,th{padding:4px 8px;text-align:start;border-bottom:1px solid #444}.bad{color:#f88}</style>');
// key, title, credits, pace note, the check in one line
const R = JSON.parse(fs.readFileSync(D + 'results.json', 'utf8'));
let body = '', rows = '', sum = 0;
for (const r of R) {
  const dir = r.key === 'x364' ? 'exercise-sheets/x364/ve4/' : D + `ve/${r.key}/`;
  const src = r.key === 'x364' ? 'exercise-sheets/x364/ve3/orig.mp4' : D + `view/${r.key}.mp4`;
  sum += r.cr;
  const L = JSON.parse(fs.readFileSync(dir + 'loop.json', 'utf8'));
  rows += `<tr><td>${r.t}</td><td>${r.cr}</td><td>${r.pace}</td><td>${L.r}</td><td>${MODE[L.mode]}</td></tr>`;
  body += `<h3>${r.t}</h3><p>${r.check} <b>${r.cr} קרדיטים</b> (הערכה ${r.cr}). קצב: ${r.pace}.${r.shipped ? ' <b>כבר ב-dev וביציב.</b>' : ''}</p>
<p>הלולאה: ${MODE[L.mode]}. פריימים ${L.i}–${L.j} מתוך ${L.n}, ${L.len} ש'. ההפרש בחיבור: <b>${L.diff}%</b> מהצללית, <b>r = ${L.r}</b> (פי כמה מתנועה רגילה בין שני פריימים סמוכים).</p>
<div class="row">${vid(src, 'המקור')}${vid(dir + 'loop.mp4', 'הלולאה לאפליקציה, בקצב הסופי')}</div>
${img(dir + 'loop-join.jpg', 'החיבור: הפריים האחרון (משמאל) לצד הראשון (מימין)')}`;
}
const JW = D + 've/reverse-curl-alt/';
const JAW = `<h2>בדיקה: פה ולסת, על תרגיל אחד (כפיפה הפוכה)</h2>
<p>מקומי, בלי קרדיט (tools/sheets/ve-jaw.py). MediaPipe מוצא את הראש בכל פריים (83 מתוך 83), ואזור הלסת מוחלק בצבע הראש. קו המתאר והזוהר לא נוגעים. בלי כוונון ידני. 7.5 דקות מתוך 15. בהגדלה: לפני משמאל, אחרי מימין.</p>
<div class="row">${vid(JW + 'jaw-zoom.mp4', 'הראש בהגדלה: לפני | אחרי')}</div>
<div class="row">${vid(JW + 'loop.mp4', 'לפני')}${vid(JW + 'loop-jaw.mp4', 'אחרי')}</div>
<p>מה שנשאר: בפריים או שניים הסנטר מעט בהיר יותר מהראש סביבו. עד שתאשר, זה רק על התרגיל הזה.</p>`;
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>fJQmoPKvjTg - תוצרים</title>${style}</head><body>
<h1>fJQmoPKvjTg: התוצרים, בקצב הסופי</h1>
<p>כל לולאה כמו שתיכנס לאפליקציה: ריבוע 540, 20 פריימים לשנייה. המודל שומר על התזמון של הקטע וממלא את שאר הזמן המשולם בעמידה במקום, ולכן כל תוצאה נחתכה קודם לאורך הקטע שנשלח. הלולאה נסגרת בזוג הפריימים הכי דומה שיש ביניהם לפחות מחזור, ולא במעבר קבוע. כך אין דמות כפולה בחיבור.</p>
<table><tr><th>תרגיל</th><th>קרדיטים</th><th>קצב</th><th>r</th><th>לולאה</th></tr>${rows}<tr><td><b>סך הכול</b></td><td><b>${sum}</b></td><td></td><td></td><td></td></tr></table>
${JAW}
<h2>התרגילים</h2>
${body}
</body></html>`;
fs.writeFileSync(D + 'results.html', html);
console.log('ok', (html.length / 1e6).toFixed(1) + ' MB', R.length, 'exercises', sum, 'credits');
