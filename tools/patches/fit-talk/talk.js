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
  {k:'tech',t:function(){return _t('עשיתי את התרגילים נכון?');},h:ftkTech},
  {k:'pain',t:function(){return _t('כאב לי באמצע תרגיל, מה עושים?');},h:ftkPain},
  {k:'rest',t:function(){return _t('כמה זמן לנוח?');},h:ftkRest},
  {k:'next',t:function(){return _t('מה לעשות באימון הבא?');},h:ftkNext},
  {k:'prog',t:function(){return _t('איך התקדמתי?');},h:ftkProg},
  {k:'food',t:function(){return _t('מה כדאי לאכול עכשיו?');},h:ftkFood}
];}
/* what was said, for the last workout talked about only */
function ftkOld(){var o;try{o=JSON.parse(localStorage.getItem(FTK_KEY)||'null');}catch(e){}return o&&_fitSummaryEntry&&o.at===_fitSummaryEntry.date?o:{};}
function ftkMsgs(){var o=ftkOld();return Array.isArray(o.m)?o.m:[];}
/* the exercises swapped for the next workout: the place in this one, and the new name */
function ftkSwapped(){return ftkOld().sw||{};}
/* the exercises with a sharp pain: no weight is offered for their next time */
function ftkSharp(){return ftkOld().sh||{};}
function ftkKeep(m,sw,sh){try{localStorage.setItem(FTK_KEY,JSON.stringify({at:_fitSummaryEntry.date,m:m.slice(-40),sw:sw||ftkSwapped(),sh:sh||ftkSharp()}));}catch(e){}}
function ftkShow(at,el){
  if(_dct&&_dct.ta&&_dct.ta.id==='wtk-in')dctFlush('wtk-in');
  _ftk.at=at;_ftk.ed=-1;_ftk.err=false;
  riseTo(el,function(){renderFitness();});
}
function fitTalk(e,el){if(!e)return;_fitSummaryEntry=e;_fitView='talk';_ftk.draft='';ftkShow('',el);}
function renderFitTalk(){
  var e=_fitSummaryEntry,at=_ftk.at.split('/'),k=at[0],nm=greetName(),h,T=ftkL().filter(function(o){return o.k===k;})[0],c=document.getElementById('content');
  if(!e){_fitView='home';renderFitness();return;}
  fitUp('sumback',function(){var up=at.slice(0,-1).join('/');if(k)ftkShow(up&&T.h(e)?up:'');else{_fitView='summary';renderFitness();window.scrollTo(0,0);}});
  document.getElementById('hdr-title').textContent=_t('האימון שלך');
  h='<div class="wtk">';
  if(T)h+=at[1]?T.h(e,at):'<div class="wtk-o top" role="heading" aria-level="2" data-rise>'+T.t()+'</div>'+T.h(e);
  else if(k==='chat')h+=ftkThread(e);
  else h+='<div class="wtk-c" data-rise><span class="ws-dish" style="background-image:url('+liveBase()+'assets/fit/sum/dish.webp)"><span class="ws-mip" id="ws-mip"></span></span><span>'+_t('נדבר על האימון')+'</span></div>'+
    '<div class="wtk-say" data-fall>'+(nm?esc(_t('כל הכבוד, {name}. על מה נדבר?',{name:nm})):_t('כל הכבוד. על מה נדבר?'))+'</div>'+
    ftkL().filter(function(o){return o.h(e);}).map(function(o){return '<div data-fall><button class="wtk-o" onclick="ftkShow(\''+o.k+'\',this)">'+o.t()+'</button></div>';}).join('');
  h+='<div class="wtk-in'+(_ftk.draft.trim()?' has':'')+'" data-fall><textarea id="wtk-in" rows="1" maxlength="600" enterkeyhint="send" autocomplete="off" placeholder="'+esc(k==='chat'?_t('לענות למיפ…'):k?_t('עוד משהו?'):_t('או לכתוב כאן…'))+'"'+(dctCan()?' data-dct="wtk-mic"':'')+
    ' oninput="ftkType(this)" onkeydown="if(event.key===\'Enter\'&&!event.shiftKey){event.preventDefault();ftkSend();}">'+esc(_ftk.draft)+'</textarea>'+
    (dctCan()?'<button type="button" class="dct dct-in" id="wtk-mic">'+DCT_MIC+'</button>':'')+
    '<button type="button" class="wtk-s'+(dctCan()?'':' on')+'" onclick="ftkSend()" aria-label="'+esc(_t('שלח'))+'">'+FTK_UP+'</button></div>';
  c.innerHTML=h+'</div>';
  if(document.getElementById('ws-mip'))beemMount(document.getElementById('ws-mip'),{play:'counted'});
  ftkKb();
}
function ftkVid(n){var r=exByName(n);return '<span class="v">'+(r&&EX_DEMO[exDemoId(r)]?'<video src="'+stVidSrc(r)+'" muted loop playsinline autoplay preload="metadata" aria-hidden="true"></video>':'')+'</span>';}
function ftkRow(v,b,s,em){return '<div class="wtk-r">'+v+'<div><b>'+b+'</b>'+(s?'<small>'+s+'</small>':'')+'</div>'+(em?'<em>'+em+'</em>':'')+'</div>';}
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
  if(L.length===1)h='<div class="wtk-big" data-fall><b>'+esc(one.hours?_t('{rest} ל{muscle}',{rest:one.text,muscle:one.muscle}):one.text)+'</b>'+
      (one.hours>=48?'<span>'+esc(_t('אפשר לאמן שוב ב{d}',{d:dfmt(new Date(ftkNoon(appDayOf(e.date))+one.hours*36e5),{weekday:'long'})}))+'</span>':'')+'</div>'+
      (one.n||w?'<div class="wtk-l" data-fall>'+(one.n?ftkRow('',_t('למה?'),esc(ftkWhy(one))):'')+w+'</div>':'');
  else h='<div class="wtk-l" data-fall>'+L.map(function(r){return ftkRow('',esc(r.muscle),esc(ftkWhy(r)),esc(r.text));}).join('')+'</div>'+(w?'<div class="wtk-l" data-fall>'+w+'</div>':'');
  return h+'<p class="wtk-n" data-fall>'+_t('המלצה כללית ולא ייעוץ רפואי. עדיין כואב? עוד יום מנוחה.')+'</p>';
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
  if(!L.length)return t?'<div class="wtk-big" data-fall><span>'+t+'</span></div>':'';
  return '<div class="wtk-l" data-fall>'+L.map(function(o){var g=fsgGoal(o.x,e),sw=ftkSwapped()[o.i];return ftkSharp()[o.i]&&!sw?ftkRow(ftkVid(o.x.name),esc(exLabel(o.x.name)),esc(_t('לחכות עד שהכאב עובר'))):sw?ftkRow(ftkVid(sw),esc(exLabel(sw)),esc(_t('במקום {w}',{w:exLabel(o.x.name)}))): ftkRow(ftkVid(o.x.name),esc(exLabel(o.x.name)),esc(ftkSets(o.x,g.r)),g.w>0?esc(fmtWeight(g.w)):'');}).join('')+'</div>'+
    '<p class="wtk-n" data-fall>'+_t('האימון הבא ייפתח על המשקלים האלה. אפשר לשנות אותם תוך כדי.')+'</p>';
}
/* 20 to 40 g of protein in the meal after: the ISSN's position on protein and exercise (2017). Not said to somebody
   whose kidneys ask for less protein. The foods' figures are the food table's. */
