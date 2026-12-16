// node tools/patches/mpw-portions.mjs [--reverse] [file] - the week planner decides HOW MUCH from the target (Asaf, 16 Dec)
/* The planner was pricing her words with no portion in them: "חזה עוף עם
   אורז" came back as a whole breast and 590 kcal, nowhere near her lunch's
   share of the day. Asaf's rule: she chooses WHAT, the app decides HOW MUCH,
   from the target of that one meal, and all the arithmetic is in code.
   Second version, same evening: no split for her to edit, no word about a
   meal, two gentle hints about the day, an ordinary portion as the most the
   app offers, and a question mark for an amount she set far from one.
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
   The grams come from the target of THAT meal alone - a fixed share of the
   day she never sees (25/35/30/10), protein x0.3 for a main meal and the
   rest shared by the day's snacks - never from the day: a meal she did not
   plan is not poured into the others. Protein first, then the carbohydrate
   towards the calories, and neither past an ordinary portion: the first
   version filled the whole share and offered 390 g of rice and 420 g of
   yogurt. A meal that comes out under its share is fine and says nothing.
   Nothing is added that she did not choose.
   What SHE sets - a tap on the grams, or "150 גרם אורז" in her words - has
   no limit at all. Far from an ordinary portion it gets a small question
   mark, which asks once and is quiet for that amount of that food after.
   All of it only for someone who follows a target she set.
   (16 Dec, later) The parts, their grams and their values now come from the
   nutrition CHAT - the same /coach, the same "אכלתי: …", her own products -
   and are shown as the chat answers them: the plate a person eats, never
   resized to a share of the day. Asaf: "תתחבר בדיוק לאותו מקור מידע שיש
   לצ'אט של התזונה, ואיתו תעבוד". The tables now only name the state and
   the uncooked weight beside it. */
var MPQ_KINDS=['breakfast','lunch','dinner','snack'],MPQ_SPLIT={breakfast:25,lunch:35,dinner:30,snack:10};   // i18n-exempt: stored keys
function mpqKind(s){return String(s).replace(/\d$/,'');}
function mpqSnacks(x){var n=0,i,w;for(i=0;i<MPW_SLOTS.length;i++){w=x[MPW_SLOTS[i]];if(MPW_SLOTS[i].indexOf('snack')===0&&w&&w.t&&w.src!=='out')n++;}return n;}
/* the target of one meal: its share of the day's calories, and its protein */
function mpqTarget(o,d,s){
  var k=mpqKind(s),n=1;
  if(k==='snack')n=Math.max(1,mpqSnacks(o.days[d]||{}));
  return {kcal:TARGETS.kcal*MPQ_SPLIT[k]/100/n,p:Math.min(60,k==='snack'?TARGETS.p*0.1/n:TARGETS.p*0.3)};
}
function mpqR10(g){return Math.max(10,Math.round((+g||0)/10)*10);}
function mpqIsRaw(t){return /לא מבושל|(^|[\s,])נא($|[\s,])|(^|[\s,])חי($|[\s,])|\braw\b/i.test(t);}   // i18n-exempt: words the tables and the model write, matched, never shown
function mpqIsCooked(t){t=String(t).replace(/לא מבושל/g,'');return /מבושל|אפוי|צלוי|מטוגן|קלוי|מאודה|\b(cooked|baked|grilled|roasted|boiled|steamed|fried)\b/i.test(t);}   // i18n-exempt: matched, never shown
/* what kind of food a part is, for its ordinary portion: from its words and its row */
function mpqFoodKind(x){
  var t=(String(x.n||'')+' '+String(x.r||'')).toLowerCase();
  if(/ביצ|\begg/.test(t))return 'egg';
  if(/יוגורט|קוטג|סקייר|yog|cottage|skyr|quark/.test(t))return 'dairy';
  if(/פיתה|לחמני|בגט|\bpita|\broll\b|\bbun\b|baguette/.test(t))return 'bun';
  if(/לחם|טוסט|פרוס|bread|toast/.test(t))return 'bread';
  if(/תפוחי? אדמה|בטטה|potato/.test(t))return 'potato';
  if(/אורז|פסטה|ספגטי|פתיתים|קינואה|בורגול|קוסקוס|אטריות|\brice|pasta|spaghetti|quinoa|couscous|bulgur|noodle/.test(t))return 'grain';
  if(/עוף|בשר|דג|סלמון|טונה|הודו|בקר|חזה|שניצל|קציצ|פרגית|chicken|beef|fish|salmon|tuna|turkey|meat|steak/.test(t))return 'meat';
  return '';
}   // i18n-exempt: words matched, never shown
/* an ordinary portion of it - the most the app itself will ever offer */
function mpqUsual(x){
  var u=+x.u||+x.sv||100;
  switch(mpqFoodKind(x)){
    case 'grain':return 250;case 'potato':return 300;case 'meat':return 200;case 'dairy':return 250;
    case 'bread':return 2*Math.min(u,60);case 'bun':return u;case 'egg':return 3*Math.min(u,70);}   // bread: two slices, of whatever a slice weighs
  return u;
}
/* and the least: one person's plate of it. "חזה עוף" is a piece of chicken a
   person eats, never 67 g of it; a meal whose share is small comes out a
   little over it rather than a portion nobody would serve (Asaf, 16 Dec) */
