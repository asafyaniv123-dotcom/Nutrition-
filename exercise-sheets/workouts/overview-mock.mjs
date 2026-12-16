// node exercise-sheets/workouts/overview-mock.mjs -> overview-mock.html: a mock of a new workout screen (Asaf, 15 Dec: "a user
//   should see at a glance whether the workout suits them"). A static review page only - the app is not touched. The app's own
//   look, measured on the live workout screen: Assistant, ground #e9e7e3, ink #4a4340, muted #6d675e, the pressed list (inset
//   2px 3px 6px rgba(176,168,156,.28) / -2px -2px 5px #fff, radius 20), raised button (-5px -5px 13px #fff / 7px 9px 20px
//   rgba(176,168,156,.44)), dark demo tiles #120d08 radius 14, amber #e8c162 as the one light. Real data: data/workouts.json and
//   data/exercises.json for w-M0nREQKiAdo (warm-up, main, finisher, cool-down, a band) and w-AnYl6Nk9GOA (one part, a mat), a
//   switch at the top. Six parts, two design versions each, a box per version (all start "not chosen"), copy decisions.
//   Intensity is an estimate, said so on the page: 1 + 2 x (work share of the main part) + (mean level - 1) + 1 if it jumps.
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
import {reviewKit} from '../../tools/sheets/review-kit.mjs';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1')), R = path.join(D,'../..');
const E = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(R,'data/exercises.json'),'utf8')).exercises.map((e) => [e.id, e]));
const WL = JSON.parse(fs.readFileSync(path.join(R,'data/workouts.json'),'utf8')).workouts;
const TMP = path.join(process.env.TEMP,'overview-mock'); fs.mkdirSync(TMP,{recursive:true});
const JUMP = /jump|high knees|running in place|burpee|skip|jumping jack/i;
const LV = { 'מתחיל': 1, 'בינוני': 2, 'מתקדם': 3 };
const PART = { warm: 'חימום', main: 'אימון', end: 'סיום', cool: 'שחרור' };
const OWN = new Set(['מזרן']);              // the mock user: a mat, no band
const EQ = { 'מזרן': ['mat', 'מזרן'], 'גומייה': ['band', 'גומייה ארוכה'] };
function data(id) {
  const w = WL.find((x) => x.id === id), t = w.timed;
  const parts = [];
  if (t.warm) parts.push({ k: 'warm', ex: t.warm.ex, work: t.warm.work, rest: t.warm.rest });
  parts.push({ k: 'main', ex: t.blocks.flatMap((b) => Array.from({ length: b.rounds }, () => b.ex).flat()), work: t.work, rest: t.rest });
  if (t.end) parts.push({ k: 'end', ex: t.end.ex, work: t.end.work, rest: t.end.rest });
  if (t.cool) parts.push({ k: 'cool', ex: t.cool.ex, work: t.cool.work, rest: t.cool.rest });
  parts.forEach((p) => { p.sec = p.ex.length * (p.work + p.rest); });
  const all = parts.flatMap((p) => p.ex), uniq = [...new Set(all)];
  // the list as the app shows it: each part's exercises once, with how many sets
  const rows = parts.flatMap((p) => [...new Set(p.ex)].map((x) => ({ id: x, part: p.k, sets: p.ex.filter((y) => y === x).length, work: p.work })));
  // muscle load: every interval, the first muscle 1, the others 0.5 (cardio is not a muscle on the map)
  const load = {};
  for (const x of all) E[x].m.forEach((m, i) => { if (m !== 'אירובי') load[m] = (load[m] || 0) + (i ? 0.5 : 1); });
  const mx = Math.max(...Object.values(load));
  Object.keys(load).forEach((k) => { load[k] = +(load[k] / mx).toFixed(2); });
  const main = parts.find((p) => p.k === 'main');
  const jumps = uniq.filter((x) => JUMP.test(E[x].en));
  const lvMean = uniq.reduce((a, x) => a + LV[E[x].lv], 0) / uniq.length;
  const count = {}; uniq.forEach((x) => { count[E[x].lv] = (count[E[x].lv] || 0) + 1; });
  const level = Object.entries(count).sort((a, b) => b[1] - a[1])[0][0];
  const fire = Math.max(1, Math.min(5, Math.round(1 + 2 * main.work / (main.work + main.rest) + (lvMean - 1) + (jumps.length ? 1 : 0))));
  const eq = [...new Set(uniq.flatMap((x) => E[x].q))].filter((q) => EQ[q]);
  // trailer: one move from each stretch of the workout, up to eight, in order
  const step = Math.max(1, Math.floor(uniq.length / 8)), trailer = uniq.filter((_, i) => i % step === 0).slice(0, 8);
  return { id, t: w.t.he, d: w.d.he, parts, rows, load, jumps: jumps.map((x) => E[x].n), level, fire, eq,
           min: Math.round(parts.reduce((a, p) => a + p.sec, 0) / 60), trailer };
}
const WS = [data('w-M0nREQKiAdo'), data('w-AnYl6Nk9GOA')];
const vids = {};
for (const w of WS) for (const x of [...w.trailer, ...w.rows.slice(0, 4).map((r) => r.id)]) if (!vids[x]) {
  const o = path.join(TMP, x + '.mp4');
  execFileSync('ffmpeg', ['-y','-loglevel','error','-i',path.join(R,'assets/exdemo',x+'.mp4'),'-an','-vf','scale=260:-2','-c:v','libx264','-crf','30','-pix_fmt','yuv420p','-movflags','+faststart',o]);
  vids[x] = 'data:video/mp4;base64,' + fs.readFileSync(o).toString('base64');
}
const img = (f) => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(R, f)).toString('base64');
const EQIMG = { mat: img('assets/equipment/mat.jpg'), band: img('assets/equipment/band.jpg') };
const name = (x) => E[x].n;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pace = (p) => p.rest ? `${p.work} ש׳ עבודה · ${p.rest} מנוחה` : `${p.work} ש׳ עבודה · בלי מנוחה`;
const mmss = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

