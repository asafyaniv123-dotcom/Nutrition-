/* fit-sum-steps: right after a workout the summary is a few short screens, like a questionnaire, in one typeface (Asaf, 29 Dec).
 * Walks: L-s1-tools/app-walks/summary-walk.cjs, start-end-walk.cjs
 * Run: node tools/patches/fit-sum-steps.mjs [file] [--reverse]   (after fit-sum-hero.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`.wsm{--ws-ser:"Frank Ruhl Libre",Georgia,serif;color:var(--nu-ink);padding-bottom:32px}`,
   `.wsm{color:var(--nu-ink);padding-bottom:32px}`],
  [`.wsh-w em{font-style:normal;font-family:var(--ws-ser);font-size:29px;line-height:1.1}`,
   `.wsh-w em{font-style:normal;font-weight:800;font-size:29px;line-height:1.1}`],
  [`.wsh-st b{font-family:var(--ws-ser);font-weight:500;font-size:21px;line-height:1.1}`,
   `.wsh-st b{font-weight:800;font-size:21px;line-height:1.1}`],
  [`.ws-h{display:flex;align-items:center;gap:8px;position:relative;margin:0 0 13px;padding-bottom:7px;font-family:var(--ws-ser);font-size:20px;font-weight:500}`,
   `.ws-h{display:flex;align-items:center;gap:8px;position:relative;margin:0 0 13px;padding-bottom:7px;font-size:20px;font-weight:800}`],
  [`.ws-cmp b{font-family:var(--ws-ser);font-weight:500;font-size:16px;white-space:nowrap}`,
   `.ws-cmp b{font-weight:800;font-size:16px;white-space:nowrap}`],
  [`.ws-go>span{display:flex;align-items:center;gap:7px;min-height:44px;border-radius:15px;padding:6px 14px;font-family:var(--ws-ser);font-size:17px;box-shadow:-3px -3px 7px var(--nu-lit),3px 4px 8px var(--nu-shade)}`,
   `.ws-go>span{display:flex;align-items:center;gap:7px;min-height:44px;border-radius:15px;padding:6px 14px;font-weight:800;font-size:17px;box-shadow:-3px -3px 7px var(--nu-lit),3px 4px 8px var(--nu-shade)}`],
  [`.ws-w{display:flex;align-items:baseline;justify-content:center;gap:6px;font-family:var(--ws-ser);color:var(--nu-muted);font-size:17px}`,
   `.ws-w{display:flex;align-items:baseline;justify-content:center;gap:6px;color:var(--nu-muted);font-size:17px}`],
  [`.wsm .ws-w input{width:86px;border:0;background:none;box-shadow:none;text-align:center;font-family:var(--ws-ser);font-size:36px;line-height:1.2;color:var(--nu-ink);padding:0;-moz-appearance:textfield;appearance:textfield}`,
   `.wsm .ws-w input{width:86px;border:0;background:none;box-shadow:none;text-align:center;font-weight:800;font-size:36px;line-height:1.2;color:var(--nu-ink);padding:0;-moz-appearance:textfield;appearance:textfield}`],
  [`.wsm .ws-rp button{width:42px;height:44px;border-radius:22px;font-family:var(--ws-ser);font-size:18px;color:var(--nu-ink);box-shadow:-2px -2px 5px var(--nu-lit),2px 3px 6px var(--nu-shade)}`,
   `.wsm .ws-rp button{width:42px;height:44px;border-radius:22px;font-weight:800;font-size:18px;color:var(--nu-ink);box-shadow:-2px -2px 5px var(--nu-lit),2px 3px 6px var(--nu-shade)}`],
  [`.wsm .ws-no{display:block;width:100%;min-height:104px;border:0;resize:none;padding:13px 16px;font-family:var(--ws-ser);font-size:17px;line-height:30px;color:var(--nu-ink);background:repeating-linear-gradient(transparent 0 29px,rgba(143,136,126,.25) 29px 30px) 0 12px local;border-radius:18px;box-shadow:inset 3px 3px 7px var(--nu-shade),inset -3px -3px 7px var(--nu-lit)}`,
   `.wsm .ws-no{display:block;width:100%;min-height:104px;border:0;resize:none;padding:13px 16px;font-size:17px;line-height:30px;color:var(--nu-ink);background:repeating-linear-gradient(transparent 0 29px,rgba(143,136,126,.25) 29px 30px) 0 12px local;border-radius:18px;box-shadow:inset 3px 3px 7px var(--nu-shade),inset -3px -3px 7px var(--nu-lit)}`],
  [`.wse-n b{font-family:var(--ws-ser);font-weight:500;font-size:34px;line-height:1.15}`,
   `.wse-n b{font-weight:800;font-size:34px;line-height:1.15}`],
  [`/* the short summary: everything asked and the way out on one screen */`,
   `/* ── ONE SCREEN AT A TIME (29 Dec) ── how far along, one thing on the screen, and its button always in the same place */
