/* fit-start-end: every workout opens on Mip's "Let's do it!" and ends on a summary (Asaf, 29 Dec: a treadmill walk ended on the
 * main screen with nothing saved). What runs on a clock is written down as it runs, so a page the phone took away comes back to it.
 * Strings: tools/add-keys-fit-start-end.mjs   Walk: L-s1-tools/app-walks/start-end-walk.cjs
 * Run: node tools/patches/fit-start-end.mjs [file] [--reverse]   (after fit-sum-all.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const R = String.raw;

const PAIRS = [
  [R`      if(busy||!window.fetch||document.visibilityState==='hidden')return;`,
   R`      if(busy||!window.fetch||document.visibilityState==='hidden'||window._trp||window._wtIv)return;   // nor over a workout that is running`],
  [R`  if(currentModule==='endofday'&&_rfView!=='home')return;   // not in the middle of the summary
`,
   R`  if(currentModule==='endofday'&&_rfView!=='home')return;   // not in the middle of the summary
  if(_trp||_wtPlan||wtRunning())return;                     // nor in the middle of a workout
`],
  [R`      else if(bkaLive()&&!bkaSess())bkaGate();
    }catch(e){}
`,
   R`      else if(bkaLive()&&!bkaSess())bkaGate();
    }catch(e){}
    setTimeout(fitLiveBack,500);
`],
  [R`    _fitView='workout';renderFitness();
  });
}

/* ── WHAT YOU DID LAST TIME ──`,
   R`    _fitView='workout';renderFitness();fitGoMip();
  });
}

/* ── WHAT YOU DID LAST TIME ──`],
  [R`    _fwlOpen='';_fitView='workout';renderFitness();
  });`,
   R`    _fwlOpen='';_fitView='workout';renderFitness();fitGoMip();
  });`],
  [R`rest:+x.rest||0,plan:[],sets:[],warm:[],ss:null};}),
      currentEx:0};
    _fitView='workout';renderFitness();`,
   R`rest:+x.rest||0,plan:[],sets:[],warm:[],ss:null};}),
      currentEx:0};
    _fitView='workout';renderFitness();fitGoMip();`],
  [R`exercises:k.ex,currentEx:0};
      _fitView='workout';renderFitness();`,
   R`exercises:k.ex,currentEx:0};
      _fitView='workout';renderFitness();fitGoMip();`],
  [R`      _fitView='workout';renderFitness();
      tgSync(tgMe());`,
   R`      _fitView='workout';renderFitness();fitGoMip();
      tgSync(tgMe());`],
  [R`      if(p.k==='tpl')startWorkout(p.id);else if(p.k==='lib')fwlStart(p.id);else startEmptyWorkout();`,
   R`      _fitLate=true;   // already done: nothing to set off for
      if(p.k==='tpl')startWorkout(p.id);else if(p.k==='lib')fwlStart(p.id);else startEmptyWorkout();
      _fitLate=false;`],
  [R`function fitGoMip(){
  var o=`,
   R`var _fitLate=false,FGO_MS=1700;   // the clocks begin their countdown as Mip leaves
function fitGoMip(){
  if(_fitLate||document.querySelector('.fgo'))return;
  var o=`],
  [R`  _wtMode='plan';_wtPhase='';_wtRound=0;_wtIdx=-2;_wtPaused=0;
  _wtFrom=Date.now();`,
   R`  _wtMode='plan';_wtPhase='';_wtRound=0;_wtIdx=-2;_wtPaused=0;
  _wtFrom=Date.now()+FGO_MS;fitGoMip();`],
  [R`  if(elapsed<prep)return {phase:'prep',left:Math.ceil((prep-elapsed)/1000),`,
   R`  if(elapsed<0)elapsed=0;   // Mip is still on the screen
  if(elapsed<prep)return {phase:'prep',left:Math.ceil((prep-elapsed)/1000),`],
  [R`from:Date.now()+TRD_PREP*1000,paused:0,last:0,did:{s:0,d:0},full:true};
  trdRunOn();trdPaint();`,
   R`from:Date.now()+TRD_PREP*1000+FGO_MS,paused:0,last:0,did:{s:0,d:0},full:true};
  trdRunOn();trdPaint();fitGoMip();`],
  [R`  gtTx('trd-fc',pre?nfmt(Math.ceil(-t)):`,
   R`  gtTx('trd-fc',pre?nfmt(Math.min(TRD_PREP,Math.ceil(-t))):`],
  [R`  if(_wtOpen||wtRunning())wtDone();
  var plan=`,
   R`  if(_wtOpen||wtRunning())wtDone(1);
  var plan=`],
  [R`  if(t>=T){trdFinish();return;}
  trdWrite(`,
   R`  if(t>=T){trdFinish();return;}
  fitLiveSave();
  trdWrite(`],
  [R`_trp.paused=Date.now();clearInterval(_trpIv);wtLockOff();}
  trdPaint();`,
   R`_trp.paused=Date.now();clearInterval(_trpIv);wtLockOff();}
  fitLiveSave(1);trdPaint();`],
  [R`function trdDoneHTML(){
  var s=_trs,mins=s.secs/3600;
  return '<div class="trd"><div class="trd-dish" style="background-image:url('+liveBase()+'assets/fit/sum/dish.webp)"><img src="'+liveBase()+'assets/fit/trd-machine.webp" alt=""></div>'+
    '<div class="tmz-card trd-card"><div class="trd-sum"><div><small>'+esc(_t('זמן'))+'</small><b>'+wtFace(s.secs)+'</b></div><div><small>'+esc(_t('מרחק'))+'</small><b>'+esc(fmtDist(s.dist))+'</b></div>'+
    '<div><small>'+esc(_t('מהירות ממוצעת'))+'</small><b>'+esc(trdSp(s.dist/1000/mins))+'</b></div></div>'+trdRoute(s.q,{line:1,h:s.q.some(function(x){return x.g>3;})?100:58})+'</div>'+
    '<div class="tmz-card trd-card">'+trdStepHTML(_t('המרחק לפי ההליכון'),nfmt(toDisplayDist(s.dist),{minimumFractionDigits:1,maximumFractionDigits:1})+' '+distUnit(),'dist')+
    '<p class="trd-note q">'+esc(_t('חישבנו מהמהירות ומהזמן. אם המסך של ההליכון מראה משהו אחר, אפשר לתקן כאן.'))+'</p></div>'+
    '<div class="tmz-card trd-card"><p class="trd-note" style="margin:0">'+esc(s.week?_t('נשמר ביומן האימונים, וסומן בתוכנית שלך.'):_t('נשמר ביומן האימונים, ונספר בשבוע.'))+'</p></div>'+
    '<button class="tmz-go" onclick="trdSumClose()">'+esc(_t('סגור'))+'</button></div>';
}
`,
   R`/* its end is the summary every workout has: renderFitEnd */
