/* fit-rest-row: the rest lives on the set screen, and the bar line says what it is for (27 Dec; Asaf, trying dev: "a rest timer
 * page should not just appear, and I saw no way to choose a rest during the workout"; on the "per side: 5 kg / bar / 20 kg /
 * build the bar" line: "I did not understand what it means, nobody will ever press it").
 *  - no full-screen rest. A row above "log set" holds the length (- / +, down to off) and "start"; after a set it counts
 *    there, with - / + 15 seconds and "skip". Outside the workout the small pill stays;
 *  - under the weight: "put 5 kg on each side of the bar", one button that opens the drawing. What kind of equipment, which bar
 *    and loading it by hand are all there; nothing was removed. No line where no discs are loaded.
 * Languages: node tools/add-keys-rest-row.mjs. Walk: L-s1-tools/app-walks/empty-flow-walk.cjs
 * Run: node tools/patches/fit-rest-row.mjs [file] [--reverse]   (after fit-pick-all.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const R = String.raw;

const PAIRS = [
  [R`.fw-rest:not(.fwr2) .fwr2-only{display:none}
.fw-rest:not(.fwr2) .fwr2-ring,.fw-rest:not(.fwr2) .fwr2-b{display:contents}
.fw-rest.fwr2{inset:0;transform:none;border-radius:0;flex-direction:column;justify-content:center;gap:18px;background:var(--nu-ground,#ebe7e1);color:var(--ink);box-shadow:none;z-index:900;padding:calc(24px + env(safe-area-inset-top)) max(24px,env(safe-area-inset-right)) calc(24px + env(safe-area-inset-bottom)) max(24px,env(safe-area-inset-left))}
.fwr2-t{font-size:13px;font-weight:800;color:var(--muted)}
.fwr2-ring{position:relative;width:200px;height:200px;display:grid;place-items:center}
.fwr2-ring svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
.fwr2-tr{fill:none;stroke:var(--nu-shade-soft);stroke-width:12}
.fwr2-pr{fill:none;stroke:var(--cta-fill);stroke-width:12;stroke-linecap:round;stroke-dasharray:452.4;transition:stroke-dashoffset .25s linear}
.fwr2 .fw-rest-n{font-size:46px;color:var(--ink)}
.fwr2-b{display:flex;gap:10px;width:100%;max-width:320px}
.fwr2 .fw-rest-x{flex:1;background:var(--card);color:var(--ink);box-shadow:-3px -3px 7px var(--nu-lit),4px 5px 10px var(--nu-shade-soft);padding:13px;font-size:14px;border-radius:14px}
.fwr2-nx{display:flex;gap:12px;align-items:center;width:100%;max-width:320px;border-radius:16px;padding:10px 12px;background:var(--card);box-shadow:inset 2px 3px 6px var(--nu-shade-soft),inset -2px -2px 5px var(--nu-lit)}
.fwr2-th{flex:none;width:56px;height:56px;border-radius:12px;object-fit:cover;background:#140f0c}
.fwr2-nx small{display:block;font-size:11.5px;color:var(--muted)}
.fwr2-nx b{display:block;font-size:15px;color:var(--ink)}
/* ── screen 5, the set and its rest (1 Dec, set-comp3) ── */
`,
   R`/* ── screen 5, the set and its rest (1 Dec, set-comp3) ── */
`],
  [R`.fw2-pl .pl{flex-direction:row;align-items:center;gap:10px;padding:10px 12px}
.fw2-pl .pl-gr,.fw2-pl .pl-gr2{display:none}
.fw2-pl .pl-m{font-size:13px;color:var(--ink);display:flex;align-items:center;gap:9px}
.fw2-pl .pl-m::before{content:'';flex:none;width:24px;height:24px;border-radius:50%;
  background:radial-gradient(circle,var(--nu-ground) 0 3px,var(--muted) 3.5px 4.5px,var(--card) 5px 10px,var(--nu-ground) 10.5px);
  box-shadow:-2px -2px 4px var(--nu-lit),2px 3px 5px var(--nu-shade-soft)}
