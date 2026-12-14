// node results.mjs -> results.html: the BOSU production round so far - per move the trainer's sent clip beside the result and the
//   loop, the phase frames (trainer over result, for the ball), the loop's last frame beside its first, the pose check and what
//   the eye saw. Everything embedded (his phone shows "?" for side files).
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const FF = path.join(process.env.TEMP,'fftool','node_modules','ffmpeg-static','ffmpeg.exe'), W = path.join(process.env.TEMP,'yt-vJC','res'); fs.mkdirSync(W,{recursive:true});
const small = (f,tag) => { const o=path.join(W,tag+'.mp4'); execFileSync(FF,['-y','-loglevel','error','-i',f,'-an','-vf','scale=360:-2','-c:v','libx264','-crf','30','-pix_fmt','yuv420p','-movflags','+faststart',o]); return 'data:video/mp4;base64,'+fs.readFileSync(o).toString('base64'); };
const jpg = (f,w,tag) => { const o=path.join(W,tag+'.jpg'); execFileSync(FF,['-y','-loglevel','error','-i',f,'-vf',`scale=${w}:-2`,'-q:v','4',o]); return 'data:image/jpeg;base64,'+fs.readFileSync(o).toString('base64'); };
const P = JSON.parse(fs.readFileSync(path.join(D,'prod.json'),'utf8')).items;
const EYE = {
 1: ['נכשל - הלולאה', 'הבדיקה עברה (הפרש מרבי 6°). הכדור תקין: הפוך כמו אצל המאמנת, אטום, אחד, צמוד לרצפה ובאותה צורה. הנדנוד לשני הצדדים נראה. אבל הלולאה לא נסגרת: בתפר כל הגוף זז אחורה לאורכו, r 5.07 בחיתוך ישר ובהלוך-חזור. מעל 3, ולכן לא עולה לאפליקציה.'],
 4: ['עבר', 'הבדיקה עברה (הפרש מרבי 8°, טווח המרפק 91 מול 93). הכדור תקין: הפוך, הפלטפורמה למעלה, אטום, אחד, צמוד לרצפה ובאותה צורה. הלולאה: דעיכה, r 1.11, מלמטה ללמטה. בלי תיקון לסת: הראש מופנה לרצפה, והסקיל מתקן רק ראש זקוף.'],
 6: ['נכשל - הבדיקה', 'בעין התוצאה עוקבת אחרי המאמנת: התמתחות לאחור מעל הכדור, כפיפה למעלה, וחזרה. הכדור תקין. הבדיקה מכשילה (46°, וטווחים), אבל המספרים בצד המאמנת בלתי אפשריים: מרפק שזז 220° וכתף 245°. MediaPipe מתבלבל אצלה בשכיבה מעל הכדור עם ידיים מאחורי הראש. גם הלולאה מעל 3 (r 16.6): הקטע הוא 9.6 שניות בקצב שלה, הצעד בין פריימים זעיר (0.51), וכל הבדל נראה ענק לידו. בתפר עצמו ההבדל 8.4%.'],
 7: ['נכשל - הבדיקה', 'בעין התוצאה תואמת: בשלב 2 עולה הרגל הקרובה ובשלב 4 הרחוקה, כמו אצל המאמנת, והכפיפה מוחזקת. הכדור תקין. הבדיקה מכשילה בגלל רגע אחד (3.67 ש\'): MediaPipe קרא אצל המאמנת רק זרוע אחת, בסימן הפוך (מרפק +66 במקום כ-110- בכל שאר הרגעים), והשווה אותה לזרוע השנייה של הדמות. זו החלפת צדדים בקריאה, לא כיפוף הפוך. הלולאה: חיתוך ישר, r 2.47.'],
};
let rows = '';
for (const n of [1,4,6,7]) {
  const it = P.find(x=>x.n===n), dir = path.join(D,it.dir), ck = JSON.parse(fs.readFileSync(path.join(dir,'check.json'),'utf8'));
  const lp = JSON.parse(fs.readFileSync(path.join(dir,'loop.json'),'utf8'));
  rows += `<section><h3>${n}. ${it.en} - <b class="${EYE[n][0]==='עבר'?'ok':'no'}">${EYE[n][0]}</b></h3><p>${EYE[n][1]}</p>
<p dir="ltr" class="n">check: ${ck.verdict} · worst ${ck.worst}° · ${ck.why.join(', ')||'-'} · range (trainer/result) ${Object.entries(ck.rom).map(([k,v])=>k+' '+v[0]+'/'+v[1]).join(' · ')} · facing mismatches ${ck.facing_mismatch}/${ck.read} · loop ${lp.mode} r ${lp.r} · ${it.est} credits</p>
<div class="v"><div><small>המאמנת (נשלח)</small><video src="${small(path.join(dir,'sent.mp4'),'s'+n)}" autoplay loop muted playsinline></video></div>
<div><small>התוצאה</small><video src="${small(path.join(dir,'edit.mp4'),'e'+n)}" autoplay loop muted playsinline></video></div>
<div><small>הלולאה</small><video src="${small(path.join(dir,'loop.mp4'),'l'+n)}" autoplay loop muted playsinline></video></div>
<div><small>הלולאה: הפריים האחרון לצד הראשון</small><img src="${jpg(path.join(dir,'loop-join.jpg'),360,'j'+n)}"></div></div>
<p class="n">השלבים - למעלה המאמנת, למטה התוצאה (לבדיקת הכדור):</p><img class="ph" src="${jpg(path.join(dir,'phases.jpg'),1400,'p'+n)}"></section>`;
}
fs.writeFileSync(path.join(D,'results.html'), `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BOSU - תוצרים</title><style>body{font:15px system-ui;background:#111;color:#eee;max-width:1450px;margin:auto;padding:12px}section{border-top:1px solid #333;padding:10px 0}b{padding:2px 8px;border-radius:9px}.ok{background:#2a6}.no{background:#a33}.n{color:#999;font-size:13px}.v{display:flex;gap:10px;flex-wrap:wrap}.v div{display:flex;flex-direction:column}video,.v img{width:360px;border-radius:6px;background:#000}img.ph{width:100%;border-radius:6px}small{color:#888}</style>
<h1>vJCex3OdKtE (BOSU) - הפקה, נעצרה אחרי 4 תרגילים</h1><p>רצו 1, 4, 6, 7 לפי הסדר. 6 ו-7 נכשלו בבדיקה ברצף, ולכן נעצרתי, כמו שקבעת. בשניהם התוצאה בעין תואמת למאמנת, והכישלון בא ממספרים בצד המאמנת ש-MediaPipe קורא לא נכון כשהיא שוכבת מעל הכדור. שום דבר לא רץ שוב. חיוב: 34 קרדיטים.</p>${rows}`);
console.log('ok');
