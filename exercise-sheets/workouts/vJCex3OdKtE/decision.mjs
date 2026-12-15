// node decision.mjs -> decision.html: ONE decision page for everything produced from vJCex3OdKtE (BOSU, 14 Dec), out of dev for two
//   days because it was never reviewed together (Asaf, 15 Dec). Per move: the trainer's sent clip beside the loop in use today (which
//   one, and why: decide-loops.mjs -> loops-now.json), the pose check and what was already decided by eye on 14 Dec. Per hold (FLUX,
//   2 and 3): her frame beside the figure. Approved by default; a move he already turned down starts rejected with its reason
//   (review-kit's third argument). Everything embedded; no credits.
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
import {reviewKit} from '../../../tools/sheets/review-kit.mjs';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const W = path.join(process.env.TEMP,'yt-vJC','decision'); fs.mkdirSync(W,{recursive:true});
const small = (f,tag) => { const o=path.join(W,tag+'.mp4'); execFileSync('ffmpeg',['-y','-loglevel','error','-i',f,'-an','-vf','scale=360:-2,fps=24','-c:v','libx264','-crf','30','-pix_fmt','yuv420p','-movflags','+faststart',o]); return 'data:video/mp4;base64,'+fs.readFileSync(o).toString('base64'); };
const pic = (f,tag) => { const o=path.join(W,tag+'.jpg'); execFileSync('ffmpeg',['-y','-loglevel','error','-i',f,'-vf','scale=480:-2','-q:v','5',o]); return 'data:image/jpeg;base64,'+fs.readFileSync(o).toString('base64'); };
const LN = JSON.parse(fs.readFileSync(path.join(D,'loops-now.json'),'utf8'));
// the Hebrew name of each move, and what was decided by eye on 14 Dec (open-tasks, commits fcf8d25 67d2cac 957cd89 182f02d)
const HE = {
  1: ['פלאנק על BOSU, נדנוד מצד לצד', 'אושר ב-14.12. בדיקת התנוחה עוברת.'],
  4: ['שכיבת סמיכה לטרייספס על הברכיים על BOSU', 'הניסיון הראשון נפסל (דיסק שני); זה הניסיון היחיד החוזר, דיסק אחד.'],
  6: ['פשיטת גב לכפיפת בטן על BOSU', 'אושר ב-14.12. הבדיקה "נכשלה" בצד שלה: MediaPipe קורא אותה לא נכון מעל הכיפה (מרפק 220°).'],
  7: ['כפיפת בטן עם צעדה על BOSU', 'אושר ב-14.12, אותה סיבה כמו 6.'],
  8: ['כפיפת בטן עם צעדה וסיבוב על BOSU', 'אושר "כמו שהוא" ב-14.12: הבדיקה 43 על טווח הברך, בעין נכון, יחף.'],
  9: ['כפיפת בטן עם סיבוב לברך אחת על BOSU', 'אושר "כמו שהוא" ב-14.12 (הכתף שלה כמעט לא נקראת).'],
  10: ['סיבוב "מסביב לעולם" על BOSU', 'הבדיקה נכשלה רק על טווח ברך שאצלה לא זזה; בעין נכון. הפקה המשיכה אחריו.'],
  12: ['מספריים בשכיבה על הצד על BOSU', 'כמו 10: רק טווח ברך שאצלה לא זזה.'],
  13: ['הרמת שתי רגליים בשכיבה על הצד על BOSU', null],
  14: ['הרמת רגל עליונה ויד למעלה על הצד על BOSU', 'הפיילוט; עבר.'],
  15: ['עיגולי רגל עליונה על הצד על BOSU', 'עבר.'],
  16: ['הרמת רגל באלכסון על הצד על BOSU', 'עבר.'],
  19: ['גשר עם רגליים על BOSU, משיכה פנימה', 'עבר.'],
  21: ['גשר עם רגליים על BOSU, דחיפה החוצה', 'עבר.'],
  23: ['גשר על רגל אחת על BOSU', 'עבר. משמש גם ל-24 (גשר על רגל אחת עם בעיטה).'],
};
const REJECTED = { 13: 'נעל ספורט עם שרוכים - כישלון אמיתי (14.12)' };
const kit = reviewKit('vJCex3OdKtE-decision','vJCex3OdKtE');
const LOOPNAME = { old: 'ישנה (ve-final)', v2: 'חדשה (ve-loop)' };
const MODE = {cut:'חיתוך ישר', dissolve:'דעיכה', pingpong:'הלוך-חזור', bridge:'פריימי ביניים בחיבור', direct:'חיבור ישיר'};
let h = '';
for (const n of Object.keys(LN).map(Number).sort((a,b)=>a-b)) {
  const it = LN[n], dir = path.join(D,it.dir), ck = JSON.parse(fs.readFileSync(path.join(dir,'check.json'),'utf8'));
  const L = it.use === 'v2' ? it.v2 : it.old, file = it.use === 'v2' ? 'loop-v2.mp4' : 'loop.mp4';
  const [he, eye] = HE[n];
  h += `<h2>${n} · ${he}</h2><div class="en">${it.en}</div>
<div class="row" dir="ltr"><div><video src="${small(path.join(dir,'sent.mp4'),'s'+n)}" autoplay loop muted playsinline></video><div class="cap" dir="rtl">שלה (הקטע שנשלח)</div></div>
<div><video src="${small(path.join(dir,file),'l'+n)}" autoplay loop muted playsinline></video><div class="cap" dir="rtl">הלולאה: ${LOOPNAME[it.use]}</div></div></div>
<ul><li><b>לולאה:</b> ${LOOPNAME[it.use]}, ${MODE[L.mode]||L.mode}, ${L.len} ש'. למה: ${it.why}.</li>
<li><b>בדיקת תנוחה:</b> ${ck.verdict === 'pass' ? 'עוברת' : 'נכשלת'} (הסטייה הגדולה ${ck.worst}°)${(ck.why||[]).length ? ' - ' + ck.why.slice(0,2).join('; ') : ''}.</li>
${eye ? `<li><b>בעין, 14.12:</b> ${eye}</li>` : ''}</ul>
${kit.box(String(n), n + ' · ' + he, REJECTED[n])}`;
}
for (const [n, d, he] of [[2,'holds/2-bosu-plank-knee-to-nose-hold','פלאנק על BOSU, ברך לאף (החזקה)'],[3,'holds/3-bosu-plank-knee-to-elbow-hold','פלאנק על BOSU, ברך למרפק הנגדי (החזקה)']]) {
  h += `<h2>${n} · ${he}</h2><div class="row"><div><img src="${pic(path.join(D,d,'ref.png'),'r'+n)}"><div class="cap">שלה</div></div>
<div><img src="${pic(path.join(D,d,'final.png'),'f'+n)}"><div class="cap">הדמות (FLUX, תמונה אחת)</div></div></div>
<ul><li>החזקה: תמונה אחת ולא לולאה, כמו בפילאטיס. התנוחה, דיסק אחד וכפות רגליים יחפות נכונים; האף והשפתיים מסומנים עדינים, ועריכת הפנים לא שיפרה (14.12), אז זו התוצאה הראשונה.</li></ul>
${kit.box(String(n), n + ' · ' + he)}`;
}
fs.writeFileSync(path.join(D,'decision.html'), `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>vJCex3OdKtE - דף החלטה</title>
<style>body{font-family:system-ui,sans-serif;background:#111;color:#eee;padding:12px;line-height:1.5;max-width:900px;margin:auto}h1{font-size:20px}h2{font-size:17px;margin:26px 0 2px;border-top:1px solid #333;padding-top:14px}.en{font-size:13px;color:#999;margin-bottom:6px}.row{display:flex;gap:6px}.row>div{flex:1 1 0;min-width:0}video,img{width:100%;border-radius:6px;display:block}.cap{font-size:13px;color:#aaa;margin:3px 0 8px}ul{margin:4px 0;padding-inline-start:20px;font-size:14px}${kit.css}</style>
<h1>vJCex3OdKtE (BOSU, 20 דק') - דף החלטה אחד</h1>
<p>כל מה שהופק מהסרטון ב-14.12: 15 תרגילים וגם 2 החזקות. לכל תרגיל: הקטע שלה לצד הלולאה שבשימוש היום, איזו לולאה ולמה (לפי הכללים בסקיל נכון ל-15.12: ישנה כברירת מחדל; חדשה כשהמודל מתח את החזרה, כשהישנה קצרה מהחזרה, או כשהישנה הלוך-חזור; ישנה כשבחדשה המעבר מעוות), ותוצאות הבדיקות. ברירת המחדל: מאושר. 13 כבר נפסל ומסומן ❌.</p>
<p><b>לא הופקו, ונכנסים לאימון בלי הפקה:</b> 24 (גשר על רגל אחת עם בעיטה) מקבל את ההדגמה של 23; חמשת הפולסים (5, 11, 17, 20, 22) מקבלים את ההדגמה של התרגיל שלהם; הצד השני (18, 25) חוזר על אותם תרגילים; המתיחה בסוף (26) = x297 שכבר בספרייה. 4: בניסיון הראשון היה דיסק שני; מוצג הניסיון החוזר.</p>
${h}${kit.bar}${kit.js}</html>`);
console.log('ok', (fs.statSync(path.join(D,'decision.html')).size/1e6).toFixed(1)+' MB');
