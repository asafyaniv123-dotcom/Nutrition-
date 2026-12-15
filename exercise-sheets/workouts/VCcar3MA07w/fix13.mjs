// node exercise-sheets/workouts/VCcar3MA07w/fix13.mjs - the small page for 1 and 3 after the products page (Asaf, 15 Dec):
//   1 re-looped for free (one repetition, 1.5-4 s, a direct join), 3 after its one 5.0 s attempt. Buttons save to
//   /review/d/VCcar3MA07w/fix13. Needs REVIEW_BASE and REVIEW_KEY in the environment (the key never in a file).
import fs from 'node:fs'; import path from 'node:path';
import { reviewKit } from '../../../tools/sheets/review-kit.mjs';
const ID = 'VCcar3MA07w', P = path.join(process.env.TEMP, 'yt-' + ID, 'w'), B = process.env.REVIEW_BASE, K = process.env.REVIEW_KEY;
if (!B || !K) throw new Error('REVIEW_BASE / REVIEW_KEY');
const files = { 'f1.mp4': 'p1/loop.mp4', 'f1old.mp4': 'p1/loop-v2.mp4', 'f1s.jpg': 'p1/v3-strip.jpg', 'f1j.jpg': 'p1/loop-v3-join.jpg',
  'f3.mp4': 'p3/edit.mp4', 'f3k.jpg': 'p3/key.jpg', 'f3ph.jpg': 'p3/phases.jpg' };
const kit = reviewKit('fix13-' + ID, ID, { post: `/review/d/${ID}/fix13`, init: { 3: { no: true, note: 'לא חוזר לעמידה אחרי הצד השני' } } });
const html = `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>1 ו-3</title>
<style>body{font:16px system-ui;background:#111;color:#eee;max-width:900px;margin:auto;padding:12px}video,img{width:100%;border-radius:8px;background:#000;margin:6px 0}.n{color:#aaa;font-size:14px}.bad{color:#f99}section{border-top:1px solid #333;padding:12px 0}${kit.css}</style>
<h1>VCcar3MA07w: 1 ו-3</h1>
<section><h2>1. גובלט סקוואט - תיקון בחינם</h2>
<p>לולאה חדשה: חזרה אחת, <b>2.96 ש'</b> (הקצב שלה), חיבור ישיר <b>בלי פריימי ביניים</b> (r 1.42). בבדיקת הירכיים של התוצאה השנייה יש ירידה אחת ועלייה אחת, בלי חצי באמצע, כך שהחיבור בנקודה התחתונה זהה לחזרה עצמה. מה שהוסר: 1.4 ש' של עמידה לפני הירידה.</p>
<video src="f1.mp4" autoplay loop muted playsinline></video>
<p class="n">הלולאה, 4 פריימים בשנייה:</p><img src="f1s.jpg">
<p class="n">החיבור: סוף הלולאה, תחילתה:</p><img src="f1j.jpg">
<p class="n">הלולאה הקודמת (מדף התוצרים), להשוואה:</p><video src="f1old.mp4" autoplay loop muted playsinline></video>
${kit.box('1', 'להכניס')}</section>
<section><h2>3. לאנג' מתחלף עם העברה - ניסיון אחד ב-5.0 ש' (10 קרדיטים)</h2>
<p class="bad">כישלון אמיתי של הלולאה: התוצאה מתחילה ביציאה מלאנג', עוברת לעמידה, לאנג' לצד אחד, עמידה, ונגמרת בתחתית הלאנג' השני. אחרי הצד השני אין חזרה לעמידה. הפער הכי קטן לחיבור הוא r 2.5-3.1 (מותר עד 1.2), ובשתי העמידות הקטלבל ביד אחרת. לפי הכלל לא בניתי לולאה מלאכותית ולא ניסיתי שוב.</p>
<p class="n">התוצאה כמו שהיא (5 ש'):</p><video src="f3.mp4" autoplay loop muted playsinline></video>
<p class="n">פריימים 0, 17 (עמידה), 45 (צד א'), 80 (עמידה), 110, 120 (צד ב', סוף):</p><img src="f3k.jpg">
<p class="n">המאמנת מול התוצאה:</p><img src="f3ph.jpg">
${kit.box('3', 'להכניס')}</section>${kit.bar}${kit.js}`;
fs.writeFileSync(path.join(P, 'fix13.html'), html);
for (const [name, rel] of [['fix13.html', 'fix13.html'], ...Object.entries(files)]) {
  const r = await fetch(`${B}/review/p/${ID}/${name}`, { method: 'PUT', headers: { Authorization: 'Bearer ' + K }, body: fs.readFileSync(path.join(P, rel)) });
  if (!r.ok) throw new Error(name + ' ' + r.status);
}
console.log(`${B}/review/p/${ID}/fix13.html`);