.fwr2 .fwr2-t{order:1;font-size:clamp(30px,9vw,40px);font-weight:800;color:var(--ink)}
.fwr2 .fwr2-ring{order:2;width:auto;height:auto}
.fwr2 .fwr2-ring svg{display:none}
.fwr2 .fw-rest-n{font-size:min(30vw,17dvh,132px);line-height:1;color:var(--ink);text-shadow:0 0 16px rgba(233,166,60,.32)}
.fwr2-ch{order:3;width:min(76vw,300px);height:5px;border-radius:5px;overflow:hidden;background:var(--nu-ground);box-shadow:inset 1px 2px 3px var(--nu-shade-soft),inset -1px -1px 2px var(--nu-lit)}
.fwr2-ch i{display:block;height:100%;width:100%;border-radius:5px;background:#e9a63c;transition:width .25s linear}
.fwr2 .fwr2-nx{order:4;max-width:360px;padding:14px;gap:14px}
.fwr2 .fwr2-th{width:min(26vw,104px);height:min(26vw,104px);border-radius:16px}
.fwr2 .fwr2-nx b{font-size:21px}
.fwr2 .fwr2-nx small{font-size:14px}
.fwr2 .fwr2-b{order:5;max-width:360px}
.fwr2 .fw-rest-x{font-size:17px;padding:16px}
`,
   R`/* what goes on the bar for this weight, as a sentence that opens the drawing */
.fw2-pl:empty{display:none}
.fw2-load{display:flex;align-items:center;gap:10px;width:100%;margin:10px 0 0;padding:9px 12px;border:none;border-radius:14px;background:var(--card);box-shadow:-3px -3px 7px var(--nu-lit),4px 5px 10px var(--nu-shade-soft);
  font:inherit;font-size:14px;font-weight:700;line-height:1.35;color:var(--ink);text-align:start;cursor:pointer}
.fw2-load span{flex:1;min-width:0}
.fw2-load::before{content:'';flex:none;width:24px;height:24px;border-radius:50%;
  background:radial-gradient(circle,var(--nu-ground) 0 3px,var(--muted) 3.5px 4.5px,var(--card) 5px 10px,var(--nu-ground) 10.5px);
  box-shadow:-2px -2px 4px var(--nu-lit),2px 3px 5px var(--nu-shade-soft)}
#xg-body .pl-m{font-size:16px;color:var(--ink);text-align:center;margin-bottom:4px}
html body.mod-fitness #xg-body .pl-x>.pl-k{flex:1 1 100%;min-height:46px;padding:10px 14px;border-radius:14px;font-size:14.5px;color:var(--ink);background:var(--card);box-shadow:-3px -3px 7px var(--nu-lit),4px 5px 10px var(--nu-shade-soft)}
.fw2-load b{flex:none;font-size:18px;line-height:1;color:var(--muted)}
/* the rest, on the set itself: its length between sets, and the count in the same place while it runs */
.fw2-rs{position:relative;display:flex;align-items:center;gap:8px;margin-bottom:10px;padding:5px 12px;border-radius:16px;overflow:hidden;background:var(--nu-ground,#e9e7e3);
  box-shadow:inset 2px 3px 6px var(--nu-shade-soft),inset -2px -2px 5px var(--nu-lit)}
.fw2-rs.run:not(.on){display:none}
.fw2-rs span{flex:1;min-width:0;font-size:14px;font-weight:800;color:var(--ink)}
.fw2-rs b{flex:none;min-width:62px;text-align:center;font-size:19px;font-weight:800;font-variant-numeric:tabular-nums;color:var(--ink)}
.fw2-rs.on b{font-size:24px}
.fw2-rs.nil b{font-size:14px;color:var(--muted)}
.fw2-rs button{flex:none;height:36px;border:none;border-radius:12px;padding:0 14px;font:inherit;font-size:14px;font-weight:800;color:var(--ink);background:var(--card);box-shadow:-2px -2px 5px var(--nu-lit),3px 3px 7px var(--nu-shade-soft);cursor:pointer}
.fw2-rs .fw2-rk{width:36px;border-radius:50%;padding:0;font-size:20px;line-height:1}
.fw2-rs.nil .fw2-rg{visibility:hidden}
@media(max-width:374px){.fw2-rs{gap:6px;padding:5px 10px}.fw2-rs span{font-size:13px}.fw2-rs b{min-width:54px}.fw2-rs.on b{font-size:21px}.fw2-rs button{padding:0 8px;font-size:13px}}
@media(max-height:700px){.fw2-rs{margin-bottom:7px;padding-block:3px}.fw2-dock{padding-top:6px;padding-bottom:calc(4px + env(safe-area-inset-bottom))}.fw2-dock .fw2-log{min-height:46px;padding-block:8px}.fw2-nav{margin-top:8px}.fw2-nx{padding-block:9px}}
.fw2-rs i{position:absolute;inset-inline-start:0;bottom:0;height:3px;width:0;background:#e9a63c;transition:width .25s linear}
`],
  [R`localStorage.setItem(REST_KEY,best.getAttribute('data-v'));}catch(e){}
    return;`,
   R`localStorage.setItem(REST_KEY,best.getAttribute('data-v'));}catch(e){}
    fw2RestPaint();
    return;`],
  [R`  _restEnd=Date.now()+n*1000;_restTot=n;
  /* drawn afresh each time: what comes next has changed since the last one */
  var _o=document.getElementById('fw-rest');if(_o)_o.remove();
`,
   R`  _restEnd=Date.now()+n*1000;_restTot=n;
`],
  [R`  _restEnd=0;
  var el=document.getElementById('fw-rest');if(el)el.remove();
}`,
   R`  _restEnd=0;
  var el=document.getElementById('fw-rest');if(el)el.remove();
  fw2RestPaint();
}`],
  [R`  var el=document.getElementById('fw-rest');
  if(!el){
    document.body.insertAdjacentHTML('beforeend',fw2RestHTML());`,
   R`  var el=document.getElementById('fw-rest');
  /* on the workout it counts in its own row, and nothing covers the set; the pill is for anywhere else */
  if(document.getElementById('fw2-rs')){if(el)el.remove();fw2RestPaint();return;}
  if(!el){
    document.body.insertAdjacentHTML('beforeend',fw2RestHTML());`],
  [R`  /* the whole screen on the workout, the pill anywhere else */
  el.classList.toggle('fwr2',_fitView==='workout'&&typeof currentModule!=='undefined'&&currentModule==='fitness');
  var _rg=document.getElementById('fw-rest-r'),_tt=_restTot||restLen()||left;
  if(_rg)_rg.style.strokeDashoffset=String(452.4*(1-Math.min(1,left/_tt)));
  var _rb=document.getElementById('fw-rest-b');if(_rb)_rb.style.width=(100*Math.min(1,left/_tt)).toFixed(1)+'%';
  var n=document.getElementById('fw-rest-n');
`,
   R`  var n=document.getElementById('fw-rest-n');
`],
  [R`  if(n)n.textContent=nfmt(Math.floor(left/60))+':'+nfmt(left%60,{minimumIntegerDigits:2});
}`,
   R`  if(n)n.textContent=restClock(left);
}
function restClock(s){return nfmt(Math.floor(s/60))+':'+nfmt(s%60,{minimumIntegerDigits:2});}`],
  [R`/* ── THE REST, ITS OWN SCREEN ──
   On the workout it fills the screen: the ring, +15 and skip, and what comes next with last time's
   numbers for it. Anywhere else in the app it stays the small pill it always was. */