function mpqLeast(x){
  var u=+x.u||+x.sv||100;
  switch(mpqFoodKind(x)){
    case 'grain':return 100;case 'potato':return 150;case 'meat':return 100;case 'dairy':return 150;
    case 'bread':return Math.min(u,60);case 'bun':return u;case 'egg':return 2*Math.min(u,70);}
  return Math.max(10,Math.round(u*0.75));
}
function mpqFloor10(x){return Math.min(Math.ceil(mpqLeast(x)/10)*10,Math.max(10,Math.floor(mpqUsual(x)/10)*10));}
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
  var e=it.est||{},pc=e.per100||{},u=+e.serving_g||0,amt=+it.amount||1,fl=it.flags||{},sv=u,us=0;
  /* an amount she WROTE ("150 גרם", "2 ביצים") is hers, and is never recalculated */
  if(it.unit==='g'&&amt>0){sv=amt;us=1;}
  else if(it.unit&&it.unit!=='unit'&&u>0){sv=u*amt;us=1;}
  else if(amt!==1&&u>0){sv=u*amt;us=1;}
  var said=String(e.assumed||'')+' '+String(it.food||''),raw=!!fl.raw||mpqIsRaw(said),cooked=!raw&&(!!fl.cooked||mpqIsCooked(said));
  var row=mpqRow(it.food,raw,cooked,{k:+pc.kcal||0,p:+pc.p||0,c:+pc.c||0});
  var v=row?{k:+row.k||0,p:+row.p||0,c:+row.c||0,f:+row.f||0}:{k:+pc.kcal||0,p:+pc.p||0,c:+pc.c||0,f:+pc.f||0};
  if(!(v.k>0))return null;
  var x={n:String(it.food||''),st:raw?'r':cooked?'c':'',k:v.k,p:v.p,c:v.c,f:v.f,sv:mpqR10(sv||100),u:mpqR10(u||sv||100),e:row?0:1};
  if(us)x.us=1;
  if(row)x.r=row.n;
  /* cooked, and the same food has an uncooked row: how much to take out of the packet */
  if(cooked&&row){var rr=mpqRow(it.food,true,false,null,row);if(rr&&rr!==row)x.rk=rr.k;}
  x.role=mpqRole(x);
  return x;
}
/* one item of the chat's answer: its grams and values as the chat gave them.
   An amount she wrote herself ("150 גרם אורז") is hers - the chat keeps it,
   and it is marked so a far one still gets its gentle question. */
