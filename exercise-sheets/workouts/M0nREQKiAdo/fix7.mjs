// node fix7.mjs -> fix7.html: move 7 (one-arm band front raise) re-looped locally, no credits (Asaf, 15 Dec: "no steady pace - it
//   starts very slow, then two fast reps at once"). Wrist height (tools/sheets/ve-wrists.py) over the result: ONE rep, lift 0.5 s,
//   lower 0.8 s, then still - the same shape as hers (over seven of her reps in the 4K source: peak every 3.9 s, lift 0.5 s, lower
//   1.0 s, still 2.3 s). The unevenness was the pingpong: forward + reversed put two reps back to back and then 5 s of standing.
//   The fix is ve-loop on the one rep at --factor=1.06 (her 3.9 s period / the sent 3.68 s) - a uniform pace, so no part of the body
//   is warped - with in-between frames at the seam, which falls in the stillness.
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
import {reviewKit} from '../../../tools/sheets/review-kit.mjs';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1')), d = path.join(D,'ve','7');
const W = path.join(process.env.TEMP,'yt-vJC','prodM'); fs.mkdirSync(W,{recursive:true});
const small = (f,tag) => { const o=path.join(W,tag+'.mp4'); execFileSync('ffmpeg',['-y','-loglevel','error','-i',f,'-an','-vf','scale=400:-2','-c:v','libx264','-crf','28','-pix_fmt','yuv420p','-movflags','+faststart',o]); return 'data:video/mp4;base64,'+fs.readFileSync(o).toString('base64'); };
const img = f => 'data:image/jpeg;base64,'+fs.readFileSync(f).toString('base64');
const L = JSON.parse(fs.readFileSync(path.join(d,'loop.json'),'utf8'));
const kit = reviewKit('M0nREQKiAdo-fix7','M0nREQKiAdo');
fs.writeFileSync(path.join(D,'fix7.html'), `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>M0nREQKiAdo 7 - קצב אחיד</title>
<style>body{font-family:system-ui,sans-serif;background:#111;color:#eee;padding:12px;line-height:1.5;max-width:900px;margin:auto}.row{display:flex;gap:6px}.row>div{flex:1 1 0;min-width:0}video,img{width:100%;border-radius:6px;display:block}.cap{font-size:13px;color:#aaa;margin:3px 0 12px}${kit.css}</style>
<h1 style="font-size:20px">7 - One-Arm Band Front Raise: קצב אחיד</h1>
<p>מקומי, בלי קרדיטים. מדדתי את גובה פרק היד לאורך התוצאה: יש בה <b>חזרה אחת</b>, הרמה ב-0.5 ש', הורדה ב-0.8 ש', ואז עמידה. אצלה, על פני שבע חזרות בסרטון המקורי: חזרה כל 3.9 ש', הרמה 0.5, הורדה 1.0, עמידה 2.3. כלומר החזרה עצמה כבר בקצב שלה.</p>
<p>חוסר האחידות בא מלולאת ההלוך-חזור: קדימה ואחורה הצמידו שתי חזרות מהירות, ואחריהן כ-5 ש' של עמידה. התיקון: לולאה ישירה מהחזרה האחת, במחזור של 3.88 ש' (שלה 3.9), עם 8 פריימי ביניים בחיבור, שנופל בזמן העמידה. האצה אחידה של 6% בלבד, בלי יישור מקומי, ולכן הגוף לא מתעוות.</p>
<div class="row" dir="ltr"><div><video src="${small(path.join(d,'loop.mp4'),'f7old')}" autoplay loop muted playsinline></video><div class="cap" dir="rtl">לפני: הלוך-חזור (${L.len} ש')</div></div>
<div><video src="${small(path.join(d,'loop-even.mp4'),'f7new')}" autoplay loop muted playsinline></video><div class="cap" dir="rtl">אחרי: חזרה אחת אחידה (3.88 ש')</div></div>
<div><video src="data:video/mp4;base64,${fs.readFileSync(path.join(d,'her-3reps.mp4')).toString('base64')}" autoplay loop muted playsinline></video><div class="cap" dir="rtl">היא, שלוש חזרות ברצף</div></div></div>
<img src="${img(path.join(d,'loop-even-strip.jpg'))}"><div class="cap">החיבור של הלולאה: סוף החזרה, פריימי הביניים, וההתחלה</div>
${kit.box('7','7 · הלולאה האחידה')}${kit.bar}${kit.js}</html>`);
console.log('ok', (fs.statSync(path.join(D,'fix7.html')).size/1e6).toFixed(1)+' MB');
