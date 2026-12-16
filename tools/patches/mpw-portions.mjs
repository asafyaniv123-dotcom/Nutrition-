// node tools/patches/mpw-portions.mjs [--reverse] [file] - the week planner decides HOW MUCH from the target (Asaf, 16 Dec)
/* The planner was pricing her words with no portion in them: "חזה עוף עם
   אורז" came back as a whole breast and 590 kcal, nowhere near her lunch's
   share of the day. Asaf's rule: she chooses WHAT, the app decides HOW MUCH,
   from the target of that one meal, and all the arithmetic is in code.
   Every pair below is applied exactly once; --reverse undoes it byte for byte. */
import fs from 'fs';
const REV = process.argv.includes('--reverse');
const FILE = process.argv.filter((a) => !a.startsWith('--'))[2] || 'dev/index.html';

const MODULE = String.raw`
/* ── HOW MUCH, FROM THE TARGET (16 Dec, Asaf) ──
   She chooses what to eat; the app decides how much. Her own words are taken
   apart once, by the same /parse the "what I ate" box uses, into parts with
   a state (cooked or not) and values per 100 g from the ministry tables -
   the model's own figure only where no row matches, and then marked as an
   estimate. The parts are KEPT per text, so the same words always give the
   same parts.
   The grams come from the target of THAT meal alone - its share of the day
   (25/35/30/10, set on אישי), protein x0.3 for a main meal and the rest
   shared by the day's snacks - never from the day: a meal she did not plan
   is not poured into the others. Protein first, then the carbohydrate fills
   the calories; vegetables, fruit, a packet or a drink stay one ordinary
   portion; rounded to 10 g; never more than 60 g of protein in a meal.
   A size she usually eats wins, unless it is far (25%) from the target.
   Only for someone who set her own target, like every number here. */
var MPQ_SPLIT_KEY='meal_split',MPQ_KINDS=['breakfast','lunch','dinner','snack'];   // i18n-exempt: a stored key, stored keys
function mpqSplit(){
  var s=null,d={breakfast:25,lunch:35,dinner:30,snack:10},o={},k;
  try{s=JSON.parse(localStorage.getItem(MPQ_SPLIT_KEY)||'null');}catch(e){}
  for(k in d)o[k]=(s&&+s[k]>=0&&+s[k]<=100)?+s[k]:d[k];
  return o;
}
function mpqSplitSet(k,v){
  var s=mpqSplit();s[k]=Math.max(0,Math.min(100,Math.round(+v||0)));
  try{localStorage.setItem(MPQ_SPLIT_KEY,JSON.stringify(s));}catch(e){}
  renderProfile();
}
function mpqSplitHTML(){
  /* the percent sign is the reader's, a unit like any other: ٪ in Arabic */
  var s=mpqSplit(),sum=0,h='',i,k,pc=String(pfmt(0)).replace(/[0-9٠-٩\s  ‎‏]/g,'')||'%';
  for(i=0;i<MPQ_KINDS.length;i++){k=MPQ_KINDS[i];sum+=s[k];
    h+='<label class="mpq-sp"><span>'+(k==='snack'?_t('חטיפים'):mpwSlotName(k))+'</span>'+
       '<input class="pf-in" type="number" inputmode="numeric" min="0" max="100" step="5" value="'+s[k]+'" onchange="mpqSplitSet(\''+k+'\',this.value)">'+
       '<small>'+esc(pc)+'</small></label>';}
  return '<div class="card"><div class="cttl">'+_t('חלוקת היעד בין הארוחות')+'</div>'+
    '<div class="pf-note">'+_t('החלק של כל ארוחה מהקלוריות של היום. לפי החלוקה הזאת התפריט השבועי קובע את גודל המנות.')+'</div>'+
    '<div class="mpq-sps">'+h+'</div>'+
    (sum!==100?'<div class="pf-note">'+esc(_t('הסכום הוא {n}, אז החלוקה תחושב לפי היחס ביניהן.',{n:pfmt(sum)}))+'</div>':'')+'</div>';
}
function mpqKind(s){return String(s).replace(/\d$/,'');}
function mpqSnacks(x){var n=0,i,w;for(i=0;i<MPW_SLOTS.length;i++){w=x[MPW_SLOTS[i]];if(MPW_SLOTS[i].indexOf('snack')===0&&w&&w.t&&w.src!=='out')n++;}return n;}
/* the target of one meal: its share of the day's calories, and its protein */
function mpqTarget(o,d,s){
  var sp=mpqSplit(),sum=sp.breakfast+sp.lunch+sp.dinner+sp.snack||100,k=mpqKind(s),n=1;
  if(k==='snack')n=Math.max(1,mpqSnacks(o.days[d]||{}));
  return {kcal:TARGETS.kcal*sp[k]/sum/n,p:Math.min(60,k==='snack'?TARGETS.p*0.1/n:TARGETS.p*0.3)};
}
function mpqR10(g){return Math.max(10,Math.round((+g||0)/10)*10);}
function mpqIsRaw(t){return /לא מבושל|(^|[\s,])נא($|[\s,])|(^|[\s,])חי($|[\s,])|\braw\b/i.test(t);}   // i18n-exempt: words the tables and the model write, matched, never shown
function mpqIsCooked(t){t=String(t).replace(/לא מבושל/g,'');return /מבושל|אפוי|צלוי|מטוגן|קלוי|מאודה|\b(cooked|baked|grilled|roasted|boiled|steamed|fried)\b/i.test(t);}   // i18n-exempt: matched, never shown
/* a ministry row for one part, in the state the part is in, and the CLOSEST
   to what the model described - calories, protein and carbohydrate together.
   Calories alone matched "חזה עוף" to a breast in soy and honey and "אורז"
   to rice noodles (16 Dec): a row is another food when its protein or its
   carbohydrate disagrees, even at the same calories. Without a description
   (the uncooked twin of a cooked row) the row has to play the same part
   and be no more than cooking can explain away. */
function mpqRow(name,raw,cooked,est,twin){
  if(_foodsState!=='ready'||!_foods)return null;
  var q=String(name||'').trim(),tries,i,j,res,f,nm,seen={},best=null,bd=1e9,d,r;if(!q)return null;
  tries=raw?[q+' לא מבושל',q+' נא',q]:cooked?[q+' מבושל',q]:[q];   // i18n-exempt: search words for the Hebrew tables
  for(i=0;i<tries.length;i++){res=foodSearch(tries[i]).slice(0,15);
    for(j=0;j<res.length;j++){f=res[j];
      if(seen[f.n])continue;seen[f.n]=1;
      if(!/^core:|^\d{1,6}$/.test(String(f.id||''))||!(f.k>0))continue;   // the ministry's rows and the curated core, not a product
      nm=(f.t?(f.t.he||'')+' '+(f.t.en||''):'')+' '+(f.n||'');
      /* a row is refused for SAYING the other state; an apple the model calls
         "חי" is the table's "טרי", which says neither. The uncooked twin of a
         cooked row has to say it is uncooked, or it is the same row again. */
      if(cooked&&mpqIsRaw(nm))continue;
      if(raw&&mpqIsCooked(nm))continue;
      if(twin&&!mpqIsRaw(nm))continue;
      if(twin){r=twin.k/f.k;if(r<0.25||r>1.8||mpqRole(f)!==mpqRole(twin))continue;d=i*0.1+j*0.01;}
      else if(est&&est.k>0){
        var dk=Math.abs(f.k-est.k)/est.k,dp=Math.abs(f.p-est.p)/Math.max(est.p,5),dc=Math.abs(f.c-est.c)/Math.max(est.c,8);
        if(dk>0.25||dp>0.35||dc>0.4)continue;
        d=dk+dp+dc+(String(f.id).indexOf('core:')===0?0:0.05);}
      else continue;
      if(d<bd){bd=d;best=f;}}}
  return best;
}
function mpqRole(x){
  var k=x.k||1;
  if(x.p>=5&&x.p*4/k>=0.28)return 'p';   // plain yogurt is 5.4 g in 72 kcal: exactly 30%, and a protein
  if(x.c>=15&&x.c*4/k>=0.55&&k>=80)return 'c';
  if(x.f*9/k>=0.8)return 'f';
  if(k<45)return 'v';
  return 'u';
}
function mpqPart(it){
  var e=it.est||{},pc=e.per100||{},sv=+e.serving_g||0,amt=+it.amount||1,fl=it.flags||{};
  if(it.unit==='g'&&amt>0)sv=amt;else if(sv>0&&amt>1&&it.unit==='unit')sv=sv*amt;
  var said=String(e.assumed||'')+' '+String(it.food||''),raw=!!fl.raw||mpqIsRaw(said),cooked=!raw&&(!!fl.cooked||mpqIsCooked(said));
  var row=mpqRow(it.food,raw,cooked,{k:+pc.kcal||0,p:+pc.p||0,c:+pc.c||0});
  var v=row?{k:+row.k||0,p:+row.p||0,c:+row.c||0,f:+row.f||0}:{k:+pc.kcal||0,p:+pc.p||0,c:+pc.c||0,f:+pc.f||0};
  if(!(v.k>0))return null;
  var x={n:String(it.food||''),st:raw?'r':cooked?'c':'',k:v.k,p:v.p,c:v.c,f:v.f,sv:mpqR10(sv||100),e:row?0:1};
  if(row)x.r=row.n;
  /* cooked, and the same food has an uncooked row: how much to take out of the packet */
  if(cooked&&row){var rr=mpqRow(it.food,true,false,null,row);if(rr&&rr!==row)x.rk=rr.k;}
  x.role=mpqRole(x);
  return x;
}
var _mpqBusy={};
function mpqWait(fn,n){
  if(_foodsState==='ready'||_foodsState==='error'||n>40){fn();return;}
  if(_foodsState==='idle')foodsLoad(function(){});
  setTimeout(function(){mpqWait(fn,(n||0)+1);},300);
}
function mpqRepaint(){
  if(curTab==='today'&&document.querySelector('.mpw-today'))render();
  else if(curTab==='week'&&_mpwView==='values'&&!document.querySelector('.mpq-gi'))mpwValuesRender();
}
/* her words taken apart, once; null until they are */
function mpqParts(text){
  var key=String(text||'').trim().toLowerCase(),o=mpwLoad();
  if(o.parts&&o.parts[key])return o.parts[key];
  if(!key||_mpqBusy[key]||!SYNC_SERVER)return null;
  _mpqBusy[key]=1;
  fetch(SYNC_SERVER+'/parse'+meterQ(),{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({text:String(text).slice(0,400),lang:appLang()})})
  .then(function(r){return r.json();}).then(function(j){
    if(!j||!j.ok||!j.items||!j.items.length){delete _mpqBusy[key];return;}
    mpqWait(function(){
      var a=j.items.map(mpqPart).filter(Boolean);
      if(!a.length){delete _mpqBusy[key];return;}
      var o2=mpwLoad();o2.parts=o2.parts||{};o2.parts[key]=a;mpwSave(o2);
      mpqRepaint();
    });
  },function(){delete _mpqBusy[key];});
  return null;
}
function mpqFetchAll(o){
  mpwSpanDays(o).forEach(function(d){var x=o.days[d]||{},k;for(k in x)if(x[k]&&x[k].src==='x'&&x[k].t)mpqParts(x[k].t);});
}
/* the grams, from the meal's target: protein first, then carbohydrate to the calories */
function mpqSolve(parts,T){
  var g=[],P={p:0,k:0},C={p:0,k:0},fx={p:0,k:0},sp=1,sc=1,i,x,det;
  for(i=0;i<parts.length;i++){x=parts[i];
    if(x.role==='p'){P.p+=x.p*x.sv/100;P.k+=x.k*x.sv/100;}
    else if(x.role==='c'){C.p+=x.p*x.sv/100;C.k+=x.k*x.sv/100;}
    else{fx.p+=x.p*x.sv/100;fx.k+=x.k*x.sv/100;}}
  var rp=T.p-fx.p,rk=T.kcal-fx.k;
  if(P.p>0&&C.k>0){det=P.p*C.k-C.p*P.k;
    if(det){sp=(rp*C.k-C.p*rk)/det;sc=(P.p*rk-P.k*rp)/det;}
    if(sc<0.25){sc=0.25;sp=(rp-C.p*sc)/P.p;}}
  else if(P.p>0)sp=rp/P.p;
  else if(C.k>0)sc=rk/C.k;
  sp=Math.max(0.25,Math.min(3,sp));sc=Math.max(0.25,Math.min(3,sc));
  for(i=0;i<parts.length;i++){x=parts[i];g.push(mpqR10(x.sv*(x.role==='p'?sp:x.role==='c'?sc:1)));}
  /* the cap holds after rounding too */
  var pr=0;for(i=0;i<parts.length;i++)pr+=parts[i].p*g[i]/100;
  for(i=0;i<parts.length&&pr>60;i++)if(parts[i].role==='p'){var cut=Math.ceil((pr-60)/(parts[i].p/100)/10)*10;
    var ng=Math.max(10,g[i]-cut);pr-=parts[i].p*(g[i]-ng)/100;g[i]=ng;}
  return g;
}
/* one planned meal of her own words, measured: null when it cannot be yet */
function mpqPortion(it,o,d,s){
  if(!it||it.src!=='x'||!d||!s||!mpwTracks())return null;
  var parts=mpqParts(it.t);if(!parts)return null;
  var T=mpqTarget(o,d,s),t0=T,L=mpwLearned(it.t);
  if(L&&L.kcal>0&&Math.abs(L.kcal-T.kcal)<=T.kcal*0.25)T={kcal:L.kcal,p:Math.min(60,L.p)};
  var g=mpqSolve(parts,T),own=it.g||{},v={kcal:0,p:0,c:0,f:0},i,x,adj=false;
  for(i=0;i<parts.length;i++){if(own[i]>0)g[i]=own[i];x=parts[i];if(x.role==='p'||x.role==='c'||own[i]>0)adj=true;
    v.kcal+=x.k*g[i]/100;v.p+=x.p*g[i]/100;v.c+=x.c*g[i]/100;v.f+=x.f*g[i]/100;}
  v={kcal:Math.round(v.kcal),p:mpwR1(v.p),c:mpwR1(v.c),f:mpwR1(v.f)};
  return {parts:parts,g:g,v:v,T:t0,adj:adj};
}
/* under a meal on "how the day will close": each part with its grams, which a tap changes */
function mpqRowsHTML(it,o,d,s){
  var q=mpqPortion(it,o,d,s),h='',i,x,g,raw;if(!q)return '';
  for(i=0;i<q.parts.length;i++){x=q.parts[i];g=q.g[i];
    raw=x.st==='c'&&x.rk>0?mpqR10(g*x.k/x.rk):0;
    var st=(x.role==='p'||x.role==='c')&&x.st?(x.st==='c'?_t('מבושל'):_t('לא מבושל')):'';
    h+='<div class="mpq-pt"><span class="mpq-pn">'+esc(x.n)+(x.e?' <i>'+_t('הערכה')+'</i>':'')+'</span>'+
       '<span class="mpq-pg"><button class="mpq-g" onclick="mpqEdit(this,\''+d+'\',\''+s+'\','+i+','+g+')">'+fmtGrams(g)+'</button>'+
       (st?' '+st:'')+(raw?' <small>'+esc(_t('(≈{g} לא מבושל)',{g:fmtGrams(raw)}))+'</small>':'')+'</span>'+
       '<span class="mpq-pv">'+esc(_t('{kcal} קק"ל · {g} חלבון',{kcal:Math.round(x.k*g/100),g:fmtGrams(Math.round(x.p*g/100))}))+'</span></div>';}
  var dk=q.v.kcal-Math.round(q.T.kcal);
  if(q.adj&&Math.abs(dk)>q.T.kcal*0.15)
    h+='<div class="mpq-warn">'+esc(dk>0?_t('הארוחה הזאת יוצאת {n} קק"ל מעל היעד שלה ({t}).',{n:dk,t:Math.round(q.T.kcal)})
                                   :_t('הארוחה הזאת יוצאת {n} קק"ל מתחת ליעד שלה ({t}).',{n:-dk,t:Math.round(q.T.kcal)}))+'</div>';
  return h;
}
function mpqEdit(b,d,s,i,g){
  var inp=document.createElement('input');
  inp.type='number';inp.inputMode='numeric';inp.min='0';inp.step='10';inp.value=g;inp.className='mpq-gi';
  inp.onchange=function(){mpqSet(d,s,i,inp.value);};
  inp.onblur=function(){if(inp.isConnected)mpwValuesRender();};
  b.replaceWith(inp);inp.focus();try{inp.select();}catch(e){}
}
/* her own grams for one part; empty gives it back to the target */
function mpqSet(d,s,i,v){
  var o=mpwLoad(),it=(o.days[d]||{})[s];if(!it)return;
  var n=Math.round(+v||0);it.g=it.g||{};
  if(n>0)it.g[i]=n;else delete it.g[i];
  if(!Object.keys(it.g).length)delete it.g;
  mpwSave(o);mpwValuesRender();
}
/* a meal the day has nothing for: what is left for it, and nothing more */
function mpqGap(o,d){var x=o.days[d]||{},i,k,s,has,g=[];
  for(i=0;i<MPQ_KINDS.length;i++){k=MPQ_KINDS[i];has=false;
    for(s in x)if(x[s]&&x[s].t&&mpqKind(s)===k)has=true;
    if(!has)g.push(k);}
  return g;}
function mpqEmptyHTML(o,d){
  if(!mpwTracks())return '';
  var g=mpqGap(o,d),h='',i,T;
  for(i=0;i<g.length;i++){T=mpqTarget(o,d,g[i]);
    h+='<div class="mpw-pvr mpq-gap">'+mpwKindIc(g[i],0)+'<span class="w"><b>'+(g[i]==='snack'?_t('חטיף'):mpwSlotName(g[i]))+'</b>'+
       '<small>'+esc(_t('נשארו ≈{n} קק"ל ו-{g} חלבון',{n:Math.round(T.kcal/10)*10,g:fmtGrams(Math.round(T.p))}))+'</small></span></div>';}
  return h;
}
`;

