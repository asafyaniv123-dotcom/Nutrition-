// node exercise-sheets/workouts/x476-choice.mjs -> x476-choice.html: one decision (Asaf, 16 Dec: "no exercise without a demo in a
//   workout - for x476 in w-VCcar3MA07w, offer the closest existing exercise with a demo, or take it out; a small page with buttons in
//   words"). The candidates are the library's lunges that HAVE a demo in dev, closest first; each shows its own demo (embedded - review
//   pages embed their media). One choice, then "copy decision". Nothing in the app changes until he picks.
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), R = path.join(D, '../..');
const E = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(R, 'data/exercises.json'), 'utf8')).exercises.map((e) => [e.id, e]));
const TMP = path.join(process.env.TEMP, 'x476-choice'); fs.mkdirSync(TMP, { recursive: true });
const vid = (id) => { const o = path.join(TMP, id + '.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(R, 'assets/exdemo', id + '.mp4'), '-an', '-vf', 'scale=300:-2', '-c:v', 'libx264', '-crf', '28', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', o]);
  return 'data:video/mp4;base64,' + fs.readFileSync(o).toString('base64'); };
const OPTS = [
  ['x141', 'הכי קרוב בתנועה: לאנג׳ קדימה לסירוגין, רגל-רגל, כמו בסרטון. בהדגמה משקולות יד; את הקטלבל אפשר להחזיק באותה צורה, ביד אחת או בשתיים. מה שחסר: ההעברה של הקטלבל מתחת לרגל.'],
  ['x229', 'לאנג׳ לסירוגין בלי משקל. אותה תנועה בלי ציוד, ולכן אין שאלה מה להחזיק, אבל קל יותר מהמקור.'],
  ['x477', 'נשאר בקטלבל: ספליט סקוואט עם קטלבל ביד אחת. אבל הוא כבר באימון פעמיים (סבב 3 ו-4), כך שזו תהיה הפעם השלישית, ואין בו צעד קדימה.'],
];
const e476 = E.x476;
const cards = OPTS.map(([id, why]) => `<div class="opt" data-v="${id}"><video src="${vid(id)}" autoplay loop muted playsinline></video>
<div class="t"><b>${id} · ${E[id].n}</b><small>${E[id].en} · ${E[id].q.join(' + ')} · ${E[id].lv}</small><p>${why}</p>
<button class="pick" data-v="${id}">להחליף ב-${E[id].n}</button></div></div>`).join('');
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>x476 - מה במקומו</title><style>
*{box-sizing:border-box}html,body{overflow-x:hidden}body{margin:0;padding:14px 14px 110px;background:#111;color:#eee;font:15px/1.5 system-ui,sans-serif;max-width:640px;margin:auto}
h1{font-size:20px;margin:4px 0}.src{color:#aaa;font-size:13.5px}.opt{display:flex;gap:10px;margin:14px 0;padding:10px;border-radius:14px;background:#1b1b1b;border:1px solid #333}
.opt video{width:120px;height:120px;object-fit:cover;border-radius:10px;background:#000;flex:none}.t{flex:1;min-width:0}.t small{display:block;color:#aaa;font-size:12.5px}.t p{margin:6px 0;font-size:13.5px;color:#ccc}
button.pick,button.out{font:700 16px system-ui;width:100%;min-height:52px;border-radius:12px;border:1px solid #555;background:#262626;color:#eee;cursor:pointer;padding:8px}
.on{background:#2a7a4a!important;border-color:#2a7a4a!important;color:#fff!important}
.bar{position:fixed;left:0;right:0;bottom:0;background:#000;border-top:1px solid #333;padding:10px 14px;display:flex;gap:10px;align-items:center}
.bar span{flex:1;font-size:14px;color:#ccc}.bar button{font:700 16px system-ui;padding:12px 16px;border-radius:12px;border:0;background:#c9a227;color:#111}</style></head><body>
<h1>x476 · ${e476.n}</h1>
<p class="src">${e476.en} · באימון "קטלבל לכל הגוף, עם סווינג אחרי כל תרגיל", סבב 2 (ואחריו סווינג). אין לו הדגמה, ולפי הכלל שלך (16.12) תרגיל בלי הדגמה לא נכנס לאימון. להלן התרגילים הקיימים עם הדגמה שהכי קרובים אליו, מהקרוב לרחוק, או להוציא אותו.</p>
${cards}
<div class="opt"><div class="t"><b>להוציא אותו מהאימון</b><p>יורדים התרגיל והסווינג שאחריו (סבב 2). האימון מתקצר בדקה, ונשארים 9 תרגילים.</p><button class="out" data-v="out">להוציא את x476 מהאימון</button></div></div>
<div class="bar"><span id="st">עוד לא נבחר</span><button id="cp">העתק החלטה</button></div>
<script>
const K='x476-choice-16dec',L={${OPTS.map(([id]) => `${id}:${JSON.stringify('להחליף ב-' + id + ' (' + E[id].n + ')')}`).join(',')},out:'להוציא מהאימון'};
let v=null;try{v=localStorage.getItem(K)}catch(e){}
function paint(){document.querySelectorAll('[data-v]').forEach(b=>{if(b.tagName==='BUTTON')b.classList.toggle('on',b.dataset.v===v)});document.getElementById('st').textContent=v?'x476: '+L[v]:'עוד לא נבחר';}
document.querySelectorAll('button[data-v]').forEach(b=>b.onclick=()=>{v=b.dataset.v;try{localStorage.setItem(K,v)}catch(e){}paint();});
document.getElementById('cp').onclick=()=>{const t=v?'x476: '+L[v]:'x476: עוד לא נבחר';(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).catch(()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();});document.getElementById('st').textContent='הועתק: '+t;};
paint();
</script></body></html>`;
fs.writeFileSync(path.join(D, 'x476-choice.html'), html);
console.log('ok');