function fw2NextHTML(){
  var w=_fitWorkout;if(!w)return '';
  var ex=w.exercises[w.currentEx];if(!ex)return '';
  if(w.exercises.every(function(x){return x.sets.length>=(+x.targetSets||1);}))
    return '<div class="fwr2-only fwr2-nx"><div><b>'+esc(_t('זה היה הסט האחרון'))+'</b></div></div>';
  var i=ex.sets.length,prev=exLastTime(ex.name),p=prev&&prev.sets&&prev.sets[i],le=exByName(ex.name),sub='';
  if(p&&!isCardioEx(ex.name))sub=_t('בפעם שעברה: {v}',{v:(p.weight?fmtWeight(p.weight)+' × ':'')+nfmt(p.reps)});
  return '<div class="fwr2-only fwr2-nx">'+
    (le&&EX_DEMO[exDemoId(le)]?'<video class="fwr2-th" src="'+stVidSrc(le)+'" muted loop playsinline autoplay preload="metadata" aria-hidden="true"></video>':'')+
    '<div><small>'+esc(_t('הבא'))+'</small><b>'+esc(exLabel(ex.name))+' · '+esc(_t('סט {n}',{n:i+1}))+'</b>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</div></div>';
}
function fw2RestHTML(){
  return '<div class="fw-rest" id="fw-rest" role="timer">'+
    '<div class="fwr2-only fwr2-t">'+esc(_t('מנוחה|טיימר'))+'</div>'+
    '<div class="fwr2-ring"><svg class="fwr2-only" viewBox="0 0 170 170" aria-hidden="true"><circle cx="85" cy="85" r="72" class="fwr2-tr"/><circle id="fw-rest-r" cx="85" cy="85" r="72" class="fwr2-pr"/></svg>'+
    '<span class="fw-rest-n" id="fw-rest-n"></span></div>'+
    '<div class="fwr2-only fwr2-ch"><i id="fw-rest-b"></i></div>'+
    '<div class="fwr2-b"><button class="fw-rest-x fwr2-only" onclick="restMore()">'+esc(_t('+{n} שניות',{n:15}))+'</button>'+
    '<button class="fw-rest-x" onclick="restStop()">'+_t('דלג')+'</button></div>'+fw2NextHTML()+'</div>';
}
function restMore(){if(!_restEnd)return;_restEnd+=15000;_restTot=(_restTot||restLen())+15;restTick();}

