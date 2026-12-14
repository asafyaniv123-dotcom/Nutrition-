// node match.mjs -> analysis.json, match.json and match.html: step 1a of KayKay's 30 MIN FULL BODY RESISTANCE BAND WORKOUT
//   (youtu.be/M0nREQKiAdo, Asaf 14 Dec: "the same method as Pamela Reif"). Free, nothing sent. Names from the label bottom left
//   (cropped once a second, split where it changes: $TEMP/yt-M0nREQKiAdo/seg.py), structure from the description and the labels.
//   Every move's clip here comes from its longest shot without a camera cut (shots.py: grey 160 px difference > 22 = a cut).
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1')), R = path.join(D,'..','..','..');
const T = process.env.TEMP, W = path.join(T,'yt-M0nREQKiAdo'), SRC = path.join(W,'hd.mp4'), SH = JSON.parse(fs.readFileSync(path.join(W,'shots.json'),'utf8'));
const VIDEO = {id:'M0nREQKiAdo', title:'30 MIN FULL BODY RESISTANCE BAND WORKOUT | Strength | Build + Burn | With Repeating', channel:'fitness__kaykay',
  views:444890, url:'https://youtu.be/M0nREQKiAdo', duration_s:2468, checked:'2026-12-14',
  equipment:'one long resistance band (she uses two of different strength), a mat', shoes:'white sneakers'};
// id, part, label, status, ref, why, sides
const B = 'long band';
const MOVES = [
 ['w1','warm','RUNNING IN PLACE','new',null,'jogging on the spot; x354 High Knees drives the knees to hip height - a different move','alternating'],
 ['w2','warm','BANDED SHOULDER ROLLS','new',null,'straight arms take the band from the hips over the head and back (shoulder pass-through)','both'],
 ['w3','warm','GOOD MORNING SQUAT','new',null,'bodyweight: a hip hinge with the hands behind the head, then a squat','both'],
 ['w4','warm','WALK OUT | IN','new',null,'inchworm: hands walk out to a plank and back to standing; nothing like it in the library','both'],
 ['w5','warm','LUNGE OPENER + OPP.','similar','x341','low lunge, hand down, the other arm turns up to the ceiling: x341 World\'s Greatest Stretch does the same rotation','one side each'],
 ['w6','warm','WRISTS','exists','x376','on all fours, rocking over the hands: x376 Wrist Mobility on All Fours','both'],
 ['w7','warm','CHILD\'S POSE - KNEELING PU','new',null,'two in one: child\'s pose into a kneeling push-up (x279 and x241 are each in the library, not the pair)','both'],
 ['1','work','DL','similar','x318','standing on the band, a hinge to the shins: x318 Band Romanian Deadlift, in the library with no demo - her knees bend more than an RDL','both'],
 ['2','work','ALT. BENT OVER ROWS','new',null,B+': bent over, one arm rows at a time (x393 is the dumbbell version)','alternating'],
 ['3','work','THRUSTER','new',null,B+': front squat into an overhead press (x227 is the barbell)','both'],
 ['4','work','ZERCHER SQUAT TWIST','new',null,B+': wide squat holding the band at the chest, then a twist','alternating'],
 ['5','work','GLUTE BRIDGE','new',null,B+' over the hips, held to the floor (x162 is bodyweight)','both'],
 ['6','work','KICK BACK + OPP.','new',null,B+': on forearms and knees, one leg kicks back and up against the band','one side each'],
 ['7','work','FRONT RAISE ONE ARM + OPP.','new',null,B+' under the foot, one straight arm to shoulder height (x82 is dumbbells)','one side each'],
 ['8','work','BENT OVER FLYS','new',null,B+': bent over, both straight arms open to the sides (x85 is dumbbells)','both'],
 ['9','work','BICEP CURLS','exists','x232','standing on the band, both arms curl: x232 Resistance Band Curl','both'],
 ['10','work','GOOD MORNING','new',null,B+' under the feet and behind the neck, a hinge (x68 is the barbell)','both'],
 ['11','work','SPLIT SQUAT + OPP.','new',null,B+' under the front foot, held at the shoulders (x144 is Bulgarian with dumbbells)','one side each'],
 ['12','work','TRICEP EXTENSION + OPP.','new',null,B+': half kneeling, one arm straightens overhead (x400 is two hands and a dumbbell)','one side each'],
 ['13','work','PULL APARTS','exists','x91','band in front of the chest, arms open: x91 Band Pull Apart','both'],
 ['14','work','STANDING FLYS','new',null,B+' behind the back, straight arms close in front of the chest (x303 Band High Fly is anchored behind, a cable-like fly)','both'],
 ['15','work','WOOD CHOPPER + OPP.','new',null,B+' under one foot, a diagonal pull from low to high across the body (x207 is the cable)','one side each'],
 ['f1','finisher','BROAD JUMP REV. RANGER','new',null,'a jump forward, then walking back on the hands and feet (no band)','both'],
 ['f2','finisher','HIGH KNEES','similar','x354','x354 High Knees, in the library with no demo','alternating'],
 ['f3','finisher','BURPEE FLYING STAR','new',null,'a burpee ending in a star jump (x220 Burpees ends in a straight jump)','both'],
 ['f4','finisher','MOUNTAIN CLIMBERS','exists','x195','x195 Mountain Climbers','alternating'],
 ['c1','cool','ALT. SIDE BEND','exists','x374','x374 Standing Side Bend','alternating'],
 ['c2','cool','DEEP LUNGE + OPP.','similar','x272','x272 Deep Lunge has the torso upright; she leans forward with both hands on the floor','one side each'],
 ['c3','cool','PIGEON STRETCH + OTHER SIDE','exists','x278','x278 Pigeon Pose, folded forward','one side each'],
 ['c4','cool','SEATED SPINE GLUTE STRETCH','exists','x268','seated, one leg crossed over, a twist: x268 Seated Spinal Rotation','one side each'],
 ['c5','cool','LAY DOWN & BREATHE','out',null,'lying still to breathe - not an exercise, left out (as 3guGRzS1oLA\'s closing breath)','-'],
];
const M = JSON.parse(fs.readFileSync(path.join(W,'moves.json'),'utf8'));
const moves = MOVES.map(([id,part,label,status,ref,why,sides]) => { const m = M.find(x=>x[0]===id);
  const sh = SH[id].slice().sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0];
  return {id,part,label,start:m[2],end:m[3],status,ref,why,sides,shot:sh}; });
