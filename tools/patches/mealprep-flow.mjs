/* mealprep-flow: the week planned step by step - the flow Asaf approved on 13 Dec (review page v9, "מאושר").
 * On top of mealprep-star-gram.mjs.
 *   1 a start screen with one button      2 which days (all off; a tap lights one; "הכל")
 *   3 which meals (the same)              4 follow the values? yes shows her target, no takes every number away
 *   5 for each chosen meal, one form for everyone: what she eats (one or more kinds, "+ עוד סוג" opens the
 *     approved meal sheet), when, how long it takes, when it is made. No quantities, no numbers.
 *   6 the week spread top to bottom, the kinds alternating; a recipe that serves more than one covers the
 *     same meal the next day as leftovers. For someone who follows values, a day whose values are all known
 *     may get ONE suggestion - short on protein: something to add; over the target: a swap - each refusable.
 *   then the values screen (if she follows them) and the shopping list, and "סיימתי" back to where she began.
 * Values come only from what is known: a recipe's or saved product's own values, or her own words once she
 * has logged a meal of that name in nutrition. The coach is no longer asked to price her words in advance.
 * Next week the same questions open with last week's answers already marked, and what she chose before is
 * offered again under "או מכאן" - the page fills in from use, with no questionnaire.
 * The "השבוע" tab leaves the bar (its route stays); the doors are יומי's invitation, a "לתפריט של השבוע" link
 * on today's menu card, and a card on the home screen on the planning day.
 * Run: node tools/patches/mealprep-flow.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const JS = String.raw`/* ── THE WEEK, STEP BY STEP (13 Dec, the flow Asaf approved) ──
   Days, meals, whether to follow the values, then one short form per meal,
   and the whole week spread top to bottom. Everything she answers is kept
   (o.last), so next week opens with it marked and "הבא" is enough. */
var _mpwFrom='today',_mpwPickFor='',_mpwLearn=null;
var MPW_ORDER=['breakfast','lunch','dinner','snack'];   // i18n-exempt: stored keys, in the order of the day
var MPW_TIMES={breakfast:['06:30','07:30','08:30'],lunch:['12:00','13:00','14:00'],dinner:['18:30','19:30','20:30'],snack:['10:30','16:00','21:00']};   // i18n-exempt: clock values
function mpwItemName(it){return it.src==='out'?_t('אוכלים בחוץ'):it.t;}
function mpwAskTitle(s){return s==='breakfast'?_t('איך נראית ארוחת הבוקר שלך?'):s==='lunch'?_t('איך נראית ארוחת הצהריים שלך?'):
  s==='dinner'?_t('איך נראית ארוחת הערב שלך?'):_t('איך נראה החטיף שלך?');}
function mpwHM(v){var m=String(v||'').match(/^(\d\d?):(\d\d)$/);return m?dpHM(+m[1],+m[2]):'';}
function mpwSame(a,b){return a.src===b.src&&(a.src==='out'||(a.src==='x'?String(a.t).trim().toLowerCase()===String(b.t).trim().toLowerCase():a.id===b.id));}
/* the days the last plan covered, from today on; else any day already written */
function mpwSpanDays(o){
  var days=mpwDays(),t=todayStr(),a=(o.span||[]).filter(function(d){return d>=t&&days.indexOf(d)>=0;});
  return a.length?a:days.filter(function(d){return mpwFilled(o,d);});
}
/* her own words have values only once she has logged a meal by that name */
function mpwLearned(text){
  if(!_mpwLearn||Date.now()-_mpwLearn.at>3000){var map={},i,j,m,k,dd;
    for(i=0;i<28;i++){dd=loadDay(dayShift(-i)).meals||[];
      for(j=dd.length-1;j>=0;j--){m=dd[j];if(!m||!m.name||!(m.kcal>0))continue;k=String(m.name).trim().toLowerCase();
        if(!map[k])map[k]={kcal:Math.round(m.kcal),p:mpwR1(m.p),c:mpwR1(m.c),f:mpwR1(m.f)};}}
    _mpwLearn={at:Date.now(),map:map};}
  return _mpwLearn.map[String(text||'').trim().toLowerCase()]||null;
}
function mpwWizStart(){
  var o=mpwLoad(),L=o.last||{},w={step:'days',q:0,days:[],meals:[],track:null,opts:{},at:{},mins:{},ahead:{}};
  if(L.dows)mpwDays().forEach(function(d){if(L.dows.indexOf(mpwDate(d).getDay())>=0)w.days.push(d);});
  if(L.meals)w.meals=L.meals.slice();
  if(L.track!=null)w.track=L.track;
  ['opts','at','mins','ahead'].forEach(function(k){if(L[k])w[k]=JSON.parse(JSON.stringify(L[k]));});
  o.wiz=w;mpwSave(o);_mpwView='week';renderWeekPlan();window.scrollTo(0,0);
}
function mpwWizSet(fn){var o=mpwLoad();if(!o.wiz)return;fn(o.wiz,o);mpwSave(o);renderWeekPlan();}
function mpwWizTog(k,v){mpwWizSet(function(w){var a=w[k],i=a.indexOf(v);if(i<0)a.push(v);else a.splice(i,1);});}
function mpwWizAll(k){mpwWizSet(function(w){var all=k==='days'?mpwDays():MPW_ORDER.slice();w[k]=w[k].length===all.length?[]:all;});}
function mpwWizMeals(w){return MPW_ORDER.filter(function(s){return w.meals.indexOf(s)>=0;});}
function mpwWizNext(){
  var o=mpwLoad(),w=o.wiz;if(!w)return;
  if(w.step==='days'){if(!w.days.length)return;w.step='meals';}
  else if(w.step==='meals'){if(!w.meals.length)return;w.step='track';}
  else if(w.step==='track'){if(w.track==null)return;w.step='meal';w.q=0;}
  else if(w.step==='meal'){if(w.q<mpwWizMeals(w).length-1)w.q++;else{mpwSave(o);return mpwSpread();}}
  mpwSave(o);renderWeekPlan();window.scrollTo(0,0);
}
function mpwWizBack(){
  var o=mpwLoad(),w=o.wiz;if(!w)return mpwExit();
  if(w.step==='days'){delete o.wiz;mpwSave(o);renderWeekPlan();return;}
  if(w.step==='meals')w.step='days';else if(w.step==='track')w.step='meals';
  else if(w.q>0)w.q--;else w.step='track';
  mpwSave(o);renderWeekPlan();window.scrollTo(0,0);
}
function mpwWizPick(s,i){mpwWizSet(function(w,o){var h=(o.hist||{})[s]||[],it=h[i];if(!it)return;
  w.opts[s]=w.opts[s]||[];if(!w.opts[s].some(function(x){return mpwSame(x,it);}))w.opts[s].push(JSON.parse(JSON.stringify(it)));});}