const CSS = String.raw`
/* the parts of a planned meal, measured (16 Dec) */
html body.mod-nutrition .mpq-pt{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;padding:0 0 8px 44px;margin-top:-4px;font-size:13px;font-weight:600;color:var(--nu-muted)}
html body.mod-nutrition .mpq-pn{color:var(--nu-ink);font-weight:700}
html body.mod-nutrition .mpq-pn i{font-style:normal;font-size:11.5px;color:var(--nu-muted)}
html body.mod-nutrition .mpq-pv{margin-inline-start:auto}
html body.mod-nutrition .mpq-g{border:none;border-radius:10px;padding:3px 9px;font:inherit;font-weight:800;color:var(--nu-ink);cursor:pointer;
  background:var(--nu-ground);box-shadow:-2px -2px 5px var(--nu-lit),2px 3px 6px var(--nu-shade-soft)}
html body.mod-nutrition .mpq-gi{width:72px;border:none;border-radius:10px;padding:3px 8px;font:inherit;font-weight:800;color:var(--nu-ink);
  background:var(--nu-ground);box-shadow:inset 2px 2px 5px var(--nu-shade-soft),inset -2px -2px 5px var(--nu-lit)}
html body.mod-nutrition .mpq-warn{padding:0 0 10px 44px;font-size:13px;font-weight:700;color:var(--nu-ink)}
html body.mod-nutrition .mpq-gap .w b{color:var(--nu-muted)}
.mpq-sps{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px}
.mpq-sp{display:flex;align-items:center;gap:6px;flex:1 1 40%}
.mpq-sp span{flex:1;font-weight:700}
.mpq-sp .pf-in{width:64px;flex:none}
`;

