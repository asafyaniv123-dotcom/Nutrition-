/* ── PLANNING BY VOICE (Asaf, 31 Dec) ──
   "I read something to it and it knows exactly where to put it." The home's own line: what was said rises to the top, and under it
   everything that was understood, each with its area, its day and its hour. One press puts it all in.

   A DAY NOBODY SAID IS ASKED FOR and an hour nobody said is not invented; until every day is known the button says so. The words and
   the day of each line can be corrected here, and nothing is written before the press. Works with a server that does not know the new
   fields yet: they are simply missing, and the line is what it was. */
function sayRep(r){return !!r.repeat&&r.repeat!=='none';}
function sayNeed(r){return r.intent==='task'&&!r.date&&!sayRep(r);}
function sayMode(on,done){
  var b=document.body,s=document.getElementById('hcmd-slot'),was=b.classList.contains('say-on'),y=s?s.getBoundingClientRect().top:0;
  b.classList.toggle('say-on',on);b.classList.toggle('say-done',!!done);
  if(!s||on===was)return;
  var q=document.getElementById('hcmd-in');if(q&&q.value)rfmGrow(q);      // its width changes with the buttons beside it
  if(!on){s.style.transform='';return;}
  window.scrollTo(0,0);
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  y-=s.getBoundingClientRect().top;if(!(y>0))return;
  s.style.transition='none';s.style.transform='translateY('+y+'px)';s.offsetWidth;
  s.style.transition='transform .42s cubic-bezier(.2,.8,.2,1)';s.style.transform='';
  setTimeout(function(){s.style.transition='';},470);
}
/* the phone rings five fixed distances before a task (DP_REM_CHOICES): what was asked for goes to the nearest */
function sayRem(r){
  if(!(r.remind>=0)||!r.time)return -1;
  var L=DP_REM_CHOICES,b=L[0].m,i;
  for(i=0;i<L.length;i++)if(Math.abs(L[i].m-r.remind)<Math.abs(b-r.remind))b=L[i].m;
  return b;
}
function sayWhen(r){
  if(sayNeed(r))return _t('לא אמרת מתי. לאיזה יום?');
  var w=psayWhen({repeat:r.repeat||'none',days:r.days||[],until:r.until||'',date:r.date||todayStr(),start:r.time,end:r.end}),d=r.date;
  if(!sayRep(r)&&(d===todayStr()||d===dayShift(1)))w=w.replace(fmtDate(d),d===todayStr()?_t('היום'):_t('מחר|יום'));
  return r.time?w:w+' &middot; '+_t('ללא שעה');
}
/* A PLANNED WORKOUT ALSO TAKES ITS DAY IN THE FITNESS WEEK. A weekly one is the plan itself (w0d), one with an end or a single one is
   that date alone (fit_day_). A repeat only fills days that are free; a single day said out loud wins, and the line names what it
   replaces - unless it is the same training, or a bare "workout" on a day that already has one. */
