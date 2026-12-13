// node exercise-sheets/workouts/3guGRzS1oLA/results.mjs -> results.html: every produced move, the trainer's sent clip beside the result,
//   the loop with its last frame beside its first (loop-join.jpg) and r, and the numbers of the pose check (Asaf, 13 Dec).
//   Everything embedded (his phone shows "?" for side files). Reads prod.json, ve/<n>-*/{sent|clip,edit,loop}.mp4, check.json, loop.json.
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const FF = path.join(process.env.TEMP,'fftool','node_modules','ffmpeg-static','ffmpeg.exe');
const P = JSON.parse(fs.readFileSync(path.join(D,'prod.json'),'utf8'));
const NOTE = {5:'בצד, בלי הדגמה (אסף, 13.12)', 8:'בצד, בלי הדגמה (אסף, 13.12)', 21:'נכשל - סקוואט בעמידה יצא שכיבה; לא מנסים שוב (אסף, 13.12)'};
// What the eye saw beside the numbers (14 Dec) - shown, never a verdict of its own
const INFO = {
  33: 'רפרנס העמידה (x343) מצולם מלפנים, והדמות הסתובבה למצלמה בזמן שהמאמנת בפרופיל. הצעה: רפרנס עמידה בפרופיל.',
  37: 'הדמות נראית מהגב, המאמנת בזווית מלפנים - לבדוק בעין.',
  44: 'המאמנת מיישרת את הרגליים ב-3.6 ש\' והדמות נשארת בברכיים כפולות; משפט התנוחה ("טפיחה ברצפה") לא תיאר את הקטע.',
  46: 'על הגבול (28°): בעין קרוב, אבל הראש נבלע בין הזרועות.',
  76: 'על הגבול (28°): בעין קרוב למאמנת.',
  53: 'התנועה עברה, אבל אין נקודה שבה הלולאה נסגרת (r 3.3).',
};
const PULSE = '22 ← 20, 61 ← 59, 38 ← 37, 17 ← 16: פולסים מקבלים את ההדגמה של התרגיל המלא, ולא הופקו.';
const small = (f, tag, trim) => { const o = f.replace(/\.mp4$/, `-zz${tag}.mp4`);
  execFileSync(FF,['-y','-loglevel','error',...(trim?['-t',String(trim)]:[]),'-i',f,'-an','-vf','scale=320:-2','-c:v','libx264','-crf','30','-pix_fmt','yuv420p','-movflags','+faststart',o]);
  return 'data:video/mp4;base64,'+fs.readFileSync(o).toString('base64'); };
