/* timed-look (2 Jan 2027, Asaf: to look ahead during a workout): a row under the demo says what comes next, and a tap opens everything
 * that is left. It takes the place of the small window over the demo.
 * Run: node tools/patches/timed-look.mjs [file] [--reverse]   (after timed-play.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`  text-decoration:underline;text-underline-offset:4px;cursor:pointer}
/* what comes next, in the last ten seconds: its demo in a small window inside this one */
`,
   `  text-decoration:underline;text-underline-offset:4px;cursor:pointer}
`],
  [`.gt-pip{position:absolute;top:10px;inset-inline-start:10px;width:min(34%,150px);aspect-ratio:1;border-radius:16px;overflow:hidden;background:#241202;
  opacity:0;transform:scale(.8);transform-origin:top right;transition:opacity .5s,transform .5s;box-shadow:0 0 0 2px rgba(240,169,46,.85),0 6px 16px rgba(0,0,0,.5);pointer-events:none}
html[dir=ltr] .gt-pip{transform-origin:top left}
.gt-pip.on{opacity:1;transform:none}
.wtr.gt .wtr-demo .gt-pip video{width:100%;height:100%;max-width:none;object-fit:cover;-webkit-mask-image:none;mask-image:none}
.gt-pip b{position:absolute;bottom:0;inset-inline:0;padding:9px 0 4px;text-align:center;font-size:13px;font-weight:800;color:#f6e7bf;
  background:linear-gradient(transparent,rgba(18,13,8,.85))}
`,
   `/* WHAT COMES NEXT (2 Jan 2027): a row under the demo, never over it; a tap opens everything that is left */
.gt-nxt{display:flex;align-items:center;gap:10px;flex:1;min-width:0;min-height:50px;padding:5px 12px 5px 6px;border:0;border-radius:17px;font:inherit;text-align:start;color:var(--nu-ink);
  background:var(--nu-ground);box-shadow:-4px -4px 10px var(--nu-lit),5px 6px 14px var(--nu-shade);cursor:pointer}
