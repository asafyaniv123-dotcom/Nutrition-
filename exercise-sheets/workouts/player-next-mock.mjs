// node exercise-sheets/workouts/player-next-mock.mjs -> player-next-mock.html: what comes next, 10 s before an exercise ends (Asaf,
//   15 Dec: "A looks good, but also think about how the next exercise is shown 10 seconds before the end"). Built on A (back,
//   pause, next as three round buttons). Today the next name appears only in a rest - and spoken there - so in a part with no
//   rest (the warm-up, the whole abs workout) nothing announces it. At 10 s the app already says "10 seconds"; this is the same
//   moment. Three ways to show it, and the voice as a fourth choice. A review page only: the app is untouched.
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
import {reviewKit} from '../../tools/sheets/review-kit.mjs';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1')), R = path.join(D,'../..');
const E = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(R,'data/exercises.json'),'utf8')).exercises.map((e) => [e.id, e]));
const t = JSON.parse(fs.readFileSync(path.join(R,'data/workouts.json'),'utf8')).workouts.find((w) => w.id === 'w-M0nREQKiAdo').timed;
// the warm-up and the start of the main part: 30/0, then 45/15
const seq = [...t.warm.ex.map((x) => ({ x, w: t.warm.work, r: t.warm.rest, p: 'חימום' })),
             ...t.blocks[0].ex.slice(0, 3).map((x) => ({ x, w: t.work, r: t.rest, p: 'אימון' }))];
const TMP = path.join(process.env.TEMP, 'overview-mock'); fs.mkdirSync(TMP, { recursive: true });
const V = {};
for (const s of seq) if (!V[s.x]) {
  const o = path.join(TMP, 'p' + s.x + '.mp4');
  execFileSync('ffmpeg', ['-y','-loglevel','error','-i',path.join(R,'assets/exdemo',s.x+'.mp4'),'-an','-vf','scale=320:-2','-c:v','libx264','-crf','30','-pix_fmt','yuv420p','-movflags','+faststart',o]);
  V[s.x] = 'data:video/mp4;base64,' + fs.readFileSync(o).toString('base64');
}
const N = Object.fromEntries(seq.map((s) => [s.x, E[s.x].n]));
const kit = reviewKit('workout-player-next', 'player-next');
const ICON = {
  prev: '<svg viewBox="0 0 24 24"><path d="M18 5v14M5 5l10 7-10 7z"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M6 5v14M19 5l-10 7 10 7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>' };
