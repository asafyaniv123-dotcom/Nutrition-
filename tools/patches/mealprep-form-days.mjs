/* mealprep-form-days: Asaf on the phone, 14 Dec (IMG_6326/6327).
 * 1 "אם אני מקליד משהו ואז לוחץ על שעה ... הוא שומר את הארוחה לפני שבכלל כתבתי מה השעה שלה ... עד שאתה לא
 *   לוחץ שמור ... במקום הפלוס בצד, לעשות למטה שמור אחרי הלחצנים, ואז הבא אחרי שאתה מזין אחד לפחות."
 *   The meal step is a small form now: the words, then that meal's own time / how long / when it is made, then
 *   "שמור". Nothing is added until שמור. Each saved meal carries its own time (shown on its chip; a tap on the
 *   chip takes it back into the form to change). "הבא" opens once one meal is saved (words still in the
 *   field when הבא is pressed are saved with what was chosen). The "+" beside the field is gone, and so is
 *   the auto-add on every choice that mealprep-keep-typed.mjs put in mpwWizSet.
 *   The words live in _mpwDraft while the form is drawn again, so a choice never wipes them.
 * 2 "הסיכום יוצא ארוך מדי ... כמו כרטיסיות שאתה מחליק ימינה, וכל כרטיסיה כתוב בה היום. בנוסף צריך לראות את
 *   הלו"ז, איפה אתה מבשל, ולחצן להחליט מתי אתה מבשל אם תכננת מראש."
 *   The week is one card per day in a row that swipes, opening on today, with a dot per day. Inside a card
 *   the day reads as a schedule - the approved day screen (day-comp1): meals in time order with their time,
 *   and a "לבשל: …" line where the cooking goes (before a meal cooked that day, or the evening before for one
 *   made ahead). A tap on a cooking line opens "מתי מבשלים?": the same day / the evening before, and a time.
 *   The card one was on is kept across a delete or a change.
 * New strings: 'לבשל: {x}', 'מתי מבשלים?' (tools/lang-mealprep-form-days.mjs).
 * Run: node tools/patches/mealprep-form-days.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

/* ---------- 1: the meal step, as a form ---------- */
const STEP_OLD = String.raw`    if(op.length){h+='<div class="mpw-chips">';
      for(i=0;i<op.length;i++)h+='<span class="mpw-pk">'+esc(mpwItemName(op[i]))+'<button aria-label="'+esc(_t('להסיר'))+'" onclick="mpwWizDrop(\''+s+'\','+i+')">&times;</button></span>';
      h+='</div>';}
    h+='<div class="mpw-write mpw-wi"><input id="mpw-wi" type="text" enterkeyhint="done" placeholder="'+esc(mpwExample(s))+'"'+
       ' onkeydown="if(event.key===\'Enter\')mpwWizType(\''+s+'\')"><button onpointerdown="event.preventDefault()" onclick="mpwWizType(\''+s+'\')" aria-label="'+esc(_t('להוסיף'))+'">+</button></div>';
    var sug='';
    for(i=0;i<hist.length;i++)if(!op.some(function(x){return mpwSame(x,hist[i]);}))sug+='<button class="mpw-chip" onclick="mpwWizPick(\''+s+'\','+i+')">'+esc(mpwItemName(hist[i]))+'</button>';
    if(s!=='snack'&&s!=='breakfast'&&!op.some(function(x){return x.src==='out';}))sug+='<button class="mpw-chip" onclick="mpwWizOut(\''+s+'\')">'+_t('אוכלים בחוץ')+'</button>';
    if(sug)h+='<div class="mpw-lab">'+_t('או מכאן')+'</div><div class="mpw-chips">'+sug+'</div>';
    h+='<div class="mpw-lab">'+_t('מתי אוכלים?')+'</div><div class="mpw-chips">';
    var times=MPW_TIMES[s],at=w.at[s]||'';
    for(i=0;i<times.length;i++)h+='<button class="mpw-chip'+(at===times[i]?' on':'')+'" onclick="mpwWizVal(\'at\',\''+s+'\',\''+times[i]+'\')">'+mpwHM(times[i])+'</button>';
    h+='<label class="mpw-chip mpw-tm'+(at&&times.indexOf(at)<0?' on':'')+'">'+(at&&times.indexOf(at)<0?mpwHM(at):_t('אחר'))+
       '<input type="time" value="'+esc(at)+'" onblur="mpwWizTime(\''+s+'\',this.value)"></label></div>';
    h+='<div class="mpw-lab">'+_t('כמה זמן להכין?')+'</div><div class="mpw-chips">';
    [5,15,30].forEach(function(n){h+='<button class="mpw-chip'+(w.mins[s]===n?' on':'')+'" onclick="mpwWizVal(\'mins\',\''+s+'\','+n+')">'+
      (n===30?_t('חצי שעה ומעלה'):_t('{n} דק׳',{n:n}))+'</button>';});
    h+='</div><div class="mpw-lab">'+_t('מתי מכינים?')+'</div><div class="mpw-chips">'+
       '<button class="mpw-chip'+(w.ahead[s]===2?' on':'')+'" onclick="mpwWizVal(\'ahead\',\''+s+'\',2)">'+_t('באותו יום')+'</button>'+
       '<button class="mpw-chip'+(w.ahead[s]===1?' on':'')+'" onclick="mpwWizVal(\'ahead\',\''+s+'\',1)">'+_t('ערב לפני')+'</button></div>';
    h+=next(true);
    if(!op.length)h+='<button class="mpw-link" onclick="mpwWizNext()">'+_t('לדלג')+'</button>';}
`;
const STEP_NEW = String.raw`    var df=mpwDraftInit(s,w);
    if(op.length){h+='<div class="mpw-chips">';
      for(i=0;i<op.length;i++)h+='<span class="mpw-pk"><button class="mpw-pkn" onclick="mpwDraftEdit(\''+s+'\','+i+')">'+esc(mpwItemName(op[i]))+
        (op[i].at?'<small>'+mpwHM(op[i].at)+'</small>':'')+'</button><button aria-label="'+esc(_t('להסיר'))+': '+esc(mpwItemName(op[i]))+'" onclick="mpwWizDrop(\''+s+'\','+i+')">&times;</button></span>';
      h+='</div>';}
    h+='<div class="mpw-write mpw-wi"><input id="mpw-wi" type="text" enterkeyhint="done" value="'+esc(df.txt)+'" placeholder="'+esc(mpwExample(s))+'"'+
       ' oninput="mpwDraftTxt(this.value)" onkeydown="if(event.key===\'Enter\')this.blur()"></div>';
    var sug='';
    for(i=0;i<hist.length;i++)if(!op.some(function(x){return mpwSame(x,hist[i]);}))sug+='<button class="mpw-chip'+(df.it&&mpwSame(df.it,hist[i])?' on':'')+'" onclick="mpwDraftPick(\''+s+'\','+i+')">'+esc(mpwItemName(hist[i]))+'</button>';
    if(s!=='snack'&&s!=='breakfast'&&!op.some(function(x){return x.src==='out';}))sug+='<button class="mpw-chip'+(df.it&&df.it.src==='out'?' on':'')+'" onclick="mpwDraftOut()">'+_t('אוכלים בחוץ')+'</button>';
    if(sug)h+='<div class="mpw-lab">'+_t('או מכאן')+'</div><div class="mpw-chips">'+sug+'</div>';
    h+='<div class="mpw-lab">'+_t('מתי אוכלים?')+'</div><div class="mpw-chips">';
    var times=MPW_TIMES[s],at=df.at||'';
    for(i=0;i<times.length;i++)h+='<button class="mpw-chip'+(at===times[i]?' on':'')+'" onclick="mpwDraftVal(\'at\',\''+times[i]+'\')">'+mpwHM(times[i])+'</button>';
    h+='<label class="mpw-chip mpw-tm'+(at&&times.indexOf(at)<0?' on':'')+'">'+(at&&times.indexOf(at)<0?mpwHM(at):_t('אחר'))+
       '<input type="time" value="'+esc(at)+'" onblur="mpwDraftVal(\'at\',this.value,1)"></label></div>';
    if(!df.it||df.it.src!=='out'){
      h+='<div class="mpw-lab">'+_t('כמה זמן להכין?')+'</div><div class="mpw-chips">';
      [5,15,30].forEach(function(n){h+='<button class="mpw-chip'+(df.mins===n?' on':'')+'" onclick="mpwDraftVal(\'mins\','+n+')">'+
        (n===30?_t('חצי שעה ומעלה'):_t('{n} דק׳',{n:n}))+'</button>';});
      h+='</div><div class="mpw-lab">'+_t('מתי מכינים?')+'</div><div class="mpw-chips">'+
         '<button class="mpw-chip'+(df.ahead===2?' on':'')+'" onclick="mpwDraftVal(\'ahead\',2)">'+_t('באותו יום')+'</button>'+
         '<button class="mpw-chip'+(df.ahead===1?' on':'')+'" onclick="mpwDraftVal(\'ahead\',1)">'+_t('ערב לפני')+'</button></div>';}
    h+='<button class="mpw-save" id="mpw-dsv"'+(df.txt.trim()?'':' disabled')+' onclick="mpwDraftSave(\''+s+'\')">'+_t('שמור')+'</button>';
    h+='<button class="mpw-done" id="mpw-nx"'+(op.length||df.txt.trim()?'':' disabled')+' onclick="mpwWizNext()">'+_t('הבא')+'</button>';
    if(!op.length)h+='<button class="mpw-link" onclick="mpwWizNext()">'+_t('לדלג')+'</button>';}
`;

