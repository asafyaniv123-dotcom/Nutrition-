/* ── HER CALENDAR IN THE PLANNER (18 Dec; review/plan-gcal, A + B + C approved) ──
   The planner does not try to be her calendar. Her own calendar is read into the day - pressed INTO the
   porcelain, because it is not ours and cannot be dragged - and everything she gives an hour here is
   written back to it by itself. The planner's ideas (the day's tasks that have no hour yet) are offered
   only in the free time between the two, and enter her calendar only when she takes one.

   On the web this is Google, by the same client as the backup's sign-in, answering by redirect with a
   token in the fragment (the backup's pattern; a popup does not survive an installed iPhone app). The
   token lives an hour; after that the next visit to the planner that has something to do goes to Google
   and straight back with prompt=none, and if Google wants her to choose again the strip says so instead.
   The iPhone's own calendar (EventKit) belongs to the native shell and says so until it exists.

   Her events are read on the phone and kept only as a short cache on the phone: gcal_cache, gcal_tok and
   gcal_pend never travel in a backup (BKA_AUTO_SKIP / BACKUP_SKIP). Events this app wrote carry
   extendedProperties.private.olimei = "<date>|<task id>", so they are never shown twice. */
var GCAL_SCOPE='https://www.googleapis.com/auth/calendar.events',
    GCAL_API='https://www.googleapis.com/calendar/v3/calendars/primary/events',
    GCAL_IDEA_MIN=30,GCAL_IDEA_SHOW=45,GCAL_ICON='<svg class="gc-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>';
