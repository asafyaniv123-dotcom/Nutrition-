/* ── ONE THING LEADS TO THE NEXT (29 Dec) ──
   Asaf: "the cube itself goes up, and then the options unfold below. That is how I want buttons to work when they lead to
   something after". riseTo(el, draw): the rest of the screen fades, draw() puts up the next one, and its [data-rise]
   travels from where el stood to its own place; every [data-fall] then comes in under it, one after another. */
function riseTo(el,draw){
  var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,box=document.getElementById('content'),r=el&&el.getBoundingClientRect(),x;
  if(still||!r||!r.height){draw();window.scrollTo(0,0);return;}
  if(box._rise)return;box._rise=1;
  for(x=el;x&&x!==box;x=x.parentElement){x.classList.add('rise-keep');if(x.parentElement)x.parentElement.classList.add('rise-out');}
  setTimeout(function(){
    r=el.getBoundingClientRect();box.classList.remove('rise-out');draw();window.scrollTo(0,0);
    var t=box.querySelector('[data-rise]'),F=box.querySelectorAll('[data-fall]'),q,i;box._rise=0;
    [].forEach.call(F,function(f){f.classList.add('fall0');});
    if(t){
      q=t.getBoundingClientRect();t.classList.add('rise-go');
      t.style.transition='none';t.style.transform='translate('+(r.left+r.width/2-q.left-q.width/2)+'px,'+(r.top-q.top)+'px)';
      t.offsetWidth;t.style.transition='transform .42s cubic-bezier(.2,.8,.2,1)';t.style.transform='';
      setTimeout(function(){t.classList.remove('rise-go');t.style.transition='';},470);
    }
    for(i=0;i<F.length;i++)(function(f,i){setTimeout(function(){f.classList.remove('fall0');},(t?300:0)+i*90);})(F[i],i);
  },200);
}
/* ── LET'S TALK ABOUT THE WORKOUT (29 Dec) ──
   The last screen of a workout's summary leads here. The questions people ask after a workout are answered by the app
   itself, from the same functions the advice screen draws from, so the two cannot disagree and a tap costs nothing. Only
   what is written or said goes to Mip (/talk). Another question is another entry in ftkL. */
