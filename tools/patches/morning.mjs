/* morning (Asaf's card, 31 Dec: build in dev after the release): "הבוקר שלי". A setup in settings, a local notification in the phone
 * app, then how you slept, a few minutes of writing or breathing, and today's schedule. Strings: tools/add-keys-morning.mjs
 * Run: node tools/patches/morning.mjs [file] [--reverse]     Test: node tools/test-morning.mjs
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const R = String.raw;

const CSS = R`/* ── THE MORNING (2 Jan) ── one full screen over everything, one step at a time */
body:has(#mrg) #dev-badge{display:none!important}
.mrg{--nu-ground:#e9e7e3;--nu-lit:rgba(255,255,255,.95);--nu-shade:rgba(176,168,156,.44);--nu-ink:#4a453f;--nu-muted:#6d675e;--nu-amber:#f0a92e;
  position:fixed;inset:0;z-index:9400;background:var(--nu-ground);color:var(--nu-ink);font-size:17px;line-height:1.4;overflow-y:auto;-webkit-overflow-scrolling:touch}
.mrg-in{box-sizing:border-box;display:flex;flex-direction:column;min-height:100%;max-width:520px;margin:0 auto;padding:max(26px,calc(env(safe-area-inset-top) + 14px)) 22px max(26px,calc(env(safe-area-inset-bottom) + 12px))}
.mrg button{font:inherit;color:inherit;border:none;background:none;text-align:start;cursor:pointer}
.mrg h1,.mrg h2,.mrg h3,.mrg p{margin:0}
.mrg h1{font-size:30px;font-weight:800;line-height:1.2;text-align:center}
.mrg h2{font-size:25px;font-weight:800;line-height:1.25;text-align:center}
.mrg h3{font-size:17px;font-weight:800;margin:22px 6px 10px}
.mrg-s{color:var(--nu-muted);font-size:16.5px;font-weight:600;text-align:center;margin-top:4px!important}
.mrg-bar{display:flex;gap:7px;flex:none;margin-bottom:26px}
.mrg-bar u{flex:1;height:5px;border-radius:4px;box-shadow:inset 1px 1px 3px var(--nu-shade)}
.mrg-bar u.on{background:var(--nu-amber);box-shadow:none}
.mrg-gap{flex:1;min-height:20px}
.mrg-dish{position:relative;flex:none;margin:0 auto;background:center/100% 100% no-repeat}
.mrg-dish span{position:absolute;inset:8%}
.mrg .mrg-go{position:relative;flex:none;width:100%;min-height:58px;border-radius:20px;font-size:19px;font-weight:800;text-align:center;box-shadow:-5px -5px 12px var(--nu-lit),6px 8px 18px var(--nu-shade)}
.mrg-go::after{content:"";position:absolute;bottom:-5px;left:50%;width:120px;margin-left:-60px;height:2.5px;border-radius:2px;background:var(--nu-amber);box-shadow:0 0 9px rgba(240,169,46,.6)}
.mrg-go:disabled{opacity:.45}
.mrg .mrg-q{display:block;flex:none;margin:12px auto 0;min-height:44px;padding:0 14px;color:var(--nu-muted);font-weight:700;font-size:16.5px;text-align:center}
.mrg-fs{display:flex;justify-content:space-between;margin-top:22px}
.mrg .mrg-fs button{width:66px;padding:0;text-align:center;font-size:15px;line-height:1.25;font-weight:700;color:var(--nu-muted);display:flex;flex-direction:column;align-items:center}
.mrg-fs span{display:block;width:64px;height:64px;border-radius:50%;margin-bottom:9px;padding:1px;box-sizing:border-box;box-shadow:-5px -5px 12px var(--nu-lit),6px 8px 18px var(--nu-shade)}
.mrg .rfq-f{display:block;width:62px;height:62px;background-repeat:no-repeat;background-size:310px 217px;background-position:calc(var(--fi) * -62px) -155px;-webkit-mask:radial-gradient(closest-side,#000 71%,transparent 77%);mask:radial-gradient(closest-side,#000 71%,transparent 77%)}
.mrg .mrg-fs .on{color:#8a5a1c}
.mrg-fs .on span{box-shadow:inset 3px 4px 8px var(--nu-shade),inset -3px -3px 7px var(--nu-lit),0 0 14px rgba(240,169,46,.6)}
.mrg-ic{flex:none;width:76px;height:76px;background-repeat:no-repeat;background-size:304px 456px;background-position:calc(var(--c) * -76px) calc(var(--r) * -76px);-webkit-mask:radial-gradient(closest-side,#000 62%,transparent 98%);mask:radial-gradient(closest-side,#000 62%,transparent 98%)}
.mrg-ic.nb{background-size:60px auto;background-position:center 40%;mix-blend-mode:multiply;-webkit-mask:radial-gradient(closest-side,#000 86%,transparent 100%);mask:radial-gradient(closest-side,#000 86%,transparent 100%)}
.mrg-r .mrg-ic{width:52px;height:52px;background-size:208px 312px;background-position:calc(var(--c) * -52px) calc(var(--r) * -52px)}
.mrg-r .mrg-ic.nb{background-size:42px auto;background-position:center 40%}
.mrg .mrg-ch{display:flex;align-items:center;gap:14px;width:100%;min-height:116px;border-radius:26px;padding:14px 18px;margin-top:18px;box-shadow:-5px -5px 12px var(--nu-lit),6px 8px 18px var(--nu-shade)}
.mrg-ch>span{flex:1;min-width:0}
.mrg-ch b{display:block;font-size:21px;font-weight:800}
.mrg-ch small{display:block;font-size:16px;font-weight:600;color:var(--nu-muted)}
.mrg-ch em{font-style:normal;font-size:15px;font-weight:700;color:#8a5a1c;text-align:end;max-width:84px}
.mrg-card{border-radius:26px;padding:6px 18px;box-shadow:-5px -5px 12px var(--nu-lit),6px 8px 18px var(--nu-shade)}
.mrg-r{display:flex;align-items:center;gap:14px;min-height:60px}
.mrg-r+.mrg-r{border-top:1px solid rgba(176,168,156,.3)}
.mrg-r b{flex:1;min-width:0;font-weight:700;font-size:18px;padding:8px 0;overflow-wrap:anywhere}
.mrg-r b small{display:block;font-size:15.5px;font-weight:600;color:var(--nu-muted)}
.mrg-r time{flex:none;min-width:54px;font-weight:800;font-size:17px;color:#8a5a1c}
.mrg-none{padding:16px 0;color:var(--nu-muted);font-weight:600}
.mrg-sink{border-radius:16px;box-shadow:inset 3px 4px 8px var(--nu-shade),inset -3px -3px 7px var(--nu-lit)}
.mrg .mrg-tm,.mrg .mrg-mn{font:inherit;color:inherit;border:none;background:transparent;-webkit-appearance:none;appearance:none;outline-offset:2px;text-align:center}
.mrg .mrg-tm{padding:8px 16px;font-size:24px;font-weight:800;min-height:48px;min-width:108px}
.mrg-tm::-webkit-calendar-picker-indicator{display:none}
.mrg .mrg-mn{flex:none;padding:8px 12px;min-height:44px;font-weight:800;font-size:16px;text-align-last:center}
.mrg .mrg-sw{flex:none;position:relative;width:54px;height:44px;padding:0}
.mrg-sw::before{content:"";position:absolute;inset:6px 0;border-radius:16px;box-shadow:inset 2px 3px 6px var(--nu-shade),inset -2px -2px 5px var(--nu-lit)}
.mrg-sw.on::before{background:var(--nu-amber);box-shadow:inset 1px 2px 4px rgba(138,90,28,.35)}
.mrg-sw::after{content:"";position:absolute;top:10px;inset-inline-start:4px;width:24px;height:24px;border-radius:50%;background:var(--nu-ground);box-shadow:1px 2px 5px rgba(120,110,100,.5);transition:inset-inline-start .18s}
.mrg-sw.on::after{inset-inline-start:26px}
.mrg-dy{display:flex;justify-content:space-between;margin:14px 0 12px}
.mrg .mrg-dy button{width:42px;height:42px;padding:0;border-radius:50%;text-align:center;font-weight:800;font-size:16px;box-shadow:-3px -3px 7px var(--nu-lit),3px 4px 9px var(--nu-shade)}
.mrg .mrg-dy .on{color:#8a5a1c;box-shadow:inset 3px 4px 8px var(--nu-shade),inset -3px -3px 7px var(--nu-lit),0 0 9px rgba(240,169,46,.45)}
.mrg-hd{display:flex;align-items:center;gap:14px}
.mrg-hd .mrg-dish{margin:0}
.mrg-hd h1,.mrg-hd p{text-align:start}
.mrg-hd h1{font-size:27px}
/* the breath: the dish grows for four seconds and settles for six */
.mrg-well{flex:none;width:min(310px,80vw);aspect-ratio:1;margin:0 auto;border-radius:50%;display:grid;place-items:center;box-shadow:inset 3px 4px 8px var(--nu-shade),inset -3px -3px 7px var(--nu-lit)}
.mrg-lung{width:82%;aspect-ratio:1;border-radius:50%;display:grid;place-items:center;transform:scale(.74);transition:transform 6s ease-in-out,box-shadow 6s ease-in-out;box-shadow:-5px -5px 12px var(--nu-lit),6px 8px 18px var(--nu-shade),0 0 12px rgba(240,169,46,.15)}
.mrg-lung.in{transform:scale(1);transition-duration:4s;box-shadow:-5px -5px 12px var(--nu-lit),6px 8px 18px var(--nu-shade),0 0 34px rgba(240,169,46,.5)}
@media (prefers-reduced-motion:reduce){.mrg-lung,.mrg-lung.in{transform:scale(.9);transition:none}}
.mrg-wh{display:flex;align-items:center;justify-content:space-between;gap:14px}
.mrg-wh h2{text-align:start}
.mrg-clk{flex:none;width:86px;height:86px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:19px;background:conic-gradient(var(--nu-amber) calc(var(--p) * 1turn),rgba(176,168,156,.3) 0)}
.mrg-clk span{width:76px;height:76px;border-radius:50%;background:var(--nu-ground);display:grid;place-items:center}
.mrg .mrg-tx{flex:1 1 auto;box-sizing:border-box;width:100%;min-height:150px;margin:20px 0 12px;border:none;border-radius:26px;padding:20px;font:inherit;font-size:19px;line-height:1.65;font-weight:500;color:inherit;background:transparent;resize:none;outline:none;caret-color:var(--nu-amber);box-shadow:inset 3px 4px 8px var(--nu-shade),inset -3px -3px 7px var(--nu-lit)}
.mrg.kb .mrg-in{min-height:0;height:100%;padding-bottom:14px}
.mrg.kb .mrg-s,.mrg.kb .mrg-bar{display:none}
@media (max-width:374px){.mrg-in{padding-inline:16px!important}.mrg-r{gap:8px}.mrg-r .mrg-ic{display:none}.mrg-r b{font-size:16px}.mrg .mrg-fs button{width:57px;font-size:12.5px;hyphens:auto}.mrg-fs span{transform:scale(.88)}.mrg .mrg-dy button{width:37px;height:37px}}
@media (max-height:700px){.mrg-bar{margin-bottom:16px}.mrg-dish.big{width:124px!important;height:124px!important}.mrg-sl{margin-top:26px!important}}
`;

const JS = R`/* ── "הבוקר שלי" ── (Asaf, 31 Dec) Off until somebody turns it on in settings. A message at the hour they chose opens
   it: how you slept, a few minutes of writing or breathing, and the day's schedule. Every step can be passed, and a
   missed morning is never mentioned. What was answered stays on the phone: morning_log, {day:{s:1-5,p:'w'|'b'}}; the
   writing goes into the day's own journal page. */
var MRG_KEY='morning_cfg',MRG_LOG='morning_log',MRG_WM=[5,10,15,20],MRG_BM=[1,2,3,5],MRG_BREATH=[4000,6000];
var _mrg=null;
function mrgCfg(){
  var o={};try{o=JSON.parse(localStorage.getItem(MRG_KEY)||'{}')||{};}catch(e){}
  var d=Array.isArray(o.days)?o.days.filter(function(x){return x>=0&&x<=6;}):[0,1,2,3,4];
  return {on:o.on===true,time:/^\d\d:\d\d$/.test(o.time)?o.time:'07:00',days:d,sleep:o.sleep!==false,write:o.write!==false,breath:o.breath!==false,
    plan:o.plan!==false,wm:MRG_WM.indexOf(o.wm)>=0?o.wm:10,bm:MRG_BM.indexOf(o.bm)>=0?o.bm:2};
}
function mrgSave(c){try{localStorage.setItem(MRG_KEY,JSON.stringify(c));}catch(e){}try{remNativeSync();}catch(e){}}
function mrgLog(){try{return JSON.parse(localStorage.getItem(MRG_LOG)||'{}')||{};}catch(e){return {};}}
function mrgNote(p){
  var l=mrgLog(),d=todayStr();l[d]=Object.assign(l[d]||{},p);
  try{localStorage.setItem(MRG_LOG,JSON.stringify(l));}catch(e){}
}
function mrgLast(){
  var l=mrgLog(),t=todayStr(),k=Object.keys(l).filter(function(d){return d<t&&l[d].p;}).sort().pop();
  return k?{p:l[k].p,y:k===dayShift(-1)}:null;
}
/* the row in settings: only where the message can arrive, and in dev */
function mrgSetRow(){
  if(!remNative()&&!window.__DEV__)return '';
  var c=mrgCfg();
  return '<button class="set-hl" onclick="mrgSetup()"><span><b>'+_t('הבוקר שלי')+'</b><i>'+_t('הודעה אחת, וכמה דקות לפני היום')+'</i></span>'+
    '<em>'+(c.on?fmtClock(c.time):_t('כבוי'))+' &#8250;</em></button>';
}
function mrgHello(){var n=greetName();return n?_t('{greeting}, {name}',{greeting:_t('בוקר טוב'),name:n}):_t('בוקר טוב');}
function mrgDate(d){return dfmt(d||appNow(),{weekday:'long',day:'numeric',month:'long'});}
/* the next two weeks of mornings, for the phone to ring */
function mrgNative(){
  var c=mrgCfg(),out=[],k,at,now=Date.now();if(!c.on)return out;
  for(k=0;k<14;k++){
    at=new Date(dayShift(k)+'T'+c.time+':00');
    if(c.days.indexOf(at.getDay())<0||at.getTime()<=now+30000)continue;
    out.push({id:6000+k,title:mrgHello(),body:_t('היום {date}. בוא נתחיל את היום הזה.',{date:mrgDate(at)}),
      schedule:{at:at,allowWhileIdle:true},extra:{k:'morning',at:at.getTime()}});
  }
  return out;
}
/* a message pressed the same evening is not a morning any more */
function mrgFromMsg(x){if(x.at&&Date.now()-x.at>6*36e5)goHome();else mrgOpen();}

function mrgUp(){
  var o=document.getElementById('mrg');if(o)return o;
  o=document.createElement('div');o.id='mrg';o.className='mrg';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  document.body.appendChild(o);return o;
}
function mrgHalt(){if(_mrg){clearInterval(_mrg.t);_mrg.t=0;if(_mrg.lock){_mrg.lock=0;wtLockOff();}}}
function mrgDown(){
  mrgHalt();_mrg=null;var o=document.getElementById('mrg');if(o)o.remove();
  if(document.getElementById('settings-view'))try{renderSettings();}catch(e){}
}
function mrgPaint(h,bar){
  var o=mrgUp(),b='',i;o.className='mrg';o.style.height='';
  if(bar){b='<div class="mrg-bar" aria-hidden="true">';for(i=0;i<_mrg.steps.length;i++)b+='<u'+(i<=_mrg.i?' class="on"':'')+'></u>';b+='</div>';}
  if(_mrg&&bar&&_mrg.steps.length<2)b='';
  o.innerHTML='<div class="mrg-in">'+b+h+'</div>';o.scrollTop=0;
}
function mrgDish(px,cls){return '<div class="mrg-dish'+(cls?' '+cls:'')+'" style="width:'+px+'px;height:'+px+'px;background-image:url('+liveBase()+'assets/fit/sum/dish.webp)"><span></span></div>';}
function mrgMip(play){var e=document.querySelector('#mrg .mrg-dish span');if(e)beemMount(e,{play:play});}
function mrgIc(k){
  if(k==='write')return '<i class="mrg-ic nb" style="background-image:url('+liveBase()+'assets/mrg-note.webp)"></i>';
  var p={sleep:[0,5],breath:[3,0],plan:[1,4]}[k];
  return '<i class="mrg-ic" style="background-image:url('+liveBase()+'assets/rf-icons.webp);--c:'+p[0]+';--r:'+p[1]+'"></i>';
}

/* ── the setup ── */
function mrgSetup(){_mrg={set:mrgCfg()};mrgSetDraw();}
function mrgSetDraw(){
  var c=_mrg.set,o=document.getElementById('mrg'),y=o?o.scrollTop:0,i,d,first=weekInfo().firstDay%7,
    h='<div class="mrg-hd">'+mrgDish(84)+'<div><h1>'+_t('הבוקר שלי')+'</h1><p class="mrg-s">'+_t('הודעה אחת, וכמה דקות לפני היום')+'</p></div></div>';
  h+='<h3>'+_t('מתי להגיד לך בוקר טוב?')+'</h3><div class="mrg-card"><div class="mrg-r"><b>'+_t('שעה|בוקר')+'</b>'+
    '<input class="mrg-tm mrg-sink" type="time" aria-label="'+_t('שעה|בוקר')+'" value="'+c.time+'" onchange="if(this.value)_mrg.set.time=this.value"></div><div class="mrg-dy">';
  for(i=0;i<7;i++){d=(first+i)%7;var on=c.days.indexOf(d)>=0,dt=new Date(2023,0,1+d,12);
    h+='<button class="'+(on?'on':'')+'" aria-pressed="'+on+'" aria-label="'+dfmt(dt,{weekday:'long'})+'" onclick="mrgDay('+d+')">'+dfmt(dt,{weekday:'narrow'})+'</button>';}
  h+='</div></div><h3>'+_t('מה יהיה בבוקר?')+'</h3><div class="mrg-card">'+
    mrgRow('sleep',_t('איך ישנת'))+mrgRow('write',_t('כתיבה|בוקר'),'wm',MRG_WM)+mrgRow('breath',_t('נשימות'),'bm',MRG_BM)+mrgRow('plan',_t('הלו"ז של היום'))+'</div>';
  h+='<div class="mrg-gap"></div><button class="mrg-go" onclick="mrgSetOk()"'+(c.days.length?'':' disabled')+'>'+(c.on?_t('לשמור'):_t('להפעיל'))+'</button>'+
    '<button class="mrg-q" onclick="'+(c.on?'mrgSetOff()':'mrgDown()')+'">'+(c.on?_t('לכבות את הודעת הבוקר'):_t('לא עכשיו'))+'</button>';
  mrgPaint(h);mrgUp().scrollTop=y;mrgMip('counted');
}
function mrgRow(k,label,mk,list){
  var c=_mrg.set,on=c[k],h='<div class="mrg-r">'+mrgIc(k)+'<b>'+label+'</b>';
  if(mk&&on){h+='<select class="mrg-mn mrg-sink" aria-label="'+esc(label)+'" onchange="_mrg.set.'+mk+'=+this.value">';
    list.forEach(function(n){h+='<option value="'+n+'"'+(c[mk]===n?' selected':'')+'>'+_t('{n} דקות',{n:n})+'</option>';});h+='</select>';}
  return h+'<button class="mrg-sw'+(on?' on':'')+'" role="switch" aria-checked="'+on+'" aria-label="'+esc(label)+'" onclick="mrgFlip(&quot;'+k+'&quot;)"></button></div>';
}
function mrgFlip(k){_mrg.set[k]=!_mrg.set[k];mrgSetDraw();}
function mrgDay(d){var a=_mrg.set.days,i=a.indexOf(d);if(i>=0)a.splice(i,1);else a.push(d);mrgSetDraw();}
function mrgSetOk(){var c=_mrg.set,was=c.on;c.on=true;mrgSave(c);if(!was)remNativeAsk();mrgDown();}
function mrgSetOff(){var c=mrgCfg();c.on=false;mrgSave(c);mrgDown();}

/* ── the morning itself ── */
function mrgOpen(){
  var c=mrgCfg(),s=[];
  if(c.sleep)s.push('sleep');if(c.write||c.breath)s.push('pick');if(c.plan||!s.length)s.push('day');
  goHome();mrgHalt();
  var jt=document.getElementById('jrnl-text');if(jt)jt.remove();   // flushed by goHome; a page left open must not write over this morning's words
  _mrg={c:c,steps:s,i:0};mrgStep();
}
function mrgNext(){mrgHalt();if(!_mrg)return;_mrg.i++;if(_mrg.i>=_mrg.steps.length)mrgDown();else mrgStep();}
function mrgToDay(){mrgHalt();var i=_mrg.steps.indexOf('day');if(i<0){mrgDown();return;}_mrg.i=i;mrgStep();}
function mrgHi(){return _mrg.i?'':mrgDish(176,'big')+'<h1 style="margin-top:16px">'+esc(mrgHello())+'</h1><p class="mrg-s">'+esc(mrgDate())+'</p>';}
function mrgSkip(){return '<button class="mrg-q" onclick="mrgToDay()">'+_t('לדלג, ישר ליום')+'</button>';}
function mrgStep(){
  var k=_mrg.steps[_mrg.i],c=_mrg.c,h=mrgHi(),i;
  if(k==='sleep'){
    var v=(mrgLog()[todayStr()]||{}).s||0;
    h+='<h2 class="mrg-sl" style="margin-top:48px">'+_t('איך ישנת?')+'</h2><div class="mrg-fs">';
    [_t('גרוע|שינה'),_t('לא משהו|שינה'),_t('בסדר|שינה'),_t('טוב|שינה'),_t('מצוין|שינה')].forEach(function(w,i){
      h+='<button class="'+(v===i+1?'on':'')+'" onclick="mrgSlept('+(i+1)+',this)"><span>'+rfqFace(i)+'</span>'+w+'</button>';});
    h+='</div><div class="mrg-gap"></div>'+mrgSkip();
  }else if(k==='pick'){
    var L=mrgLast(),o=[];if(c.write)o.push('w');if(c.breath)o.push('b');
    if(L&&o.length>1&&L.p==='b')o.reverse();
    h+='<h2 style="margin-top:'+(_mrg.i?26:34)+'px">'+_t('כמה דקות בשבילך')+'</h2><p class="mrg-s">'+_t('מה בא לך הבוקר?')+'</p>';
    for(i=0;i<o.length;i++)h+=o[i]==='w'?mrgCh('write','mrgWrite()',_t('כתיבה|בוקר'),c.wm,_t('מה שעולה בראש'),L&&L.y&&L.p==='w')
      :mrgCh('breath','mrgBreathe()',_t('נשימות'),c.bm,_t('לאט ובשקט'),L&&L.y&&L.p==='b');
    h+='<div class="mrg-gap"></div>'+mrgSkip();
  }else h=mrgDayHTML(h);
  mrgPaint(h,true);mrgMip(BEEM_SUN_WAKE);
}
function mrgCh(k,go,t,n,sub,same){
  return '<button class="mrg-ch" onclick="'+go+'">'+mrgIc(k)+'<span><b>'+t+'</b><small>'+_t('{n} דקות',{n:n})+'</small><small>'+sub+'</small></span>'+(same?'<em>'+_t('כמו אתמול')+'</em>':'')+'</button>';
}
function mrgSlept(n,b){
  if(_mrg.going)return;_mrg.going=1;mrgNote({s:n});
  [].forEach.call(b.parentNode.children,function(x){x.className=x===b?'on':'';});
  var M=_mrg;setTimeout(function(){if(_mrg!==M)return;M.going=0;if(M.steps[M.i]==='sleep')mrgNext();},520);
}
function mrgLeft(ms){var s=Math.max(0,Math.ceil(ms/1000));return nfmt(Math.floor(s/60))+':'+nfmt(s%60,{minimumIntegerDigits:2});}
function mrgBreathe(){
  mrgNote({p:'b'});
  mrgPaint('<div class="mrg-gap"></div><div class="mrg-well"><div class="mrg-lung" id="mrg-lung">'+mrgDish(204).replace('width:204px;height:204px','width:81%;height:81%')+'</div></div>'+
    '<h1 id="mrg-say" style="margin-top:34px"></h1><p class="mrg-s" id="mrg-left"></p><div class="mrg-gap"></div><button class="mrg-q" onclick="mrgNext()">'+_t('לסיים עכשיו')+'</button>',true);
  /* his eyes closed and his own breathing held still: the dish does the breathing */
  mrgMip({dur:1e9,ev:[[0,'face','closed'],[0,'mode',{idle:0,spinMul:.2}]]});   // i18n-exempt: kit script names
  var t0=Date.now()+60,all=_mrg.c.bm*6e4,cyc=MRG_BREATH[0]+MRG_BREATH[1],was='';
  _mrg.lock=1;wtLockOn();
  function tick(){
    var e=Date.now()-t0;if(e<0)return;if(e>=all){mrgNext();return;}
    var say=document.getElementById('mrg-say'),p=e%cyc<MRG_BREATH[0]?'in':'out',l=document.getElementById('mrg-left');if(!say)return;
    if(p!==was){was=p;say.textContent=p==='in'?_t('לשאוף לאט'):_t('לנשוף לאט');document.getElementById('mrg-lung').classList.toggle('in',p==='in');}
    var x=_t('נשארו {t}',{t:mrgLeft(all-e)});if(l.textContent!==x)l.textContent=x;
  }
  _mrg.t=setInterval(tick,100);
}
function mrgWrite(){
  mrgNote({p:'w'});
  var key=JRNL_PRE+todayStr(),had='';try{had=localStorage.getItem(key)||'';}catch(e){}
  mrgPaint('<div class="mrg-wh"><h2>'+_t('מה בראש שלך?')+'</h2><div class="mrg-clk" id="mrg-clk" style="--p:1"><span></span></div></div>'+
    '<textarea class="mrg-tx" id="mrg-tx" aria-label="'+_t('מה בראש שלך?')+'"></textarea><p class="mrg-s" style="margin:0 0 16px!important">'+_t('נשמר ביומן שלך')+'</p>'+
    '<button class="mrg-go" onclick="mrgWrote()">'+_t('סיימתי לכתוב')+'</button>',true);
  var tx=document.getElementById('mrg-tx'),clk=document.getElementById('mrg-clk'),t0=Date.now(),all=_mrg.c.wm*6e4;
  /* kept as it is typed, under whatever the day's page already holds */
  tx.oninput=function(){
    var v=tx.value.trim(),out=had&&v?had.replace(/\s+$/,'')+'\n\n'+v:v||had;
    try{if(out)localStorage.setItem(key,out);else localStorage.removeItem(key);}catch(e){}
  };
  function tick(){
    var left=Math.max(0,all-(Date.now()-t0)),x=mrgLeft(left);
    if(clk.firstChild.textContent!==x){clk.firstChild.textContent=x;clk.style.setProperty('--p',(left/all).toFixed(4));}
    if(!left){clearInterval(_mrg.t);_mrg.t=0;}   // the time is up, the page is not taken away
  }
  _mrg.t=setInterval(tick,250);tick();
  try{tx.focus();}catch(e){}
}
function mrgWrote(){if(dctHold(mrgWrote))return;mrgNext();}   // words still on their way land on the page first
function mrgDayHTML(hi){
  var c=_mrg.c,all=dpAll(todayStr()).filter(function(t){return !t.x;}),T=[],N=[],h;
  all.forEach(function(t){(t.hour===null?N:T).push(t);});
  function m(t){return hDayMin(t.hour,t.min||0);}
  T.sort(function(a,b){return m(a)-m(b);});
  var nt={};todayNotes(todayStr()).forEach(function(n){nt[n.w]=n.n;});
  function row(t){return '<div class="mrg-r">'+(t.hour===null?'':'<time>'+dpHM(t.hour,t.min||0)+'</time>')+'<b dir="auto">'+esc(t.w)+(nt[t.w]?'<small>'+esc(nt[t.w])+'</small>':'')+'</b></div>';}
  h=hi||'<h1 style="margin-top:6px">'+_t('היום שלך')+'</h1><p class="mrg-s">'+esc(mrgDate())+'</p>';
  if(c.plan){
    h+='<h3>'+_t('הלו"ז|היום')+'</h3><div class="mrg-card">'+(T.length?T.map(row).join(''):'<p class="mrg-none">'+_t('אין היום שעות קבועות.')+'</p>')+'</div>';
    if(N.length)h+='<h3>'+_t('לזכור')+'</h3><div class="mrg-card">'+N.map(row).join('')+'</div>';
  }
  return h+'<div class="mrg-gap"></div><button class="mrg-go" onclick="mrgDown()">'+_t('יאללה, מתחילים')+'</button>';
}
/* the phone's keyboard lies over the page: while writing, the screen is only as tall as what is left */
function mrgKb(){
  var o=document.getElementById('mrg'),v=window.visualViewport;if(!o||!v)return;
  var kb=document.activeElement&&document.activeElement.id==='mrg-tx'&&innerHeight-v.height>120;
  o.classList.toggle('kb',!!kb);o.style.height=kb?v.height+'px':'';o.style.top=kb?v.offsetTop+'px':'';o.style.bottom=kb?'auto':'';
}
if(window.visualViewport)['resize','scroll'].forEach(function(n){visualViewport.addEventListener(n,mrgKb);});
`;

const TRY = R`  /* the morning, as the message opens it; the sample day gets a schedule */
  morning:  function(){
    if(window.__TRY__.sample&&!dpAll(todayStr()).length){
      var d=loadDPlan(todayStr());
      [['להתקשר לנועה',8,30],['פגישה בתל אביב',10,0],['ארוחת צהריים עם אמא',13,0],['אימון רגליים',18,0],['לקבוע תור לרופא שיניים',null,0]].forEach(function(x,i){   // i18n-exempt: a sample day, dev only
        d.items.push({id:'mrg'+i,w:x[0],c:'',h:x[1],mn:x[2]});});
      saveDPlan(todayStr(),d);var l={};l[dayShift(-1)]={s:4,p:'w'};try{localStorage.setItem(MRG_LOG,JSON.stringify(l));}catch(e){}}
    mrgOpen();},
  morningset:function(){goHome();mrgSetup();},
`;

const PAIRS = [
  ['.set-sec{padding:4px 10px 2px}\n', CSS + '.set-sec{padding:4px 10px 2px}\n'],
  ['  h+=olpSetRow()+aicSetRow();\n', '  h+=mrgSetRow();\n  h+=olpSetRow()+aicSetRow();\n'],
  ['weighNative(),streakNative(),remSnoozeNative());', 'weighNative(),mrgNative(),streakNative(),remSnoozeNative());'],
  [`    out.push({id:210+k,title:_t('בוקר טוב'),body:`, `    var two=mrgCfg();two=two.on&&two.days.indexOf(at.getDay())>=0;   // the morning message already says good morning
    out.push({id:210+k,title:two?_t('שקילת בוקר'):_t('בוקר טוב'),body:`],
  [`  if(k==='weigh'){GO_ROUTES.nutrition();return;}\n`, `  if(k==='weigh'){GO_ROUTES.nutrition();return;}\n  if(k==='morning'){mrgFromMsg(x);return;}\n`],
  ['/* A STREAK AT RISK: tonight only', JS + '/* A STREAK AT RISK: tonight only'],
  ['app_lang:1,app_units:1,app_gender:1};', 'app_lang:1,app_units:1,app_gender:1,morning_cfg:1};'],
  [`  summary:  function(){goHome();wkDeckOpen(wkBestWeek());},\n`, TRY + `  summary:  function(){goHome();wkDeckOpen(wkBestWeek());},\n`],
];

let s = fs.readFileSync(file, 'utf8');
for (const [from, to] of rev ? PAIRS.map(([a, b]) => [b, a]).reverse() : PAIRS) {
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor found ' + n + ' times:\n' + from.slice(0, 200)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + PAIRS.length + ' pairs to ' + file);