`],
  [R`  if((v==='prev'&&!_trd.c)||(v==='done'&&!_trs))v=_trd.v='setup';`,
   R`  if(v==='prev'&&!_trd.c)v=_trd.v='setup';`],
  [R`trdName(v==='plan'?_trd.pl:_trd.id):v==='done'?_t('סיימת'):_t('הליכון');
  if(v==='setup'||v==='done')fitUp('home',function(){if(v==='done')trdSumClose();else{_fitView='home';renderFitness();window.scrollTo(0,0);}});`,
   R`trdName(v==='plan'?_trd.pl:_trd.id):_t('הליכון');
  if(v==='setup')fitUp('home',function(){_fitView='home';renderFitness();window.scrollTo(0,0);});`],
  [R`v==='prev'?trdPrevHTML():v==='done'?trdDoneHTML():trdSetupHTML()`,
   R`v==='prev'?trdPrevHTML():trdSetupHTML()`],
  [R`  else if(k==='dist'){trdDist(d);return;}
`,
   R`  /* (the distance is corrected in the summary: fseDist) */
`],
  [R`_trpIv=null,_trs=null,_trdQ={}`,
   R`_trpIv=null,_trdQ={}`],
  [R`function trdFinish(){
  var p=_trp,log,ent,all;
  if(!p)return;
  trdWalk(trdEl());
  clearInterval(_trpIv);_trpIv=null;_trp=null;wtLockOff();
  if(p.did.s<60){trdPaint();return;}
  all=trdSum(p.q);
  _trs={secs:Math.round(p.did.s),dist:Math.round(p.did.d),q:p.q,at:Date.now(),week:false};
  log=loadWorkoutLog();
  log.push(ent={date:_trs.at,name:p.title,duration:Math.max(1,Math.round(_trs.secs/60)),tread:{plan:p.plan,w:p.wk,s:p.se},
    exercises:[{name:p.m==='hill'?'הליכה בשיפוע':'הליכון',targetSets:1,targetReps:0,warm:[],sets:[{mins:Math.max(1,Math.round(_trs.secs/60)),dist:_trs.dist}]}]});   // i18n-exempt: the library's own ids for x212 and x211
  saveWorkoutLog(log);_stkWorkoutDays=null;
  /* a plan's workout counts from three quarters of it */
  if(p.plan&&p.did.s>=all*.75){var S=trdS();(S.done[p.plan]=S.done[p.plan]||{})[p.wk+'.'+p.se]=1;_trs.week=true;trdKeep();}
  _trs.plan=p.plan;
  trdPaint();
  if(currentModule!=='fitness')enterModule('fitness');
  trdShow('done');
}
function trdDist(d){
  var s=_trs,l=loadWorkoutLog(),i,u=fromDisplayDist(.1);
  s.dist=Math.max(0,Math.round(fromDisplayDist(Math.round(toDisplayDist(s.dist)*10)/10)+d*u));
  for(i=l.length-1;i>=0;i--)if(l[i].date===s.at){l[i].exercises[0].sets[0].dist=s.dist;break;}
  saveWorkoutLog(l);renderFitness();
}
function trdSumClose(){
  var s=_trs;_trs=null;
  if(s&&s.plan){_trd.pl=s.plan;trdShow('plan');return;}
  _trd.v='setup';_fitView='home';renderFitness();window.scrollTo(0,0);
}
`,
   R`function trdFinish(){
  var p=_trp,log,ent,all,at,secs,dist;
  if(!p)return;
  trdWalk(trdEl());
  all=trdSum(p.q);at=Math.min(p.paused||Date.now(),p.from+all*1000);   // back after it ended: it ended when it ended
  clearInterval(_trpIv);_trpIv=null;_trp=null;wtLockOff();fitLiveSave(1);
  if(p.did.s<60){trdPaint();return;}
  secs=Math.round(p.did.s);dist=Math.round(p.did.d);
  log=loadWorkoutLog();
  log.push(ent={date:at,name:p.title,duration:Math.max(1,Math.round(secs/60)),tread:{plan:p.plan,w:p.wk,s:p.se,secs:secs,c:p.q.c.k,q:p.q.map(function(x){return [x.k,x.s,x.v,x.g];})},
    exercises:[{name:p.m==='hill'?'הליכה בשיפוע':'הליכון',targetSets:1,targetReps:0,warm:[],sets:[{mins:Math.max(1,Math.round(secs/60)),dist:dist}]}]});   // i18n-exempt: the library's own ids for x212 and x211
  saveWorkoutLog(log);_stkWorkoutDays=null;
  /* a plan's workout counts from three quarters of it */
  if(p.plan&&p.did.s>=all*.75){var S=trdS();(S.done[p.plan]=S.done[p.plan]||{})[p.wk+'.'+p.se]=1;trdKeep();}
  trdPaint();
  fitEndShow(ent);
}
/* ── A WORKOUT ON A CLOCK OUTLIVES THE PAGE (29 Dec) ──
   Asaf finished a walk and found the main screen: no summary, nothing in the diary. The clock lived in memory only, and a
   phone takes a page away while it is in the background (and dev fetched a newer build over it). So what is running is
   written down every few seconds, and opening the app goes back to it - or, if it ended meanwhile, to its summary. */
