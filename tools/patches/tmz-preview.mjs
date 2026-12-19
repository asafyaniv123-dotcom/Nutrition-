// node tools/patches/tmz-preview.mjs [--undo]  - Asaf, 19 Dec: before a timed workout starts, a screen shows how it will run.
// tmzBuild is split in two: tmzPick(s) chooses the exercises (and keeps what it did not use, per group, as the swaps),
// tmzPlan(p) turns a pick into the player's {work,rest,names,gt} plus its length in seconds. tmzBuild(s) stays as
// tmzPlan(tmzPick(s)), so the fitness command line is unchanged. 'להתחיל' on the equipment screen now opens the preview
// (_fitView 'tmzprev'): the length, the work and rest seconds, the rounds, every exercise in order with its demo, and a
// swap per exercise; 'להתחיל' there plays tmzPlan of exactly the pick on screen, 'לבנות אחר' picks again.
// Every edit is an exact anchor; --undo reverses byte for byte.
import fs from 'fs';
const F = 'dev/index.html', UNDO = process.argv.includes('--undo');
let s = fs.readFileSync(F, 'utf8'); const EOL = s.includes('\r\n') ? '\r\n' : '\n';
const L = t => t.replace(/\r?\n/g, EOL);

const OLD_TAIL = L(String.raw`  var names=[],part=[],setn=[],exi=[],adj={},cut=-rest*1000;
  warm.forEach(function(e){adj[names.length]=cut;names.push(e.n);part.push('w');setn.push(1);exi.push(0);});
  for(var r=1;r<=R;r++)main.forEach(function(e,k){names.push(e.n);part.push('m');setn.push(r);exi.push(k);});
  cool.forEach(function(e){adj[names.length]=cut;names.push(e.n);part.push('c');setn.push(1);exi.push(0);});
  adj[names.length-1]=cut;
  return {work:work,rest:rest,names:names,gt:{title:_t('אימון על זמן'),setn:setn,exi:exi,sets:R,exn:main.length,adj:adj,part:part}};
}
function tmzGo(){
  var s=tmzLoad();
  exLoad(function(){
    var b=tmzBuild(s);
    if(!b){showToast(_t('אין תרגילים מתאימים לציוד שבחרת'));return;}
    _fitView='home';
    document.getElementById('hdr-title').textContent=_t('כושר');   // the hub is what is under the player now
    _wtFull=true;
    wtPlanStart('follow',b.work,b.rest,1,GT_PREP,b.names,[],b.gt);
  });
}`);

const NEW_TAIL = L(String.raw`  /* what was not chosen stays, per group, as the swaps the preview offers */
  var altW=all.filter(function(x){return TMZ_WARM.indexOf(x.id)>=0&&!lim[x.id]&&warm.indexOf(x)<0;}),altC=[];
  for(;i<st.length;i++){e=exAll().filter(function(x){return x.id===st[i];})[0];if(e&&EX_DEMO[exDemoId(e)]&&cool.indexOf(e)<0)altC.push(e);}
  return {work:work,rest:rest,R:R,warm:warm,main:main,cool:cool,alt:{w:altW,c:altC,g:by}};
}
/* a pick as the player takes it; secs is the whole length, the count-in included */
function tmzPlan(p){
  var work=p.work,rest=p.rest,R=p.R,main=p.main;
  var names=[],part=[],setn=[],exi=[],adj={},cut=-rest*1000;
  p.warm.forEach(function(e){adj[names.length]=cut;names.push(e.n);part.push('w');setn.push(1);exi.push(0);});
  for(var r=1;r<=R;r++)main.forEach(function(e,k){names.push(e.n);part.push('m');setn.push(r);exi.push(k);});
  p.cool.forEach(function(e){adj[names.length]=cut;names.push(e.n);part.push('c');setn.push(1);exi.push(0);});
  adj[names.length-1]=cut;
  var secs=GT_PREP+names.length*(work+rest)+Object.keys(adj).reduce(function(a,k){return a+adj[k]/1000;},0);
  return {work:work,rest:rest,names:names,secs:secs,gt:{title:_t('אימון על זמן'),setn:setn,exi:exi,sets:R,exn:main.length,adj:adj,part:part}};
}
function tmzBuild(s){var p=tmzPick(s);return p?tmzPlan(p):null;}
/* THE PREVIEW (19 Dec): Asaf - "before it starts, show me how the workout will run". 'להתחיל' plays the pick on screen. */
var _tmzPrev=null;
function tmzGo(){
  var s=tmzLoad();
  exLoad(function(){
    var p=tmzPick(s);
    if(!p){showToast(_t('אין תרגילים מתאימים לציוד שבחרת'));return;}
    _tmzPrev=p;_fitView='tmzprev';renderFitness();window.scrollTo(0,0);
  });
}
function tmzStart(){
  var p=_tmzPrev;if(!p)return;
  var b=tmzPlan(p);
  _fitView='home';
  document.getElementById('hdr-title').textContent=_t('כושר');   // the hub is what is under the player now
  _wtFull=true;
  wtPlanStart('follow',b.work,b.rest,1,GT_PREP,b.names,[],b.gt);
}
/* one exercise for another of the same kind: the same group in the main block, the warm-up's or the cool-down's own list */
function tmzSwap(part,k){
  var p=_tmzPrev;if(!p)return;
  var arr=part==='w'?p.warm:part==='c'?p.cool:p.main,old=arr[k];if(!old)return;
  var A=part==='w'?p.alt.w:part==='c'?p.alt.c:(p.alt.g[TMZ_GRP[old.m[0]]]||[]);
  var used={};p.warm.concat(p.main,p.cool).forEach(function(e){used[exDemoId(e)]=1;});
  for(var i=0;i<A.length;i++)if(!used[exDemoId(A[i])]){
    var nx=A.splice(i,1)[0];A.push(old);arr[k]=nx;
    var y=window.scrollY;renderFitness();window.scrollTo(0,y);return;
  }
  showToast(_t('אין תרגיל חלופי עם הציוד הזה'));
}
function renderFitTmzPrev(){
  var p=_tmzPrev;
  if(!p){_fitView='timed';renderFitTimed();return;}
  document.getElementById('hdr-title').textContent=_t('אימון על זמן');
  fitUp('timed');
  var b=tmzPlan(p),h='<div class="tmz tmzp">';
  h+='<div class="tmz-card tmzp-sum">'+
     '<div><small>'+_t('משך')+'</small><b>'+esc(_t('{n} דקות',{n:Math.max(1,Math.round(b.secs/60))}))+'</b></div>'+
     '<div><small>'+_t('עבודה|טיימר')+'</small><b>'+esc(_t('{n} שניות',{n:p.work}))+'</b></div>'+
     '<div><small>'+_t('מנוחה')+'</small><b>'+esc(_t('{n} שניות',{n:p.rest}))+'</b></div>'+
     '<div><small>'+_t('סבבים')+'</small><b>'+nfmt(p.R)+'</b></div></div>';
  function sec(title,sub,L,part){
    if(!L.length)return '';
    var o='<div class="tmz-card tmzp-sec"><div class="tmzp-h"><b>'+esc(title)+'</b>'+(sub?'<span>'+esc(sub)+'</span>':'')+'</div>',sw=esc(_t('להחליף תרגיל'));
    L.forEach(function(e,k){
      o+='<div class="tmzp-r"><video class="tmzp-v" src="'+stVidSrc(e)+'" muted loop playsinline autoplay preload="metadata"></video>'+
         '<span class="tmzp-n">'+esc(exLabel(e.n))+'</span>'+
         '<button class="tmzp-sw" aria-label="'+sw+'" title="'+sw+'" onclick="tmzSwap(\''+part+'\','+k+')">'+
         '<svg viewBox="0 0 24 24"><path d="M5 9h13l-3.5-3.5"/><path d="M19 15H6l3.5 3.5"/></svg></button></div>';
    });
    return o+'</div>';
  }
  h+=sec(_t('חימום'),'',p.warm,'w');
  h+=sec(_t('האימון המרכזי'),p.R>1?_t('{n} סבבים',{n:p.R}):'',p.main,'m');
  h+=sec(_t('שחרור|סוף אימון'),'',p.cool,'c');
  h+='<button class="tmz-go" onclick="tmzStart()">'+_t('להתחיל')+'</button>'+
     '<button class="tmz-p tmzp-again" onclick="tmzGo()">'+_t('לבנות אחר')+'</button></div>';
  document.getElementById('content').innerHTML=h;
}`);

