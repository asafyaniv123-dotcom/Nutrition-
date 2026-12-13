// node exercise-sheets/workouts/3guGRzS1oLA/results.mjs -> results.html: every produced move, the trainer's sent clip beside the result,
//   the loop with its last frame beside its first (loop-join.jpg) and r, and the numbers of the pose check (Asaf, 13 Dec).
//   Everything embedded (his phone shows "?" for side files). Reads prod.json, ve/<n>-*/{sent|clip,edit,loop}.mp4, check.json, loop.json.
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const FF = path.join(process.env.TEMP,'fftool','node_modules','ffmpeg-static','ffmpeg.exe');
const P = JSON.parse(fs.readFileSync(path.join(D,'prod.json'),'utf8'));
const NOTE = {5:'בצד, בלי הדגמה (אסף, 13.12)', 8:'בצד, בלי הדגמה (אסף, 13.12)'};
const small = (f, tag, trim) => { const o = f.replace(/\.mp4$/, `-zz${tag}.mp4`);
  execFileSync(FF,['-y','-loglevel','error',...(trim?['-t',String(trim)]:[]),'-i',f,'-an','-vf','scale=320:-2','-c:v','libx264','-crf','30','-pix_fmt','yuv420p','-movflags','+faststart',o]);
  return 'data:video/mp4;base64,'+fs.readFileSync(o).toString('base64'); };
const img = f => 'data:image/jpeg;base64,'+fs.readFileSync(f).toString('base64');
const vid = u => `<video src="${u}" autoplay loop muted playsinline></video>`;
let rows = '', n0 = {pass:0, fail:0};
for (const it of P.items) {
  const dn = fs.readdirSync(path.join(D,'ve')).find(x => x.startsWith(it.n + '-')); if (!dn) continue;
  const d = path.join(D,'ve',dn); if (!fs.existsSync(path.join(d,'edit.mp4'))) continue;
  const src = fs.existsSync(path.join(d,'sent.mp4')) ? 'sent.mp4' : 'clip.mp4';
  const ck = fs.existsSync(path.join(d,'check.json')) ? JSON.parse(fs.readFileSync(path.join(d,'check.json'),'utf8')) : null;
  const lp = fs.existsSync(path.join(d,'loop.json')) && ck?.verdict === 'pass' ? JSON.parse(fs.readFileSync(path.join(d,'loop.json'),'utf8')) : null;
  if (ck) n0[ck.verdict === 'pass' ? 'pass' : 'fail']++;
  const ship = ck?.verdict === 'pass' && lp && (lp.r <= 3 || lp.mode === 'pingpong') && !NOTE[it.n];
  const st = NOTE[it.n] || (ck?.verdict !== 'pass' ? `נכשל בבדיקה (${ck?.worst}°)` : !lp ? 'בלי לולאה' : lp.r > 3 && lp.mode !== 'pingpong' ? `לולאה לא נסגרת (r ${lp.r}) - לא עולה` : 'עבר');
  const tbl = ck ? `<table><tr><th>שנייה</th><th>ברך</th><th>ירך</th><th>גו</th></tr>${ck.moments.map(m => m.read ? `<tr class="${Math.max(m.knee,m.hip,m.trunk)>ck.limit?'bad':''}"><td>${m.t}</td><td>${m.knee}°</td><td>${m.hip}°</td><td>${m.trunk}°</td></tr>` : `<tr><td>${m.t}</td><td colspan=3>לא נקרא</td></tr>`).join('')}</table>` : '';
  rows += `<section class="${ship?'ok':'no'}"><h3>${it.n}. ${it.en} - <b>${st}</b></h3>
<p>טווח ${it.start}-${it.end} ש' (${it.len} ש'), נשלח ${it.sent} ש', קצב חוזר ×${it.factor}${lp?` · לולאה: ${lp.mode}, r ${lp.r}, ${lp.len} ש'`:''}${ck?` · בדיקה: הפרש מרבי ${ck.worst}° (סף ${ck.limit}°)`:''}</p>
<div class="row"><div><small>המאמנת (נשלח)</small>${vid(small(path.join(d,src),'s'))}</div><div><small>התוצאה</small>${vid(small(path.join(d,'edit.mp4'),'e',it.sent))}</div>${lp?`<div><small>הלולאה</small>${vid(small(path.join(d,'loop.mp4'),'l'))}</div>`:''}</div>
${lp&&fs.existsSync(path.join(d,'loop-join.jpg'))?`<div><small>הפריים האחרון לצד הראשון</small><br><img src="${img(path.join(d,'loop-join.jpg'))}"></div>`:''}${tbl}</section>`;
}
fs.writeFileSync(path.join(D,'results.html'), `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>3guGRzS1oLA - תוצרים</title>
<style>body{font:15px system-ui;background:#111;color:#eee;max-width:1000px;margin:auto;padding:12px}section{border-top:1px solid #333;padding:10px 0}h3{margin:4px 0}.ok h3 b{color:#5d5}.no h3 b{color:#e66}p{color:#aaa;font-size:13px;margin:2px 0 6px}.row{display:flex;gap:8px;flex-wrap:wrap}.row div{display:flex;flex-direction:column}video{width:300px;border-radius:6px;background:#000}img{max-width:100%;border-radius:6px}small{color:#888}table{border-collapse:collapse;margin-top:6px;font-size:13px}td,th{border:1px solid #333;padding:2px 8px}.bad td{color:#e66}</style>
<h1>3guGRzS1oLA - תוצרים</h1><p>בבדיקה: עברו ${n0.pass}, נכשלו ${n0.fail}. הבדיקה: MediaPipe על הקטע שנשלח ועל התוצאה, זוויות ברך, ירך וגו בשש נקודות (±0.25 ש'), הפרש מעל 25° = נכשל.</p>${rows}`);
console.log('ok', n0);