const DRAFT_FNS = String.raw`/* the meal being written on the meal step: its words and its own time, kept while the form is drawn
   again, and added only by "שמור" (14 Dec) */
var _mpwDraft=null;
function mpwDraftInit(s,w){
  if(_mpwDraft&&_mpwDraft.s===s)return _mpwDraft;
  var op=w.opts[s]||[],last=null,i;for(i=op.length-1;i>=0;i--)if(op[i].at||op[i].mins||op[i].ahead){last=op[i];break;}
  _mpwDraft={s:s,txt:'',it:null,at:(last&&last.at)||w.at[s]||'',mins:(last&&last.mins)||w.mins[s]||0,ahead:(last&&last.ahead)||w.ahead[s]||0};
  return _mpwDraft;
}
function mpwDraftOk(){var df=_mpwDraft,ok=!!(df&&df.txt.trim()),a=document.getElementById('mpw-dsv'),b=document.getElementById('mpw-nx'),o;
  if(a)a.disabled=!ok;if(b){o=mpwLoad();b.disabled=!(ok||(o.wiz&&((o.wiz.opts[df.s]||[]).length)));}}
function mpwDraftTxt(v){if(!_mpwDraft)return;_mpwDraft.txt=String(v||'');if(_mpwDraft.it&&mpwItemName(_mpwDraft.it)!==_mpwDraft.txt)_mpwDraft.it=null;mpwDraftOk();}
function mpwDraftPick(s,i){var o=mpwLoad(),it=((o.hist||{})[s]||[])[i];if(!it||!_mpwDraft)return;
  _mpwDraft.it={t:it.t,src:it.src,id:it.id};_mpwDraft.txt=mpwItemName(_mpwDraft.it);renderWeekPlan();}
function mpwDraftOut(){if(!_mpwDraft)return;_mpwDraft.it={t:'out',src:'out'};_mpwDraft.txt=mpwItemName(_mpwDraft.it);renderWeekPlan();}
function mpwDraftVal(k,v,set){if(!_mpwDraft)return;
  if(k==='at'&&set){if(!/^\d\d?:\d\d$/.test(v)||_mpwDraft.at===v)return;_mpwDraft.at=v;}
  else _mpwDraft[k]=_mpwDraft[k]===v?(k==='at'?'':0):v;
  renderWeekPlan();}
/* the words become a meal - a saved recipe or product when they are its name - carrying its own time */
function mpwDraftSave(s,quiet){
  var df=_mpwDraft,v=df?df.txt.trim().slice(0,120):'';if(!v)return;
  var it=df.it,lv=v.toLowerCase();
  if(!it){loadRecipes().forEach(function(r){if(!it&&r&&r.title&&String(r.title).trim().toLowerCase()===lv)it={t:r.title,src:'r',id:r.id};});
    if(!it)myProdLoad().forEach(function(p){if(!it&&p&&p.name&&String(p.name).trim().toLowerCase()===lv)it={t:p.name,src:'p',id:p.id};});
    it=it||{t:v,src:'x'};}
  it=JSON.parse(JSON.stringify(it));
  if(df.at)it.at=df.at;if(df.mins&&it.src!=='out')it.mins=df.mins;if(df.ahead&&it.src!=='out')it.ahead=df.ahead;
  var o=mpwLoad();if(!o.wiz)return;var L=o.wiz.opts[s]=o.wiz.opts[s]||[];
  L=o.wiz.opts[s]=L.filter(function(y){return !mpwSame(it,y);});L.push(it);mpwSave(o);
  df.txt='';df.it=null;
  if(!quiet)renderWeekPlan();
}
/* a saved meal back into the form, to change its words or its time */
function mpwDraftEdit(s,i){var o=mpwLoad(),L=o.wiz&&o.wiz.opts[s],it=L&&L[i];if(!it||!_mpwDraft)return;
  L.splice(i,1);mpwSave(o);
  _mpwDraft.it=it.src==='x'?null:{t:it.t,src:it.src,id:it.id};_mpwDraft.txt=mpwItemName(it);
  _mpwDraft.at=it.at||'';_mpwDraft.mins=it.mins||0;_mpwDraft.ahead=it.ahead||0;renderWeekPlan();
  var x=document.getElementById('mpw-wi');if(x)x.focus();}
`;

