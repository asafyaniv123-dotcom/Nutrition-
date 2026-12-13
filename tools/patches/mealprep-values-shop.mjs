/* mealprep-values-shop: meal prep wave 1b (13 Dec), on top of mealprep-week.mjs. From the approved comps
 * design/mealprep/values-comp1.png and shop-comp1.png (screens 4 and 5 of the review page).
 * "סיימתי" now leads on: to "how much you'll eat" for someone who set her own target (and has not said
 * "don't show me this"), then to the shopping list; everyone else goes straight to the list.
 * Values: one day at a time, a sunken ring that fills counter-clockwise for calories, three channels that
 * fill from the reading side, one plain observation when a fully planned day is short on protein.
 * Shopping: the week's recipes scaled to the servings planned and merged by line, saved products counted,
 * her own words, anything added by hand; a check is light in a round hollow, a swipe marks "at home",
 * "share" sends it as text. The basket is the comp's own pixels (assets/mp/basket.webp).
 * Run: node tools/patches/mealprep-values-shop.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const CSS = `/* how much you'll eat, and the shopping list (13 Dec, values-comp1 and shop-comp1) */
html body.mod-nutrition .mpw-back{display:inline-flex;align-items:center;gap:6px;border:none;border-radius:14px;padding:8px 14px;margin:0 0 12px;cursor:pointer;
  font-family:inherit;font-size:13.5px;font-weight:800;color:var(--nu-ink);background:var(--nu-ground);
  box-shadow:-3px -3px 7px var(--nu-lit),3px 4px 9px var(--nu-shade-soft)}
