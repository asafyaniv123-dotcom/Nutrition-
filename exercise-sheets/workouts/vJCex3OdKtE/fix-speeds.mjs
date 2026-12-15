// node fix-speeds.mjs -> fix-speeds.html: 6 and 15 at three speeds each, he picks one (Asaf, 15 Dec, the evening: 6 too slow -
//   "hers too"; 15 far too fast at 1.33 s). 15: 2.0, 2.5, 3.0 s a circle; 6: 4.5, 5.5, 6.5 s a rep. Each ve-loop.py --target (one
//   uniform pace, in-between frames where it slows, 24 fps), each through loop-check.py (one rep, +-10% of the asked length).
//   Every version starts "not chosen": he approves one per exercise. And 14: the approved 1.88 s splice, beside the same splice at
//   2.5 s - the new rule's floor for control moves (2.5-6 s), which the approved one is under; the approved one starts approved.
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
import {reviewKit} from '../../../tools/sheets/review-kit.mjs';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const SRC = path.join(process.env.TEMP,'yt-vJC','hd.mp4'), W = path.join(process.env.TEMP,'yt-vJC','fixspeeds'); fs.mkdirSync(W,{recursive:true});
const b64 = (o) => 'data:video/mp4;base64,'+fs.readFileSync(o).toString('base64');
const small = (f,tag) => { const o=path.join(W,tag+'.mp4'); execFileSync('ffmpeg',['-y','-loglevel','error','-i',f,'-an','-vf','scale=300:-2','-c:v','libx264','-crf','28','-pix_fmt','yuv420p','-movflags','+faststart',o]); return b64(o); };
const her = (a,b,[w,h,x,y],tag) => { const o=path.join(W,tag+'.mp4');
  execFileSync('ffmpeg',['-y','-loglevel','error','-ss',String(a),'-t',String(b-a),'-i',SRC,'-an','-vf',`crop=${w}:${h}:${x}:${y},scale=300:-2`,'-c:v','libx264','-crf','28','-pix_fmt','yuv420p','-movflags','+faststart',o]); return b64(o); };
const PY = path.join(process.env.TEMP,'rbg','Scripts','python.exe');
const check = (f,rep,hr,expect) => { let out; try { out = execFileSync(PY,['-I','tools/sheets/loop-check.py',f,'--rep='+rep,'--kind=control','--expect='+expect,'--her-returns='+hr],{encoding:'utf8'}); } catch (e) { out = e.stdout; } return JSON.parse(out); };
const NOT = 'לא נבחר';
const M = [
  { n:'6', dir:'ve/6-bosu-extension-crunch-full', en:'BOSU back extension to crunch', rep:9.5, hr:1, a:205.25, b:214.75, crop:[934,524,506,556],
    txt:'אצלה 9.5 ש\' לחזרה. שלוש גרסאות מהירות יותר, האצה אחידה של החזרה האחת מהתוצאה.', v:[['4.5','loop-t4.5.mp4',NOT],['5.5','loop-t5.5.mp4',NOT],['6.5','loop-t6.5.mp4',NOT]] },
  { n:'15', dir:'ve/15-bosu-side-top-leg-circles', en:'BOSU side-lying top-leg circles', rep:1.32, hr:0, a:571.67, b:579.62, crop:[986,554,436,526],
    txt:'אצלה 1.32 ש\' לעיגול. שלוש גרסאות איטיות יותר, אותו עיגול אחד מהתוצאה.', v:[['2.0','loop-t2.0.mp4',NOT],['2.5','loop-t2.5.mp4',NOT],['3.0','loop-t3.0.mp4',NOT]] },
  { n:'14', dir:'ve/14-bosu-side-top-leg-lift-arm-up', en:'BOSU side-lying top-leg lift', rep:1.91, hr:0, a:534.04, b:541.67, crop:[986,554,436,526],
    txt:'אישרת את החיבור ב-1.88 ש\', והוא נכנס כך. לפי הכלל החדש (תרגילי שליטה 2.5-6 ש\') הוא מתחת לרצפה, אז לידו אותו חיבור ב-2.5 ש\'. אם תבחר ב-2.5, סמן ❌ על 1.88 ו-✅ על 2.5.', v:[['1.88','loop-rep.mp4',undefined],['2.5','loop-t2.5.mp4',NOT]] },
];
const kit = reviewKit('vJCex3OdKtE-fix-speeds','vJCex3OdKtE');
let body = '';
for (const m of M) {
  const d = path.join(D, m.dir);
  body += `<h2>${m.n} · ${m.en}</h2><p>${m.txt}</p><div class="row" dir="ltr"><div><video src="${her(m.a,m.b,m.crop,'her'+m.n)}" autoplay loop muted playsinline></video><div class="cap" dir="rtl">היא: חזרה ${m.rep} ש'</div></div></div>`;
  for (const [t, f, pre] of m.v) {
    const c = check(path.join(d,f), m.rep, m.hr, t);
    if (!c.pass) throw new Error(m.n + ' ' + t + ': fails its check - it does not go on the page');
    body += `<div class="row" dir="ltr"><div><video src="${small(path.join(d,f),'v'+m.n+'-'+t)}" autoplay loop muted playsinline></video></div>
<div class="cap2" dir="rtl"><b>${t} ש' ${m.n === '15' ? 'לעיגול' : 'לחזרה'}</b><br>${c.len.toFixed(2)} ש' · חזרה אחת · ${c.in_range ? 'בתוך הטווח 2.5-6' : 'מחוץ לטווח 2.5-6'}</div></div>
${kit.box(m.n + '@' + t, m.n + ' · ' + t + ' ש\'', pre)}`;
  }
}
fs.writeFileSync(path.join(D,'fix-speeds.html'), `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>vJCex3OdKtE 6, 15, 14 - מהירות</title>
<style>body{font-family:system-ui,sans-serif;background:#111;color:#eee;padding:12px;line-height:1.5;max-width:900px;margin:auto}h2{font-size:17px;margin-top:26px}.row{display:flex;gap:10px;align-items:center;margin-top:10px}.row>div:first-child{flex:0 0 55%}video{width:100%;border-radius:6px;display:block}.cap,.cap2{font-size:13px;color:#aaa}${kit.css}</style>
<h1 style="font-size:20px">vJCex3OdKtE · 6 ו-15: בחר מהירות אחת לכל תרגיל</h1>
<p>מקומי, בלי קרדיטים. כל גרסה: שינוי מהירות אחיד של חזרה אחת מהתוצאה, עם השלמת פריימים כשמאטים, 24fps, ועברה את בדיקת הסיום (חזרה אחת, האורך שביקשת ±10%). כל הגרסאות מתחילות "לא נבחר": סמן ✅ על אחת בכל תרגיל, ואז "העתק החלטות".</p>
${body}${kit.bar}${kit.js}</html>`);
console.log('ok', (fs.statSync(path.join(D,'fix-speeds.html')).size/1e6).toFixed(1)+' MB');