/* ---------- 2: the week, a card per day that swipes ---------- */
const SPREAD_OLD = String.raw`  for(i=0;i<days.length;i++){d=days[i];x=o.days[d]||{};dv=mpwDayVals(o,d);
    h+='<div class="mpw-card mpw-dy"><div class="mpw-dyh"><b>'+esc(dfmt(mpwDate(d),{weekday:'long'}))+'</b><small>'+
       (d===todayStr()?_t('היום')+' · ':'')+esc(dfmt(mpwDate(d),{day:'numeric',month:'numeric'}))+
       (tr&&dv.n&&!dv.miss?' · '+_t('{n} קק"ל',{n:dv.t.kcal}):'')+'</small></div>';
    var shown=rows(x);
    for(j=0;j<shown.length;j++){s=shown[j];it=x[s];
      h+='<div class="mpw-row"><button class="mpw-rb" onclick="mpwOpenDay(\''+d+'\',\''+s+'\')">'+mpwKindIc(s,it&&it.t)+'<span class="mpw-k">'+mpwSlotName(s)+'</span>'+
         (it&&it.t?'<b class="mpw-n">'+esc(mpwItemName(it))+'</b>'+(it.left?'<span class="mpw-prep">'+_t('שאריות')+'</span>':it.prep?'<span class="mpw-prep">'+_t('מוכן מראש')+'</span>':'')
                 :'<span class="mpw-add">'+_t('להוסיף')+'<i>+</i></span>')+'</button>'+
         (it&&it.t?'<button class="mpw-rx" onclick="mpwRowDel(\''+d+'\',\''+s+'\')" aria-label="'+esc(_t('להסיר'))+': '+esc(mpwItemName(it))+'">&times;</button>':'')+'</div>';}
    h+='</div>'+mpwSugHTML(o,d,dv);}
`;
const SPREAD_NEW = String.raw`  if(_mpwDayIx==null||_mpwDayIx>=days.length)_mpwDayIx=Math.max(0,days.indexOf(todayStr()));
  h+='<div class="mpw-dsw" onscroll="mpwDaysScroll(this)">';
  for(i=0;i<days.length;i++){d=days[i];x=o.days[d]||{};dv=mpwDayVals(o,d);
    h+='<section class="mpw-slide"><div class="mpw-card mpw-dy"><div class="mpw-dyh"><b>'+esc(dfmt(mpwDate(d),{weekday:'long'}))+'</b><small>'+
       (d===todayStr()?_t('היום')+' · ':'')+esc(dfmt(mpwDate(d),{day:'numeric',month:'numeric'}))+
       (tr&&dv.n&&!dv.miss?' · '+_t('{n} קק"ל',{n:dv.t.kcal}):'')+'</small></div>';
    var ev=mpwDayEvents(o,d,days,rows(x));
    for(j=0;j<ev.length;j++){var e=ev[j];s=e.s;it=e.it;
      if(e.cook){var ck=_mpwCk===e.d+'|'+s;
        h+='<div class="mpw-row mpw-ck"><button class="mpw-rb" aria-expanded="'+ck+'" onclick="mpwCookOpen(\''+e.d+'\',\''+s+'\')">'+
           '<span class="mpw-ki"><svg viewBox="0 0 24 24"><path d="M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM2.5 10h19M9 6.5c0-1 1-1 1-2M14 6.5c0-1 1-1 1-2"/></svg></span>'+
           '<span class="mpw-k">'+(e.at?mpwHM(e.at):'')+'</span><span class="mpw-n">'+esc(_t('לבשל: {x}',{x:mpwItemName(it)}))+'</span></button></div>';
        if(ck)h+='<div class="mpw-ckx"><div class="mpw-lab">'+_t('מתי מבשלים?')+'</div><div class="mpw-chips">'+
           '<button class="mpw-chip'+(it.prep?'':' on')+'" onclick="mpwCookSet(\''+e.d+'\',\''+s+'\',\'prep\',0)">'+_t('באותו יום')+'</button>'+
           '<button class="mpw-chip'+(it.prep?' on':'')+'" onclick="mpwCookSet(\''+e.d+'\',\''+s+'\',\'prep\',1)">'+_t('ערב לפני')+'</button>'+
           '<label class="mpw-chip mpw-tm on">'+mpwHM(e.at)+'<input type="time" value="'+esc(e.at)+'" onblur="mpwCookSet(\''+e.d+'\',\''+s+'\',\'at\',this.value)"></label></div></div>';
        continue;}
      h+='<div class="mpw-row"><button class="mpw-rb" onclick="mpwOpenDay(\''+d+'\',\''+s+'\')">'+mpwKindIc(s,it&&it.t)+'<span class="mpw-k">'+mpwSlotName(s)+
         (it&&it.at?'<small>'+mpwHM(it.at)+'</small>':'')+'</span>'+
         (it&&it.t?'<b class="mpw-n">'+esc(mpwItemName(it))+'</b>'+(it.left?'<span class="mpw-prep">'+_t('שאריות')+'</span>':it.prep?'<span class="mpw-prep">'+_t('מוכן מראש')+'</span>':'')
                 :'<span class="mpw-add">'+_t('להוסיף')+'<i>+</i></span>')+'</button>'+
         (it&&it.t?'<button class="mpw-rx" onclick="mpwRowDel(\''+d+'\',\''+s+'\')" aria-label="'+esc(_t('להסיר'))+': '+esc(mpwItemName(it))+'">&times;</button>':'')+'</div>';}
    h+='</div>'+mpwSugHTML(o,d,dv)+'</section>';}
  h+='</div><div class="mpw-dots mpw-dd" aria-hidden="true">';for(i=0;i<days.length;i++)h+='<i'+(i===_mpwDayIx?' class="on"':'')+'></i>';h+='</div>';
`;