function mpwWizOut(s){mpwWizSet(function(w){w.opts[s]=w.opts[s]||[];if(!w.opts[s].some(function(x){return x.src==='out';}))w.opts[s].push({t:'out',src:'out'});});}
function mpwWizDrop(s,i){mpwWizSet(function(w){(w.opts[s]||[]).splice(i,1);});}
function mpwWizVal(k,s,v){mpwWizSet(function(w){w[k][s]=w[k][s]===v?(k==='at'?'':0):v;});}
function mpwWizTime(s,v){if(/^\d\d?:\d\d$/.test(v))mpwWizSet(function(w){w.at[s]=v;});}
function mpwWizAdd(s){var o=mpwLoad();_mpwPickFor=s;_mpwSlot=s;_mpwAll=false;_mpwDay=(o.wiz&&o.wiz.days[0])||todayStr();mpwSheet();}
function mpwWizRender(){
  var o=mpwLoad(),w=o.wiz,h='<div class="mpw mpw-wz"><button class="mpw-back" onclick="mpwWizBack()">&lsaquo; '+_t('חזרה')+'</button>',i,on,all;
  function row(on,label,small,fn){return '<button class="mpw-tg'+(on?' on':'')+'" role="switch" aria-checked="'+on+'" onclick="'+fn+'"><b>'+label+'</b>'+
    (small?'<small>'+small+'</small>':'')+'<i></i></button>';}
  function head(title,sub,k,allOn){return '<div class="mpw-wh"><div class="mpw-h1">'+title+'</div>'+
    (k?'<button class="mpw-allb'+(allOn?' on':'')+'" aria-pressed="'+allOn+'" onclick="mpwWizAll(\''+k+'\')">'+_t('הכל')+'</button>':'')+
    '</div><div class="mpw-h2">'+sub+'</div>';}
  function next(ok){return '<button class="mpw-done"'+(ok?'':' disabled')+' onclick="mpwWizNext()">'+_t('הבא')+'</button>';}
  if(w.step==='days'){var days=mpwDays();
    h+=head(_t('לכמה ימים לתכנן?'),_t('לחיצה על יום מוסיפה אותו.'),'days',w.days.length===days.length)+'<div class="mpw-tl">';
    for(i=0;i<days.length;i++){on=w.days.indexOf(days[i])>=0;
      h+=row(on,esc(dfmt(mpwDate(days[i]),{weekday:'long'})),(days[i]===todayStr()?_t('היום')+' · ':'')+esc(dfmt(mpwDate(days[i]),{day:'numeric',month:'numeric'})),
        'mpwWizTog(\'days\',\''+days[i]+'\')');}
    h+='</div><div class="mpw-cnt">'+_t('{n} ימים',{n:w.days.length})+'</div>'+next(w.days.length);}
  else if(w.step==='meals'){
    h+=head(_t('אילו ארוחות לתכנן?'),_t('לחיצה על ארוחה מוסיפה אותה.'),'meals',w.meals.length===MPW_ORDER.length)+'<div class="mpw-tl">';
    for(i=0;i<MPW_ORDER.length;i++)h+=row(w.meals.indexOf(MPW_ORDER[i])>=0,mpwSlotName(MPW_ORDER[i]),'','mpwWizTog(\'meals\',\''+MPW_ORDER[i]+'\')');
    h+='</div><div class="mpw-cnt">'+_t('{n} ארוחות',{n:w.meals.length})+' · '+_t('{n} ימים',{n:w.days.length})+'</div>'+next(w.meals.length);}
  else if(w.step==='track'){
    h+=head(_t('לעקוב אחרי הערכים התזונתיים?'),_t('ולראות מראש כמה אוכלים בכל יום.'))+'<div class="mpw-tl">'+
       row(w.track===1,_t('כן'),'','mpwWizSet(function(w){w.track=1})');
    if(w.track===1)h+='<div class="mpw-goal">'+(targetsAreGuessed()?_t('עוד אין יעד אישי. אפשר לקבוע אותו באזור התזונה.'):
        esc(_t('היעד שלך: {kcal} קק"ל · {p} חלבון',{kcal:TARGETS.kcal,p:nfmt(TARGETS.p)+' '+_t('גרם')})))+
       '<button onclick="switchTab(\'profile\')">'+(targetsAreGuessed()?_t('לקבוע יעד'):_t('לשנות באזור התזונה'))+' &rsaquo;</button></div>';
    h+=row(w.track===0,_t('לא, רק לתכנן'),'','mpwWizSet(function(w){w.track=0})')+'</div>'+
       '<div class="mpw-note">'+_t('הערכים מגיעים ממה שנרשם בפועל, וממתכונים ומוצרים ששמרת עם ערכים.')+'</div>'+next(w.track!=null);}
  else{var ms=mpwWizMeals(w);if(w.q>=ms.length)w.q=Math.max(0,ms.length-1);var s=ms[w.q],op=w.opts[s]||[],hist=((o.hist||{})[s]||[]),t;
    h+='<div class="mpw-dots" aria-hidden="true">';for(i=0;i<ms.length;i++)h+='<i'+(i<=w.q?' class="on"':'')+'></i>';h+='</div>';
    h+=head(mpwAskTitle(s),_t('אחת או כמה. הן יתחלפו לאורך הימים.'));
    if(op.length){h+='<div class="mpw-chips">';
      for(i=0;i<op.length;i++)h+='<span class="mpw-pk">'+esc(mpwItemName(op[i]))+'<button aria-label="'+esc(_t('להסיר'))+'" onclick="mpwWizDrop(\''+s+'\','+i+')">&times;</button></span>';
      h+='</div>';}
    h+='<button class="mpw-more" onclick="mpwWizAdd(\''+s+'\')"><i>+</i>'+_t('עוד סוג')+'</button>';
    var sug='';
    for(i=0;i<hist.length;i++)if(!op.some(function(x){return mpwSame(x,hist[i]);}))sug+='<button class="mpw-chip" onclick="mpwWizPick(\''+s+'\','+i+')">'+esc(mpwItemName(hist[i]))+'</button>';
    if(s!=='snack'&&s!=='breakfast'&&!op.some(function(x){return x.src==='out';}))sug+='<button class="mpw-chip" onclick="mpwWizOut(\''+s+'\')">'+_t('אוכלים בחוץ')+'</button>';
    if(sug)h+='<div class="mpw-lab">'+_t('או מכאן')+'</div><div class="mpw-chips">'+sug+'</div>';
    h+='<div class="mpw-lab">'+_t('מתי אוכלים?')+'</div><div class="mpw-chips">';
    var times=MPW_TIMES[s],at=w.at[s]||'';
    for(i=0;i<times.length;i++)h+='<button class="mpw-chip'+(at===times[i]?' on':'')+'" onclick="mpwWizVal(\'at\',\''+s+'\',\''+times[i]+'\')">'+mpwHM(times[i])+'</button>';
    h+='<label class="mpw-chip mpw-tm'+(at&&times.indexOf(at)<0?' on':'')+'">'+(at&&times.indexOf(at)<0?mpwHM(at):_t('אחר'))+
       '<input type="time" value="'+esc(at)+'" onchange="mpwWizTime(\''+s+'\',this.value)"></label></div>';
    h+='<div class="mpw-lab">'+_t('כמה זמן להכין?')+'</div><div class="mpw-chips">';
    [5,15,30].forEach(function(n){h+='<button class="mpw-chip'+(w.mins[s]===n?' on':'')+'" onclick="mpwWizVal(\'mins\',\''+s+'\','+n+')">'+
      (n===30?_t('חצי שעה ומעלה'):_t('{n} דק׳',{n:n}))+'</button>';});
    h+='</div><div class="mpw-lab">'+_t('מתי מכינים?')+'</div><div class="mpw-chips">'+
       '<button class="mpw-chip'+(w.ahead[s]===2?' on':'')+'" onclick="mpwWizVal(\'ahead\',\''+s+'\',2)">'+_t('באותו יום')+'</button>'+
       '<button class="mpw-chip'+(w.ahead[s]===1?' on':'')+'" onclick="mpwWizVal(\'ahead\',\''+s+'\',1)">'+_t('ערב לפני')+'</button></div>';
    h+=next(true);
    if(!op.length)h+='<button class="mpw-link" onclick="mpwWizNext()">'+_t('לדלג')+'</button>';}
  document.getElementById('content').innerHTML=h+'</div>';
}
/* the kinds she gave, alternating over the days she chose. A recipe that
   serves more than one is cooked once and eaten again the next day */
