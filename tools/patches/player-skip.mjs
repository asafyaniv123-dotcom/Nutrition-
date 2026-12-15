// node tools/patches/player-skip.mjs [--undo] - the follow player (a workout on the clock), Asaf 15 Dec, from the two review pages
//   exercise-sheets/workouts/player-skip-mock.html (he chose A) and player-next-mock.html (he chose 2):
//   1. back · pause · next as three round buttons under the demo; ending the workout moves to a quiet line under them, so it is
//      not pressed instead of next. Next goes to the start of the next exercise (in a rest: skips the rest; on the last one: the
//      workout ends as it would have). Back restarts the exercise after its first 3 s, and goes to the one before inside them.
//      Both move _wtFrom - a jump IS a move along the timeline, unlike gtMore's longer rest - and keep the record honest:
//      p.shift is the time jumped (taken off the minutes saved), p.skip the exercises left before half their work (not counted
//      as done). Going back clears the skips from there on, since they are being done again.
//   2. the last 10 s of an exercise: the next one's demo in a small window inside the demo, under the word "Up next".
//   3. the bar drains smoothly: it was the whole seconds left over the phase, so it moved once a second; wtAt now also carries
//      the milliseconds left, and the .25 s glide the CSS already has does the rest. The ring reads the same number.
//   One new key, 'סיום האימון' (tools/lang-player-skip.mjs). EOL-aware: dev/index.html is CRLF in this checkout.
import fs from 'fs';
const F = 'dev/index.html', undo = process.argv.includes('--undo');
let s = fs.readFileSync(F, 'utf8');
const NL = s.includes('\r\n') ? '\r\n' : '\n', n = (x) => x.replace(/\n/g, NL);
const CSS = `.gt-c3{justify-content:center;align-items:center;gap:18px}
/* the three round buttons (15 Dec): back, pause, next - pause the largest, in the middle, where a thumb finds it without looking */
.gt-rb{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;flex:none;width:78px;height:78px;padding:0;border:0;border-radius:50%;
  font:inherit;font-size:13px;font-weight:800;color:var(--nu-ink);background:var(--nu-ground);box-shadow:-5px -5px 13px var(--nu-lit),7px 9px 20px var(--nu-shade);cursor:pointer}
.gt-rb.big{width:104px;height:104px;font-size:15px}
.gt-rb:active{box-shadow:inset 2px 3px 6px var(--nu-shade),inset -2px -2px 5px var(--nu-lit)}
.gt-rb svg{width:22px;height:22px;fill:currentColor;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.gt-rb.big svg{width:30px;height:30px}
html[dir=ltr] .gt-rb.gt-sk svg{transform:scaleX(-1)}
.gt-end{display:block;margin:8px auto 0;padding:10px;border:0;background:none;font:inherit;font-size:15px;font-weight:800;color:var(--nu-muted);
  text-decoration:underline;text-underline-offset:4px;cursor:pointer}
/* what comes next, in the last ten seconds: its demo in a small window inside this one */
.wtr.gt .wtr-demo{position:relative}
.gt-pip{position:absolute;top:10px;inset-inline-start:10px;width:min(34%,150px);aspect-ratio:1;border-radius:16px;overflow:hidden;background:#241202;
  opacity:0;transform:scale(.8);transform-origin:top right;transition:opacity .5s,transform .5s;box-shadow:0 0 0 2px rgba(240,169,46,.85),0 6px 16px rgba(0,0,0,.5);pointer-events:none}
html[dir=ltr] .gt-pip{transform-origin:top left}
.gt-pip.on{opacity:1;transform:none}
.wtr.gt .wtr-demo .gt-pip video{width:100%;height:100%;max-width:none;object-fit:cover;-webkit-mask-image:none;mask-image:none}
.gt-pip b{position:absolute;bottom:0;inset-inline:0;padding:9px 0 4px;text-align:center;font-size:13px;font-weight:800;color:#f6e7bf;
  background:linear-gradient(transparent,rgba(18,13,8,.85))}
`;
const JS = `/* NEXT AND BACK (15 Dec). Where interval idx starts, as wtAt walks it - adjusted rests included */
function gtIvStart(p,idx){var t=(p.prep||0)*1000,c=(p.work+p.rest)*1000,i;for(i=0;i<idx;i++)t+=c+((p.adj&&p.adj[i])||0);return t;}
function gtJump(d){
  var p=_wtPlan;if(!p||p.kind!=='follow')return;
  var now=_wtPaused||Date.now(),el=now-_wtFrom,at=wtAt(el),N=wtIntervals(p),i,to,k;
  if(!at||at.phase==='done')return;
  if(d>0){
    i=at.phase==='prep'?0:at.idx+1;
    if(at.phase==='work'&&el-gtIvStart(p,at.idx)<wtWork(p,at.idx)*500){p.skip=p.skip||{};p.skip[at.idx]=1;}
    to=gtIvStart(p,Math.min(i,N));
  }else{
    if(at.phase==='prep')return;
    i=(at.phase==='work'&&el-gtIvStart(p,at.idx)<3000)?Math.max(0,at.idx-1):at.idx;
    to=gtIvStart(p,i);
    if(p.skip)for(k in p.skip)if(+k>=i)delete p.skip[k];
  }
  p.shift=(p.shift||0)+(to-el);
  _wtFrom=now-to;
  _wtPhase='';_wtCued={};
  wtTick();
}
/* the window onto what comes next: the last ten seconds of an exercise long enough to have them */
function gtPipSet(at){
  var w=document.getElementById('gt-pip'),p=_wtPlan;if(!w||!p)return;
  var K=p.names.length,on=at.phase==='work'&&at.ex+1<K&&at.left<=10&&wtWork(p,at.idx)>=15,
      e=on?exByName(p.names[at.ex+1]):null,src=(e&&EX_DEMO[exDemoId(e)])?stVidSrc(e):'',v=w.querySelector('video');
  if(!src)on=false;
  if(on&&v.getAttribute('data-s')!==src){v.setAttribute('data-s',src);v.muted=true;v.defaultMuted=true;v.playsInline=true;v.src=src;}
  if(on&&v.paused){var pr=v.play();if(pr&&pr.catch)pr.catch(function(){});}
  w.classList.toggle('on',on);
}
`;
const IC = { back: '<svg viewBox="0 0 24 24"><path d="M18 5v14M5 5l10 7-10 7z"/></svg>', next: '<svg viewBox="0 0 24 24"><path d="M6 5v14M19 5l-10 7 10 7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>', play: '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>' };
const CTRL = `  /* on the clock, running or paused: back · pause · next, and the way out under them (15 Dec) */
  if(gt&&(run||_wtPaused)){
    h+='<div class="wtr-ctrl gt-c3">'+
       '<button class="gt-rb gt-sk" onclick="gtJump(-1)">${IC.back}<span>'+_t('הקודם')+'</span></button>'+
       '<button class="gt-rb big" onclick="'+(run?'wtPause()':'wtStart()')+'">'+(run?'${IC.pause}':'${IC.play}')+'<span>'+(run?_t('עצור'):_t('המשך'))+'</span></button>'+
       '<button class="gt-rb gt-sk" onclick="gtJump(1)">${IC.next}<span>'+_t('הבא')+'</span></button></div>'+
       '<button class="gt-end" onclick="gtStop()">'+_t('סיום האימון')+'</button>';
    return h;
  }
`;
const EDITS = [
  // the milliseconds left, beside the whole seconds
  [`  if(elapsed<prep)return {phase:'prep',left:Math.ceil((prep-elapsed)/1000),`, `  if(elapsed<prep)return {phase:'prep',left:Math.ceil((prep-elapsed)/1000),ms:prep-elapsed,`],
  [`  function at(ph,left,idx){\n    return {phase:ph,left:left,idx:idx,`, `  function at(ph,left,idx,ms){\n    return {phase:ph,left:left,ms:ms,idx:idx,`],
  [`  if(inCyc<wk)return at('work',Math.ceil((wk-inCyc)/1000),idx);\n  return at('rest',Math.ceil((len-inCyc)/1000),idx);`,
   `  if(inCyc<wk)return at('work',Math.ceil((wk-inCyc)/1000),idx,wk-inCyc);\n  return at('rest',Math.ceil((len-inCyc)/1000),idx,len-inCyc);`],
  [`    left=at.phase==='done'?0:Math.max(0,Math.min(1,sec/Math.max(1,p)));`,
   `    left=at.phase==='done'?0:Math.max(0,Math.min(1,(at.ms!=null?at.ms/1000:sec)/Math.max(1,p)));`],
  // the window, inside the demo
  [`    h+='<div class="wtr-demo"><video id="wt-vid" muted loop playsinline autoplay aria-hidden="true"></video></div>';`,
   `    h+='<div class="wtr-demo"><video id="wt-vid" muted loop playsinline autoplay aria-hidden="true"></video>'+(gt?'<div class="gt-pip" id="gt-pip" aria-hidden="true"><video muted loop playsinline></video><b>'+_t('בהמשך')+'</b></div>':'')+'</div>';`],
  [`  el=document.getElementById('gt-rr');\n  if(el)el.style.display=ph==='rest'?'':'none';\n}`, `  el=document.getElementById('gt-rr');\n  if(el)el.style.display=ph==='rest'?'':'none';\n  gtPipSet(at);\n}`],
  // the controls
  [`  h+='<div class="wtr-ctrl">';\n  if(plan&&!run&&!_wtPaused)`, CTRL + `  h+='<div class="wtr-ctrl">';\n  if(plan&&!run&&!_wtPaused)`],
  // the record: skipped exercises are not done, jumped time is not spent
  [`  for(i=0;i<n;i++){\n    nm=p.names[i];`, `  for(i=0;i<n;i++){\n    if(p.skip&&p.skip[i])continue;\n    nm=p.names[i];`],
  [`secs:Math.max(0,Math.round(((_wtPaused||Date.now())-_wtFrom)/1000)),ex:by`, `secs:Math.max(0,Math.round(((_wtPaused||Date.now())-_wtFrom-(p.shift||0))/1000)),ex:by`],
  // the functions, after gtTx; the CSS, after the follow screen's last rule
  [`function gtTx(id,s){`, JS + `function gtTx(id,s){`],
  [`.gt-rr{display:flex;gap:10px;margin-top:12px}\n`, `.gt-rr{display:flex;gap:10px;margin-top:12px}\n` + CSS],
];
for (const [a0, b0] of EDITS) {
  const [a, b] = undo ? [n(b0), n(a0)] : [n(a0), n(b0)];
  const c = s.split(a).length - 1;
  if (c !== 1) { console.error('anchor count ' + c + ': ' + a.slice(0, 90)); process.exit(1); }
  s = s.replace(a, () => b);
}
fs.writeFileSync(F, s);
console.log(undo ? 'undone' : 'applied', EDITS.length, 'edits');