const DAY_FNS = String.raw`/* ── the week as a card per day, and each day as a schedule (14 Dec) ── */
var _mpwDayIx=null,_mpwCk='';
function mpwMin(v){var m=String(v||'').match(/^(\d\d?):(\d\d)$/);return m?(+m[1])*60+(+m[2]):-1;}
function mpwHMof(n){n=((n%1440)+1440)%1440;return (n<600?'0':'')+Math.floor(n/60)+':'+(n%60<10?'0':'')+(n%60);}   // i18n-exempt: a stored clock value
/* a day's meals in time order, with a line for the cooking: before a meal cooked that day, or on the evening
   before for one made ahead (on the meal's own day when the evening before is not planned) */
function mpwDayEvents(o,d,days,shown){
  var x=o.days[d]||{},ev=[],i,s,it,t;
  function cookOf(dd,ss,ii,same){
    if(!ii||!ii.t||ii.src==='out'||ii.src==='p'||ii.left)return;
    if(!same&&!ii.prep)return;
    var at=ii.cookAt||(ii.prep&&!same?'20:00':(ii.at&&ii.mins?mpwHMof(mpwMin(ii.at)-ii.mins):''));   // i18n-exempt: a clock value
    if(!ii.prep&&(ii.mins||0)<15)return;   // five minutes is putting it together, not cooking
    ev.push({cook:1,d:dd,s:ss,it:ii,at:at,k:at?mpwMin(at):-1});}
  for(i=0;i<shown.length;i++){s=shown[i];it=x[s];
    t=it&&it.at?mpwMin(it.at):mpwMin(MPW_TIMES[s.replace(/\d$/,'')][1]);
    ev.push({s:s,it:it,k:t+(i*.01)});
    if(it&&!it.prep)cookOf(d,s,it,1);
    else if(it&&it.prep&&days.indexOf(mpwDayAdd(d,-1))<0)cookOf(d,s,it,1);}
  var nx=mpwDayAdd(d,1),y=o.days[nx]||{};
  if(days.indexOf(nx)>=0)for(s in y)if(y[s]&&y[s].prep)cookOf(nx,s,y[s],0);
  ev.sort(function(a,b){return a.k-b.k;});
  return ev;
}
function mpwDayAdd(d,n){var t=mpwDate(d);t.setDate(t.getDate()+n);
  return t.getFullYear()+'-'+(t.getMonth()<9?'0':'')+(t.getMonth()+1)+'-'+(t.getDate()<10?'0':'')+t.getDate();}   // i18n-exempt: a date key
function mpwCookOpen(d,s){var k=d+'|'+s;_mpwCk=_mpwCk===k?'':k;var y=window.scrollY;renderWeekPlan();window.scrollTo(0,y);}
function mpwCookSet(d,s,k,v){
  var o=mpwLoad(),it=(o.days[d]||{})[s];if(!it)return;
  if(k==='prep'){it.prep=v?1:0;delete it.cookAt;}
  else{if(!/^\d\d?:\d\d$/.test(v)||it.cookAt===v)return;it.cookAt=v;}
  mpwSave(o);var y=window.scrollY;renderWeekPlan();window.scrollTo(0,y);
}
/* which day is in front: the card nearest the row's middle */
function mpwDaysScroll(el){
  if(el._raf)return;el._raf=requestAnimationFrame(function(){el._raf=0;
    var r=el.getBoundingClientRect(),mid=r.left+r.width/2,best=0,bd=1e9,i,c,q;
    for(i=0;i<el.children.length;i++){c=el.children[i].getBoundingClientRect();q=Math.abs(c.left+c.width/2-mid);if(q<bd){bd=q;best=i;}}
    if(best===_mpwDayIx)return;_mpwDayIx=best;
    var dots=document.querySelectorAll('.mpw-dd i');for(i=0;i<dots.length;i++)dots[i].className=i===best?'on':'';});
}
function mpwDaysShow(){var el=document.querySelector('.mpw-dsw'),c=el&&el.children[_mpwDayIx||0];if(!c)return;
  var r=el.getBoundingClientRect(),q=c.getBoundingClientRect();el.scrollLeft+=(q.left+q.width/2)-(r.left+r.width/2);}
`;