const img = f => 'data:image/jpeg;base64,'+fs.readFileSync(f).toString('base64');
const vid = u => `<video src="${u}" autoplay loop muted playsinline></video>`;
let rows = '', n0 = {pass:0, fail:0};
for (const it of P.items) {
  const dn = fs.readdirSync(path.join(D,'ve')).find(x => x.startsWith(it.n + '-')); if (!dn) continue;
  const d = path.join(D,'ve',dn); if (!fs.existsSync(path.join(d,'edit.mp4'))) continue;
  const src = fs.existsSync(path.join(d,'sent.mp4')) ? 'sent.mp4' : 'clip.mp4';
  const ck = fs.existsSync(path.join(d,'check.json')) ? JSON.parse(fs.readFileSync(path.join(d,'check.json'),'utf8')) : null;
  const lp = fs.existsSync(path.join(d,'loop.json')) && ck?.verdict === 'pass' ? JSON.parse(fs.readFileSync(path.join(d,'loop.json'),'utf8')) : null;
  if (ck) n0[ck.verdict === 'pass' ? 'pass' : 'fail']++;
  const ship = ck?.verdict === 'pass' && lp && (lp.r <= 3 || lp.mode === 'pingpong') && !NOTE[it.n];
  const st = NOTE[it.n] || (ck?.verdict !== 'pass' ? `נכשל בבדיקה (${ck?.worst}°)` : !lp ? 'בלי לולאה' : lp.r > 3 && lp.mode !== 'pingpong' ? `לולאה לא נסגרת (r ${lp.r}) - לא עולה` : 'עבר');
  const tbl = ck ? `<table><tr><th>שנייה</th><th>ברך</th><th>ירך</th><th>גו</th></tr>${ck.moments.map(m => m.read ? `<tr class="${Math.max(m.knee,m.hip,m.trunk)>ck.limit?'bad':''}"><td>${m.t}</td><td>${m.knee}°</td><td>${m.hip}°</td><td>${m.trunk}°</td></tr>` : `<tr><td>${m.t}</td><td colspan=3>לא נקרא</td></tr>`).join('')}</table>` : '';
  rows += `<section class="${ship?'ok':'no'}"><h3>${it.n}. ${it.en} - <b>${st}</b></h3>
<p>טווח ${it.start}-${it.end} ש' (${it.len} ש'), נשלח ${it.sent} ש', קצב חוזר ×${it.factor}${lp?` · לולאה: ${lp.mode}, r ${lp.r}, ${lp.len} ש'`:''}${ck?` · בדיקה: הפרש מרבי ${ck.worst}° (סף ${ck.limit}°)`:''}</p>
<div class="row"><div><small>המאמנת (נשלח)</small>${vid(small(path.join(d,src),'s'))}</div><div><small>התוצאה</small>${vid(small(path.join(d,'edit.mp4'),'e',it.sent))}</div>${lp?`<div><small>הלולאה</small>${vid(small(path.join(d,'loop.mp4'),'l'))}</div>`:''}</div>
${INFO[it.n]?`<p class="info">${INFO[it.n]}</p>`:''}${lp&&fs.existsSync(path.join(d,'loop-join.jpg'))?`<div><small>הפריים האחרון לצד הראשון</small><br><img src="${img(path.join(d,'loop-join.jpg'))}"></div>`:''}${tbl}</section>`;
}
// The six holds (FLUX, one frame each): the trainer's frame, the result, the close-ups the gate was answered from
const HOLD = {
  12: ['עבר', 'טורקיז (מתיחה). ראש: חלק אחרי שני מעברי ראש. ידיים: כפות פתוחות על הרצפה מתחת לכתפיים, כמו אצל המאמנת. א-ז: כן.'],
  42: ['נתקע', 'ענבר. התנוחה והידיים נכונות, אבל אחרי שני מעברי ראש נשארו אף ושפתיים (ז: לא).'],
  62: ['עבר', 'ענבר. ראש חלק אחרי מעבר אחד. ידיים: מושטות קדימה לצד הרגליים. א-ז: כן.'],
  75: ['עבר - לבדוק את הראש', 'טורקיז. הפנים נעלמו אחרי שני מעברים, אבל צורת הראש מוארכת ומשונה - שווה מבט שלך.'],
  102: ['נתקע', 'טורקיז. הידיים אוחזות בכף הרגל כמו אצל המאמנת, אבל כף הרגל יצאה חצי יחפה וחצי נעל (ז: לא). הניסיון החוזר נוצל (בראשון היה פס אור מהרקע).'],
  105: ['עבר', 'טורקיז. ראש חלק אחרי מעבר אחד. ידיים: כפות על הרצפה לצד האגן. א-ז: כן.'],
};
const jpg = (f, w) => { const o = f.replace(/\.(png|jpg)$/, `-zz${w}.jpg`); execFileSync(FF,['-y','-loglevel','error','-i',f,'-vf',`scale=${w}:-2`,'-q:v','4',o]); return img(o); };
let holds = '';
const HD = path.join(D,'holds');
if (fs.existsSync(HD)) for (const dn of fs.readdirSync(HD).filter(x => /^\d+-/.test(x)).sort((a,b)=>parseInt(a)-parseInt(b))) {
  const n = parseInt(dn), d = path.join(HD,dn), [st, txt] = HOLD[n] || ['', ''];
  if (!fs.existsSync(path.join(d,'final.png'))) continue;
  holds += `<section class="${st.startsWith('עבר')?'ok':'no'}"><h3>${n}. ${dn.replace(/^\d+-/,'').replace(/-/g,' ')} - <b>${st}</b></h3><p>${txt}</p>
<div class="row"><div><small>המאמנת (הפריים)</small><img class="h" src="${jpg(path.join(d,'ref.png'),480)}"></div><div><small>התוצאה</small><img class="h" src="${jpg(path.join(d,'final.png'),480)}"></div></div>
${fs.existsSync(path.join(d,'zoom.jpg'))?`<div><small>תקריבים: ראש, יד ימין, יד שמאל</small><br><img src="${img(path.join(d,'zoom.jpg'))}"></div>`:''}</section>`;
}
fs.writeFileSync(path.join(D,'results.html'), `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>3guGRzS1oLA - תוצרים</title>
<style>body{font:15px system-ui;background:#111;color:#eee;max-width:1000px;margin:auto;padding:12px}section{border-top:1px solid #333;padding:10px 0}h3{margin:4px 0}.ok h3 b{color:#5d5}.no h3 b{color:#e66}p{color:#aaa;font-size:13px;margin:2px 0 6px}.row{display:flex;gap:8px;flex-wrap:wrap}.row div{display:flex;flex-direction:column}video{width:300px;border-radius:6px;background:#000}img{max-width:100%;border-radius:6px}small{color:#888}.info{color:#fc6}.h{width:480px}table{border-collapse:collapse;margin-top:6px;font-size:13px}td,th{border:1px solid #333;padding:2px 8px}.bad td{color:#e66}</style>
<h1>3guGRzS1oLA - תוצרים</h1><p>בבדיקה: עברו ${n0.pass}, נכשלו ${n0.fail}. הבדיקה: MediaPipe על הקטע שנשלח ועל התוצאה, זוויות ברך, ירך וגו בשש נקודות (±0.25 ש'), הפרש מעל 25° = נכשל.</p><p>${PULSE}</p>${rows}<h2>ההחזקות (פריים FLUX אחד)</h2><p>פריים מהשנייה שבה התנוחה הכי ברורה. מתיחה = טורקיז, החזקת כוח = ענבר. משפט אחד בהנחיה שונה לכל פריים: איפה הידיים (ההנחיה הקפואה שמה אותן על הרצפה או על הברך).</p>${holds}`);
console.log('ok', n0);