function ftkFood(e){
  if(Date.now()-e.date>6*36e5||typeof hlHas==='function'&&hlHas('ckd'))return '';
  var p=targetsAreGuessed()?0:coachLeft(todayStr()).p,g=function(n){return _t('{n} גרם',{n:n});};
  return '<div class="wtk-big" data-fall><b>'+_t('{a} עד {b} גרם חלבון',{a:20,b:40})+'</b><span>'+_t('בארוחה הקרובה')+'</span></div><div class="wtk-l" data-fall>'+
    ftkRow('',_t('קופסת טונה'),'',g(25))+ftkRow('',_t('גביע קוטג׳, 250 גרם'),'',g(27))+ftkRow('',_t('חזה עוף, 120 גרם'),'',g(37))+'</div>'+
    (p>0?'<p class="wtk-n" data-fall>'+esc(_t('נשארו לך היום {n} גרם חלבון.',{n:p}))+'</p>':'')+
    '<div class="wtk-act wtk-w" data-fall><button class="y" onclick="ftkMeal()">'+_t('לרשום ארוחה')+'</button></div>';
}
function ftkMeal(){enterModule('nutrition');setTimeout(function(){var i=document.getElementById('co-in');if(i){i.scrollIntoView({block:'center'});i.focus();}},420);}
/* ── how am I doing ── the same strength, line and words as the summary's (fsaE, fsaPts, fsaLine), for every exercise of the workout */
function ftkRise(e){
  return (e.exercises||[]).map(function(x,i){
    var S=(x.sets||[]).filter(function(s){return s.reps>0;}),w=fsaTop(S).w>0,P=S.length?fsaPts(fsaHist(x.name,e.date),S,e.date,w?fsaE:fsMost):[],a=P[0],b=P[P.length-1];
    return {i:i,x:x,w:w,P:P,g:P.length>1?b.v/a.v:0};
  }).filter(function(r){return r.P.length;}).sort(function(a,b){return b.g-a.g;});
}
function ftkRiseTxt(r){var o={p:pfmt(Math.round(Math.abs(r.g-1)*100)),d:fsaDay(r.P[0].d)};return !r.g?_t('פעם ראשונה'):r.g>1.02?_t('עלייה של {p} מאז {d}',o):r.g<.98?_t('ירידה של {p} מאז {d}',o):_t('אותה רמה מאז {d}',o);}
function ftkEx(nm,sub,go,up){
  var t=ftkVid(nm)+'<div><b>'+esc(exLabel(nm))+'</b>'+(sub?'<small'+(up?' class="up"':'')+'>'+esc(sub)+'</small>':'')+'</div>';
  return go?'<div data-fall><button class="wtk-x" onclick="ftkShow(\''+go+'\',this)">'+t+'</button></div>':'<div class="wtk-x"'+(go===''?' data-rise':' data-fall')+'>'+t+'</div>';
}
function ftkProg(e,at){
  var R=ftkRise(e),old=R.filter(function(r){return r.g;}),up=old.filter(function(r){return r.g>1.02;}).length,dn=old.filter(function(r){return r.g<.98;}).length,r;
  if(!old.length)return '';
  if(at){
    r=R.filter(function(r){return r.i===+at[1]&&r.g;})[0];if(!r)return '';
    return ftkEx(r.x.name,'','')+'<div class="wtk-q" data-fall>'+(r.w?_t('הכוח שלך בתרגיל הזה'):_t('הסט הכי טוב שלך בכל פעם'))+'</div><div class="wtk-g" data-fall>'+
      fsaLine(r.P,r.w?function(x){return fmtWeight(Math.round(toDisplayWeight(x))*x/toDisplayWeight(x));}:function(x){return fsMeasTxt(fitHold(r.x.name)?'h':'r',x);},r.w?_t('הערכה של המשקל שאפשר להרים פעם אחת, לפי מה שהרמת.'):'')+'</div>';
  }
  return '<div class="wtk-big" data-fall><b>'+(up>1&&up===R.length?_t('התחזקת בכל התרגילים'):up?_t('התחזקת ב־{n} תרגילים',{n:up}):dn?_t('היום הכוח היה נמוך יותר'):_t('שמרת על הרמה שלך'))+'</b></div>'+
    '<div class="wtk-xs">'+R.map(function(r){return ftkEx(r.x.name,ftkRiseTxt(r),r.g?'prog/'+r.i:null,r.g>1.02);}).join('')+'</div>'+
    (!up&&dn?'<p class="wtk-n" data-fall>'+_t('שינה, תזונה ועומס משנים את הכוח מיום ליום. אימון אחד כזה הוא לא סימן שנחלשת.')+'</p>':'');
}
/* ── did I do it right ── how the exercise looks, where it is felt, and what people get wrong in it, each with what to do instead.
   From the exercise library alone (k, kf: tools/exfix), so it costs nothing and is there for every exercise */
