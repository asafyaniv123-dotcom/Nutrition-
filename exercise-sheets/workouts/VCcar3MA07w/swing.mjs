// node exercise-sheets/workouts/VCcar3MA07w/swing.mjs [--read] - the small page: x167 Kettlebell Swing's demo beside the new
//   kettlebell swing of this video (Asaf, 16 Dec). If he picks the new one it REPLACES x167's demo - no second exercise. Untouched,
//   the old one stays. --read: his answer, under the standing rule (16 Dec) - from the server only, newer than this page's publish
//   time (w/swing.json), and only if he clicked (_by.click). Needs REVIEW_BASE and REVIEW_KEY in the environment (never in a file).
import fs from 'node:fs'; import path from 'node:path';
import { reviewKit } from '../../../tools/sheets/review-kit.mjs';
const ID = 'VCcar3MA07w', P = path.join(process.env.TEMP, 'yt-' + ID, 'w', 'swing'), B = process.env.REVIEW_BASE, K = process.env.REVIEW_KEY;
const ST = new URL('./w/swing.json', import.meta.url);
if (!B || !K) throw new Error('REVIEW_BASE / REVIEW_KEY');
if (process.argv.includes('--read')) {
  const st = JSON.parse(fs.readFileSync(ST, 'utf8'));
  const r = await fetch(`${B}/review/d/${ID}/swing`, { headers: { Authorization: 'Bearer ' + K } });
  if (r.status === 404) { console.log('no answer yet'); process.exit(0); }
  const j = await r.json(), D = j.decisions || {};
  if (!(j.at > st.at)) { console.log('saved answer', j.at, 'is older than the page', st.at, '- waiting'); process.exit(0); }
  if (!(D._by && D._by.click === true)) { console.log('saved answer carries no click of his - waiting'); process.exit(0); }
  console.log((D.new || {}).no ? 'KEEP the old x167 demo' : 'REPLACE x167 with the new swing', '- clicked', D._by.at, (D.new || {}).note || '');
  process.exit(0);
}
const at = new Date().toISOString();
const kit = reviewKit('swing-' + ID, ID, { post: `/review/d/${ID}/swing`, init: { new: { no: true, note: 'נשאר הישן' } }, version: at });
const html = `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>סווינג</title>
<style>body{font:16px system-ui;background:#111;color:#eee;max-width:900px;margin:auto;padding:12px}video,img{width:100%;border-radius:8px;background:#000;margin:6px 0}.n{color:#aaa;font-size:14px}.two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.two h3{margin:4px 0;font-size:16px}section{border-top:1px solid #333;padding:12px 0}${kit.css}</style>
<h1>סווינג קטלבל: x167 הישן או החדש</h1>
<p>בחירה אחת. <b>אם תאשר את החדש, הוא מחליף את ההדגמה של x167</b> (אותו תרגיל, בלי רשומה כפולה), והאימון VCcar3MA07w והאימונים האחרים שמשתמשים ב-x167 יראו אותו. בלי לחיצה שלך נשאר הישן.</p>
<div class="two"><div><h3>הישן (x167, היום ב-dev וב-stable)</h3><video src="old.mp4" autoplay loop muted playsinline></video><p class="n">2.2 ש'. בחיבור יש מעבר מעומעם עם דמות כפולה לרגע.</p></div>
<div><h3>החדש (מהסרטון הזה)</h3><video src="new.mp4" autoplay loop muted playsinline></video><p class="n">חזרה אחת, 1.67 ש' (הקצב של המאמנת), חיבור ישיר בלי פריימי ביניים (r 1.1). הקטלבל שלם בכל הפריימים.</p></div></div>
<section><p class="n">הישן, 4 פריימים בשנייה:</p><img src="old-strip.jpg"><p class="n">החדש, 6 פריימים בשנייה:</p><img src="new-strip.jpg"><p class="n">החיבור של החדש: סוף, התחלה:</p><img src="join.jpg">
<p class="n">אם החדש נבחר: ל-x167 יש גם מדריך צעדים (רגע עצירה ונקודה מוארת לכל צעד), שנמדד על הסרטון הישן. אמדוד אותו מחדש על החדש בלי קרדיטים, ואראה לך לפני שזה נכנס.</p></section>
<section>${kit.box('new', 'החדש מחליף את x167')}<p class="n">לחיצה על הכפתור מאשרת את החדש. כדי להשאיר את הישן: "שלח" בלי לשנות.</p></section>${kit.bar}${kit.js}`;
fs.writeFileSync(path.join(P, 'swing.html'), html);
for (const name of ['swing.html', 'old.mp4', 'new.mp4', 'old-strip.jpg', 'new-strip.jpg', 'join.jpg']) {
  const r = await fetch(`${B}/review/p/${ID}/${name}`, { method: 'PUT', headers: { Authorization: 'Bearer ' + K }, body: fs.readFileSync(path.join(P, name)) });
  if (!r.ok) throw new Error(name + ' ' + r.status);
}
fs.writeFileSync(ST, JSON.stringify({ at, page: `/review/p/${ID}/swing.html`, new: '$TEMP/yt-VCcar3MA07w/w/swing/new.mp4', old: 'assets/exdemo/x167.mp4', loop: { mode: 'direct', r: 1.1, len: 1.67, target: 1.68, reps: 1 } }, null, 1) + '\n');
console.log(`${B}/review/p/${ID}/swing.html`);