// the order she does them (a two-sided move: the first side, then OPP.; a two-set move: twice)
const ORDER = 'w1 w2 w3 w4 w5 w5b w6 w7 1 1 2 2 3 3 4 4 5 5 6 6b 7 7b 8 8 9 9 10 10 11 11b 12 12b 13 13 14 14 15 15b f1 f2 f3 f4 c1 c2 c3 c2b c3b c4 c5'.split(' ');
fs.writeFileSync(path.join(D,'analysis.json'), JSON.stringify({...VIDEO, structure:{
  warm:'01:35-05:56, 7 moves x 30 s (lunge opener once per side)', work:'06:10-34:00, 15 moves x 45 s work / 15 s rest; each move twice, or once per side',
  finisher:'34:26-36:26, 4 moves x 30 s, no rest', cool:'36:56-41:08, 30 s each, deep lunge and pigeon per side'}, order:ORDER, moves},null,1));
const need = moves.filter(m=>m.status==='new'||(m.status==='similar'&&['x318','x354'].includes(m.ref)));
fs.writeFileSync(path.join(D,'match.json'), JSON.stringify({exists:Object.fromEntries(moves.filter(m=>m.status==='exists').map(m=>[m.id,m.ref])),
  similar:Object.fromEntries(moves.filter(m=>m.status==='similar').map(m=>[m.id,m.ref])), new:moves.filter(m=>m.status==='new').map(m=>m.id), out:['c5']},null,1));
// the page
const b64 = (f,t) => `data:${t};base64,`+fs.readFileSync(f).toString('base64');
const clip = (id,ss,t) => { const o = path.join(W,'mm',`${id}.mp4`); fs.mkdirSync(path.dirname(o),{recursive:true});
  execFileSync('ffmpeg',['-y','-loglevel','error','-ss',String(ss),'-t',String(t),'-i',SRC,'-an','-vf','scale=360:-2','-c:v','libx264','-crf','30','-pix_fmt','yuv420p','-movflags','+faststart',o]); return o; };