function ftkFix(e,i){
  var l=appLang(),c=(e.kf||[])[i],T=l==='he'?_exDB.fix:(_exSl[l]||_exSl.en||{})._fix;
  return c&&T&&T[c]||'';
}
function ftkAnd(L){try{return new Intl.ListFormat(APP_LOCALE,{type:'conjunction'}).format(L);}catch(e){return L.join(', ');}}
function ftkPick(e,k,ask,f){
  var h=(e.exercises||[]).map(function(x,i){return f(x)?ftkEx(x.name,'',k+'/'+i):'';}).join('');
  return h&&'<div class="wtk-q" data-fall>'+ask+'</div><div class="wtk-xs">'+h+'</div>';
}
function ftkBody(r){
  var P=(r.m||[]).filter(function(m){return MU_ART[MU_AS[m]||m]&&MU_ART[MU_AS[m]||m]!=='cardio';}),S=(r.m2||[]).filter(function(m){return P.indexOf(m)<0&&MU_ART[MU_AS[m]||m];}),
      art=function(m){return MU_ART[MU_AS[m]||m];},front=P.length>0&&MU_FRONT.indexOf(art(P[0]))>=0,im=function(n,c){return '<img class="'+c+'" src="'+liveBase()+'assets/body/'+n+'.webp" alt="">';},
      on=function(m){return (MU_FRONT.indexOf(art(m))>=0)===front;},H=611,y;
  if(!P.length)return '';
  y=Math.max(0,Math.min(H-168,H*(parseFloat(MU_FOCUS[art(P[0])]||'40%')-4)/100-84));
  return '<div><div class="bx"><span class="fg"><span style="top:-'+Math.round(y)+'px">'+im(front?'body-front':'body-back','')+S.filter(on).map(function(m){return im(art(m),'o');}).join('')+P.filter(on).map(function(m){return im(art(m),'m');}).join('')+'</span></span></div><b>'+_t('כאן מרגישים')+'</b><small>'+
    esc(S.length?_t('{a}, ופחות {b}',{a:ftkAnd(P.map(function(m){return _t(m);})),b:ftkAnd(S.slice(0,2).map(function(m){return _t(m);}))}):ftkAnd(P.map(function(m){return _t(m);})))+'</small></div>';
}
function ftkTech(e,at){
  var x=at&&e.exercises[+at[1]],r=x&&exByName(x.name),H;
  if(!at)return ftkPick(e,'tech',_t('איזה תרגיל לבדוק?'),function(x){var r=exByName(x.name);return r&&(r.k||[]).length;});
  if(!r)return '';
  H=exHow(r);
  return ftkEx(x.name,'','')+'<div class="wtk-2" data-fall>'+(EX_DEMO[exDemoId(r)]?'<div><div class="bx"><video src="'+stVidSrc(r)+'" muted loop playsinline autoplay preload="metadata" aria-hidden="true"></video></div><b>'+_t('ככה זה נראה')+'</b></div>':'')+ftkBody(r)+'</div>'+
    ((H.k||[]).length?'<div class="wtk-h" data-fall>'+_t('טעויות נפוצות בתרגיל הזה')+'</div><div class="wtk-l" data-fall>'+H.k.map(function(k,i){
      var p=/^(.*?)(?: [—–] |\. +|。)(.+)$/.exec(k)||[0,k,''],f=ftkFix(r,i);
      return '<div class="wtk-k"><b>'+esc(p[1].replace(/[.。]$/,''))+'</b>'+(p[2]?'<small>'+esc(p[2].charAt(0).toUpperCase()+p[2].slice(1))+'</small>':'')+(f?'<p><u>'+_t('במקום זה')+'</u>'+esc(f)+'</p>':'')+'</div>';}).join('')+'</div>':'');
}
/* ── it hurt in the middle ── the exercise, the place, how it felt, and then what to change.
   FIXED TEXTS, never the model's: no diagnosis, one change at a time, and when to stop and see a doctor. Built on the advice of
   NHS inform (soreness after exercise), Mass General Brigham and the Cleveland Clinic (when pain needs a doctor), and Dan Pope's
   bench changes for a sore shoulder. A swap is the last step of an answer and never a question of its own (Asaf, 30 Dec). */
