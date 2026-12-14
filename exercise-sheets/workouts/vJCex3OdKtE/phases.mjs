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
// The page shows sent.mp4 itself - the clip the model will get, after tools/sheets/ve-crop.py - and every phase frame is taken
// from it (Asaf, 14 Dec: the first version showed a display crop of mine that cut the feet; what he approves is what is sent).
// Run: node phases.mjs (writes phases.json) -> node prod.mjs (cuts and crops) -> node phases.mjs (the page).
const b64 = (f,t) => `data:${t};base64,`+fs.readFileSync(f).toString('base64');
// the joints that MOVE in each exercise (Asaf, 14 Dec): range is required only from these - a held joint's range is noise
//   (10 and 12 failed on knee 26/40 and 8/29 where her knees hold still). Written here, before production, from the exercise.
const MOVING = {1:['shoulder'], 4:['elbow','shoulder'], 6:['trunk','hip','shoulder'], 7:['knee','hip','trunk'],
  8:['knee','hip','trunk'], 9:['trunk'], 10:['trunk','hip'], 12:['hip'], 13:['hip'], 15:['hip'], 16:['hip'],
  19:['hip','knee'], 21:['hip','knee'], 23:['hip'], 24:['hip']};
const SAME = {24: 23};   // Asaf, 14 Dec: 24 takes 23's demo
const out = Object.entries(M).map(([n,[s,e,r,,change,ph]]) => { const m = A.moves.find(x=>x.n===+n);
  return {n:+n, key:m.key, en:m.en, start:s, end:e, len:+(e-s).toFixed(2), r, change, phases:ph.map(([t,l])=>({t,l})), moving:MOVING[n], ...(SAME[n]?{same_as:SAME[n]}:{})}; });
fs.writeFileSync(path.join(D,'phases.json'), JSON.stringify({video:'vJCex3OdKtE', measured:'2026-12-14', moves:out}, null, 1));
const PJ = path.join(D,'prod.json');
if (!fs.existsSync(PJ)) { console.log('phases.json written; run prod.mjs, then this again for the page'); process.exit(); }
const P = JSON.parse(fs.readFileSync(PJ,'utf8')).items;
let rows = '', total = 0;
for (const q of out) {
  const m = A.moves.find(x=>x.n===q.n);
  if (q.same_as) { rows += `<section><h3>${q.n}. ${q.en}</h3><p>מקבל את ההדגמה של ${q.same_as} (אישרת, 14.12). לא נשלח, 0 קרדיטים.</p></section>`; continue; }
  const it = P.find(x=>x.n===q.n), sent = path.join(D,it.dir,'sent.mp4'), c = it.crop; total += it.est;
  const small = path.join(W,`s${q.n}.mp4`);
  execFileSync(FF,['-y','-loglevel','error','-i',sent,'-an','-vf','scale=480:-2','-c:v','libx264','-crf','28','-pix_fmt','yuv420p','-movflags','+faststart',small]);
  let fr = '';
  q.phases.forEach(({t,l},i) => { const f = path.join(W,`g${q.n}-${i}.jpg`), at = Math.min((t-q.start)/it.factor, it.sent-0.05);
    execFileSync(FF,['-y','-loglevel','error','-ss',at.toFixed(3),'-i',sent,'-frames:v','1','-vf','scale=300:-2','-q:v','4',f]);
    fr += `<figure><img src="${b64(f,'image/jpeg')}"><figcaption><b>${t.toFixed(2)}</b> ${l}</figcaption></figure>`; });
  const cropTxt = c.uncropped ? 'בלי חיתוך (הפריים המלא)' : `חיתוך ${c.crop[0]}×${c.crop[1]} מתוך 1920×1080, שוליים ${Math.round(c.margin*100)}%`;
  rows += `<section><h3>${q.n}. ${q.en}</h3><p class="n" dir="ltr">${q.start}–${q.end} s · ${q.len} s → sent ${it.sent} s · r ${q.r} · ${m.sides} · ~${it.est} credits</p>
<p>${q.change}</p><p class="n">מפרקים שזזים: ${(q.moving||[]).join(', ')}</p><p class="n">${cropTxt} · בדיקת קצוות: ${c.check.touching} מתוך ${c.check.frames} פריימים נוגעים בקצה - <b class="${c.check.pass?'ok':'no'}">${c.check.pass?'עבר':'נכשל'}</b></p>
<div class="row"><video src="${b64(small,'video/mp4')}" autoplay loop muted playsinline></video><div class="ph">${fr}</div></div></section>`;
}
fs.writeFileSync(path.join(D,'phases.html'), `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BOSU - קטעים גולמיים</title><style>body{font:15px system-ui;background:#111;color:#eee;max-width:1300px;margin:auto;padding:12px}section{border-top:1px solid #333;padding:10px 0}.n{color:#999;font-size:13px}.row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start}video{width:480px;max-width:100%;border-radius:6px;background:#000}.ph{display:flex;gap:6px;flex-wrap:wrap}figure{margin:0;width:220px}figure img{width:220px;border-radius:4px}figcaption{font-size:13px;color:#ccc}figcaption b{color:#fc6}b.ok,b.no{padding:1px 7px;border-radius:8px;color:#fff}.ok{background:#2a6}.no{background:#a33}</style>
<h1>vJCex3OdKtE (BOSU) - קטעים גולמיים, גרסה 2</h1>
<p><b>מה השתנה:</b> בגרסה הקודמת הקטעים והפריימים בדף עברו חיתוך תצוגה שלי, נפרד ממה שנשלח, והוא חתך את הרגליים. עכשיו הדף מציג את sent.mp4 עצמו, בדיוק כפי שיישלח (מואץ או מואט לפי כלל הקצב), וכל פריים שלב לקוח ממנו. החיתוך נעשה בכלי המתוקן: מסגרת מכל נקודות הגוף בכל פריימי הקטע, ועוד 10% מכל צד. אחריו בדיקה אוטומטית שאף נקודת גוף לא נוגעת בקצה, באף פריים. אם נוגעת, מרחיבים, ואם אי אפשר, שולחים בלי חיתוך.</p>
<p>הטווחים הם אלה שאישרת. 24 מקבל את ההדגמה של 23. הערכת עלות: ${total} קרדיטים ל-14 קטעים, ונשארים ${150-total} מתוך 150. ההחזקות (2, 3) ב-FLUX, הפולסים על הדגמת הבסיס, 26 מקבל את x297, והצד השני את אותה הדגמה, בלי עלות וידאו.</p>
<p><b>שום דבר לא רץ לפני האישור שלך.</b></p>${rows}`);
console.log('ok', out.length, 'moves, est', total);