const PAIRS = [
  // the module, after the one-decimal helper the planner already has
  ["function mpwR1(v){return Math.round((+v||0)*10)/10;}\n",
   "function mpwR1(v){return Math.round((+v||0)*10)/10;}\n" + MODULE],
  // a planned meal of her own words is measured when the day and the slot are known
  ["function mpwVals(it,o){\n  if(!it)return null;\n",
   "function mpwVals(it,o,d,s){\n  if(!it)return null;\n  var mq=it.src==='x'&&d&&s?mpqPortion(it,o||mpwLoad(),d,s):null;if(mq)return mq.v;\n"],
  ["n++;v=mpwVals(it,o);\n    if(!v){miss++;continue;}",
   "n++;v=mpwVals(it,o,d,MPW_SLOTS[i]);\n    if(!v){miss++;continue;}"],
  ["function mpwEstimateAll(o){\n  if(!mpwTracks())return;\n",
   "function mpwEstimateAll(o){\n  if(!mpwTracks())return;\n  mpqFetchAll(o);\n"],
  // how the day will close: each meal's parts, the empty meals, and no word about a day that has one
  ["if(!it||!it.t)continue;v=it.src==='out'?null:mpwVals(it,o);\n    rows+='<div class=\"mpw-pvr\">'",
   "if(!it||!it.t)continue;v=it.src==='out'?null:mpwVals(it,o,_mpwDay,s);\n    rows+='<div class=\"mpw-pvr\">'"],
  ["'<span class=\"n\">'+(v?_t('{n} קק\"ל',{n:v.kcal})+'<small>'+esc(_t('{g} חלבון',{g:fmtGrams(Math.round(v.p))}))+'</small>':'')+'</span></div>';}\n  if(rows)h+=",
   "'<span class=\"n\">'+(v?_t('{n} קק\"ל',{n:v.kcal})+'<small>'+esc(_t('{g} חלבון',{g:fmtGrams(Math.round(v.p))}))+'</small>':'')+'</span></div>'+mpqRowsHTML(it,o,_mpwDay,s);}\n  rows+=mpqEmptyHTML(o,_mpwDay);\n  if(rows)h+="],
  ["  else{var sg=mpwSugHTML(o,_mpwDay,dv),tips=[];\n",
   "  else if(mpwTracks()&&mpqGap(o,_mpwDay).length){}   // a meal not planned: what is left for it is on its row, and the day is not judged\n  else{var sg=mpwSugHTML(o,_mpwDay,dv),tips=[];\n    var dk=Math.round(t.kcal-TT.kcal);if(!sg&&Math.abs(dk)>TT.kcal*0.05)tips.push([dk>0?_t('היום הזה יוצא {n} קק\"ל מעל היעד.',{n:dk}):_t('היום הזה יוצא {n} קק\"ל מתחת ליעד.',{n:-dk})]);\n"],
  ["if(!w||!w.t||w.src==='out')continue;var vv=mpwVals(w,o);",
   "if(!w||!w.t||w.src==='out')continue;var vv=mpwVals(w,o,_mpwDay,q);"],
  ["for(k in x){if(!x[k]||!x[k].t)continue;v=mpwVals(x[k],o);",
   "for(k in x){if(!x[k]||!x[k].t)continue;v=mpwVals(x[k],o,d,k);"],
  ["k=MPW_SLOTS[i];it=x[k];if(!it||!it.t||it.src==='out')continue;v=mpwVals(it,o);",
   "k=MPW_SLOTS[i];it=x[k];if(!it||!it.t||it.src==='out')continue;v=mpwVals(it,o,curDate,k);"],
  ["var d=todayStr(),o=mpwLoad(),it=(o.days[d]||{})[slot];if(!it)return;\n  var v=mpwVals(it,o),",
   "var d=todayStr(),o=mpwLoad(),it=(o.days[d]||{})[slot];if(!it)return;\n  var v=mpwVals(it,o,d,slot),"],
  // אישי: the split, before tracking
  ["  h+=trackHTML()+fhCardHTML();\n  document.getElementById('content').innerHTML=h+'</div>';",
   "  h+=mpqSplitHTML();\n  h+=trackHTML()+fhCardHTML();\n  document.getElementById('content').innerHTML=h+'</div>';"],
  // an answer arriving in the background does not redraw a grams box she is typing into
  ["    else if(curTab==='week'&&!o2.wiz&&_mpwView!=='shop')renderWeekPlan();\n  },function(){delete _mpwEstBusy[key];});",
   "    else if(curTab==='week'&&!o2.wiz&&_mpwView!=='shop'&&!document.querySelector('.mpq-gi'))renderWeekPlan();\n  },function(){delete _mpwEstBusy[key];});"],
  ["html body.mod-nutrition .mpw-pel{",
   CSS.slice(1) + "html body.mod-nutrition .mpw-pel{"],
];

let s = fs.readFileSync(FILE, 'utf8');
const nl = s.includes('\r\n') ? '\r\n' : '\n';
const fix = (t) => t.replace(/\r?\n/g, nl);
let bad = 0;
for (const [a0, b0] of PAIRS) {
  const [from, to] = REV ? [fix(b0), fix(a0)] : [fix(a0), fix(b0)];
  const n = s.split(from).length - 1;
  if (n !== 1) { console.log('anchor found ' + n + 'x: ' + from.slice(0, 70).replace(/\s+/g, ' ')); bad++; continue; }
  s = s.replace(from, () => to);
}
if (bad) { console.log(bad + ' anchors failed, nothing written'); process.exit(1); }
fs.writeFileSync(FILE, s);
console.log((REV ? 'reversed ' : 'applied ') + PAIRS.length + ' pairs to ' + FILE);
