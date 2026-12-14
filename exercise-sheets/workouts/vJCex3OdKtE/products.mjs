// node products.mjs -> products.html: the round of 14 Dec (13, 15, 16, 19, 21, 23, the retry of 4, holds 2 and 3) for Asaf's eye -
//   per move the trainer's clip beside the result loop, the equipment and feet sheets (trainer left, result right), the loop and
//   the pose check; per hold the trainer's frame beside the finished figure and the face close-ups. Everything embedded.
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const FF = path.join(process.env.TEMP,'fftool','node_modules','ffmpeg-static','ffmpeg.exe'), W = path.join(process.env.TEMP,'yt-vJC','prod'), POST = path.join(process.env.TEMP,'yt-vJC','post'); fs.mkdirSync(W,{recursive:true});
const small = (f,tag) => { const o=path.join(W,tag+'.mp4'); execFileSync(FF,['-y','-loglevel','error','-i',f,'-an','-vf','scale=360:-2','-c:v','libx264','-crf','30','-pix_fmt','yuv420p','-movflags','+faststart',o]); return 'data:video/mp4;base64,'+fs.readFileSync(o).toString('base64'); };
const jpg = (f,w,tag) => { const o=path.join(W,tag+'.jpg'); execFileSync(FF,['-y','-loglevel','error','-i',f,'-vf',`scale=${w}:-2`,'-q:v','5',o]); return 'data:image/jpeg;base64,'+fs.readFileSync(o).toString('base64'); };
const dir = n => path.join(D,'ve',fs.readdirSync(path.join(D,'ve')).find(d => d.startsWith(n+'-') && !d.endsWith('-full')));
const MOVES = {
 13: ['כישלון אמיתי', 'נעליים עם שרוכים על הרגליים (המאמנת יחפה), והבדיקה נכשלה: 29°, הגוף פונה לאחור במקום בפרופיל. מסומן, והסבב המשיך.'],
 15: ['עבר, לולאה חלשה', 'הבדיקה עברה (6°). הכדור אחד ותואם, יחף. הלולאה: חיתוך ישר עם r 2.56, רק 0.9 שניות של תנועה.'],
 16: ['עבר', 'הבדיקה עברה (7°). הכדור אחד ותואם, יחף. הלולאה: דעיכה, r 0.95.'],
 19: ['עבר', 'הבדיקה עברה (24°, נקראו רק 3 מתוך 6 רגעים). הכדור על הבסיס שלו ותואם, יחף. הלולאה: דעיכה, r 1.08.'],
 21: ['עבר', 'הבדיקה עברה (15°). הכדור שלם ותואם, יחף, כפות הרגליים מכופפות כמו אצלה. הלולאה: חיתוך ישר, r 1.7.'],
 23: ['עבר', 'הבדיקה עברה (10°). הכדור אחד ותואם, יחף. הרגל הבועטת עולה ויורדת כמו אצלה. הלולאה: דעיכה, r 0.8.'],
 4: ['עבר - הניסיון היחיד', 'עם משפט ה-BOSU ההפוך המתוקן: דיסק שחור אחד בלבד למעלה, הכיפה הכחולה על הרצפה, בכל 4 השלבים. יחף. הבדיקה עברה (7°, טווח המרפק 93 מול 84). הלולאה: דעיכה, r 0.63.'],
};
const HOLDS = {
 '2-bosu-plank-knee-to-nose-hold': ['החזקה 2 - ברך לאף', 'התנוחה, הדיסק האחד והרגליים היחפות נכונים. לפנים יש אף ושפתיים עדינים בפרופיל. שתי עריכות אזור (הרגילה, ואחריה "ביצה חלקה") ציירו ראש שני בתוך העיגול עם תפר, ולכן נעצרתי ולא הוצאתי עוד. מוצגת התוצאה הראשונה.'],
 '3-bosu-plank-knee-to-elbow-hold': ['החזקה 3 - ברך למרפק', 'כמו 2: התנוחה, הדיסק והרגליים נכונים. יש אף ושפתיים עדינים. עריכה רגילה לא שינתה, ו"ביצה חלקה" ציירה ראש שני. מוצגת התוצאה הראשונה.'],
};
let h = `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>vJCex3OdKtE - תוצרים 14.12</title>
<style>body{font-family:system-ui,sans-serif;background:#111;color:#eee;margin:0;padding:12px;line-height:1.5}h1{font-size:20px}h2{font-size:17px;margin:28px 0 6px;border-top:1px solid #333;padding-top:16px}
.row{display:flex;gap:6px;flex-wrap:wrap}.row{flex-wrap:nowrap}.row>div{flex:1 1 0;min-width:0}video,img{width:100%;border-radius:6px;display:block}.cap{font-size:13px;color:#aaa;margin:3px 0 10px}.v{font-weight:700}.ok{color:#8d8}.bad{color:#f88}.mid{color:#fc6}</style>
<h1>vJCex3OdKtE - תוצרים, 14.12</h1><p>בכל זוג: המאמנת משמאל, התוצאה מימין. הציוד וכפות הרגליים באותו סדר. אף אחד מאלה עוד לא נכנס לאפליקציה.</p>`;
for (const [n,[v,txt]] of Object.entries(MOVES)) {
  const d = dir(n), ck = JSON.parse(fs.readFileSync(path.join(d,'check.json'),'utf8'));
  const cls = v.startsWith('עבר')? (v.includes('חלשה')?'mid':'ok') : 'bad';
  h += `<h2>${n} - ${path.basename(d).replace(/^\d+-/,'')}</h2><p class="v ${cls}">${v}</p><p>${txt}</p>`;
  h += `<div class="row" dir="ltr"><div><video src="${small(path.join(d,'sent.mp4'),n+'s')}" autoplay loop muted playsinline></video><div class="cap" dir="rtl">המאמנת</div></div><div><video src="${small(path.join(d,'loop.mp4'),n+'l')}" autoplay loop muted playsinline></video><div class="cap" dir="rtl">הלולאה</div></div></div>`;
  for (const [k,t] of [['equip','הציוד, בכל שלב'],['feet','כפות הרגליים, בכל שלב']]) { const f = path.join(POST,`${n}-${k}.jpg`); if (fs.existsSync(f)) h += `<img src="${jpg(f,900,n+k)}"><div class="cap">${t}</div>`; }
  h += `<div class="cap">בדיקת התנוחה: ${ck.verdict}, הפרש מרבי ${ck.worst}°${ck.why&&ck.why.length? ' - '+ck.why.join('; '):''}</div>`;
}
for (const [k,[t,txt]] of Object.entries(HOLDS)) {
  const d = path.join(D,'holds',k);
  h += `<h2>${t}</h2><p class="v mid">ההחלטה שלך: הפנים</p><p>${txt}</p><div class="row" dir="ltr"><div><img src="${jpg(path.join(d,'full.png'),700,k+'r')}"><div class="cap" dir="rtl">המאמנת</div></div><div><img src="${jpg(path.join(d,'final.png'),700,k+'f')}"><div class="cap" dir="rtl">התוצאה (ניסיון ראשון)</div></div></div>`;
  h += `<img src="${jpg(path.join(d,'final-egg.png'),700,k+'e')}"><div class="cap">עריכת הפנים השנייה - הראש הכפול, לא בשימוש</div>`;
}
fs.writeFileSync(path.join(D,'products.html'), h+'</html>'); console.log('ok', (fs.statSync(path.join(D,'products.html')).size/1e6).toFixed(1)+' MB');
