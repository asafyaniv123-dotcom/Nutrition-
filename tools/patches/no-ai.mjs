/* no-ai: the app for somebody who switched the AI off (Asaf's card, 2 Jan 2027, pictures product-strategy/no-ai/).
 * One place to change it: "AI באפליקציה" in the home menu. Nutrition: food search, barcode, own values. The home line asks where a
 * sentence goes, planning asks when. Everywhere else only what needs the AI goes away. With the AI on nothing changes but the row.
 * On top of one-approval.mjs. Keys: node tools/add-keys-no-ai.mjs. Test: node tools/test-no-ai.mjs
 * Run: node tools/patches/no-ai.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const R = String.raw;
const CSS = R`/* ── THE APP WITHOUT THE AI ── (2 Jan) */
.aio-row{display:flex;align-items:center;gap:12px;width:100%;border:none;border-radius:18px;padding:12px 14px;font-family:inherit;text-align:start;cursor:pointer;color:var(--nu-ink,#4a453f);background:var(--nu-ground,#e9e7e3);
  box-shadow:-3px -3px 8px var(--nu-lit,rgba(255,255,255,.95)),4px 5px 12px var(--nu-shade-soft,rgba(176,168,156,.28))}
.aio-row>span{flex:1;min-width:0}.aio-row b{display:block;font-size:17px;font-weight:800;line-height:1.3}.aio-row small{display:block;font-size:14px;font-weight:500;color:var(--nu-muted,#6d675e);line-height:1.4;margin-top:1px}
.aio-row em{flex:none;font-style:normal;font-size:15px;font-weight:800;color:var(--nu-muted,#6d675e)}.aio-row+.aio-row{margin-top:9px}
#areas-list .aio-row{margin:22px 0 8px}
.aio-i{flex:none;width:50px;height:50px;margin:-4px 0;border-radius:50%;background-repeat:no-repeat;background-size:300% 300%}.aio-i.m{background-size:cover}
.aio-row .ws-pz,.aio-h .ws-pz{--z:50px;margin:-5px 0;background-color:var(--nu-ground,#e9e7e3);background-blend-mode:multiply}
.aio-sw{flex:none;width:54px;height:32px;border-radius:16px;position:relative;box-shadow:inset 2px 3px 6px var(--nu-shade,rgba(176,168,156,.44)),inset -2px -2px 5px var(--nu-lit,rgba(255,255,255,.95))}
.aio-sw::after{content:"";position:absolute;top:4px;inset-inline-start:4px;width:24px;height:24px;border-radius:50%;background:#f3f1ec;box-shadow:1px 2px 5px rgba(120,110,95,.5);transition:inset-inline-start .2s}
.aio-sw.on{background:linear-gradient(90deg,#f6c25e,#f0a92e)}.aio-sw.on::after{inset-inline-start:26px}
.aio-h{font-size:17px;font-weight:800;margin:20px 4px 4px;color:var(--nu-ink,#4a453f)}
.aio-l{display:flex;align-items:center;gap:10px;padding:10px 0;color:var(--nu-ink,#4a453f)}.aio-l+.aio-l{box-shadow:inset 0 1px 0 var(--nu-shade-soft,rgba(176,168,156,.28))}
.aio-l b{display:block;font-size:16px;font-weight:800}.aio-l small{display:block;font-size:14px;line-height:1.4;font-weight:500;color:var(--nu-muted,#6d675e)}
.aio-t{display:block;border:none;background:none;font:inherit;font-size:15px;font-weight:700;color:var(--nu-ink,#4a453f);text-decoration:underline;text-underline-offset:3px;padding:14px 4px;text-align:start;cursor:pointer}
#settings-view .prv{overflow:visible;margin:0;padding:0 8px;-webkit-mask:none;mask:none;color:var(--nu-ink,#4a453f)}#settings-view .prv .ws-pz{background-color:var(--nu-ground,#e9e7e3);filter:none}
.nf{scroll-margin-top:165px;border-radius:22px;padding:16px;margin:14px 0;text-align:start;color:var(--nu-ink,#4a453f);background:var(--nu-ground,#e9e7e3);box-shadow:-4px -4px 10px var(--nu-lit,rgba(255,255,255,.95)),5px 6px 15px var(--nu-shade,rgba(176,168,156,.44))}
.nf h4{margin:0 0 10px;font-size:19px;font-weight:800;line-height:1.3}.nf .co-in{width:100%;height:50px;box-sizing:border-box;padding:0 14px}
.nf input:focus{outline:2px solid #b07a1e;outline-offset:1px}
.nf-b{display:flex;gap:10px;margin-top:12px}.nf-b button,.nf-go{flex:1;min-height:48px;border:none;border-radius:15px;padding:6px 8px;font:inherit;font-size:15px;font-weight:700;color:inherit;cursor:pointer;background:var(--nu-ground,#e9e7e3);
  box-shadow:-3px -3px 7px var(--nu-lit,rgba(255,255,255,.95)),3px 4px 9px var(--nu-shade,rgba(176,168,156,.44))}
.nf-go{display:block;width:100%;font-size:17px;font-weight:800;min-height:54px;margin-top:14px;border-bottom:3px solid #f0a92e}
.nf-r{display:flex;align-items:baseline;gap:10px;width:100%;border:none;background:none;font:inherit;color:inherit;text-align:start;padding:12px 2px;cursor:pointer}.nf-r+.nf-r{box-shadow:inset 0 1px 0 var(--nu-shade-soft,rgba(176,168,156,.28))}
.nf-r b{flex:1;min-width:0;font-size:16px;font-weight:700;line-height:1.35;overflow-wrap:anywhere}.nf-r small{flex:none;max-width:46%;font-size:14px;color:var(--nu-muted,#6d675e)}
.nf-n{font-size:18px;font-weight:800;line-height:1.35;overflow-wrap:anywhere}.nf-m{font-size:16px;font-weight:600;line-height:1.5;margin:4px 0 12px}
.nf-q{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:14px 0 6px;font-size:16px;font-weight:700}
.nf-s{display:flex;align-items:center;gap:10px}.nf-s button{flex:none;width:46px;height:46px;border:none;border-radius:50%;font:inherit;font-size:24px;line-height:1;color:inherit;cursor:pointer;background:var(--nu-ground,#e9e7e3);
  box-shadow:-3px -3px 7px var(--nu-lit,rgba(255,255,255,.95)),3px 4px 9px var(--nu-shade,rgba(176,168,156,.44))}
.nf-s input,.nf-s b{width:84px;min-width:0;border:none;background:none;font:inherit;font-size:22px;font-weight:800;color:inherit;text-align:center;padding:6px 0;font-variant-numeric:tabular-nums;-moz-appearance:textfield}.nf-s b{font-size:18px}
.nf-tm{position:relative}.nf-tm b{display:block;font-size:22px}.nf-tm input{position:absolute;inset:0;width:100%;height:100%;opacity:0}.nf-s input::-webkit-inner-spin-button{display:none}
.nf-c{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0}.nf-c button,.nf-c label{position:relative;flex:1 1 auto;min-height:42px;border:none;border-radius:13px;padding:6px 10px;font:inherit;font-size:15px;font-weight:700;color:inherit;cursor:pointer;display:flex;align-items:center;justify-content:center;
  background:var(--nu-ground,#e9e7e3);box-shadow:-2px -2px 6px var(--nu-lit,rgba(255,255,255,.95)),3px 3px 8px var(--nu-shade-soft,rgba(176,168,156,.28))}
.nf-c .on{box-shadow:inset 2px 3px 6px var(--nu-shade,rgba(176,168,156,.44)),inset -2px -2px 5px var(--nu-lit,rgba(255,255,255,.95));color:#7a4e14}
.nf-c label input{position:absolute;inset:0;width:100%;height:100%;opacity:0;border:none}
.nf-e{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.nf-e label{font-size:15px;font-weight:700}.nf-e .co-in{margin-top:5px}
.aio-w h4{margin:12px 4px;font-size:18px;font-weight:800;color:var(--nu-ink,#4a453f);text-align:start}
html body.ai-off #fcb,body.ai-off .plv-lamp,body.ai-off .rbx-smart,body.ai-off .wtk-in,body.ai-off .mpp-read,body.ai-off .bst-ask{display:none!important}
`;
const JS = R`/* ── THE APP WITHOUT THE AI ── (Asaf's card, 2 Jan) for somebody who switched it off. One place changes it, a row in the home
   menu, and its screen says what each area does either way. */
var _drAi='',_drFrom=false;
function aicOff(){try{return !!SYNC_SERVER&&localStorage.getItem(AIC_KEY)==='0';}catch(e){return false;}}
function aicPaint(){document.body.classList.toggle('ai-off',aicOff());}
aicPaint();
function aioIc(a){var n=HOME_SEAT[a];return '<i class="aio-i'+(n==null?' m':'')+'" style="background-image:url('+liveBase()+'assets/'+(n==null?'home-moon':'home-seats')+'.webp)'+
  (n==null?'':';background-position:'+(n%3*50)+'% '+(Math.floor(n/3)*50)+'%')+'"></i>';}
function aioRow(ic,t,s,on,end){return '<button class="aio-row" onclick="'+on+'">'+ic+'<span><b>'+t+'</b>'+(s?'<small>'+s+'</small>':'')+'</span>'+(end||'')+'</button>';}
function aioMenuRow(){return aioRow('<i class="ws-pz" style="'+rfPzStyle('spark')+'"></i>',_t('AI באפליקציה'),_t('להדליק או לכבות, ומה זה משנה'),'aioOpen()','<em>'+(aicOk()?_t('פועל|AI'):_t('כבוי|AI'))+' &rsaquo;</em>');}
function aioOpen(){_drFrom=drawerIsSettings();_drAi='ai';setDrawerView(true);}
function aioBack(){
  if(_drAi==='text')_drAi='ai';
  else if(_drAi){_drAi='';if(!_drFrom){setDrawerView(false);return;}}
  else{setDrawerView(!drawerIsSettings());return;}
  setDrawerView(true);
}
function aioScreen(){
  if(_drAi==='text')return '<div class="prv">'+aicText()+'</div>';
  var on=aicOk(),L=[['nutrition',_t('תזונה'),on?_t('כותבים, אומרים או מצלמים מה אכלת'):_t('חיפוש מאכל, ברקוד או ערכים שלך')],
    ['fitness',_t('כושר'),on?_t('בקשה במילים, ושיחה עם מיפ על האימון'):_t('כל האימונים, הטיימר והמעקב')],
    ['planning',_t('תכנון זמן'),on?_t('משפט אחד, והכול נכנס ליומן'):_t('כותבים משימה ובוחרים יום ושעה')],
    ['endofday',_t('סיכום השבוע'),on?_t('מכתב אישי על השבוע שלך'):_t('הכול מופיע, בלי המכתב של מיפ')],
    ['closet',_t('הארון שלי'),on?_t('מזהה לבד איזה בגד צילמת'):_t('מצלמים ובוחרים איזה בגד זה')]];
  return '<button class="aio-row" role="switch" aria-checked="'+on+'" onclick="aicSet(!aicOk())"><span><b>'+(on?_t('ה־AI פועל'):_t('ה־AI כבוי'))+'</b><small>'+(on?_t('לחיצה מכבה אותו מיד'):_t('לחיצה מדליקה אותו מיד'))+
    '</small></span><i class="aio-sw'+(on?' on':'')+'"></i></button><div class="aio-h">'+(on?_t('מה ה־AI עושה כאן'):_t('ככה זה עובד בלי AI'))+'</div>'+
    L.map(function(x){return '<div class="aio-l">'+aioIc(x[0])+'<div><b>'+x[1]+'</b><small>'+x[2]+'</small></div></div>';}).join('')+
    '<button class="aio-t" onclick="_drAi=\'text\';setDrawerView(true)">'+_t('מה נשלח ל־AI, ולמי')+'</button>';
}
/* what was eaten, by hand: a search in the food tables, a barcode, or the person's own numbers */
var _nf={v:'find',q:''},_nfT=0;
function nfHTML(){return '<div class="nf" id="nf">'+nfBody()+'</div>';}
function nfPaint(){var e=document.getElementById('nf');if(!e)return;
  if(_nf.v==='find'&&document.getElementById('nf-q')){document.getElementById('nf-l').innerHTML=nfList();return;}   // typing goes on in the same field
  e.innerHTML=nfBody();}
function nfGo(v){_nf.v=v;nfPaint();}
function nfType(v){_nf.q=_fdbQ=v;clearTimeout(_nfT);if(_foodsState!=='ready')foodsLoad(nfPaint);nfPaint();
  if(v.trim().length>1)_nfT=setTimeout(function(){offLive(v.trim());},650);}
function nfList(){
  if(!_nf.q.trim())return '';
  if(_foodsState==='error')return '<div class="nf-m">'+_t('לא הצלחתי לטעון את המאגר. בדוק חיבור ונסה שוב.')+'</div>';
  if(_foodsState!=='ready')return '<div class="nf-m">'+_t('טוען את המאגר…')+'</div>';
  var r=foodSearch(_nf.q).slice(0,6);
  if(!r.length)return '<div class="nf-m" style="margin-top:12px">'+_t('לא מצאתי מאכל כזה. אפשר לחפש במילה אחרת, או להזין ערכים.')+'</div>';
  return r.map(function(f){return '<button class="nf-r" data-id="'+esc(String(f.id))+'" onclick="nfPick(this.dataset.id)"><b>'+esc(f.n)+'</b><small>'+_t('{n} קק"ל ל־100 גרם',{n:f.k})+'</small></button>';}).join('');
}
function nfKinds(){var c=addKind(),K=[['breakfast',_t('בוקר|ארוחה')],['lunch',_t('צהריים|ארוחה')],['dinner',_t('ערב|ארוחה')],['snack',_t('חטיף')],['drink',_t('משקה')]];
  return '<div class="nf-c">'+K.map(function(k){return '<button class="'+(k[0]===c?'on':'')+'" aria-pressed="'+(k[0]===c)+'" onclick="nfKeep();addKindSet(\''+k[0]+'\');nfPaint()">'+k[1]+'</button>';}).join('')+'</div>';}
function nfBody(){
  var h='<h4>'+_t('מה אכלת?')+'</h4>',f,o,U;
  if(_nf.v==='pick'&&(f=fdbFind(fdbPick))){
    U=['g'];o=foodUnitOf(f.n).k;if(_fdbUnit.k!=='g')o=_fdbUnit.k;if(o==='g')o=_nf.u||'';if(o){_nf.u=o;U=[o,'g'];}
    return h+'<div class="nf-n">'+esc(f.n)+'</div>'+(U.length>1?'<div class="nf-c" style="margin-top:12px">'+U.map(function(k){return '<button class="'+(k===_fdbUnit.k?'on':'')+'" onclick="fdbSetUnit(\''+k+'\')">'+unitDef(k).t+'</button>';}).join('')+'</div>':'')+
      '<div class="nf-q"><span>'+(_fdbUnit.k==='g'?_t('כמה גרם?'):_t('כמה {unit}?',{unit:unitDef(_fdbUnit.k).many}))+'</span><span class="nf-s"><button onclick="nfStep(1)" aria-label="'+_t('עוד|כמות')+'">+</button>'+
      '<input id="nf-g" type="number" inputmode="decimal" value="'+fdbGrams+'" aria-label="'+_t('כמות')+'" oninput="fdbGrams=Math.max(0,parseFloat(this.value)||0);nfSum()"><button onclick="nfStep(-1)" aria-label="'+_t('פחות|כמות')+'">&minus;</button></span></div>'+
      '<div class="nf-m" id="nf-s">'+nfSumTxt()+'</div>'+nfKinds()+'<button class="nf-go" onclick="nfAdd()">'+_t('להוסיף ליום')+'</button><button class="aio-t" onclick="fdbPick=null;nfGo(\'find\')">'+_t('חזרה לחיפוש')+'</button>';
  }
  if(_nf.v==='own'){
    o=_nf.o||(_nf.o={n:_nf.q});
    return h+'<input class="co-in" id="nf-on" maxlength="80" placeholder="'+_t('שם של מאכל')+'" value="'+esc(o.n||'')+'"><div class="nf-e">'+
      [['k',_t('קק"ל')],['p',_t('גרם חלבון')],['c',_t('גרם פחמימה')],['f',_t('גרם שומן')]].map(function(x){return '<label>'+x[1]+'<input class="co-in" id="nf-o'+x[0]+'" type="number" inputmode="decimal" min="0" value="'+esc(o[x[0]]||'')+'"></label>';}).join('')+'</div>'+
      '<div style="height:12px"></div>'+nfKinds()+'<button class="nf-go" onclick="nfOwn()">'+_t('להוסיף ליום')+'</button><button class="aio-t" onclick="nfKeep();nfGo(\'find\')">'+_t('חזרה לחיפוש')+'</button>';
  }
  return h+'<input class="co-in" id="nf-q" type="text" enterkeyhint="search" autocomplete="off" placeholder="'+_t('שם של מאכל')+'" value="'+esc(_nf.q)+'" oninput="nfType(this.value)"><div id="nf-l">'+nfList()+'</div>'+
    '<div class="nf-b"><button onclick="scanOpen()">'+_t('לסרוק ברקוד')+'</button><button onclick="_nf.o=null;nfGo(\'own\');document.getElementById(\'nf\').scrollIntoView({block:\'start\',behavior:\'smooth\'})">'+_t('להזין ערכים')+'</button></div>';
}
function nfSumTxt(){var f=fdbFind(fdbPick),a=f&&fdbAmount(f,fdbGrams);return a?_t('{n} קק"ל, {g} גרם חלבון',{n:a.kcal,g:Math.round(a.p)}):'';}
function nfSum(){var e=document.getElementById('nf-s');if(e)e.textContent=nfSumTxt();}
function nfPick(id){_nf.u='';_nf.v='pick';fdbSelect(id);nfPaint();document.getElementById('nf').scrollIntoView({block:'start',behavior:'smooth'});}
function nfStep(d){var s=_fdbUnit.k==='g'?(fdbGrams+(d<0?-1:0)<50?5:25):.5;fdbGrams=Math.max(s,Math.round((fdbGrams+d*s)*10)/10);document.getElementById('nf-g').value=fdbGrams;nfSum();}
function nfPut(m){
  var day=loadDay(curDate);m.kind=addKind();m.id=Date.now();m.time=fmtTime();m.at=Date.now();day.meals.push(m);saveDay(curDate,day);
  showToast(_t('✓ נוסף ליום'));fdbPick=null;_fdbQ='';_addKind='';_nf={v:'find',q:''};render();
}
function nfAdd(){var f=fdbFind(fdbPick);if(!f||!(fdbGrams>0))return;
  var a=fdbAmount(f,fdbGrams);
  nfPut({name:f.n,amount:_fdbUnit.k==='g'?fmtGrams(fdbGrams):nfmt(fdbGrams)+' '+unitLabel(_fdbUnit.k,fdbGrams),g:Math.round(fdbGrams*_fdbUnit.g),kcal:a.kcal,p:a.p,c:a.c,f:a.f,sod:a.sod,fib:a.fib});}
function nfKeep(){if(!document.getElementById('nf-on'))return;var v=function(k){return document.getElementById('nf-o'+k).value.trim();};_nf.o={n:v('n'),k:v('k'),p:v('p'),c:v('c'),f:v('f')};}
function nfOwn(){
  nfKeep();var o=_nf.o,n=function(k){return Math.max(0,Math.round((parseFloat(o[k])||0)*10)/10);};
  if(!o.n||!(n('k')>0)){var e=document.getElementById(o.n?'nf-ok':'nf-on');e.focus();showToast(o.n?_t('חסר כמה קק"ל'):_t('חסר שם של מאכל'));return;}
  nfPut({name:o.n,kcal:Math.round(n('k')),p:n('p'),c:n('c'),f:n('f')});
}
/* a meal pressed, a planned meal, or a sentence from the home line: the search opens with it */
function nfFrom(q,kind){
  _nf={v:'find',q:q||''};fdbPick=null;if(kind)_addKind=kind;nfPaint();
  var e=document.getElementById('nf'),i=document.getElementById('nf-q');if(!e)return;
  i.value=_nf.q;if(_nf.q)nfType(_nf.q);e.scrollIntoView({block:'start',behavior:'smooth'});i.focus({preventScroll:true});
}
/* when: a day, an hour, how long. The same card under the home line and under planning's own */
var _wh=null;
function whStart(){var n=new Date(),m=n.getHours()+1;_wh={d:todayStr(),h:m>23||m<6?'08:00':hcmdTwo(m)+':00',len:60};if(m>23)_wh.d=dayShift(1);}
function whPaint(){if(_hcmd.by==='when')hcmdPaint();else psayPaint();}
function whDay(d){if(d)_wh.d=d;whPaint();}
function whStep(d){var p=_wh.h.split(':'),m=((+p[0]*60+ +p[1]+d*30)%1440+1440)%1440;_wh.h=hcmdTwo(Math.floor(m/60))+':'+hcmdTwo(m%60);whPaint();}
function whLen(d){_wh.len=Math.max(15,Math.min(720,_wh.len+d*(_wh.len+(d<0?-1:0)<60?15:30)));whPaint();}
function whHTML(go,no){
  var t=todayStr(),m=dayShift(1),o=_wh.d!==t&&_wh.d!==m,c=function(on,x,d){return '<button class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="whDay(\''+d+'\')">'+x.charAt(0).toUpperCase()+x.slice(1)+'</button>';},
    s=function(fn,mid){return '<span class="nf-s"><button onclick="'+fn+'(1)" aria-label="'+_t('עוד|כמות')+'">+</button>'+mid+'<button onclick="'+fn+'(-1)" aria-label="'+_t('פחות|כמות')+'">&minus;</button></span>';};
  return '<div class="nf"><h4>'+_t('מתי?|משימה')+'</h4><div class="nf-c">'+c(_wh.d===t,_t('היום'),t)+c(_wh.d===m,_t('מחר'),m)+
    '<label class="'+(o?'on':'')+'">'+(o?esc(fmtDate(_wh.d)):_t('תאריך אחר'))+'<input type="date" min="'+t+'" value="'+_wh.d+'" onchange="whDay(this.value)" aria-label="'+_t('תאריך אחר')+'"></label></div>'+
    (_wh.h?'<div class="nf-q"><span>'+_t('שעה|בחירה')+'</span>'+s('whStep','<label class="nf-tm"><b>'+dpClock(+_wh.h.slice(0,2),+_wh.h.slice(3))+'</b><input type="time" value="'+_wh.h+'" aria-label="'+_t('שעה|בחירה')+'" onclick="try{this.showPicker()}catch(e){}" onchange="if(this.value){_wh.h=this.value;whPaint()}"></label>')+'</div>'+
      '<div class="nf-q"><span>'+_t('כמה זמן')+'</span>'+s('whLen','<b>'+(_wh.len%60?_t('{n} דקות',{n:_wh.len}):_t('{n} שעות',{n:_wh.len/60}))+'</b>')+'</div>':'')+
    '<button class="nf-go" onclick="'+go+'">'+_t('להכניס ליומן')+'</button><div style="display:flex;justify-content:space-between"><button class="aio-t" onclick="_wh.h=_wh.h?\'\':\'08:00\';whPaint()">'+(_wh.h?_t('בלי שעה'):_t('לבחור שעה'))+'</button>'+
    '<button class="aio-t" onclick="'+no+'">'+_t('ביטול')+'</button></div></div>';
}
function whEnd(){if(!_wh.h)return '';var p=_wh.h.split(':'),m=Math.min(1439,+p[0]*60+ +p[1]+_wh.len);return hcmdTwo(Math.floor(m/60))+':'+hcmdTwo(m%60);}
/* the home line: the person says where it goes */
function hwHTML(){
  var b=_hcmd.by,P=loadPeople().filter(function(p){return p&&p.name;}),h;
  if(b==='when')return whHTML('hwTask()','hcmdReset()');
  if(b==='who')return '<div class="nf"><h4>'+_t('על מי?|הערה')+'</h4><div class="nf-c">'+P.map(function(p){return '<button data-n="'+esc(p.name)+'" onclick="hwSave(\'person_note\',{person:this.dataset.n})">'+esc(p.name)+'</button>';}).join('')+'</div><button class="aio-t" onclick="hcmdReset()">'+_t('ביטול')+'</button></div>';
  h='<div class="aio-w"><h4>'+_t('לאן להכניס את זה?')+'</h4>';
  if(areaShown('planning'))h+=aioRow(aioIc('planning'),_t('תכנון זמן'),_t('בוחרים יום ושעה'),'hwWhen()');
  h+=aioRow(aioIc('endofday'),_t('רגע מהיום'),_t('נשמר בסיום יום'),"hwSave('moment',{})");
  if(areaShown('nutrition'))h+=aioRow(aioIc('nutrition'),_t('תזונה'),_t('מחפשים את המאכל'),'hwFood()');
  if(areaShown('people')&&P.length)h+=aioRow(aioIc('people'),_t('האנשים שלי'),_t('הערה על מישהו'),"_hcmd.by='who';hcmdPaint()");
  return h+'<button class="aio-t" onclick="hcmdReset()">'+_t('ביטול')+'</button></div>';
}
function hwWhen(){whStart();_hcmd.by='when';hcmdPaint();}
function hwTask(){hwSave('task',{date:_wh.d,time:_wh.h,end:whEnd()});}
function hwSave(k,r){var w=hcmdWrite(k,r,_hcmd.q);if(!w)return;
  hcmdClear();_hcmd={busy:false,q:'',route:null,msg:'',done:w};try{renderHomeToday();}catch(e){}hcmdPaint();}
function hwFood(){var q=_hcmd.q;hcmdReset();hcmdClear();enterModule('nutrition');setTimeout(function(){nfFrom(q);},60);}
function pwSave(){psPlace(_wh.d,{text:_psay.q,start:_wh.h,end:whEnd()},_psay.c||_dpNewColor||'lav','');_psay.q='';_psay.by=false;_psay.done=true;renderPlanning();}
/* ── THE AI RAN OUT ── (27 Dec)`;
const PAIRS = [
  ['.prv-k span{display:block;', CSS + '.prv-k span{display:block;'],
  ['/* ── THE AI RAN OUT ── (27 Dec)', JS],
  // the switch repaints whoever shows it
  [R`try{localStorage.setItem(AIC_KEY,v?'1':'0');}catch(e){}if(document.getElementById('settings-view'))try{renderSettings();}catch(x){}}`,
   R`try{localStorage.setItem(AIC_KEY,v?'1':'0');}catch(e){}aicPaint();if(document.getElementById('settings-view'))try{renderSettings();renderAreasList();hcmdMount();if(currentModule==='nutrition')render();}catch(x){}}`],
  // the text, for the screen at the start and for reading it again
  [R`  return '<div class="prv-h"><b>'+_t('פרטיות והסכמה')+'</b><span>'+_t('אישור אחד, לכל האפליקציה.')+'</span></div><div class="prv" tabindex="0">'+[
`, R`  return [
`],
  ['function aicDoorHTML(){', 'function aicText(){'],
  [R`_t('מדיניות הפרטיות באתר')+'</a>')].join('')+'</div>'+
`, R`_t('מדיניות הפרטיות באתר')+'</a>')].join('');
}
function aicDoorHTML(){
  return '<div class="prv-h"><b>'+_t('פרטיות והסכמה')+'</b><span>'+_t('אישור אחד, לכל האפליקציה.')+'</span></div><div class="prv" tabindex="0">'+aicText()+'</div>'+
`],
  ['בכל רגע בהגדרות. חלק מהדברים, כמו רישום אוכל, לא יעבדו בלי AI. מחיקת', 'בכל רגע בהגדרות, וכל השאר ממשיך לעבוד. מחיקת'],
  // the row in settings leads to the same place
  [R`<button class="set-hl" onclick="aicSet(!aicOk())" aria-pressed="'+aicOk()+'"><span><b>'+_t('שליחת מידע ל־AI')+'</b><i>'+
    _t('מה שכתבת, אמרת או צילמת נשלח כדי לענות לך')+'</i></span><em>'+(aicOk()?_t('פעיל'):_t('כבוי'))+'</em></button>'`,
   R`<button class="set-hl" onclick="aioOpen()"><span><b>'+_t('AI באפליקציה')+'</b><i>'+_t('להדליק או לכבות, ומה זה משנה')+'</i></span><em>'+(aicOk()?_t('פועל|AI'):_t('כבוי|AI'))+' &rsaquo;</em></button>'`],
  [R`  var v=document.getElementById('settings-view');if(!v)return;
  var cur=appLang(),h='';
`, R`  var v=document.getElementById('settings-view');if(!v)return;
  if(_drAi){v.innerHTML=aioScreen();return;}
  var cur=appLang(),h='';
`],
  [R`  if(on)renderSettings();
  drawerChrome();`, R`  if(!on)_drAi='';
  if(on){renderSettings();document.getElementById('settings-view').scrollTop=0;}
  drawerChrome();`],
  [R`  l.innerHTML=h;
  var c=document.getElementById('areas-count');`, R`  l.innerHTML=h+(SYNC_SERVER?aioMenuRow():'');
  var c=document.getElementById('areas-count');`],
  [R`  t.textContent=st?_t('הגדרות'):_t('מה במעקב');
  document.getElementById('areas-note').textContent=st
    ?`, R`  t.textContent=_drAi==='text'?_t('פרטיות והסכמה'):_drAi?_t('AI באפליקציה'):st?_t('הגדרות'):_t('מה במעקב');
  document.getElementById('areas-note').textContent=_drAi?'':st
    ?`],
  [R`    g.setAttribute('aria-label',st?_t('מה במעקב'):_t('הגדרות'));`, R`    g.setAttribute('aria-label',_drAi?_t('חזרה'):st?_t('מה במעקב'):_t('הגדרות'));`],
  [R`getElementById('areas-gear').addEventListener('click',function(){
    setDrawerView(!drawerIsSettings());
  });`, R`getElementById('areas-gear').addEventListener('click',aioBack);`],
  // nutrition
  [R`(trackGet().water?waterHTML:'')+coachHTML()+logHTML`, R`(trackGet().water?waterHTML:'')+(aicOff()?nfHTML():coachHTML())+logHTML`],
  [R`function kindToChat(k){
`, R`function kindToChat(k){
  if(aicOff()){nfFrom('',k);return;}
`],
  [R`  if(!el){showToast(_t('לא הצלחתי להוסיף. אפשר לכתוב את זה בשורה למטה.'));return;}`, R`  if(aicOff()){nfFrom(it.t,slot.replace(/\d$/,''));return;}
  if(!el){showToast(_t('לא הצלחתי להוסיף. אפשר לכתוב את זה בשורה למטה.'));return;}`],
  [R`function fdbPaint(){
`, R`function fdbPaint(){
  if(aicOff()){nfPaint();return;}
`],
  [R`      if(!fdbOpen){fdbOpen=true;render();}
      fdbPick=_fdbScanned.id;`, R`      if(aicOff()){_nf.v='pick';_nf.u='';}
      else if(!fdbOpen){fdbOpen=true;render();}
      fdbPick=_fdbScanned.id;`],
  [R`if(!key||_mpqBusy[key]||!SYNC_SERVER)return null;`, R`if(!key||_mpqBusy[key]||!SYNC_SERVER||aicOff())return null;`],
  [R`_mpwEstBusy[key]||!SYNC_SERVER||!mpwTracks())return;`, R`_mpwEstBusy[key]||!SYNC_SERVER||aicOff()||!mpwTracks())return;`],
  [R`if(_mpwAipBusy||!SYNC_SERVER||`, R`if(_mpwAipBusy||!SYNC_SERVER||aicOff()||`],
  [R`_mppPic=d;mppPaint();mppRead(0);});`, R`_mppPic=d;mppPaint();if(!aicOff())mppRead(0);});`],
  [R`  var any=rbxNutAny(r),n=rbxNutOf(r)||any,stale=!!any&&!rbxNutOf(r),h=`, R`  if(aicOff()&&!rbxNutAny(r))return '';
  var any=rbxNutAny(r),n=rbxNutOf(r)||any,stale=!!any&&!rbxNutOf(r)&&!aicOff(),h=`],
  // a microphone that would send its recording away is not offered; the phone's own recogniser stays
  [R`function micCan(){
  return !!(`, R`function micCan(){
  return !aicOff()&&!!(`],
  [R`if(v&&Date.now()-v.at>1500){_hvNoWords=true;`, R`if(v&&aicOff()){showToast(_t('לא נקלט כלום. אפשר לנסות שוב.'));return;}
    if(v&&Date.now()-v.at>1500){_hvNoWords=true;`],
  [R`  var v=_hv;if(!v||!SYNC_SERVER)return;`, R`  var v=_hv;if(!v||!SYNC_SERVER||aicOff())return;`],
  // the home line and planning's line
  [R`  ppmOffer(q,'ppm-out');
  _hcmd={busy:true,`, R`  if(aicOff()){_hcmd={busy:false,q:q,route:null,msg:'',done:null,by:'where'};hcmdPaint();return;}
  ppmOffer(q,'ppm-out');
  _hcmd={busy:true,`],
  [R`  sayMode(!!(_hcmd.busy||`, R`  sayMode(!!(_hcmd.by||_hcmd.busy||`],
  [R`    out.innerHTML='<div class="hcmd-card">'+mipWaitHTML(_t('חושב…'),'hcmd-mip')+'</div>';
    return;
  }
  if(_hcmd.done){`, R`    out.innerHTML='<div class="hcmd-card">'+mipWaitHTML(_t('חושב…'),'hcmd-mip')+'</div>';
    return;
  }
  if(_hcmd.by){out.innerHTML=hwHTML();return;}
  if(_hcmd.done){`],
  [R`  _psay.q=q;_psay.busy=true;_psay.items=null;_psay.msg='';_psay.done=false;
`, R`  if(aicOff()){_psay.q=q;_psay.items=null;_psay.msg='';_psay.done=false;_psay.by=true;whStart();if(_dpDate>=todayStr())_wh.d=_dpDate;el.blur();psayPaint();return;}
  _psay.q=q;_psay.busy=true;_psay.items=null;_psay.msg='';_psay.done=false;
`],
  [R`function psayCardHTML(){
`, R`function psayCardHTML(){
  if(_psay.by&&aicOff())return whHTML('pwSave()','_psay.by=false;psayReset()');
`],
  [R`    ' placeholder="'+_t('מה להכניס ללוח? למשל: כל רביעי 9–10 מדיטציה')+'"'+`, R`    ' placeholder="'+(aicOff()?_t('מה להכניס ליום הזה?'):_t('מה להכניס ללוח? למשל: כל רביעי 9–10 מדיטציה'))+'"'+`],
  // the week's letter, and Mip: without the AI he shows the area instead of answering
  [R`else if(!olpLocked())wkFetch(from);`, R`else if(!olpLocked()&&!aicOff())wkFetch(from);`],
  [R`function beemHelpOpen(){
`, R`function beemHelpOpen(){
  if(aicOff()){var k=beemHelpScreen();if(document.getElementById('tour'))return;if(areaTourStep(k,'n')){window.scrollTo(0,0);areaTour(k);}else beemStreakOpen();return;}
`],
  [R`    ['.kind-row',_t('הארוחות של היום.')`, R`    ['#nf',_t('מחפשים מה אכלת.'),_t('בוחרים מאכל וכמות, סורקים ברקוד, או מזינים ערכים שלך.')],
    ['.kind-row',_t('הארוחות של היום.')`],
  [R`    ['#psay',_t('אפשר פשוט לכתוב.'),`, R`    aicOff()?['#psay',_t('כותבים מה צריך לעשות.'),_t('לוחצים על החץ, ובוחרים יום, שעה וכמה זמן.')]:
    ['#psay',_t('אפשר פשוט לכתוב.'),`],
];
let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of rev ? [...PAIRS].reverse() : PAIRS) {
  const [x, y] = rev ? [b, a] : [a, b], n = s.split(x).length - 1;
  if (n !== 1) { console.error('expected once, found ' + n + ': ' + x.slice(0, 90)); process.exit(1); }
  s = s.replace(x, () => y);
}
fs.writeFileSync(file, s); console.log(rev ? 'reversed' : 'applied');