function mpqChatPart(i,text){
  var g=Math.round(+i.approx_g||+i.whole_g||0),k=+i.calories||0;if(!(k>0))return null;
  var x={n:String(i.name||''),k:k,p:+i.protein||0,c:+i.carbs||0,f:+i.fat||0,e:0,chat:1};
  if(g>0){x.k=k*100/g;x.p=x.p*100/g;x.c=x.c*100/g;x.f=x.f*100/g;x.sv=g;x.u=g;}else{x.sv=100;x.u=100;x.fixed=1;}   // no grams: the values of the item as one piece
  if(/\d/.test(String(i.quantity||''))&&/\d/.test(String(text||'')))x.us=1;
  x.role=mpqRole(x);
  /* the state and the uncooked weight, from the tables, when a cooked row agrees with the chat's values */
  var said=String(i.assumption||'')+' '+x.n,raw=mpqIsRaw(said),row=null;
  /* only what is weighed before cooking: meat, chicken, fish, grains, potato - never a can of tuna */
  var kd=mpqFoodKind(x),weighed=kd==='grain'||kd==='potato'||(kd==='meat'&&!/טונה|סרדין|tuna|sardine/i.test(x.n));   // i18n-exempt: words matched, never shown
  if(!raw&&weighed){row=mpqRow(x.n,false,true,{k:x.k,p:x.p,c:x.c});
    if(row&&mpqIsCooked((row.t?(row.t.he||''):'')+' '+(row.n||''))){x.st='c';var rr=mpqRow(x.n,true,false,null,row);if(rr&&rr!==row)x.rk=rr.k;}}
  else if(raw)x.st='r';
  return x;
}
var _mpqBusy={},_mpqAsk='';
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
  if(o.cparts&&o.cparts[key])return o.cparts[key];
  if(!key||_mpqBusy[key]||!SYNC_SERVER)return null;
  _mpqBusy[key]=1;
  fetch(SYNC_SERVER+'/coach'+meterQ(),{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({day:todayStr(),lang:appLang(),units:APP_UNITS,gender:appGender()||'',
      targets:{kcal:TARGETS.kcal,p:TARGETS.p,c:TARGETS.c,f:TARGETS.f},logged:[],history:[],weights:[],products:myProdForCoach(),
      message:('אכלתי: '+String(text).replace(/;/g,',')).slice(0,400),uid:installId()})})   // i18n-exempt: an instruction to the server, the chat's own words
  .then(function(r){return r.json();}).then(function(j){
    if(!j||!Array.isArray(j.items)||!j.items.length){delete _mpqBusy[key];return;}
    mpqWait(function(){
      var a=j.items.map(function(i){return mpqChatPart(i,text);}).filter(Boolean);
      if(!a.length){delete _mpqBusy[key];return;}
      var o2=mpwLoad();o2.cparts=o2.cparts||{};o2.cparts[key]=a;mpwSave(o2);
      mpqRepaint();
    });
  },function(){delete _mpqBusy[key];});
  return null;
}
function mpqFetchAll(o){
  mpwSpanDays(o).forEach(function(d){var x=o.days[d]||{},k;for(k in x)if(x[k]&&x[k].src==='x'&&x[k].t)mpqParts(x[k].t);});
}
/* the grams the app offers: the protein to the meal's protein, then the
   carbohydrate towards its calories, each no further than an ordinary
   portion. Run three times, because each one's protein and calories move
   the other's share. */
