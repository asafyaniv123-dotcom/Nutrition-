/* fit-sum-closing: the summary is a closing ceremony (Asaf, 29 Dec): it unrolls from the top down - muscles with their sets, total volume, the new record, against last time, what was done, a photo - then two taps, advice for the next workout and how long to rest, and a talk. What is pressed goes up and unrolls.
 * Walks: L-s1-tools/app-walks/summary-walk.cjs, start-end-walk.cjs
 * Run: node tools/patches/fit-sum-closing.mjs [file] [--reverse]   (after fit-sum-light.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`/* the short summary: everything asked and the way out on one screen */`,
   `/* THE CLOSING (29 Dec): the summary unrolls from the top down, part after part, and what is below unrolls as it is reached */
.wsq .wsq-h{opacity:0;transform:translateY(-16px);clip-path:inset(-24px -24px 100% -24px)}
.wsq .wsq-s{transition:opacity .4s,transform .75s cubic-bezier(.2,.8,.2,1),clip-path .75s cubic-bezier(.2,.8,.2,1);clip-path:inset(-24px)}
.wsq .fsq-l{transition:opacity 1.1s .55s}
.wsq .wsq-h .fsq-l{opacity:0!important}
.wsq>.ws-dish{margin-top:14px}
.wsm.wsq .fsq-m{margin-top:16px;padding:16px 16px 14px}
.fsq-m .ws-h{margin-bottom:8px}
.fsq-mr{display:flex;align-items:center;justify-content:space-between;gap:10px}
.fsq-ml{flex:1;min-width:0;display:flex;flex-direction:column;gap:9px}
.fsq-ml>span b{display:block;font-size:18px;font-weight:800;line-height:1.2}
.fsq-ml>span small{font-size:14px;font-weight:700;color:var(--nu-muted)}
.fsq-ml.lots{gap:4px}.fsq-ml.lots>span b{font-size:15px}.fsq-ml.lots>span small{font-size:12.5px}
.fsq-b{flex:none;display:flex;gap:12px;direction:ltr;filter:drop-shadow(1px 3px 4px rgba(120,105,85,.3))}
.fsq-b span{position:relative;display:block;height:168px}
.fsq-b img{display:block;height:100%;width:auto}
.fsq-b img+img{position:absolute;inset:0;filter:saturate(1.7) contrast(1.08)}
.fsq-b img.o{opacity:.38}
.fsq-n{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:16px 0 0}
.fsq-n>div{padding:12px 6px 10px;text-align:center;border-radius:20px;box-shadow:-4px -4px 10px var(--nu-lit),5px 6px 13px var(--nu-shade)}
.fsq-n b{display:block;font-size:27px;font-weight:800;line-height:1.1;font-variant-numeric:tabular-nums}
.fsq-n small{font-size:14px;font-weight:700;color:var(--nu-muted)}
.fsq-r{display:flex;align-items:center;gap:12px;min-height:54px;border-top:1px solid rgba(143,136,126,.24);font-size:17px}
.ws-h+.fsq-r{border-top:0}
.fsq-r b{flex:1;font-weight:700}
.fsq-r span{border-radius:14px;padding:8px 14px;font-weight:800;font-size:16px;box-shadow:inset 2px 2px 5px var(--nu-shade),inset -2px -2px 5px var(--nu-lit)}
.fsq-w{margin:8px 0 0;font-size:13.5px;line-height:1.4;color:var(--nu-muted)}
.fsq-t{margin:0;font-size:18px;font-weight:700;line-height:1.4}
/* what is pressed goes up to the top, and what it holds unrolls under it */
.wsq .wsq-out{display:none!important}
.wsq .ws-r.wsq-up{border-top:0}
.wsq .ws-pha{margin-top:12px}
/* the short summary: everything asked and the way out on one screen */`],
  [`  if(!fitLogAt(e.date))return ['win'];   // not kept in the diary, so there is nothing to ask or add
  return ['win','hard','feel'].concat(!fsEasy(e)||e.follow||fsCmpHTML(e,loadWorkoutLog().filter(function(x){return x.date<e.date;}),0)?['did']:[],!fsEasy(e)&&fsgHTML(e)?['next']:[],['end']);
}
`,
   `  if(!fitLogAt(e.date))return ['win'];   // not kept in the diary, so there is nothing to ask or add
  /* the two taps come before the advice, because the rest and the weights are read from them */
  return ['win','hard','feel'].concat(fsgHTML(e)||fsqRestHTML(e)?['next']:[],['end']);
}
/* the muscles of a workout: the first muscle of each exercise with its sets, and those that helped, which are lit more softly */
var MU_AS={'כתף קדמית':'כתפיים','כתף אחורית':'כתפיים','מעוינים':'מעוינים וטרפז אמצעי','טרפז אמצעי':'מעוינים וטרפז אמצעי','טרפז תחתון':'מעוינים וטרפז אמצעי','חזה עליון':'חזה'};   // i18n-exempt: muscle keys, and the one each is drawn as
function fsqMuscles(e){
  var N={},P=[],S=[];
  (e.exercises||[]).forEach(function(x){
    var r=exByName(x.name),m=(r&&r.m)||[],n=(x.sets||[]).filter(function(s){return s.reps>0;}).length+(x.timed||[]).length;
    if(!n||!m.length||!MU_ART[m[0]]||MU_ART[m[0]]==='cardio')return;
    if(!N[m[0]]){N[m[0]]=0;P.push(m[0]);}
    N[m[0]]+=n;
    m.slice(1).concat((r&&r.m2)||[]).forEach(function(y){y=MU_AS[y]||y;if(MU_ART[y]&&MU_ART[y]!=='cardio'&&S.indexOf(y)<0)S.push(y);});
  });
  return {p:P.sort(function(a,b){return N[b]-N[a];}).map(function(m){return {m:m,n:N[m]};}),s:S.filter(function(y){return !N[y];})};
}
function fsqMusHTML(e){
  var M=fsqMuscles(e),im=function(n,c){return '<img class="'+c+'" src="'+liveBase()+'assets/body/'+n+'.webp" alt="">';},
      side=function(f){var on=function(m){return (MU_FRONT.indexOf(MU_ART[m])>=0)===f;};
        return '<span>'+im(f?'body-front':'body-back','')+M.s.filter(on).map(function(m){return im(MU_ART[m],'fsq-l o');}).join('')+M.p.filter(function(x){return on(x.m);}).map(function(x){return im(MU_ART[x.m],'fsq-l');}).join('')+'</span>';};
  if(!M.p.length)return '';
  return '<div class="ws-s fsq-m"><div class="ws-h">'+fsIcon('body')+_t('השרירים שעבדו')+'</div><div class="fsq-mr"><div class="fsq-ml'+(M.p.length>4?' lots':'')+'">'+
    M.p.map(function(x){return '<span><b>'+esc(_t(x.m))+'</b><small>'+esc(_t('{n} סטים',{n:x.n}))+'</small></span>';}).join('')+
    '</div><div class="fsq-b" aria-hidden="true">'+side(true)+side(false)+'</div></div></div>';
}
/* the whole workout in four numbers, which count up as they come */
function fsqNumsHTML(e){
  var sets=0,ex=0,v=fsVol(e),r=0,s=0,d=+e.duration||0,L;
  (e.exercises||[]).forEach(function(x){var k=(x.sets||[]).length||(x.timed||[]).length;sets+=k;if(k)ex++;(x.sets||[]).forEach(function(y){if(y.reps>0){if(fitHold(x.name))s+=y.reps;else r+=y.reps;}});});
  L=[[sets,_t('סטים',{n:sets})],v>0?[Math.round(volDisp(v)),_t('נפח כולל ({u})',{u:weightUnit()})]:r>0?[r,_t('חזרות',{n:r})]:s>0?[0,_t('זמן'),wtFace(s)]:0,[d,_t('דקות|סיכום אימון',{n:d})],[ex,_t('תרגילים|סיכום אימון',{n:ex})]];
  return '<div class="fsq-n">'+L.filter(Boolean).map(function(x){return '<div><b'+(x[2]?'':' data-up="'+x[0]+'"')+'>'+(x[2]||nfmt(x[0]))+'</b><small>'+x[1]+'</small></div>';}).join('')+'</div>';
}
/* how long to leave each muscle. A review of recovery after strength work (PMC11057610): the upper body is back in about a day,
   the legs in two to three, and both sets to failure and more sets make it longer. General advice, and said to be. */