const CSS = String.raw`/* the meal step's own save, and the week as swiping day cards (14 Dec) */
html body.mod-nutrition .mpw-save{display:block;width:100%;margin:18px 0 4px;padding:13px 12px;border:none;border-radius:18px;cursor:pointer;font-family:inherit;
  font-size:16px;font-weight:800;color:var(--nu-ink);background:var(--nu-ground);box-shadow:-3px -3px 8px var(--nu-lit),4px 5px 10px var(--nu-shade-soft)}
html body.mod-nutrition .mpw-save[disabled]{opacity:.45;cursor:default}
html body.mod-nutrition .mpw-pk .mpw-pkn{width:auto;height:auto;display:inline-flex;align-items:baseline;gap:7px;font-size:15px;font-weight:800;color:var(--nu-ink)}
html body.mod-nutrition .mpw-pkn small{font-size:12.5px;font-weight:700;color:var(--nu-muted)}
html body.mod-nutrition .mpw-dsw{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none;
  margin:0 -18px;padding:4px 18px 10px;scroll-padding-inline:18px}
html body.mod-nutrition .mpw-dsw::-webkit-scrollbar{display:none}
html body.mod-nutrition .mpw-slide{flex:0 0 calc(100% - 22px);min-width:0;scroll-snap-align:center}
html body.mod-nutrition .mpw-slide .mpw-card{margin-bottom:12px}
html body.mod-nutrition .mpw-dd{margin:2px 0 16px}
html body.mod-nutrition .mpw-dots.mpw-dd i{width:8px;height:8px;border-radius:50%}
html body.mod-nutrition .mpw-k small{display:block;margin-top:2px;font-size:12.5px;font-weight:700;color:var(--nu-muted);unicode-bidi:plaintext}
html body.mod-nutrition .mpw-ck .mpw-n{font-size:14.5px;font-weight:700;color:var(--nu-muted)}
html body.mod-nutrition .mpw-ck .mpw-k{font-size:13px;font-weight:700;unicode-bidi:plaintext}
html body.mod-nutrition .mpw-ck .mpw-ki{width:30px;height:30px;box-shadow:inset 1px 1px 3px var(--nu-shade-soft),inset -1px -1px 3px var(--nu-lit)}
html body.mod-nutrition .mpw-ckx{padding:0 0 12px}
html body.mod-nutrition .mpw-ckx .mpw-lab{margin-top:2px}
`;