const screen = (v) => `<div class="ph" data-v="${v}">
<div class="top"><button class="pill">צליל וקול</button><span class="meta">גוף מלא עם גומייה · <i class="of"></i></span><button class="pill">הקטן ⌄</button></div>
<div class="cue">LET'S GO</div><div class="face">0:30</div><div class="trk"><em></em></div>
<div class="nm"></div><div class="sub3"></div>
<div class="demo"><video muted loop playsinline autoplay></video><div class="pip"><video muted loop playsinline></video><b>הבא</b></div></div><div class="slot"><div class="part"></div><div class="upn"><video muted loop playsinline></video><div><small>הבא, בעוד <span></span></small><b></b></div></div></div>
<div class="ctl3"><button class="rb sm pv" aria-label="חזור">${ICON.prev}<span>חזור</span></button><button class="rb big pz">${ICON.pause}<span>עצור</span></button><button class="rb sm nx" aria-label="הבא">${ICON.next}<span>הבא</span></button></div>
<button class="end">סיים את האימון</button><button class="jump">⏩ לקפוץ ל-12 שניות לפני סוף התרגיל</button>
</div>`;
const html = `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>מה הבא - הדמיה</title>
<style>
*{box-sizing:border-box}html,body{overflow-x:hidden}body{margin:0 auto;max-width:430px;padding:14px 16px 110px;background:#e9e7e3;color:#4a4340;font-family:Assistant,-apple-system,"Segoe UI",sans-serif}
h1{font-size:25px;font-weight:800;margin:6px 0 4px}h2{font-size:19px;font-weight:800;margin:26px 0 4px}.lead,.sub{color:#6d675e;font-size:14px;margin:2px 0 10px}
ul.lead{padding-inline-start:18px}ul.lead li{margin:4px 0}
.ph{border-radius:26px;padding:14px 14px 18px;background:#e9e7e3;box-shadow:-5px -5px 13px rgba(255,255,255,.95),7px 9px 20px rgba(176,168,156,.44)}
.top{display:flex;align-items:center;justify-content:space-between;gap:6px}.pill{border:0;border-radius:14px;height:38px;padding:0 12px;background:#e9e7e3;font:800 13px Assistant,sans-serif;color:#4a453f;box-shadow:-3px -3px 8px #fff,4px 5px 10px rgba(176,168,156,.4)}
.meta{font-size:12px;font-weight:700;color:#6d675e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.meta i{font-style:normal;font-variant-numeric:tabular-nums;direction:ltr;unicode-bidi:isolate}
.cue{direction:ltr;text-align:center;font:900 26px Assistant,sans-serif;letter-spacing:1px;margin-top:10px}.face{text-align:center;font:900 96px/1 Assistant,sans-serif;letter-spacing:-3px;font-variant-numeric:tabular-nums}
.trk{height:8px;border-radius:5px;margin:8px 34px 0;box-shadow:inset 1px 2px 3px rgba(176,168,156,.45),inset -1px -1px 2px #fff;overflow:hidden;direction:ltr}.trk em{display:block;height:100%;width:100%;background:#e8b54a;border-radius:5px;box-shadow:0 0 6px rgba(232,181,74,.7)}
.ph.rest .trk em{background:#8fc79e}
.nm{text-align:center;font:800 26px/1.15 Assistant,sans-serif;margin:16px 0 10px;min-height:30px}
.nmrow{display:flex;align-items:center;gap:8px;margin:16px 0 10px}.nmrow .nm{flex:1;margin:0}
.arw{flex:none;width:52px;height:52px;border:0;border-radius:50%;background:#e9e7e3;box-shadow:-3px -3px 8px #fff,4px 5px 10px rgba(176,168,156,.45)}.arw svg,.rb svg{width:22px;height:22px;stroke:#4a453f;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;fill:#4a453f}
.arw:active,.rb:active{box-shadow:inset 2px 3px 6px rgba(176,168,156,.4),inset -2px -2px 5px #fff}
.demo{border-radius:22px;overflow:hidden;background:#120d08;aspect-ratio:1/1}.demo video{width:100%;height:100%;object-fit:cover;display:block}
.part{text-align:center;font-size:14px;font-weight:700;color:#6d675e;margin:8px 0 12px}
.rb{border:0;background:#e9e7e3;font:800 16px Assistant,sans-serif;color:#4a453f;border-radius:20px;box-shadow:-5px -5px 13px rgba(255,255,255,.95),7px 9px 20px rgba(176,168,156,.44)}
.ctl3{display:flex;align-items:center;justify-content:center;gap:16px}.ctl3 .rb{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px}
.ctl3 .sm{width:78px;height:78px;border-radius:50%;font-size:13px}.ctl3 .big{width:104px;height:104px;border-radius:50%;font-size:15px}.ctl3 .big svg{width:30px;height:30px}
.end{display:block;margin:16px auto 0;border:0;background:none;font:800 15px Assistant,sans-serif;color:#6d675e;text-decoration:underline;text-underline-offset:4px;padding:10px}
.ctl2{display:flex;gap:12px}.ctl2 .rb{flex:1;height:60px}.ctl2 .dark{background:#4a4340;color:#f3f0ea;box-shadow:4px 6px 14px rgba(74,67,64,.35)}
.slot{position:relative;min-height:74px;margin:8px 0 6px}.slot .part{margin:0;line-height:74px}
.upn{position:absolute;inset:0;display:flex;align-items:center;gap:12px;padding:8px 12px;border-radius:18px;opacity:0;transform:translateY(8px);transition:opacity .5s,transform .5s;
box-shadow:inset 2px 3px 6px rgba(176,168,156,.28),inset -2px -2px 5px rgba(255,255,255,.95)}.upn video{width:58px;height:58px;border-radius:14px;object-fit:cover;background:#120d08;flex:none}
.upn small{display:block;font-size:13px;font-weight:800;color:#806423}.upn small span{font-variant-numeric:tabular-nums}.upn b{display:block;font-size:18px;font-weight:800;line-height:1.2}
.ph.soon[data-v=n1] .upn{opacity:1;transform:none}.ph.soon[data-v=n1] .part{opacity:0}
.demo{position:relative}.pip{position:absolute;top:10px;inset-inline-start:10px;width:34%;border-radius:16px;overflow:hidden;opacity:0;transform:scale(.8);transform-origin:top right;transition:opacity .5s,transform .5s;
box-shadow:0 0 0 2px rgba(232,193,98,.85),0 6px 16px rgba(0,0,0,.5)}.pip video{width:100%;aspect-ratio:1/1;object-fit:cover;display:block}
.pip b{position:absolute;bottom:0;inset-inline:0;text-align:center;font-size:12px;font-weight:800;color:#f6e7bf;background:linear-gradient(transparent,rgba(18,13,8,.85));padding:8px 0 3px}
.ph.soon[data-v=n2] .pip{opacity:1;transform:none}
.sub3{text-align:center;font-size:16px;font-weight:700;color:#806423;min-height:22px;margin-top:-6px;opacity:0;transition:opacity .5s}.ph.soon[data-v=n3] .sub3{opacity:1}
.jump{display:block;margin:4px auto 0;border:0;background:none;font:700 13px Assistant,sans-serif;color:#6d675e;padding:8px}
.toast{text-align:center;font-size:13px;font-weight:700;color:#806423;min-height:20px;margin-top:8px}
${kit.css}
.rk{background:#e9e7e3;border:0;border-radius:16px;margin-top:14px;box-shadow:inset 2px 3px 6px rgba(176,168,156,.28),inset -2px -2px 5px rgba(255,255,255,.95)}
.rk-l{color:#6d675e}.rk-b{min-height:48px;font-size:17px}.rk-tags{display:none}.rk-n{background:#f3f1ee;border:0;color:#4a4340;margin-top:0}
</style>
<h1>מה הבא: 10 שניות לפני הסוף</h1>
<p class="lead">על גרסה א (חזור · עצור · הבא). היום התרגיל הבא מופיע רק במנוחה, ושם גם נאמר בקול. בחלק בלי מנוחה (החימום, כל אימון הבטן) שום דבר לא מודיע עליו. ב-10 שניות לסוף האפליקציה כבר אומרת "10 seconds", וזה אותו רגע. כדי לא לחכות, "⏩" קופץ ל-12 שניות לפני סוף התרגיל.</p>
<h2>1 · כרטיס "הבא" מתחת להדגמה</h2><p class="sub">ההדגמה של התרגיל הבא בקטן, השם שלו וספירה לאחור, במקום השורה "חימום · 5 מתוך 8". ההדגמה הגדולה נשארת של התרגיל הנוכחי.</p>
${screen('n1')}<div class="toast" id="t1"></div>${kit.box('N1', '1 · כרטיס מתחת להדגמה', 'לא נבחר')}
<h2>2 · חלון קטן בתוך ההדגמה</h2><p class="sub">ההדגמה הבאה נכנסת בפינה של ההדגמה הנוכחית, עם המילה "הבא". רואים את שתיהן באותו מבט, מרחוק.</p>
${screen('n2')}<div class="toast" id="t2"></div>${kit.box('N2', '2 · חלון בתוך ההדגמה', 'לא נבחר')}
<h2>3 · שורה אחת מתחת לשם</h2><p class="sub">רק טקסט: "הבא: …" מתחת לשם התרגיל. הכי שקט, ובלי תמונה.</p>
${screen('n3')}<div class="toast" id="t3"></div>${kit.box('N3', '3 · שורה מתחת לשם', 'לא נבחר')}
<h2>4 · גם בקול</h2><p class="sub">אחרי "10 seconds", הקול אומר את שם התרגיל הבא בשפה שלה, כמו שהוא כבר עושה במנוחה. אפשר לבחור את זה יחד עם אחת מהשלוש.</p>
<div class="card0">${kit.box('VOICE', '4 · גם בקול: "הבא: …"', 'לא נבחר')}</div>
${kit.bar}${kit.js}
<script>
const V=${JSON.stringify(V)},N=${JSON.stringify(N)},S=${JSON.stringify(seq)};
// the timeline as the app keeps it: one clock, phases derived from elapsed time; next/back move the start point
const T=[];let o=0;S.forEach((s,i)=>{T.push({i,ph:'w',a:o,len:s.w});o+=s.w;if(s.r){T.push({i,ph:'r',a:o,len:s.r});o+=s.r;}});const TOTAL=o;
function mk(el,tid){const st={el,from:Date.now(),paused:0,last:-1};const v=el.querySelector('video');
 const el_=(()=>((st.paused||Date.now())-st.from)/1000);
 function at(){const e=el_();for(const p of T)if(e<p.a+p.len)return {p,left:Math.ceil(p.a+p.len-e),into:e-p.a};return null;}
 function seek(sec){const now=st.paused||Date.now();st.from=now-sec*1000;draw();}
 function say(m){const t=document.getElementById(tid);t.textContent=m;clearTimeout(st.tt);st.tt=setTimeout(()=>t.textContent='',1600);}
 st.next=()=>{const a=at();if(!a)return;const k=T.indexOf(a.p);if(a.p.ph==='r'){seek(a.p.a+a.p.len);say('דילגת על המנוחה');return;}
   const nx=T.slice(k+1).find(p=>p.ph==='w');if(nx){seek(nx.a);say('הבא: '+N[S[nx.i].x]);}};
 st.prev=()=>{const a=at();if(!a)return;const cur=a.p.ph==='w'?a.p:T.slice(0,T.indexOf(a.p)).reverse().find(p=>p.ph==='w');
   if(a.p.ph==='w'&&a.into>=3){seek(cur.a);say('מההתחלה: '+N[S[cur.i].x]);return;}
   const pv=T.slice(0,T.indexOf(cur)).reverse().find(p=>p.ph==='w');seek((pv||cur).a);say('חזרה: '+N[S[(pv||cur).i].x]);};
 st.pz=()=>{if(st.paused){st.from+=Date.now()-st.paused;st.paused=0;}else st.paused=Date.now();draw(true);};
 function draw(force){const a=at();if(!a){seek(0);return;}const s=S[a.p.i];
   el.querySelector('.face').textContent='0:'+String(a.left).padStart(2,'0');
   el.querySelector('.trk em').style.width=(100*(a.left/a.p.len)).toFixed(1)+'%';
   el.classList.toggle('rest',a.p.ph==='r');
   el.querySelector('.cue').textContent=a.p.ph==='r'?'REST':a.left<=10&&a.left>7?'10 SECONDS':"LET'S GO";
   const k=T.indexOf(a.p),nw=a.p.ph==='w'?T.slice(k+1).find(p=>p.ph==='w'):null,soon=!!nw&&a.left<=10;el.classList.toggle('soon',soon);
   if(nw){const nx=S[nw.i].x,lab=nx===s.x?N[nx]+' · סט נוסף':N[nx];
     el.querySelectorAll('.pip video,.upn video').forEach(w=>{if(w.dataset.x!==nx){w.dataset.x=nx;w.src=V[nx];w.play().catch(()=>{});}});
     el.querySelector('.upn b').textContent=lab;el.querySelector('.upn small span').textContent='0:'+String(a.left).padStart(2,'0');
     el.querySelector('.sub3').textContent='הבא: '+lab;}
   el.querySelector('.nm').textContent=a.p.ph==='r'?'מנוחה · הבא: '+N[S[a.p.i+1]?S[a.p.i+1].x:s.x]:N[s.x];
   el.querySelector('.part').textContent=s.p+' · '+(a.p.i+1)+' מתוך '+S.length+' בקטע הזה';
   const e=Math.floor(el_());el.querySelector('.of').textContent=Math.floor(e/60)+':'+String(e%60).padStart(2,'0')+' / '+Math.floor(TOTAL/60)+':'+String(TOTAL%60).padStart(2,'0');
   const want=a.p.ph==='r'&&S[a.p.i+1]?S[a.p.i+1].x:s.x;if(v.dataset.x!==want){v.dataset.x=want;v.src=V[want];v.play().catch(()=>{});}
   const pz=el.querySelector('.pz');if(force||pz.dataset.p!==String(!!st.paused)){pz.dataset.p=String(!!st.paused);
     pz.innerHTML=((true)?(st.paused?${JSON.stringify(ICON.play)}:${JSON.stringify(ICON.pause)}):'')+'<span>'+(st.paused?'המשך':'עצור')+'</span>';}}
 el.querySelectorAll('.nx').forEach(b=>b.onclick=st.next);el.querySelectorAll('.pv').forEach(b=>b.onclick=st.prev);el.querySelector('.pz').onclick=st.pz;el.querySelector('.jump').onclick=()=>{const a=at();if(a&&a.p.ph==='w')seek(a.p.a+a.p.len-12);};
 setInterval(draw,250);draw(true);return st;}
mk(document.querySelector('.ph[data-v=n1]'),'t1');mk(document.querySelector('.ph[data-v=n2]'),'t2');mk(document.querySelector('.ph[data-v=n3]'),'t3');
</script></html>`;
fs.writeFileSync(path.join(D, 'player-next-mock.html'), html);
console.log('ok', (html.length / 1e6).toFixed(2) + ' MB', seq.map((s) => s.x + ':' + s.w + '/' + s.r).join(' '));