// ---------- the body: round strokes for the silhouette, the muscles as soft lit shapes ----------
const REG = {
  front: { 'כתפיים': [[36,57,8,7],[84,57,8,7]], 'חזה': [[50,70,10,8],[70,70,10,8]], 'יד קדמית': [[31,82,4.5,10],[89,82,4.5,10]],
           'אמה': [[27,106,4,10],[93,106,4,10]], 'בטן': [[60,98,8,17]], 'אלכסונים': [[46,98,4.5,13],[74,98,4.5,13]],
           'מרחיקים': [[41,128,4.5,8],[79,128,4.5,8]], 'מקרבים': [[55,146,3.5,12],[65,146,3.5,12]], 'ארבע ראשי': [[48,156,7,22],[72,156,7,22]] },
  back:  { 'טרפז עליון': [[60,50,13,5]], 'כתפיים': [[36,57,8,7],[84,57,8,7]], 'מעוינים וטרפז אמצעי': [[60,68,9,9]],
           'רחב גבי': [[46,86,7,13],[74,86,7,13]], 'זוקפי גב': [[56,108,3.5,11],[64,108,3.5,11]], 'יד אחורית': [[31,82,4.5,10],[89,82,4.5,10]],
           'אמה': [[27,106,4,10],[93,106,4,10]], 'ישבן': [[51,129,9,9],[69,129,9,9]], 'ירך אחורית': [[48,160,7,20],[72,160,7,20]],
           'שוקיים': [[48,206,5.5,14],[72,206,5.5,14]] } };