var FTK_KEY='fit_talk',_ftk={at:'',busy:false,err:false,draft:'',ed:-1},FTK_UP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
function ftkL(){return [
  {k:'rest',t:function(){return _t('כמה זמן לנוח?');},h:ftkRest},
  {k:'next',t:function(){return _t('מה לעשות באימון הבא?');},h:ftkNext},
  {k:'food',t:function(){return _t('מה כדאי לאכול עכשיו?');},h:ftkFood}
];}
/* what was said, for the last workout talked about only */
function ftkMsgs(){var o;try{o=JSON.parse(localStorage.getItem(FTK_KEY)||'null');}catch(e){}return o&&_fitSummaryEntry&&o.at===_fitSummaryEntry.date&&Array.isArray(o.m)?o.m:[];}
function ftkKeep(m){try{localStorage.setItem(FTK_KEY,JSON.stringify({at:_fitSummaryEntry.date,m:m.slice(-40)}));}catch(e){}}
function ftkShow(at,el){
  if(_dct&&_dct.ta&&_dct.ta.id==='ftk-in')dctFlush('ftk-in');
  _ftk.at=at;_ftk.ed=-1;_ftk.err=false;
  riseTo(el,function(){renderFitness();});
}
function fitTalk(e,el){if(!e)return;_fitSummaryEntry=e;_fitView='talk';_ftk.draft='';ftkShow('',el);}
function renderFitTalk(){
  var e=_fitSummaryEntry,k=_ftk.at,nm=greetName(),h,T=ftkL().filter(function(o){return o.k===k;})[0],c=document.getElementById('content');
  if(!e){_fitView='home';renderFitness();return;}
  fitUp('sumback',function(){if(k)ftkShow('');else{_fitView='summary';renderFitness();window.scrollTo(0,0);}});
  document.getElementById('hdr-title').textContent=_t('האימון שלך');
  h='<div class="ftk">';
  if(T)h+='<div class="ftk-o top" role="heading" aria-level="2" data-rise>'+T.t()+'</div>'+T.h(e);
  else if(k==='chat')h+=ftkThread(e);
  else h+='<div class="ftk-c" data-rise><span class="ws-dish" style="background-image:url('+liveBase()+'assets/fit/sum/dish.webp)"><span class="ws-mip" id="ws-mip"></span></span><span>'+_t('נדבר על האימון')+'</span></div>'+
    '<div class="ftk-say" data-fall>'+(nm?esc(_t('כל הכבוד, {name}. על מה נדבר?',{name:nm})):_t('כל הכבוד. על מה נדבר?'))+'</div>'+
    ftkL().filter(function(o){return o.h(e);}).map(function(o){return '<div data-fall><button class="ftk-o" onclick="ftkShow(\''+o.k+'\',this)">'+o.t()+'</button></div>';}).join('');
  h+='<div class="ftk-in'+(_ftk.draft.trim()?' has':'')+'" data-fall><textarea id="ftk-in" rows="1" maxlength="600" enterkeyhint="send" autocomplete="off" placeholder="'+esc(k==='chat'?_t('לענות למיפ…'):k?_t('עוד משהו?'):_t('או לכתוב כאן…'))+'"'+(dctCan()?' data-dct="ftk-mic"':'')+
    ' oninput="ftkType(this)" onkeydown="if(event.key===\'Enter\'&&!event.shiftKey){event.preventDefault();ftkSend();}">'+esc(_ftk.draft)+'</textarea>'+
    (dctCan()?'<button type="button" class="dct dct-in" id="ftk-mic">'+DCT_MIC+'</button>':'')+
    '<button type="button" class="ftk-s'+(dctCan()?'':' on')+'" onclick="ftkSend()" aria-label="'+esc(_t('שלח'))+'">'+FTK_UP+'</button></div>';
  c.innerHTML=h+'</div>';
  if(document.getElementById('ws-mip'))beemMount(document.getElementById('ws-mip'),{play:'counted'});
  ftkKb();
}
function ftkVid(n){var r=exByName(n);return '<span class="v">'+(r&&EX_DEMO[exDemoId(r)]?'<video src="'+stVidSrc(r)+'" muted loop playsinline autoplay preload="metadata" aria-hidden="true"></video>':'')+'</span>';}
function ftkRow(v,b,s,em){return '<div class="ftk-r">'+v+'<div><b>'+b+'</b>'+(s?'<small>'+s+'</small>':'')+'</div>'+(em?'<em>'+em+'</em>':'')+'</div>';}
function ftkOr(L){try{return new Intl.ListFormat(APP_LOCALE,{type:'disjunction'}).format(L);}catch(e){return L.join(', ');}}
/* the big muscles that are free tomorrow: none this workout asks to rest, and none an earlier one still does */
function ftkFree(e){
  var G=[['גב',['גב','מעוינים','טרפז אמצעי','טרפז תחתון']],['רגליים',['רגליים','ארבע ראשי','ירך אחורית','ישבן','שוקיים']],['חזה',['חזה','חזה עליון']]],B={},now=Date.now();   // i18n-exempt: muscle keys
  loadWorkoutLog().concat([e]).forEach(function(w){
    if(now-w.date>4*864e5)return;
    fitRestAdvice(w).forEach(function(r){if(w.date===e.date||w.date+r.hours*36e5>now+864e5)B[r.m]=1;});
  });
  return G.filter(function(g){return !g[1].some(function(m){return B[m];});}).map(function(g){return _t(g[0]);}).slice(0,2);
}
function ftkWhy(r){return !r.n?'':r.fail?_t('היו {n} סטים, וחלקם עד הסוף',{n:r.n}):r.hard?_t('היו {n} סטים, והאימון היה קשה',{n:r.n}):_t('היו {n} סטים',{n:r.n});}
function ftkRest(e){
  var L=fitRestAdvice(e),F,h='',one=L[0],w='';
  if(!L.length)return '';
  F=ftkFree(e);
  if(F.length)w=ftkRow('',_t('מחר אפשר לאמן'),esc(ftkOr(F)));
  if(L.length===1)h='<div class="ftk-big" data-fall><b>'+esc(one.hours?_t('{rest} ל{muscle}',{rest:one.text,muscle:one.muscle}):one.text)+'</b>'+
      (one.hours>=48?'<span>'+esc(_t('אפשר לאמן שוב ב{d}',{d:dfmt(new Date(ftkNoon(appDayOf(e.date))+one.hours*36e5),{weekday:'long'})}))+'</span>':'')+'</div>'+
      (one.n||w?'<div class="ftk-l" data-fall>'+(one.n?ftkRow('',_t('למה?'),esc(ftkWhy(one))):'')+w+'</div>':'');
  else h='<div class="ftk-l" data-fall>'+L.map(function(r){return ftkRow('',esc(r.muscle),esc(ftkWhy(r)),esc(r.text));}).join('')+'</div>'+(w?'<div class="ftk-l" data-fall>'+w+'</div>':'');
  return h+'<p class="ftk-n" data-fall>'+_t('המלצה כללית ולא ייעוץ רפואי. עדיין כואב? עוד יום מנוחה.')+'</p>';
}
/* noon of a day, so a clock change cannot move it */
function ftkNoon(d){return new Date(d+'T12:00:00').getTime();}
/* the exercises the next workout can aim at: done with reps, and not done again since */
function ftkAims(e){
  return (e.exercises||[]).map(function(x,i){return {x:x,i:i};}).filter(function(o){var l=exLastTime(o.x.name);return l&&l.date===e.date&&(o.x.sets||[]).some(function(s){return s.reps>0;});});
}
function ftkSets(x,r){return fitHold(x.name)?_t('{n} סטים',{n:x.sets.length})+' · '+_t('{n} שניות',{n:r}):_t('{n} סטים של {r}',{n:x.sets.length,r:r});}
function ftkNext(e){
  var L=ftkAims(e),t=fsqNextText(e);
  if(!L.length)return t?'<div class="ftk-big" data-fall><span>'+t+'</span></div>':'';
  return '<div class="ftk-l" data-fall>'+L.map(function(o){var g=fsgGoal(o.x,e);return ftkRow(ftkVid(o.x.name),esc(exLabel(o.x.name)),esc(ftkSets(o.x,g.r)),g.w>0?esc(fmtWeight(g.w)):'');}).join('')+'</div>'+
    '<p class="ftk-n" data-fall>'+_t('האימון הבא ייפתח על המשקלים האלה. אפשר לשנות אותם תוך כדי.')+'</p>';
}
/* 20 to 40 g of protein in the meal after: the ISSN's position on protein and exercise (2017). Not said to somebody
   whose kidneys ask for less protein. The foods' figures are the food table's. */
