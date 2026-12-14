// node build.mjs [--recut] -> workout-AnYl6Nk9GOA.json, analysis.json, match.json, phases.json, prod.json, the clips (ve/<n>-<key>/
//   clip.mp4 + sent.mp4) and phases.html: the raw-clip page of Pamela Reif's 10 MIN AB WORKOUT (Asaf, 14 Dec). Free, nothing sent.
// Names come from the banner on screen (top right, cropped every 30 s); the banner diff splits the video at 0:13 + 20 x 30 s.
// Ranges: tools/sheets/rep-find.py, then clip-ends.py (r <= 1.2), then a 12-frame strip of each range by eye, and for the three
//   that could be alternating (2, 5, 17) an ankle trace: in 2 and 5 both legs move together, so one cycle is a whole repetition;
//   17 opens into a star on the floor (the ankles part) and closes into a jack knife above, a 3.3 s cycle, peak to peak.
// She is fast (1.6-2.7 s a repetition): every range is one cycle from a turning point to the same turning point, slowed to 3.1 s
//   to send, and the loop returns to her pace (factor = source / sent).
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const T = process.env.TEMP, SRC = path.join(T,'yt-AnYl6Nk9GOA','hd.mp4'), W = path.join(T,'yt-AnYl6Nk9GOA','pp'); fs.mkdirSync(W,{recursive:true});
const FF = path.join(T,'fftool','node_modules','ffmpeg-static','ffmpeg.exe'), PY = path.join(T,'rbg','Scripts','python');
const R = path.join(D,'..','..','..'), CROP = path.join(R,'tools','sheets','ve-crop.py');
const VIDEO = {id:'AnYl6Nk9GOA', title:'10 MIN AB WORKOUT // No Equipment | Pamela Reif', channel:'Pamela Reif', views:115166145,
  url:'https://youtu.be/AnYl6Nk9GOA', checked:'2026-12-14',
  note:'The candidate 1f8yoFFdkcY is "10 MIN BEGINNER AB WORKOUT" (103,370,073 views) - a different video; ytsearch on the title gave this one, the most viewed that meets all three conditions.'};
const LY='lying on the back on a mat', SE='seated, leaning back on the hands';
// n, banner name, key, en, position, sides, status, ref
const MOVES = [
 [1,'CRUNCH','crunch','Crunch',LY+', knees bent, feet flat, hands behind the head','both','new'],
 [2,'CRUNCH W/ KNEE LIFT','crunch-knee-lift','Crunch with knee lift',LY+', knees bent, feet off the floor, hands behind the head','both','new'],
 [3,'BICYCLE CRUNCH','bicycle-crunch','Bicycle crunch',LY+', hands behind the head','alternating','new'],
 [4,'TOE REACH CRUNCH','toe-reach-crunch','Toe reach crunch',LY+', legs straight up','both','new'],
 [5,'CRUNCH W/ LEG LIFT','crunch-double-leg-lift','Crunch hold with a double straight-leg lift',LY+', shoulders lifted, hands behind the head','both','new'],
 [6,'REACH OUT - TUCK IN','reach-out-tuck-in','Reach out, tuck in',LY,'both','new'],
 [7,'ROLL IN','roll-in','Roll in (reverse crunch)',LY+', arms by the sides','both','new','x185'],
 [8,'BICYCLE CRUNCH','bicycle-crunch','Bicycle crunch',LY,'alternating','same',3],
 [9,'OBLIQUE CRUNCH RIGHT','lying-oblique-crunch','Oblique crunch, knees dropped to the side',LY+', both knees dropped to one side, hands behind the head','one side','new'],
 [10,'OBLIQUE CRUNCH LEFT','lying-oblique-crunch','Oblique crunch, other side',LY,'one side','same',9],
 [11,'SITTING CRUNCH','sitting-crunch','Sitting crunch (seated knee tuck)',SE,'both','new'],
 [12,'OBLIQUE CRUNCH RIGHT','seated-oblique-knee-tuck','Seated oblique knee tuck',SE+', legs angled to one side','one side','new'],
 [13,'OBLIQUE CRUNCH LEFT','seated-oblique-knee-tuck','Seated oblique knee tuck, other side',SE,'one side','same',12],
 [14,'JACK KNIFE','jack-knife','Jack knife',LY+', arms overhead','both','new'],
 [15,'STARFISH CRUNCH','starfish-crunch','Starfish crunch',LY+', arms and legs spread','alternating','new'],
 [16,'REACH OUT - TUCK IN','reach-out-tuck-in','Reach out, tuck in',LY,'both','same',6],
 [17,'STARFISH TO JACK KNIFE','starfish-to-jack-knife','Starfish to jack knife',LY+', arms overhead','both','new'],
 [18,'ROLL IN','roll-in','Roll in (reverse crunch)',LY,'both','same',7],
 [19,'HOLD','hollow-hold-arms-forward','Hollow hold, arms forward',LY+', shoulders and straight legs lifted','both','exists','x196'],
 [20,'PLANK','plank','Forearm plank','forearm plank','both','exists','x192'],
];
const moves = MOVES.map(([n,banner,key,en,position,sides,status,ref]) => ({n,banner,key,en,start:13+(n-1)*30,end:13+n*30,position,sides,status,
  ...(status==='same'?{same_as:ref}:ref?{ref}:{})}));