const BODY = `<g stroke="#f6f4f0" stroke-linecap="round" fill="none">
<path d="M37 56 L31 86 L27 118" stroke-width="10"/><path d="M83 56 L89 86 L93 118" stroke-width="10"/>
<path d="M50 126 L48 180 L48 238" stroke-width="15"/><path d="M70 126 L72 180 L72 238" stroke-width="15"/></g>
<path d="M38 50 Q60 44 82 50 L80 92 Q78 118 74 132 L46 132 Q42 118 40 92 Z" fill="#f6f4f0"/>
<rect x="55" y="34" width="10" height="14" rx="4" fill="#f6f4f0"/><circle cx="60" cy="24" r="12" fill="#f6f4f0"/>`;
function body(side, load, mode) {
  let g = '';
  for (const [m, shapes] of Object.entries(REG[side])) {
    const v = load[m] || 0; if (!v) continue;
    for (const [cx, cy, rx, ry] of shapes) {
      if (mode === 'glow') g += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#e8c162" opacity="${(0.25 + 0.75 * v).toFixed(2)}" filter="url(#gl)"/>`;
      else { const c = v > 0.66 ? '#e08a72' : v > 0.33 ? '#e8c162' : '#f1dca6'; g += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"/>`; }
    }
  }
  return `<svg viewBox="0 0 120 250" class="bd"><defs><filter id="gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter>
<filter id="sh" x="-20%" y="-10%" width="140%" height="120%"><feDropShadow dx="2" dy="3" stdDeviation="3" flood-color="#b0a89c" flood-opacity=".45"/></filter></defs>
<g filter="url(#sh)">${BODY}</g>${g}</svg>`;
}
const flames = (n) => Array.from({ length: 5 }, (_, i) => `<svg viewBox="0 0 16 20" class="fl ${i < n ? 'on' : ''}"><path d="M8 1C9 6 14 8 14 13a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3C7 7 6 4 8 1z"/></svg>`).join('');
const vid = (x, cls = '') => `<video class="${cls}" data-v="${x}" autoplay loop muted playsinline></video>`;

// ---------- the six parts, two versions each, for one workout ----------
function parts(w) {
  const total = w.parts.reduce((a, p) => a + p.sec, 0);
  const cur = w.trailer.map((x) => ({ x, n: name(x), p: PART[w.parts.find((p) => p.ex.includes(x)).k] }));
  const muscles = Object.entries(w.load).sort((a, b) => b[1] - a[1]);
  const has = w.eq.filter((q) => OWN.has(q)).length;
  const list4 = w.rows.slice(0, 4);
  const setsTxt = (r) => (r.sets === 1 ? 'סט אחד' : r.sets === 2 ? 'שני סטים' : r.sets + ' סטים') + ' × ' + mmss(r.work);
  const tone = { warm: .35, main: 1, end: .8, cool: .25 }, col = { warm: '#e8c162', main: '#e08a72', end: '#c8735d', cool: '#8fc79e' };
  return {
    trailer: [
      `<div class="tr1" data-seq='${JSON.stringify(cur)}'><div class="tr1-f">${vid(cur[0].x, 'tv')}</div>
<div class="tr1-c"><span class="tr1-p">${cur[0].p}</span><b>${esc(cur[0].n)}</b></div><div class="tr1-d">${cur.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div></div>`,
      `<div class="tr2" data-seq='${JSON.stringify(cur)}'>${[0, 1, 2].map((i) => `<div class="tr2-t">${vid(cur[i % cur.length].x, 'tv')}</div>`).join('')}
<div class="tr2-h"><b>${esc(w.t)}</b><span>${w.min} דק׳ · ${cur.length} מתוך ${w.rows.length} תרגילים בטריילר</span></div></div>`],
    tags: [
      `<div class="tg1"><span class="chip"><b>${w.min}</b> דק׳</span><span class="chip fls">${flames(w.fire)}</span>
<span class="chip">${w.jumps.length ? 'עם קפיצות' : 'בלי קפיצות'}</span><span class="chip">${w.level}</span></div>`,
      `<div class="tg2"><div><small>משך</small><b>${w.min} דק׳</b></div><div><small>עצימות</small><b class="fls">${flames(w.fire)}</b></div>
<div><small>קפיצות</small><b>${w.jumps.length ? 'יש' : 'אין'}</b></div><div><small>רמה</small><b>${w.level}</b></div></div>
${w.jumps.length ? `<p class="fine">הקפיצות: ${w.jumps.map(esc).join(', ')}</p>` : ''}`],
    equip: [
      `<div class="eq1">${w.eq.map((q) => `<div class="eq1-i ${OWN.has(q) ? 'ok' : 'no'}"><span class="eq1-a"><img src="${EQIMG[EQ[q][0]]}" alt=""></span>
<span class="eq1-n">${EQ[q][1]}</span>${OWN.has(q) ? '<span class="eq1-s">✓</span>' : '<span class="eq1-m">חסר</span>'}</div>`).join('')}</div>`,
      `<div class="eq2"><p class="eq2-h">${has === w.eq.length ? 'יש לך את כל הציוד.' : `יש לך ${has} מתוך ${w.eq.length}. חסר: ${w.eq.filter((q) => !OWN.has(q)).map((q) => EQ[q][1]).join(', ')}.`}</p>
${w.eq.map((q) => `<div class="eq2-r"><img src="${EQIMG[EQ[q][0]]}" alt=""><b>${EQ[q][1]}</b><span class="${OWN.has(q) ? 'y' : 'n'}">${OWN.has(q) ? '✓ יש לך' : 'חסר'}</span></div>`).join('')}</div>`],
    body: [
      `<div class="bm1"><figure>${body('front', w.load, 'glow')}<figcaption>מלפנים</figcaption></figure><figure>${body('back', w.load, 'glow')}<figcaption>מאחור</figcaption></figure></div>
<p class="fine">ככל שהשריר זוהר יותר, האימון עובד עליו יותר.</p>`,
      `<div class="bm2"><div class="bm2-b">${body('front', w.load, 'lvl')}${body('back', w.load, 'lvl')}</div>
<div class="bm2-l">${muscles.slice(0, 6).map(([m, v]) => `<div><span>${m}</span><i><em style="width:${Math.round(v * 100)}%"></em></i></div>`).join('')}</div></div>
<div class="bm2-k"><span><i style="background:#e08a72"></i>הרבה</span><span><i style="background:#e8c162"></i>בינוני</span><span><i style="background:#f1dca6"></i>מעט</span></div>`],
    bar: [
      `<div class="sb1"><div class="sb1-ch">${w.parts.map((p) => `<span style="flex:${p.sec};background:${col[p.k]}"></span>`).join('')}</div>
<div class="sb1-l">${w.parts.map((p) => `<div><b><i style="background:${col[p.k]}"></i>${PART[p.k]}</b><span>${Math.round(p.sec / 60) || '<1'} דק׳</span><span>${pace(p)}</span></div>`).join('')}</div></div>`,
      `<div class="sb2">${w.parts.map((p) => `<div class="sb2-r"><div class="sb2-t"><b>${PART[p.k]}</b><span>${p.ex.length} × ${pace(p)}</span></div>
<div class="sb2-ch"><em style="width:${(p.sec / total * 100).toFixed(1)}%;opacity:${tone[p.k]}"></em></div><span class="sb2-m">${mmss(p.sec)}</span></div>`).join('')}</div>`],
    list: [
      `<div class="ls1">${list4.map((r) => `<div class="fw-ex">${vid(r.id)}<b>${esc(name(r.id))}</b><span>${setsTxt(r)}</span></div>`).join('')}</div>
<button class="go">כל התרגילים (${w.rows.length})</button>`,
      `<div class="ls2">${list4.map((r, i) => `<div class="ls2-t">${vid(r.id)}<span class="ls2-n">${i + 1}</span><b>${esc(name(r.id))}</b></div>`).join('')}</div>
<button class="go ghost">ועוד ${w.rows.length - 4} תרגילים ←</button>`],
  };
}
const P = WS.map(parts);
const SEC = [['trailer', 'טריילר בראש המסך', 'לולאה שמחליפה תרגיל בערך כל שנייה, מההדגמות הקיימות.', ['א · מסך אחד עם שם התרגיל והחלק', 'ב · שלושה חלונות מתחלפים, עם שם האימון']],
  ['tags', 'שורת תגיות', 'משך, עצימות (1-5 להבות, הערכה), קפיצות ורמה.', ['א · צ׳יפים בשורה', 'ב · ארבעה ערכים בערוץ אחד, עם שמות הקפיצות']],
  ['equip', 'ציוד מול מה שיש לך', 'בהדמיה: למשתמש יש מזרן, ואין לו גומייה.', ['א · אריחים עם ✓ ו"חסר"', 'ב · משפט אחד ורשימה']],
  ['body', 'מפת גוף', 'השרירים מהספרייה, לפי כמה מרווחים עובדים עליהם (השריר הראשי 1, השאר חצי).', ['א · אור בתוך הגוף', 'ב · שלוש דרגות ורשימה']],
  ['bar', 'פס מבנה', 'החלקים באורכים יחסיים, עם הקצב של כל חלק.', ['א · פס צבעוני אחד', 'ב · שורה לכל חלק, אור בערוץ']],
  ['list', 'רשימה מקוצרת', '4 התרגילים הראשונים, וכפתור לכל התרגילים.', ['א · כמו הרשימה היום', 'ב · ארבעה אריחים גדולים']]];
const kit = reviewKit('workout-overview-mock', 'overview', { post: '/review/d/overview/mock', version: 'srv1' });   // on the review server (16 Dec)
let html = '';
SEC.forEach(([k, title, sub, vn], si) => {
  html += `<h2>${si + 1}. ${title}</h2><p class="sub">${sub}</p>`;
  [0, 1].forEach((v) => {
    html += `<div class="card"><div class="vn">${vn[v]}</div>${WS.map((w, wi) => `<div class="w w${wi}"${wi ? ' hidden' : ''}>${P[wi][k][v]}</div>`).join('')}
${kit.box((si + 1) + (v ? 'ב' : 'א'), (si + 1) + (v ? 'ב' : 'א') + ' · ' + title, 'לא נבחר')}</div>`;
  });
});
const css = `
*{box-sizing:border-box}html,body{overflow-x:hidden}body{margin:0 auto;max-width:430px;padding:14px 16px 110px;background:#e9e7e3;color:#4a4340;
font-family:Assistant,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
h1{font-size:26px;font-weight:800;letter-spacing:-.5px;margin:6px 0 4px;color:#4a453f}h2{font-size:20px;font-weight:800;margin:30px 0 2px;color:#4a453f}
.sub,.fine,.lead{color:#6d675e;font-size:14px;margin:2px 0 10px}.fine{font-size:12.5px;margin:8px 0 0}
.sw{display:flex;gap:10px;margin:12px 0 4px}.sw button{flex:1;height:44px;border:0;border-radius:16px;background:#e9e7e3;font:700 15px Assistant,sans-serif;color:#4a453f;
box-shadow:-4px -4px 10px #fff,5px 7px 14px rgba(176,168,156,.44)}.sw button.on{box-shadow:inset 2px 3px 6px rgba(176,168,156,.32),inset -2px -2px 5px #fff}
.card{background:#e9e7e3;border-radius:22px;padding:14px;margin:12px 0;box-shadow:-5px -5px 13px rgba(255,255,255,.95),7px 9px 20px rgba(176,168,156,.44)}
.vn{font-size:12.5px;font-weight:800;color:#6d675e;margin-bottom:10px}
.pressed,.tg2,.sb1-ch,.sb2-ch,.bm2-l i,.ls1{box-shadow:inset 2px 3px 6px rgba(176,168,156,.28),inset -2px -2px 5px rgba(255,255,255,.95)}
video{background:#120d08;display:block}
/* 1 trailer */
.tr1-f{border-radius:20px;overflow:hidden;background:#120d08;aspect-ratio:1/1;max-height:300px;margin:0 auto}.tr1-f video{width:100%;height:100%;object-fit:cover}
.tr1-c{display:flex;align-items:baseline;gap:8px;margin-top:10px}.tr1-c b{font-size:16px;font-weight:700}.tr1-p{font-size:12px;font-weight:800;color:#6d675e}
.tr1-d{display:flex;gap:6px;margin-top:8px}.tr1-d i{flex:1;height:5px;border-radius:3px;box-shadow:inset 1px 1px 2px rgba(176,168,156,.5),inset -1px -1px 2px #fff}.tr1-d i.on{background:#e8c162;box-shadow:0 0 6px rgba(232,193,98,.8)}
.tr2{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;position:relative}.tr2-t{border-radius:14px;overflow:hidden;aspect-ratio:3/4;background:#120d08}.tr2-t video{width:100%;height:100%;object-fit:cover}
.tr2-h{grid-column:1/-1;margin-top:6px}.tr2-h b{display:block;font-size:17px;font-weight:800}.tr2-h span{font-size:13px;color:#6d675e}
/* 2 tags */
.tg1{display:flex;flex-wrap:wrap;gap:8px}.chip{display:inline-flex;align-items:center;gap:4px;height:36px;padding:0 14px;border-radius:18px;font-size:14px;font-weight:700;
box-shadow:-3px -3px 8px #fff,4px 5px 10px rgba(176,168,156,.4)}.chip b{font-size:16px}
.fl{width:13px;height:16px}.fl path{fill:#d9d3c9}.fl.on path{fill:#e8c162;filter:drop-shadow(0 0 3px rgba(232,193,98,.9))}
.tg2{display:grid;grid-template-columns:repeat(4,1fr);border-radius:20px;padding:10px 4px}.tg2>div{text-align:center;padding:0 2px}.tg2>div+div{border-inline-start:1px solid rgba(176,168,156,.25)}
.tg2 small{display:block;font-size:11.5px;color:#6d675e;font-weight:700}.tg2 b{display:block;font-size:15px;font-weight:800;margin-top:3px;white-space:nowrap}.tg2 .fls{display:flex;justify-content:center;gap:0}.tg2 .fl{width:10px;height:13px}
/* 3 equipment */
.eq1{display:flex;gap:14px;flex-wrap:wrap}.eq1-i{width:96px;text-align:center;position:relative}.eq1-a{display:block;width:84px;height:84px;margin:0 auto;border-radius:50%;overflow:hidden;
box-shadow:-4px -4px 10px #fff,5px 6px 14px rgba(176,168,156,.45)}.eq1-a img{width:100%;height:100%;object-fit:cover}.eq1-i.no .eq1-a{opacity:.55;filter:grayscale(.6);box-shadow:inset 2px 3px 6px rgba(176,168,156,.35),inset -2px -2px 5px #fff}
.eq1-n{display:block;font-size:13.5px;font-weight:700;margin-top:6px}.eq1-s{position:absolute;top:0;inset-inline-end:4px;width:26px;height:26px;border-radius:50%;background:#e9e7e3;font-weight:800;line-height:26px;color:#4a453f;
box-shadow:-2px -2px 5px #fff,3px 3px 7px rgba(176,168,156,.5),inset 0 0 0 2px rgba(232,193,98,.9)}
.eq1-m{display:inline-block;margin-top:4px;padding:2px 10px;border-radius:10px;font-size:12px;font-weight:800;color:#4a4340;box-shadow:inset 1px 2px 4px rgba(176,168,156,.4),inset -1px -1px 3px #fff}
.eq2-h{font-size:15px;font-weight:700;margin:0 0 8px}.eq2-r{display:flex;align-items:center;gap:12px;padding:7px 0}.eq2-r+.eq2-r{border-top:1px solid rgba(176,168,156,.22)}
.eq2-r img{width:44px;height:44px;border-radius:12px;object-fit:cover}.eq2-r b{flex:1;font-size:15px;font-weight:600}.eq2-r span{font-size:13px;font-weight:800}.eq2-r .n{color:#6d675e}
/* 4 body */
.bm1{display:flex;justify-content:center;gap:8px}.bm1 figure{margin:0;text-align:center}.bm1 .bd{width:150px;height:auto}figcaption{font-size:12.5px;color:#6d675e;font-weight:700}
.bm2{display:flex;gap:10px;align-items:center}.bm2-b{display:flex;flex:0 0 46%}.bm2-b .bd{width:50%;height:auto}.bm2-l{flex:1}.bm2-l>div{font-size:13px;font-weight:700;margin:5px 0}
.bm2-l i{display:block;height:7px;border-radius:4px;margin-top:3px;overflow:hidden}.bm2-l em{display:block;height:100%;background:#e8c162;border-radius:4px;box-shadow:0 0 5px rgba(232,193,98,.8)}
.bm2-k{display:flex;gap:12px;font-size:12px;color:#6d675e;margin-top:6px}.bm2-k i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-inline-end:4px;vertical-align:-1px}
/* 5 structure */
.sb1-ch{display:flex;gap:3px;height:22px;border-radius:12px;padding:4px;overflow:hidden}.sb1-ch span{border-radius:7px;min-width:6px}
.sb1-l{display:grid;grid-template-columns:1fr 1fr;gap:8px 12px;margin-top:10px}.sb1-l>div{min-width:0}.sb1-l b{display:block;font-size:13px;font-weight:800}.sb1-l b i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-inline-end:4px}
.sb1-l span{display:block;font-size:11.5px;color:#6d675e;line-height:1.3}
.sb2-r{display:grid;grid-template-columns:1fr auto;gap:4px 10px;align-items:center;padding:6px 0}.sb2-t b{font-size:14.5px;font-weight:800}.sb2-t span{font-size:12.5px;color:#6d675e;margin-inline-start:8px}
.sb2-ch{grid-column:1/2;height:12px;border-radius:7px;padding:3px}.sb2-ch em{display:block;height:100%;border-radius:4px;background:#e8c162;box-shadow:0 0 6px rgba(232,193,98,.9);min-width:6px}
.sb2-m{grid-row:1/3;grid-column:2;font-size:15px;font-weight:800;font-variant-numeric:tabular-nums}
/* 6 list */
.ls1{border-radius:20px;padding:6px 14px}.fw-ex{display:flex;align-items:center;gap:12px;padding:7px 0}.fw-ex video{width:52px;height:52px;border-radius:14px;object-fit:cover;flex:none}
.fw-ex b{flex:1;font-size:15px;font-weight:600;color:#4a453f}.fw-ex span{font-size:13px;color:#6d675e;white-space:nowrap}
.ls2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ls2-t{position:relative;border-radius:16px;overflow:hidden;background:#120d08;aspect-ratio:1/1}.ls2-t video{width:100%;height:100%;object-fit:cover}
.ls2-t b{position:absolute;inset:auto 0 0 0;padding:16px 8px 7px;font-size:13px;font-weight:700;color:#f6f1e7;background:linear-gradient(transparent,rgba(18,13,8,.85))}
.ls2-n{position:absolute;top:6px;inset-inline-start:8px;font-size:12px;font-weight:800;color:#e8c162}
.go{display:block;width:100%;height:50px;margin-top:12px;border:0;border-radius:18px;background:#e9e7e3;font:800 15.5px Assistant,sans-serif;color:#4a453f;
box-shadow:-5px -5px 13px rgba(255,255,255,.95),7px 9px 20px rgba(176,168,156,.44)}.go.ghost{box-shadow:none;height:40px;color:#6d675e;font-size:14.5px}
${kit.css}
/* the decision box in the page's own material: a design choice needs no body-part tags, only an optional note */
.rk{background:#e9e7e3;border:0;border-radius:16px;margin-top:14px;box-shadow:inset 2px 3px 6px rgba(176,168,156,.28),inset -2px -2px 5px rgba(255,255,255,.95)}
.rk-l{color:#6d675e}.rk-b{min-height:48px;font-size:17px}.rk-tags{display:none}.rk-n{background:#f3f1ee;border:0;color:#4a4340;margin-top:0}`;
const js = `<script>
const V=${JSON.stringify(vids)};
document.querySelectorAll('video[data-v]').forEach(v=>{v.src=V[v.dataset.v];});
function sw(i){document.querySelectorAll('.w').forEach(e=>e.hidden=!e.classList.contains('w'+i));document.querySelectorAll('.sw button').forEach((b,j)=>b.classList.toggle('on',j===i));
document.querySelectorAll('.w'+i+' video').forEach(v=>v.play&&v.play().catch(()=>{}));}
let tick=0;setInterval(()=>{tick++;
document.querySelectorAll('.tr1').forEach(t=>{const s=JSON.parse(t.dataset.seq),k=tick%s.length,v=t.querySelector('video');v.src=V[s[k].x];v.play().catch(()=>{});
t.querySelector('.tr1-p').textContent=s[k].p;t.querySelector('.tr1-c b').textContent=s[k].n;t.querySelectorAll('.tr1-d i').forEach((d,j)=>d.classList.toggle('on',j===k));});
document.querySelectorAll('.tr2').forEach(t=>{const s=JSON.parse(t.dataset.seq),vs=t.querySelectorAll('video'),j=tick%3,v=vs[j];v.src=V[s[(tick+j)%s.length].x];v.play().catch(()=>{});});
},1100);
</script>`;
fs.writeFileSync(path.join(D, 'overview-mock.html'), `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>מסך אימון חדש - הדמיה</title>
<style>${css}</style>
<h1>מסך אימון חדש: הדמיה</h1>
<p class="lead">רק דף סקירה. האפליקציה לא השתנתה. נתונים אמיתיים מהספרייה. בכל רכיב שתי גרסאות, וכולן מתחילות "לא נבחר": סמן ✅ על הכיוון שמתאים, ואז "העתק החלטות". העצימות היא הערכה: לפי היחס בין עבודה למנוחה בחלק העיקרי, הרמה הממוצעת והאם יש קפיצות.</p>
<div class="sw"><button class="on" onclick="sw(0)">${esc(WS[0].t)}</button><button onclick="sw(1)">${esc(WS[1].t)}</button></div>
${html}${kit.bar}${kit.js}${js}</html>`);
console.log('ok', (fs.statSync(path.join(D, 'overview-mock.html')).size / 1e6).toFixed(2) + ' MB', WS.map((w) => ({ id: w.id, min: w.min, fire: w.fire, level: w.level, jumps: w.jumps, eq: w.eq, rows: w.rows.length, load: w.load })));
