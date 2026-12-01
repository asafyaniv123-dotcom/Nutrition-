/* fit-timed: "אימון על זמן" - a follow-along workout built from three answers (1 Dec; Asaf approved the
 * Higgsfield comp .impeccable/mocks/decision/timed-2-approved.png: "looks great, don't change anything").
 * Minutes on a vertical wheel, how hard, and the equipment at home (16 items, cut from the comp into
 * assets/fit/eq/). The workout has the shape of the follow-along videos he sent as the model
 * (youtu.be/8NgNsQ7js4M): a warm-up, the main block as circuits - every exercise once, then the round
 * again - and a cool-down of stretches for what worked. It runs on the existing ON THE CLOCK player:
 * one pace for the whole workout, and the warm-up and cool-down are intervals whose rest is cut to nothing.
 * Run: node tools/patches/fit-timed.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const CSS = `
/* ── ON THE CLOCK, BUILT FOR YOU (1 Dec) - the approved comp: one porcelain, light only in a pressed channel ── */
.tmz{padding-bottom:28px}
.tmz-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;margin-bottom:12px}
.tmz-card{background:var(--nu-ground,#e9e7e3);border-radius:24px;box-shadow:-6px -6px 14px var(--nu-lit,rgba(255,255,255,.95)),7px 8px 16px var(--nu-shade,rgba(176,168,156,.44))}
.tmz-wc{padding:12px 10px 10px;text-align:center}
/* the drum is raised inside a pressed well, as in the comp */
.tmz-drum{position:relative;height:196px;width:min(124px,100%);margin:0 auto;border-radius:40px;background:var(--nu-ground,#e9e7e3);
  box-shadow:inset 5px 6px 11px var(--nu-shade,rgba(176,168,156,.44)),inset -5px -5px 11px var(--nu-lit,rgba(255,255,255,.95))}
.tmz-wheel{position:absolute;inset:7px;border-radius:34px;overflow-y:auto;scroll-snap-type:y mandatory;scrollbar-width:none;overscroll-behavior:contain;
  background:linear-gradient(180deg,#dedad4,#f3f1ed 22%,#f6f4f0 50%,#f3f1ed 78%,#dedad4);box-shadow:3px 4px 8px rgba(176,168,156,.35)}
.tmz-wheel::-webkit-scrollbar{display:none}
.tmz-slot{position:absolute;left:7px;right:7px;top:calc(50% - 23px);height:46px;pointer-events:none;z-index:1;
  background:linear-gradient(180deg,rgba(242,169,59,0),rgba(242,169,59,.16) 30%,rgba(242,169,59,.16) 70%,rgba(242,169,59,0));
  box-shadow:0 -1px 0 rgba(242,169,59,.35),0 1px 0 rgba(242,169,59,.35),0 0 18px rgba(242,169,59,.28)}
.tmz-wheel>div{height:40px;display:flex;align-items:center;justify-content:center;scroll-snap-align:center;font-size:20px;font-weight:800;
  color:var(--nu-muted);opacity:.55;font-variant-numeric:tabular-nums;transition:font-size .15s,opacity .15s}
.tmz-wheel>div.on{font-size:34px;color:var(--nu-ink);opacity:1}
.tmz-wheel>.tmz-pad{height:71px;scroll-snap-align:none}
.tmz-u{margin-top:8px;font-size:16px;font-weight:800;color:var(--nu-ink)}
.tmz-lv{padding:12px 12px;display:flex;flex-direction:column;justify-content:center;gap:10px}
.tmz-l{font-size:17px;font-weight:800;color:var(--nu-ink);text-align:center}
.tmz-p{border:none;border-radius:999px;padding:11px 8px;font-family:inherit;font-size:17px;font-weight:800;color:var(--nu-ink);cursor:pointer;
  background:var(--nu-ground,#e9e7e3);box-shadow:-4px -4px 9px var(--nu-lit,rgba(255,255,255,.95)),5px 5px 11px var(--nu-shade,rgba(176,168,156,.44))}
.tmz-p.on{background:radial-gradient(ellipse 70% 60% at 50% 60%,rgba(242,169,59,.26),rgba(242,169,59,0) 75%),var(--nu-ground,#e9e7e3);
  box-shadow:inset 3px 3px 8px var(--nu-shade,rgba(176,168,156,.44)),inset -3px -3px 7px var(--nu-lit,rgba(255,255,255,.95))}
.tmz-eqc{padding:14px 12px 16px;margin-bottom:18px}
.tmz-eqc .tmz-l{text-align:start;margin:0 4px 12px}
.tmz-eq{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.tmz-t{border:none;border-radius:18px;padding:8px 4px 9px;display:flex;flex-direction:column;align-items:center;gap:3px;font-family:inherit;cursor:pointer;min-width:0;
  background:var(--nu-ground,#e9e7e3);box-shadow:-4px -4px 9px var(--nu-lit,rgba(255,255,255,.95)),5px 5px 11px var(--nu-shade,rgba(176,168,156,.44))}
.tmz-t img{display:block;width:100%;max-width:84px;aspect-ratio:140/78;object-fit:contain;
  -webkit-mask-image:radial-gradient(ellipse 60% 62% at 50% 50%,#000 62%,transparent 100%);mask-image:radial-gradient(ellipse 60% 62% at 50% 50%,#000 62%,transparent 100%)}
.tmz-t b{font-size:12px;font-weight:800;color:var(--nu-ink);line-height:1.2;text-align:center;min-height:2.4em;display:flex;align-items:center}
.tmz-t i{width:7px;height:7px;border-radius:50%;background:rgba(176,168,156,.6)}
.tmz-t.on i{background:#f2a93b;box-shadow:0 0 7px rgba(242,169,59,.9)}
.tmz-go{position:relative;display:block;width:100%;border:none;border-radius:22px;padding:20px;font-family:inherit;font-size:24px;font-weight:800;color:var(--nu-ink);cursor:pointer;
  background:var(--nu-ground,#e9e7e3);box-shadow:-5px -5px 11px var(--nu-lit,rgba(255,255,255,.95)),6px 6px 13px var(--nu-shade,rgba(176,168,156,.44))}
.tmz-go::after{content:"";position:absolute;left:14%;right:14%;bottom:-9px;height:3px;border-radius:3px;
  background:linear-gradient(90deg,rgba(242,169,59,0),#f2a93b,rgba(242,169,59,0));box-shadow:0 0 10px rgba(242,169,59,.7)}
`;

const JS = `/* ── ON THE CLOCK, BUILT FOR YOU (1 Dec) ──
   Asaf: "like the trainers on YouTube - you stand in front of the phone and do the workout with them".
   Three answers - minutes on a wheel, how hard, the equipment at home - and a workout in the shape of
   the follow-along videos: a warm-up, the main block as circuits (every exercise once, then the round
   again), and a cool-down of stretches for what worked. All of it runs on the follow-along clock above:
   one pace for the whole workout, so every main interval is one minute, and the warm-up and cool-down
   are intervals whose rest is cut to nothing. Body weight and the floor are always there; an item with
   no exercises yet is shown anyway and the workout is built from the rest - the library grows into it. */
var TMZ_KEY='fit_tmz';
var TMZ_EQ=[['mat',['מזרן']],['db',['משקולות יד']],['kb',['קטלבל']],['bar',['מוט','מוט EZ','פלטה']],   // i18n-exempt: stored keys and the library's tags, compared
  ['band',['גומייה']],['bench',['ספסל']],['pullup',['מתח']],['rope',[]],   // i18n-exempt: stored keys and the library's tags, compared
  ['roller',['רולר']],['ring',['טבעת פילאטיס']],['sball',['כדור קטן']],['ball',['כדור פיזיו']],   // i18n-exempt: stored keys and the library's tags, compared
  ['ankle',['משקולות קרסול']],['mball',['כדור כוח']],['trx',['רצועות TRX']],['step',['מדרגה']]];   // i18n-exempt: stored keys and the library's equipment tags, compared; in the comp's order, right to left
/* tagged body weight, and still needs the thing in the hands */
var TMZ_NEED={x219:'rope'};   // i18n-exempt: an exercise id and a stored key
/* the warm-up, gentlest first; the cardio of wave 1 joins this list as its demos land */
var TMZ_WARM=['x131','x162','x70','x229','x219','x195'];   // i18n-exempt: exercise ids
var TMZ_PACE={easy:[30,30],mid:[40,20],hard:[45,15]};   // i18n-exempt: stored keys
var TMZ_LV={'מתחיל':0,'בינוני':1,'מתקדם':2},TMZ_LVMAX={easy:0,mid:1,hard:2};   // i18n-exempt: the library's level values, compared
var TMZ_GRP={'ארבע ראשי':'leg','ירך אחורית':'leg','ישבן':'leg','מקרבים':'leg','מרחיקים':'leg','שוקיים':'leg',   // i18n-exempt: stored muscles, compared
  'חזה':'push','כתפיים':'push','יד אחורית':'push','רחב גבי':'pull','מעוינים וטרפז אמצעי':'pull','טרפז עליון':'pull',   // i18n-exempt: stored muscles, compared
  'יד קדמית':'pull','אמה':'pull','זוקפי גב':'pull','בטן':'core','אלכסונים':'core','אירובי':'cardio'};   // i18n-exempt: stored muscles, compared
function tmzLabel(k){
  if(k==='mat')return _t('מזרן');if(k==='db')return _t('משקולות יד');if(k==='kb')return _t('קטלבל');if(k==='bar')return _t('מוט');
  if(k==='band')return _t('גומייה');if(k==='bench')return _t('ספסל');if(k==='pullup')return _t('מתח');if(k==='rope')return _t('חבל קפיצה');
  if(k==='ball')return _t('כדור פילאטיס');if(k==='sball')return _t('כדור קטן');if(k==='ring')return _t('טבעת פילאטיס');if(k==='roller')return _t('רולר');
  if(k==='step')return _t('מדרגה');if(k==='trx')return _t('רצועות TRX');if(k==='mball')return _t('כדור כוח');return _t('משקולות קרסול');
}
function tmzLvLabel(k){return k==='easy'?_t('קל'):k==='hard'?_t('קשה'):_t('בינוני|קושי');}
function tmzLoad(){
  var s=null;try{s=JSON.parse(localStorage.getItem(TMZ_KEY)||'null');}catch(e){}
  s=s||{};
  var min=+s.min,eq=(s.eq||['mat']).filter(function(k){return TMZ_EQ.some(function(x){return x[0]===k;});});
  return {min:(min>=10&&min<=90)?Math.round(min/5)*5:30,lvl:TMZ_PACE[s.lvl]?s.lvl:'mid',eq:eq};
}
function tmzSave(s){try{localStorage.setItem(TMZ_KEY,JSON.stringify(s));}catch(e){}}
function tmzLvl(k){var s=tmzLoad();s.lvl=k;tmzSave(s);renderFitness();}
function tmzEq(k){
  var s=tmzLoad(),i=s.eq.indexOf(k);
  if(i>=0)s.eq.splice(i,1);else s.eq.push(k);
  tmzSave(s);renderFitness();
}
function renderFitTimed(){
  document.getElementById('hdr-title').textContent=_t('אימון על זמן');
  var s=tmzLoad(),h,m,i;
  h='<div class="tmz"><div class="fwl-top"><span></span>'+
    '<button class="fit-back" onclick="_fitView=\\'home\\';renderFitness();window.scrollTo(0,0)">&#8249; '+_t('חזרה')+'</button></div>';
  h+='<div class="tmz-row"><div class="tmz-card tmz-wc"><div class="tmz-drum"><div class="tmz-slot"></div><div class="tmz-wheel" id="tmz-wheel" role="listbox" aria-label="'+esc(_t('דקות'))+'">'+
     '<div class="tmz-pad"></div>';
  for(m=10;m<=90;m+=5)h+='<div data-m="'+m+'" role="option"'+(m===s.min?' class="on" aria-selected="true"':'')+'>'+nfmt(m)+'</div>';
  h+='<div class="tmz-pad"></div></div></div><div class="tmz-u">'+_t('דקות')+'</div></div>';
  h+='<div class="tmz-card tmz-lv"><div class="tmz-l">'+_t('רמת קושי')+'</div>';
  ['easy','mid','hard'].forEach(function(k){h+='<button class="tmz-p'+(s.lvl===k?' on':'')+'" onclick="tmzLvl(\\''+k+'\\')">'+esc(tmzLvLabel(k))+'</button>';});
  h+='</div></div>';
  h+='<div class="tmz-card tmz-eqc"><div class="tmz-l">'+_t('הציוד שיש לי')+'</div><div class="tmz-eq">';
  for(i=0;i<TMZ_EQ.length;i++){
    var k=TMZ_EQ[i][0],on=s.eq.indexOf(k)>=0;
    h+='<button class="tmz-t'+(on?' on':'')+'" aria-pressed="'+on+'" onclick="tmzEq(\\''+k+'\\')"><img src="'+liveBase()+'assets/fit/eq/'+k+'.webp" alt="">'+
       '<b>'+esc(tmzLabel(k))+'</b><i></i></button>';
  }
  h+='</div></div><button class="tmz-go" onclick="tmzGo()">'+_t('להתחיל')+'</button></div>';
  document.getElementById('content').innerHTML=h;
  tmzWheelOn();
}
/* THE WHEEL: a column that snaps, read where it stops. The minutes are saved as it turns, so the
   screen comes back on the last answer and nothing has to be confirmed. */
function tmzWheelOn(){
  var w=document.getElementById('tmz-wheel');if(!w)return;
  var cells=[].slice.call(w.querySelectorAll('[data-m]')),cur=w.querySelector('.on')||cells[4],raf=0;
  function centre(el){return el.offsetTop+el.offsetHeight/2-w.clientHeight/2;}
  w.scrollTop=centre(cur);
  function mark(){
    raf=0;
    var c=w.scrollTop+w.clientHeight/2,best=cells[0],d=1e9;
    cells.forEach(function(el){var dd=Math.abs(el.offsetTop+el.offsetHeight/2-c);if(dd<d){d=dd;best=el;}});
    if(best===cur)return;
    cur.classList.remove('on');cur.removeAttribute('aria-selected');
    best.classList.add('on');best.setAttribute('aria-selected','true');cur=best;
    var s=tmzLoad();s.min=+best.getAttribute('data-m');tmzSave(s);
  }
  w.addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(mark);},{passive:true});
  cells.forEach(function(el){el.addEventListener('click',function(){w.scrollTo({top:centre(el),behavior:'smooth'});});});
}
function tmzShuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
/* THE WORKOUT, from the library as it is today */
function tmzBuild(s){
  var pace=TMZ_PACE[s.lvl],work=pace[0],rest=pace[1],ok={'משקל גוף':1,'מזרן':1},lim=genLimitSet(),i,j,e;   // i18n-exempt: equipment tags, compared
  for(i=0;i<TMZ_EQ.length;i++)if(s.eq.indexOf(TMZ_EQ[i][0])>=0)for(j=0;j<TMZ_EQ[i][1].length;j++)ok[TMZ_EQ[i][1][j]]=1;
  function fits(e){
    if(!e||e.st||!EX_DEMO[exDemoId(e)])return false;
    if(TMZ_NEED[e.id]&&s.eq.indexOf(TMZ_NEED[e.id])<0)return false;
    var q=e.q||[];for(var k=0;k<q.length;k++)if(!ok[q[k]])return false;
    return !!TMZ_GRP[(e.m||[])[0]];
  }
  /* health first: what the app knows she must not do never enters */
  function safe(L){
    var kept=hlAdjust(L.map(function(e){return {name:e.n};})).exs.map(function(x){return x.name;});
    return L.filter(function(e){return kept.indexOf(e.n)>=0;});
  }
  var all=safe(exShown().filter(fits)),seen={},pool=[];
  for(var cap=TMZ_LVMAX[s.lvl];cap<=2&&pool.length<8;cap++)
    pool=all.filter(function(e){return (TMZ_LV[e.lv]===undefined?1:TMZ_LV[e.lv])<=cap;});
  if(pool.length<2)return null;
  /* the warm-up: gentle and whole-body, nothing she marked as hurting */
  var W=s.min<=15?3:s.min<=30?4:5,warm=[];
  for(i=0;i<TMZ_WARM.length&&warm.length<W;i++){e=all.filter(function(x){return x.id===TMZ_WARM[i];})[0];if(e&&!lim[e.id]){warm.push(e);seen[exDemoId(e)]=1;}}
  /* the main block: groups taken in turn so a round is the whole body, the marked joints last */
  var by={},order=s.lvl==='easy'?['leg','push','core','pull']:['leg','push','core','pull','cardio'];
  tmzShuffle(pool.slice()).forEach(function(e){if(seen[exDemoId(e)])return;var g=TMZ_GRP[e.m[0]];(by[g]=by[g]||[]).push(e);});
  for(var g in by)by[g].sort(function(a,b){return (lim[a.id]?1:0)-(lim[b.id]?1:0);});
  var cool=[],C=s.min<=15?2:s.min<=30?3:4;
  var mainS=s.min*60-GT_PREP-W*work-C*work,M=Math.max(2,Math.floor(mainS/(work+rest)));
  var R=M<8?1:M<20?2:3,N=Math.max(2,Math.min(12,Math.round(M/R))),main=[],gi=0,tries=0;
  while(main.length<N&&tries<order.length*N){
    var L=by[order[gi%order.length]];gi++;tries++;
    if(L&&L.length){e=L.shift();if(!seen[exDemoId(e)]){seen[exDemoId(e)]=1;main.push(e);}}
  }
  if(main.length<2)return null;
  R=Math.max(1,Math.round(M/main.length));
  /* the cool-down: the stretches for what worked, as the summary offers them */
  var st=stCooldown(main.map(function(x){return {name:x.n,sets:new Array(R)};}));
  for(i=0;i<st.length&&cool.length<C;i++){e=exAll().filter(function(x){return x.id===st[i];})[0];if(e&&EX_DEMO[exDemoId(e)])cool.push(e);}
  var names=[],part=[],setn=[],exi=[],adj={},cut=-rest*1000;
  warm.forEach(function(e){adj[names.length]=cut;names.push(e.n);part.push('w');setn.push(1);exi.push(0);});
  for(var r=1;r<=R;r++)main.forEach(function(e,k){names.push(e.n);part.push('m');setn.push(r);exi.push(k);});
  cool.forEach(function(e){adj[names.length]=cut;names.push(e.n);part.push('c');setn.push(1);exi.push(0);});
  adj[names.length-1]=cut;
  return {work:work,rest:rest,names:names,gt:{title:_t('אימון על זמן'),setn:setn,exi:exi,sets:R,exn:main.length,adj:adj,part:part}};
}
function tmzGo(){
  var s=tmzLoad();
  exLoad(function(){
    var b=tmzBuild(s);
    if(!b){showToast(_t('אין תרגילים מתאימים לציוד שבחרת'));return;}
    _fitView='home';
    _wtFull=true;
    wtPlanStart('follow',b.work,b.rest,1,GT_PREP,b.names,[],b.gt);
  });
}
/* the label over the name and the line under it, for a built workout's three parts */
function gtLbl(g,i){
  if(g.part&&g.part[i]==='w')return _t('חימום');
  if(g.part&&g.part[i]==='c')return _t('שחרור|סוף אימון');
  return g.exn>1?_t('תרגיל {n} מתוך {total}',{n:g.exi[i]+1,total:g.exn}):'';
}
function gtOf(g,i){
  if(g.part)return g.part[i]==='m'&&g.sets>1?_t('סבב {n} מתוך {total}',{n:g.setn[i],total:g.sets}):'';
  return _t('סט {n} מתוך {total}',{n:g.setn[i],total:g.sets});
}
`;

const PAIRS = [
  [`.gt-snd{margin-inline-start:auto}
`, `.gt-snd{margin-inline-start:auto}
` + CSS],
  [`  else if(_fitView==='library')renderFitLibrary();
`, `  else if(_fitView==='library')renderFitLibrary();
  else if(_fitView==='timed')renderFitTimed();
`],
  [`  /* first the plan, then nothing planned, then one built for you. A program
`, `  /* ON THE CLOCK first (1 Dec): minutes, how hard and the equipment, and a workout to follow */
  h+='<button onclick="fitSheetClose();_fitView=\\'timed\\';renderFitness();window.scrollTo(0,0)"><b>'+esc(_t('אימון על זמן'))+'</b><span>'+esc(_t('בוחרים זמן, קושי וציוד, ומתאמנים יחד עם ההדגמה'))+'</span></button>';
  /* first the plan, then nothing planned, then one built for you. A program
`],
  [`  gtTx('gt-lb',ph==='done'?'':ph==='work'?(g.exn>1?_t('תרגיל {n} מתוך {total}',{n:g.exi[i]+1,total:g.exn}):''):_t('בהמשך'));
  gtTx('gt-nm',ph==='done'?g.title:(e?exTitle(e):exLabel(p.names[i])));
  gtTx('gt-of',ph==='done'?'':_t('סט {n} מתוך {total}',{n:g.setn[i],total:g.sets}));
`, `  gtTx('gt-lb',ph==='done'?'':ph==='work'?gtLbl(g,i):_t('בהמשך'));
  gtTx('gt-nm',ph==='done'?g.title:(e?exTitle(e):exLabel(p.names[i])));
  gtTx('gt-of',ph==='done'?'':gtOf(g,i));
`],
  [`      (n2?exTitle(n2):exLabel(p.names[at.idx+1]))+' · '+_t('סט {n} מתוך {total}',{n:g.setn[at.idx+1],total:g.sets}));
`, `      (n2?exTitle(n2):exLabel(p.names[at.idx+1]))+(gtOf(g,at.idx+1)?' · '+gtOf(g,at.idx+1):''));
`],
  [`          secs:Math.max(0,Math.round(((_wtPaused||Date.now())-_wtFrom)/1000)),ex:by,saved:false};
`, `          secs:Math.max(0,Math.round(((_wtPaused||Date.now())-_wtFrom)/1000)),ex:by,saved:false,cool:!!p.gt.part};
`],
  [`  h+='<button class="wtr-b" onclick="gtCool()">'`, `  if(!s.cool)h+='<button class="wtr-b" onclick="gtCool()">'`],
  [`/* ── THE DOOR ── four routines, and the way into the stretches themselves */
`, JS + `/* ── THE DOOR ── four routines, and the way into the stretches themselves */
`],
];
let s = fs.readFileSync(file, 'utf8');
const list = rev ? PAIRS.map(([a, b]) => [b, a]).reverse() : PAIRS;
for (const [from, to] of list) {
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor found ' + n + ' times:\n' + from.slice(0, 200)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + list.length + ' pairs to ' + file);