function mpwSpread(){
  var o=mpwLoad(),w=o.wiz;if(!w)return;
  var days=w.days.slice().sort(),ms=mpwWizMeals(w),i,j,s,list,d,it,n,carry;
  for(i=0;i<days.length;i++){d=days[i];o.days[d]=o.days[d]||{};
    for(j=0;j<MPW_SLOTS.length;j++)if(ms.indexOf(MPW_SLOTS[j])<0)delete o.days[d][MPW_SLOTS[j]];}
  for(j=0;j<ms.length;j++){s=ms[j];list=w.opts[s]||[];n=0;carry=null;
    for(i=0;i<days.length;i++){d=days[i];
      if(!list.length){delete o.days[d][s];continue;}
      if(carry){it=carry;carry=null;}
      else{it=JSON.parse(JSON.stringify(list[n%list.length]));n++;delete it.left;
        var r=it.src==='r'&&list.length>1&&rbxFind(it.id);
        if(r&&(r.serves||1)>=2&&i+1<days.length&&Math.round((mpwDate(days[i+1])-mpwDate(d))/864e5)===1){carry=JSON.parse(JSON.stringify(it));carry.left=1;}}
      it.prep=w.ahead[s]===1?1:0;if(w.at[s])it.at=w.at[s];else delete it.at;if(w.mins[s])it.mins=w.mins[s];else delete it.mins;
      o.days[d][s]=it;}
    o.prep[s]=w.ahead[s]===1?1:0;
    /* what she chose is offered again next time, newest first */
    o.hist=o.hist||{};var hs=o.hist[s]||[];
    list.forEach(function(x){if(x.src==='out')return;hs=hs.filter(function(y){return !mpwSame(x,y);});hs.unshift({t:x.t,src:x.src,id:x.id});});
    o.hist[s]=hs.slice(0,8);}
  o.track=w.track;o.span=days;o.sugNo={};
  o.last={dows:days.map(function(x){return mpwDate(x).getDay();}),meals:w.meals.slice(),track:w.track,opts:w.opts,at:w.at,mins:w.mins,ahead:w.ahead};
  delete o.wiz;mpwSave(o);_mpwView='week';renderWeekPlan();window.scrollTo(0,0);
}
function mpwStartRender(){
  var h='<div class="mpw mpw-st0">'+(_mpwFrom==='home'?'<button class="mpw-back" onclick="mpwExit()">&lsaquo; '+_t('חזרה')+'</button>':'')+
    '<span class="mpw-bowl" style="--bowl:url('+liveBase()+'assets/mp/bowl.webp)" aria-hidden="true"></span>'+
    '<div class="mpw-h1">'+_t('האוכל של השבוע')+'</div><div class="mpw-h2">'+_t('כמה דקות עכשיו, ואחר כך כל השבוע יודעים מה אוכלים ומה קונים.')+'</div>'+
    '<button class="mpw-done" onclick="mpwWizStart()">'+_t('להתחיל')+'</button></div>';
  document.getElementById('content').innerHTML=h;
}
/* what is already known about a dish: a recipe's or a saved product's values */
function mpwKnown(o){
  var a=[];
  loadRecipes().forEach(function(r){if(!r||!r.title)return;var it={t:r.title,src:'r',id:r.id},v=mpwVals(it,o);if(v)a.push({it:it,v:v});});
  myProdLoad().forEach(function(p){var it={t:p.name,src:'p',id:p.id},v=mpwVals(it,o);if(v)a.push({it:it,v:v});});
  return a;
}
/* one suggestion at most per day, only for a day whose values are all known */
function mpwSugHTML(o,d,dv){
  if(!mpwTracks()||!dv.n||dv.miss)return '';
  var no=o.sugNo||{},x=o.days[d]||{},TT={kcal:TARGETS.kcal,p:TARGETS.p},day=dfmt(mpwDate(d),{weekday:'long'}),K=null,i,k,best=null;
  function inDay(it){for(var s in x)if(x[s]&&mpwSame(x[s],it))return true;return false;}
  if(dv.t.p<TT.p*0.8&&!x.snack&&!no[d+':p']){K=mpwKnown(o);
    /* something light: the most protein for its calories, never a main dish as a "snack" */
    for(i=0;i<K.length;i++)if(K[i].v.p>=8&&K[i].v.kcal<=350&&(!best||K[i].v.p/K[i].v.kcal>best.v.p/best.v.kcal))best=K[i];
    if(best)return '<div class="mpw-gap mpw-sug"><b>'+esc(_t('ב{day} חסרים כ-{g} חלבון.',{day:day,g:nfmt(Math.round(TT.p-dv.t.p))+' '+_t('גרם')}))+'</b>'+
      '<span>'+esc(_t('אפשר להוסיף {x} כחטיף.',{x:best.it.t}))+'</span><div class="mpw-sgb">'+
      '<button class="mpw-go" onclick="mpwSugDo(\''+d+'\',\'snack\',\''+best.it.src+'\',\''+best.it.id+'\')">'+_t('להוסיף')+'</button>'+
      '<button class="mpw-later" onclick="mpwSugNo(\''+d+':p\')">'+_t('לא תודה')+'</button></div></div>';}
  var over=Math.round(dv.t.kcal-TT.kcal);
  if(over>TT.kcal*0.1&&!no[d+':k']){var top=null,v;K=K||mpwKnown(o);
    for(k in x){if(!x[k]||!x[k].t)continue;v=mpwVals(x[k],o);if(v&&(!top||v.kcal>top.v.kcal))top={s:k,it:x[k],v:v};}
    if(top)for(i=0;i<K.length;i++){var c=K[i];if(inDay(c.it)||c.v.kcal>=top.v.kcal-over*0.5)continue;
      if(!best||Math.abs(c.v.kcal-(top.v.kcal-over))<Math.abs(best.v.kcal-(top.v.kcal-over)))best=c;}
    if(top&&best)return '<div class="mpw-gap mpw-sug"><b>'+esc(_t('{day} יוצא {n} קק"ל מעל היעד.',{day:day,n:over}))+'</b>'+
      '<span>'+esc(_t('{x} במקום {y} יקרב אותו ליעד.',{x:best.it.t,y:mpwItemName(top.it)}))+'</span><div class="mpw-sgb">'+
      '<button class="mpw-go" onclick="mpwSugDo(\''+d+'\',\''+top.s+'\',\''+best.it.src+'\',\''+best.it.id+'\')">'+_t('להחליף')+'</button>'+
      '<button class="mpw-later" onclick="mpwSugNo(\''+d+':k\')">'+_t('להשאיר')+'</button></div></div>';}
  return '';
}
function mpwSugDo(d,s,src,id){
  var o=mpwLoad(),name=src==='r'?((rbxFind(id)||{}).title):((mpwProd(id)||{}).name);if(!name)return;
  o.days[d]=o.days[d]||{};var was=o.days[d][s];
  o.days[d][s]={t:name,src:src,id:id,prep:was&&was.prep?1:0};if(was&&was.at)o.days[d][s].at=was.at;
  mpwSave(o);renderWeekPlan();
}
function mpwSugNo(k){var o=mpwLoad();o.sugNo=o.sugNo||{};o.sugNo[k]=1;mpwSave(o);renderWeekPlan();}
function mpwOpenDay(d,s){_mpwDay=d;_mpwSlot=s;_mpwAll=false;_mpwPickFor='';mpwSheet();}
function mpwSpreadRender(){
  var o=mpwLoad(),days=mpwSpanDays(o),tr=mpwTracks(),ms=(o.last&&o.last.meals)||[],h='',i,j,d,x,s,it,dv;
  /* the meals she chose, on every day; anything else only on the day it was added to */
  function rows(x){return MPW_ORDER.filter(function(k){return ms.indexOf(k)>=0||(x[k]&&x[k].t);});}
  h+='<div class="mpw"><button class="mpw-back" onclick="mpwExit()">&lsaquo; '+_t('חזרה')+'</button>';
  h+='<div class="mpw-h1">'+_t('השבוע שלך')+'</div><div class="mpw-h2">'+_t('{n} ימים',{n:days.length})+' · '+_t('{n} ארוחות',{n:ms.length})+'</div>';
  for(i=0;i<days.length;i++){d=days[i];x=o.days[d]||{};dv=mpwDayVals(o,d);
    h+='<div class="mpw-card mpw-dy"><div class="mpw-dyh"><b>'+esc(dfmt(mpwDate(d),{weekday:'long'}))+'</b><small>'+
       (d===todayStr()?_t('היום')+' · ':'')+esc(dfmt(mpwDate(d),{day:'numeric',month:'numeric'}))+
       (tr&&dv.n&&!dv.miss?' · '+_t('{n} קק"ל',{n:dv.t.kcal}):'')+'</small></div>';
    var shown=rows(x);
    for(j=0;j<shown.length;j++){s=shown[j];it=x[s];
      h+='<button class="mpw-row" onclick="mpwOpenDay(\''+d+'\',\''+s+'\')"><span class="mpw-k">'+mpwSlotName(s)+'</span>'+
         (it&&it.t?'<b class="mpw-n">'+esc(mpwItemName(it))+'</b>'+(it.left?'<span class="mpw-prep">'+_t('שאריות')+'</span>':it.prep?'<span class="mpw-prep">'+_t('מוכן מראש')+'</span>':'')
                 :'<span class="mpw-add">'+_t('להוסיף')+'<i>+</i></span>')+'</button>';}
    h+='</div>'+mpwSugHTML(o,d,dv);}
  h+='<button class="mpw-done" onclick="mpwDone()">'+(tr&&!o.noValues?_t('הבא'):_t('לרשימת הקניות'))+'</button>';
  h+='<button class="mpw-link" style="margin-top:12px" onclick="mpwWizStart()">'+_t('לתכנן מחדש')+'</button>';
  var pd=o.planDay==null?0:+o.planDay,opts='';
  for(i=0;i<7;i++)opts+='<option value="'+i+'"'+(i===pd?' selected':'')+'>'+esc(dfmt(new Date(2024,0,7+i,12),{weekday:'long'}))+'</option>';
  h+='<label class="mpw-pday">'+_t('יום התכנון')+'<select onchange="mpwPlanDay(this.value)">'+opts+'</select></label>';
  if(o.noValues&&tr)h+='<button class="mpw-link" onclick="mpwNoValues(0)">'+_t('להציג שוב את הערכים מראש')+'</button>';
  document.getElementById('content').innerHTML=h+'</div>';
}
/* back to where the planning began: יומי, or the home screen */
function mpwExit(){
  _mpwView='week';_mpwEd=-1;_mpwAdd=false;
  if(_mpwFrom==='home'){_mpwFrom='today';curTab='today';goHome();return;}
  switchTab('today');
}
/* on the planning day, the home screen asks too - for someone who plans her
   time around meals and never opens nutrition */