const workout = {id:VIDEO.id, title:VIDEO.title, channel:VIDEO.channel, total_s:626, work_s:30, rest_s:0, rounds:1, blocks:20, start_s:13, end_s:613,
  equipment:['mat'], shoes:'sneakers', intensity:'moderate - no rest, mostly lying on the back',
  structure:'20 moves x 30 s, no rest, one round (0:13-10:13). Countdown timer and the move name on screen; the next move shown as NXT.',
  order: moves.map(m=>({n:m.n, name:m.banner, start:m.start, end:m.end}))};
fs.writeFileSync(path.join(D,`workout-${VIDEO.id}.json`), JSON.stringify(workout,null,1));
fs.writeFileSync(path.join(D,'analysis.json'), JSON.stringify({...VIDEO, moves},null,1));
// Asaf, 14 Dec, after the page: only 19 (x196) and 20 (x192) take an existing demo; 1, 3, 6 and 15 get new ones - new library
//   entries for this workout, the existing demos (x182, x204, x410, x369) stay as they are
const match = {exists:{19:'x196',20:'x192'}, similar:{},
  notUsed:{1:'x182',3:'x204',6:'x410',15:'x369'},
  newInLibrary:{7:'x185'}, otherSide:{10:9,13:12}, repeat:{8:3,16:6,18:7}};
