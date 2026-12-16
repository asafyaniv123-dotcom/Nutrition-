// node exercise-sheets/workouts/VCcar3MA07w/reloop.mjs [--read] - the five bridged loops in main (x477-x480, x482) rebuilt with no
//   credits (Asaf, 16 Dec): the same model result (w/p<n>/edit.mp4), exactly one rep, at the trainer's own rep length (all five lie
//   in the strength range 1.5-4 s), through ve-loop --target. A direct join was searched first (vc-seam over start 0-40 / end 50-96
//   frames): none closes a whole rep under r 1.5, so the seam stays a bridge - shorter now, because the faster pace makes each frame
//   of motion bigger. Old beside new, one button each. --read: the standing rule (server only, newer than the page, his click).
//   His yes per demo = copy reloop/p<n>.mp4 over assets/exdemo/<x>.mp4 in dev (and bump EX_DEMO's version there).
import fs from 'node:fs'; import path from 'node:path';
import { reviewKit } from '../../../tools/sheets/review-kit.mjs';
const ID = 'VCcar3MA07w', W = path.join(process.env.TEMP, 'yt-' + ID, 'w'), P = path.join(W, 'reloop'), B = process.env.REVIEW_BASE, K = process.env.REVIEW_KEY;
const ST = new URL('./w/reloop.json', import.meta.url);
const L = [[5, 'x477', 'Offset Kettlebell Split Squat'], [9, 'x478', 'Kettlebell Romanian Deadlift'], [11, 'x479', 'Supported One-Arm Kettlebell Row'],
  [15, 'x480', 'Two-Hand Kettlebell Overhead Press'], [19, 'x482', 'Lying Kettlebell Triceps Extension']];
if (!B || !K) throw new Error('REVIEW_BASE / REVIEW_KEY');
if (process.argv.includes('--read')) {
  const st = JSON.parse(fs.readFileSync(ST, 'utf8'));
  const r = await fetch(`${B}/review/d/${ID}/reloop`, { headers: { Authorization: 'Bearer ' + K } });
  if (r.status === 404) { console.log('no answer yet'); process.exit(0); }
  const j = await r.json(), D = j.decisions || {};
  if (!(j.at > st.at)) { console.log('saved answer', j.at, 'is older than the page', st.at, '- waiting'); process.exit(0); }
  if (!(D._by && D._by.click === true)) { console.log('saved answer carries no click of his - waiting'); process.exit(0); }
  for (const [n, x] of L) console.log(x, D[x] && D[x].no === false ? 'REPLACE in dev with ' + path.join(P, 'p' + n + '.mp4') : 'keep the old' + (D[x] && D[x].note ? ' (' + D[x].note + ')' : ''));
  console.log('- clicked', D._by.at); process.exit(0);
}
const at = new Date().toISOString();
const kit = reviewKit('reloop-' + ID, ID, { post: `/review/d/${ID}/reloop`, init: Object.fromEntries(L.map(([, x]) => [x, { no: true }])), version: at });
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const rows = L.map(([n, x, name]) => ({ n, x, name, o: J(path.join(W, 'p' + n, 'loop.json')), v: J(path.join(P, 'p' + n + '.json')), k: J(path.join(P, 'p' + n + '-reps.json')) }));
for (const r of rows) if (!r.k.pass || r.k.reps !== 1) throw new Error(r.x + ': the new loop is not exactly one rep');
fs.mkdirSync(P, { recursive: true });
for (const r of rows) fs.copyFileSync(path.join('assets/exdemo', r.x + '.mp4'), path.join(P, 'old-' + r.x + '.mp4'));
const html = `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>חמש לולאות מחדש</title>
<style>body{font:16px system-ui;background:#111;color:#eee;max-width:900px;margin:auto;padding:12px}.n{color:#aaa;font-size:14px}section{border-top:1px solid #333;padding:12px 0}
.row{display:grid;grid-template-columns:1fr 1fr;gap:10px}video,img{width:100%;border-radius:8px;background:#000}.c{font-size:13px;color:#aaa;text-align:center}${kit.css}</style>
<h1>חמש הלולאות עם פריימי ביניים: בנויות מחדש</h1>
<p>אותה תוצאה של המודל, בלי קרדיטים. חזרה אחת בדיוק (בדיקת חזרות עברה בכולן), בקצב של החזרה אצל המאמנת (כולן בטווח 1.5 עד 4 ש'). מימין החדשה, משמאל מה שיש היום ב-main.</p>
<p class="n">חיבור ישיר: חיפשתי בכל אחת. באף אחת אין זוג פריימים שסוגר חזרה שלמה בלי קפיצה (r מתחת ל-1.5), ולכן נשאר גשר, אבל קצר יותר: הקצב המהיר הופך כל פריים לצעד גדול יותר.</p>
${rows.map((r) => `<section><h2>${r.x} · ${r.name}</h2><div class="row">
<div><video src="p${r.n}.mp4" autoplay loop muted playsinline></video><div class="c">חדשה: ${r.v.len} ש', גשר ${r.v.bridge} פריימים (r ${r.v.r})</div></div>
<div><video src="old-${r.x}.mp4" autoplay loop muted playsinline></video><div class="c">ישנה: ${r.o.len} ש', גשר ${r.o.bridge} פריימים (r ${r.o.r})</div></div></div>
<img src="p${r.n}-st.jpg"><p class="n">רצועת הפריימים של החדשה, כולל הגשר.</p>${kit.box(r.x, 'להחליף ב-dev את ' + r.x)}</section>`).join('')}
${kit.bar}${kit.js}`;
fs.writeFileSync(path.join(P, 'reloop.html'), html);
for (const name of ['reloop.html', ...rows.flatMap((r) => ['p' + r.n + '.mp4', 'p' + r.n + '-st.jpg', 'old-' + r.x + '.mp4'])]) {
  const res = await fetch(`${B}/review/p/${ID}/${name}`, { method: 'PUT', headers: { Authorization: 'Bearer ' + K }, body: fs.readFileSync(path.join(P, name)) });
  if (!res.ok) throw new Error(name + ' ' + res.status);
}
fs.writeFileSync(ST, JSON.stringify({ at, page: `/review/p/${ID}/reloop.html`, rows: rows.map((r) => ({ x: r.x, p: r.n, new: r.v, old: r.o })) }, null, 1) + '\n');
console.log(`${B}/review/p/${ID}/reloop.html`);
