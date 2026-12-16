// node exercise-sheets/workouts/VCcar3MA07w/guide.mjs [--read] - x167's step guide re-measured on the approved 2.2 s swing (Asaf,
//   16 Dec: "before it goes in, show me x167's step guide after the re-measuring"). Each step is [second, x%, y%, ring%] read off
//   tools/sheets/guide-sheet.mjs's grid of the new loop (0.1 bell at chest, 0.8 hinge with the bell behind, 1.6 standing, bell
//   hanging); the page draws each ring the way the app does (.xg-spot) on that second's frame, the old guide on the old demo beside
//   it. His yes = copy s2.2.mp4 to assets/exdemo/x167.mp4 (dev only) and put NEW into dev's EX_GUIDE.x167. --read: the standing rule.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { reviewKit } from '../../../tools/sheets/review-kit.mjs';
const ID = 'VCcar3MA07w', P = path.join(process.env.TEMP, 'yt-' + ID, 'w', 'swing'), B = process.env.REVIEW_BASE, K = process.env.REVIEW_KEY;
const ST = new URL('./w/guide.json', import.meta.url);
export const NEW = [[1.6, 46, 76, 40], [0.8, 46, 47, 36], [0.8, 38, 60, 34], [2.0, 60, 34, 44]];
const OLD = [[0.1, 40, 70, 36], [0.1, 40, 37, 38], [1.6, 39, 45, 32], [1.6, 65, 18, 30]];
const S = JSON.parse(fs.readFileSync(new URL('../../../data/exercises.json', import.meta.url), 'utf8')).exercises.find((e) => e.id === 'x167').s;
if (!B || !K) throw new Error('REVIEW_BASE / REVIEW_KEY');
if (process.argv.includes('--read')) {
  const st = JSON.parse(fs.readFileSync(ST, 'utf8'));
  const r = await fetch(`${B}/review/d/${ID}/guide`, { headers: { Authorization: 'Bearer ' + K } });
  if (r.status === 404) { console.log('no answer yet'); process.exit(0); }
  const j = await r.json(), D = j.decisions || {};
  if (!(j.at > st.at)) { console.log('saved answer', j.at, 'is older than the page', st.at, '- waiting'); process.exit(0); }
  if (!(D._by && D._by.click === true)) { console.log('saved answer carries no click of his - waiting'); process.exit(0); }
  console.log(D.guide && D.guide.no === false ? 'APPROVED: x167 = s2.2.mp4 (dev), EX_GUIDE.x167 = ' + JSON.stringify(NEW) : 'not approved' + (D.guide && D.guide.note ? ': ' + D.guide.note : ''), '- clicked', D._by.at);
  process.exit(0);
}
const still = (src, t, out) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', String(t), '-i', src, '-frames:v', '1', '-vf', 'scale=540:540', '-q:v', '3', path.join(P, out)]);
const files = [];
for (const [tag, src, G] of [['n', path.join(P, 's2.2.mp4'), NEW], ['o', path.join(P, 'old.mp4'), OLD]])
  G.forEach((g, i) => { const f = `g${tag}${i}.jpg`; still(src, g[0], f); files.push(f); });
const at = new Date().toISOString();
const kit = reviewKit('guide-x167-' + ID, ID, { post: `/review/d/${ID}/guide`, init: { guide: { no: true } }, version: at });
const ring = (g) => `<span class="sp" style="--x:${g[1]};--y:${g[2]};--d:${g[3]}"></span>`;
const html = `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>x167: מדריך השלבים</title>
<style>body{font:16px system-ui;background:#111;color:#eee;max-width:900px;margin:auto;padding:12px}.n{color:#aaa;font-size:14px}section{border-top:1px solid #333;padding:12px 0}
.row{display:grid;grid-template-columns:1fr 1fr;gap:10px}.f{position:relative;overflow:hidden;border-radius:10px;direction:ltr}.f img{display:block;width:100%}
.sp{position:absolute;left:calc(var(--x)*1%);top:calc(var(--y)*1%);width:calc(var(--d)*1%);aspect-ratio:1/1;transform:translate(-50%,-50%);border-radius:50%;box-shadow:0 0 0 2px rgba(240,169,46,.95),0 0 18px 4px rgba(240,169,46,.55),0 0 0 999px rgba(14,10,8,.58)}
.c{font-size:13px;color:#aaa;text-align:center;margin-top:4px}video{width:100%;border-radius:8px}${kit.css}</style>
<h1>x167 סווינג קטלבל: מדריך השלבים, אחרי המדידה מחדש</h1>
<p>הסרטון החדש (2.2 ש', שאישרת). בכל שלב: הרגע בסרטון שהמדריך עוצר עליו והחלק המואר, כמו באפליקציה. מימין החדש, משמאל הישן להשוואה.</p>
<video src="s2.2.mp4" autoplay loop muted playsinline></video>
${S.map((s, i) => `<section><h2>שלב ${i + 1} מתוך ${S.length}</h2><p>${s}</p><div class="row">
<div><div class="f"><img src="gn${i}.jpg">${ring(NEW[i])}</div><div class="c">חדש: ${NEW[i][0]} ש'</div></div>
<div><div class="f"><img src="go${i}.jpg">${ring(OLD[i])}</div><div class="c">ישן: ${OLD[i][0]} ש'</div></div></div></section>`).join('')}
<p class="n">הסרטון מתחיל בקטלבל בגובה החזה, ולכן שלב 1 (עמידה) מואר על רגע העמידה (1.6 ש'), ושלב 4 על 2.0 ש', כשהקטלבל בגובה החזה. אין בלולאה הרמה מהרצפה.</p>
${kit.box('guide', 'להכניס ל-dev: הסרטון והמדריך')}${kit.bar}${kit.js}`;
fs.writeFileSync(path.join(P, 'guide.html'), html);
for (const name of ['guide.html', 's2.2.mp4', ...files]) {
  const r = await fetch(`${B}/review/p/${ID}/${name}`, { method: 'PUT', headers: { Authorization: 'Bearer ' + K }, body: fs.readFileSync(path.join(P, name)) });
  if (!r.ok) throw new Error(name + ' ' + r.status);
}
fs.writeFileSync(ST, JSON.stringify({ at, page: `/review/p/${ID}/guide.html`, video: '$TEMP/yt-VCcar3MA07w/w/swing/s2.2.mp4', new: NEW, old: OLD }, null, 1) + '\n');
console.log(`${B}/review/p/${ID}/guide.html`);