function sayFitKind(d){var e=fitMoved(d)||loadWeekPlan()['w0d'+new Date(d+'T12:00:00').getDay()];return e&&e.type&&e.type!=='rest'?e:null;}
function sayFitName(r){
  var T=loadTemplates(),q=psayNorm(r.text),i,n;
  if(r.workout==='strength')for(i=0;i<T.length;i++){n=psayNorm(T[i].name);if(n&&(q.indexOf(n)>=0||n.indexOf(q)>=0))return T[i].name;}
  return String(r.text||'').trim().slice(0,40);
}
function sayFit(r){
  if(!r.workout||sayNeed(r))return null;
  var out={days:[],dates:[],over:'',same:false},W=loadWeekPlan(),i,d,e,n;
  if(!sayRep(r)){
    e=sayFitKind(r.date);n=sayFitName(r);
    if(e){
      var had=psayNorm(fitPlanName(e)),q=psayNorm(r.text),part=['חזה','גב','כתפיים','רגליים','בטן','ישבן','ליבה','יד קדמית','יד אחורית','כל הגוף']   // i18n-exempt: keys, looked up in the next line
        .some(function(m){var k=psayNorm(_t(m));return q.indexOf(k)>=0&&had.indexOf(k)<0;});
      if(psayNorm(n)===had||e.type===r.workout&&(r.workout!=='strength'||!part)){out.same=true;return out;}
      out.over=fitPlanName(e);
    }
    out.dates.push(r.date);return out;
  }
  var on=r.repeat==='daily'?[0,1,2,3,4,5,6]:(r.days||[]),from=r.date&&r.date>todayStr()?r.date:todayStr();
  if(!r.until&&from<=dayShift(6)){
    for(i=0;i<on.length;i++){e=W['w0d'+on[i]];if(!e||!e.type||e.type==='rest')out.days.push(on[i]);}
  }else for(d=from,i=0;i<PS_AHEAD&&(!r.until||d<=r.until);i++,d=psDayAdd(d,1))
    if(on.indexOf(new Date(d+'T12:00:00').getDay())>=0&&!sayFitKind(d))out.dates.push(d);
  return out.days.length||out.dates.length?out:null;
}
function sayFitWrite(r){
  var F=sayFit(r),i,W;if(!F||F.same)return;
  var e={type:r.workout,label:sayFitName(r),note:''};
  if(F.days.length){W=loadWeekPlan();for(i=0;i<F.days.length;i++)W['w0d'+F.days[i]]=e;saveWeekPlan(W);}
  for(i=0;i<F.dates.length;i++)try{localStorage.setItem('fit_day_'+F.dates[i],JSON.stringify(e));}catch(x){}
}
/* the second line: where, the reminder, and the fitness week */
function sayMore(r){
  if(r.intent!=='task')return '';
  var L=[],m=sayRem(r),F=sayFit(r);
  if(r.place)L.push(esc(r.place));
  if(m===0)L.push(_t('עם תזכורת'));
  else if(m===60)L.push(_t('תזכורת שעה לפני'));
  else if(m>0)L.push(_t('תזכורת {n} דקות לפני',{n:m}));
  else if(r.remind>=0&&!sayNeed(r))L.push(_t('לתזכורת חסרה שעה'));
  if(F)L.push(F.over?_t('בשבוע הכושר במקום {name}',{name:esc(F.over)}):_t('גם בשבוע הכושר'));
  return L.join(' &middot; ');
}
/* the area's own art, its name, what it is, and when */
var SAY_AREA={food:'nutrition',water:'nutrition',task:'planning',person_note:'people',steps:'fitness',moment:'endofday',journal:'endofday',quote:'endofday',goal:'hobbies'};
function sayArea(r){
  if(r.intent==='quote')return _t('הספר שלי');
  if(r.intent==='journal')return _t('יומן');
  if(r.intent==='person_note')return esc(r.person);
  var d=areaDef(SAY_AREA[r.intent]);return d?d.title:'';
}
function sayIc(r){var d=areaDef(r.workout&&r.intent==='task'?'fitness':SAY_AREA[r.intent]);return d?homeArtIc(d,'say-i'):'';}
function sayAmount(r){return r.intent==='water'?fmtVolume(r.amount):r.intent==='steps'?_t('{n} צעדים',{n:+r.amount}):'';}
function hcmdMultiHTML(){
  var rs=_hcmd.multi,ask=rs.some(sayNeed),h='<div class="say"><div class="say-h">'+_t('הבנתי {n} דברים',{n:rs.length})+'</div>',i,r,w,a;
  for(i=0;i<rs.length;i++){
    r=rs[i];a=sayAmount(r);w=r.intent==='task'?sayWhen(r):'';
    h+='<div class="say-r'+(sayNeed(r)?' ask':'')+'">'+sayIc(r)+'<div class="say-x"><div class="say-a">'+sayArea(r)+'</div>'+
      (a?'<div class="say-t">'+a+'</div>':'<textarea class="say-t" rows="1" maxlength="1000" enterkeyhint="done" aria-label="'+esc(_t('מה להכניס'))+'" oninput="sayText('+i+',this)" onkeydown="if(event.key===\'Enter\'){event.preventDefault();this.blur();}">'+esc(r.text)+'</textarea>')+
      (!w?'':sayNeed(r)||sayRep(r)?'<div class="say-w">'+w+'</div>':'<button class="say-w" onclick="sayOpen('+i+')" aria-expanded="'+!!r._o+'">'+w+'</button>')+
      ((w=sayMore(r))?'<div class="say-w">'+w+'</div>':'')+
      '</div><button class="say-d" onclick="hcmdMultiDrop('+i+')" aria-label="'+esc(_t('הסר'))+'">&times;</button>'+
      (sayNeed(r)||r._o?sayDaysHTML(r,i):'')+'</div>';
  }
  return h+'<div class="say-b"><button class="y"'+(ask?' disabled':'')+' onclick="hcmdMultiApply()">'+(ask?_t('קודם לבחור יום'):_t('להכניס הכול',{n:rs.length}))+'</button>'+
    '<button onclick="hcmdReset()">'+_t('ביטול')+'</button></div></div>';
}
function sayDaysHTML(r,i){
  var t=todayStr(),m=dayShift(1),b=function(d,w){return '<button class="'+(r.date===d?'on':'')+'" onclick="sayDay('+i+',\''+d+'\')">'+w+'</button>';};
  return '<div class="say-c">'+b(t,_t('היום'))+b(m,_t('מחר|יום'))+
    '<label class="'+(r.date&&r.date!==t&&r.date!==m?'on':'')+'">'+_t('יום אחר')+'<input type="date" min="'+t+'" value="'+(r.date||'')+'" onchange="sayDay('+i+',this.value)" aria-label="'+esc(_t('יום אחר'))+'"></label>'+
    (r._o?'<label>'+_t('שעה|בחירה')+'<input type="time" value="'+(r.time||'')+'" onchange="sayTime('+i+',this.value)" aria-label="'+esc(_t('שעה|בחירה'))+'"></label>':'')+'</div>';
}
function sayText(i,el){var r=_hcmd.multi&&_hcmd.multi[i];if(!r)return;r.text=el.value;rfmGrow(el);}
function sayOpen(i){var r=_hcmd.multi&&_hcmd.multi[i];if(!r)return;r._o=!r._o;hcmdPaint();}
function sayDay(i,d){var r=_hcmd.multi&&_hcmd.multi[i];if(!r||!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return;r.date=d;r._o=false;hcmdPaint();}
function sayTime(i,t){
  var r=_hcmd.multi&&_hcmd.multi[i];if(!r)return;
  r.time=/^\d{2}:\d{2}$/.test(t||'')?t:'';if(r.end&&(!r.time||r.end<=r.time))r.end='';hcmdPaint();
}
function hcmdMultiDrop(i){
  var rs=_hcmd.multi;if(!rs)return;
  rs.splice(i,1);
  if(!rs.length){hcmdClear();hcmdReset();return;}
  hcmdPaint();
}
/* it is in: each line now opens the place it went to */
function saySavedHTML(){
  var L=_hcmd.saved,h='<div class="say"><div class="say-h">'+_t('נשמר')+'</div>',i,r;
  for(i=0;i<L.length;i++){
    r=L[i].r;
    h+='<button class="say-r" onclick="sayOpenAt('+i+')">'+sayIc(r)+'<span class="say-x"><span class="say-a">'+sayArea(r)+'</span><span class="say-t">'+(sayAmount(r)||esc(r.text))+'</span>'+
      (r.intent==='task'?'<span class="say-w">'+sayWhen(r)+'</span>':'')+'</span><span class="say-d" aria-hidden="true">'+(document.documentElement.dir==='rtl'?'&#8249;':'&#8250;')+'</span></button>';
  }
  return h+'<div class="say-b"><button class="y" onclick="hcmdReset()">'+_t('סגור')+'</button></div></div>';
}
function sayOpenAt(i){
  var x=_hcmd.saved&&_hcmd.saved[i],d;if(!x)return;
  hcmdReset();
  if(x.r.intent==='task'){
    d=x.r.date||todayStr();
    if(sayRep(x.r)&&(x.r.days||[]).length)while(x.r.days.indexOf(new Date(d+'T12:00:00').getDay())<0)d=psDayAdd(d,1);
    enterModule('planning');planOpenDay(d);window.scrollTo(0,0);return;
  }
  _hcmd.done=x.w;hcmdOpen(x.w.area);_hcmd.done=null;
}
/* asked to be reminded, so the phone has to be allowed to ring; asked once, from the press itself */
function sayRingAsk(){
  var LN=remNative();
  if(LN){try{LN.checkPermissions().then(function(p){if(!p||p.display!=='granted')remNativeAsk();}).catch(function(){});}catch(e){}return;}
  if(('Notification' in window)&&Notification.permission==='default')sumRemAsk();
}
/* Everything but food is written here and now. Food goes last, to
   nutrition's own coach in the person's own words, which asks before it
   logs - the same road a single "I ate" takes. */
function hcmdMultiApply(){
  var rs=_hcmd.multi;if(!rs||rs.some(sayNeed))return;
  var food=[],L=[],i,w,ring=false;
  for(i=0;i<rs.length;i++){
    if(!sayAmount(rs[i])&&!String(rs[i].text||'').trim())continue;      // its words were emptied: there is nothing to keep
    if(rs[i].intent==='food'){food.push(rs[i].text);continue;}
    w=hcmdWrite(rs[i].intent,rs[i],String(rs[i].text||'').trim());
    if(w){L.push({r:rs[i],w:w});if(rs[i].intent==='task'&&sayRem(rs[i])>=0)ring=true;}
  }
  if(ring)sayRingAsk();
  try{renderHomeToday();}catch(err){}
  if(food.length){
    hcmdClear();hcmdReset();
    if(L.length)showToast(_t('נשמר')+' \u2713');
    enterModule('nutrition');
    var s=document.getElementById('co-in');
    if(s){s.value=food.join('. ');coachSend();}
    return;
  }
  if(!L.length){hcmdReset();return;}
  hcmdClear();
  _hcmd={busy:false,q:'',route:null,msg:'',done:null,saved:L};
  hcmdHeardSet({});hcmdPaint();
}
