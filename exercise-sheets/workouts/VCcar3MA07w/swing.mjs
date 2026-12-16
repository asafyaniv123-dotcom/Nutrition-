// node exercise-sheets/workouts/VCcar3MA07w/swing.mjs [--read] - the swing page (Asaf, 16 Dec). First page: x167's demo beside
//   the new swing; his answer: "the motion is good, the pace too fast (1.8 s a swing)". This page: the new swing at 2.2, 2.6 and
//   3.0 s a swing (one uniform speed, interpolated frames, 24 fps, exactly one swing - frames 0-59 of the result, a direct join
//   r 0.6-0.9; the model's short extra drop after the swing, f66-84, left out). The one he approves REPLACES x167's demo in dev
//   only - no second exercise, and w-VCcar3MA07w already plays x167. None approved: nothing changes. --read: his answer, under the standing rule (16 Dec) - from the server only, newer than this page's publish
//   time (w/swing.json), and only if he clicked (_by.click). Needs REVIEW_BASE and REVIEW_KEY in the environment (never in a file).
import fs from 'node:fs'; import path from 'node:path';
import { reviewKit } from '../../../tools/sheets/review-kit.mjs';
const ID = 'VCcar3MA07w', P = path.join(process.env.TEMP, 'yt-' + ID, 'w', 'swing'), B = process.env.REVIEW_BASE, K = process.env.REVIEW_KEY;
const ST = new URL('./w/swing.json', import.meta.url), V = ['2.2', '2.6', '3.0'];
if (!B || !K) throw new Error('REVIEW_BASE / REVIEW_KEY');
if (process.argv.includes('--read')) {
  const st = JSON.parse(fs.readFileSync(ST, 'utf8'));
  const r = await fetch(`${B}/review/d/${ID}/swing`, { headers: { Authorization: 'Bearer ' + K } });
  if (r.status === 404) { console.log('no answer yet'); process.exit(0); }
  const j = await r.json(), D = j.decisions || {};
  if (!(j.at > st.at)) { console.log('saved answer', j.at, 'is older than the page', st.at, '- waiting'); process.exit(0); }
  if (!(D._by && D._by.click === true)) { console.log('saved answer carries no click of his - waiting'); process.exit(0); }
  const yes = V.filter((v) => D[v] && D[v].no === false);
  console.log(yes.length === 1 ? 'REPLACE x167 (dev) with the ' + yes[0] + ' s swing: ' + P + '/s' + yes[0] + '.mp4' : yes.length ? 'more than one approved (' + yes.join(', ') + ') - ask' : 'none approved - x167 stays', '- clicked', D._by.at);
  process.exit(0);
}
const at = new Date().toISOString();
const kit = reviewKit('swing2-' + ID, ID, { post: `/review/d/${ID}/swing`, init: Object.fromEntries(V.map((v) => [v, { no: true }])), version: at });
const L = Object.fromEntries(V.map((v) => [v, JSON.parse(fs.readFileSync(path.join(P, 's' + v + '.json'), 'utf8'))]));
const html = `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>סווינג: קצב</title>
<style>body{font:16px system-ui;background:#111;color:#eee;max-width:900px;margin:auto;padding:12px}video,img{width:100%;border-radius:8px;background:#000;margin:6px 0}.n{color:#aaa;font-size:14px}section{border-top:1px solid #333;padding:12px 0}${kit.css}</style>
<h1>סווינג קטלבל: שלושה קצבים</h1>
<p>אותה תנופה בשלוש מהירויות, שינוי מהירות אחיד עם השלמת פריימים, 24fps, תנופה אחת בדיוק בלולאה. <b>לאשר אחת בלבד.</b> היא מחליפה את ההדגמה של x167 ב-dev (בלי רשומה כפולה), ומשם גם באימון w-VCcar3MA07w. בלי לחיצה שלך לא משתנה כלום.</p>
<p class="n">בגרסה הקודמת (1.67 ש') נכנסה גם ירידה קצרה נוספת שהמודל הוסיף אחרי התנופה, בלי כפיפת ירך. כאן היא הוצאה: פריימים 0 עד 59 של התוצאה, חיבור ישיר.</p>
${V.map((v) => `<section><h2>${v} שניות לתנופה</h2><video src="s${v}.mp4" autoplay loop muted playsinline></video><img src="s${v}-st.jpg">
<p class="n">${L[v].len} ש', ${L[v].frames} פריימים, חיבור ישיר r ${L[v].r}, חזרה אחת (בדיקת חזרות: עברה)</p>${kit.box(v, 'להכניס את ' + v + ' ש\'')}</section>`).join('')}
<section><p class="n">הישן (x167 היום), להשוואה:</p><video src="old.mp4" autoplay loop muted playsinline></video></section>${kit.bar}${kit.js}`;
fs.writeFileSync(path.join(P, 'swing.html'), html);
for (const name of ['swing.html', 'old.mp4', ...V.flatMap((v) => ['s' + v + '.mp4', 's' + v + '-st.jpg'])]) {
  const r = await fetch(`${B}/review/p/${ID}/${name}`, { method: 'PUT', headers: { Authorization: 'Bearer ' + K }, body: fs.readFileSync(path.join(P, name)) });
  if (!r.ok) throw new Error(name + ' ' + r.status);
}
fs.writeFileSync(ST, JSON.stringify({ at, page: `/review/p/${ID}/swing.html`, versions: Object.fromEntries(V.map((v) => ['$TEMP/yt-VCcar3MA07w/w/swing/s' + v + '.mp4', L[v]])), keep: '0-2.46 of p2/edit.mp4', old: 'assets/exdemo/x167.mp4' }, null, 1) + '\n');
console.log(`${B}/review/p/${ID}/swing.html`);