function mpwHomePaint(){
  var el=document.getElementById('home-mpw');if(!el)return;
  var o=mpwLoad(),pd=o.planDay==null?0:+o.planDay,days=mpwDays(),n=0,i,t=todayStr();
  for(i=0;i<days.length;i++)n+=mpwFilled(o,days[i]);
  if(appNow().getDay()!==pd||o.skip===t||n>=7||(typeof areaShown==='function'&&!areaShown('nutrition'))){el.innerHTML='';return;}
  el.innerHTML='<div class="hwo mpw-hc"><small>'+esc(_t('{day}, יום התכנון שלך',{day:dfmt(mpwDate(t),{weekday:'long'})}))+'</small>'+
    '<div class="hwo-q">'+_t('האוכל של השבוע')+'</div><p>'+_t('לתכנן מה אוכלים, ולקבל רשימת קניות.')+'</p>'+
    '<div class="hwo-b"><button onclick="mpwFromHome()">'+_t('להתחיל')+'</button><button onclick="mpwHomeSkip()">'+_t('לא השבוע')+'</button></div></div>';
}
function mpwFromHome(){enterModule('nutrition');_mpwFrom='home';switchTab('week');}
function mpwHomeSkip(){var o=mpwLoad();o.skip=todayStr();mpwSave(o);mpwHomePaint();}
`;

const CSS = String.raw`/* the week, step by step (13 Dec, flow v9): rows that light when chosen, the comp's own toggle */
html body.mod-nutrition .mpw-wh{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
html body.mod-nutrition .mpw-allb{flex:none;margin-top:2px;border:none;border-radius:14px;padding:8px 16px;cursor:pointer;font-family:inherit;font-size:14px;font-weight:800;
  color:var(--nu-muted);background:var(--nu-ground);box-shadow:-3px -3px 7px var(--nu-lit),3px 4px 9px var(--nu-shade-soft)}
html body.mod-nutrition .mpw-allb.on{color:var(--nu-ink);box-shadow:inset 2px 3px 6px var(--nu-shade-soft),inset -2px -2px 5px var(--nu-lit),0 6px 10px -7px rgba(240,169,46,.9)}
html body.mod-nutrition .mpw-tl{display:flex;flex-direction:column;gap:10px;margin:0 0 10px}
html body.mod-nutrition .mpw-tg{display:flex;align-items:center;gap:12px;width:100%;min-height:54px;padding:10px 18px;border:none;border-radius:18px;cursor:pointer;
  font-family:inherit;text-align:start;color:var(--nu-muted);background:var(--nu-ground);
  box-shadow:inset 2px 3px 7px var(--nu-shade-soft),inset -2px -2px 6px var(--nu-lit)}
html body.mod-nutrition .mpw-tg b{flex:1;min-width:0;font-size:16.5px;font-weight:800}
html body.mod-nutrition .mpw-tg small{flex:none;font-size:13px;font-weight:600}
html body.mod-nutrition .mpw-tg i{flex:none;width:20px;height:20px;border-radius:50%;background:var(--nu-ground);
  box-shadow:inset 2px 2px 5px var(--nu-shade),inset -2px -2px 4px var(--nu-lit)}
html body.mod-nutrition .mpw-tg.on{color:var(--nu-ink);box-shadow:-4px -4px 9px var(--nu-lit),5px 6px 13px var(--nu-shade-soft)}
html body.mod-nutrition .mpw-tg.on i{background:radial-gradient(circle,#ffd27a 0,#f0a92e 45%,rgba(240,169,46,.15) 72%);box-shadow:0 0 9px 2px rgba(240,169,46,.5)}
html body.mod-nutrition .mpw-goal{margin:-4px 6px 2px;font-size:13.5px;font-weight:600;color:var(--nu-muted);line-height:1.5}
html body.mod-nutrition .mpw-goal button{display:block;border:none;background:none;padding:4px 0 0;cursor:pointer;font-family:inherit;font-size:13.5px;font-weight:800;color:#7d5a14}
html body.mod-nutrition .mpw-cnt{text-align:center;font-size:13.5px;font-weight:700;color:var(--nu-muted);margin:4px 0 14px}
html body.mod-nutrition .mpw-done[disabled]{opacity:.45;cursor:default}
html body.mod-nutrition .mpw-dots{display:flex;justify-content:center;gap:6px;margin:0 0 12px}
html body.mod-nutrition .mpw-dots i{width:20px;height:4px;border-radius:2px;background:var(--nu-shade-soft)}
html body.mod-nutrition .mpw-dots i.on{background:#f0a92e;box-shadow:0 0 6px rgba(240,169,46,.55)}
html body.mod-nutrition .mpw-chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}
html body.mod-nutrition .mpw-chip{position:relative;border:none;border-radius:99px;padding:9px 15px;cursor:pointer;font-family:inherit;font-size:14px;font-weight:700;
  color:var(--nu-muted);background:var(--nu-ground);box-shadow:-3px -3px 7px var(--nu-lit),3px 4px 9px var(--nu-shade-soft)}
html body.mod-nutrition .mpw-chip.on{color:var(--nu-ink);font-weight:800;box-shadow:inset 2px 3px 6px var(--nu-shade-soft),inset -2px -2px 5px var(--nu-lit),0 6px 10px -7px rgba(240,169,46,.9)}
html body.mod-nutrition .mpw-tm input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
html body.mod-nutrition .mpw-pk{display:inline-flex;align-items:center;gap:4px;padding-block:6px;padding-inline:14px 6px;border-radius:99px;font-size:15px;font-weight:800;color:var(--nu-ink);
  background:var(--nu-ground);box-shadow:-3px -3px 7px var(--nu-lit),3px 4px 9px var(--nu-shade-soft),0 6px 10px -7px rgba(240,169,46,.9)}
html body.mod-nutrition .mpw-pk button{border:none;background:none;width:28px;height:28px;padding:0;cursor:pointer;font-family:inherit;font-size:18px;color:var(--nu-muted)}
html body.mod-nutrition .mpw-more{display:flex;align-items:center;gap:10px;width:100%;margin:0 0 16px;padding:14px 16px;border:none;border-radius:18px;cursor:pointer;
  font-family:inherit;font-size:15px;font-weight:700;color:var(--nu-muted);text-align:start;background:var(--nu-ground);
  box-shadow:inset 2px 3px 7px var(--nu-shade-soft),inset -2px -2px 6px var(--nu-lit)}
html body.mod-nutrition .mpw-more i{font-style:normal;font-size:19px;font-weight:700;color:var(--nu-ink)}
html body.mod-nutrition .mpw-st0{text-align:center;padding-top:6px}
html body.mod-nutrition .mpw-st0 .mpw-back{display:flex}
html body.mod-nutrition .mpw-st0 .mpw-h2{margin:8px 18px 26px;line-height:1.5}
html body.mod-nutrition .mpw-dy{padding-bottom:4px}
html body.mod-nutrition .mpw-dyh{display:flex;align-items:baseline;justify-content:space-between;gap:10px;padding:14px 0 2px}
html body.mod-nutrition .mpw-dyh b{font-size:18px;font-weight:800;color:var(--nu-ink)}
html body.mod-nutrition .mpw-dyh small{font-size:13px;font-weight:600;color:var(--nu-muted);unicode-bidi:plaintext}
html body.mod-nutrition .mpw-dy .mpw-dyh+.mpw-row{border-top:none}
html body.mod-nutrition .mpw-sug{margin-top:-4px}
html body.mod-nutrition .mpw-sgb{display:flex;align-items:center;gap:14px;margin-top:12px}
html body.mod-nutrition .mpw-thh{display:flex;align-items:baseline;justify-content:space-between;gap:10px}
html body.mod-nutrition .mpw-thh button{flex:none;border:none;background:none;padding:12px 0 6px;cursor:pointer;font-family:inherit;font-size:13.5px;font-weight:800;color:#7d5a14}
.mpw-hc small{display:block;font-size:12.5px;font-weight:700;color:var(--nu-muted,#6d675e);margin-bottom:2px}
.mpw-hc .hwo-q{font-size:17px;font-weight:800;margin-bottom:4px}
.mpw-hc p{margin:0 0 12px;font-size:13.5px;font-weight:600;color:var(--nu-muted,#6d675e);line-height:1.5}
`;

const PAIRS = [
  // the tab leaves the bar; its route stays for the doors that lead to it
  [`<button class="tab" id="tab-week" data-t="השבוע" onclick="switchTab('week')">השבוע</button>`,
   `<button class="tab" id="tab-week" data-t="השבוע" onclick="switchTab('week')" hidden>השבוע</button>`],
  ["  if(de)de.textContent=onWeek?_t('השבוע שלך'):(!onProfile&&curDate===todayStr())?''+_t('היום')+'':'';\n" +
   "  if(te)te.textContent=onProfile?''+_t('פרטים אישיים')+'':onWeek?_t('יום אחד בכל פעם'):fmtDate(curDate);\n",
   "  if(de)de.textContent=onWeek?'':(!onProfile&&curDate===todayStr())?''+_t('היום')+'':'';\n" +
   "  if(te)te.textContent=onProfile?''+_t('פרטים אישיים')+'':onWeek?_t('האוכל של השבוע'):fmtDate(curDate);\n"],
  ["  '{n} ימים':{one:'יום',two:'יומיים',other:'{n} ימים'},\n",
   "  '{n} ימים':{one:'יום',two:'יומיים',other:'{n} ימים'},\n  '{n} ארוחות':{one:'ארוחה אחת',two:'שתי ארוחות',other:'{n} ארוחות'},\n"],
  // a "track" answer is hers now; before she gives one, a target she set herself still means yes
  ["function mpwTracks(){return !targetsAreGuessed();}\n",
   "function mpwTracks(){var o=mpwLoad();return o.track!=null?!!o.track:!targetsAreGuessed();}\n"],
  // her own words: values only from a meal she actually logged by that name
  ["  if(it.src==='x'){o=o||mpwLoad();var e=o.est[String(it.t).trim().toLowerCase()];if(e&&e.kcal)return e;}\n",
   "  if(it.src==='x')return mpwLearned(it.t);\n"],
  ["  if(item.src==='x')mpwEstimate(item.t);\n  mpwClose();renderWeekPlan();\n",
   "  mpwClose();renderWeekPlan();\n"],
  // a day's values leave out a meal eaten out
  ["  for(i=0;i<MPW_SLOTS.length;i++){it=x[MPW_SLOTS[i]];if(!it||!it.t)continue;n++;v=mpwVals(it,o);\n",
   "  for(i=0;i<MPW_SLOTS.length;i++){it=x[MPW_SLOTS[i]];if(!it||!it.t||it.src==='out')continue;n++;v=mpwVals(it,o);\n"],
  ["      if(it.src==='r')rc[it.id]=(rc[it.id]||0)+1;\n",
   "      if(it.src==='out')continue;\n      if(it.src==='r')rc[it.id]=(rc[it.id]||0)+1;\n"],
  // the week view is now: the steps, the spread week, or the start
  ["  var o=mpwLoad(),days=mpwDays(),x,h='',i,d,k,it;\n  if(days.indexOf(_mpwDay)<0)_mpwDay=days[0];\n  x=o.days[_mpwDay]||{};\n  h+='<div class=\"mpw\"><div class=\"mpw-days\" role=\"tablist\">';\n",
   "  var o=mpwLoad();\n  if(o.wiz)return mpwWizRender();\n  if(mpwSpanDays(o).length)return mpwSpreadRender();\n  return mpwStartRender();\n}\nfunction mpwWeekOld(){\n  var o=mpwLoad(),days=mpwDays(),x,h='',i,d,k,it;\n  if(days.indexOf(_mpwDay)<0)_mpwDay=days[0];\n  x=o.days[_mpwDay]||{};\n  h+='<div class=\"mpw\"><div class=\"mpw-days\" role=\"tablist\">';\n"],
  ["function mpwPlanDay(v){var o=mpwLoad();o.planDay=Math.max(0,Math.min(6,parseInt(v,10)||0));mpwSave(o);}\n",
   "function mpwPlanDay(v){var o=mpwLoad();o.planDay=Math.max(0,Math.min(6,parseInt(v,10)||0));mpwSave(o);}\n" + JS],
  // "לכל השבוע" in the meal sheet means the days the plan covers
  ["function mpwTargets(){return _mpwAll?mpwDays():[_mpwDay];}\n",
   "function mpwTargets(){if(!_mpwAll)return [_mpwDay];var s=mpwSpanDays(mpwLoad());return s.length?s:mpwDays();}\n"],
  // the sheet, opened from a step, adds a kind to that meal and nothing else
  ["function mpwPut(item){\n  var o=mpwLoad(),ds=mpwTargets(),i;\n",
   "function mpwPut(item){\n  var o=mpwLoad(),ds=mpwTargets(),i;\n" +
   "  if(_mpwPickFor&&o.wiz){var s=_mpwPickFor,L=o.wiz.opts[s]=o.wiz.opts[s]||[],x={t:item.t,src:item.src,id:item.id};_mpwPickFor='';\n" +
   "    if(!L.some(function(y){return mpwSame(x,y);}))L.push(x);mpwSave(o);mpwClose();renderWeekPlan();return;}\n"],
  ["function mpwOpen(slot){_mpwSlot=slot;_mpwAll=false;mpwSheet();}\n",
   "function mpwOpen(slot){_mpwSlot=slot;_mpwAll=false;_mpwPickFor='';mpwSheet();}\n"],
  ["  var o=mpwLoad(),it=(o.days[_mpwDay]||{})[_mpwSlot],prep=it?!!it.prep:!!o.prep[_mpwSlot],h='',i,r,p;\n" +
   "  h+='<div class=\"mpw-sh-h\"><b>'+esc(_t('{meal}, {day}',{meal:mpwSlotName(_mpwSlot),day:mpwDayName(_mpwDay)}))+'</b>'+\n" +
   "     '<button class=\"rbx-x\" onclick=\"mpwClose()\" aria-label=\"'+esc(_t('סגור'))+'\">'+RCP_I.x+'</button></div>';\n" +
   "  h+='<div class=\"mpw-seg\" role=\"radiogroup\">'+\n",
   "  var o=mpwLoad(),pk=!!(_mpwPickFor&&o.wiz),it=pk?null:(o.days[_mpwDay]||{})[_mpwSlot],prep=it?!!it.prep:!!o.prep[_mpwSlot],h='',i,r,p;\n" +
   "  h+='<div class=\"mpw-sh-h\"><b>'+esc(pk?mpwSlotName(_mpwSlot):_t('{meal}, {day}',{meal:mpwSlotName(_mpwSlot),day:mpwDayName(_mpwDay)}))+'</b>'+\n" +
   "     '<button class=\"rbx-x\" onclick=\"mpwClose()\" aria-label=\"'+esc(_t('סגור'))+'\">'+RCP_I.x+'</button></div>';\n" +
   "  if(!pk)h+='<div class=\"mpw-seg\" role=\"radiogroup\">'+\n"],
  ["  h+='<div class=\"mpw-foot\"><button class=\"mpw-all'+(_mpwAll?' on':'')+'\"",
   "  if(!pk)h+='<div class=\"mpw-foot\"><button class=\"mpw-all'+(_mpwAll?' on':'')+'\""],
  // today's menu card: a way to the whole week; a meal eaten out has nothing to log
  ["  for(i=0;i<MPW_SLOTS.length;i++){k=MPW_SLOTS[i];it=x[k];if(!it||!it.t)continue;v=mpwVals(it,o);\n",
   "  for(i=0;i<MPW_SLOTS.length;i++){k=MPW_SLOTS[i];it=x[k];if(!it||!it.t||it.src==='out')continue;v=mpwVals(it,o);\n"],
  ["  return rows?'<div class=\"mpw-today\"><div class=\"mpw-th\">'+_t('מהתפריט שלך, להיום')+'</div>'+rows+'</div>':'';\n",
   "  return rows?'<div class=\"mpw-today\"><div class=\"mpw-thh\"><div class=\"mpw-th\">'+_t('מהתפריט שלך, להיום')+'</div>'+\n" +
   "    '<button onclick=\"_mpwFrom=\\'today\\';switchTab(\\'week\\')\">'+_t('לתפריט של השבוע')+' &rsaquo;</button></div>'+rows+'</div>':'';\n"],
  ["    '<div><button class=\"mpw-go\" onclick=\"switchTab(\\'week\\')\">'+_t('בוא נתחיל')+'</button>'+\n",
   "    '<div><button class=\"mpw-go\" onclick=\"_mpwFrom=\\'today\\';switchTab(\\'week\\')\">'+_t('בוא נתחיל')+'</button>'+\n"],
  // "סיימתי" goes back to where she began
  ["  _mpwView='week';_mpwEd=-1;_mpwAdd=false;\n  var o=mpwLoad();o.skip=todayStr();mpwSave(o);   // she planned: the day stops asking\n  switchTab('today');window.scrollTo(0,0);\n",
   "  var o=mpwLoad();o.skip=todayStr();mpwSave(o);   // she planned: the day stops asking\n  mpwExit();window.scrollTo(0,0);\n"],
  // the shopping list and the values screen step back to the spread week, not to a tab
  ["  h+='<div class=\"mpw\"><button class=\"mpw-back\" onclick=\"_mpwView=\\'week\\';renderWeekPlan()\">&lsaquo; '+_t('השבוע')+'</button>';\n  h+='<div class=\"mpw-h1\">'+_t('כמה תאכל')+'</div>",
   "  h+='<div class=\"mpw\"><button class=\"mpw-back\" onclick=\"_mpwView=\\'week\\';renderWeekPlan()\">&lsaquo; '+_t('השבוע שלך')+'</button>';\n  h+='<div class=\"mpw-h1\">'+_t('כמה תאכל')+'</div>"],
  ["  h+='<div class=\"mpw\"><button class=\"mpw-back\" onclick=\"_mpwView=\\'week\\';renderWeekPlan()\">&lsaquo; '+_t('השבוע')+'</button>';\n  h+='<div class=\"mpw-shh\">",
   "  h+='<div class=\"mpw\"><button class=\"mpw-back\" onclick=\"_mpwView=\\'week\\';renderWeekPlan()\">&lsaquo; '+_t('השבוע שלך')+'</button>';\n  h+='<div class=\"mpw-shh\">"],
  // the home card
  ["    '<div id=\"home-wo\" class=\"hwo-wrap\"></div>'+\n",
   "    '<div id=\"home-wo\" class=\"hwo-wrap\"></div>'+\n    '<div id=\"home-mpw\" class=\"hwo-wrap\"></div>'+\n"],
  ["  try{homeWoPaint();}catch(e){}\n  var el=document.getElementById('home-today');\n",
   "  try{homeWoPaint();}catch(e){}\n  try{mpwHomePaint();}catch(e){}\n  var el=document.getElementById('home-today');\n"],
  ["html body.mod-nutrition .mpw-later{flex:none;border:none;background:none;padding:8px 4px;cursor:pointer;font-family:inherit;font-size:14px;font-weight:700;color:var(--nu-muted)}\n",
   "html body.mod-nutrition .mpw-later{flex:none;border:none;background:none;padding:8px 4px;cursor:pointer;font-family:inherit;font-size:14px;font-weight:700;color:var(--nu-muted)}\n" + CSS],
];

let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of PAIRS) {
  const from = rev ? b : a, to = rev ? a : b;
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor count', n, JSON.stringify(from.slice(0, 90))); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log(rev ? 'reversed' : 'applied', PAIRS.length);
