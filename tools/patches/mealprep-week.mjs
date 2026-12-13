/* mealprep-week: the week's menu, wave 1a (13 Dec; Asaf: "כן כל המסכים סגורים ותתחיל לבנות את זה").
 * From the approved comps in design/mealprep/ (week-comp1, sheet-comp1) and the review page's screens 1, 2, 3
 * and 10: a fifth nutrition tab, "השבוע" - one day at a time, four rows, a quiet "+ add"; a sheet to fill one
 * meal (made ahead or cooked on the day, a favourite recipe, a saved product, or words); the day's planned
 * meals on יומי with one tap to log each; and once a week, on her planning day, an invitation at the top of
 * יומי. Values are shown only to someone who set her own target. The bowl is the comp's own pixels
 * (assets/mp/bowl.webp).
 * Run: node tools/patches/mealprep-week.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const CSS = `/* ── THE WEEK'S MENU (13 Dec, from design/mealprep/week-comp1.png and sheet-comp1.png) ──
   One day at a time, in the nutrition module's one material. The bowl is the
   comp's own pixels; the day discs, the rows and the sheet are the ground
   raised or pressed, and the only colour is light. */
html body.mod-nutrition .mpw{padding:8px 0 30px}
/* five tabs now: each as wide as its word, so היסטוריה is not cut to היסטו… */
html body.mod-nutrition .tabs .tab{flex:1 1 auto;padding-left:5px;padding-right:5px}
html body.mod-nutrition .mpw-days{display:flex;justify-content:space-between;gap:6px;margin:0 0 6px}
html body.mod-nutrition .mpw-d{position:relative;flex:1;max-width:48px;aspect-ratio:1;border:none;border-radius:50%;padding:0;cursor:pointer;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;font-family:inherit;color:var(--nu-muted);
  background:var(--nu-ground);box-shadow:-3px -3px 7px var(--nu-lit),3px 4px 9px var(--nu-shade-soft)}