function ftkFood(e){
  if(Date.now()-e.date>6*36e5||typeof hlHas==='function'&&hlHas('ckd'))return '';
  var p=targetsAreGuessed()?0:coachLeft(todayStr()).p,g=function(n){return _t('{n} גרם',{n:n});};
  return '<div class="ftk-big" data-fall><b>'+_t('{a} עד {b} גרם חלבון',{a:20,b:40})+'</b><span>'+_t('בארוחה הקרובה')+'</span></div><div class="ftk-l" data-fall>'+
    ftkRow('',_t('קופסת טונה'),'',g(25))+ftkRow('',_t('גביע קוטג׳, 250 גרם'),'',g(27))+ftkRow('',_t('חזה עוף, 120 גרם'),'',g(37))+'</div>'+
    (p>0?'<p class="ftk-n" data-fall>'+esc(_t('נשארו לך היום {n} גרם חלבון.',{n:p}))+'</p>':'')+
    '<div class="ftk-act ftk-w" data-fall><button class="y" onclick="ftkMeal()">'+_t('לרשום ארוחה')+'</button></div>';
}
function ftkMeal(){enterModule('nutrition');setTimeout(function(){var i=document.getElementById('co-in');if(i){i.scrollIntoView({block:'center'});i.focus();}},420);}
/* ── the talk itself ── */
function ftkType(el){_ftk.draft=el.value;el.parentNode.classList.toggle('has',!!el.value.trim());el.style.height='54px';el.style.height=Math.min(150,Math.max(54,el.scrollHeight))+'px';}
function ftkMip(x){return '<div class="ftk-b"><span class="av">'+x+'</span>';}
function ftkThread(e){
  var M=ftkMsgs(),h='<div class="ftk-m">',last=-1;
  M.forEach(function(m,i){if(m.w==='b')last=i;});
  M.forEach(function(m,i){
    if(m.w==='u'){h+='<div class="ftk-u">'+esc(m.x)+'</div>';return;}
    h+=ftkMip('<i class="hch-av mip"></i>')+'<div>'+m.x.split(/\n+/).map(function(p){return '<p>'+esc(p)+'</p>';}).join('')+'</div></div>'+(m.g||[]).map(function(g,j){return ftkGoal(e,g,i,j,i===last);}).join('');
  });
  if(_ftk.busy)h+=mipWaitHTML(_t('מיפ חושב…'));
  if(_ftk.err)h+='<div class="ftk-act"><button class="y" onclick="ftkAsk()">'+_t('לנסות שוב')+'</button></div>';
  return h+'</div>';
}
/* a weight Mip offers for next time. Nothing changes until it is accepted */
function ftkGoal(e,g,i,j,on){
  var x=e.exercises[g.i],a='('+i+','+j,ed=_ftk.ed===i*10+j,step=function(l,v,k){return '<div class="ftk-e"><span>'+l+'</span><button onclick="ftkStep'+a+',\''+k+'\',-1)" aria-label="'+esc(_t('{what}: פחות',{what:l}))+'">&minus;</button><b>'+v+'</b><button onclick="ftkStep'+a+',\''+k+'\',1)" aria-label="'+esc(_t('{what}: יותר',{what:l}))+'">+</button></div>';};
  if(!x)return '';
  return '<div class="ftk-l">'+ftkRow(ftkVid(x.name),esc(exLabel(x.name)),g.was>0&&g.was!==g.w?esc(_t('במקום {w}',{w:fmtWeight(g.was)})):esc(ftkSets(x,g.r)),g.w>0?esc(fmtWeight(g.w)):'')+
    (g.st==='ok'?'<div class="ftk-ok">'+_t('נשמר לאימון הבא')+'</div>':g.st||!on?'':
     (ed?(g.w>0?step(_t('משקל'),esc(fmtWeight(g.w)),'w'):'')+step(fitHold(x.name)?_t('שניות|מטרה'):_t('חזרות',{n:g.r}),nfmt(g.r),'r'):'')+
     '<div class="ftk-act"><button class="y" onclick="ftkTake'+a+',1)">'+(g.e&&!ed?_t('כן, להקל'):_t('מתאים לי'))+'</button>'+
     (ed?'':g.e?'<button class="n" onclick="ftkTake'+a+',0)">'+_t('לא עכשיו')+'</button>':'<button class="n" onclick="_ftk.ed='+(i*10+j)+';renderFitness()">'+_t('לשנות')+'</button>')+'</div>')+'</div>';
}
function ftkTake(i,j,yes){
  var M=ftkMsgs(),g=M[i]&&M[i].g&&M[i].g[j],x=g&&_fitSummaryEntry.exercises[g.i];if(!x)return;
  if(yes)fitNextPut(x.name,{w:g.w,r:g.r,at:_fitSummaryEntry.date});
  g.st=yes?'ok':'no';_ftk.ed=-1;ftkKeep(M);renderFitness();
}
function ftkStep(i,j,k,d){
  var M=ftkMsgs(),g=M[i].g[j],lb=APP_UNITS==='imperial';
  if(k==='r')g.r=Math.max(1,Math.min(200,g.r+d));
  else g.w=Math.round(fromDisplayWeight(Math.max(0,Math.round(toDisplayWeight(g.w)*100)/100+d*(lb?5:2.5)))*100)/100;
  ftkKeep(M);renderFitness();
}
function ftkSend(){
  var el=document.getElementById('ftk-in'),q,M;
  if(_dct&&_dct.ta===el)dctFlush('ftk-in');
  if(dctHold(function(){ftkSend();}))return;   // the last words are still being written
  el=document.getElementById('ftk-in');q=String(el?el.value:'').trim();
  if(!q||_ftk.busy)return;
  M=ftkMsgs();M.push({w:'u',x:q});ftkKeep(M);
  _ftk.draft='';_ftk.at='chat';ftkAsk();
}
/* what Mip is told: this workout, in the reader's own units, and the advice the screens already gave */
function ftkFacts(e){
  var d=function(w){return Math.round(toDisplayWeight(w)*10)/10;},log=loadWorkoutLog().filter(function(w){return w.date<e.date;}),aims=ftkAims(e).map(function(o){return o.i;});
  return {name:e.name,minutes:+e.duration||0,hard_1_to_5:+e.hard||null,felt_1_to_5:+e.feel||null,note:e.note||'',distance_m:Math.round(fitMetres(e))||0,
    exercises:(e.exercises||[]).slice(0,20).map(function(x,i){
      var p=null,k,g=aims.indexOf(i)>=0?fsgGoal(x,e):null,S=function(L){return (L||[]).slice(0,12).map(function(s){return s.reps>0?{weight:d(s.weight||0),reps:s.reps}:{minutes:+s.mins||0,meters:+s.dist||0};});};
      for(k=log.length-1;k>=0&&!p;k--)(log[k].exercises||[]).forEach(function(y){if(!p&&y.name===x.name&&(y.sets||[]).length)p=y.sets;});
      return {i:i,name:exLabel(x.name),target_reps:+x.targetReps||0,counted_in:fitHold(x.name)?'seconds':'reps',sets:S(x.sets),last_time:p?S(p):null,next_time:g?{weight:d(g.w),reps:g.r}:null};
    }),
    rest:fitRestAdvice(e).map(function(r){return r.muscle+': '+r.text;}),free_tomorrow:ftkFree(e)};
}
function ftkAsk(){
  var e=_fitSummaryEntry,M=ftkMsgs(),msgs=M.map(function(m){return {role:m.w==='u'?'user':'assistant',content:m.x};}).slice(-16),stay=function(){return _fitView==='talk'&&currentModule==='fitness'&&_fitSummaryEntry===e;},
      draw=function(){if(!stay()||_ftk.at!=='chat')return;renderFitness();window.scrollTo(0,document.documentElement.scrollHeight);},
      fail=function(t){_ftk.busy=false;_ftk.err=true;if(t)showToast(t);draw();};
  if(!msgs.length||_ftk.busy)return;
  while(msgs.length&&msgs[0].role!=='user')msgs.shift();
  _ftk.busy=true;_ftk.err=false;draw();
  if(!SYNC_SERVER){fail(_t('אין חיבור כרגע.'));return;}
  fetch(SYNC_SERVER+'/talk'+meterQ(),{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({messages:msgs,lang:appLang(),name:greetName(),form:appGender(),units:APP_UNITS,workout:ftkFacts(e)})})
  .then(function(r){return r.json().then(function(j){return {s:r.status,j:j};},function(){return {s:r.status,j:null};});})
  .then(function(o){
    if(o.s===451){fail('');return;}
    if(o.s===429){fail(aiLim(_t('הגעת למגבלה של היום.')));return;}
    if(!o.j||!o.j.ok||!o.j.message){fail(_t('לא הצלחתי לענות כרגע.'));return;}
    var aims=ftkAims(e).map(function(x){return x.i;}),G=(o.j.goals||[]).filter(function(g){return aims.indexOf(g.exercise)>=0;}).slice(0,3).map(function(g){
      return {i:g.exercise,w:Math.round(fromDisplayWeight(g.weight)*100)/100,r:g.reps,was:fsgGoal(e.exercises[g.exercise],e).w,e:g.ease?1:0};});
    mipAha(function(){
      var L=_fitSummaryEntry===e?ftkMsgs():null;_ftk.busy=false;
      if(!L)return;
      L.push({w:'b',x:String(o.j.message),g:G});ftkKeep(L);draw();
    });
  })
  .catch(function(){fail(_t('אין חיבור כרגע.'));});
}
/* the line stands on the keyboard: a fixed bar on an iPhone stays under it */
function ftkKb(){
  var v=window.visualViewport,b=document.querySelector('.ftk-in');if(!v||!b)return;
  var k=Math.round(innerHeight-v.height-v.offsetTop);b.style.setProperty('--ftk-kb',(k>80?k:0)+'px');
}
if(window.visualViewport)['resize','scroll'].forEach(function(n){visualViewport.addEventListener(n,ftkKb);});
