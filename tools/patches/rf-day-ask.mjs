// rf-day-ask.mjs [--reverse] - the evening opens with one question born from the day itself (Asaf, 27 Dec, the plan for
// a paid app: "תתחיל לעבוד על זה"). Built on the phone from what was logged; no AI and no request leaves it. A day with
// nothing in it asks the same four as before. Words: tools/lang-rf-day-ask.mjs. Check: tools/test-rf-day-ask.mjs
import fs from 'fs';
const F='dev/index.html',rev=process.argv.includes('--reverse');
const FN=`/* ── THE DAY'S OWN QUESTION ──
   One question a night that could only be asked about this day: a call, a plan, a workout, a note, a meal. It is made on
   the phone from what is already there. The kind and the facts are stored in the day (dayAskQ), never the sentence, so an
   old day reads in the language of whoever opens it - and once shown, the question stays the one that was asked.
   A plan with people in it is left out: "איך היה עם" on the evening's home already asks that. */
function rfDayAskFind(d){
  var out=[],i,P=loadPeople(),t,m,cut=function(s){s=String(s||'').replace(/\\s+/g,' ').trim();return s.length>60?s.slice(0,59).trim()+'…':s;};
  if(d===todayStr())for(i=0;i<P.length;i++)if(P[i].name&&pplBdayToday(P[i])){out.push({k:'bday',name:P[i].name});break;}
  m=rfmLoad(d).filter(function(x){return x&&String(x.w||'').trim();});
  if(m.length)out.push({k:'note',what:cut(m[m.length-1].w)});
  for(i=0;i<P.length;i++)if(P[i].name&&P[i].lastVia&&P[i].lastVia.k==='tel'&&P[i].lastVia.day===d){out.push({k:'call',name:P[i].name});break;}
  /* the latest thing that had an hour and whose hour has passed; one put on this very day before a weekly one */
  var now=new Date(),nm=now.getHours()*60+now.getMinutes(),best=null,bs=-1,s;
  if(now.getHours()<DAY_ENDS_AT)nm+=24*60;
  dpAll(d).forEach(function(x){
    if(x.hour===null||!String(x.w||'').trim()||x.pid||ppnOkOf(x).length)return;
    t=x.hour*60+(x.min||0);if(x.hour<DAY_ENDS_AT)t+=24*60;
    if(d===todayStr()&&t>nm)return;
    s=t+(x.src==='week'?0:1e4);if(s>bs){bs=s;best=x;}
  });
  if(best)out.push({k:'plan',what:cut(best.w)});
  var w=workoutsOn(d);if(w.length&&w[w.length-1].name)out.push({k:'fit',what:cut(w[w.length-1].name)});
  /* steps count only against the person's own days, and only when there are enough of them to know */
  var st=stepsOf(d),sum=0,n=0,v;
  for(i=1;i<=14;i++){v=stepsOf(dayShift(-i,new Date(d+'T12:00:00')));if(v>0){sum+=v;n++;}}
  if(n>=4&&st>=5000&&st>=sum/n*1.4)out.push({k:'steps',n:st});
  var ms=(loadDay(d).meals||[]).filter(function(x){return x&&x.name&&x.kind!=='snack'&&x.kind!=='drink';});
  if(ms.length)out.push({k:'meal',what:cut(String(ms[ms.length-1].name).replace(/\\s*\\([^)]*\\)\\s*$/,''))});
  return out.filter(function(x){return x.what||x.name||x.n;});
}
function rfDayAskPick(d){
  var r=loadSummary(d);
  if(r&&r.dayAskQ)return r.dayAskQ;
  /* an evening already under way keeps the questions it started with */
  if(r&&(r.done||r.lastStep>0||r.lastStage===2))return null;
  var a=rfDayAskFind(d),y=loadSummary(dayShift(-1,new Date(d+'T12:00:00'))),k=y&&y.dayAskQ&&y.dayAskQ.k,i;
  for(i=0;i<a.length;i++)if(a[i].k!==k||a[i].k==='bday')return a[i];
  return a[0]||null;
}
function rfDayAskText(q){
  if(!q)return '';
  var v={name:esc(q.name||''),what:esc(q.what||''),n:q.n||0};
  if(q.k==='bday')return _t('היום יום ההולדת של {name}. איזה זיכרון משותף עולה?',v);
  if(q.k==='note')return _t('כתבת היום: "{what}". מה עוד היה ברגע הזה?',v);
  if(q.k==='call')return _t('דיברת היום עם {name}. מה נשאר איתך מהשיחה?',v);
  if(q.k==='plan')return _t('בתוכנית של היום היה "{what}". איך זה היה?',v);
  if(q.k==='fit')return _t('התאמנת היום: {what}. איך הגוף והראש הרגישו אחרי?',v);
  if(q.k==='steps')return _t('הלכת היום {n} צעדים, יותר מהרגיל. לאן הם לקחו אותך?',v);
  if(q.k==='meal')return _t('אכלת היום {what}. איפה זה היה, ועם מי?',v);
  return '';
}
/* the question as a step of day d, or null on a day that gives nothing to ask about */
function rfDayAskQ(d){
  var p=rfDayAskPick(d),x=rfDayAskText(p);
  return x?{id:'dayAsk',kind:'text',q:x,ph:_t('אפילו משפט אחד.'),pick:p}:null;
}
`;
const P=[
 ["  if(id==='moment')return ''+_t('הרגע הכי טוב')+'';\n","  if(id==='moment')return ''+_t('הרגע הכי טוב')+'';\n  if(id==='dayAsk')return (sum&&rfDayAskText(sum.dayAskQ))||_t('שאלה מהיום שלך');\n"],
 ["function sumLabelFor(id){","function sumLabelFor(id,sum){"],
 ["{k:'moment',  ids:['impactfulMoment','proudOf']}","{k:'moment',  ids:['dayAsk','impactfulMoment','proudOf']}"],
 ["      lab=sumLabelFor(id);","      lab=sumLabelFor(id,sum);"],
 ["sumIconSVG(id)+'<span>'+sumLabelFor(id)+'</span></div><p>'","sumIconSVG(id)+'<span>'+sumLabelFor(id,sum)+'</span></div><p>'"],
 ["var own={song:'note',quote:'quote',moment:'spark',","var own={song:'note',quote:'quote',moment:'spark',dayAsk:'bubble',"],
 ["var RF_STAGE1;langOn(function(){RF_STAGE1=[\n",FN+"var RF_STAGE1;langOn(function(){RF_STAGE1=[\n  /* the day's own question: its words are made per day, in rfDayAskQ */\n  {id:'dayAsk',kind:'text',t:''+_t('שאלה מהיום שלך')+'',q:''+_t('שאלה מהיום שלך')+''},\n"],
 ["   ids:['moment','impactfulMoment','proudOf']},","   ids:['dayAsk','moment','impactfulMoment','proudOf']},"],
 ["var RF_NIGHTLY_DEF=['moment','photo','song','more'];","var RF_NIGHTLY_DEF=['dayAsk','moment','photo','song','more'];"],
 ["    return {on:on,asked:asked};\n","    /* 27 Dec: the day's own question joins a list that was saved before it existed - once, so switching it off stays off */\n    if(asked.indexOf('dayAsk')<0){if(on.indexOf('dayAsk')<0)on.unshift('dayAsk');asked.push('dayAsk');\n      try{localStorage.setItem(RF_NIGHTLY_KEY,JSON.stringify({on:on,asked:asked}));}catch(e){}}\n    return {on:on,asked:asked};\n"],
 ["  for(i=0;i<ids.length;i++){q=rfQById(ids[i]);if(q)out.push(q);}\n  return rfFilter(out.length?out:RF_STAGE1);","  for(i=0;i<ids.length;i++){q=ids[i]==='dayAsk'?rfDayAskQ(_rfDate||todayStr()):rfQById(ids[i]);if(q)out.push(q);}\n  return rfFilter(out.length?out:RF_STAGE1.slice(1));"],
 ["_t('חזרה לארבע המקוריות')","_t('חזרה לשאלות המקוריות')"],
 ["'+(sumLabelFor(q.id)||q.t||q.q)+'</span><span class=\"rf-did-v'+wl","'+(q.id==='dayAsk'?q.q:sumLabelFor(q.id)||q.t||q.q)+'</span><span class=\"rf-did-v'+wl"],
 ["  usageRf(_rfStage===1?{rs:_rfStep+1}:{});\n","  usageRf(_rfStage===1?{rs:_rfStep+1}:{});\n  if(q.pick&&!rfVal('dayAskQ'))rfSave({dayAskQ:q.pick});   // asked once, it stays the question of this day\n"],
 ["||q.id==='moment'||q.id==='quote'||q.id==='more'?' rfq-lined'","||q.id==='moment'||q.id==='dayAsk'||q.id==='quote'||q.id==='more'?' rfq-lined'"],
 ["var WK_SAID_IDS=['moment',","var WK_SAID_IDS=['moment','dayAsk',"],
 ["w:sumLabelFor(id),d:r.d","w:sumLabelFor(id,s),d:r.d"],
 ["  for(i=0;i<ids.length;i++){q=rfQById(ids[i]);if(q)qs[qs.length]=q;}\n  qs=rfFilter(qs.length?qs:RF_STAGE1);","  for(i=0;i<ids.length;i++){q=ids[i]==='dayAsk'?rfDayAskQ(todayStr()):rfQById(ids[i]);if(q)qs[qs.length]=q;}\n  qs=rfFilter(qs.length?qs:RF_STAGE1.slice(1));"],
 ["var HCH_EVE_TEXT=['moment',","var HCH_EVE_TEXT=['dayAsk','moment',"],
 ["var t=todayStr(),r=loadSummary(t)||{},on=rfNightly().on,all=RF_STAGE1.concat(RF_STAGE2);","var t=todayStr(),r=loadSummary(t)||{},da=rfDayAskQ(t),on=rfNightly().on.filter(function(id){return id!=='dayAsk'||da;}),all=(da?[da]:[]).concat(RF_STAGE1,RF_STAGE2);"],
 ["    else if(HCH_EVE_TEXT.indexOf(id)>=0)r[id]=tx;\n","    else if(HCH_EVE_TEXT.indexOf(id)>=0){if(id==='dayAsk'&&!r.dayAskQ){var dq=rfDayAskPick(t);if(!dq)return null;r.dayAskQ=dq;}r[id]=tx;}\n"],
];
let s=fs.readFileSync(F,'utf8');
for(const [o,n] of rev?[...P].reverse():P){const [from,to]=rev?[n,o]:[o,n];const c=s.split(from).length-1;if(c!==1)throw new Error('anchor x'+c+': '+from.slice(0,70));s=s.replace(from,()=>to);}
fs.writeFileSync(F,s);console.log(rev?'reversed':'applied');