.wsq-p{display:flex;gap:6px;margin:0 2px 20px}
.wsq-p i{flex:1;height:6px;border-radius:4px;box-shadow:inset 1px 2px 3px var(--nu-shade),inset -1px -1px 2px var(--nu-lit)}
.wsq-p i.on{background:linear-gradient(90deg,#f3bd62,#f0a92e);box-shadow:0 0 7px rgba(240,169,46,.4)}
.wsm.wsq{padding-bottom:130px}
.wsq-t{margin:26px 6px 24px;text-align:center;font-size:27px;font-weight:800;line-height:1.2;text-wrap:balance}
.wsm button.wsq-o{display:flex;align-items:center;gap:18px;width:100%;min-height:68px;margin:0 0 13px;padding:8px 18px;border-radius:22px;text-align:start;font-size:18.5px;font-weight:700;box-shadow:-5px -5px 12px var(--nu-lit),5px 7px 15px var(--nu-shade)}
.wsq-o>i{flex:none;display:grid;place-items:center;width:50px;height:50px;border-radius:50%;overflow:hidden;box-shadow:inset 2px 3px 6px var(--nu-shade),inset -2px -2px 5px var(--nu-lit)}
.wsq-o svg{width:32px;height:30px}
.wsq-o rect{fill:rgba(143,136,126,.3)}
.wsq-o rect.l{fill:#e2a13c}
.wsq-o .rfq-f{display:block;width:60px;height:60px;margin:-5px;transform:scale(.86);background-repeat:no-repeat;background-size:300px 210px;background-position:calc(var(--fi) * -60px) -150px;-webkit-mask:radial-gradient(closest-side,#000 71%,transparent 77%);mask:radial-gradient(closest-side,#000 71%,transparent 77%)}
.wsm button.wsq-o.on{color:#7a4e14;box-shadow:inset 3px 4px 8px var(--nu-shade),inset -3px -3px 7px var(--nu-lit),0 0 0 2px rgba(240,169,46,.55)}
.wsq-n{position:fixed;z-index:60;inset:auto 0 0;padding:26px 20px calc(18px + env(safe-area-inset-bottom));background:linear-gradient(transparent,var(--nu-ground) 26px)}
.wsm .wsq-n .ws-fin{margin:0 auto;max-width:560px}
.wsm button.wsq-skip{display:block;margin:0 auto;min-height:50px;padding:0 30px;font-size:16.5px;font-weight:700;color:var(--nu-muted)}
.wsq .ws-dish{margin-top:26px}
.wsm.wsq .wsh{margin-top:26px}
.wsm :is(button,input,textarea,.ws-xn,.ws-xt){font-family:inherit!important}
body.mod-fitness.fit-sumq :is(.tabbar,.bhelp){display:none}
.wsh-a .c{inset:12px;width:98px;height:98px;border-radius:50%;filter:none}
/* the short summary: everything asked and the way out on one screen */`],
  [`_fitView==='summary');   /* the summary stands on its render's own ground */`,
   `_fitView==='summary');   /* the summary stands on its render's own ground */
  document.body.classList.toggle('fit-sumq',_fitView==='summary'&&!!fsqNow(_fitSummaryEntry));`],
  [`workout:log[i].name,feel:log[i].feel,`,
   `workout:log[i].name,feel:log[i].feel,hard:log[i].hard,`],
  [`n===0&&prev.feel!==1){`,
   `n===0&&!fitTooHard(prev)){`],
  [`  a=+entry.feel===1?null:nextAdvice(`,
   `  a=fitTooHard(entry)?null:nextAdvice(`],
  [`function fitLogAt(date){`,
   `/* too hard to go up from: asked by itself now, and one of the faces before that */
function fitTooHard(e){return e.hard?+e.hard===5:e.hard===undefined&&+e.feel===1;}
function fitLogAt(date){`],
  [`  _fitSummaryEntry=entry;`,
   `  _fitSummaryEntry=entry;fsqStart(entry);`],
  [`  _fitSummaryEntry=log[i];`,
   `  _fitSummaryEntry=log[i];_fsq.at=0;`],
  [`  _fitSummaryEntry=e;
  if(currentModule!=='fitness')`,
   `  _fitSummaryEntry=e;fsqStart(e);
  if(currentModule!=='fitness')`],
  [`v==='treadplan'?trdName(_trd.pl):_t('כושר');`,
   `v==='treadplan'?trdName(_trd.pl):v==='sumback'?_t('חזרה'):_t('כושר');`],
  [`function renderFitSummary(){
  var entry=_fitSummaryEntry;`,
   "/* ── THE SUMMARY, ONE SCREEN AT A TIME (29 Dec) ──\n   Asaf: \"like a questionnaire at the end of a workout, not everything at once but a few screens\". Right after a workout the\n   summary is walked: what was achieved, how hard it was, how it felt, what was done, and what is next. An answer moves on by\n   itself. Opened later from the diary it is one page, as it was. Another question is another name in the list. */\nvar _fsq={at:0,i:0,t:0};\nfunction fsqStart(e){_fsq={at:Date.now()-e.date<3*3600000?e.date:0,i:0,t:0};}\nfunction fsqSteps(e){\n  if(!fitLogAt(e.date))return ['win'];   // not kept in the diary, so there is nothing to ask or add\n  return ['win','hard','feel'].concat(!fsEasy(e)||e.follow||fsCmpHTML(e,loadWorkoutLog().filter(function(x){return x.date<e.date;}),0)?['did']:[],['next']);\n}\nfunction fsqNow(e){return e&&_fsq.at===e.date?fsqSteps(e)[_fsq.i]||'':'';}\nfunction fsqGo(d){\n  var e=_fitSummaryEntry,n=fsqSteps(e).length;\n  clearTimeout(_fsq.t);_fsq.t=0;_fsq.i+=d;\n  if(_fsq.i<0||_fsq.i>=n){_fsq.at=0;fitEndGo();return;}\n  renderFitness();window.scrollTo(0,0);\n}\nfunction fsqPick(k,v,b){\n  if(_fsq.t)return;\n  if(k==='feel'&&_fitSummaryEntry.hard===undefined)fsPut('hard',0,1);\n  fsPut(k,v);\n  document.querySelectorAll('.wsq-o').forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b);});\n  _fsq.t=setTimeout(function(){fsqGo(1);},420);\n}\nfunction fseHardIcon(k){for(var b='',j=0;j<5;j++)b+='<rect x=\"'+(5+j*5)+'\" y=\"'+(20-j*3)+'\" width=\"3.2\" height=\"'+(5+j*3)+'\" rx=\"1.4\"'+(j<=k?' class=\"l\"':'')+'/>';return '<svg viewBox=\"0 0 34 32\" aria-hidden=\"true\">'+b+'</svg>';}\nfunction fseHardWords(){return [_t('קל מאוד'),_t('קל|מאמץ'),_t('בינוני|מאמץ'),_t('קשה|מאמץ'),_t('קשה מאוד')];}\n/* round a screen: the way back above it, how far along, and the button under it */\nfunction fsqTop(e,q){\n  var S=fsqSteps(e),nm=greetName();\n  if(_fsq.i)fitUp('sumback',function(){fsqGo(-1);});else fitUp('home',function(){_fsq.at=0;fitEndGo();});\n  document.getElementById('hdr-title').textContent=q!=='win'?e.name:nm?_t('כל הכבוד, {name}',{name:nm}):_t('כל הכבוד');\n  return S.length>1?'<div class=\"wsq-p\" role=\"img\" aria-label=\"'+esc(_t('{a} מתוך {b}',{a:_fsq.i+1,b:S.length}))+'\">'+S.map(function(x,i){return '<i'+(i<=_fsq.i?' class=\"on\"':'')+'></i>';}).join('')+'</div>':'';\n}\nfunction fsqNav(e,q){\n  var ask=(q==='hard'||q==='feel')&&!e[q],end=_fsq.i===fsqSteps(e).length-1;\n  return '<div class=\"wsq-n\"><button class=\"'+(ask?'wsq-skip':'ws-fin')+'\" onclick=\"fsqGo(1)\">'+(ask?_t('דלג'):end?_t('סיימתי'):_t('המשך'))+'</button></div>';\n}\nfunction fsqAskHTML(e,q){\n  var W=q==='hard'?fseHardWords():[1,2,3,4,5].map(function(i){return fitFeelWord(i,{hard:0});});\n  return '<div class=\"wsq-t\">'+(q==='hard'?_t('כמה קשה היה?'):_t('איך הרגשת תוך כדי?'))+'</div>'+W.map(function(w,i){\n    var on=+e[q]===i+1;return '<button class=\"wsq-o'+(on?' on':'')+'\" aria-pressed=\"'+on+'\" onclick=\"fsqPick(\\''+q+'\\','+(i+1)+',this)\"><i>'+(q==='hard'?fseHardIcon(i):rfqFace(i))+'</i><span>'+esc(w)+'</span></button>';}).join('');\n}\n/* both questions on one card, for a summary read later */\nfunction fseQHTML(e){\n  var h='<div class=\"ws-s wse-q\"><p>'+_t('כמה קשה היה?')+'</p><div class=\"ws-fs\">',i;\n  fseHardWords().forEach(function(w,k){h+='<button class=\"ws-f wse-h'+(+e.hard===k+1?' on':'')+'\" aria-pressed=\"'+(+e.hard===k+1)+'\" onclick=\"fseHard('+(k+1)+')\"><i>'+fseHardIcon(k)+'</i><span>'+esc(w)+'</span></button>';});\n  h+='</div><p>'+_t('איך הרגשת תוך כדי?')+'</p><div class=\"ws-fs\">';\n  for(i=1;i<=5;i++)h+='<button class=\"ws-f wse-f'+(+e.feel===i?' on':'')+'\" aria-pressed=\"'+(+e.feel===i)+'\" onclick=\"fseFeel('+i+')\"><i>'+rfqFace(i-1)+'</i><span>'+esc(fitFeelWord(i,e.feel?e:{hard:0}))+'</span></button>';\n  return h+'</div></div>';\n}\nfunction renderFitSummary(){\n  var entry=_fitSummaryEntry;"],
  [`  fitUp(_fresh?'home':'history');
  var bg=function(n)`,
   `  fitUp(_fresh?'home':'history');
  var q=fsqNow(entry),on=function(k){return !q||q===k;};
  var bg=function(n)`],
  [`  var h='<div class="wsm">';
  if(entry.together)h+=`,
   `  var h='<div class="wsm'+(q?' wsq':'')+'">'+(q?fsqTop(entry,q):'');
  if(q==='hard'||q==='feel')h+=fsqAskHTML(entry,q);
  if(entry.together&&on('did'))h+=`],
  [`  if(_fresh)h+='<div class="ws-dish"'+bg('dish')+'><div class="ws-mip" id="ws-mip"></div></div>';
  h+='<div class="ws-say">`,
   `  if(_fresh&&on('win'))h+='<div class="ws-dish"'+bg('dish')+'><div class="ws-mip" id="ws-mip"></div></div>';
  if(!q)h+='<div class="ws-say">`],
  [`  h+=fsHeroHTML(entry,totalVol,_km,_ne,_ns);
`,
   `  if(on('win'))h+=fsHeroHTML(entry,totalVol,_km,_ne,_ns);
`],
  [`  /* the photograph: its well when there is none */
  if(entry.photo)h+='<div class="ws-ph">'+photoImg(entry.photo,'alt=""')+'<button class="ws-phx" onclick="fitClearPhoto()" aria-label="'+_t('הסר תמונה')+'">&times;</button></div>';
  else h+='<div class="ws-pl"><label class="ws-well"'+bg('well')+'><input type="file" accept="image/*" onchange="fitAddPhoto(this)" aria-label="'+_t('הוסף תמונה לאימון')+'"></label></div><div class="ws-cap">'+_t('הוסף תמונה לאימון')+'</div>';
`,
   `  /* the photograph: its well when there is none. Read later it stands under the card; on the way out it is in the last screen */
  var ph=entry.photo?'<div class="ws-ph">'+photoImg(entry.photo,'alt=""')+'<button class="ws-phx" onclick="fitClearPhoto()" aria-label="'+_t('הסר תמונה')+'">&times;</button></div>'
    :'<div class="ws-pl"><label class="ws-well"'+bg('well')+'><input type="file" accept="image/*" onchange="fitAddPhoto(this)" aria-label="'+_t('הוסף תמונה לאימון')+'"></label></div><div class="ws-cap">'+_t('הוסף תמונה לאימון')+'</div>';
  if(!q)h+=ph;
`],
  [`  /* against last time */
  if(prev&&totalVol>0`,
   `  if(on('did')){
  /* against last time */
  if(prev&&totalVol>0`],
  [`  h+='</div>';
  h+='<div id="ws-goals">'+fsgHTML(entry)+'</div>';
  h+='<div class="ws-s"><div class="ws-h">'+fsIcon('face')+_t('איך זה הרגיש?')+'</div><div class="ws-fs">';
  for(i=1;i<=5;i++)h+='<button class="ws-f'+(+entry.feel===i?' on':'')+'" aria-pressed="'+(+entry.feel===i)+'" onclick="fsFeel('+i+')"><i>'+rfqFace(i-1)+'</i><span>'+esc(fitFeelWord(i))+'</span></button>';
  h+='</div></div>';
`,
   `  h+='</div>';
  }
  if(on('next'))h+='<div id="ws-goals">'+fsgHTML(entry)+'</div>';
  if(!q&&(entry.hard!==undefined||!entry.feel))h+=fseQHTML(entry);
  else if(!q){
  h+='<div class="ws-s"><div class="ws-h">'+fsIcon('face')+_t('איך זה הרגיש?')+'</div><div class="ws-fs">';
  for(i=1;i<=5;i++)h+='<button class="ws-f'+(+entry.feel===i?' on':'')+'" aria-pressed="'+(+entry.feel===i)+'" onclick="fsFeel('+i+')"><i>'+rfqFace(i-1)+'</i><span>'+esc(fitFeelWord(i))+'</span></button>';
  h+='</div></div>';
  }
  if(on('next')){
`],
  [`  if(_fresh)h+=fsCoolHTML(entry);   // its words say "today"`,
   `  if(q)h+=ph;
  if(_fresh)h+=fsCoolHTML(entry);   // its words say "today"`],
  ["  if(_fresh)h+='<button class=\"ws-fin\" onclick=\"_fitView=\\'home\\';renderFitness();window.scrollTo(0,0)\">'+_t('סיימתי')+'</button>';",
   "  if(_fresh&&!q)h+='<button class=\"ws-fin\" onclick=\"_fitView=\\'home\\';renderFitness();window.scrollTo(0,0)\">'+_t('סיימתי')+'</button>';"],
  [`_t('כל האימונים')+'</button></div></div>';
  document.getElementById('content').innerHTML=h;
  hydratePhotos();
  fsgSync();
  if(_fresh)beemMount(`,
   `_t('כל האימונים')+'</button></div>';
  }
  document.getElementById('content').innerHTML=h+(q?fsqNav(entry,q):'')+'</div>';
  hydratePhotos();
  fsgSync();
  if(_fresh&&on('win'))beemMount(`],
  [`  fitUp(fresh?'home':'history',fresh?fitEndGo:0);
  document`,
   `  var k1=fsqNow(e),on=function(k){return !k1||k1===k;};
  fitUp(fresh?'home':'history',fresh?fitEndGo:0);
  document`],
  [`  h='<div class="wsm wse"><div class="ws-s wse-c"><div class="wse-top">'+(fresh?`,
   `  h='<div class="wsm wse'+(k1?' wsq':'')+'">'+(k1?fsqTop(e,k1):'')+(k1==='hard'||k1==='feel'?fsqAskHTML(e,k1):'')+
    (k1==='win'?'<div class="ws-dish"'+bg('dish')+'><div class="ws-mip" id="ws-mip"></div></div>':'');
  var h1=h;
  h='<div class="ws-s wse-c'+(k1?' wsh':'')+'"><div class="wse-top">'+(k1?'<div class="wsh-a"'+bg('dish')+'>'+fsHeroArt(e,0,m)+'</div>':fresh?`],
  [`  h=h0+(h?'<div class="wsh-st">'+h+'</div>':'')+'</div>';`,
   `  h=h1+(on('win')?h0+(h?'<div class="wsh-st">'+h+'</div>':'')+'</div>':'');`],
  [`  if(at>=0){
    h+='<div class="ws-s wse-q"><p>'+_t('כמה קשה היה?')+'</p><div class="ws-fs">';
    [_t('קל מאוד'),_t('קל|מאמץ'),_t('בינוני|מאמץ'),_t('קשה|מאמץ'),_t('קשה מאוד')].forEach(function(w,k){
      for(var b='',j=0;j<5;j++)b+='<rect x="'+(5+j*5)+'" y="'+(20-j*3)+'" width="3.2" height="'+(5+j*3)+'" rx="1.4"'+(j<=k?' class="l"':'')+'/>';
      h+='<button class="ws-f wse-h'+(+e.hard===k+1?' on':'')+'" aria-pressed="'+(+e.hard===k+1)+'" onclick="fseHard('+(k+1)+')"><i><svg viewBox="0 0 34 32" aria-hidden="true">'+b+'</svg></i><span>'+esc(w)+'</span></button>';});
    h+='</div><p>'+_t('איך הרגשת תוך כדי?')+'</p><div class="ws-fs">';
    for(i=1;i<=5;i++)h+='<button class="ws-f wse-f'+(+e.feel===i?' on':'')+'" aria-pressed="'+(+e.feel===i)+'" onclick="fseFeel('+i+')"><i>'+rfqFace(i-1)+'</i><span>'+esc(fitFeelWord(i,e.feel?e:{hard:0}))+'</span></button>';
    h+='</div></div>';
  }
`,
   `  if(at>=0&&!k1)h+=fseQHTML(e);
`],
  [`  if(fresh)h+='<button class="ws-fin" onclick="fitEndGo()">'+_t('סיימתי')+'</button>';
  if(at>=0)h+=fsCmpHTML(e,log.slice(0,at),0);
  if(T&&T.q){`,
   `  if(fresh&&!k1)h+='<button class="ws-fin" onclick="fitEndGo()">'+_t('סיימתי')+'</button>';
  if(at>=0&&on('did'))h+=fsCmpHTML(e,log.slice(0,at),0);
  if(T&&T.q&&(on('did')||k1==='next'&&fsqSteps(e).indexOf('did')<0)){   // the road, on the last screen when there is nothing to compare it with`],
  [`    h+='<div class="ws-s">'+trdRoute(q,`,
   `    h+='<div class="ws-s">'+(k1?'<div class="ws-h">'+fsIcon('clock')+_t('מה עשית')+'</div>':'')+trdRoute(q,`],
  [`  if(F){
    h+='<div class="ws-s"><div class="ws-h">'+fsIcon('dumbbell')`,
   `  if(F&&on('did')){
    h+='<div class="ws-s"><div class="ws-h">'+fsIcon('dumbbell')`],
  [`    h+='</div></div>';
    if(fresh&&!F.cool&&`,
   `    h+='</div></div>';
  }
  if(F&&on('next')){
    if(fresh&&!F.cool&&`],
  [`  if(at>=0)h+='<div class="ws-s"><div class="ws-h" id="ws-nh">'`,
   `  if(at>=0&&on('next'))h+='<div class="ws-s"><div class="ws-h" id="ws-nh">'`],
  [`  document.getElementById('content').innerHTML=h+'</div>';
  trdDraw();
  if(fresh)beemMount(`,
   `  document.getElementById('content').innerHTML=h+(k1?fsqNav(e,k1):'')+'</div>';
  trdDraw();
  if(fresh&&on('win'))beemMount(`],
  [`filter(function(x){return (x.sets||[]).length;}).map(function(x){return x.name;}),`,
   `filter(function(x){return (x.sets||[]).length||(x.timed||[]).length;}).map(function(x){return x.name;}),`],
  [`  if(vol>0)return im('d','fit/sum/dumbbell');`,
   `  if(vol>0)return im('d','fit/sum/dumbbell');
  if(e.timer)return im('c','fit/stopwatch');
  if(e.stretch)return im('c','fit/stretch');
  if(e.tread&&(e.tread.q||[]).some(function(x){return x[2]>=7;}))return im('f','fit/trd-run');`],
  [`+(p.t?'<span class="ws-pr">'`,
   `.replace(/$/,fsqNow(e)?'</small><small>'+esc(e.name)+'</small>':'')+(p.t?'<span class="ws-pr">'`],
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