function mpqSolve(parts,T){
  var g=[],i,x,n,fp=0,fk=0,pp,pk,cp,ck,sp,sc,need;
  for(i=0;i<parts.length;i++){x=parts[i];g.push(x.chat?x.sv:mpqR10(x.sv));}
  function adj(x){return !x.us&&!x.chat&&(x.role==='p'||x.role==='c');}
  for(i=0;i<parts.length;i++){x=parts[i];if(!adj(x)){fp+=x.p*g[i]/100;fk+=x.k*g[i]/100;}}
  for(n=0;n<3;n++){
    cp=0;ck=0;pp=0;pk=0;
    for(i=0;i<parts.length;i++){x=parts[i];if(!adj(x))continue;
      if(x.role==='c'){cp+=x.p*g[i]/100;ck+=x.k*g[i]/100;}else{pp+=x.p*x.sv/100;}}
    need=T.p-fp-cp;sp=pp>0?need/pp:1;
    for(i=0;i<parts.length;i++){x=parts[i];if(adj(x)&&x.role==='p')g[i]=Math.min(mpqUsual(x),Math.max(mpqLeast(x),x.sv*sp));}
    for(i=0;i<parts.length;i++){x=parts[i];if(adj(x)&&x.role==='p')pk+=x.k*g[i]/100;}
    ck=0;for(i=0;i<parts.length;i++){x=parts[i];if(adj(x)&&x.role==='c')ck+=x.k*x.sv/100;}
    need=T.kcal-fk-pk;sc=ck>0?need/ck:1;
    for(i=0;i<parts.length;i++){x=parts[i];if(adj(x)&&x.role==='c')g[i]=Math.min(mpqUsual(x),Math.max(mpqLeast(x),x.sv*sc));}}
  for(i=0;i<parts.length;i++)if(!parts[i].chat)g[i]=adj(parts[i])?Math.max(mpqFloor10(parts[i]),Math.min(mpqR10(g[i]),Math.max(10,Math.floor(mpqUsual(parts[i])/10)*10))):mpqR10(g[i]);
  /* never more than 60 g of protein in what the app offers - and never under one person's plate */
  var pr=0;for(i=0;i<parts.length;i++)pr+=parts[i].p*g[i]/100;
  for(i=0;i<parts.length&&pr>60;i++)if(adj(parts[i])&&parts[i].role==='p'){var cut=Math.ceil((pr-60)/(parts[i].p/100)/10)*10;
    var ng=Math.max(mpqFloor10(parts[i]),g[i]-cut);pr-=parts[i].p*(g[i]-ng)/100;g[i]=ng;}
  return g;
}
/* one planned meal of her own words, measured: null when it cannot be yet */
function mpqPortion(it,o,d,s){
  if(!it||it.src!=='x'||!d||!s||!mpwTracks())return null;
  var parts=mpqParts(it.t);if(!parts)return null;
  var T=mpqTarget(o,d,s),L=mpwLearned(it.t);
  if(L&&L.kcal>0&&Math.abs(L.kcal-T.kcal)<=T.kcal*0.25)T={kcal:L.kcal,p:Math.min(60,L.p)};
  var g=mpqSolve(parts,T),own=it.g||{},v={kcal:0,p:0,c:0,f:0},mine=[],i,x;
  for(i=0;i<parts.length;i++){x=parts[i];if(own[i]>0)g[i]=own[i];mine.push(own[i]>0||!!x.us);
    v.kcal+=x.k*g[i]/100;v.p+=x.p*g[i]/100;v.c+=x.c*g[i]/100;v.f+=x.f*g[i]/100;}
  v={kcal:Math.round(v.kcal),p:mpwR1(v.p),c:mpwR1(v.c),f:mpwR1(v.f)};
  return {parts:parts,g:g,v:v,mine:mine};
}
/* an amount she set, far from an ordinary portion, that she has not said yes to */
function mpqOdd(o,x,g){
  var u=mpqUsual(x),ok=(o.okg||{})[String(x.n).trim().toLowerCase()]||[];
  return (g>=u*1.5||g<u*0.5)&&ok.indexOf(g)<0;
}
/* under a meal on "how the day will close": each part with its grams, which a tap changes */
function mpqRowsHTML(it,o,d,s){
  var q=mpqPortion(it,o,d,s),h='',i,x,g,raw,id;if(!q)return '';
  for(i=0;i<q.parts.length;i++){x=q.parts[i];g=q.g[i];id=d+'|'+s+'|'+i;
    raw=x.st==='c'&&x.rk>0?mpqR10(g*x.k/x.rk):0;
    var st=(x.role==='p'||x.role==='c')&&x.st?(x.st==='c'?_t('מבושל'):_t('לא מבושל')):'';
    var odd=q.mine[i]&&mpqOdd(o,x,g);
    h+='<div class="mpq-pt"><span class="mpq-pn">'+esc(x.n)+(x.e?' <i>'+_t('הערכה')+'</i>':'')+'</span>'+
       (x.fixed?'<span class="mpq-pg"></span>':'<span class="mpq-pg"><button class="mpq-g" id="mpqg-'+s+'-'+i+'" onclick="mpqEdit(this,\''+d+'\',\''+s+'\','+i+','+g+')">'+fmtGrams(g)+'</button>'+
       (odd?'<button class="mpq-q" aria-label="'+esc(_t('התכוונת ל-{g}?',{g:fmtGrams(g)}))+'" onclick="_mpqAsk=\''+id+'\';mpwValuesRender()">?</button>':'')+
       (st?' '+st:'')+(raw?' <small>'+esc(_t('(≈{g} לא מבושל)',{g:fmtGrams(raw)}))+'</small>':'')+'</span>')+
       '<span class="mpq-pv">'+esc(_t('{kcal} קק"ל · {g} חלבון',{kcal:Math.round(x.k*g/100),g:fmtGrams(Math.round(x.p*g/100))}))+'</span></div>';
    if(odd&&_mpqAsk===id)
      h+='<div class="mpq-ask"><span>'+esc(_t('התכוונת ל-{g}?',{g:fmtGrams(g)}))+'</span>'+
         '<button onclick="mpqYes(\''+d+'\',\''+s+'\','+i+')">'+_t('כן')+'</button>'+
         '<button onclick="mpqChange(\''+s+'\','+i+')">'+_t('לשנות')+'</button></div>';}
  return h;
}
/* yes: the amount stays, and that amount of that food is hers - never asked about again */
function mpqYes(d,s,i){
  var o=mpwLoad(),it=(o.days[d]||{})[s],q=it&&mpqPortion(it,o,d,s);if(!q)return;
  var k=String(q.parts[i].n).trim().toLowerCase();o.okg=o.okg||{};o.okg[k]=o.okg[k]||[];
  if(o.okg[k].indexOf(q.g[i])<0)o.okg[k].push(q.g[i]);
  _mpqAsk='';mpwSave(o);mpwValuesRender();
}
function mpqChange(s,i){_mpqAsk='';mpwValuesRender();var b=document.getElementById('mpqg-'+s+'-'+i);if(b)b.click();}
function mpqEdit(b,d,s,i,g){
  var inp=document.createElement('input');
  inp.type='number';inp.inputMode='numeric';inp.min='0';inp.step='10';inp.value=g;inp.className='mpq-gi';
  inp.onchange=function(){mpqSet(d,s,i,inp.value);};
  inp.onblur=function(){if(inp.isConnected)mpwValuesRender();};
  b.replaceWith(inp);inp.focus();try{inp.select();}catch(e){}
}
/* her own grams for one part; empty gives it back to the app */
function mpqSet(d,s,i,v){
  var o=mpwLoad(),it=(o.days[d]||{})[s];if(!it)return;
  var n=Math.round(+v||0);it.g=it.g||{};
  if(n>0)it.g[i]=n;else delete it.g[i];
  if(!Object.keys(it.g).length)delete it.g;
  _mpqAsk='';mpwSave(o);mpwValuesRender();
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
/* the day, gently, and only two things: more than a tenth over the
   calories, or short on protein once every main meal is chosen. A day under
   its calories says nothing (Asaf, 16 Dec: nothing here may put anyone off).
   Against the target the daily screen uses for that day (tgtOn), not one of its own */
function mpqHintsHTML(o,d,dv){
  var x=o.days[d]||{},h='',main=['breakfast','lunch','dinner'].every(function(k){return x[k]&&x[k].t&&x[k].src!=='out';});   // i18n-exempt: stored keys
  var T=tgtOn(d);
  if(dv.t.kcal>T.kcal*1.1)h+='<div class="mpq-hint"><i aria-hidden="true"></i>'+_t('היום המתוכנן קצת מעל היעד')+'</div>';
  if(main&&dv.t.p<T.p*0.85)h+='<div class="mpq-hint"><i aria-hidden="true"></i>'+_t('ביום הזה חסר קצת חלבון')+'</div>';
  return h;
}
/* she said yes to following the values, so she has a target. Who said yes
   with none stored (from before the first questions) gets it from her
   details, by the same formula as those questions; with details missing,
   the questions once - only what is missing - ending on the same targets
   page. Never treated as not following (Asaf, 16 Dec) */
function mpqTgtEnsure(){
  var o=mpwLoad();if(o.wiz||(o.track==null&&!o.last)||!mpwTracks()||targetsAreCustom())return;
  try{targetsAutoApply();}catch(e){}
  if(targetsAreCustom()||o.tgAsk||document.getElementById('as-ov'))return;
  var st=asetSteps('nutrition',true);if(!st.length)return;
  o.tgAsk=1;mpwSave(o);
  asetOpen('nutrition',{steps:st});if(_aset){_aset.upd=false;asetPaint();}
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
html body.mod-nutrition .mpq-q{width:20px;height:20px;margin-inline-start:4px;border:none;border-radius:50%;padding:0;font:inherit;font-size:12px;font-weight:800;
  color:var(--nu-muted);cursor:pointer;background:var(--nu-ground);box-shadow:-1px -1px 3px var(--nu-lit),1px 2px 4px var(--nu-shade-soft);vertical-align:middle}
html body.mod-nutrition .mpq-ask{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:0 0 10px 44px;font-size:13.5px;font-weight:700;color:var(--nu-ink)}
html body.mod-nutrition .mpq-ask button{border:none;border-radius:12px;padding:6px 14px;font:inherit;font-weight:800;color:var(--nu-ink);cursor:pointer;
  background:var(--nu-ground);box-shadow:-2px -2px 5px var(--nu-lit),2px 3px 6px var(--nu-shade-soft)}
html body.mod-nutrition .mpq-gap .w b{color:var(--nu-muted)}
html body.mod-nutrition .mpq-hint{display:flex;align-items:center;gap:10px;margin:10px 4px 0;font-size:14px;font-weight:600;color:var(--nu-muted)}
html body.mod-nutrition .mpq-hint i{flex:none;width:7px;height:7px;border-radius:50%;background:#e8c88a;box-shadow:0 0 6px 1px rgba(232,200,138,.55)}
`;

/* the two blocks the second version removes, exactly as they stood */
const B = {"lowd":"  /* the week at a glance: which days of the plan are short on protein, when it is more than one */\n  var lowd=days.filter(function(q){var w=mpwDayVals(o,q);return w.n&&!w.miss&&w.t.p<TT.p*0.8;});\n  if(lowd.length>1)h+='<div class=\"mpw-note\">'+esc(lowd.length===days.length?_t('בכל הימים שתוכננו חסר חלבון.'):\n    _t('ימים שחסר בהם חלבון: {days}',{days:ppnList(lowd.map(function(q){\n    return q===todayStr()?_t('היום'):dfmt(mpwDate(q),{weekday:'long'});}))}))+'</div>';\n","tips":"  else{var sg=mpwSugHTML(o,_mpwDay,dv),tips=[];\n    var most=function(k){var best=null,q,w;for(q in x){w=x[q];if(!w||!w.t||w.src==='out')continue;var vv=mpwVals(w,o);if(vv&&(!best||vv[k]>best.v[k]))best={it:w,v:vv};}return best;};\n    if(sg)h+=sg;\n    var lowP=!sg&&t.p<TT.p*0.8,lowK=!sg&&t.kcal<TT.kcal*0.75,pg=fmtGrams(Math.round(TT.p-t.p));\n    if(lowP&&lowK)tips.push([_t('ביום הזה חסרים כ-{g} חלבון, וגם הקלוריות נמוכות מהיעד.',{g:pg}),_t('חטיף עם חלבון, כמו יוגורט, ביצים או קטניות, יקרב את שניהם.')]);\n    else if(lowP)tips.push([_t('ביום הזה חסרים כ-{g} חלבון.',{g:pg}),_t('אפשר להוסיף לאחת הארוחות מקור חלבון, כמו יוגורט, ביצים או קטניות.')]);\n    else if(lowK)tips.push([_t('היום הזה יוצא נמוך מהיעד. אפשר להוסיף חטיף או להגדיל מנה.')]);\n    var mf=t.f>TT.f*1.15&&most('f');if(mf)tips.push([_t('הרבה שומן ביום הזה, בעיקר מ{x}.',{x:mpwItemName(mf.it)})]);\n    var mc=t.c>TT.c*1.15&&most('c');if(mc)tips.push([_t('הרבה פחמימה ביום הזה, בעיקר מ{x}.',{x:mpwItemName(mc.it)})]);\n    if(!sg&&!tips.length)tips.push([_t('היום הזה מאוזן ביחס ליעד.')]);\n    for(i=0;i<tips.length;i++)h+='<div class=\"mpw-gap\"><b>'+esc(tips[i][0])+'</b>'+(tips[i][1]?'<span>'+esc(tips[i][1])+'</span>':'')+'</div>';}\n"};

const PAIRS = [
  // the module, after the one-decimal helper the planner already has
  ["function mpwR1(v){return Math.round((+v||0)*10)/10;}\n",
   "function mpwR1(v){return Math.round((+v||0)*10)/10;}\n" + MODULE],
  // one condition: her answer to "follow the values?" - yes always has a target (mpqTgtEnsure) (Asaf, 16 Dec)
  ["function mpwTracks(){var o=mpwLoad();return o.track!=null?!!o.track:!targetsAreGuessed();}",
   "function mpwTracks(){var o=mpwLoad();return o.track!=null?!!o.track:true;}"],
  ["function renderWeekPlan(){\n  if(olpNeedsPro())return mpwProRender();\n",
   "function renderWeekPlan(){\n  if(olpNeedsPro())return mpwProRender();\n  mpqTgtEnsure();\n"],
  // the four pillars against the day's own target, the one the daily screen shows
  ["  var dv=mpwDayVals(o,_mpwDay),t=dv.t,x=o.days[_mpwDay]||{},dn=",
   "  TT=tgtOn(_mpwDay);\n  var dv=mpwDayVals(o,_mpwDay),t=dv.t,x=o.days[_mpwDay]||{},dn="],
  // a planned meal of her own words is measured when the day and the slot are known
  ["function mpwVals(it,o){\n  if(!it)return null;\n",
   "function mpwVals(it,o,d,s){\n  if(!it)return null;\n  var mq=it.src==='x'&&d&&s?mpqPortion(it,o||mpwLoad(),d,s):null;if(mq)return mq.v;\n"],
  ["n++;v=mpwVals(it,o);\n    if(!v){miss++;continue;}",
   "n++;v=mpwVals(it,o,d,MPW_SLOTS[i]);\n    if(!v){miss++;continue;}"],
  ["function mpwEstimateAll(o){\n  if(!mpwTracks())return;\n",
   "function mpwEstimateAll(o){\n  if(!mpwTracks())return;\n  mpqFetchAll(o);return;   // the parts ARE the chat's answer: asking it twice would cost twice\n"],
  // how the day will close: no week-wide protein note any more
  [B.lowd, "  /* (16 Dec) no week-wide note about protein: each day says it gently, under its own meals */\n"],
  // each meal's parts and the empty meals
  ["if(!it||!it.t)continue;v=it.src==='out'?null:mpwVals(it,o);\n    rows+='<div class=\"mpw-pvr\">'",
   "if(!it||!it.t)continue;v=it.src==='out'?null:mpwVals(it,o,_mpwDay,s);\n    rows+='<div class=\"mpw-pvr\">'"],
  ["'<span class=\"n\">'+(v?_t('{n} קק\"ל',{n:v.kcal})+'<small>'+esc(_t('{g} חלבון',{g:fmtGrams(Math.round(v.p))}))+'</small>':'')+'</span></div>';}\n  if(rows)h+=",
   "'<span class=\"n\">'+(v?_t('{n} קק\"ל',{n:v.kcal})+'<small>'+esc(_t('{g} חלבון',{g:fmtGrams(Math.round(v.p))}))+'</small>':'')+'</span></div>'+mpqRowsHTML(it,o,_mpwDay,s);}\n  rows+=mpqEmptyHTML(o,_mpwDay);\n  if(rows)h+="],
  // and the day: two gentle hints in place of the tips and the suggestions
  [B.tips, "  else h+=mpqHintsHTML(o,_mpwDay,dv);\n"],
  ["k=MPW_SLOTS[i];it=x[k];if(!it||!it.t||it.src==='out')continue;v=mpwVals(it,o);",
   "k=MPW_SLOTS[i];it=x[k];if(!it||!it.t||it.src==='out')continue;v=mpwVals(it,o,curDate,k);"],
  ["var d=todayStr(),o=mpwLoad(),it=(o.days[d]||{})[slot];if(!it)return;\n  var v=mpwVals(it,o),",
   "var d=todayStr(),o=mpwLoad(),it=(o.days[d]||{})[slot];if(!it)return;\n  var v=mpwVals(it,o,d,slot),"],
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