function ftkPlaces(){return {neck:_t('צוואר'),shoulder:_t('כתף'),chest:_t('חזה'),elbow:_t('מרפק'),wrist:_t('שורש כף היד'),hip:_t('ירך ומפשעה'),knee:_t('ברך'),ankle:_t('קרסול'),upback:_t('גב עליון'),lowback:_t('גב תחתון'),glute:_t('ישבן'),ham:_t('ירך אחורית'),calf:_t('שוק|מקום בגוף')};}
function ftkFeels(){return {sharp:_t('חד, כמו דקירה'),part:_t('לא נוח רק בחלק מהתנועה'),tight:_t('שריר תפוס או עייף'),after:_t('כאב שהתחיל אחרי האימון')};}
/* per cent of the drawing: across, down, place */
var FTK_F=[[50,14,'neck'],[21,21.5,'shoulder'],[79,21.5,'shoulder'],[37,26,'chest'],[63,26,'chest'],[12,36.5,'elbow'],[88,36.5,'elbow'],[9,48,'wrist'],[91,48,'wrist'],[37,47,'hip'],[63,47,'hip'],[35,69.5,'knee'],[65,69.5,'knee'],[34,91,'ankle'],[66,91,'ankle']],
    FTK_B=[[50,14.5,'neck'],[33,24,'upback'],[67,24,'upback'],[50,38,'lowback'],[35,48,'glute'],[65,48,'glute'],[33,60,'ham'],[67,60,'ham'],[33,75,'calf'],[67,75,'calf']];
function ftkMap(i){
  var P=ftkPlaces(),side=function(L,n){return '<span onclick="ftkSpot(event,this,'+i+')"><img src="'+liveBase()+'assets/body/'+n+'.webp" alt="">'+L.map(function(p){return '<button data-p="'+p[2]+'" style="left:'+p[0]+'%;top:'+p[1]+'%" aria-label="'+esc(P[p[2]])+'"></button>';}).join('')+'</span>';};
  return '<div class="wtk-map" data-fall>'+side(FTK_F,'body-front')+side(FTK_B,'body-back')+'</div>';
}
/* the dots stand closer than a finger, so a press anywhere on the body takes the nearest one, and it says its name before the screen moves on */
function ftkSpot(ev,box,i){
  var B=[].slice.call(box.querySelectorAll('button')),b=ev.target.closest('button'),d=1e9;
  if(document.querySelector('.wtk-map .on'))return;
  if(ev.clientX||ev.clientY)B.forEach(function(x){var r=x.getBoundingClientRect(),q=Math.hypot(r.left+r.width/2-ev.clientX,r.top+r.height/2-ev.clientY);if(q<d){d=q;b=x;}});
  if(!b||d<1e9&&d>60)return;
  b.classList.add('on');b.insertAdjacentHTML('afterend','<em style="left:50%;top:calc('+b.style.top+' - 46px)">'+esc(b.getAttribute('aria-label'))+'</em>');
  setTimeout(function(){if(b.isConnected)ftkShow('pain/'+i+'/'+b.dataset.p,b);},520);
}
/* the first thing to change, by the exercise and the place: [what, why or how] */
function ftkEase(r,pl,w){
  var pt=r.pt,f=r.f||'',push=pt==='push-h'||pt==='push-v',legs=pt==='squat'||pt==='single-leg',up=f==='שכיבות סמיכה',plank=/פלאנק/.test(f)||/פלאנק/.test(r.n);   // i18n-exempt: library keys
  if(pt==='mobility')return [_t('למתוח פחות'),_t('מתיחה צריכה להרגיש כמו משיכה נעימה, לא כמו כאב.')];
  if(pt==='cardio')return [_t('להוריד מהירות או התנגדות'),_t('תנועה קטנה ורכה יותר מורידה עומס.')];
  if(pl==='neck')return f==='כפיפות בטן'?[_t('לא למשוך את הראש'),_t('הידיים רק נוגעות בו, והסנטר קצת רחוק מהחזה.')]:[_t('כתפיים רחוקות מהאוזניים'),_t('והצוואר ארוך ורפוי, בהמשך לגב.')];   // i18n-exempt: library key
  if(pl==='shoulder'||pl==='chest'){
    if(/^מקבילים/.test(f))return [_t('לרדת פחות'),_t('לעצור כשהזרוע העליונה מקבילה לרצפה, או קצת לפני.')];   // i18n-exempt: library key
    if(/^פרפר$/.test(f))return [_t('לפתוח פחות את הידיים'),_t('לעצור כשהמרפקים בגובה החזה.')];   // i18n-exempt: library key
    if(pl==='shoulder'){
      if(pt==='push-h')return [_t('מרפקים קרובים יותר לגוף'),_t('בערך 45 מעלות מהגוף, ולא פתוחים לצדדים.')];
      if(pt==='push-v')return [_t('המרפקים קצת לפני הגוף'),_t('כך הכתף עובדת במסלול נוח יותר מאשר כשהם פתוחים הצידה.')];
      if(pt==='pull')return [_t('להתחיל מהשכמות'),_t('קודם למשוך אותן אחורה ולמטה, ורק אז לכופף מרפקים.')];
      if(/^הרחקת כתף|^הרמה קדמית/.test(f))return [_t('להרים עד מתחת לגובה הכתף'),_t('ולכוון את הידיים קצת קדימה, לא ישר לצדדים.')];   // i18n-exempt: library keys
      if(plank)return [_t('הכתפיים ישר מעל המרפקים או הידיים'),_t('ולדחוף את הרצפה, בלי לשקוע.')];
    }
  }
  if(pl==='elbow'){
    if(push)return [_t('לעצור רגע לפני יישור מלא'),_t('מרפק שנשאר קצת כפוף מקבל פחות עומס.')];
    if(pt==='isolation')return [_t('המרפק נשאר במקום'),_t('בלי לנעול אותו בסוף התנועה ובלי להניף.')];
  }
  if((pl==='elbow'||pl==='wrist')&&(pt==='pull'||pt==='hinge'&&w))return [_t('לא ללחוץ את הידית חזק מדי'),_t('ולמשוך מהמרפק, לא מכף היד.')];
  if(pl==='wrist')return up?[_t('להחזיק ידיות או משקולות'),_t('כך שורש כף היד נשאר ישר ולא כפוף לאחור.')]:pt==='core'?[_t('להישען על האמות'),_t('במקום על כפות הידיים.')]:[_t('שורש כף היד ישר'),_t('בקו אחד עם האמה, בלי כיפוף לאחור.')];
  if(pl==='lowback')return pt==='hinge'&&w&&!/ישבן/.test(f)?[_t('המשקל צמוד לגוף'),_t('האגן זז אחורה, והגב נשאר ישר לאורך כל הדרך.')]:[_t('בטן אסופה, גב תחתון שקט'),_t('לעצור לפני שהגב מתעגל או מתקשת.')];   // i18n-exempt: library key
  if(pl==='knee'&&f==='לאנג׳')return [_t('צעד ארוך יותר'),_t('כך השוק נשארת כמעט זקופה, והברך בכיוון האצבעות.')];   // i18n-exempt: library key
  if(pl==='knee'&&legs)return [_t('לרדת פחות'),_t('רק עד לעומק שבו הברך מרגישה טוב, והברך בכיוון האצבעות.')];
  if(pl==='hip'&&pt==='squat')return [_t('עמידה קצת יותר רחבה, ולרדת פחות'),_t('אצבעות מעט החוצה, כדי לתת מקום לירך.')];
  if(pl==='hip'&&pt==='core')return [_t('לכופף את הברכיים'),_t('רגליים ישרות מעמיסות יותר על קדמת הירך.')];
  if(pl==='ankle'&&legs)return [_t('לרדת פחות'),_t('כך העקבים נשארים על הרצפה.')];
  if(pl==='ham'&&pt==='hinge')return [_t('ברכיים קצת כפופות'),_t('ולעצור כשמרגישים מתיחה, לפני שהיא כואבת.')];
  return [_t('לעבוד רק בטווח שלא כואב'),_t('לקצר את התנועה, ולעצור קצת לפני המקום שמציק.')];
}
/* the ambulance number where the phone is, from its time zone. Only countries checked in Wikipedia's list of emergency numbers
   (30 Dec 2026) are here; anywhere else the text says "emergency services" and no number is guessed */