html body.mod-nutrition .mpw-h1{font-size:28px;font-weight:800;color:var(--nu-ink);letter-spacing:-.5px;line-height:1.15}
html body.mod-nutrition .mpw-h2{font-size:14.5px;font-weight:600;color:var(--nu-muted);margin:4px 0 16px}
html body.mod-nutrition .mpw-ringw{position:relative;width:216px;height:216px;margin:18px auto 22px}
html body.mod-nutrition .mpw-ring{position:absolute;inset:0;width:100%;height:100%;transform:scaleX(-1) rotate(-90deg);overflow:visible}
html body.mod-nutrition .mpw-ring .tr{fill:none;stroke:var(--nu-ground);stroke-width:13;filter:drop-shadow(1px 2px 2px var(--nu-shade))}
html body.mod-nutrition .mpw-ring .lt{fill:none;stroke:#f3b545;stroke-width:9;stroke-linecap:round;filter:drop-shadow(0 0 5px rgba(240,169,46,.6))}
html body.mod-nutrition .mpw-ringw::before{content:"";position:absolute;inset:16px;border-radius:50%;
  box-shadow:inset 3px 4px 9px var(--nu-shade-soft),inset -3px -3px 8px var(--nu-lit)}
html body.mod-nutrition .mpw-ringc{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
html body.mod-nutrition .mpw-ringc b{font-size:46px;font-weight:800;color:var(--nu-ink);letter-spacing:-1px;line-height:1}
html body.mod-nutrition .mpw-ringc span{font-size:14px;font-weight:600;color:var(--nu-muted)}
html body.mod-nutrition .mpw-bar{display:flex;align-items:center;gap:12px;margin:0 2px 14px}
html body.mod-nutrition .mpw-bar>b{flex:none;width:72px;font-size:16px;font-weight:800;color:var(--nu-ink)}
html body.mod-nutrition .mpw-bar>i{position:relative;flex:1;height:14px;border-radius:8px;background:var(--nu-ground);
  box-shadow:inset 2px 2px 5px var(--nu-shade-soft),inset -2px -2px 4px var(--nu-lit)}
html body.mod-nutrition .mpw-bar>i>u{position:absolute;inset-block:3px;inset-inline-start:3px;border-radius:6px;
  background:linear-gradient(90deg,#ffd27a,#f3b545);box-shadow:0 0 8px rgba(240,169,46,.45)}
html body.mod-nutrition .mpw-bar>span{flex:none;min-width:76px;text-align:end;font-size:13.5px;font-weight:600;color:var(--nu-muted);unicode-bidi:plaintext}
html body.mod-nutrition .mpw-note{font-size:13.5px;font-weight:600;color:var(--nu-muted);line-height:1.5;margin:4px 4px 14px}
html body.mod-nutrition .mpw-gap{background:var(--nu-ground);border-radius:22px;padding:16px 18px;margin:8px 0 16px;
  box-shadow:-5px -5px 12px var(--nu-lit),6px 7px 15px var(--nu-shade-soft)}
html body.mod-nutrition .mpw-gap b{display:block;font-size:17px;font-weight:800;color:var(--nu-ink);margin-bottom:4px}
html body.mod-nutrition .mpw-gap span{font-size:14px;font-weight:600;color:var(--nu-muted);line-height:1.5}
html body.mod-nutrition .mpw-shh{display:flex;align-items:center;gap:12px;margin:0 0 14px}
html body.mod-nutrition .mpw-shh>div{flex:1;min-width:0}
html body.mod-nutrition .mpw-basket{flex:none;width:96px;height:96px;background:var(--basket) center/100% 100% no-repeat;
  -webkit-mask:radial-gradient(closest-side,#000 80%,transparent 100%);mask:radial-gradient(closest-side,#000 80%,transparent 100%)}
html body.mod-nutrition .mpw-hint{font-size:12.5px;font-weight:600;color:var(--nu-muted);margin:-6px 4px 12px}
html body.mod-nutrition .mpw-gl{font-size:13.5px;font-weight:700;color:var(--nu-muted);padding:14px 0 4px}
html body.mod-nutrition .mpw-si{display:flex;align-items:center;gap:12px;min-height:52px;padding:6px 0;border-top:1px solid var(--nu-shade-soft);touch-action:pan-y}
html body.mod-nutrition .mpw-gl+.mpw-si{border-top:none}
html body.mod-nutrition .mpw-chk{flex:none;width:30px;height:30px;border-radius:50%;border:none;padding:0;cursor:pointer;background:var(--nu-ground);
  box-shadow:inset 2px 3px 6px var(--nu-shade-soft),inset -2px -2px 5px var(--nu-lit)}
html body.mod-nutrition .mpw-si.got .mpw-chk{background:radial-gradient(circle,#ffd27a 0,#f0a92e 32%,var(--nu-ground) 36%);
  box-shadow:inset 2px 3px 6px var(--nu-shade-soft),inset -2px -2px 5px var(--nu-lit),0 0 10px rgba(240,169,46,.35)}
html body.mod-nutrition .mpw-si .mpw-well{width:40px;height:40px;border-radius:12px;flex:none}
html body.mod-nutrition .mpw-st{flex:1;min-width:0;font-size:15.5px;font-weight:800;color:var(--nu-ink);overflow-wrap:anywhere;line-height:1.35}
html body.mod-nutrition .mpw-si.got .mpw-st,html body.mod-nutrition .mpw-si.have .mpw-st{font-weight:600;color:var(--nu-muted)}
html body.mod-nutrition .mpw-si.got .mpw-st{text-decoration:line-through;text-decoration-color:var(--nu-shade)}
html body.mod-nutrition .mpw-q{flex:none;font-size:14px;font-weight:600;color:var(--nu-muted)}
html body.mod-nutrition .mpw-have{flex:none;font-size:13.5px;font-weight:800;color:#7d5a14}
html body.mod-nutrition .mpw-acts{display:flex;gap:12px;margin:4px 0 0}
html body.mod-nutrition .mpw-acts button{flex:1;border:none;border-radius:18px;padding:14px 10px;cursor:pointer;font-family:inherit;font-size:16px;font-weight:800;
  color:var(--nu-ink);background:var(--nu-ground);box-shadow:-4px -4px 9px var(--nu-lit),5px 6px 13px var(--nu-shade-soft)}
html body.mod-nutrition .mpw-acts button:active,html body.mod-nutrition .mpw-back:active{box-shadow:inset 2px 3px 6px var(--nu-shade),inset -2px -2px 5px var(--nu-lit)}
html body.mod-nutrition .mpw-card .mpw-write{margin:8px 0 10px}
`;

const JS = `/* ── HOW MUCH YOU'LL EAT, AND WHAT TO BUY (wave 1b) ──
   Where "סיימתי" leads. The values screen is only for someone who set her own
   target and has not said "don't show me this" - for everyone else the week
   ends at the shopping list and not one number is shown. */
var _mpwView='week';
function mpwDayVals(o,d){
  var x=o.days[d]||{},t={kcal:0,p:0,c:0,f:0},n=0,miss=0,i,it,v;
  for(i=0;i<MPW_SLOTS.length;i++){it=x[MPW_SLOTS[i]];if(!it||!it.t)continue;n++;v=mpwVals(it,o);
    if(!v){miss++;continue;}t.kcal+=v.kcal;t.p+=v.p;t.c+=v.c;t.f+=v.f;}
  return {t:t,n:n,miss:miss};
}
function mpwPct(v,of){return of>0?Math.max(0,Math.min(100,Math.round(v/of*100))):0;}
function mpwValuesRender(){
  var o=mpwLoad(),days=mpwDays(),i,d,h='',TT={kcal:TARGETS.kcal,p:TARGETS.p,c:TARGETS.c,f:TARGETS.f};
  if(days.indexOf(_mpwDay)<0)_mpwDay=days[0];
  var dv=mpwDayVals(o,_mpwDay),t=dv.t,C=2*Math.PI*50,kp=mpwPct(t.kcal,TT.kcal);
  h+='<div class="mpw"><button class="mpw-back" onclick="_mpwView=\\'week\\';renderWeekPlan()">&lsaquo; '+_t('השבוע')+'</button>';
  h+='<div class="mpw-h1">'+_t('כמה תאכל')+'</div><div class="mpw-h2">'+esc(_t('{day} · מה שתוכנן, מול היעד',{day:mpwDayName(_mpwDay)}))+'</div>';
  h+='<div class="mpw-days" role="tablist">';
  for(i=0;i<days.length;i++){d=days[i];
    h+='<button class="mpw-d'+(d===_mpwDay?' on':'')+'" role="tab" aria-selected="'+(d===_mpwDay)+'" aria-label="'+
       esc(dfmt(mpwDate(d),{weekday:'long',day:'numeric',month:'long'}))+'" onclick="_mpwDay=\\''+d+'\\';mpwValuesRender()">'+
       '<b>'+esc(dfmt(mpwDate(d),{weekday:'narrow'}))+'</b><small>'+esc(dfmt(mpwDate(d),{day:'numeric'}))+'</small>'+
       (mpwFilled(o,d)?'<i></i>':'')+'</button>';}
  /* the ring fills from the top, counter-clockwise - the way this reader reads.
     The dash lengths are a machine's numbers, never the reader's digits */
  h+='</div><div class="mpw-ringw"><svg class="mpw-ring" viewBox="0 0 120 120" aria-hidden="true"><circle class="tr" cx="60" cy="60" r="50"/>'+
     (kp?'<circle class="lt" cx="60" cy="60" r="50" stroke-dasharray="'+(C*kp/100).toFixed(1)+' '+C.toFixed(1)+'"/>':'')+'</svg>'+
     '<div class="mpw-ringc"><b>'+nfmt(t.kcal)+'</b><span>'+_t('מתוך {n} קק"ל',{n:TT.kcal})+'</span></div></div>';
  var bars=[[_t('חלבון'),t.p,TT.p],[_t('פחמימה'),t.c,TT.c],[_t('שומן'),t.f,TT.f]];
  for(i=0;i<bars.length;i++)
    h+='<div class="mpw-bar"><b>'+bars[i][0]+'</b><i><u style="width:calc('+mpwPct(bars[i][1],bars[i][2])+'% - 6px)"></u></i>'+
       '<span>'+fmtGrams(Math.round(bars[i][1]))+' / '+fmtGrams(bars[i][2])+'</span></div>';
  if(!dv.n)h+='<div class="mpw-note">'+_t('ביום הזה עוד לא תוכנן כלום.')+'</div>';
  else if(dv.miss)h+='<div class="mpw-note">'+_t('חלק מהארוחות עוד בלי ערכים, אז המספר נמוך מהאמת.')+'</div>';
  /* one observation at most, and only about a day that is fully planned and
     fully priced - an unplanned dinner is not a protein gap */
  var low=[];
  for(i=0;i<days.length;i++){var v=mpwDayVals(o,days[i]);
    if(v.n===MPW_SLOTS.length&&!v.miss&&v.t.p<TT.p*0.75)low.push(dfmt(mpwDate(days[i]),{weekday:'long'}));}
  if(low.length){var lst=low.join(', ');try{lst=new Intl.ListFormat(APP_LOCALE,{type:'conjunction'}).format(low);}catch(e){}
    h+='<div class="mpw-gap"><b>'+esc(_t('מעט חלבון ב{days}',{days:lst}))+'</b><span>'+_t('אפשר להוסיף לאחת הארוחות מקור חלבון, כמו יוגורט, ביצים או קטניות.')+'</span></div>';}
  h+='<button class="mpw-done" onclick="_mpwView=\\'shop\\';renderWeekPlan();window.scrollTo(0,0)">'+_t('לרשימת הקניות')+'</button>';
  h+='<button class="mpw-link" style="margin-top:14px" onclick="mpwNoValues(1)">'+_t('לא להציג לי את המסך הזה')+'</button></div>';
  document.getElementById('content').innerHTML=h;
}
function mpwNoValues(v){var o=mpwLoad();o.noValues=v?1:0;mpwSave(o);_mpwView=v?'shop':'week';renderWeekPlan();window.scrollTo(0,0);}

/* ── THE SHOPPING LIST ──
   Everything the week needs, from what is planned: a recipe's lines scaled to
   the servings planned and merged where two recipes ask for the same thing,
   a saved product counted, her own words as she wrote them, and whatever she
   added by hand. A check is bought; a swipe is "at home". It belongs to the
   week: a week later, the marks start again. */
var _mpwShop=[],_mpwAdd=false;
/* what is bought, not what is cooked: rounded UP - a whole sweet potato,
   not 3.8 of them; fifty grams, not 41⅔ */
function mpwBuy(q){return q<20?Math.max(1,Math.ceil(q-1e-9)):q<200?Math.ceil(q/10-1e-9)*10:Math.ceil(q/50-1e-9)*50;}
function mpwShopState(o){
  var s=o.shop;
  if(!s||typeof s!=='object'||!s.d||s.d<=dayShift(-7))s=o.shop={d:todayStr(),got:{},have:{},extra:[]};
  s.got=s.got||{};s.have=s.have||{};s.extra=s.extra||[];
  return s;
}
function mpwShopItems(o){
  var days=mpwDays(),rc={},pc={},xc={},xo=[],i,j,k,it,x,id,r,p,f;
  for(i=0;i<days.length;i++){x=o.days[days[i]]||{};
    for(j=0;j<MPW_SLOTS.length;j++){it=x[MPW_SLOTS[j]];if(!it||!it.t)continue;
      if(it.src==='r')rc[it.id]=(rc[it.id]||0)+1;
      else if(it.src==='p')pc[it.id]=(pc[it.id]||0)+1;
      else{k=String(it.t).trim();if(!xc[k])xo.push(k);xc[k]=(xc[k]||0)+1;}}}
  var G=[],ing={},io=[];
  for(id in rc){r=rbxFind(id);if(!r)continue;f=rc[id]/(r.serves||1);
    (r.ingredients||[]).forEach(function(g){g.items.forEach(function(line){
      line=String(line).trim();var m=line.match(RBX_LEAD),key;
      if(m){var rest=line.slice(m[0].length).trim();key='q:'+rest.toLowerCase();
        if(!ing[key]){ing[key]={rest:rest,q:0};io.push(key);}ing[key].q+=rbxVal(m[1])*f;}
      else{key='t:'+line.toLowerCase();if(!ing[key]){ing[key]={t:line};io.push(key);}}
    });});}
  if(io.length)G.push({h:_t('מהמתכונים שלך'),it:io.map(function(k){var e=ing[k];
    return {k:'r'+k,t:e.t!==undefined?e.t:nfmt(mpwBuy(e.q))+' '+e.rest,q:''};})});
  var pr=[];for(id in pc){p=mpwProd(id);if(p)pr.push({k:'p:'+id,t:p.name,q:'×'+nfmt(pc[id]),photo:p.photo||''});}
  if(pr.length)G.push({h:_t('מוצרים ששמרת'),it:pr});
  var own=xo.map(function(k){return {k:'x:'+k.toLowerCase(),t:k,q:xc[k]>1?'×'+nfmt(xc[k]):''};});
  mpwShopState(o).extra.forEach(function(e,n){own.push({k:'e:'+n+':'+e,t:e,q:'',extra:n});});
  if(own.length)G.push({h:_t('מה שכתבת'),it:own});
  return G;
}
function mpwShopRender(){
  var o=mpwLoad(),s=mpwShopState(o),G=mpwShopItems(o),h='',i,j,n=0,home=0,e;
  mpwSave(o);_mpwShop=[];
  for(i=0;i<G.length;i++)for(j=0;j<G[i].it.length;j++){n++;if(s.have[G[i].it[j].k])home++;}
  h+='<div class="mpw"><button class="mpw-back" onclick="_mpwView=\\'week\\';renderWeekPlan()">&lsaquo; '+_t('השבוע')+'</button>';
  h+='<div class="mpw-shh"><div><div class="mpw-h1">'+_t('רשימת קניות')+'</div><div class="mpw-h2" style="margin-bottom:0">'+
     _t('{n} פריטים',{n:n})+(home?' · '+_t('{n} כבר בבית',{n:home}):'')+'</div></div>'+
     '<span class="mpw-basket" style="--basket:url('+liveBase()+'assets/mp/basket.webp)" aria-hidden="true"></span></div>';
  if(n)h+='<div class="mpw-hint">'+_t('החלקה על פריט מסמנת שיש אותו בבית')+'</div>';
  h+='<div class="mpw-card">';
  if(!n&&!_mpwAdd)h+='<div class="mpw-note" style="padding:14px 0;margin:0">'+_t('עוד אין מה לקנות: השבוע ריק.')+'</div>';
  for(i=0;i<G.length;i++){
    h+='<div class="mpw-gl">'+G[i].h+'</div>';
    for(j=0;j<G[i].it.length;j++){e=G[i].it[j];var at=_mpwShop.length;_mpwShop.push(e);
      var got=!!s.got[e.k],have=!!s.have[e.k];
      h+='<div class="mpw-si'+(got?' got':'')+(have?' have':'')+'" data-i="'+at+'">'+
         '<button class="mpw-chk" role="checkbox" aria-checked="'+got+'" aria-label="'+esc(e.t)+'" onclick="mpwGot('+at+')"></button>'+
         (e.photo?'<span class="mpw-well">'+photoImg(e.photo,'alt=""')+'</span>':'')+
         '<span class="mpw-st">'+esc(e.t)+'</span>'+
         (have?'<span class="mpw-have">'+_t('יש בבית')+'</span>':(e.q?'<span class="mpw-q">'+esc(e.q)+'</span>':''))+'</div>';}
  }
  if(_mpwAdd)h+='<div class="mpw-write"><input id="mpw-add" type="text" enterkeyhint="done" placeholder="'+esc(_t('שם הפריט'))+
     '" onkeydown="if(event.key===\\'Enter\\')mpwAddItem()"><button onclick="mpwAddItem()">'+_t('שמור')+'</button></div>';
  h+='</div><div class="mpw-acts"><button onclick="mpwShare()">'+_t('שיתוף')+'</button>'+
     '<button onclick="_mpwAdd=true;mpwShopRender();var x=document.getElementById(\\'mpw-add\\');if(x)x.focus()">'+_t('להוסיף פריט')+'</button></div></div>';
  var c=document.getElementById('content');c.innerHTML=h;hydratePhotos(c);
  /* a swipe either way marks it at home; a tap on the hollow is bought */
  [].forEach.call(c.querySelectorAll('.mpw-si'),function(row){
    var x0=null;
    row.addEventListener('pointerdown',function(ev){x0=ev.clientX;});
    row.addEventListener('pointerup',function(ev){if(x0!==null&&Math.abs(ev.clientX-x0)>45)mpwHave(+row.getAttribute('data-i'));x0=null;});
    row.addEventListener('pointercancel',function(){x0=null;});
  });
}
function mpwMark(i,field){
  var e=_mpwShop[i];if(!e)return;
  var o=mpwLoad(),s=mpwShopState(o);
  if(s[field][e.k])delete s[field][e.k];else s[field][e.k]=1;
  mpwSave(o);mpwShopRender();
}
function mpwGot(i){mpwMark(i,'got');}
function mpwHave(i){mpwMark(i,'have');}
function mpwAddItem(){
  var el=document.getElementById('mpw-add'),v=el?el.value.trim():'';
  _mpwAdd=false;
  if(v){var o=mpwLoad();mpwShopState(o).extra.push(v.slice(0,80));mpwSave(o);}
  mpwShopRender();
}
/* as text, the way a list is passed on: to WhatsApp or anywhere else */
function mpwShare(){
  var o=mpwLoad(),s=mpwShopState(o),G=mpwShopItems(o),lines=[_t('רשימת קניות')],i,j,e;
  for(i=0;i<G.length;i++)for(j=0;j<G[i].it.length;j++){e=G[i].it[j];
    if(s.have[e.k]||s.got[e.k])continue;lines.push('• '+e.t+(e.q?' '+e.q:''));}
  var text=lines.join('\\n');
  if(navigator.share){navigator.share({text:text}).catch(function(){});return;}
  try{navigator.clipboard.writeText(text).then(function(){showToast(_t('הרשימה הועתקה'));},function(){});}catch(e2){}
}
`;

const HE_PLURALS = `  '{n} פריטים':{one:'פריט אחד',two:'שני פריטים',other:'{n} פריטים'},
  '{n} כבר בבית':{one:'אחד כבר בבית',two:'שניים כבר בבית',other:'{n} כבר בבית'},
`;

const PAIRS = [
  // the views: the week, how much, the list
  ["function renderWeekPlan(){\n  var o=mpwLoad(),days=mpwDays(),x,h='',i,d,k,it;\n",
   JS + "function renderWeekPlan(){\n  if(_mpwView==='values'&&mpwTracks())return mpwValuesRender();\n  if(_mpwView==='shop')return mpwShopRender();\n  var o=mpwLoad(),days=mpwDays(),x,h='',i,d,k,it;\n"],
  // done leads on
  ["function mpwDone(){\n  showToast(_t('התפריט נשמר'));\n  switchTab('today');\n}\n",
   "function mpwDone(){\n  _mpwView=(mpwTracks()&&!mpwLoad().noValues)?'values':'shop';\n  renderWeekPlan();window.scrollTo(0,0);\n}\n"],
  // "don't show me this" can be undone where she plans
  ["  h+='<label class=\"mpw-pday\">'+_t('יום התכנון')+'<select onchange=\"mpwPlanDay(this.value)\">'+opts+'</select></label>';\n",
   "  h+='<label class=\"mpw-pday\">'+_t('יום התכנון')+'<select onchange=\"mpwPlanDay(this.value)\">'+opts+'</select></label>';\n  if(o.noValues&&mpwTracks())h+='<button class=\"mpw-link\" onclick=\"mpwNoValues(0)\">'+_t('להציג שוב את הערכים מראש')+'</button>';\n"],
  // the tab always opens on the week
  ["function switchTab(t){curTab=t;render();",
   "function switchTab(t){if(t==='week')_mpwView='week';curTab=t;render();"],
  ["  '{n} ימים שסיכמת':{one:'יום אחד שסיכמת',two:'יומיים שסיכמת',other:'{n} ימים שסיכמת'},\n",
   "  '{n} ימים שסיכמת':{one:'יום אחד שסיכמת',two:'יומיים שסיכמת',other:'{n} ימים שסיכמת'},\n" + HE_PLURALS],
  ["html body.mod-nutrition .mpw-ok{flex:none;font-size:13.5px;font-weight:800;color:#7d5a14}\n",
   "html body.mod-nutrition .mpw-ok{flex:none;font-size:13.5px;font-weight:800;color:#7d5a14}\n" + CSS],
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