fs.writeFileSync(path.join(D,'match.json'), JSON.stringify(match,null,1));
// n: [start, end, r, moving, phases]
const M = {
 1:[28.8,30.68,0.3,['trunk'],[[28.8,'שכיבה, ברכיים כפופות, כפות הרגליים על הרצפה, ידיים מאחורי הראש'],[29.95,'הכתפיים עולות (קראנץ\')'],[30.68,'למטה = ההתחלה']]],
 3:[82.84,84.52,0.41,['knee','hip','trunk'],[[82.84,'רגל אחת ישרה, הברך השנייה אל המרפק הנגדי'],[83.3,'הרגליים מתחלפות'],[84.0,'הברך השנייה אל המרפק השני'],[84.52,'הצד הראשון = ההתחלה']]],
 6:[180.64,183.2,0.38,['knee','hip','shoulder'],[[180.64,'פתוחה: רגליים ישרות נמוך, ידיים מושטות מעל הראש'],[181.84,'מקופלת: הברכיים אל החזה, הידיים חובקות אותן'],[182.6,'נפתחת'],[183.2,'פתוחה = ההתחלה']]],
 15:[445.9,449.62,0.6,['hip','shoulder','trunk'],[[445.9,'כוכב: רגליים וידיים פסוקות, נמוך מעל הרצפה'],[446.9,'רגל אחת ישרה עולה, היד הנגדית אליה'],[447.8,'חוזרת לכוכב'],[448.7,'הרגל השנייה והיד השנייה'],[449.62,'כוכב = ההתחלה']]],
 2:[59.4,61.2,0.86,['knee','hip'],[[59.4,'הברכיים כפופות ומורמות אל החזה, הכתפיים למעלה, ידיים מאחורי הראש'],[60.5,'כפות הרגליים יורדות אל הרצפה, בלי לגעת'],[61.2,'הברכיים חוזרות אל החזה = ההתחלה']]],
 4:[120.04,121.92,0.55,['trunk','shoulder'],[[120.04,'רגליים ישרות לתקרה, ידיים מושטות אליהן, הכתפיים למטה'],[120.8,'הכתפיים עולות, הידיים אל כפות הרגליים'],[121.92,'הכתפיים למטה = ההתחלה']]],
 5:[138.32,141.04,0.43,['hip'],[[138.32,'קראנץ\' מוחזק, ידיים מאחורי הראש, שתי הרגליים ישרות ונמוכות מעל הרצפה'],[139.6,'שתי הרגליים עולות יחד עד האנך'],[140.5,'הרגליים יורדות'],[141.04,'נמוך = ההתחלה']]],
 7:[202.08,204.56,0.29,['hip','knee'],[[202.08,'שכיבה, כפות הרגליים על הרצפה, ידיים לצד הגוף'],[203.0,'הברכיים עולות אל החזה'],[203.5,'האגן מתגלגל מהרצפה'],[204.56,'כפות הרגליים חוזרות לרצפה = ההתחלה']]],
 9:[261.88,263.68,0.58,['trunk'],[[261.88,'שכיבה, שתי הברכיים שמוטות לצד אחד, ידיים מאחורי הראש'],[263.08,'הכתפיים עולות (קראנץ\')'],[263.68,'למטה = ההתחלה']]],
 11:[332.26,333.98,0.52,['knee','hip'],[[332.26,'ישיבה, נשענת על הידיים מאחור, רגליים ישרות מעל הרצפה'],[333.06,'הברכיים נמשכות אל החזה'],[333.98,'רגליים ישרות = ההתחלה']]],
 12:[360.94,362.5,0.53,['knee','hip'],[[360.94,'ישיבה, נשענת על הידיים, רגליים ישרות באלכסון לצד'],[361.74,'הברכיים נמשכות באלכסון אל הכתף'],[362.5,'רגליים ישרות = ההתחלה']]],
 14:[414.82,416.78,0.64,['hip','shoulder','trunk'],[[414.82,'שכיבה, רגליים ישרות נמוך מעל הרצפה, ידיים מעל הראש'],[415.82,'הרגליים והידיים נפגשות למעלה'],[416.78,'נמוך = ההתחלה']]],
 17:[501.44,504.8,0.54,['hip','shoulder','trunk'],[[501.44,'ג\'ק נייף: הרגליים והידיים נפגשות למעלה'],[502.3,'יורדת'],[503.1,'כוכב: רגליים וידיים פסוקות לצדדים, נמוך מעל הרצפה'],[504.0,'עולה'],[504.8,'למעלה = ההתחלה']]],
};
const PRICE = 2, CAP = 10;
// the name banner, NXT line and countdown (top right, x 1150-1910, y 20-290) are blanked before the crop: on 4, 14 and 17 the body
//   reaches high enough that the crop takes them in, and the model copies what is in the frame. Her body never enters that corner
//   (MediaPipe, every frame of every range). The mirror is NOT erased here (Asaf, 14 Dec: an eraser took her own hand for the
//   reflection's) - it is cropped out, or covered only where her body never comes, by mirror.py.
const LOGO = 'delogo=x=1150:y=20:w=760:h=270';
const MIRROR = '0,0;966,0;966,584;0,640', COVER = [1,2,3,4,5,6,7,9,11,12,14,15,17], MC = path.join(R,'tools','sheets','ve-mirror-cover.py');
const items = [];
for (const [ns,[s,e,r,moving,ph]] of Object.entries(M)) {
  const n = +ns, m = moves.find(x=>x.n===n), L = +(e-s).toFixed(3);
  const sp = L > 4 ? Math.min(2, L/4) : 1; let sent = L/sp; if (sent < 3.1) sent = 3.1; sent = +sent.toFixed(3);
  const dur = Math.max(3, Math.ceil(sent - 1e-6)), est = dur*PRICE;
  const dir = path.join(D,'ve',`${n}-${m.key}`); fs.mkdirSync(dir,{recursive:true});
  const clip = path.join(dir,'clip.mp4'), sentf = path.join(dir,'sent.mp4');
  if (!fs.existsSync(clip) || process.argv.includes('--recut')) execFileSync(FF,['-y','-loglevel','error','-ss',String(s),'-t',String(L),'-i',SRC,'-an','-vf',`${LOGO},setpts=${(sent/L).toFixed(5)}*PTS`,'-r','25','-t',String(sent),'-c:v','libx264','-pix_fmt','yuv420p','-crf','18',clip]);
  let src2 = clip;
  if (COVER.includes(n)) { src2 = path.join(dir,'clip-cover.mp4');
    if (!fs.existsSync(src2) || process.argv.includes('--recut')) execFileSync(PY,['-I',MC,clip,src2,'--poly='+MIRROR],{stdio:['ignore','pipe','ignore']}); }
  const cr = JSON.parse(execFileSync(PY,['-I',CROP,src2,sentf],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim().split('\n').pop());
  items.push({n, key:m.key, en:m.en, start:s, end:e, len:L, r, sent, factor:+(L/sent).toFixed(4), duration:dur, est, run:est<=CAP, moving,
    phases:ph.map(([t,l])=>({t,l})), crop:cr, dir:path.relative(D,dir).replace(/\\/g,'/')});
}
fs.writeFileSync(path.join(D,'phases.json'), JSON.stringify({video:VIDEO.id, measured:'2026-12-14', moves:items.map(({crop,...x})=>x)},null,1));
fs.writeFileSync(path.join(D,'prod.json'), JSON.stringify({items},null,1));

// the page
const b64 = (f,t) => `data:${t};base64,`+fs.readFileSync(f).toString('base64');
const small = (src, out, ss, t) => { execFileSync(FF,['-y','-loglevel','error',...(ss!=null?['-ss',String(ss),'-t',String(t)]:[]),'-i',src,'-an','-vf','scale=420:-2','-c:v','libx264','-crf','28','-pix_fmt','yuv420p','-movflags','+faststart',out]); return out; };
const ST = {exists:'✅ קיים', similar:'⚠️ דומה', new:'🆕 חדש', same:'↩ חוזר'};
const table = moves.map(m => `<tr><td>${m.n}</td><td dir="ltr">${m.banner}</td><td dir="ltr">${Math.floor(m.start/60)}:${String(m.start%60).padStart(2,'0')}</td><td>${ST[m.status]}</td><td dir="ltr">${m.status==='same'?'= '+m.same_as:(m.ref||'')}</td></tr>`).join('');
let total = 0, rows = '';
for (const q of items) {
  total += q.est; const sentf = path.join(D,q.dir,'sent.mp4'), c = q.crop;
  let fr = '';
  q.phases.forEach(({t,l},i) => { const f = path.join(W,`g${q.n}-${i}.jpg`), at = Math.min((t-q.start)/q.factor, q.sent-0.05);
    execFileSync(FF,['-y','-loglevel','error','-ss',at.toFixed(3),'-i',sentf,'-frames:v','1','-vf','scale=300:-2','-q:v','4',f]);
    fr += `<figure><img src="${b64(f,'image/jpeg')}"><figcaption><b>${t.toFixed(2)}</b> ${l}</figcaption></figure>`; });
  const cropTxt = c.uncropped ? 'בלי חיתוך (הפריים המלא)' : `חיתוך ${c.crop[0]}×${c.crop[1]} מתוך 1920×1080, שוליים ${Math.round(c.margin*100)}%`;
  const m = moves.find(x=>x.n===q.n);
  rows += `<section><h3>${q.n}. <span dir="ltr">${m.banner}</span> - ${q.en}${m.ref?` <span class="n">(נכנס לספרייה כ-${m.ref}, שאין לו הדגמה)</span>`:''}</h3>
<p class="n" dir="ltr">${q.start}–${q.end} s · ${q.len} s → sent ${q.sent} s (slowed; the loop returns to her pace) · r ${q.r} · ~${q.est} credits</p>
<p class="n">מפרקים שזזים: ${q.moving.join(', ')} · ${cropTxt} · בדיקת קצוות: ${c.check.touching} מתוך ${c.check.frames} פריימים נוגעים בקצה - <b class="${c.check.pass?'ok':'no'}">${c.check.pass?'עבר':'נכשל'}</b></p>
<div class="row"><video src="${b64(small(sentf,path.join(W,`s${q.n}.mp4`)),'video/mp4')}" autoplay loop muted playsinline></video><div class="ph">${fr}</div></div></section>`;
}
let cmp = '';
for (const m of moves.filter(x=>x.status==='exists'||x.status==='similar')) {
  const her = small(SRC, path.join(W,`h${m.n}.mp4`), m.start+10, 4), demo = path.join(R,'assets','exdemo',`${m.ref}.mp4`);
  const why = match.similar[m.n] ? match.similar[m.n][1] : 'אותה תנועה: אותה תנוחה, אותו ציוד (בלי), אותו מסלול.';
  cmp += `<section><h3>${m.n}. <span dir="ltr">${m.banner}</span> ${ST[m.status]} - ${m.ref}</h3><p class="n" dir="ltr">${why}</p>
<div class="row"><figure><video src="${b64(her,'video/mp4')}" autoplay loop muted playsinline></video><figcaption>המאמנת, ${m.start+10}–${m.start+14} ש'</figcaption></figure>
<figure><video src="${b64(demo,'video/mp4')}" autoplay loop muted playsinline></video><figcaption>ההדגמה שיש לנו, ${m.ref}</figcaption></figure></div></section>`;
}
const nNew = moves.filter(m=>m.status==='new').length;
fs.writeFileSync(path.join(D,'phases.html'), `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pamela Reif 10 MIN AB - קטעים גולמיים</title><style>body{font:15px system-ui;background:#111;color:#eee;max-width:1300px;margin:auto;padding:12px}section{border-top:1px solid #333;padding:10px 0}.n{color:#999;font-size:13px}.row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start}video{width:420px;max-width:100%;border-radius:6px;background:#000}.ph{display:flex;gap:6px;flex-wrap:wrap}figure{margin:0}.ph figure{width:200px}.ph img{width:200px;border-radius:4px}figcaption{font-size:13px;color:#ccc}figcaption b{color:#fc6}b.ok,b.no{padding:1px 7px;border-radius:8px;color:#fff}.ok{background:#2a6}.no{background:#a33}table{border-collapse:collapse;font-size:14px}td{border-bottom:1px solid #333;padding:3px 10px}a{color:#8cf}</style>
<h1>Pamela Reif - 10 MIN AB WORKOUT: קטעים גולמיים</h1>
<p><b>הסרטון:</b> <a href="${VIDEO.url}" dir="ltr">${VIDEO.title}</a>, ‏${VIDEO.views.toLocaleString('en-US')} צפיות. המועמד 1f8yoFFdkcY הוא סרטון אחר, "10 MIN BEGINNER AB WORKOUT" (103,370,073 צפיות), ולכן חיפשתי לפי הכותרת ובחרתי את הסרטון עם הכי הרבה צפיות שעונה על התנאים.</p>
<p><b>המבנה:</b> 20 תרגילים, 30 שניות כל אחד, בלי מנוחה, סבב אחד (0:13–10:13). בלי ציוד, על מזרן. היא בנעלי ספורט, ולכן בפרומפט "plain sneakers". השמות לקוחים מהכיתוב על המסך. "OBLIQUE CRUNCH" מופיע פעמיים בשתי תנועות שונות: ב-9 וב-10 בשכיבה, ב-12 וב-13 בישיבה.</p>
<table>${table}</table>
<p><b>הספירה (לפי ההחלטה שלך):</b> 2 משתמשים בהדגמה קיימת, 19 = x196 ו-20 = x192. ${nNew} חדשים, כולל 1, 3, 6 ו-15, שמקבלים רשומה חדשה לאימון הזה (x182, x204, x410 ו-x369 נשארים בספרייה כמו שהם). הצד השני (10 = 9, 13 = 12) והחזרות (8 = 3, 16 = 6, 18 = 7) מקבלים את אותה הדגמה. 7 נכנס לספרייה כ-x185 (Reverse Crunch). <b>עלות משוערת:</b> ${total} קרדיטים ל-${items.length} החדשים, ${CAP} לתרגיל לכל היותר, 140 לכל הסרטון.</p>
<p><b>טווחים חדשים לאישורך: 1, 3, 6 ו-15</b> - כל אחד עם פריימי השלבים שלו למטה.</p>
<p><b>הקצב שלה מהיר (1.6–2.7 שניות לחזרה),</b> ולכן כל טווח נבדק שהוא מחזור אחד שלם: מנקודת מפנה לאותה נקודת מפנה, r עד 1.2, ופריים לכל שלב. ב-2 וב-5 שתי הרגליים זזות יחד (נבדק במעקב קרסוליים), כך שמחזור אחד הוא חזרה שלמה. 17 נפתח לכוכב על הרצפה ונסגר לג'ק נייף למעלה, מחזור של 3.4 שניות. כל קטע מואט ל-3.1 שניות לשליחה, והלולאה חוזרת לקצב שלה. כלי הלולאה הוא ve-final, ו-ve-loop רק אם המודל מותח את החזרה.</p>
<p><b>לפני השליחה, בחינם:</b> הכיתוב, השורה NXT והטיימר נמחקים מהקטע, כי המודל מעתיק מה שבפריים. הגוף שלה לא נכנס לאזור הזה באף פריים (נבדק ב-MediaPipe). <b>המראה:</b> המחיקה הקודמת בוטלה, ואף קטע כאן לא עבר אותה. 17 הוא המבחן: המראה מכוסה בצבע אחיד רק במקום שהגוף שלה לא מגיע אליו באף פריים, עם שוליים של 60 פיקסלים (דף test17). בשאר הקטעים המראה עוד לא טופלה - זה יקרה רק אחרי שתאשר את 17.</p>
<p><b>שום דבר לא רץ לפני האישור שלך.</b></p>
<h2>חדשים - הקטע שיישלח (sent.mp4) ושלביו</h2>${rows}
<h2>קיימים ודומים - המאמנת לצד ההדגמה שלנו</h2>${cmp}`);
console.log('ok', items.map(x=>`${x.n} ${x.len}s->${x.sent} r${x.r} ${x.crop.check.pass?'edge-ok':'EDGE'} ~${x.est}`).join(' | '), '| total', total);