function ftkSos(){
  var z='',a,b,E='Vienna Brussels Sofia Zagreb Prague Copenhagen Tallinn Helsinki Mariehamn Paris Berlin Busingen Athens Budapest Dublin Rome Riga Vilnius Luxembourg Malta Amsterdam Warsaw Lisbon Bucharest Bratislava Ljubljana Madrid Stockholm Istanbul',
    U='New_York Detroit Chicago Denver Boise Phoenix Los_Angeles Anchorage Juneau Sitka Metlakatla Yakutat Nome Adak Menominee Puerto_Rico Toronto Vancouver Edmonton Winnipeg Regina Halifax St_Johns Moncton Montreal Glace_Bay Goose_Bay Swift_Current Whitehorse Yellowknife Iqaluit Mexico_City Cancun Merida Monterrey Chihuahua Hermosillo Mazatlan Tijuana Ciudad_Juarez Matamoros Ojinaga Bahia_Banderas',
    R='Sao_Paulo Rio_Branco Manaus Bahia Fortaleza Recife Belem Cuiaba Campo_Grande Porto_Velho Boa_Vista Maceio Araguaina Santarem Noronha Eirunepe',
    Z={'Asia/Jerusalem':'101','Asia/Tel_Aviv':'101','Asia/Gaza':'101','Asia/Hebron':'101','Asia/Tokyo':'119','Asia/Seoul':'119','Asia/Taipei':'119','Asia/Shanghai':'120','Asia/Urumqi':'120','Asia/Chongqing':'120','Asia/Harbin':'120',
      'Asia/Hong_Kong':'999','Asia/Macau':'999','Asia/Qatar':'999','Asia/Singapore':'995','Asia/Bangkok':'1669','Asia/Dubai':'998','Asia/Riyadh':'997','Asia/Kuwait':'112','Asia/Amman':'911','Africa/Cairo':'123','Asia/Nicosia':'112','Asia/Famagusta':'112',
      'Atlantic/Canary':'112','Atlantic/Madeira':'112','Atlantic/Azores':'112','Atlantic/Reykjavik':'112','Africa/Ceuta':'112','Europe/London':'999','Europe/Belfast':'999','Europe/Oslo':'113','Europe/Zurich':'144','Pacific/Auckland':'111','Pacific/Honolulu':'911',
      'America/Santiago':'131','America/Lima':'106','America/Buenos_Aires':'107'};
  try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}
  a=z.split('/');b=a[a.length-1];
  if(Z[z])return Z[z];
  if(a[0]==='Europe'&&E.split(' ').indexOf(b)>=0)return '112';
  if(a[0]==='Australia')return '000';
  if(a[0]==='America')return a[1]==='Argentina'?'107':/^(Indiana|Kentucky|North_Dakota)$/.test(a[1])||U.split(' ').indexOf(b)>=0?'911':R.split(' ').indexOf(b)>=0?'192':'';
  return '';
}
function ftkUrgent(t){var n=ftkSos();return '<p class="wtk-w2 sos" data-fall>'+esc(t)+' '+(n?'<a href="tel:'+n+'">'+esc(_t('להתקשר עכשיו ל־{n}',{n:n}))+'</a>':'<b>'+esc(_t('להתקשר עכשיו לשירותי החירום'))+'</b>')+'</p>';}
/* a fifth lighter, on the plates there are */
function ftkLight(e,i){
  var x=e.exercises[i],S=(x.sets||[]).filter(function(s){return s.reps>0;}),top=S.reduce(function(m,s){return Math.max(m,+s.weight||0);},0),lb=APP_UNITS==='imperial',st=lb?5:2.5,d=Math.floor(toDisplayWeight(top)*.8/st+.01)*st,w=Math.round(fromDisplayWeight(d)*100)/100;
  return top>0&&d>0&&w<top&&!ftkSwapped()[i]&&ftkAims(e).some(function(o){return o.i===i;})?{w:w,was:top,r:+x.targetReps||S[0].reps}:null;
}
function ftkLighter(i){
  var e=_fitSummaryEntry,g=ftkLight(e,i);if(!g)return;
  fitNextPut(e.exercises[i].name,{w:g.w,r:g.r,at:e.date});renderFitness();
}
function ftkFeel(i,pl,k,el){var s=ftkSharp();if(k==='sharp')s[i]=1;else delete s[i];ftkKeep(ftkMsgs(),null,s);ftkShow('pain/'+i+'/'+pl+'/'+k,el);}
function ftkPain(e,at){
  var i=at&&+at[1],x=at&&e.exercises[i],P=ftkPlaces(),F=ftkFeels(),pl=at&&at[2],k=at&&at[3],r,A,T,L=[],g,nx,end='',head,w;
  if(!at)return ftkPick(e,'pain',_t('באיזה תרגיל?'),function(x){return exByName(x.name);});
  r=x&&exByName(x.name);if(!r)return '';
  if(!pl)return ftkEx(x.name,'','')+'<div class="wtk-q" data-fall>'+_t('איפה כאב?')+'</div><p class="wtk-n" data-fall style="margin-top:4px">'+_t('לוחצים על המקום בגוף')+'</p>'+ftkMap(i);
  if(!k)return ftkEx(x.name,P[pl],'')+'<div class="wtk-q" data-fall>'+_t('איך זה הרגיש?')+'</div><div class="wtk-xs">'+Object.keys(F).map(function(f){return '<div data-fall><button class="wtk-o" onclick="ftkFeel('+i+',\''+pl+'\',\''+f+'\',this)">'+F[f]+'</button></div>';}).join('')+'</div>';
  if(at[4])return ftkSwap(e,i,at);
  w=(x.sets||[]).some(function(s){return s.reps>0&&s.weight>0;});head=ftkEx(x.name,P[pl]+' · '+F[k],'');
  if(k==='sharp'){
    T=_t('לעצור את התרגיל הזה עד שהכאב עובר');
    L=[[_t('לא לבדוק אם זה עדיין כואב'),_t('לדחוף דרך כאב חד יכול להחמיר אותו.')],[_t('אפשר להמשיך להתאמן בלי כאב'),_t('רק בתרגילים שהאזור הכואב לא משתתף בהם.')],[_t('לחזור בהדרגה'),_t('כשהתנועה עצמה כבר לא כואבת, להתחיל בעומס קל.')]];
    end=_t('האזור לא זז כרגיל או לא נושא משקל, יש נפיחות או נימול, או שאין שיפור תוך שלושה ימים? לפנות לרופא.');
  }else if(k==='after'){
    T=_t('שריר שכואב אחרי אימון הוא דבר נפוץ');
    L=[[_t('בדרך כלל זה עובר תוך {a} עד {b} ימים',{a:2,b:5}),_t('זה קורה בעיקר אחרי תרגיל חדש, או עומס גדול מהרגיל.')],[_t('לזוז בקלות, ולא לאמן את השריר הזה'),_t('הליכה ותנועה עדינה בסדר. בינתיים אפשר לאמן אזורים אחרים.')],[_t('לחזור בעומס קצת יותר קל'),_t('כשהשריר כבר לא כואב במגע ובתנועה.')]];
    end=_t('הכאב נמשך יותר מחמישה ימים, מתחזק, או מורגש במפרק ולא בשריר? לפנות לרופא. שתן כהה או נפיחות גדולה: לפנות לרופא עוד היום.');
  }else if(k==='tight'){
    T=_t('שריר עייף צריך קצת יותר זמן');
    if(pl==='neck'||pl==='lowback')L.push(ftkEase(r,pl,w));
    if(r.pt==='cardio'||r.pt==='mobility')L.push([_t('פחות זמן, ובקצב נוח'),_t('אפשר להוסיף שוב כשזה מרגיש טוב.')]);
    else L.push([_t('לנוח עוד דקה בין הסטים'),_t('כשהשריר מתאושש, התנועה נשארת מדויקת.')],[_t('סט אחד פחות בתרגיל הזה'),_t('או עומס קצת יותר קל, עד שזה נעשה נוח.')]);
    if(L.length<3)L.push([_t('להזיז בעדינות את האזור אחרי האימון'),_t('הליכה קצרה או מתיחה קלה, בלי כאב.')]);
    end=_t('הכאב נשאר גם במנוחה, או מתחזק? לא לאמן את האזור, ולפנות לרופא אם זה לא משתפר תוך כמה ימים.');
  }else{
    T=_t('בפעם הבאה, לשנות דבר אחד בכל פעם');g=ftkLight(e,i);nx=fitNextGet(x.name,e.date);
    L=[ftkEase(r,pl,w)];
    L.push(r.pt==='cardio'||r.pt==='mobility'?[_t('פחות זמן, ובקצב נוח'),_t('אפשר להוסיף שוב כשזה מרגיש טוב.')]:g?[_t('משקל קל יותר, ולרדת לאט'),_t('{a} במקום {b}.',{a:fmtWeight(g.w),b:fmtWeight(g.was)})]:[_t('פחות חזרות, ולאט יותר'),_t('לעצור את הסט ברגע שזה מתחיל להציק.')]);
    A=ftkOther(e,x);if(A.length&&!ftkSwapped()[i])L.push([_t('עדיין לא נוח? לנסות תרגיל אחר'),_t('לאותו שריר, למשל {list}.',{list:ftkOr(A.slice(0,2).map(exLabel))})]);
    end=_t('כאב חזק, נפיחות, נימול, או כאב שמגביל יותר משלושה ימים: לעצור ולפנות לרופא.');
  }
  return head+'<div class="wtk-t" data-fall>'+T+'</div><div class="wtk-l" data-fall>'+L.map(function(a,n){return '<div class="wtk-k a"><i>'+nfmt(n+1)+'</i><div><b>'+esc(a[0])+'</b><small>'+esc(a[1])+'</small></div></div>';}).join('')+'</div>'+
    (nx&&g&&nx.w===g.w?'<div class="wtk-ok" data-fall>'+_t('נשמר לאימון הבא')+'</div>':'')+(k==='part'?ftkDo(e,i,x,nx&&g&&nx.w===g.w?null:g,at):'')+
    '<p class="wtk-w2" data-fall>'+esc(end)+'</p>'+
    (pl==='calf'?'<p class="wtk-w2" data-fall>'+esc(_t('שוק אחת נפוחה, חמה או אדומה? לפנות לרופא עוד היום.'))+'</p>':'')+
    (pl==='lowback'?'<p class="wtk-w2 sos" data-fall>'+esc(_t('חולשה ברגליים, נימול באזור המפשעה או קושי לשלוט בשתן? ללכת עכשיו למיון.'))+'</p>':'')+
    (k==='sharp'||pl==='chest'||pl==='shoulder'&&k!=='part'?ftkUrgent(_t('הכאב בא עם לחץ בחזה, קוצר נשימה או סחרחורת?')):'');
}
/* what can be done about it here: start lighter, or pick another exercise */
function ftkDo(e,i,x,g,at){
  var h=(g?'<button class="y" onclick="ftkLighter('+i+')">'+esc(_t('להתחיל מ־{w}',{w:fmtWeight(g.w)}))+'</button>':'')+
    (ftkAlts(e,x).length&&!ftkSwapped()[i]?'<button class="n" onclick="ftkShow(\''+at.slice(0,4).join('/')+'/swap\')">'+_t('לבחור תרגיל אחר')+'</button>':'');
  return h&&'<div class="wtk-act wtk-w" data-fall>'+h+'</div>';
}
/* up to three for the same muscle, each with other equipment, and none that is already in the routine or in this workout */
function ftkOther(e,x){
  var L=ftkLine(e,x),W=exByName(x.name),Q={},out=[];
  if(!W||!(x.sets||[]).some(function(s){return s.reps>0;}))return out;
  exAlternatives(x.name,80,true).forEach(function(a){
    var q=a.q.join();
    if(out.length<3&&!Q[q]&&a.m[0]===W.m[0]&&!a.st===!W.st&&fitHold(a.n)===fitHold(x.name)&&!(L?L.t.exercises:[]).concat(e.exercises).some(function(y){return y.name===a.n;})){Q[q]=1;out.push(a.n);}
  });
  return out;
}
/* ── swapping an exercise ── in the saved routine this workout was done from, so it can be done only where there is one */
function ftkLine(e,x){
  var A=loadTemplates(),t,k,i;
  for(i=0;i<A.length;i++){t=A[i];if(t.name!==e.name||!Array.isArray(t.exercises))continue;for(k=0;k<t.exercises.length;k++)if(t.exercises[k].name===x.name)return {A:A,t:t,k:k};}
  return null;
}
function ftkAlts(e,x){return ftkLine(e,x)?ftkOther(e,x):[];}
/* at: pain / exercise / place / feeling / swap / which one, or ok */
function ftkSwap(e,i,at){
  var x=e.exercises[i],sw=ftkSwapped()[i],to=at.slice(0,5).join('/'),j=at[5],A,L;
  if(j==='ok')return ftkEx(sw||x.name,_t('במקום {w}',{w:exLabel(x.name)}),'')+'<div class="wtk-ok">'+_t('נשמר לאימון הבא')+'</div>';
  A=ftkAlts(e,x);
  if(j&&A[+j]){
    L=ftkLine(e,x);
    return ftkEx(A[+j],_t('במקום {w}',{w:exLabel(x.name)}),'')+'<div class="wtk-q" data-fall>'+_t('להחליף מהאימון הבא?')+'</div><p class="wtk-n" data-fall style="margin-top:8px">'+esc(_t('התוכנית "{plan}" תתעדכן.',{plan:L.t.name}))+'</p>'+
      '<div class="wtk-act wtk-w" data-fall><button class="y" onclick="ftkSwapGo('+i+','+j+')">'+_t('כן, להחליף')+'</button><button class="n" onclick="ftkShow(\''+to+'\')">'+_t('לא עכשיו')+'</button></div>';
  }
  return ftkEx(x.name,'','')+'<div class="wtk-q" data-fall>'+_t('אלה עובדים על אותו שריר')+'</div><div class="wtk-xs">'+A.map(function(n,j){return ftkEx(n,'',to+'/'+j);}).join('')+'</div>';
}
function ftkSwapGo(i,j){
  var e=_fitSummaryEntry,x=e.exercises[i],n=ftkAlts(e,x)[j],L=ftkLine(e,x),l,sw=ftkSwapped();if(!n||!L)return;
  l=L.t.exercises[L.k];
  l.plan=tplRows(l).map(function(r){return {w:'',r:r.r};});l.name=n;   // the reps carry over; the weights were for the other lift
  saveTemplates(L.A);sw[i]=n;ftkKeep(ftkMsgs(),sw);
  _ftk.at=_ftk.at.split('/').slice(0,5).join('/')+'/ok';renderFitness();
}
/* ── the talk itself ── */
function ftkType(el){_ftk.draft=el.value;el.parentNode.classList.toggle('has',!!el.value.trim());el.style.height='54px';el.style.height=Math.min(150,Math.max(54,el.scrollHeight))+'px';}
function ftkMip(x){return '<div class="wtk-b"><span class="av">'+x+'</span>';}
function ftkThread(e){
  var M=ftkMsgs(),h='<div class="wtk-m">',last=-1;
  M.forEach(function(m,i){if(m.w==='b')last=i;});
  M.forEach(function(m,i){
    if(m.w==='u'){h+='<div class="wtk-u">'+esc(m.x)+'</div>';return;}
    h+=ftkMip('<i class="hch-av mip"></i>')+'<div>'+m.x.split(/\n+/).map(function(p){return '<p>'+esc(p)+'</p>';}).join('')+'</div></div>'+(m.g||[]).map(function(g,j){return ftkGoal(e,g,i,j,i===last);}).join('');
  });
  if(_ftk.busy)h+=mipWaitHTML(_t('מיפ חושב…'));
  if(_ftk.err)h+='<div class="wtk-act"><button class="y" onclick="ftkAsk()">'+_t('לנסות שוב')+'</button></div>';
  return h+'</div>';
}
/* a weight Mip offers for next time. Nothing changes until it is accepted */
function ftkGoal(e,g,i,j,on){
  var x=e.exercises[g.i],a='('+i+','+j,ed=_ftk.ed===i*10+j,step=function(l,v,k){return '<div class="wtk-e"><span>'+l+'</span><button onclick="ftkStep'+a+',\''+k+'\',-1)" aria-label="'+esc(_t('{what}: פחות',{what:l}))+'">&minus;</button><b>'+v+'</b><button onclick="ftkStep'+a+',\''+k+'\',1)" aria-label="'+esc(_t('{what}: יותר',{what:l}))+'">+</button></div>';};
  if(!x)return '';
  return '<div class="wtk-l">'+ftkRow(ftkVid(x.name),esc(exLabel(x.name)),g.was>0&&g.was!==g.w?esc(_t('במקום {w}',{w:fmtWeight(g.was)})):esc(ftkSets(x,g.r)),g.w>0?esc(fmtWeight(g.w)):'')+
    (g.st==='ok'?'<div class="wtk-ok">'+_t('נשמר לאימון הבא')+'</div>':g.st||!on?'':
     (ed?(g.w>0?step(_t('משקל'),esc(fmtWeight(g.w)),'w'):'')+step(fitHold(x.name)?_t('שניות|מטרה'):_t('חזרות',{n:g.r}),nfmt(g.r),'r'):'')+
     '<div class="wtk-act"><button class="y" onclick="ftkTake'+a+',1)">'+(g.e&&!ed?_t('כן, להקל'):_t('מתאים לי'))+'</button>'+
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
  var el=document.getElementById('wtk-in'),q,M;
  if(_dct&&_dct.ta===el)dctFlush('wtk-in');
  if(dctHold(function(){ftkSend();}))return;   // the last words are still being written
  el=document.getElementById('wtk-in');q=String(el?el.value:'').trim();
  if(!q||_ftk.busy)return;
  M=ftkMsgs();M.push({w:'u',x:q});ftkKeep(M);
  _ftk.draft='';_ftk.at='chat';ftkAsk();
}
/* what Mip is told: this workout, in the reader's own units, and the advice the screens already gave */
function ftkFacts(e){
  var d=function(w){return Math.round(toDisplayWeight(w)*10)/10;},log=loadWorkoutLog().filter(function(w){return w.date<e.date;}),aims=ftkAims(e).map(function(o){return o.i;});
  return {name:e.name,minutes:+e.duration||0,hard_1_to_5:+e.hard||null,felt_1_to_5:+e.feel||null,note:e.note||'',distance_m:Math.round(fitMetres(e))||0,
    exercises:(e.exercises||[]).slice(0,20).map(function(x,i){
      var p=null,k,sw=ftkSwapped()[i],g=aims.indexOf(i)>=0&&!sw&&!ftkSharp()[i]?fsgGoal(x,e):null,S=function(L){return (L||[]).slice(0,12).map(function(s){return s.reps>0?{weight:d(s.weight||0),reps:s.reps}:{minutes:+s.mins||0,meters:+s.dist||0};});};
      for(k=log.length-1;k>=0&&!p;k--)(log[k].exercises||[]).forEach(function(y){if(!p&&y.name===x.name&&(y.sets||[]).length)p=y.sets;});
      return {i:i,name:exLabel(x.name),target_reps:+x.targetReps||0,counted_in:fitHold(x.name)?'seconds':'reps',sets:S(x.sets),last_time:p?S(p):null,next_time:g?{weight:d(g.w),reps:g.r}:null,swapped_next_time_for:sw?exLabel(sw):''};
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
  var v=window.visualViewport,b=document.querySelector('.wtk-in');if(!v||!b)return;
  var k=Math.round(innerHeight-v.height-v.offsetTop);b.style.setProperty('--wtk-kb',(k>80?k:0)+'px');
}
if(window.visualViewport)['resize','scroll'].forEach(function(n){visualViewport.addEventListener(n,ftkKb);});
