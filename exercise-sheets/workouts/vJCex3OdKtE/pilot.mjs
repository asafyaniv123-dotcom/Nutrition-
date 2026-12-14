// node pilot.mjs -> pilot.html: the BOSU pilot (6 and 14) - the trainer's clip, the edit and the loop side by side, with the pose
// check, and what the eye saw (Asaf, 14 Dec: two moves first, the rest only after his yes). Everything embedded.
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const FF = path.join(process.env.TEMP,'fftool','node_modules','ffmpeg-static','ffmpeg.exe'), W = path.join(process.env.TEMP,'yt-vJC','p'); fs.mkdirSync(W,{recursive:true});
const small = (f,tag) => { const o=path.join(W,tag+'.mp4'); execFileSync(FF,['-y','-loglevel','error','-i',f,'-an','-vf','scale=360:-2','-c:v','libx264','-crf','30','-pix_fmt','yuv420p','-movflags','+faststart',o]); return 'data:video/mp4;base64,'+fs.readFileSync(o).toString('base64'); };
const P = JSON.parse(fs.readFileSync(path.join(D,'prod.json'),'utf8'));
const EYE = {
 6: ['נכשל - טעות שלי בחיתוך', 'הכדור תקין: אפור כהה, אטום, אחד, צמוד לרצפה, ובאותה צורה לאורך כל הקטע. אבל הקטע ששלחתי הוא רק חצי מהחזרה - ההתמתחות לאחור, בלי הכפיפה למעלה - והתוצאה עושה בדיוק אותו דבר. הבדיקה מכשילה (טווח המרפק 0 מול 21). הרצה חוזרת עם חזרה מלאה הייתה עוברת את התקרה של 10, ולכן לא ניסיתי. בסבב המלא: חיתוך מחדש של חזרה מלאה (התמתחות → כפיפה).'],
 14: ['עבר', 'הכדור תקין: אטום, אחד, מונח על הרצפה, הירך יושבת עליו כמו אצל המאמנת. הרגל עולה ויורדת באותו טווח, החזה לכיוון המצלמה כמו אצלה. הלולאה: הלוך-חזור (הלוך ישר נתן r 4.97, מעל 3).'],
};
let rows = '';
for (const n of [6,14]) {
  const it = P.items.find(x=>x.n===n), dir = path.join(D,it.dir), ck = JSON.parse(fs.readFileSync(path.join(dir,'check.json'),'utf8'));
  const lp = fs.existsSync(path.join(dir,'loop.json')) ? JSON.parse(fs.readFileSync(path.join(dir,'loop.json'),'utf8')) : null;
  rows += `<section><h3>${n}. ${it.en} - <b class="${EYE[n][0]==='עבר'?'ok':'no'}">${EYE[n][0]}</b></h3><p>${EYE[n][1]}</p>
<p dir="ltr" class="n">check: ${ck.verdict} · worst angle ${ck.worst}° · ${ck.why.join(', ')||'-'} · range ${Object.entries(ck.rom).map(([k,v])=>k+' '+v[0]+'/'+v[1]).join(' · ')} · facing mismatches ${ck.facing_mismatch}/${ck.read}${lp?` · loop ${lp.mode||'cut'} r ${lp.r}`:''} · 8 credits</p>
<div class="v"><div><small>המאמנת (הקטע שנשלח)</small><video src="${small(path.join(dir,'sent.mp4'),'s'+n)}" autoplay loop muted playsinline></video></div>
<div><small>התוצאה</small><video src="${small(path.join(dir,'edit.mp4'),'e'+n)}" autoplay loop muted playsinline></video></div>
<div><small>הלולאה</small><video src="${small(path.join(dir,'loop.mp4'),'l'+n)}" autoplay loop muted playsinline></video></div></div></section>`;
}
fs.writeFileSync(path.join(D,'pilot.html'), `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BOSU - פיילוט</title><style>body{font:15px system-ui;background:#111;color:#eee;max-width:1150px;margin:auto;padding:12px}section{border-top:1px solid #333;padding:10px 0}b{padding:2px 8px;border-radius:9px}.ok{background:#2a6}.no{background:#a33}.n{color:#999;font-size:13px}.v{display:flex;gap:10px;flex-wrap:wrap}.v div{display:flex;flex-direction:column}video{width:360px;border-radius:6px;background:#000}small{color:#888}</style>
<h1>vJCex3OdKtE (BOSU) - פיילוט</h1><p>שני תרגילים. בסרטון אין תרגיל בעמידה על הכדור (כולו בפלאנק, בשכיבה ובגשר), ולכן: 6 - שכיבה על הגב מעל הכדור, 14 - שכיבה על הצד עליו. ייחוס: figure-floor (x382). בפרומפט: משפט הכדור שלך מילה במילה, משפט התנוחה, משפט הכיוון, משפט הראש ומשפט הלולאה. חיוב: 16 קרדיטים.</p>${rows}`);
console.log('ok');