function fitRestAdvice(e){
  var G={},K=[],H=+e.hard>=4,low={'ארבע ראשי':1,'ירך אחורית':1,'ישבן':1,'שוקיים':1},   // i18n-exempt: muscle keys
      say=function(h){return h?_t('{n} ימי מנוחה',{n:h/24}):_t('אפשר להתאמן שוב מחר');};
  (e.exercises||[]).forEach(function(x){
    var m=muscleGroupOf(x.name),T=(x.sets||[]).filter(function(s){return s.reps>0;}),n=T.length+(x.timed||[]).length;
    if(!n||m==='אירובי'||m==='אחר')return;   // i18n-exempt: muscle keys
    if(!G[m]){G[m]={n:0,f:H,w:0};K.push(m);}
    G[m].n+=n;if(T.some(function(s){return s.weight>0;}))G[m].w=1;
    if(T.some(function(s){return s.rpe>=9||s.weight>0&&s.reps<(x.targetReps||10);}))G[m].f=true;
  });
  if(!K.length&&fitMetres(e)>0)return [{muscle:_t('רגליים'),hours:H?24:0,text:say(H?24:0)}];
  return K.map(function(m){var h=Math.min(72,(low[m]&&(G[m].w||G[m].n>5)?48:24)+(G[m].f?24:0)+(G[m].n>=10?24:0));return {muscle:_t(m),hours:h,text:say(h)};}).sort(function(a,b){return b.hours-a.hours;});
}
function fsqRestHTML(e){
  var L=fitRestAdvice(e),t='';
  if(!L.length)return '';
  if(e.tread&&!e.tread.plan||fsEasy(e)&&!e.tread&&!e.follow&&fitMetres(e)>0)t=+e.hard>=4?_t('לחזור על אותו אימון, בלי להוסיף.'):+e.hard&&+e.hard<=2?_t('להוסיף 5 דקות.'):_t('אותו אימון. אם זה קל, להוסיף 5 דקות.');
  return (t?'<div class="ws-s"><div class="ws-h">'+fsIcon('target')+_t('לאימון הבא')+'</div><p class="fsq-t">'+t+'</p></div>':'')+
    '<div class="ws-s"><div class="ws-h">'+fsIcon('clock')+_t('כמה לנוח')+'</div>'+L.map(function(x){return '<div class="fsq-r"><b>'+esc(x.muscle)+'</b><span>'+esc(x.text)+'</span></div>';}).join('')+
    '<p class="fsq-w">'+_t('המלצה כללית ולא ייעוץ רפואי. עדיין כואב? עוד יום מנוחה.')+'</p></div>';
}
/* the summary unrolls once, the first time it is met */
function fsqUnroll(){
  var e=_fitSummaryEntry,R=document.querySelector('.wsq'),L,V=[],t=250;
  if(!R)return;
  R.querySelectorAll('details>summary').forEach(function(s){s.addEventListener('click',function(ev){if(ev.target.closest('button'))return;ev.preventDefault();fitRise(s.parentNode);});});
  if(fsqNow(e)!=='win'||_fsq.seen)return;
  _fsq.seen=1;
  if(!window.IntersectionObserver||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  L=[].filter.call(R.children,function(x){return !x.matches('.wsq-p,.wsq-n');});
  L.forEach(function(x){if(x.getBoundingClientRect().top<innerHeight-90)V.push(x);x.classList.add('wsq-h');});
  R.offsetHeight;
  var show=function(x){
    x.classList.add('wsq-s');x.classList.remove('wsq-h');
    x.querySelectorAll('[data-up]').forEach(function(b){
      var v=+b.getAttribute('data-up'),full=b.textContent,t0=performance.now();
      (function step(n){var p=Math.min(1,Math.max(0,(n-t0)/1100));b.textContent=p<1?nfmt(Math.round(v*(1-Math.pow(1-p,3)))):full;if(p<1&&b.isConnected)requestAnimationFrame(step);})(t0);});
    setTimeout(function(){x.classList.remove('wsq-s');},1800);
  };
  V.forEach(function(x){setTimeout(function(){show(x);},t);t+=x.matches('.fsq-m')?1300:750;});
  setTimeout(function(){
    var io=new IntersectionObserver(function(E){E.forEach(function(o){if(o.isIntersecting){io.unobserve(o.target);show(o.target);}});},{rootMargin:'0px 0px -110px'});
    L.forEach(function(x){if(V.indexOf(x)<0)io.observe(x);});
  },t);
}
/* What is pressed goes up to the top of the screen and what it holds unrolls under it (Asaf, 29 Dec: "that is how I want
   buttons to work when they lead to something"). Pressed again, it goes back to its place. */
function fitRise(el){
  var R=el.closest('.wsq'),up=!el.classList.contains('wsq-up'),y=el.getBoundingClientRect().top,x,E='cubic-bezier(.2,.8,.2,1)',mv=el.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches,back=[];
  if(!R)return;
  if(up)_fsq.y=window.scrollY;
  el.classList.toggle('wsq-up',up);el.open=up;
  for(x=el;x!==R;x=x.parentNode)[].forEach.call(x.parentNode.children,function(s){
    if(s===x||s.matches('.wsq-p,.wsq-n,.ws-lg'))return;
    s.classList.toggle('wsq-out',up);if(!up)back.push(s);
  });
  window.scrollTo(0,up?0:_fsq.y||0);
  if(!mv)return;
  el.animate([{transform:'translateY('+(y-el.getBoundingClientRect().top)+'px)'},{transform:'none'}],{duration:420,easing:E});
  if(up)[].slice.call(el.children,1).forEach(function(c,i){c.animate([{opacity:0,transform:'translateY(-14px)',clipPath:'inset(0 -20px 100% -20px)'},{opacity:1,transform:'none',clipPath:'inset(-20px)'}],{duration:420,delay:200+i*90,easing:E,fill:'backwards'});});
  else back.forEach(function(s){s.animate([{opacity:0},{opacity:1}],{duration:350});});
}
`],
  [`onclick="fitTalk(_fitSummaryEntry)"`,
   `onclick="fitTalk(_fitSummaryEntry,this)"`],
  [`  var q=fsqNow(entry),on=function(k){return !q||q===k;};`,
   `  var q=fsqNow(entry),on=function(k){return !q||q===k||k==='did'&&q==='win';};`],
  [`  if(entry.together&&on('did'))h+=`,
   `  if(entry.together&&!q)h+=`],
  [`  if(on('win'))h+=fsHeroHTML(entry,totalVol,_km,_ne,_ns);
`,
   `  if(q==='win')h+=fsqMusHTML(entry)+fsqNumsHTML(entry)+(fitHi(entry)?fsHeroHTML(entry,totalVol,_km,_ne,_ns):'')+(entry.together?'<div id="tg-sum">'+tgSummaryHTML(entry)+'</div>':'');
  else if(!q)h+=fsHeroHTML(entry,totalVol,_km,_ne,_ns);
`],
  [`  var ph=entry.photo?'<div class="ws-ph">'+photoImg(entry.photo,'alt=""')+'<button class="ws-phx" onclick="fitClearPhoto()" aria-label="'+_t('הסר תמונה')+'">&times;</button></div>'
    :'<div class="ws-pl"><label class="ws-well"'+bg('well')+'><input type="file" accept="image/*" onchange="fitAddPhoto(this)" aria-label="'+_t('הוסף תמונה לאימון')+'"></label></div><div class="ws-cap">'+_t('הוסף תמונה לאימון')+'</div>';
`,
   `  var ph=fsPhotoHTML(entry);
`],
  [`function renderFitSummary(){
`,
   `function fsPhotoHTML(e){
  return e.photo?'<div class="ws-ph">'+photoImg(e.photo,'alt=""')+'<button class="ws-phx" onclick="fitClearPhoto()" aria-label="'+_t('הסר תמונה')+'">&times;</button></div>'
    :'<div class="ws-pha"><div class="ws-pl"><label class="ws-well" style="background-image:url('+liveBase()+'assets/fit/sum/well.webp)"><input type="file" accept="image/*" onchange="fitAddPhoto(this)" aria-label="'+_t('הוסף תמונה לאימון')+'"></label></div><div class="ws-cap">'+_t('הוסף תמונה לאימון')+'</div></div>';
}
function renderFitSummary(){
`],
  [`  if(on('next'))h+='<div id="ws-goals">'+fsgHTML(entry)+'</div>';`,
   `  if(q==='win')h+=ph;
  if(on('next'))h+='<div id="ws-goals">'+fsgHTML(entry)+'</div>'+(q?fsqRestHTML(entry):'');`],
  [`fsqTalk()+fsqNote(entry)+(entry.photo?ph:'<label class="wsq-l">'+fsIcon('camera')+'<input type="file" accept="image/*" onchange="fitAddPhoto(this)" aria-label="'+_t('הוסף תמונה לאימון')+'">'+_t('הוסף תמונה לאימון')+'</label>');`,
   `fsqNote(entry);`],
  [`  /* the photo of the last screen is in its row above */
`,
   `  /* the photo belongs to the summary, above */
`],
  [`  fsgSync();
  if(_fresh&&(on('win')`,
   `  fsgSync();
  fsqUnroll();
  if(_fresh&&(on('win')`],
  [`  return '<div class="ws-s wsh"><div class="wsh-t">`,
   `  if(fsqNow(e))L=[];   // the numbers have a card of their own
  return '<div class="ws-s wsh"><div class="wsh-t">`],
  [`function fsWells(L){return '`,
   `function fsWells(L){return !L.length?'':'`],
  [`  if(e.stretch)return im('c','fit/stretch');`,
   `  if(e.stretch)return im('c','fit/stretch');
  if(e.follow&&fsqNow(e))return im('c','fit/stopwatch');   // the body has its own card there`],
  [`  if(_fresh&&!q)h+='<button class="ws-fin"`,
   `  if(q)h+=fsqTalk();   // last, so that it has somewhere to rise from
  if(_fresh&&!q)h+='<button class="ws-fin"`],
  [`  if(k1==='end'&&at>=0)h+=fsqTalk();
`,
   `  /* the talk is under the note */
`],
  [`h+=(k1?fsqNote(e):`,
   `h+=(k1?fsqNote(e)+fsqTalk():`],
  [`width:100%;margin-top:4px;padding:12px 16px;border-radius:26px`,
   `width:100%;margin-top:16px;padding:12px 16px;border-radius:26px`],
  [`  var k1=fsqNow(e),on=function(k){return !k1||k1===k;};`,
   `  var k1=fsqNow(e),on=function(k){return !k1||k1===k||k==='did'&&k1==='win';};`],
  [`  h=h1+(on('win')?h0+`,
   `  h=h1+(k1==='win'?fsqMusHTML(e):'')+(on('win')?h0+`],
  [`  if(T&&T.q&&(on('did')||k1==='end'&&fsqSteps(e).indexOf('did')<0)){   // the road, on the last screen when there is nothing to compare it with`,
   `  if(T&&T.q&&on('did')){`],
  [`  if(F&&on('end')){`,
   `  if(k1==='win'&&at>=0)h+=fsPhotoHTML(e);
  if(k1==='next')h+=fsqRestHTML(e);
  if(F&&on('end')){`],
  [`  trdDraw();
  if(fresh&&(on('win')`,
   `  trdDraw();
  if(k1)hydratePhotos();
  fsqUnroll();
  if(fresh&&(on('win')`],
  [`  'לפני {n} ימים':{one:'אתמול',`,
   `  '{n} ימי מנוחה':{one:'יום מנוחה',two:'יומיים מנוחה',other:'{n} ימי מנוחה'},
  'לפני {n} ימים':{one:'אתמול',`],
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