`,
   R`/* ── THE REST, ON THE SET (27 Dec) ──
   It filled the screen after every set and could only be chosen behind ⋯. Now it is a row above "log
   set": its length, stepped here, and a count in the same row once a set is logged. Off is a length.
   Anywhere else in the app it stays the small pill it always was. */
function fw2RestRowHTML(ex){
  return '<div class="fw2-rs'+(isCardioEx(ex.name)?' run':'')+'" id="fw2-rs" role="timer"><span>'+esc(_t('מנוחה|טיימר'))+'</span>'+
    '<button class="fw2-rk" onclick="fw2RestStep(-1)" aria-label="&minus;">&minus;</button><b></b>'+
    '<button class="fw2-rk" onclick="fw2RestStep(1)" aria-label="+">+</button>'+
    '<button class="fw2-rg" onclick="_restEnd?restStop():restGo()"></button><i></i></div>';
}
function fw2RestPaint(){
  var r=document.getElementById('fw2-rs');if(!r)return;
  var on=!!_restEnd,n=on?Math.max(0,Math.ceil((_restEnd-Date.now())/1000)):restLen(),g=r.querySelector('.fw2-rg'),t=on?_t('דלג'):_t('התחל');
  r.classList.toggle('on',on);r.classList.toggle('nil',!on&&!n);
  r.querySelector('b').textContent=n?restClock(n):_t('כבוי');
  if(g.textContent!==t)g.textContent=t;
  r.querySelector('i').style.width=on?(100*Math.min(1,n/(_restTot||n||1))).toFixed(1)+'%':'0';
}
/* between sets it moves along the lengths the wheel has; while it counts, 15 seconds at a time */
function fw2RestStep(d){
  var i,n;
  if(_restEnd){
    _restEnd+=d*15000;_restTot=Math.max(1,(_restTot||restLen())+d*15);
    if(_restEnd<=Date.now())restStop();else fw2RestPaint();
    return;
  }
  var cur=restLen();n=cur;
  if(d>0){for(i=0;i<REST_STOPS.length;i++)if(REST_STOPS[i]>cur){n=REST_STOPS[i];break;}}
  else for(i=REST_STOPS.length-1;i>=0;i--)if(REST_STOPS[i]<cur){n=REST_STOPS[i];break;}
  /* a floor in restLen (magnesium) would answer the same length again, so below it is off */
  if(d<0&&n&&typeof hlHas==='function'&&hlHas('mg')&&n<150)n=0;
  try{localStorage.setItem(REST_KEY,String(n));}catch(e){}
  if(_fitWorkout)_fitWorkout.restAt=-1;   // her own choice now, even if it equals the length the workout opened with
  fw2RestPaint();
}
function fw2RestHTML(){
  return '<div class="fw-rest" id="fw-rest" role="timer"><span class="fw-rest-n" id="fw-rest-n"></span>'+
    '<button class="fw-rest-x" onclick="restStop()">'+_t('דלג')+'</button></div>';
}

