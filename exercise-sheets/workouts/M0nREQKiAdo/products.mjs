// node products.mjs -> products.html: the M0nREQKiAdo round of 15 Dec (KayKay band) for Asaf's eye, with the decision buttons of
//   tools/sheets/review-kit.mjs. Per move: the clip that was sent beside the result loop; the phase sheet (her above, the result
//   below - the band of each side by side at every phase: one band, whole, taut, the same grip); the figure count strip; and the
//   checks (figures, pose with bend direction, facing, jumps, loop tool). Verdicts are mine, by eye, in verdict.json, the tools'
//   numbers beside them; the cost line is read from transactions. Everything embedded (his phone shows no side files).
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
import {reviewKit} from '../../../tools/sheets/review-kit.mjs';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const W = path.join(process.env.TEMP,'yt-vJC','prodM'); fs.mkdirSync(W,{recursive:true});
const small = (f,tag,w=360) => { const o=path.join(W,tag+'.mp4'); execFileSync('ffmpeg',['-y','-loglevel','error','-i',f,'-an','-vf',`scale=${w}:-2`,'-c:v','libx264','-crf','30','-pix_fmt','yuv420p','-movflags','+faststart',o]); return 'data:video/mp4;base64,'+fs.readFileSync(o).toString('base64'); };
const jpg = (f,w,tag) => { const o=path.join(W,tag+'.jpg'); execFileSync('ffmpeg',['-y','-loglevel','error','-i',f,'-vf',`scale=${w}:-2`,'-q:v','5',o]); return 'data:image/jpeg;base64,'+fs.readFileSync(o).toString('base64'); };
const P = JSON.parse(fs.readFileSync(path.join(D,'prod.json'),'utf8')).items;
const V = JSON.parse(fs.readFileSync(path.join(D,'verdict.json'),'utf8'));
const kit = reviewKit('M0nREQKiAdo-products', 'M0nREQKiAdo');
const cls = v => v==='pass'?'ok':v==='mark'?'mid':'bad', word = {pass:'עבר', mark:'עבר בעין, הכלי סימן', fail:'כישלון אמיתי'};
let h = `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>M0nREQKiAdo - תוצרים 15.12</title>
<style>body{font-family:system-ui,sans-serif;background:#111;color:#eee;margin:0;padding:12px;line-height:1.5;max-width:1100px;margin:auto}h1{font-size:20px}h2{font-size:17px;margin:28px 0 6px;border-top:1px solid #333;padding-top:16px}
.row{display:flex;gap:6px}.row>div{flex:1 1 0;min-width:0}video,img{width:100%;border-radius:6px;display:block}.cap{font-size:13px;color:#aaa;margin:3px 0 10px}.v{font-weight:700}.ok{color:#8d8}.bad{color:#f88}.mid{color:#fc6}table{border-collapse:collapse;font-size:14px}td{border-bottom:1px solid #333;padding:3px 8px}${kit.css}</style>
<h1>KayKay - גומייה 30 דק': תוצרים, 15.12</h1>
<p>${V.summary}</p><p><b>חיוב בפועל:</b> ${V.cost}</p>
<table>${P.map(it=>`<tr><td>${it.n}</td><td dir="ltr">${it.en}</td><td class="${cls(V.moves[it.n].v)}">${word[V.moves[it.n].v]}</td></tr>`).join('')}</table>
<p>${V.other}</p>
<p>בכל תרגיל: משמאל הקטע שנשלח, מימין הלולאה. מתחת: השלבים (שורה עליונה היא, תחתונה התוצאה - הגומייה שלה מעל הגומייה בתוצאה בכל שלב) ורצועת ספירת הדמויות. ברירת המחדל של כל כפתור: מאושר. שום דבר מזה עוד לא נכנס לאפליקציה.</p>`;
for (const it of P) { const n = it.n, d = path.join(D,it.dir), po = JSON.parse(fs.readFileSync(path.join(d,'post.json'),'utf8')), m = V.moves[n];
  h += `<section><h2>${n} - <span dir="ltr">${it.en}</span></h2><p class="v ${cls(m.v)}">${word[m.v]}</p><p>${m.t}</p>`;
  h += `<div class="row" dir="ltr"><div><video src="${small(path.join(d,'sent.mp4'),n+'s')}" autoplay loop muted playsinline></video><div class="cap" dir="rtl">הקטע שנשלח (${it.len} ש' אצלה, נשלח ב-${it.sent})</div></div><div><video src="${small(path.join(d,'loop.mp4'),n+'l')}" autoplay loop muted playsinline></video><div class="cap" dir="rtl">הלולאה (${po.loop.tool}, ${po.loop.len} ש', r ${po.loop.r})</div></div></div>`;
  h += `<img src="${jpg(path.join(d,'phases.jpg'),1000,n+'p')}"><div class="cap">השלבים: היא למעלה, התוצאה למטה</div>`;
  if (fs.existsSync(path.join(d,'loop-strip.jpg'))) h += `<img src="${jpg(path.join(d,'loop-strip.jpg'),1000,n+'j')}"><div class="cap">החיבור של הלולאה, עם פריימי הביניים</div>`;
  h += `<img src="${jpg(path.join(d,'count.jpg'),1000,n+'c')}"><div class="cap">ספירת דמויות: ${po.figures.frames} פריימים; יותר מגוף זוהר אחד ב-${po.figures.multi_blob}; יותר מתנוחה אחת ב-${po.figures.multi_pose}</div>`;
  h += `<div class="cap">בדיקת התנוחה (כולל כיוון הכיפוף): ${po.verdict}, הפרש מרבי ${po.worst}°${po.why&&po.why.length? ' - '+po.why.join('; '):''}. כיוון הגוף: שונה ב-${po.facing}. קפיצות בין פריימים: ${po.jumps.length? po.jumps.map(j=>JSON.stringify(j)).join(', '):'אין'}. הלולאה: ${po.loop.tool}; סוף החזרה אצל המודל ${po.loop.rep_end} ש' מתוך ${po.loop.sent} שנשלחו.</div>`;
  h += kit.box(n, `${n} · ${it.en}`) + '</section>';
}
fs.writeFileSync(path.join(D,'products.html'), h+kit.bar+kit.js+'</html>'); console.log('ok', (fs.statSync(path.join(D,'products.html')).size/1e6).toFixed(1)+' MB');