const CSS_AT = '.tmz-ic .f{fill:#e08a3c;fill-opacity:.22}.tmz-t.on .tmz-ic .f{fill-opacity:.85}';
const CSS = L(String.raw`
/* the preview (19 Dec): the same porcelain, one card per part, the demo beside each name */
.tmzp-sum{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;padding:14px 8px;margin-bottom:14px;text-align:center}
.tmzp-sum div{display:flex;flex-direction:column;gap:3px;min-width:0}
.tmzp-sum small{font-size:12px;font-weight:700;color:var(--nu-muted)}
.tmzp-sum b{font-size:16px;font-weight:800;color:var(--nu-ink)}
.tmzp-sec{padding:12px 12px 8px;margin-bottom:14px}
.tmzp-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:0 4px 6px}
.tmzp-h b{font-size:17px;font-weight:800;color:var(--nu-ink)}
.tmzp-h span{font-size:13px;font-weight:700;color:var(--nu-muted)}
.tmzp-r{display:flex;align-items:center;gap:12px;padding:6px 2px}
.tmzp-v{flex:none;width:58px;height:58px;border-radius:14px;object-fit:cover;background:#15110d}
.tmzp-n{flex:1;min-width:0;font-size:15px;font-weight:700;color:var(--nu-ink);line-height:1.25}
.tmzp-sw{flex:none;width:42px;height:42px;border:none;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;
  background:var(--nu-ground,#e9e7e3);box-shadow:-3px -3px 7px var(--nu-lit,rgba(255,255,255,.95)),4px 4px 9px var(--nu-shade,rgba(176,168,156,.44))}
.tmzp-sw svg{width:20px;height:20px;fill:none;stroke:var(--nu-ink,#3d3832);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.tmzp-again{display:block;width:100%;margin-top:24px}`);

const E = [
  ['function tmzBuild(s){' + EOL + '  var pace=TMZ_PACE', 'function tmzPick(s){' + EOL + '  var pace=TMZ_PACE'],
  [OLD_TAIL, NEW_TAIL],
  ["  else if(_fitView==='timed')renderFitTimed();", "  else if(_fitView==='timed')renderFitTimed();" + EOL + "  else if(_fitView==='tmzprev')renderFitTmzPrev();"],
  ["v==='view-program'?_t('התוכנית שלי'):_t('כושר');", "v==='view-program'?_t('התוכנית שלי'):v==='timed'?_t('אימון על זמן'):_t('כושר');"],
  [CSS_AT, CSS_AT + CSS],
];
for (const [a, b] of E) {
  const [from, to] = UNDO ? [b, a] : [a, b];
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor count', n, 'for', from.slice(0, 90)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(F, s); console.log(UNDO ? 'undone' : 'applied', E.length, 'edits');
