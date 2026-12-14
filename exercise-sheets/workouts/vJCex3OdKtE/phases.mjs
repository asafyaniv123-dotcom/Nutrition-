// node phases.mjs -> phases.json + phases.html: the raw-clip page for the 15 rep moves of vJCex3OdKtE (Asaf, 14 Dec: "a list of
//   phases with a second for each, and a frame for each phase" - nothing runs before he approves it). Ranges were re-measured:
//   4 fps strips by eye, a MediaPipe trace of the moving joint (turning points), and clip-ends.py r <= 1.2. A range must start
//   and end in the same phase of the movement - both at a turning point, or both moving the same way; clip-ends' "best nearby"
//   suggestion alone is not enough (on 19 it suggested mid-way down to mid-way up: a closed pose, half a rep).
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const T = process.env.TEMP, SRC = path.join(T,'yt-vJC','hd.mp4'), W = path.join(T,'yt-vJC','pp'); fs.mkdirSync(W,{recursive:true});
const FF = path.join(T,'fftool','node_modules','ffmpeg-static','ffmpeg.exe');
const A = JSON.parse(fs.readFileSync(path.join(D,'analysis.json'),'utf8'));
const LY = '820:480:400:560', WI = '1100:620:150:460';
// n: [start, end, r, crop, change, phases[[t, label]]]
const M = {
 1:[47.16,52.28,0.91,WI,'ללא שינוי. מכסה את שני הצדדים.',[[47.16,'יוצאת מהנטייה לצד הקרוב, חוזרת דרך המרכז'],[48.9,'נטייה לצד הרחוק'],[50.3,'דרך המרכז'],[51.4,'נטייה לצד הקרוב'],[52.28,'סוף = ההתחלה']]],
 4:[127.32,129.88,0.64,WI,'ללא שינוי.',[[127.32,'למטה: מרפקים כפופים לאחור, צמודים לגוף'],[128.3,'למעלה: ידיים ישרות'],[129.6,'למטה'],[129.88,'סוף = ההתחלה']]],
 6:[205.3,214.9,0.75,LY,'תוקן: בפיילוט 205.3-209.2 - רק ההתמתחות לאחור. עכשיו חזרה שלמה: התמתחות וכפיפה.',[[205.3,'יורדת לאחור מעל הכדור'],[207.5,'מתיחה מלאה לאחור'],[209.6,'עולה'],[211.5,'כפיפה למעלה (קראנץ\')'],[213.5,'יורדת'],[214.9,'סוף = ההתחלה']]],
 7:[234.18,239.06,0.84,LY,'תוקן: הטווח הקודם (228.1-232.9) כלל תנועת יד של המאמנת שמסמנת למצלמה. עכשיו שתי הרגליים, בלי היד.',[[234.18,'כפיפת בטן, שתי כפות הרגליים למטה'],[235.4,'הרגל הקרובה למעלה, ישרה'],[236.7,'שתי הרגליים למטה'],[238.0,'הרגל הרחוקה למעלה, ישרה'],[239.06,'סוף = ההתחלה']]],
 8:[257.9,263.74,0.62,LY,'תוקן: הטווח הקודם (253.4-258.9) כלל תנועת יד שמסמנת למצלמה. עכשיו שני הצדדים, בלי היד.',[[257.9,'שכיבה לאחור מעל הכדור'],[259.2,'עולה ומסתובבת לברך הרחוקה'],[260.7,'חוזרת לאחור'],[262.0,'עולה ומסתובבת לברך הקרובה'],[263.74,'סוף = ההתחלה']]],
 9:[285.66,287.46,0.84,LY,'תוקן: הטווח הקודם (285.0-286.6) היה חצי חזרה - רק העלייה.',[[285.66,'למטה: רגל אחת ישרה לתקרה, הברך השנייה כפופה'],[286.6,'עולה ומסתובבת אל הברך'],[287.46,'למטה = ההתחלה']]],
 10:[344.18,347.06,0.72,LY,'תוקן: הטווח הקודם (342.8-348.6) היה כמעט שני סיבובים ולא נסגר. עכשיו סיבוב אחד.',[[344.18,'למטה מעל הכדור, נוטה לצד'],[345.2,'עולה בצד השני'],[346.0,'למעלה'],[346.6,'יורדת חזרה'],[347.06,'סוף = ההתחלה']]],
 12:[442.1,446.46,1.04,LY,'ללא שינוי (נבדק על הרגליים בלבד). מחזור מספריים שלם: שני הצדדים.',[[442.1,'רגליים פתוחות - צד א'],[443.0,'הרגליים חולפות זו על פני זו'],[444.1,'רגליים פתוחות - צד ב'],[444.8,'חולפות'],[446.46,'סוף = ההתחלה']]],
 13:[480.52,482.04,0.81,LY,'ללא שינוי.',[[480.52,'שתי הרגליים למעלה'],[481.4,'שתי הרגליים למטה'],[482.04,'למעלה = ההתחלה']]],
 15:[572.56,573.88,0.47,LY,'תוקן: הטווח הקודם (571.7-574.3) היה שני סיבובים. עכשיו סיבוב אחד.',[[572.56,'הרגל העליונה בשיא'],[572.9,'קדימה'],[573.2,'למטה'],[573.5,'אחורה'],[573.88,'סוף = ההתחלה']]],
 16:[608.95,610.55,0.52,LY,'כוונון קל (608.6-610.3): עכשיו מנקודת מפנה לנקודת מפנה.',[[608.95,'הרגל למטה'],[609.7,'הרגל למעלה'],[610.55,'למטה = ההתחלה']]],
 19:[978.26,980.86,0.68,WI,'תוקן: הטווח הקודם (978.6-979.9) היה מאמצע הירידה לאמצע העלייה - חצי חזרה.',[[978.26,'אגן למעלה (סוף ההחזקה)'],[979.45,'אגן יורד עד חצי'],[980.1,'אגן למעלה'],[980.86,'סוף = ההתחלה']]],
 21:[1044.54,1046.22,0.77,WI,'כוונון קל (1043.7-1045.4): עכשיו מלמעלה ללמעלה.',[[1044.54,'אגן למעלה'],[1045.6,'אגן יורד עד חצי'],[1046.22,'למעלה = ההתחלה']]],
 23:[1096.82,1098.94,0.71,WI,'כוונון קל (1097.6-1099.2): עכשיו מלמעלה ללמעלה.',[[1096.82,'אגן למעלה, רגל לתקרה'],[1098.0,'אגן יורד'],[1098.94,'למעלה = ההתחלה']]],
 24:[1105.09,1106.77,0.65,WI,'תוקן: הטווח הקודם (1105.8-1107.5) התחיל באמצע תנועה. עכשיו מלמעלה ללמעלה. שאלה: בפריימים 24 כמעט זהה ל-23 - האגן יורד ועולה והרגל נשארת אנכית (הרגל המורמת זזה יחד עם האגן, לפי המעקב). אפשר לתת לו את ההדגמה של 23 ולחסוך 8 קרדיטים.',[[1105.09,'אגן ורגל למעלה'],[1106.1,'הרגל יורדת והאגן יורד'],[1106.77,'למעלה = ההתחלה']]],
};
const b64 = (f,t) => `data:${t};base64,`+fs.readFileSync(f).toString('base64');
const price = L => { const sp = L>4?Math.min(2,L/4):1; let s=L/sp; if(s<3.1)s=3.1; return Math.max(3,Math.ceil(+s.toFixed(3)-1e-6))*2; };
const out = []; let rows = '', total = 0;
for (const [n,[s,e,r,crop,change,ph]] of Object.entries(M)) {
  const m = A.moves.find(x=>x.n===+n), L = +(e-s).toFixed(2), est = price(L); total += est;
  const clip = path.join(W,`c${n}.mp4`);
  execFileSync(FF,['-y','-loglevel','error','-ss',String(s),'-t',String(L),'-i',SRC,'-an','-vf',`crop=${crop},scale=420:-2`,'-c:v','libx264','-crf','28','-pix_fmt','yuv420p','-movflags','+faststart',clip]);
  let fr = '';
  ph.forEach(([t,lab],i) => { const f = path.join(W,`f${n}-${i}.jpg`);
    execFileSync(FF,['-y','-loglevel','error','-ss',String(t),'-i',SRC,'-frames:v','1','-vf',`crop=${crop},scale=260:-2`,'-q:v','4',f]);
    fr += `<figure><img src="${b64(f,'image/jpeg')}"><figcaption><b>${t.toFixed(2)}</b> ${lab}</figcaption></figure>`; });
  out.push({n:+n, key:m.key, en:m.en, start:s, end:e, len:L, r, phases:ph.map(([t,l])=>({t,l})), est});
  rows += `<section><h3>${n}. ${m.en}</h3><p class="n" dir="ltr">${s}–${e} s · ${L} s · r ${r} · ${m.sides} · ~${est} credits</p><p>${change}</p>
<div class="row"><video src="${b64(clip,'video/mp4')}" autoplay loop muted playsinline></video><div class="ph">${fr}</div></div></section>`;
}
fs.writeFileSync(path.join(D,'phases.json'), JSON.stringify({video:'vJCex3OdKtE', measured:'2026-12-14', moves:out}, null, 1));
fs.writeFileSync(path.join(D,'phases.html'), `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BOSU - קטעים גולמיים</title><style>body{font:15px system-ui;background:#111;color:#eee;max-width:1300px;margin:auto;padding:12px}section{border-top:1px solid #333;padding:10px 0}.n{color:#999;font-size:13px}.row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start}video{width:420px;max-width:100%;border-radius:6px;background:#000}.ph{display:flex;gap:6px;flex-wrap:wrap}figure{margin:0;width:200px}figure img{width:200px;border-radius:4px}figcaption{font-size:13px;color:#ccc}figcaption b{color:#fc6}</style>
<h1>vJCex3OdKtE (BOSU) - קטעים גולמיים, 15 תרגילים</h1>
<p>לכל תרגיל: הקטע של המאמנת בדיוק כפי שיישלח (מהירות מקורית, בלולאה), ופריים לכל שלב עם השנייה שלו. כל טווח נמדד מחדש: פס פריימים כל רבע שנייה בעין, מעקב MediaPipe אחרי המפרק שזז (נקודות המפנה), ו-clip-ends (r עד 1.2). כלל: הטווח מתחיל ונגמר באותו שלב של התנועה. 11 טווחים שונו: 3 היו חצי חזרה, אותה טעות של 6 (6, 9, 19); 2 היו שני סיבובים במקום אחד (10, 15); 1 התחיל באמצע תנועה (24); ב-2 נכנסה תנועת יד של המאמנת שמסמנת למצלמה (7, 8); ו-3 כווננו קלות לנקודות המפנה (16, 21, 23). 4 נשארו כמו שהיו (1, 4, 12, 13).</p>
<p>הערכת עלות: ${total} קרדיטים ל-15 (6 ארוך: 9.6 שניות נשלחות מואצות פי 2, 10 קרדיטים). נשארים ${150-total} מתוך 150 לניסיון חוזר. ההחזקות (2, 3) ב-FLUX, הפולסים על הדגמת הבסיס, 26 מקבל את x297, והצד השני את אותה הדגמה - בלי עלות וידאו.</p>
<p><b>שום דבר לא רץ לפני האישור שלך.</b></p>${rows}`);
console.log('ok', out.length, 'moves, est', total);