var _gcal;
function gcalS(){return _gcal||(_gcal={open:0,t:{},busy:0,back:''});}
function gcalGet(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}}
function gcalPut(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function gcalConn(){return gcalGet('gcal_conn',null);}
function gcalTok(){var t=gcalGet('gcal_tok',null);return t&&t.exp>Date.now()+60000?t.t:'';}
/* connected and able to act: a live Google token, or the dev demo */
function gcalLive(){var c=gcalConn();return !!c&&(c.p==='demo'||(c.p==='google'&&!!gcalTok()));}
function gcalCanGoogle(){try{return !!bkaCfg().google&&!bkaNative();}catch(e){return false;}}

/* ── back from Google: read at parse, before the backup's own reader wipes any fragment with a state ── */
(function(){
  var h=location.hash||'';if(!/[#&]state=gc/.test(h))return;
  var q={};h.slice(1).split('&').forEach(function(kv){var i=kv.indexOf('=');if(i>0)try{q[decodeURIComponent(kv.slice(0,i))]=decodeURIComponent(kv.slice(i+1).replace(/\+/g,' '));}catch(e){}});
  var pd=gcalGet('gcal_pend',null);gcalPut('gcal_pend',null);
  try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}
  if(!pd||q.state!==pd.st)return;
  var c=gcalConn()||{p:'google',at:Date.now()};c.p='google';
  if(q.access_token){
    gcalPut('gcal_tok',{t:q.access_token,exp:Date.now()+(+q.expires_in||3600)*1000});
    delete c.need;gcalPut('gcal_conn',c);gcalS().back=pd.silent?'quiet':'new';
  }else if(pd.silent&&c.at){c.need=1;gcalPut('gcal_conn',c);gcalS().back='quiet';}
  else gcalS().back=/denied|cancel/i.test(q.error||'')?'':'fail';
  if(pd.date)gcalS().date=pd.date;
})();
document.addEventListener('DOMContentLoaded',function(){
  var S=gcalS();if(!S.back&&!S.date)return;
  setTimeout(function(){
    try{if(typeof doorDone==='function'&&!doorDone())return;}catch(e){}
    if(S.date)_dpDate=S.date;
    try{enterModule('planning');}catch(e){}
    if(S.back==='new'){gcalSync(todayStr(),14);showToast(_t('היומן שלך מחובר'));}
    else if(S.back==='fail')showToast(_t('היומן לא התחבר. אפשר לנסות שוב.'));
    S.back='';S.date='';
  },700);
});
/* off to Google. silent = the hourly return trip, which must never ask her anything */
function gcalGo(silent){
  if(!gcalCanGoogle())return;
  var st='gc'+bkaRnd();
  gcalPut('gcal_pend',{st:st,date:_dpDate||'',silent:silent?1:0,at:Date.now()});
  if(silent)gcalPut('gcal_bounce',Date.now());
  var o={client_id:bkaCfg().google,redirect_uri:location.origin+location.pathname,response_type:'token',
         scope:GCAL_SCOPE,state:st,include_granted_scopes:'true'};
  if(silent)o.prompt='none';
  location.assign('https://accounts.google.com/o/oauth2/v2/auth?'+bkaQs(o));
}

/* ── reading her day ── */
function gcalDemoDay(date){   // i18n-exempt: demo diary
  var d=new Date(date+'T12:00:00').getDay(),out=[];
  if(d>=0&&d<=4)out.push({id:'dm1'+date,w:'פגישת צוות',s:540,e:600});   // i18n-exempt: demo diary
  if(d!==6)out.push({id:'dm2'+date,w:'צהריים עם נועה',s:750,e:810});   // i18n-exempt: demo diary
  if(d===4||d===1)out.push({id:'dm3'+date,w:'רופא שיניים',s:990,e:1035});   // i18n-exempt: demo diary
  if(d===5)out.push({id:'dm4'+date,w:'יום הולדת לדנה',all:1});   // i18n-exempt: demo diary
  return out;
}
function gcalEvents(date){
  var c=gcalConn();if(!c)return [];
  if(c.p==='demo')return gcalDemoDay(date);
  var C=gcalGet('gcal_cache',{});return (C[date]&&C[date].ev)||[];
}
function gcalParse(date,items){
  var d0=new Date(date+'T00:00:00').getTime(),out=[];
  (items||[]).forEach(function(v){
    if(!v||v.status==='cancelled')return;
    var p=v.extendedProperties&&v.extendedProperties['private'];if(p&&p.olimei)return;
    if(v.start&&v.start.date){out.push({id:v.id,w:v.summary||'',all:1});return;}
    if(!v.start||!v.start.dateTime||!v.end||!v.end.dateTime)return;
    var s=Math.max(0,Math.round((new Date(v.start.dateTime).getTime()-d0)/60000)),
        e=Math.min(1440,Math.round((new Date(v.end.dateTime).getTime()-d0)/60000));
    if(e>s)out.push({id:v.id,w:v.summary||'',s:s,e:e});
  });
  return out;
}
function gcalFetch(date,force){
  var S=gcalS(),c=gcalConn(),tok=gcalTok();
  if(!c||c.p!=='google'||!tok||S.t['f'+date])return;
  var C=gcalGet('gcal_cache',{});
  if(!force&&C[date]&&Date.now()-C[date].at<5*60000)return;
  S.t['f'+date]=1;
  var a=new Date(date+'T00:00:00'),b=new Date(a.getTime());b.setDate(b.getDate()+1);
  fetch(GCAL_API+'?'+bkaQs({timeMin:a.toISOString(),timeMax:b.toISOString(),singleEvents:'true',orderBy:'startTime',maxResults:'60'}),
        {headers:{Authorization:'Bearer '+tok}})
  .then(function(r){if(r.status===401){gcalPut('gcal_tok',null);throw 0;}return r.ok?r.json():Promise.reject(r.status);})
  .then(function(j){
    var C2=gcalGet('gcal_cache',{}),k,keep=[];
    C2[date]={at:Date.now(),ev:gcalParse(date,j.items)};
    /* a short cache: the fortnight around today, nothing older */
    for(k in C2)if(Math.abs(new Date(k+'T12:00:00')-appNow())>16*864e5)keep.push(k);
    keep.forEach(function(x){delete C2[x];});
    gcalPut('gcal_cache',C2);
    if(currentModule==='planning'&&_dpDate===date&&planView()==='day')renderPlanDay();
  }).catch(function(){}).then(function(){delete S.t['f'+date];});
}

/* ── the planner's ideas: the day's tasks with no hour, offered in her free time ── */
function gcalIdeas(date,all){
  if(!gcalLive()||date<todayStr())return [];
  var busy=[],i,x,out=[];
  for(i=0;i<all.length;i++){x=all[i];if(x.hour===null)continue;
    var st=x.hour*60+(x.min||0);busy.push([st,(x.end&&x.end>st)?x.end:st+DP_PILL_MIN]);}
  gcalEvents(date).forEach(function(v){if(!v.all)busy.push([v.s,v.e]);});
  busy.sort(function(a,b){return a[0]-b[0];});
  var from=8*60;
  /* a clock question - the wall clock, not the app day's shifted one */
  if(date===todayStr()){var n=new Date(),m=n.getHours()*60+n.getMinutes();from=Math.max(from,Math.ceil((m+15)/15)*15);}
  var free=all.filter(function(t){return t.hour===null&&!t.x;});
  for(i=0;i<free.length&&out.length<2;i++){
    var s=from,j,ok=false;
    while(s+GCAL_IDEA_SHOW<=22*60){
      ok=true;
      for(j=0;j<busy.length;j++)if(busy[j][0]<s+GCAL_IDEA_SHOW+15&&busy[j][1]>s-15){ok=false;s=Math.ceil((busy[j][1]+15)/15)*15;break;}
      if(ok)break;
    }
    if(!ok)break;
    out.push({id:'gi:'+free[i].id,tid:free[i].id,w:free[i].w,hour:Math.floor(s/60),min:s%60,end:s+GCAL_IDEA_MIN,src:'idea'});
    busy.push([s,s+GCAL_IDEA_SHOW]);busy.sort(function(a,b){return a[0]-b[0];});
  }
  return out;
}
/* what the layer gets beside her own tasks */
function gcalDayItems(date,all){
  if(!gcalConn())return [];
  var out=gcalEvents(date).filter(function(v){return !v.all;}).map(function(v){
    return {id:'gc:'+v.id,w:v.w,hour:Math.floor(v.s/60),min:v.s%60,end:v.e,src:'gcal'};});
  return out.concat(gcalIdeas(date,all));
}
function gcalChipHTML(x){
  var t=x.t,e=x.e||x.ve,lay=' data-s="'+x.s+'" data-e="'+(t.src==='idea'?Math.max(e,x.s+GCAL_IDEA_SHOW):e)+'" data-ln="'+x.ln+'" data-n="'+x.n+'"';
  if(t.src==='gcal')return '<div class="dp-chip ranged gc-ev"'+lay+'><span class="dp-w">'+esc(t.w||_t('תפוס'))+'</span>'+
    '<span class="dp-min">'+dpFmt(x.s)+'&ndash;'+dpFmt(e)+'</span><span class="gc-from">'+GCAL_ICON+_t('מהיומן שלך')+'</span></div>';
  return '<div class="dp-chip ranged gc-idea"'+lay+'><span class="dp-w">'+esc(t.w)+'</span>'+
    '<span class="dp-min">'+_t('{time} · המתכנן מציע',{time:dpFmt(x.s)})+'</span>'+
    '<button class="gc-add" onclick="gcalTake(\''+esc(t.tid)+'\','+x.s+','+e+')">'+_t('+ ליומן שלי')+'</button></div>';
}
function gcalTake(id,s,e){
  dpAssign(id,Math.floor(s/60),s%60);
  if(e>s)dpSetEnd(id,e);
  showToast(_t('נכנס ליומן שלך'));
}

/* ── B: the folded strip above the day ── */
function gcalStripHTML(date){
  var c=gcalConn();if(!c)return '';
  var ev=gcalEvents(date).slice().sort(function(a,b){return (a.all?-1:a.s)-(b.all?-1:b.s);}),S=gcalS(),h='';
  var need=c.p==='google'&&(c.need||(!gcalTok()&&!gcalGet('gcal_cache',{})[date]));
  h+='<div class="gc-strip'+(S.open?' on':'')+'">';
  h+='<button class="gc-sh" onclick="gcalStrip()">'+GCAL_ICON+'<b>'+(ev.length?_t('ביומן שלך ביום הזה'):_t('אין כלום ביומן שלך ביום הזה'))+'</b>'+
     (ev.length?'<span class="gc-n">'+nfmt(ev.length)+'</span><em>'+(S.open?'&#8963;':'&#8964;')+'</em>':'')+'</button>';
  if(S.open&&ev.length){
    h+='<div class="gc-list">';
    ev.forEach(function(v){h+='<div><b>'+(v.all?_t('כל היום'):dpFmt(v.s))+'</b><span>'+esc(v.w||_t('תפוס'))+'</span></div>';});
    h+='</div>';
  }
  if(need)h+='<button class="gc-re" onclick="gcalGo(0)">'+_t('צריך להתחבר שוב ליומן')+'</button>';
  return h+'</div>';
}
function gcalStrip(){var S=gcalS();S.open=!S.open;renderPlanDay();}

/* ── C: the button beside the switch, and the sheet it opens - once by itself, then from the button ── */
function gcalBtnHTML(){
  return '<button class="plv-shot gc-btn'+(gcalConn()?' on':'')+'" onclick="gcalSheet()" aria-label="'+esc(_t('היומן שלך'))+'">'+GCAL_ICON+'</button>';
}
function gcalSheet(msg){
  var w=document.getElementById('gc-sheet');if(w)w.parentNode.removeChild(w);
  var c=gcalConn(),h='<div class="gc-sh-in"><div class="gc-grab"></div><div class="gc-bigic">'+GCAL_ICON+'</div>';
  if(c){
    h+='<div class="gc-t">'+_t('היומן שלך מחובר')+'</div>'+
       '<div class="gc-s">'+(c.p==='demo'?_t('הדגמה בלי חשבון'):_t('יומן Google'))+'</div>'+
       '<div class="gc-s">'+_t('מה שמתוכנן כאן עם שעה נכנס ליומן שלך מעצמו.')+'</div>'+
       (c.p==='google'&&(c.need||!gcalTok())?'<button class="gc-b" onclick="gcalGo(0)">'+_t('להתחבר שוב')+'</button>':'')+
       '<button class="gc-b" onclick="gcalOff()">'+_t('לנתק')+'</button>'+
       '<button class="gc-no" onclick="gcalSheetClose()">'+_t('סגור')+'</button>';
  }else{
    h+='<div class="gc-t">'+_t('לחבר את היומן שלך?')+'</div>'+
       '<div class="gc-s">'+_t('מה שכבר קבוע אצלך יופיע כאן, והמתכנן יציע רק בזמן הפנוי. מה שמאשרים כאן נכנס ליומן שלך.')+'</div>'+
       (gcalCanGoogle()?'<button class="gc-b" onclick="gcalGo(0)">'+BKA_ICON.google+_t('יומן Google')+'</button>':'')+
       '<button class="gc-b" onclick="gcalSheet(1)">'+_t('היומן של האייפון')+'</button>'+
       (msg?'<div class="gc-msg">'+_t('היומן של האייפון יגיע עם האפליקציה לאייפון.')+'</div>':'')+
       (window.__DEV__?'<button class="gc-no" onclick="gcalDemo()">'+_t('הדגמה בלי חשבון')+'</button>':'')+
       '<button class="gc-no" onclick="gcalSheetClose()">'+_t('לא עכשיו')+'</button>'+
       '<div class="gc-p">'+_t('האירועים נקראים בטלפון שלך בלבד. אנחנו לא שומרים אותם.')+'</div>';
  }
  w=document.createElement('div');w.id='gc-sheet';w.className='gc-w';
  w.innerHTML='<div class="gc-dim" onclick="gcalSheetClose()"></div>'+h+'</div>';
  document.body.appendChild(w);
  gcalPut('gcal_asked',1);
}
function gcalSheetClose(){var w=document.getElementById('gc-sheet');if(w)w.parentNode.removeChild(w);}
function gcalDemo(){gcalPut('gcal_conn',{p:'demo',at:Date.now()});gcalSheetClose();renderPlanning();showToast(_t('היומן שלך מחובר'));}
function gcalOff(){
  var t=gcalTok();
  if(t)fetch('https://oauth2.googleapis.com/revoke?token='+encodeURIComponent(t),{method:'POST'}).catch(function(){});
  ['gcal_conn','gcal_tok','gcal_cache','gcal_pend','gcal_dirty','gcal_bounce'].forEach(function(k){gcalPut(k,null);});
  gcalSheetClose();renderPlanning();
}

/* ── writing: every task with an hour, on any day saved, becomes its event ── */
function gcalDirty(date){
  var c=gcalConn();if(!c||c.p!=='google'||!date)return;
  var D=gcalGet('gcal_dirty',{});D[date]=1;gcalPut('gcal_dirty',D);
  var S=gcalS();clearTimeout(S.t.w);S.t.w=setTimeout(gcalFlush,1200);
}
function gcalFlush(){
  if(!gcalTok())return;
  var D=gcalGet('gcal_dirty',{});Object.keys(D).forEach(function(d){gcalSync(d,1);});
}
/* make her calendar match the planner for n days from date */
function gcalSync(date,n){
  var c=gcalConn();if(!c||c.p!=='google')return;
  for(var k=0;k<(n||1);k++)gcalSyncDay(k?dayShift(k,new Date(date+'T12:00:00')):date);
}
function gcalSyncDay(date){
  var tok=gcalTok(),S=gcalS();if(!tok||S.t['s'+date])return;
  S.t['s'+date]=1;
  var M=gcalGet('gcal_map',{}),want={},jobs=[],k;
  dpAll(date).forEach(function(t){
    if(t.hour===null)return;
    var s=t.hour*60+(t.min||0),e=(t.end&&t.end>s)?t.end:s+GCAL_IDEA_MIN;
    want[date+'|'+t.id]={s:s,e:e,w:t.w};
  });
  var iso=function(m){var x=new Date(date+'T00:00:00');x.setMinutes(m);return x.toISOString();};
  var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}
  var body=function(key,v){return JSON.stringify({summary:v.w,start:{dateTime:iso(v.s),timeZone:tz||undefined},end:{dateTime:iso(v.e),timeZone:tz||undefined},
    extendedProperties:{'private':{olimei:key}}});};
  var call=function(m,url,b){return fetch(url,{method:m,headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:b})
    .then(function(r){if(r.status===401){gcalPut('gcal_tok',null);throw 0;}if(r.status===404||r.status===410)return {gone:1};if(!r.ok)throw r.status;return m==='DELETE'?{}:r.json();});};
  Object.keys(want).forEach(function(key){
    var v=want[key],m=M[key];
    if(!m)jobs.push(call('POST',GCAL_API,body(key,v)).then(function(j){if(j&&j.id){M[key]={ev:j.id,s:v.s,e:v.e,w:v.w};}}));
    else if(m.s!==v.s||m.e!==v.e||m.w!==v.w)jobs.push(call('PATCH',GCAL_API+'/'+encodeURIComponent(m.ev),body(key,v)).then(function(j){
      if(j&&j.gone)delete M[key];else M[key]={ev:m.ev,s:v.s,e:v.e,w:v.w};}));
  });
  for(k in M)if(k.indexOf(date+'|')===0&&!want[k])(function(key){
    jobs.push(call('DELETE',GCAL_API+'/'+encodeURIComponent(M[key].ev)).then(function(){delete M[key];}));})(k);
  Promise.all(jobs.map(function(p){return p.then(function(){return 1;},function(){return 0;});})).then(function(r){
    var M2=gcalGet('gcal_map',{}),x;for(x in M2)if(x.indexOf(date+'|')===0&&!M[x])delete M2[x];for(x in M)if(x.indexOf(date+'|')===0)M2[x]=M[x];
    gcalPut('gcal_map',M2);
    if(r.every(function(v){return v;})){var D=gcalGet('gcal_dirty',{});delete D[date];gcalPut('gcal_dirty',D);}
    delete S.t['s'+date];
  });
}

/* ── after the day is drawn ── */
function gcalOnDay(){
  var c=gcalConn();
  if(!c){
    if(!gcalGet('gcal_asked',0)&&(gcalCanGoogle()||window.__DEV__)){var S=gcalS();clearTimeout(S.t.ask);
      S.t.ask=setTimeout(function(){if(currentModule==='planning'&&!gcalConn()&&!document.getElementById('gc-sheet'))gcalSheet();},900);}
    return;
  }
  if(c.p!=='google')return;
  if(!gcalTok()){
    /* the hourly trip to Google and back, only when there is something to do, and never twice in half an hour */
    var C=gcalGet('gcal_cache',{}),stale=!C[_dpDate]||Date.now()-C[_dpDate].at>30*60000,dirty=Object.keys(gcalGet('gcal_dirty',{})).length>0;
    if(!c.need&&(stale||dirty)&&Date.now()-(+gcalGet('gcal_bounce',0)||0)>30*60000&&navigator.onLine!==false)gcalGo(1);
    return;
  }
  gcalFetch(_dpDate);gcalFlush();gcalSyncDay(_dpDate);
}