var FIT_LIVE_KEY='fit_live',_fitLiveAt=0;
function fitLiveSave(now){
  if(!now&&Date.now()-_fitLiveAt<3000)return;
  _fitLiveAt=Date.now();
  try{
    var o=_trp?{k:'trd',p:_trp,n:_trp.q.n,c:_trp.q.c}:_wtMode==='plan'&&_wtPlan&&!_wtPlan.fin&&_wtFrom?{k:'wt',p:_wtPlan,from:_wtFrom,paused:_wtPaused,full:_wtFull}:null;
    if(o)localStorage.setItem(FIT_LIVE_KEY,JSON.stringify(o));else localStorage.removeItem(FIT_LIVE_KEY);
  }catch(e){}
}
document.addEventListener('visibilitychange',function(){if(document.hidden&&(_trp||_wtPlan))fitLiveSave(1);});
function fitLiveBack(){
  var o=null,p,at;
  if(_trp||_wtPlan)return;
  try{o=JSON.parse(localStorage.getItem(FIT_LIVE_KEY)||'null');}catch(e){}
  if(!o||!o.p)return;
  p=o.p;
  /* left on pause for half a day: what was done until then is kept, and nobody is sent back to it */
  if(o.k==='trd'){
    p.q.n=o.n;p.q.c=o.c;_trp=p;
    if(p.paused&&Date.now()-p.paused>FITW_MAX_AGE){trdFinish();return;}
    if(p.paused)trdPaint();else{trdRunOn();if(_trp)trdPaint();}
    return;
  }
  _wtMode='plan';_wtPlan=p;_wtFrom=o.from;_wtPaused=o.paused||0;_wtOpen=true;_wtFull=!!o.full;_wtCued={};_wtCueWord='';_wtCueUntil=0;
  if(p.names.length&&_exState!=='ready')exLoad();
  at=wtAt((_wtPaused||Date.now())-_wtFrom);
  if(at&&at.phase==='done'){if(p.kind==='follow')gtFinish(false);else wtDone();return;}
  if(_wtPaused&&Date.now()-_wtPaused>FITW_MAX_AGE){if(p.kind==='follow')gtStop();else wtDone(1);return;}
  _wtPhase=at.phase;_wtRound=at.round;_wtIdx=at.idx;
  if(_wtPaused)wtPaint();else{_wtIv=setInterval(wtTick,200);wtLockOn();wtTick();}
}
`],
  [R`  _gtSum={title:p.gt.title,work:p.work,rest:p.rest,sets:p.gt.sets,
          secs:Math.max(0,Math.round(((_wtPaused||Date.now())-_wtFrom-(p.shift||0))/1000)),ex:by,saved:false,cool:!!p.gt.part};
  /* a natural end lets the last chord and "סיימת" in the ring land first */
  /* saved the moment it ends (27 Nov): closing the screen used to lose the whole workout */
  gtSave(1);
  setTimeout(function(){wtDone();gtSumPaint();},natural?1400:0);`,
   R`  end=Math.min(_wtPaused||Date.now(),_wtFrom+gtIvStart(p,p.names.length));
  /* a natural end lets the last chord and "סיימת" in the ring land first */
  /* saved the moment it ends (27 Nov): closing the screen used to lose the whole workout */
  ent=gtSave({title:p.gt.title,work:p.work,rest:p.rest,sets:p.gt.sets,at:end,
          secs:Math.max(0,Math.round((end-_wtFrom-(p.shift||0))/1000)),ex:by,cool:!!p.gt.part});
  fitLiveSave(1);
  setTimeout(function(){wtDone();fitEndShow(ent);},natural?1400:0);`],
  [R`  var p=_wtPlan,n,by=[],seen={},i,nm;
  if(!p||p.kind!=='follow'`,
   R`  var p=_wtPlan,n,by=[],seen={},i,nm,end,ent;
  if(!p||p.kind!=='follow'`],
  [R`var _gtSum=null;
function gtDoneCount`,
   R`function gtDoneCount`],
  [R`function gtSumPaint(){
  var s=_gtSum,el=document.getElementById('gts'),h,i,e,sets=0;
  if(!s){if(el)el.remove();return;}
  if(!el){document.body.insertAdjacentHTML('beforeend','<div id="gts" class="wtr gts gtd"></div>');el=document.getElementById('gts');}
  for(i=0;i<s.ex.length;i++)sets+=s.ex[i].n;
  h='<div class="wtr-top"><span class="wtr-ttl">'+esc(_t('אימון על זמן'))+'</span></div>';
  h+='<div class="gt-hd"><div class="gtd-h">'+esc(_t('סיימת'))+'</div><div class="gt-of">'+esc(s.title)+'</div></div>';
  h+='<div class="gtd-st"><div><b>'+wtFace(s.secs)+'</b><span>'+esc(_t('זמן כולל'))+'</span></div>'+
     '<div><b>'+esc(_t('{n} תרגילים',{n:s.ex.length}))+'</b></div>'+
     '<div><b>'+esc(_t('{n} סטים',{n:sets}))+'</b></div></div>';
  if(s.at){var _ge=fitLogAt(s.at),_gh=_ge?fitHi(_ge):'';if(_gh)h+='<div class="fdn-hi">'+_gh+'</div>';h+=fitFeelHTML(s.at);}
  h+='<div class="gts-l"><div class="st-list">';
  for(i=0;i<s.ex.length;i++){
    e=exByName(s.ex[i].name);
    h+='<div class="st-li"><span class="st-th">'+
       (e&&EX_DEMO[exDemoId(e)]?'<video src="'+stVidSrc(e)+'" muted loop playsinline autoplay preload="metadata" aria-hidden="true"></video>':'')+
       '</span><span class="st-x"><b>'+esc(e?exTitle(e):exLabel(s.ex[i].name))+'</b><span>'+esc(_t('{n} סטים',{n:s.ex[i].n}))+'</span></span></div>';
  }
  h+='</div></div><div class="wtr-ctrl">';
  if(!s.saved)h+='<button class="wtr-b" onclick="gtSave()">'+esc(_t('לשמור ביומן'))+'</button>';
  if(!s.cool)h+='<button class="wtr-b" onclick="gtCool()">'+esc(_t('שחרור ומתיחות לשרירים שעבדו היום'))+'</button>';
  h+='<button class="wtr-b stop" onclick="gtSumClose()">'+esc(_t('סגור'))+'</button></div>';
  el.innerHTML=h;
}
`,
   R`/* (the screen itself is renderFitEnd, the one every workout on a clock ends on) */
`],
  [R`function gtSave(q){
  var s=_gtSum,log,ent;
  if(!s||s.saved)return;
  log=loadWorkoutLog();
  log.push(ent={date:Date.now(),name:s.title,duration:Math.max(1,Math.round(s.secs/60)),
    follow:{work:s.work,rest:s.rest,sets:s.sets},
    exercises:s.ex.map(function(x){
      var t=[],i;for(i=0;i<x.n;i++)t.push(s.work);
      return {name:x.name,targetSets:s.sets,targetReps:0,sets:[],warm:[],timed:t};
    })});
  saveWorkoutLog(log);
  s.saved=true;s.at=ent.date;
  if(!q)gtSumPaint();
}
function gtCool(){
  var s=_gtSum,ids;
  if(!s)return;
  ids=stCooldown(s.ex.map(function(x){return {name:x.name,sets:new Array(x.n)};}));
  gtSumClose();
  if(ids.length)stStart(ids.join(','));
}
function gtSumClose(){
  _gtSum=null;
  var el=document.getElementById('gts');if(el)el.remove();
  if(currentModule==='fitness')renderFitness();
}
`,
   R`function gtSave(s){
  var log=loadWorkoutLog(),ent;
  log.push(ent={date:s.at,name:s.title,duration:Math.max(1,Math.round(s.secs/60)),
    follow:{work:s.work,rest:s.rest,sets:s.sets,secs:s.secs,cool:s.cool?1:0},
    exercises:s.ex.map(function(x){
      var t=[],i;for(i=0;i<x.n;i++)t.push(s.work);
      return {name:x.name,targetSets:s.sets,targetReps:0,sets:[],warm:[],timed:t};
    })});
  saveWorkoutLog(log);_stkWorkoutDays=null;
  return ent;
}
`],
  [R`function fitFeelHTML(date){
  var e=fitLogAt(date),v=e?(+e.feel||0):0,i,h='<div class="fdn-feel"><div class="fdn-q">'+_t('איך זה הרגיש?')+'</div><div class="fdn-fs">';
  for(i=1;i<=5;i++)h+='<button class="fdn-f'+(v===i?' on':'')+'" onclick="fitFeelSet('+date+','+i+')">'+
    rfFace(i-1,RF_MOODS[i-1].c,!v||v===i)+'<span>'+esc(fitFeelWord(i))+'</span></button>';
  return h+'</div></div>';
}
function fitFeelSet(date,v){
  var l=loadWorkoutLog(),i;
  for(i=l.length-1;i>=0;i--)if(l[i].date===date){l[i].feel=v;break;}
  saveWorkoutLog(l);
  if(_fitSummaryEntry&&_fitSummaryEntry.date===date)_fitSummaryEntry.feel=v;
  if(document.getElementById('gts')&&_gtSum)gtSumPaint();else renderFitness();
}
`,
   R`/* (how it felt is asked in the summaries: fsFeel) */
`],
  [R`function fitFeelWord(v){return [_t('קשה מדי'),_t('קשה'),_t('בסדר'),_t('טוב'),_t('מעולה')][v-1]||'';}
`,
   R`/* e: a workout that asked how hard it was by itself, so how it felt is only how it felt */
function fitFeelWord(v,e){return (e&&e.hard!==undefined?[_t('רע|הרגשה'),_t('לא משהו|הרגשה'),_t('בסדר'),_t('טוב'),_t('מעולה')]:[_t('קשה מדי'),_t('קשה'),_t('בסדר'),_t('טוב'),_t('מעולה')])[v-1]||'';}
`],
  [R`_wo.feel-1].c,1)+esc(fitFeelWord(_wo.feel))`,
   R`_wo.feel-1].c,1)+esc(fitFeelWord(_wo.feel,_wo))`],
  [R`function wtDone(){
  /*`,
   R`function wtDone(quiet){
  /*`],
  [R`  _wtOpen=false;_wtFull=false;
  wtLockOff();
  wtPaint();
  if(_lk&&_lk!=='stretch'&&_lk!=='follow'&&_lm>=3)wtLogAsk(_lk,_lm);`,
   R`  _wtOpen=false;_wtFull=false;
  wtLockOff();
  wtPaint();fitLiveSave(1);
  if(quiet===1)return;
  if(_lk&&_lk!=='stretch'&&_lk!=='follow'&&_lm>=3)wtLogAsk(_lk,_lm,_lp,_ls);
  /* stretching isn't kept in the diary, so its summary only says what was done */
  if(_lk==='stretch'&&_ls>=60)fitEndShow({date:Date.now(),name:_t('מתיחות'),duration:Math.max(1,Math.round(Math.min(_ls,_lp.prep+_lp.names.length*(_lp.work+_lp.rest))/60)),
    stretch:_lp.names.filter(function(n,i){return n!==_lp.names[i-1]&&_ls>_lp.prep+i*(_lp.work+_lp.rest);}).length,exercises:[]});`],
  [R`_lp=_wtPlan,_lm=0;
  if(_lk&&_wtFrom){var _ls=`,
   R`_lp=_wtPlan,_lm=0,_ls=0;
  if(_lk&&_wtFrom){_ls=`],
  [R`function wtLogAsk(kind,mins){`,
   R`function wtLogAsk(kind,mins,p,secs){`],
  [R`timer:kind,duration:mins,exercises:[]};
    log.push(e);saveWorkoutLog(log);_stkWorkoutDays=null;
    showToast('✓ '+_t('נרשם: {name}',{name:e.name}));if(typeof renderFitness==='function'&&document.body.classList.contains('mod-fitness'))renderFitness();`,
   R`timer:kind,duration:mins,exercises:[],
      rounds:Math.max(1,Math.min(p.rounds,Math.ceil((secs-p.prep)/(p.work+p.rest)))),work:p.work,rest:p.rest};
    log.push(e);saveWorkoutLog(log);_stkWorkoutDays=null;
    fitEndShow(e);`],
  [R`    wtCues(at);
    if(at.phase==='done'){`,
   R`    wtCues(at);fitLiveSave();
    if(at.phase==='done'){`],
  [R`  _wtPaused=Date.now();
  clearInterval(_wtIv);_wtIv=null;
  wtLockOff();
  wtPaint();`,
   R`  _wtPaused=Date.now();
  clearInterval(_wtIv);_wtIv=null;
  wtLockOff();fitLiveSave(1);
  wtPaint();`],
  [R`  if(!entry){_fitView='home';renderFitness();return;}
  var log=loadWorkoutLog();
  /* Was written`,
   R`  if(!entry){_fitView='home';renderFitness();return;}
  if(fsEasy(entry)){renderFitEnd(entry);return;}
  var log=loadWorkoutLog();
  /* Was written`],
  [R`/* ── THE SUMMARY'S PARTS (screen 6, 2 Dec) ── */`,
   R`/* ── THE END OF EVERY OTHER WORKOUT (29 Dec) ──
   Asaf: "every workout must end with a summary - on the treadmill, how far you walked - and ask how hard it was, how it felt".
   A workout with no sets to list: what was done as one number and two or three beside it, the two questions, and the way
   out, all on one screen. The rest - against last time, the road, the exercises, a note - is under it for who wants it. */
function fsEasy(e){
  if(e.tread||e.follow||e.timer||e.stretch)return true;
  var L=e.exercises||[],on=false;
  return !L.some(function(x){return (x.sets||[]).some(function(s){if(s.mins>0||s.dist>0)on=true;return s.reps>0;});})&&on;
}
function fitEndShow(e){
  if(Date.now()-e.date>3*3600000){if(currentModule==='fitness')renderFitness();return;}   // ended long ago: it is in the diary, and that is enough
  _fitSummaryEntry=e;
  if(currentModule!=='fitness')enterModule('fitness');
  _fitView='summary';renderFitness();window.scrollTo(0,0);
}
function fitEndGo(){
  var e=_fitSummaryEntry;
  if(e&&e.tread&&e.tread.plan){_trd.pl=e.tread.plan;trdShow('plan');return;}
  _fitView='home';renderFitness();window.scrollTo(0,0);
}
/* the belt's own number wins: a tenth at a time */
function fseDist(d){
  var e=_fitSummaryEntry,l=loadWorkoutLog(),i,u=fromDisplayDist(.1),s=e.exercises[0].sets[0];
  s.dist=Math.max(0,Math.round(fromDisplayDist(Math.round(toDisplayDist(s.dist)*10)/10)+d*u));
  for(i=l.length-1;i>=0;i--)if(l[i].date===e.date&&l[i].name===e.name){l[i].exercises[0].sets[0].dist=s.dist;break;}
  saveWorkoutLog(l);renderFitness();
}
function fseHard(v){
  fsPut('hard',v);
  document.querySelectorAll('.wse-h').forEach(function(b,i){b.classList.toggle('on',i===v-1);b.setAttribute('aria-pressed',i===v-1);});
}
function fseFeel(v){if(_fitSummaryEntry.hard===undefined)fsPut('hard',0,1);fsFeel(v);}
function renderFitEnd(e){
  var log=loadWorkoutLog(),at=-1,i,fresh=Date.now()-e.date<3*3600000,nm=greetName(),A=liveBase()+'assets/fit/sum/',m=fitMetres(e),T=e.tread,F=e.follow,secs=(T&&T.secs)||(F&&F.secs)||(+e.duration||0)*60,hi,h,n=0,sets=0,ids,q;
  for(i=0;i<log.length;i++)if(log[i].date===e.date&&log[i].name===e.name)at=i;
  fitUp(fresh?'home':'history',fresh?fitEndGo:0);
  document.getElementById('hdr-title').textContent=!fresh?e.name:nm?_t('כל הכבוד, {name}',{name:nm}):_t('כל הכבוד');
  var bg=function(x){return ' style="background-image:url('+A+x+'.webp)"';},stat=function(ic,v,l){return '<div>'+fsIcon(ic)+'<b>'+v+'</b><small>'+l+'</small></div>';},
      min=stat('clock',nfmt(e.duration||0),_t('דקות|סיכום אימון',{n:e.duration||0})),
      rb=function(d,t,l){return '<button class="trd-rb" aria-label="'+esc(l?_t('{what}: יותר',{what:_t('המרחק לפי ההליכון')}):_t('{what}: פחות',{what:_t('המרחק לפי ההליכון')}))+'" onclick="fseDist('+d+')">'+t+'</button>';};
  hi=at>=0&&!e.timer?fitHi(e):'';
  h='<div class="wsm wse"><div class="ws-s wse-c"><div class="wse-top">'+(fresh?'<div class="ws-dish"'+bg('dish')+'><div class="ws-mip" id="ws-mip"></div></div>':'')+
    '<div class="wse-w"><small>'+(fresh?esc(e.name):dfmt(new Date(e.date),{weekday:'long',day:'numeric',month:'long'}))+'</small><div class="wse-n">'+(m>0&&T&&fresh?rb(-1,'&minus;'):'')+'<b>'+
     (m>0?nfmt(toDisplayDist(m),{minimumFractionDigits:1,maximumFractionDigits:1})+' <i>'+esc(distUnit())+'</i>':esc(_t('{n} דקות',{n:e.duration||0})))+'</b>'+(m>0&&T&&fresh?rb(1,'+',1):'')+'</div>'+(hi?'<small class="hi">'+hi+'</small>':'')+'</div></div>';
  var h0=h;h='';
  if(m>0){
    h+=min+(secs>0?stat('speed',esc(trdSp(m/1000/(secs/3600))),esc(_t('מהירות ממוצעת'))):'');
    q=0;((T&&T.q)||[]).forEach(function(x){q=Math.max(q,x[3]);});
    if(q)h+=stat('slope',pfmt(q),_t('שיפוע מרבי'));
  }else if(F){
    e.exercises.forEach(function(x){var k=(x.timed||[]).length;if(k)n++;sets+=k;});
    h+=stat('dumbbell',nfmt(n),_t('תרגילים|סיכום אימון',{n:n}))+stat('sets',nfmt(sets),_t('סטים',{n:sets}));
  }else if(e.rounds)h+=stat('sets',nfmt(e.rounds),_t('סבבים'))+stat('clock',wtFace(e.work),_t('עבודה|טיימר'))+(e.rest?stat('clock',wtFace(e.rest),_t('מנוחה')):'');
  else if(e.stretch)h+=stat('body',nfmt(e.stretch),_t('מתיחות'));
  h=h0+(h?'<div class="ws-in ws-d">'+h+'</div>':'')+'</div>';
  if(at>=0){
    h+='<div class="ws-s wse-q"><p>'+_t('כמה קשה היה?')+'</p><div class="ws-fs">';
    [_t('קל מאוד'),_t('קל|מאמץ'),_t('בינוני|מאמץ'),_t('קשה|מאמץ'),_t('קשה מאוד')].forEach(function(w,k){
      for(var b='',j=0;j<5;j++)b+='<rect x="'+(5+j*5)+'" y="'+(20-j*3)+'" width="3.2" height="'+(5+j*3)+'" rx="1.4"'+(j<=k?' class="l"':'')+'/>';
      h+='<button class="ws-f wse-h'+(+e.hard===k+1?' on':'')+'" aria-pressed="'+(+e.hard===k+1)+'" onclick="fseHard('+(k+1)+')"><i><svg viewBox="0 0 34 32" aria-hidden="true">'+b+'</svg></i><span>'+esc(w)+'</span></button>';});
    h+='</div><p>'+_t('איך הרגשת תוך כדי?')+'</p><div class="ws-fs">';
    for(i=1;i<=5;i++)h+='<button class="ws-f wse-f'+(+e.feel===i?' on':'')+'" aria-pressed="'+(+e.feel===i)+'" onclick="fseFeel('+i+')"><i>'+rfqFace(i-1)+'</i><span>'+esc(fitFeelWord(i,e.feel?e:{hard:0}))+'</span></button>';
    h+='</div></div>';
  }
  if(fresh)h+='<button class="ws-fin" onclick="fitEndGo()">'+_t('סיימתי')+'</button>';
  if(at>=0)h+=fsCmpHTML(e,log.slice(0,at),0);
  if(T&&T.q){
    q=T.q.map(function(x){return {k:x[0],s:x[1],v:x[2],g:x[3],r:0};});q.c={k:T.c};
    h+='<div class="ws-s">'+trdRoute(q,{line:1,h:q.some(function(x){return x.g>3;})?100:58})+'</div>';
  }
  if(F){
    h+='<div class="ws-s"><div class="ws-h">'+fsIcon('dumbbell')+_t('מה עשית')+'</div><div class="st-list">';
    e.exercises.forEach(function(x){var r=exByName(x.name),k=(x.timed||[]).length;if(!k)return;
      h+='<div class="st-li"><span class="st-th">'+(r&&EX_DEMO[exDemoId(r)]?'<video src="'+stVidSrc(r)+'" muted loop playsinline autoplay preload="metadata" aria-hidden="true"></video>':'')+
         '</span><span class="st-x"><b>'+esc(exLabel(x.name))+'</b><span>'+esc(_t('{n} סטים',{n:k}))+'</span></span></div>';});
    h+='</div></div>';
    if(fresh&&!F.cool&&_exState==='ready'&&(ids=stCooldown(e.exercises.map(function(x){return {name:x.name,sets:x.timed||[]};}))).length)
      h+='<details class="ws-s ws-st"><summary>'+fsIcon('body')+'<b>'+_t('שחרור ומתיחות לשרירים שעבדו היום')+'<small>'+esc(stSumText(ids))+'</small></b><button class="ws-stb" onclick="event.preventDefault();stStart(\''+ids.join(',')+'\')">'+_t('להתחיל')+'</button></summary>'+stListHTML(ids)+'</details>';
  }
  if(at>=0)h+='<div class="ws-s"><div class="ws-h" id="ws-nh">'+fsIcon('quote')+_t('הערה על האימון')+'</div><textarea class="ws-no" id="ws-no" maxlength="600" aria-labelledby="ws-nh" placeholder="'+esc(_t('מה היה טוב, ומה לשנות בפעם הבאה?'))+'" oninput="fsNote(this)">'+esc(e.note||'')+'</textarea></div>'+
    '<div class="ws-act"><button onclick="deleteWorkout('+at+')">'+_t('מחק')+'</button><button onclick="_fitView=\'history\';renderFitness();window.scrollTo(0,0)">'+_t('כל האימונים')+'</button></div>';
  document.getElementById('content').innerHTML=h+'</div>';
  trdDraw();
  if(fresh)beemMount(document.getElementById('ws-mip'),{play:'counted'});
}
/* ── THE SUMMARY'S PARTS (screen 6, 2 Dec) ── */`],
  [R`var FS_ICONS={`,
   R`var FS_ICONS={slope:'<path d="M4 18.5h16L20 7Z"/>',speed:'<path d="M5.2 18a8.6 8.6 0 1 1 13.6 0"/><path d="m12 14 3.6-4.6"/><circle cx="12" cy="14" r="1.1"/>',
  `],
  [R`function fsPut(k,v){`,
   R`function fsPut(k,v,keep){`],
  [R`{if(v)l[i][k]=v;else delete l[i][k];break;}
  if(v)e[k]=v;`,
   R`{if(v||keep)l[i][k]=v;else delete l[i][k];break;}
  if(v||keep)e[k]=v;`],
  [R`  var b=document.querySelectorAll('.ws-f'),i;
  fsPut('feel',v);`,
   R`  var b=document.querySelectorAll('.ws-f:not(.wse-h)'),i;
  fsPut('feel',v);`],
  [R`/* he is in the dish: not a second time in the corner */`,
   R`/* the short summary: everything asked and the way out on one screen */
.wsm .wse-c{margin-top:0;padding:10px 14px 11px}
.wse-top{display:flex;align-items:center;gap:10px}
.wse-top .ws-dish{width:92px;height:92px;margin:0;flex:none}
.wse-top .ws-mip{left:7px;top:7px;width:78px;height:78px}
.wse-w{flex:1;min-width:0;text-align:center}
.wse-w small{display:block;font-size:14px;line-height:1.3;color:var(--nu-muted);overflow-wrap:anywhere}
.wse-w .hi{color:#7a4e14;font-weight:700;font-size:13.5px}
.wse-n{display:flex;align-items:center;justify-content:center;gap:9px;margin:3px 0}
.wse-n b{font-family:var(--ws-ser);font-weight:500;font-size:34px;line-height:1.15}
.wse-n i{font-style:normal;font-size:17px;color:var(--nu-muted)}
.wse .ws-d{display:flex;margin-top:11px;padding:9px 4px 8px}
.wse .ws-d>div{margin:0;flex:1 1 auto}
.wsm .wse-q{margin-top:11px;padding:8px 12px 8px}
.wse-q p{margin:0 0 6px;text-align:center;font-size:16.5px;font-weight:800}
.wse-q .ws-fs+p{margin-top:8px}
.wse-q .ws-f{padding:0;gap:5px}
.wse-q .ws-f>i{width:46px;height:46px}
.wse-f .rfq-f{margin:-7px;transform:scale(.82)}
.wse-h svg{width:29px;height:27px}
.wse-h rect{fill:rgba(143,136,126,.3)}
.wse-h rect.l{fill:#e2a13c}
.wsm.wse .ws-fin{margin-top:11px;min-height:50px}
/* he is in the dish: not a second time in the corner */`],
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