const PAIRS = [
  [STEP_OLD, STEP_NEW],
  ["/* the kinds she gave, alternating over the days she chose. A recipe that\n", DRAFT_FNS + "/* the kinds she gave, alternating over the days she chose. A recipe that\n"],
  // no more auto-add on every choice: the words wait in the draft
  ["function mpwWizSet(fn){\n" +
   "  /* words still waiting in the field are a meal she wrote: keep them before the screen is drawn again */\n" +
   "  var pe=document.getElementById('mpw-wi'),o0;\n" +
   "  if(pe&&pe.value.trim()&&(o0=mpwLoad()).wiz&&o0.wiz.step==='meal')mpwWizType(mpwWizMeals(o0.wiz)[o0.wiz.q],1);\n" +
   "  var o=mpwLoad();if(!o.wiz)return;fn(o.wiz,o);mpwSave(o);renderWeekPlan();\n" +
   "}\n",
   "function mpwWizSet(fn){var o=mpwLoad();if(!o.wiz)return;fn(o.wiz,o);mpwSave(o);renderWeekPlan();}\n"],
  ["  var pe=document.getElementById('mpw-wi'),o0;   // a kind still in the field is added, not lost\n" +
   "  if(pe&&pe.value.trim()&&(o0=mpwLoad()).wiz&&o0.wiz.step==='meal')mpwWizType(mpwWizMeals(o0.wiz)[o0.wiz.q],1);\n",
   "  var o0=mpwLoad();   // a meal still in the form is saved with what was chosen for it, not lost\n" +
   "  if(_mpwDraft&&_mpwDraft.txt.trim()&&o0.wiz&&o0.wiz.step==='meal')mpwDraftSave(mpwWizMeals(o0.wiz)[o0.wiz.q],1);\n"],
  // each meal its own time, how long, and when it is made
  ["      it.prep=w.ahead[s]===1?1:0;if(w.at[s])it.at=w.at[s];else delete it.at;if(w.mins[s])it.mins=w.mins[s];else delete it.mins;\n",
   "      var ah=it.ahead!=null?it.ahead:w.ahead[s],tm=it.at||w.at[s],mn=it.mins||w.mins[s];delete it.ahead;\n" +
   "      it.prep=ah===1?1:0;if(tm)it.at=tm;else delete it.at;if(mn)it.mins=mn;else delete it.mins;\n"],
  ["      if(s==='snack')for(var c=2;c<=(w.nsnack||1);c++){var e=JSON.parse(JSON.stringify(list[n%list.length]));n++;delete e.left;e.prep=it.prep;o.days[d]['snack'+c]=e;}}\n",
   "      if(s==='snack')for(var c=2;c<=(w.nsnack||1);c++){var e=JSON.parse(JSON.stringify(list[n%list.length]));n++;delete e.left;\n" +
   "        e.prep=(e.ahead!=null?e.ahead:w.ahead[s])===1?1:0;delete e.ahead;if(!e.at&&w.at[s])e.at=w.at[s];if(!e.mins&&w.mins[s])e.mins=w.mins[s];o.days[d]['snack'+c]=e;}}\n"],
  ["  delete o.wiz;mpwSave(o);_mpwView='week';renderWeekPlan();window.scrollTo(0,0);\n}\nfunction mpwStartRender(){",
   "  delete o.wiz;_mpwDraft=null;_mpwDayIx=null;mpwSave(o);_mpwView='week';renderWeekPlan();window.scrollTo(0,0);\n}\nfunction mpwStartRender(){"],
  [SPREAD_OLD, SPREAD_NEW],
  ["  document.getElementById('content').innerHTML=h+'</div>';\n}\n/* back to where the planning began: יומי, or the home screen */\n",
   "  document.getElementById('content').innerHTML=h+'</div>';mpwDaysShow();\n}\n" + DAY_FNS + "/* back to where the planning began: יומי, or the home screen */\n"],
  ["html body.mod-nutrition .mpw-pel{", CSS + "html body.mod-nutrition .mpw-pel{"],
];

let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of PAIRS) {
  const from = rev ? b : a, to = rev ? a : b;
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor count', n, JSON.stringify(from.slice(0, 100))); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log(rev ? 'reversed' : 'applied', PAIRS.length);