html body.mod-nutrition .mpw-d b{font-size:14px;font-weight:800;line-height:1.1}
html body.mod-nutrition .mpw-d small{font-size:10px;font-weight:700;line-height:1.1}
html body.mod-nutrition .mpw-d.on{color:var(--nu-ink);transform:scale(1.08);box-shadow:-4px -4px 9px var(--nu-lit),5px 6px 13px var(--nu-shade)}
html body.mod-nutrition .mpw-d i{position:absolute;bottom:-9px;left:50%;width:6px;height:6px;margin-left:-3px;border-radius:50%;
  background:#f0a92e;box-shadow:0 0 6px 2px rgba(240,169,46,.55)}
html body.mod-nutrition .mpw-bowl{position:relative;display:block;width:168px;height:168px;margin:14px auto 2px}
html body.mod-nutrition .mpw-bowl::before{content:"";position:absolute;inset:0;background:var(--bowl) center/100% 100% no-repeat;
  -webkit-mask:radial-gradient(closest-side,#000 86%,transparent 100%);mask:radial-gradient(closest-side,#000 86%,transparent 100%)}
html body.mod-nutrition .mpw-dh{font-size:21px;font-weight:800;color:var(--nu-ink);letter-spacing:-.3px;margin:4px 4px 10px}
html body.mod-nutrition .mpw-card{background:var(--nu-ground);border-radius:22px;padding:4px 18px;margin:0 0 14px;
  box-shadow:-5px -5px 12px var(--nu-lit),6px 7px 15px var(--nu-shade-soft)}
html body.mod-nutrition .mpw-row{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:12px 0;border:none;
  border-top:1px solid var(--nu-shade-soft);background:none;font-family:inherit;text-align:start;color:var(--nu-ink);cursor:pointer}
html body.mod-nutrition .mpw-row:first-child{border-top:none}
html body.mod-nutrition .mpw-k{flex:none;width:68px;font-size:14px;font-weight:600;color:var(--nu-muted)}
html body.mod-nutrition .mpw-n{flex:1;min-width:0;font-size:16px;font-weight:800;line-height:1.35;overflow-wrap:anywhere}
html body.mod-nutrition .mpw-prep{flex:none;font-size:12.5px;font-weight:800;color:#7d5a14}
html body.mod-nutrition .mpw-add{flex:1;display:flex;align-items:center;gap:9px;font-size:14px;font-weight:600;color:var(--nu-muted)}
html body.mod-nutrition .mpw-add i,html body.mod-nutrition .mpw-plus{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;
  font-style:normal;font-size:18px;font-weight:700;color:var(--nu-ink);background:var(--nu-ground);
  box-shadow:-3px -3px 7px var(--nu-lit),3px 4px 9px var(--nu-shade-soft)}
html body.mod-nutrition .mpw-link{display:block;width:100%;border:none;background:none;padding:8px 4px;cursor:pointer;font-family:inherit;
  font-size:13.5px;font-weight:700;color:var(--nu-muted);text-align:center}
html body.mod-nutrition .mpw-pday{display:flex;align-items:center;justify-content:center;gap:8px;margin:2px 0 14px;font-size:13px;font-weight:600;color:var(--nu-muted)}
html body.mod-nutrition .mpw-pday select{border:none;border-radius:12px;padding:6px 10px;font-family:inherit;font-size:13px;font-weight:700;color:var(--nu-ink);
  background:var(--nu-ground);box-shadow:inset 2px 3px 6px var(--nu-shade-soft),inset -2px -2px 5px var(--nu-lit)}
html body.mod-nutrition .mpw-done{position:relative;display:block;width:100%;margin:6px 0 0;padding:15px 12px;border:none;border-radius:18px;cursor:pointer;
  font-family:inherit;font-size:18px;font-weight:800;color:var(--nu-ink);background:var(--nu-ground);
  box-shadow:-4px -4px 9px var(--nu-lit),5px 6px 13px var(--nu-shade-soft)}
html body.mod-nutrition .mpw-done::after{content:"";position:absolute;inset-inline:22%;bottom:-7px;height:3px;border-radius:3px;
  background:linear-gradient(90deg,rgba(240,169,46,0),#f0a92e,rgba(240,169,46,0));box-shadow:0 0 14px 3px rgba(240,169,46,.45)}
html body.mod-nutrition .mpw-done:active,html body.mod-nutrition .mpw-d:active,html body.mod-nutrition .mpw-plus:active{
  box-shadow:inset 2px 3px 6px var(--nu-shade),inset -2px -2px 5px var(--nu-lit)}
/* the sheet: the recipe box's own overlay and sheet, the ground inside */
html body.mod-nutrition .mpw-ov .rbx-sh{background:var(--nu-ground)}
.mpw-sh-h{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:4px 0 14px}
.mpw-sh-h b{font-size:21px;font-weight:800;color:var(--nu-ink,#4a453f);letter-spacing:-.3px}
.mpw-seg{display:flex;gap:4px;padding:4px;border-radius:18px;margin:0 0 16px;background:var(--nu-ground,#e9e7e3);
  box-shadow:inset 2px 3px 7px var(--nu-shade-soft,rgba(176,168,156,.28)),inset -2px -2px 6px var(--nu-lit,#fff)}
.mpw-seg button{position:relative;flex:1;min-height:44px;border:none;border-radius:14px;background:none;cursor:pointer;font-family:inherit;
  font-size:14.5px;font-weight:800;color:var(--nu-muted,#6d675e)}
.mpw-seg button.on{color:var(--nu-ink,#4a453f);background:var(--nu-ground,#e9e7e3);
  box-shadow:-3px -3px 7px var(--nu-lit,#fff),3px 4px 9px var(--nu-shade-soft,rgba(176,168,156,.28))}
.mpw-seg button.on::after{content:"";position:absolute;inset-inline:20%;bottom:-3px;height:2px;border-radius:2px;
  background:#f0a92e;box-shadow:0 0 10px 2px rgba(240,169,46,.5)}
.mpw-lab{font-size:13px;font-weight:700;color:var(--nu-muted,#6d675e);margin:4px 2px 10px}
.mpw-plates{display:grid;grid-template-columns:repeat(3,1fr);gap:12px 8px;margin:0 0 16px}
.mpw-plate,.mpw-prod{display:flex;flex-direction:column;align-items:center;gap:6px;border:none;background:none;padding:0;cursor:pointer;font-family:inherit;min-width:0}
.mpw-plate b,.mpw-prod b{font-size:13px;font-weight:800;color:var(--nu-ink,#4a453f);line-height:1.3;text-align:center;max-width:100%;
  overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}
.mpw-dish{position:relative;display:grid;place-items:center;width:76px;height:76px}
.mpw-dish::before{content:"";position:absolute;inset:0;background:var(--dish) center/100% 100% no-repeat;
  -webkit-mask:radial-gradient(closest-side,#000 84%,transparent 100%);mask:radial-gradient(closest-side,#000 84%,transparent 100%)}
.mpw-dish>img{position:absolute;inset:19%;width:62%!important;height:62%!important;object-fit:cover;border-radius:50%}
.mpw-well{display:grid;place-items:center;width:68px;height:68px;border-radius:18px;overflow:hidden;background:var(--nu-ground,#e9e7e3);
  box-shadow:inset 2px 3px 7px var(--nu-shade-soft,rgba(176,168,156,.28)),inset -2px -2px 6px var(--nu-lit,#fff)}
.mpw-well>img{width:100%!important;height:100%!important;object-fit:cover}
.mpw-plate.on .mpw-dish::after,.mpw-prod.on .mpw-well{box-shadow:0 7px 12px -6px rgba(240,169,46,.85)}
.mpw-plate.on .mpw-dish::after{content:"";position:absolute;inset:auto 18% 6% 18%;height:2px;border-radius:2px;background:#f0a92e}
.mpw-write{display:flex;gap:8px;align-items:center;margin:2px 0 14px}
.mpw-write input{flex:1;min-width:0;border:none;border-radius:18px;padding:14px 16px;font-family:inherit;font-size:16px;color:var(--nu-ink,#4a453f);
  background:var(--nu-ground,#e9e7e3);box-shadow:inset 2px 3px 7px var(--nu-shade-soft,rgba(176,168,156,.28)),inset -2px -2px 6px var(--nu-lit,#fff)}
.mpw-write button{flex:none;border:none;border-radius:16px;padding:13px 16px;cursor:pointer;font-family:inherit;font-size:14.5px;font-weight:800;
  color:var(--nu-ink,#4a453f);background:var(--nu-ground,#e9e7e3);box-shadow:-3px -3px 7px var(--nu-lit,#fff),3px 4px 9px var(--nu-shade-soft,rgba(176,168,156,.28))}
.mpw-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:4px 2px 6px}
.mpw-foot button{border:none;background:none;padding:8px 2px;cursor:pointer;font-family:inherit;font-size:15px;font-weight:800;color:var(--nu-ink,#4a453f)}
.mpw-foot .mpw-all{display:flex;align-items:center;gap:8px}
.mpw-foot .mpw-all i{display:block;width:20px;height:20px;border-radius:50%;background:var(--nu-ground,#e9e7e3);
  box-shadow:inset 2px 2px 5px var(--nu-shade,rgba(176,168,156,.44)),inset -2px -2px 4px var(--nu-lit,#fff)}
.mpw-foot .mpw-all.on i{background:radial-gradient(circle,#ffd27a 0,#f0a92e 45%,rgba(240,169,46,.15) 72%);box-shadow:0 0 9px 2px rgba(240,169,46,.5)}
.mpw-foot .mpw-clear{color:var(--nu-muted,#6d675e);font-weight:700}
/* on יומי: the day's menu, and the week's invitation */
html body.mod-nutrition .mpw-today,html body.mod-nutrition .mpw-nudge{background:var(--nu-ground);border-radius:22px;padding:6px 18px 8px;margin:0 0 14px;
  box-shadow:-5px -5px 12px var(--nu-lit),6px 7px 15px var(--nu-shade-soft)}
html body.mod-nutrition .mpw-th{font-size:16px;font-weight:800;color:var(--nu-ink);padding:12px 0 6px}
html body.mod-nutrition .mpw-tr{display:flex;align-items:center;gap:12px;min-height:52px;padding:8px 0;border-top:1px solid var(--nu-shade-soft)}
html body.mod-nutrition .mpw-th+.mpw-tr{border-top:none}
html body.mod-nutrition .mpw-tn{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
html body.mod-nutrition .mpw-tn b{font-size:15.5px;font-weight:800;color:var(--nu-ink);overflow-wrap:anywhere}
html body.mod-nutrition .mpw-tn small{font-size:12.5px;font-weight:600;color:var(--nu-muted)}
html body.mod-nutrition .mpw-tr.done .mpw-tn b{font-weight:600;color:var(--nu-muted)}
html body.mod-nutrition .mpw-plus{flex:none;border:none;padding:0;cursor:pointer;font-family:inherit;width:38px;height:38px}
html body.mod-nutrition .mpw-ok{flex:none;font-size:13.5px;font-weight:800;color:#7d5a14}
html body.mod-nutrition .mpw-nudge{padding:16px 18px}
html body.mod-nutrition .mpw-nudge small{display:block;font-size:12.5px;font-weight:700;color:var(--nu-muted)}
html body.mod-nutrition .mpw-nudge b{display:block;font-size:19px;font-weight:800;color:var(--nu-ink);margin:3px 0 4px;letter-spacing:-.2px}
html body.mod-nutrition .mpw-nudge p{margin:0 0 12px;font-size:14px;font-weight:600;color:var(--nu-muted);line-height:1.5}
html body.mod-nutrition .mpw-nudge div{display:flex;align-items:center;gap:14px}
html body.mod-nutrition .mpw-go{flex:1;border:none;border-radius:16px;padding:12px;cursor:pointer;font-family:inherit;font-size:15.5px;font-weight:800;
  color:var(--nu-ink);background:var(--nu-ground);box-shadow:-3px -3px 7px var(--nu-lit),3px 4px 9px var(--nu-shade-soft)}
html body.mod-nutrition .mpw-later{flex:none;border:none;background:none;padding:8px 4px;cursor:pointer;font-family:inherit;font-size:14px;font-weight:700;color:var(--nu-muted)}
`;

const JS = `/* ── THE WEEK'S MENU (meal prep, wave 1; 13 Dec, from the approved comps) ──
   One day at a time: four rows, a quiet "+ add" beside what is not written
   yet, and nothing at all for a meal she does not plan - an empty row is not
   a gap to fill. A slot holds what she chose (a recipe, a saved product, or
   her own words), whether it is made ahead, and its values when they are
   known. Values are only ever SHOWN to someone who set her own target; the
   starting target the app guesses does not count (Asaf, 13 Dec: the numbers
   are stressful to someone who does not track them).
   The slots are MEAL_KINDS keys, so a planned meal logged from יומי lands in
   the same group it was planned for. */
var MPW_KEY='meal_plan',MPW_SLOTS=['breakfast','lunch','snack','dinner'];   // i18n-exempt: stored keys
var _mpwDay='',_mpwSlot='',_mpwAll=false;
function mpwSlotName(k){return k==='breakfast'?_t('בוקר|ארוחה'):k==='lunch'?_t('צהריים|ארוחה'):k==='snack'?_t('חטיף'):_t('ערב|ארוחה');}
function mpwLoad(){
  var o=null;try{o=JSON.parse(localStorage.getItem(MPW_KEY)||'null');}catch(e){}
  if(!o||typeof o!=='object')o={};
  if(!o.days||typeof o.days!=='object')o.days={};
  if(!o.prep||typeof o.prep!=='object')o.prep={};
  if(!o.est||typeof o.est!=='object')o.est={};
  return o;
}
function mpwSave(o){
  /* a fortnight behind is kept, for "what did I plan last week"; older goes */
  var cut=dayShift(-14),k;for(k in o.days)if(k<cut)delete o.days[k];
  try{localStorage.setItem(MPW_KEY,JSON.stringify(o));}catch(e){}
}
/* the seven days from today: planning is always forward */
function mpwDays(){var a=[],i;for(i=0;i<7;i++)a.push(dayShift(i));return a;}
function mpwDate(d){return new Date(d+'T12:00:00');}
function mpwDayName(d){return d===todayStr()?_t('היום'):dfmt(mpwDate(d),{weekday:'long'});}
function mpwTracks(){return !targetsAreGuessed();}
function mpwFilled(o,d){var x=o.days[d],n=0,k;if(x)for(k in x)if(x[k]&&x[k].t)n++;return n;}
function mpwProd(id){var a=myProdLoad(),i;for(i=0;i<a.length;i++)if(a[i].id===id)return a[i];return null;}
function mpwR1(v){return Math.round((+v||0)*10)/10;}
/* the values of one portion, when they are known: a recipe's own estimate per
   serving, a saved product's label for one unit (or the package, or 100 g),
   or the estimate kept for her own words */
function mpwVals(it,o){
  if(!it)return null;
  if(it.src==='r'){var r=rbxFind(it.id),n=r&&rbxNutOf(r),s;
    if(n&&n.kcal){s=r.serves||1;return {kcal:Math.round(n.kcal/s),p:mpwR1(n.p/s),c:mpwR1(n.c/s),f:mpwR1(n.f/s)};}}
  if(it.src==='p'){var p=mpwProd(it.id),c=p&&p.per_100g,m;
    if(c&&c.kcal){m=(p.unit_g||p.package_g||100)/100;return {kcal:Math.round(c.kcal*m),p:mpwR1(c.protein*m),c:mpwR1(c.carbs*m),f:mpwR1(c.fat*m)};}}
  if(it.src==='x'){o=o||mpwLoad();var e=o.est[String(it.t).trim().toLowerCase()];if(e&&e.kcal)return e;}
  return null;
}
/* her own words get values the way the recipe box prices a recipe - the
   coach, told it was eaten - and only for someone who will see them. Kept by
   the words, so "יוגורט" written on five days is asked about once. */
function mpwEstimate(text){
  var key=String(text||'').trim().toLowerCase(),o=mpwLoad();
  if(!key||o.est[key]||!SYNC_SERVER||!mpwTracks())return;
  fetch(SYNC_SERVER+'/coach'+meterQ(),{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({day:todayStr(),lang:appLang(),units:APP_UNITS,gender:appGender()||'',
      targets:{kcal:TARGETS.kcal,p:TARGETS.p,c:TARGETS.c,f:TARGETS.f},logged:[],history:[],weights:[],my_products:myProdForCoach(),
      message:('אכלתי: '+String(text).replace(/;/g,',')).slice(0,400),uid:installId()})})   // i18n-exempt: an instruction to the server
  .then(function(x){return x.json();}).then(function(j){
    var it=j&&Array.isArray(j.items)?j.items:[],t={kcal:0,p:0,c:0,f:0};
    it.forEach(function(i){t.kcal+=+i.calories||0;t.p+=+i.protein||0;t.c+=+i.carbs||0;t.f+=+i.fat||0;});
    if(!t.kcal)return;
    var o2=mpwLoad();o2.est[key]={kcal:Math.round(t.kcal),p:mpwR1(t.p),c:mpwR1(t.c),f:mpwR1(t.f)};mpwSave(o2);
    if(curTab==='today'&&document.querySelector('.mpw-today'))render();
  },function(){});
}

/* ── THE WEEK, ONE DAY AT A TIME ── */
function renderWeekPlan(){
  var o=mpwLoad(),days=mpwDays(),x,h='',i,d,k,it;
  if(days.indexOf(_mpwDay)<0)_mpwDay=days[0];
  x=o.days[_mpwDay]||{};
  h+='<div class="mpw"><div class="mpw-days" role="tablist">';
  for(i=0;i<days.length;i++){d=days[i];
    h+='<button class="mpw-d'+(d===_mpwDay?' on':'')+'" role="tab" aria-selected="'+(d===_mpwDay)+'" aria-label="'+
       esc(dfmt(mpwDate(d),{weekday:'long',day:'numeric',month:'long'}))+'" onclick="_mpwDay=\\''+d+'\\';renderWeekPlan()">'+
       '<b>'+esc(dfmt(mpwDate(d),{weekday:'narrow'}))+'</b><small>'+esc(dfmt(mpwDate(d),{day:'numeric'}))+'</small>'+
       (mpwFilled(o,d)?'<i></i>':'')+'</button>';}
  h+='</div><span class="mpw-bowl" style="--bowl:url('+liveBase()+'assets/mp/bowl.webp)" aria-hidden="true"></span>';
  h+='<div class="mpw-dh">'+esc(mpwDayName(_mpwDay))+'</div><div class="mpw-card">';
  for(i=0;i<MPW_SLOTS.length;i++){k=MPW_SLOTS[i];it=x[k];
    h+='<button class="mpw-row" onclick="mpwOpen(\\''+k+'\\')"><span class="mpw-k">'+mpwSlotName(k)+'</span>'+
       (it&&it.t?'<b class="mpw-n">'+esc(it.t)+'</b>'+(it.prep?'<span class="mpw-prep">'+_t('מוכן מראש')+'</span>':'')
               :'<span class="mpw-add">'+_t('להוסיף')+'<i>+</i></span>')+'</button>';}
  h+='</div>';
  if(mpwFilled(o,_mpwDay))h+='<button class="mpw-link" onclick="mpwCopyDay()">'+_t('להעתיק את היום הזה לימים אחרים')+'</button>';
  var pd=o.planDay==null?0:+o.planDay,opts='';
  for(i=0;i<7;i++)opts+='<option value="'+i+'"'+(i===pd?' selected':'')+'>'+esc(dfmt(new Date(2024,0,7+i,12),{weekday:'long'}))+'</option>';
  h+='<label class="mpw-pday">'+_t('יום התכנון')+'<select onchange="mpwPlanDay(this.value)">'+opts+'</select></label>';
  h+='<button class="mpw-done" onclick="mpwDone()">'+_t('סיימתי')+'</button></div>';
  document.getElementById('content').innerHTML=h;
}
function mpwPlanDay(v){var o=mpwLoad();o.planDay=Math.max(0,Math.min(6,parseInt(v,10)||0));mpwSave(o);}
/* the same day, everywhere it is still empty: someone who eats the same thing
   every day writes it once. A day already written is never overwritten. */
function mpwCopyDay(){
  var o=mpwLoad(),src=o.days[_mpwDay]||{},days=mpwDays(),i,k,hit=0;
  for(i=0;i<days.length;i++){if(days[i]===_mpwDay)continue;
    for(k in src){if(!src[k]||!src[k].t)continue;o.days[days[i]]=o.days[days[i]]||{};
      if(!o.days[days[i]][k]){o.days[days[i]][k]=JSON.parse(JSON.stringify(src[k]));hit++;}}}
  mpwSave(o);renderWeekPlan();
  showToast(hit?_t('הועתק לימים שהיו ריקים'):_t('כל הימים כבר מלאים'));
}
function mpwDone(){
  showToast(_t('התפריט נשמר'));
  switchTab('today');
}

/* ── ONE MEAL: the sheet ── */
function mpwOpen(slot){_mpwSlot=slot;_mpwAll=false;mpwSheet();}
function mpwSheet(){
  var o=mpwLoad(),it=(o.days[_mpwDay]||{})[_mpwSlot],prep=it?!!it.prep:!!o.prep[_mpwSlot],h='',i,r,p;
  h+='<div class="mpw-sh-h"><b>'+esc(_t('{meal}, {day}',{meal:mpwSlotName(_mpwSlot),day:mpwDayName(_mpwDay)}))+'</b>'+
     '<button class="rbx-x" onclick="mpwClose()" aria-label="'+esc(_t('סגור'))+'">'+RCP_I.x+'</button></div>';
  h+='<div class="mpw-seg" role="radiogroup">'+
     '<button role="radio" aria-checked="'+!prep+'" class="'+(prep?'':'on')+'" onclick="mpwPrep(0)">'+_t('מבשלים ביום')+'</button>'+
     '<button role="radio" aria-checked="'+prep+'" class="'+(prep?'on':'')+'" onclick="mpwPrep(1)">'+_t('מכינים מראש')+'</button></div>';
  /* favourites first; with fewer than three, the newest of the rest follow
     under their own name, so a favourite is never a label on something else */
  var all=loadRecipes().filter(function(q){return q&&q.title;}),fav=all.filter(function(q){return q.fav;}),
      rest=all.filter(function(q){return !q.fav;}).sort(function(a,b){return (b.created||0)-(a.created||0);});
  function plates(list){var s='<div class="mpw-plates">';
    for(i=0;i<list.length;i++){r=list[i];
      s+='<button class="mpw-plate'+(it&&it.src==='r'&&it.id===r.id?' on':'')+'" onclick="mpwPick(\\'r\\',\\''+r.id+'\\')">'+
         '<span class="mpw-dish" style="--dish:url('+liveBase()+'assets/ppl/dish-s.webp)">'+(r.photo?photoImg(r.photo,'alt=""'):'')+'</span>'+
         '<b>'+esc(r.title)+'</b></button>';}
    return s+'</div>';}
  if(fav.length)h+='<div class="mpw-lab">'+_t('מועדפים')+'</div>'+plates(fav.slice(0,6));
  if(fav.length<3&&rest.length)h+='<div class="mpw-lab">'+_t('מהמתכונים שלך')+'</div>'+plates(rest.slice(0,fav.length?3:6));
  var prods=myProdLoad().slice(0,6);
  if(prods.length){h+='<div class="mpw-lab">'+_t('מוצרים ששמרת')+'</div><div class="mpw-plates">';
    for(i=0;i<prods.length;i++){p=prods[i];
      h+='<button class="mpw-prod'+(it&&it.src==='p'&&it.id===p.id?' on':'')+'" onclick="mpwPick(\\'p\\',\\''+p.id+'\\')">'+
         '<span class="mpw-well">'+(p.photo?photoImg(p.photo,'alt=""'):'')+'</span><b>'+esc(p.name)+'</b></button>';}
    h+='</div>';}
  h+='<div class="mpw-write"><input id="mpw-in" type="text" enterkeyhint="done" value="'+(it&&it.src==='x'?esc(it.t):'')+
     '" placeholder="'+esc(_t('או לכתוב מה אוכלים'))+'" onkeydown="if(event.key===\\'Enter\\')mpwWrite()">'+
     '<button onclick="mpwWrite()">'+_t('שמור')+'</button></div>';
  h+='<div class="mpw-foot"><button class="mpw-all'+(_mpwAll?' on':'')+'" aria-pressed="'+_mpwAll+'" onclick="_mpwAll=!_mpwAll;mpwSheet()"><i></i>'+_t('לכל השבוע')+'</button>'+
     (it?'<button class="mpw-clear" onclick="mpwClear()">'+_t('להסיר')+'</button>':'')+'</div>';
  var ov=document.getElementById('mpw-ov');
  if(!ov){ov=document.createElement('div');ov.id='mpw-ov';ov.className='rbx-ov mpw-ov';
    ov.onclick=function(e){if(e.target===ov)mpwClose();};
    ov.innerHTML='<div class="rbx-sh" role="dialog" aria-modal="true"></div>';
    document.body.appendChild(ov);document.body.style.overflow='hidden';}
  ov.firstChild.innerHTML=h;hydratePhotos(ov);
}
function mpwClose(){var ov=document.getElementById('mpw-ov');if(ov)ov.remove();document.body.style.overflow='';}
/* the days a choice is written into: this one, or all seven */
function mpwTargets(){return _mpwAll?mpwDays():[_mpwDay];}
function mpwPut(item){
  var o=mpwLoad(),ds=mpwTargets(),i;
  for(i=0;i<ds.length;i++){o.days[ds[i]]=o.days[ds[i]]||{};o.days[ds[i]][_mpwSlot]=JSON.parse(JSON.stringify(item));}
  o.prep[_mpwSlot]=item.prep?1:0;mpwSave(o);
  if(item.src==='x')mpwEstimate(item.t);
  mpwClose();renderWeekPlan();
}
function mpwPrepNow(){var o=mpwLoad(),it=(o.days[_mpwDay]||{})[_mpwSlot];return it?!!it.prep:!!o.prep[_mpwSlot];}
function mpwPick(src,id){
  var name='';
  if(src==='r'){var r=rbxFind(id);if(!r)return;name=r.title;}
  else{var p=mpwProd(id);if(!p)return;name=p.name;}
  mpwPut({t:name,src:src,id:id,prep:mpwPrepNow()?1:0});
}
function mpwWrite(){
  var el=document.getElementById('mpw-in'),v=el?el.value.trim():'';
  if(!v)return;
  mpwPut({t:v.slice(0,120),src:'x',prep:mpwPrepNow()?1:0});
}
/* the choice is remembered per meal: someone who always cooks dinner fresh
   does not choose again */
function mpwPrep(v){
  var o=mpwLoad(),ds=mpwTargets(),i,it;
  for(i=0;i<ds.length;i++){it=(o.days[ds[i]]||{})[_mpwSlot];if(it)it.prep=v?1:0;}
  o.prep[_mpwSlot]=v?1:0;mpwSave(o);mpwSheet();
}
function mpwClear(){
  var o=mpwLoad(),ds=mpwTargets(),i;
  for(i=0;i<ds.length;i++)if(o.days[ds[i]])delete o.days[ds[i]][_mpwSlot];
  mpwSave(o);mpwClose();renderWeekPlan();
}

/* ── ON יומי: what she planned for today, one tap each ──
   The same screen she already likes, with one card added for someone who has
   a menu. A meal logged from here stays in the list marked, so what is left
   is plain; eating something else is logged the usual way below, and the
   planned one simply stays. */
function mpwTodayHTML(){
  if(curDate!==todayStr())return '';
  var o=mpwLoad(),x=o.days[curDate],i,k,it,v,rows='',done,tr=mpwTracks();
  if(!x)return '';
  var dd=loadDay(curDate);done={};for(i=0;i<MPW_SLOTS.length;i++)done[MPW_SLOTS[i]]=mpwIsDone(dd,MPW_SLOTS[i]);
  for(i=0;i<MPW_SLOTS.length;i++){k=MPW_SLOTS[i];it=x[k];if(!it||!it.t)continue;v=mpwVals(it,o);
    rows+='<div class="mpw-tr'+(done[k]?' done':'')+'"><span class="mpw-tn"><b>'+esc(it.t)+'</b>'+
      (tr&&v?'<small>'+_t('{n} קק"ל',{n:v.kcal})+'</small>':'')+'</span>'+
      (done[k]?'<span class="mpw-ok">'+_t('נוסף')+'</span>'
              :'<button class="mpw-plus" onclick="mpwLog(\\''+k+'\\')" aria-label="'+esc(_t('להוסיף ליומן: {x}',{x:it.t}))+'">+</button>')+'</div>';}
  return rows?'<div class="mpw-today"><div class="mpw-th">'+_t('מהתפריט שלך, להיום')+'</div>'+rows+'</div>':'';
}
function mpwLog(slot){
  var d=todayStr(),o=mpwLoad(),it=(o.days[d]||{})[slot];if(!it)return;
  var v=mpwVals(it,o),day=loadDay(d);day.mpDone=day.mpDone||{};
  if(v){
    var id=Date.now();
    day.meals.push({id:id,src:'plan',name:it.t,kcal:v.kcal,p:v.p,c:v.c,f:v.f,kind:slot,time:fmtTime(),at:Date.now()});
    day.mpDone[slot]=id;saveDay(d,day);render();
    return;
  }
  /* no values yet: said to the coach as eaten, the way she would type it, so
     her saved products' exact values are used and the meal is priced */
  var el=document.getElementById('co-in');
  if(!el){showToast(_t('לא הצלחתי להוסיף. אפשר לכתוב את זה בשורה למטה.'));return;}
  day.mpDone[slot]='coach';saveDay(d,day);
  _coachKind=slot;el.value=_t('אכלתי {x}',{x:it.t});coachSend();
  var row=document.querySelector('.mpw-plus[onclick*="'+slot+'"]');
  if(row)row.outerHTML='<span class="mpw-ok">'+_t('נוסף')+'</span>';
}
/* added: logged from here and still in the log. One deleted from the log
   returns to +. The coach's own entry is not tracked by id, so it stays. */
function mpwIsDone(day,slot){
  var v=day.mpDone&&day.mpDone[slot],i;if(!v)return false;if(v==='coach')return true;
  for(i=0;i<day.meals.length;i++)if(day.meals[i].id===v)return true;
  return false;
}
/* once a week, on the day she plans: an invitation at the top of יומי. "לא
   השבוע" hides it until next week; a week already mostly written is not
   asked about. */
function mpwNudgeHTML(){
  if(curDate!==todayStr())return '';
  var o=mpwLoad(),pd=o.planDay==null?0:+o.planDay,days=mpwDays(),n=0,i;
  if(appNow().getDay()!==pd||o.skip===curDate)return '';
  for(i=0;i<days.length;i++)n+=mpwFilled(o,days[i]);
  if(n>=7)return '';
  return '<div class="mpw-nudge"><small>'+_t('{day}, יום התכנון שלך',{day:dfmt(mpwDate(curDate),{weekday:'long'})})+'</small>'+
    '<b>'+_t('נתכנן את האוכל של השבוע?')+'</b>'+
    '<p>'+(mpwTracks()?_t('ממלאים את השבוע, ומקבלים את הערכים מראש ורשימת קניות.'):_t('ממלאים את השבוע, ומקבלים רשימת קניות.'))+'</p>'+
    '<div><button class="mpw-go" onclick="switchTab(\\'week\\')">'+_t('בוא נתחיל')+'</button>'+
    '<button class="mpw-later" onclick="mpwSkip()">'+_t('לא השבוע')+'</button></div></div>';
}
function mpwSkip(){var o=mpwLoad();o.skip=todayStr();mpwSave(o);render();}
`;

const PAIRS = [
  ['        <button class="tab on" id="tab-today" data-t="יומי" onclick="switchTab(\'today\')">יומי</button>\n',
   '        <button class="tab on" id="tab-today" data-t="יומי" onclick="switchTab(\'today\')">יומי</button>\n        <button class="tab" id="tab-week" data-t="השבוע" onclick="switchTab(\'week\')">השבוע</button>\n'],
  ["  var onProfile=curTab==='profile';\n  if(de)de.textContent=(!onProfile&&curDate===todayStr())?''+_t('היום')+'':'';\n  if(te)te.textContent=onProfile?''+_t('פרטים אישיים')+'':fmtDate(curDate);\n  var pv=document.getElementById('btnPrev'),nx=document.getElementById('btnNext');\n  if(pv)pv.style.visibility=onProfile?'hidden':'';\n  if(nx)nx.style.visibility=onProfile?'hidden':'';\n  ['today','history','recipes','profile']",
   "  var onProfile=curTab==='profile',onWeek=curTab==='week';\n  if(de)de.textContent=onWeek?_t('השבוע שלך'):(!onProfile&&curDate===todayStr())?''+_t('היום')+'':'';\n  if(te)te.textContent=onProfile?''+_t('פרטים אישיים')+'':onWeek?_t('יום אחד בכל פעם'):fmtDate(curDate);\n  var pv=document.getElementById('btnPrev'),nx=document.getElementById('btnNext');\n  if(pv)pv.style.visibility=(onProfile||onWeek)?'hidden':'';\n  if(nx)nx.style.visibility=(onProfile||onWeek)?'hidden':'';\n  ['today','week','history','recipes','profile']"],
  ["  if(curTab==='today')renderToday();else if(curTab==='history')renderHistory();",
   "  if(curTab==='today')renderToday();else if(curTab==='week')renderWeekPlan();else if(curTab==='history')renderHistory();"],
  ["  _c.innerHTML=fqCardHTML()+nqAdjCardHTML()+macroHTML+pillsHTML+",
   "  _c.innerHTML=mpwNudgeHTML()+fqCardHTML()+nqAdjCardHTML()+macroHTML+pillsHTML+mpwTodayHTML()+"],
  ['function renderToday(){\n  if(interviewStep>=0){renderInterview();return;}\n',
   JS + 'function renderToday(){\n  if(interviewStep>=0){renderInterview();return;}\n'],
  ['/* ── MY PEOPLE IN PORCELAIN (13 Dec) ──\n',
   CSS + '/* ── MY PEOPLE IN PORCELAIN (13 Dec) ──\n'],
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