html[dir=ltr] .gt-nxt{padding:5px 6px 5px 12px}
/* and in a rest the ten seconds more stand beside it; the buttons give a little of their size, so the demo keeps its own */
.gt-nr{display:flex;gap:10px;margin-top:8px}
.wtr.gt .gt-nr .gt-rr{flex:none;margin:0}.wtr.gt .gt-nr .gt-rr .wtr-s{flex:none;padding:0 14px;border-radius:17px}
.wtr.gt .gt-rb{width:72px;height:72px}.wtr.gt .gt-rb.big{width:92px;height:92px}.wtr.gt .gt-rb.rs{width:90px;height:90px}
@media (max-height:700px){.wtr.gt .wtr-demo{min-height:84px}}
.wtr.gt .gt-end{margin-top:2px}.wtr.gt{padding-bottom:calc(env(safe-area-inset-bottom) + 4px)}
.gt-nxt:active{box-shadow:inset 2px 3px 6px var(--nu-shade),inset -2px -2px 5px var(--nu-lit)}
.gt-nxt video{flex:none;width:40px;height:40px;border-radius:12px;object-fit:cover;background:#241202}
.gt-nxt span{flex:1;min-width:0}
.gt-nxt small{display:block;font-size:12px;font-weight:700;color:var(--nu-muted)}
.gt-nxt b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:14.5px;font-weight:800;line-height:1.15}
.gt-nxt svg{flex:none;width:20px;height:20px;fill:none;stroke:var(--nu-muted);stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.gtl{position:fixed;inset:0;z-index:456;display:flex;flex-direction:column;background:var(--nu-ground);padding:calc(env(safe-area-inset-top) + 14px) 18px calc(env(safe-area-inset-bottom) + 14px);animation:gtlUp .32s cubic-bezier(.2,.8,.3,1)}
@keyframes gtlUp{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
@media (prefers-reduced-motion:reduce){.gtl{animation:none}}
.gtl-t{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:0 4px 10px}
.gtl-t b{font-size:26px;font-weight:800;color:var(--nu-ink)}
.gtl-t span{font-size:14px;font-weight:700;color:var(--nu-muted)}
.gtl-now{display:flex;align-items:center;gap:14px;padding:12px 16px;border-radius:20px;box-shadow:inset 3px 3px 8px var(--nu-shade),inset -3px -3px 8px var(--nu-lit)}
.gtl-now b{flex:none;font-size:30px;font-weight:800;font-variant-numeric:tabular-nums;color:var(--nu-ink);direction:ltr}
.gtl-now span{flex:1;min-width:0;font-size:15.5px;font-weight:800;line-height:1.2;color:var(--nu-ink)}
.gtl-l{flex:1;min-height:0;overflow:auto;margin:12px -18px 0;padding:6px 18px 20px;-webkit-overflow-scrolling:touch;-webkit-mask-image:linear-gradient(transparent,#000 14px,#000 calc(100% - 18px),transparent);mask-image:linear-gradient(transparent,#000 14px,#000 calc(100% - 18px),transparent)}
.gtl .tmzp-r.on .tmzp-v{box-shadow:0 0 0 3px #f0a92e}
.gtl .tmzp-r.done,.gtl .tmzp-sec.done{opacity:.5}
.gtl .tmzp-sec.done{padding-bottom:12px}.gtl .tmzp-sec.done .tmzp-h{margin-bottom:0}
.gtl-k{flex:none;font-size:13px;font-weight:800;color:var(--nu-muted)}
.gtl-x{flex:none;width:100%;padding:17px;border:0;border-radius:22px;font:inherit;font-size:18px;font-weight:800;color:var(--nu-ink);background:var(--nu-ground);
  box-shadow:-5px -5px 13px var(--nu-lit),7px 9px 20px var(--nu-shade);cursor:pointer}
`],
  [`  'לפני {n} ימים':{one:'אתמול',two:'לפני יומיים',other:'לפני {n} ימים'},
`,
   `  'לפני {n} ימים':{one:'אתמול',two:'לפני יומיים',other:'לפני {n} ימים'},
  'נשארו {n} דקות':{one:'נשארה דקה',two:'נשארו שתי דקות',other:'נשארו {n} דקות'},
`],
  [`/* the window onto what comes next: the last ten seconds of an exercise long enough to have them */
function gtPipSet(at){
  var w=document.getElementById('gt-pip'),p=_wtPlan;if(!w||!p)return;
  var K=p.names.length,on=at.phase==='work'&&at.ex+1<K&&at.left<=10&&wtWork(p,at.idx)>=15,
      e=on?exByName(p.names[at.ex+1]):null,src=(e&&EX_DEMO[exDemoId(e)])?stVidSrc(e):'',v=w.querySelector('video');
`,
   `/* the row of what comes next. In a rest the large demo is already the next one, so the row tells the one after it */
function gtNxtSet(at){
  var w=document.getElementById('gt-nxt'),p=_wtPlan;gtLookSet(at);if(!w||!p)return;
`],
  [`  if(on&&src&&v.getAttribute('data-s')!==src){v.setAttribute('data-s',src);v.muted=true;v.defaultMuted=true;v.playsInline=true;v.preload='auto';
    v.onloadedmetadata=function(){try{v.currentTime=.05;}catch(e){}};   // a phone saving its battery does not play by itself: the first picture is there all the same
    v.src=gtClip(src);}
  if(on&&src&&v.paused){var pr=v.play();if(pr&&pr.catch)pr.catch(function(){});}
  /* an empty window says nothing: it opens once there is a picture in it */
  if(!src||v.getAttribute('data-s')!==src||v.readyState<2)on=false;
  w.classList.toggle('on',on);
`,
   `  var i=at.phase==='work'?at.ex:at.phase==='prep'?0:at.ex+1,k=i+1,n=p.names;
  while(k<n.length&&n[k]===n[i])k++;   // sets in a row: what comes next is another exercise
  var e=at.phase!=='done'&&k<n.length?exByName(n[k]):null,v=w.querySelector('video'),src=e&&EX_DEMO[exDemoId(e)]?stVidSrc(e):'',S=w.querySelectorAll('small,b');
  function tx(el,s){if(el.textContent!==s)el.textContent=s;}
  w.style.visibility=at.phase==='done'?'hidden':'';
  tx(S[0],e||k<n.length?(at.phase==='work'?_t('בהמשך'):_t('אחרי זה')):_t('מה בהמשך'));
  tx(S[1],k<n.length?(e?exTitle(e):exLabel(n[k])):_t('זה התרגיל האחרון'));
  v.style.display=src?'':'none';
  if(v.getAttribute('data-s')!==src&&(!src||gtClip(src)!==src||!v.getAttribute('data-s'))){v.setAttribute('data-s',src);if(src)gtVid(v,gtClip(src));}
  if(src&&v.paused){var pr=v.play();if(pr&&pr.catch)pr.catch(function(){});}
}
function gtVid(v,src){
  v.muted=true;v.defaultMuted=true;v.playsInline=true;v.preload='auto';
  v.onloadedmetadata=function(){try{v.currentTime=.05;}catch(e){}};   // a phone saving its battery does not play by itself: the first picture is there all the same
  v.src=src;
}
/* EVERYTHING THAT IS LEFT (2 Jan 2027, Asaf: "a way to look ahead at what comes next in the workout"). The clock keeps running, and
   stands at the top; the parts that are over close to one line, and where she is now is lit. */
var _gtLk=-9;
function gtParts(){
  var p=_wtPlan,g=p.gt,o=[],P=null,i,nc=0,x;
  for(i=0;i<p.names.length;i++){
    var t=g.part?g.part[i]:'f',ns=!P||P.t!==t||(t==='m'&&g.exi[i]===0&&g.setn[i]===1&&g.exi[i-1]!==0);
    if(ns){P={t:t,a:i,b:i,ex:[],R:g.part&&g.rt?g.rt[i]:1};if(t==='m')P.c=nc++;o.push(P);}
    P.b=i;x=P.ex.filter(function(y){return y.n===p.names[i];})[0];
    if(x)x.i.push(i);else P.ex.push({n:p.names[i],i:[i]});
  }
  o.forEach(function(q){q.h=q.t==='w'?_t('חימום'):q.t==='c'?_t('שחרור|סוף אימון'):q.t!=='m'?'':nc<2?_t('האימון המרכזי'):[_t('מחזור א׳'),_t('מחזור ב׳'),_t('מחזור ג׳'),_t('מחזור ד׳'),_t('מחזור ה׳')][q.c]||'';});
  return o;
}
function gtLook(){
  if(document.getElementById('gtl'))return;
  document.body.insertAdjacentHTML('beforeend','<div class="gtl" id="gtl" role="dialog" aria-modal="true"><div class="gtl-t"><b>'+esc(_t('מה בהמשך'))+'</b><span></span></div>'+
    '<div class="gtl-now"><b></b><span></span></div><div class="gtl-l"></div><button class="gtl-x" onclick="gtLookEnd()">'+esc(_t('חזרה לאימון'))+'</button></div>');
  _gtLk=-9;wtTick();
  var on=document.querySelector('#gtl .tmzp-r.on'),L=document.querySelector('#gtl .gtl-l');
  if(on){var C=on.parentNode.getBoundingClientRect().top,y=on.getBoundingClientRect().top;if(y-C<L.clientHeight*.55)y=C+46;L.scrollTop+=y-L.getBoundingClientRect().top-64;}   // the part's own name stays in sight when it can
}
function gtLookEnd(){var w=document.getElementById('gtl');if(w)w.remove();}
function gtLookSet(at){
  var w=document.getElementById('gtl'),p=_wtPlan;if(!w)return;
  if(!p||at.phase==='done'||!_wtFull){w.remove();return;}
  var i=at.phase==='work'?at.ex:at.phase==='prep'?0:at.ex+1,left=gtIvStart(p,p.names.length)-((_wtPaused||Date.now())-_wtFrom),q=w.querySelectorAll('.gtl-t span,.gtl-now b,.gtl-now span'),e=exByName(p.names[i]),nm=e?exTitle(e):exLabel(p.names[i]);
  function tx(el,s){if(el.textContent!==s)el.textContent=s;}
  tx(q[0],_t('נשארו {n} דקות',{n:Math.max(1,Math.round(left/60000))}));
  tx(q[1],wtFace(at.left));tx(q[2],at.phase==='work'?nm:_t('מנוחה, ואז {name}',{name:nm}));
  if(_gtLk===i)return;_gtLk=i;
  var L=w.querySelector('.gtl-l'),y=L.scrollTop,h='';
  gtParts().forEach(function(P){
    var over=P.b<i,cur=P.a<=i&&i<=P.b,sub=over?_t('הושלם'):P.R>1?(cur?gtOf(p.gt,i):_t('{n} סבבים',{n:P.R})):'';
    h+='<div class="tmz-card tmzp-sec'+(over?' done':'')+'">'+(P.h?'<div class="tmzp-h"><b>'+esc(P.h)+'</b>'+(sub?'<span>'+esc(sub)+'</span>':'')+'</div>':'');
    if(!over)P.ex.forEach(function(x){
      var e=exByName(x.n),on=x.i.indexOf(i)>=0,past=!on&&x.i[x.i.length-1]<i,src=e&&EX_DEMO[exDemoId(e)]?stVidSrc(e):'';
      h+='<div class="tmzp-r'+(on?' on':past?' done':'')+'">'+(src?'<video class="tmzp-v" src="'+gtClip(src)+'" muted loop playsinline autoplay preload="metadata" aria-hidden="true"></video>':'<span class="tmzp-v"></span>')+
        '<span class="tmzp-n">'+esc(e?exTitle(e):exLabel(x.n))+'</span>'+(on?'<span class="gtl-k">'+esc(_t('עכשיו|תרגיל'))+'</span>':past?'<span class="gtl-k">✓</span>':!P.h&&x.i.length>1?'<span class="gtl-k">'+esc(_t('{n} סטים',{n:x.i.length}))+'</span>':'')+'</div>';
    });
    h+='</div>';
  });
  L.innerHTML=h;L.scrollTop=y;
`],
  [`  gtPipSet(at);
`,
   `  gtNxtSet(at);
`],
  [`    h+='<div class="wtr-demo"><video id="wt-vid" muted loop playsinline autoplay aria-hidden="true"></video><div class="wtr-nod">'+_t('אין עדיין הדגמה לתרגיל הזה')+'</div>'+(gt?'<div class="gt-pip" id="gt-pip" aria-hidden="true"><video muted loop playsinline></video><b>'+_t('בהמשך')+'</b></div>':'')+'</div>';
  if(gt)h+='<div class="gt-mt" id="gt-mt"></div>';
`,
   `    h+='<div class="wtr-demo"><video id="wt-vid" muted loop playsinline autoplay aria-hidden="true"></video><div class="wtr-nod">'+_t('אין עדיין הדגמה לתרגיל הזה')+'</div>'+'</div>';
  if(gt)h+='<div class="gt-mt" id="gt-mt"></div><div class="gt-nr">'+
    '<button class="gt-nxt" id="gt-nxt" onclick="gtLook()"><video muted loop playsinline aria-hidden="true"></video><span><small></small><b></b></span><svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg></button>';   // its row closes after the ten seconds more
  if(gt)h+='<div class="gt-rr" id="gt-rr" style="display:none"><button class="wtr-s" onclick="gtMore()">'+_t('עוד {n} שניות',{n:10})+'</button></div></div>';
`],
  [`    h+='<div class="wtr-list" id="wt-list"></div>';
  /* on the clock the list gives way to what comes next, and in the rest to
     the two things a rest is changed by */
  if(gt)h+='<div class="gt-rr" id="gt-rr" style="display:none">'+
           '<button class="wtr-s" onclick="gtMore()">'+_t('עוד {n} שניות',{n:10})+'</button></div>';
`,
   `    h+='<div class="wtr-list" id="wt-list"></div>';
`],
];

let s = fs.readFileSync(file, 'utf8');
const list = rev ? PAIRS.map(([a, b]) => [b, a]).reverse() : PAIRS;
for (const [from, to] of list) {
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor found ' + n + ' times:\n' + from.slice(0, 300)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + list.length + ' pairs to ' + file);