`],
  [R`  h+='<div class="fw2-dock">';
  if(!isCardioEx(ex.name))h+=`,
   R`  h+='<div class="fw2-dock">'+fw2RestRowHTML(ex);
  if(!isCardioEx(ex.name))h+=`],
  [R`    h+='</div>';
    /* effort is always on the set`,
   R`    h+='</div>';
    /* under the weight it speaks of; already right for the number the boxes opened on */
    h+='<div id="fit-plates" class="fw2-pl"></div>';
    /* effort is always on the set`],
  [R`    h+='</div>'+_tb;
    /* costs no tap: already right for the number the boxes opened on */
    h+='<div id="fit-plates" class="fw2-pl"></div>';
`,
   R`    h+='</div>'+_tb;
`],
  [R`  plateHint();   // the boxes open prefilled, so the line has something to say already
}`,
   R`  plateHint();   // the boxes open prefilled, so the line has something to say already
  fw2RestPaint();
}`],
  [R`function plateHint(){
  var box=document.getElementById('fit-plates');
  if(box)box.innerHTML=plateVisualHTML();`,
   R`/* THE SET SCREEN'S LINE (27 Dec). It was "per side: 5 kg" over three small switches nobody could read a
   purpose into. Now it says what to do with the number, and a tap opens the drawing, where the switches
   are. Only where discs are loaded: a dumbbell or a stack has nothing to say here. */
function plateLineHTML(){
  var el=document.getElementById('fit-w'),total=el?parseFloat(el.value):NaN;
  var ex=_fitWorkout&&_fitWorkout.exercises[_fitWorkout.currentEx],kind=ex?loadKind(ex.name):'';
  if((kind!=='bar'&&kind!=='plate')||!isFinite(total)||total<=0)return '';
  var bar=(kind==='bar')?barWeight():0,r,w,m;
  if(total<bar)m=_t('פחות מהמוט לבדו');
  else{
    r=plateSplit(total,bar);
    /* the sum reads left to right in every language */
    w='\u2066'+plateGroups(r.plates).map(function(g){return (g.n>1?nfmt(g.n)+'\u00d7':'')+nfmt(g.p);}).join(' + ')+'\u2069 '+weightUnit();
    m=!r.plates.length?_t('המוט לבדו'):kind==='bar'?_t('לשים על המוט {w} בכל צד',{w:w}):_t('לשים במכונה {w} בכל צד',{w:w});
    if(r.left>0)m+=' \u00b7 +'+nfmt(r.left)+' '+_t('לא ניתן להרכבה');
  }
  return '<button class="fw2-load" onclick="exGearOpen()"><span>'+esc(m)+'</span><b aria-hidden="true">&#8250;</b></button>';
}
function plateHint(){
  var box=document.getElementById('fit-plates');
  if(box)box.innerHTML=plateLineHTML();`],
  [R`  var sw='<button class="pl-k" onclick="loadCycle()">'+loadLabel(kind)+' &#8646;</button>';`,
   R`  var sw='<button class="pl-k" onclick="loadCycle()">'+esc(_t('סוג הציוד: {v}',{v:loadLabel(kind)}))+' &#8646;</button>';`],
  [R`      (b?nfmt(b)+' '+weightUnit():_t('בלי מוט'))+' &#8646;</button>';`,
   R`      esc(_t('משקל המוט: {v}',{v:b?nfmt(b)+' '+weightUnit():_t('בלי מוט')}))+' &#8646;</button>';`],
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
