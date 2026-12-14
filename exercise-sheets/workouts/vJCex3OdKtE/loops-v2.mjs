// node loops-v2.mjs -> loops-v2.html (Asaf, 14 Dec): the old loop (ve-final: cut at the sent length, sped back, 20 fps, cut or
//   pingpong) beside the new one (ve-loop.py: the result's whole repetition at the model's pace, 24 fps, a short bridge of
//   synthesised frames where the end is not the start), for 21, 15, 10 and 1. The bridge frames below each pair. Embedded.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const b = f => 'data:'+(f.endsWith('.mp4')?'video/mp4':'image/jpeg')+';base64,'+fs.readFileSync(f).toString('base64');
const MODE = {cut:'חיתוך ישר', dissolve:'דעיכה', pingpong:'הלוך-חזור', bridge:'מעבר תנועה', direct:'חיבור ישיר'};
let h = `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>לולאות - ישנה מול חדשה</title>
<style>body{font-family:system-ui,sans-serif;background:#111;color:#eee;margin:0;padding:12px;line-height:1.55}h1{font-size:20px}h2{font-size:17px;margin:26px 0 6px;border-top:1px solid #333;padding-top:14px}
.row{display:flex;gap:6px}.row>div{flex:1 1 0;min-width:0}video,img{width:100%;border-radius:6px;display:block}.cap{font-size:13px;color:#aaa;margin:3px 0 8px}</style>
<h1>לולאות: הישנה מימין, החדשה משמאל</h1>
<p>מה השתנה: המודל מותח את החזרה על כל 4 השניות של הקובץ, והכלי הישן חתך כל תוצאה ב-3.1 שניות (באמצע התנועה), האיץ אותה בחזרה ושמר ב-20 פריימים לשנייה. הכלי החדש לוקח את כל החזרה של התוצאה עד הפריים שהכי דומה להתחלה, בקצב שהמודל הפיק, ב-24 פריימים לשנייה. את הפער שנשאר סוגרים פריימי ביניים, כמה שהתנועה עצמה צריכה (3 עד 8 כאן). אין חיתוך ואין הלוך-חזור.</p>`;
for (const n of [21,15,10,1]) {
  const d = path.join(D,'ve',fs.readdirSync(path.join(D,'ve')).find(x=>x.startsWith(n+'-')&&!x.endsWith('-full')));
  const o = JSON.parse(fs.readFileSync(path.join(d,'loop.json'))), v = JSON.parse(fs.readFileSync(path.join(d,'loop-v2.json')));
  h += `<h2>${n} - ${path.basename(d).replace(/^\d+-/,'')}</h2><div class="row"><div><video src="${b(path.join(d,'loop.mp4'))}" autoplay loop muted playsinline></video><div class="cap">ישנה: ${o.len} ש', ${MODE[o.mode]||o.mode}, 20 פריימים לשנייה</div></div>
<div><video src="${b(path.join(d,'loop-v2.mp4'))}" autoplay loop muted playsinline></video><div class="cap">חדשה: ${v.len} ש', ${MODE[v.mode]} (${v.bridge} פריימים), ${v.fps} פריימים לשנייה${v.pace>1?`, הואטה ×${v.pace} לקצב המקורי`:''}</div></div></div>`;
  if (fs.existsSync(path.join(d,'loop-v2-strip.jpg'))) h += `<img src="${b(path.join(d,'loop-v2-strip.jpg'))}"><div class="cap">פריימי המעבר, משמאל לימין: הפריים האחרון, הפריימים המסונתזים, הפריים הראשון</div>`;
}
fs.writeFileSync(path.join(D,'loops-v2.html'), h+'</html>'); console.log('ok', (fs.statSync(path.join(D,'loops-v2.html')).size/1e6).toFixed(1)+' MB');