const ST = {exists:'✅ קיים', similar:'⚠️ דומה', new:'🆕 חדש', out:'— לא תרגיל'};
const PART = {warm:'חימום', work:'אימון', finisher:'פינישר', cool:'שחרור'};
const tt = s => `${Math.floor(s/60)}:${String(Math.round(s)%60).padStart(2,'0')}`;
let rows = '', cards = '';
for (const m of moves) {
  rows += `<tr><td>${m.id}</td><td>${PART[m.part]}</td><td dir="ltr">${m.label}</td><td dir="ltr">${tt(m.start)}</td><td>${ST[m.status]}</td><td dir="ltr">${m.ref||''}</td><td dir="ltr" class="n">${m.why}</td></tr>`;
  if (m.status==='out') continue;
  // warm-up and finisher items open with ~10 s of the next-move preview window while she gets in place: start after it
  const at = Math.max(m.shot[0]+2, /^[wf]/.test(m.id) ? m.start+11 : 0);
  const her = clip(m.id, at, Math.min(5, m.shot[1]-at));
  const demo = m.ref && fs.existsSync(path.join(R,'assets','exdemo',`${m.ref}.mp4`)) ? path.join(R,'assets','exdemo',`${m.ref}.mp4`) : null;
  cards += `<section><h3>${m.id}. <span dir="ltr">${m.label}</span> ${ST[m.status]}${m.ref?' - '+m.ref:''}</h3><p class="n" dir="ltr">${m.why}</p><div class="row">
<figure><video src="${b64(her,'video/mp4')}" autoplay loop muted playsinline></video><figcaption>המאמנת, ${tt(at)}</figcaption></figure>
${demo?`<figure><video src="${b64(demo,'video/mp4')}" autoplay loop muted playsinline></video><figcaption>ההדגמה שיש לנו, ${m.ref}</figcaption></figure>`:m.ref?`<figure><div class="nodemo">${m.ref} בספרייה, בלי הדגמה</div></figure>`:''}</div></section>`;
}
const nNew = moves.filter(m=>m.status==='new').length, nNoDemo = need.length - nNew;
fs.writeFileSync(path.join(D,'match.html'), `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>KayKay band 30 - התאמה</title><style>body{font:15px system-ui;background:#111;color:#eee;max-width:1200px;margin:auto;padding:12px}section{border-top:1px solid #333;padding:10px 0}.n{color:#999;font-size:13px}.row{display:flex;gap:12px;flex-wrap:wrap}video{width:360px;max-width:100%;border-radius:6px;background:#000}figure{margin:0}figcaption{font-size:13px;color:#ccc}table{border-collapse:collapse;font-size:14px}td{border-bottom:1px solid #333;padding:3px 8px;vertical-align:top}a{color:#8cf}.nodemo{width:360px;height:200px;display:flex;align-items:center;justify-content:center;border:1px dashed #555;border-radius:6px;color:#999}.q{background:#2a2410;border:1px solid #a83;border-radius:8px;padding:10px 14px}</style>
<h1>KayKay - 30 MIN FULL BODY RESISTANCE BAND: התאמה</h1>
<p><b>הסרטון:</b> <a href="${VIDEO.url}" dir="ltr">${VIDEO.title}</a>, ${VIDEO.views.toLocaleString('en-US')} צפיות, 41 דקות.</p>
<p><b>המבנה</b> (מהתיאור ומהכיתוב): חימום 7 תרגילים × 30 ש'. אימון 15 תרגילים × 45 ש' עבודה / 15 ש' מנוחה, כל תרגיל פעמיים ברצף, או פעם לכל צד. פינישר 4 × 30 ש' בלי הפסקה. שחרור 5 × 30 ש'. ציוד: גומייה ארוכה ומזרן. היא בנעלי ספורט לבנות, ולכן בפרומפט יהיה "plain sneakers". אין מראה. מה שעל המסך ויכוסה: השם למטה משמאל, פס ההתקדמות למעלה משמאל, הטיימר למעלה מימין, והחלון הקטן עם התרגיל הבא בתחילת כל תרגיל. המצלמה מחליפה זווית באמצע חלק מהתרגילים (צד, תקריב), ולכן כל קטע נלקח מצילום רציף אחד שבו כל הגוף בפריים.</p>
<table><tr><td>#</td><td>חלק</td><td>על המסך</td><td>זמן</td><td>מצב</td><td>בספרייה</td><td>למה</td></tr>${rows}</table>
<div class="q"><p><b>הספירה:</b> ${nNew} חדשים, ועוד ${nNoDemo} שיש להם רשומה בלי הדגמה (1 = x318, f2 = x354). ביחד ${need.length} הדגמות × 8 = <b>${need.length*8} קרדיטים, מעל התקרה של 150.</b> 7 משתמשים בהדגמה קיימת (w6, 9, 13, f4, c1, c3, c4). w5 ו-c2 דומים להדגמה קיימת - מוצעים כקיימים.</p>
<p><b>שאלה אליך:</b> מה יורד כדי להיכנס ל-150 (18 הדגמות לכל היותר)? ההצעה שלי: שלושה מהחימום - w1 (ריצה במקום), w3 (גוד מורנינג בלי גומייה) ו-w7 (שניים-באחד). אחרי ההחלטה אכין את דף הקטעים לרשימה שאישרת.</p></div>
${cards}`);
console.log('ok', moves.length, 'moves;', nNew, 'new +', nNoDemo, 'no-demo =', need.length, 'x 8 =', need.length*8);
