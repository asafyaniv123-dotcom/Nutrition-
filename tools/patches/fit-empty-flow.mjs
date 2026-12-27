/* fit-empty-flow: the way from "empty workout" to the first logged set (27 Dec; Asaf, four screenshots of stable:
 * "no reason that not all the buttons are on the screen", "the pick button is not in the app's design", "I got a
 * needless screen that helps with nothing", "I don't see where I can add another exercise").
 *  - an exercise's page: the search box steps aside, the name leads, and every button waits in a dock at the
 *    bottom, on the screen from the first moment. The button that picks is porcelain like the rest of fitness;
 *    adding to a workout it says so ("הוסף לאימון"). The small print moved under the movement;
 *  - the weight / reps / sets form after picking is gone: the set screen asks for the first two anyway, and
 *    opens on last time. The number of sets is one tap on "set 1 of 3";
 *  - the set screen is one screen, as in the approved comp (set-comp3): no app header over it, and "log set",
 *    back / next / finish stay in a dock. The exercises are a strip again with a + at its end (step 2 of 28 Nov
 *    had put both behind "exercise 1 of 6"), and on the last exercise "add an exercise" is a button in words;
 *  - in the picker the chosen kind ("all 444") was white on porcelain; it is pressed in now, in ink.
 * Languages: node tools/add-keys-empty-flow.mjs. Walk: L-s1-tools/app-walks/empty-flow-walk.cjs
 * Run: node tools/patches/fit-empty-flow.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const R = String.raw;

const PAIRS = [
  // ── the exercise's page ──
  [R`-webkit-overflow-scrolling:touch;padding-bottom:calc(18px + env(safe-area-inset-bottom))}
.ex-hd{`, R`-webkit-overflow-scrolling:touch;margin:0 -14px;padding:0 14px calc(18px + env(safe-area-inset-bottom))}
/* one exercise open: its own name and its own × lead, so the picker's title and search box step aside */
.ex-sheet.one>.ex-hd,.ex-sheet.one>.ex-q{display:none}
.ex-hd{`],
  [R`.xd-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:2px}
.xd-name{font-size:16px;font-weight:800;color:var(--ink)}
.xd-back{border:none;background:none;font-size:11.5px;font-weight:700;color:var(--muted);cursor:pointer;font-family:inherit;padding:2px 0}
.xd-meta{font-size:10.5px;color:var(--muted);margin-bottom:14px}`,
   R`.xd-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:4px}
.xd-name{font-size:20px;line-height:1.2;font-weight:800;color:var(--ink);unicode-bidi:plaintext;text-align:start}
.xd-back{border:none;background:none;font-size:13px;font-weight:700;color:var(--muted);cursor:pointer;font-family:inherit;padding:8px 0}
.xd-meta{font-size:12px;color:var(--muted);margin:3px 0 8px}
.xd-more{font-size:12px;line-height:1.6;color:var(--muted);margin:2px 0 6px}
/* every button of the page, always on the screen; sticky against #ex-body the way .ex-foot is */
.xd-dock{position:sticky;bottom:calc(-18px - env(safe-area-inset-bottom));z-index:2;margin:0 -14px calc(-18px - env(safe-area-inset-bottom));
  padding:10px 14px calc(14px + env(safe-area-inset-bottom));background:var(--panel);display:flex;flex-direction:column;gap:12px}
.xd-two{display:flex;gap:12px}
.xd-two>button{flex:1 1 0;min-width:0;min-height:48px;margin:0;padding:8px 10px;font-size:13.5px}
.xd-two .fx-h{font-size:13.5px;letter-spacing:0;color:var(--ink)}
.xd-two .fx-bulb{font-size:18px}`],
  [R`.xd-pick{width:100%;margin-top:18px;border:none;border-radius:14px;padding:14px;background:var(--cta-fill);color:var(--white);font-size:13.5px;`,
   R`.xd-pick{width:100%;min-height:54px;border:none;border-radius:16px;padding:12px;background:var(--cta-fill);color:var(--white);font-size:17px;`],
  [R`.ex-tile-lv{font-size:11px;font-weight:700;color:var(--muted);padding-inline:2px;margin-top:-3px}
.xd-fam{margin-top:-10px}
.xd-fam+.xd-meta{margin-top:-10px}
`, R`.ex-tile-lv{font-size:11px;font-weight:700;color:var(--muted);padding-inline:2px;margin-top:-3px}
`],
  [R`.xd-demo{position:relative;width:100%;max-width:340px;aspect-ratio:1/1;margin:6px auto 12px;`,
   R`.ex-sheet.one .xd-demo{max-width:min(340px,calc(88dvh - 310px - env(safe-area-inset-bottom)))}
.xd-demo{position:relative;width:100%;max-width:340px;aspect-ratio:1/1;margin:6px auto 12px;`],
  [R`html body.mod-fitness .fw-rb.go,html body.mod-fitness .fw-add,html body.mod-fitness .tm-start,html body.mod-fitness .ex-go{`,
   R`html body.mod-fitness .fw-rb.go,html body.mod-fitness .fw-add,html body.mod-fitness .tm-start,html body.mod-fitness .ex-go,
html body.mod-fitness .xd-pick,html body.mod-fitness .fw2-nx{`],
  [R`html body.mod-fitness .gn-m:not(.on),html body.mod-fitness .gn-e:not(.on){`,
   R`/* the kind being shown ("all"), pressed in like every other choice here: it was white on porcelain */
html body.mod-fitness .ex-chips .ex-chip.on{background:var(--nu-ground);color:var(--nu-ink);
  box-shadow:inset 2px 3px 6px var(--nu-shade),inset -2px -2px 5px var(--nu-lit)}
html body.mod-fitness .ex-chips .ex-chip.on b{color:var(--nu-muted)}
html body.mod-fitness .gn-m:not(.on),html body.mod-fitness .gn-e:not(.on){`],
  [R`  var el=document.getElementById('ex-body');
  if(!el)return;
  if(_exState!=='ready')`, R`  var el=document.getElementById('ex-body');
  if(!el)return;
  el.parentNode.classList.toggle('one',!!_exDetail&&_exState==='ready');
  if(_exState!=='ready')`],
  [R`  h+='<div class="xd-hd"><button class="xd-back" onclick="exDetailClose()">&#8249; '+_t('לרשימה')+'</button>'+
     '<span class="xd-name">'+esc(exTitle(e))+'</span></div>';
  h+='<div class="xd-meta">'+esc(e.m.map(_t).join(' · '))+' &middot; '+esc(e.q.map(_t).join(', '))+
     (e.en?' &middot; <span class="xd-en">'+esc(e.en)+'</span>':'')+'</div>';
  if(e.f||e.lv||exPattern(e))h+='<div class="xd-meta xd-fam">'+esc([e.f?exFamTitle(e.f):'',exPatternLabel(exPattern(e)),e.lv?exLevelLabel(e.lv):''].filter(Boolean).join(' · '))+'</div>';
  if(e.m2&&e.m2.length)h+='<div class="xd-meta">'+esc(_t('שרירים משניים: {list}',{list:e.m2.map(_t).join(' · ')}))+'</div>';
`, R`  h+='<div class="xd-hd"><button class="xd-back" onclick="exDetailClose()">&#8249; '+_t('לרשימה')+'</button>'+
     '<button class="ex-x" onclick="exClose()" aria-label="'+esc(_t('סגור'))+'">&times;</button></div>'+
     '<div class="xd-name">'+esc(exTitle(e))+'</div>';
  h+='<div class="xd-meta">'+esc(e.m.map(_t).join(' · '))+' &middot; '+esc(e.q.map(_t).join(', '))+'</div>';
`],
  [R`  } else if(!st){
    h+='<div class="xd-none">'+_t('עוד לא רשמת את התרגיל הזה. אחרי האימון הראשון יופיע כאן איפה אתה עומד.')+'</div>';
  } else {
    h+='<div class="xd-now">';`, R`  } else if(st){
    h+='<div class="xd-now">';`],
  [R`  if(how.s&&how.s.length)h+=exHowBoxHTML('exDetailHow()');
  else h+='<div class="xd-none small">'+_t('ההסבר לתרגיל הזה עוד לא נכתב.')+'</div>';
  /* and beside it, the same exercise on the clock - as a stretch has its hold */
  if(!e.st&&exHasDemo(e))h+='<button class="tm-go xd-hold" onclick="gtOne(\''+e.id+'\')">'+_t('תרגול על זמן')+'</button>';

  if(_exPick)h+='<button class="xd-pick" onclick="exDetailChoose()">'+_t('בחר את התרגיל הזה')+'</button>';
  return h+'</div>';`, R`  var two='',dock;
  if(how.s&&how.s.length)two+=exHowBoxHTML('exDetailHow()');
  else h+='<div class="xd-none small">'+_t('ההסבר לתרגיל הזה עוד לא נכתב.')+'</div>';
  /* and beside it, the same exercise on the clock - as a stretch has its hold */
  if(e.st)two+='<button class="tm-go" onclick="stStart(\''+e.id+'\')">'+_t('טיימר החזקה')+'</button>';
  else if(exHasDemo(e))two+='<button class="tm-go" onclick="gtOne(\''+e.id+'\')">'+_t('תרגול על זמן')+'</button>';
  /* the small print, last: what it is called in English, its family, its level, what else it works */
  h+='<div class="xd-more"><div>'+esc([e.f?exFamTitle(e.f):'',exPatternLabel(exPattern(e)),e.lv?exLevelLabel(e.lv):''].filter(Boolean).join(' · '))+'</div>'+
    (e.m2&&e.m2.length?'<div>'+esc(_t('שרירים משניים: {list}',{list:e.m2.map(_t).join(' · ')}))+'</div>':'')+
    (e.en&&e.en!==exTitle(e)?'<div class="xd-en">'+esc(e.en)+'</div>':'')+'</div>';
  dock=(two?'<div class="xd-two">'+two+'</div>':'')+
    (_exPick?'<button class="xd-pick" onclick="exDetailChoose()">'+(_exPickAdd?_t('הוסף לאימון'):_t('בחר את התרגיל הזה'))+'</button>':'');
  return h+(dock?'<div class="xd-dock">'+dock+'</div>':'')+'</div>';`],
  [R`      :_t('החזקה של {n} שניות. נשימה איטית ועמוקה, ובכל נשיפה הגוף שוקע עוד קצת. מתיחה נעימה, לא כאב.',{n:ST_HOLD}))+'</div>'+
    '<button class="tm-go xd-hold" onclick="stStart(\''+e.id+'\')">'+_t('טיימר החזקה')+'</button>';`,
   R`      :_t('החזקה של {n} שניות. נשימה איטית ועמוקה, ובכל נשיפה הגוף שוקע עוד קצת. מתיחה נעימה, לא כאב.',{n:ST_HOLD}))+'</div>';`],
  [R`.xd-say.st{background:rgba(111,190,180,.14);color:#2f6f66}
.xd-hold{width:100%;margin:0 0 14px}
`, R`.xd-say.st{background:rgba(111,190,180,.14);color:#2f6f66}
`],
  [R`/* on an exercise's page the door is a full-width row under the movement */
.xd-howb{flex-direction:row;width:100%;min-height:0;padding:13px 16px;margin:2px 0 14px}`,
   R`/* on an exercise's page the door is half a row of the dock */
.xd-howb{flex-direction:row}`],
  [R`function exPickInto(fn){_exPick=fn;exOpen();}`,
   R`/* add: the pick goes into the open workout, and the button says that rather than "pick" */
var _exPickAdd=false;
function exPickInto(fn,add){_exPick=fn;_exPickAdd=!!add;exOpen();}`],

  /* the list was scrolled, and its page opened as far down */
  [R`  if(b)b.scrollIntoView({block:'start'});
  var sh=document.querySelector('.ex-sheet');`, R`  if(b){b.scrollIntoView({block:'start'});b.scrollTop=0;}
  var sh=document.querySelector('.ex-sheet');`],

  // ── straight into the workout ──
  [R`/* ── ADDING ONE, WITH WHAT YOU MEAN TO LIFT ──
   The name, then three boxes holding what you did on this lift last time. The
   ordinary case is two taps and nothing typed; the boxes are there for the
   day it is not the ordinary case. */
var _addEx=null;
function workoutAddExercise(){
  exPickInto(function(name){
    if(!_fitWorkout)return;
    var prev=exLastTime(name),first=prev&&prev.sets&&prev.sets[0];
    _addEx={name:name,
            w:first&&first.weight>0?first.weight:'',
            r:first&&first.reps>0?first.reps:'',
            sets:prev&&prev.sets?Math.min(8,Math.max(1,prev.sets.length)):3,
            ago:prev&&prev.date?agoText(new Date(prev.date).getTime()):''};
    renderFitness();
  });
}
function addExCancel(){_addEx=null;renderFitness();}
function addExGo(){
  if(!_fitWorkout||!_addEx)return;
  var g=function(id){var el=document.getElementById(id);return el?parseFloat(el.value):NaN;};
  /* The boxes hold DISPLAY units and everything stored is kilograms - the same
     bridge every other weight box in this app crosses. A blank box arrives as
     NaN, and fromDisplayWeight turns that into 0, which fails the test below
     and leaves no plan at all: skipping is still the old behaviour exactly. */
  var w=fromDisplayWeight(g('addex-w')),r=g('addex-r'),n=g('addex-s');
  var sets=(isFinite(n)&&n>0&&n<=20)?Math.round(n):3;
  var reps=(isFinite(r)&&r>0&&r<=200)?Math.round(r):10;
  var ex={name:_addEx.name,targetSets:sets,targetReps:reps,plan:[],sets:[],warm:[],ss:null};
  /* THE PLAN, NOT A SET. Nothing is logged here - this is what the boxes will
     open holding, and exPrefill already prefers a plan row on the first set.
     Writing a set would put work in the log that nobody has done. */
  if(isFinite(w)&&w>0)ex.plan=[{w:w,r:reps}];
  _fitWorkout.exercises.push(ex);
  _fitWorkout.currentEx=_fitWorkout.exercises.length-1;
  _fitPinned=true;
  _addEx=null;
  renderFitness();
}
function addExHTML(){
  if(!_addEx)return '';
  var a=_addEx;
  return '<div class="ax-ov" onclick="if(event.target===this)addExCancel()"><div class="ax">'+
    '<div class="ax-t">'+esc(exLabel(a.name))+'</div>'+
    (a.ago?'<div class="ax-s">'+_t('בפעם שעברה')+' \u00b7 '+esc(a.ago)+'</div>':'')+
    '<div class="ax-row">'+
      '<label>'+_t('משקל')+' ('+weightUnit()+')<input id="addex-w" type="number" inputmode="decimal" step="0.5" value="'+(a.w===''?'':edWeightVal(a.w))+'"></label>'+
      '<label>'+_t('חזרות')+'<input id="addex-r" type="number" inputmode="numeric" value="'+a.r+'"></label>'+
      '<label>'+_t('סטים')+'<input id="addex-s" type="number" inputmode="numeric" value="'+a.sets+'"></label>'+
    '</div>'+
    '<div class="ax-row2">'+
      '<button class="ax-go" onclick="addExGo()">'+_t('הוסף')+'</button>'+
      '<button class="ax-x" onclick="addExCancel()">'+_t('ביטול')+'</button>'+
    '</div></div></div>';
}`, R`/* ── ADDING ONE ──
   Picked is added: no form in between (Asaf, 27 Dec: "a needless screen that helps with nothing"). The set
   screen opens on last time's weight and reps by itself (exPrefill), and the sets are as many as last time. */
function workoutAddExercise(){
  exPickInto(function(name){
    if(!_fitWorkout)return;
    var prev=exLastTime(name),first=prev&&prev.sets&&prev.sets[0];
    _fitWorkout.exercises.push({name:name,
      targetSets:prev&&prev.sets?Math.min(8,Math.max(1,prev.sets.length)):3,
      targetReps:first&&first.reps>0?first.reps:10,plan:[],sets:[],warm:[],ss:null});
    _fitWorkout.currentEx=_fitWorkout.exercises.length-1;
    _fitPinned=true;
    /* what was typed or rated for the exercise she was on is not this one's */
    fitTypedClear();_fitRpe=null;_fitWarm=false;
    renderFitness();window.scrollTo(0,0);
  },true);
}`],
  [R`      '<button onclick="fitwClear();_fitView=&quot;home&quot;;renderFitness()" style="width:100%;background:none;border:none;padding:8px 0 0;font-size:11.5px;font-weight:700;font-family:inherit;cursor:pointer;color:var(--muted)">'+_t('ביטול')+'</button>'+
      /* the form that asks for the first exercise's numbers - without it the
         picker closes onto nothing and the workout stays empty for ever */
      '</div></div>'+addExHTML();`, R`      '<button onclick="fitwClear();_fitView=&quot;home&quot;;renderFitness()" style="width:100%;background:none;border:none;padding:8px 0 0;font-size:11.5px;font-weight:700;font-family:inherit;cursor:pointer;color:var(--muted)">'+_t('ביטול')+'</button>'+
      '</div></div>';`],
  [R`  background:linear-gradient(135deg,var(--green-500),var(--green-700))}
.ax-ov{position:fixed;inset:0;z-index:410;background:rgba(74,67,64,.62);
  display:flex;align-items:center;justify-content:center;padding:20px}
.ax{width:100%;max-width:330px;background:var(--card);border-radius:20px;padding:16px;
  box-shadow:0 18px 44px -18px rgba(60,54,50,.5)}
.ax-t{font-size:15px;font-weight:800;color:var(--ink);margin-bottom:2px}
.ax-s{font-size:10.5px;color:var(--muted);margin-bottom:12px}
.ax-row{display:flex;gap:8px;margin-bottom:12px}
.ax-row label{flex:1;display:flex;flex-direction:column;gap:4px;
  font-size:9.5px;font-weight:700;color:var(--muted)}
.ax-row input{width:100%;padding:10px;border-radius:11px;border:1px solid rgba(140,133,125,.28);
  font-size:16px;font-weight:800;font-family:inherit;background:var(--surface);color:var(--ink);
  text-align:center;font-variant-numeric:tabular-nums;direction:ltr}
.ax-row2{display:flex;gap:7px}
.ax-go{flex:1;border:none;border-radius:12px;padding:12px;font-family:inherit;font-size:13px;
  font-weight:800;cursor:pointer;color:var(--white);
  background:var(--cta-fill)}
.ax-x{border:none;border-radius:12px;padding:12px 16px;font-family:inherit;font-size:12px;
  font-weight:700;cursor:pointer;background:var(--surface);color:var(--muted)}
`, R`  background:linear-gradient(135deg,var(--green-500),var(--green-700))}
`],

  // ── the set screen ──
  [R`body:has(#content .fw2) .tabbar{display:none}
`, R`body:has(#content .fw2) .tabbar{display:none}
/* and no app header over it: the workout has its own × and its own title, and the 100px are what "log set" needed (27 Dec) */
html body[class]:has(#content .fw2) .hdr{display:none}
body:has(#content .fw2) .app{padding-bottom:0}
body:has(#content .fw2) #content{padding-top:calc(10px + env(safe-area-inset-top));padding-bottom:0}
`],
  [R`.fw2-nav{display:flex;gap:8px;margin-top:12px}
.fw2-bk{flex:0 0 auto;border:none;background:none;padding:12px 14px;font:inherit;font-size:13px;font-weight:700;color:var(--muted);cursor:pointer}
.fw2-nx{flex:1;border:none;border-radius:14px;padding:12px;font:inherit;font-size:13.5px;font-weight:800;background:var(--surface);color:var(--ink);cursor:pointer}
.fw2-nx.fw2-fin{background:var(--cta-fill);color:var(--white)}
`, R`/* the exercises of this workout, and the + that adds one: the + stays put while the names scroll */
.fw2-ex{display:flex;align-items:center;gap:10px;margin-bottom:8px}
.fw2-ex .fx-tabs{flex:1;min-width:0;margin:0;padding:4px 4px 8px}
.fw2-ex .fx-tab{max-width:46vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fw2-plus{flex:none;width:40px;height:40px;border:none;border-radius:50%;background:var(--card);box-shadow:-3px -3px 7px var(--nu-lit),4px 5px 10px var(--nu-shade-soft);font:inherit;font-size:22px;font-weight:700;line-height:1;color:var(--ink);cursor:pointer;padding:0}
/* a first time has no last time to stand beside, so its sets lie in one row: 1 2 3 4 */
.fw2 .fx-rows.row{grid-template-columns:none;grid-template-rows:auto auto;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)}
.fw2 .fx-rows.row .fx-rh{display:none}
.fw2 .fx-rows.row .fx-sc::before{display:none}
/* what is pressed on every set stays on the screen; the rest scrolls behind it */
.fw2{display:flex;flex-direction:column;min-height:calc(100dvh - 10px - env(safe-area-inset-top))}
.fw2-dock{position:sticky;bottom:0;z-index:5;margin:auto -14px 0;padding:10px 14px calc(12px + env(safe-area-inset-bottom));
  background:linear-gradient(to top,var(--nu-ground,#e9e7e3) 86%,transparent)}
.fw2-dock .fw2-log{margin:0;font-family:inherit;min-height:54px;font-size:17px;border-radius:16px}
.fw2-nav{display:flex;gap:10px;margin-top:10px}
.fw2-bk{flex:0 0 auto;border:none;background:none;padding:12px 10px;font:inherit;font-size:13px;font-weight:700;color:var(--muted);cursor:pointer}
.fw2-nx{flex:1;min-width:0;border:none;border-radius:14px;padding:12px 8px;font:inherit;font-size:13.5px;font-weight:800;background:var(--surface);color:var(--ink);cursor:pointer}
`],
  [R`.fw2-hd .fw2-fig{flex:none;width:min(44%,200px);`, R`.fw2-hd .fw2-fig{flex:none;align-self:flex-start;width:min(37%,17dvh);`],
  [R`.fw2-hd .fx-exname{font-size:clamp(24px,7.4vw,31px);line-height:1.1}`, R`.fw2-hd .fx-exname{font-size:clamp(21px,6.4vw,27px);line-height:1.12}
.fw2-row{display:flex;align-items:center;gap:12px;margin-top:auto}`],
  [R`.fw2-hd .fw2-more{margin-top:auto}
.fw2-of2{display:inline-block;margin-top:6px;`, R`.fw2-of2{display:inline-block;border:none;font-family:inherit;cursor:pointer;`],
  [R`.wr-c{position:absolute;left:50%;top:7px;`, R`.wr-c{position:absolute;left:50%;top:19px;`],
  [R`  h='<div class="fx-rows'+(prev?'':' one')+'"><span class="fx-rh">'+_t('סט')+'</span>'+`,
   R`  h='<div class="fx-rows'+(prev?'':' one'+(n<=4&&!cardio?' row':''))+'"><span class="fx-rh">'+_t('סט')+'</span>'+`],
  [R`  if(w.tg)h+='<div id="tg-strip" class="tg-strip">'+tgStripHTML()+'</div>';
  var prKey=ex.name;`, R`  if(w.tg)h+='<div id="tg-strip" class="tg-strip">'+tgStripHTML()+'</div>';
  /* the exercises, in sight again (27 Dec). One alone is already the title below, and its "add" is in the dock */
  if(tot>1){
    h+='<div class="fw2-ex"><div class="fx-tabs">';
    for(ei=0;ei<tot;ei++)
      h+='<button onclick="fitGo('+ei+')" class="fx-tab'+(ei===ci?' on':'')+(w.exercises[ei].sets.length>=(+w.exercises[ei].targetSets||1)?' dn':'')+'">'+esc(exLabel(w.exercises[ei].name))+'</button>';
    h+='</div><button class="fw2-plus" onclick="workoutAddExercise()" aria-label="'+esc(_t('הוסף תרגיל'))+'">+</button></div>';
  }
  var prKey=ex.name;`],
  [R`  if(!isCardioEx(ex.name)){var _sn=ex.sets.length+1;
    h+='<div class="fw2-of2">'+esc(_t('סט {n} מתוך {total}',{n:_sn,total:Math.max(+ex.targetSets||1,_sn)}))+'</div>';}
`, R`  /* the pill opens the target: with no form before the workout, this is where the number of sets is changed */
  var _sn=ex.sets.length+1,_pill=isCardioEx(ex.name)?'':'<button class="fw2-of2" onclick="fw2Pane(\'tgt\')">'+esc(_t('סט {n} מתוך {total}',{n:_sn,total:Math.max(+ex.targetSets||1,_sn)}))+'</button>';
`],
  [R`  h+='</div><button class="fw2-more" onclick="fw2Menu()" aria-label="'+esc(_t('עוד|תפריט'))+'">&#8943;</button></div>';`,
   R`  h+='</div><div class="fw2-row">'+_pill+'<button class="fw2-more" onclick="fw2Menu()" aria-label="'+esc(_t('עוד|תפריט'))+'">&#8943;</button></div></div>';`],
  [R`    h+='</div>'+_tb;
    h+='<button class="fw-add fw-logset fw2-log'+(_fitWarm?' warm':'')+'" onclick="logSet()">'+
       (_fitWarm?_t('הוסף חימום'):_t('רשום סט {n}',{n:(ex.sets||[]).length+1}))+'</button>';
`, R`    h+='</div>'+_tb;
`],
  [R`  h+='<div class="fw2-nav">';
  if(ci>0)`, R`  h+='<div class="fw2-dock">';
  if(!isCardioEx(ex.name))h+='<button class="fw-add fw-logset fw2-log'+(_fitWarm?' warm':'')+'" onclick="logSet()">'+
       (_fitWarm?_t('הוסף חימום'):_t('רשום סט {n}',{n:(ex.sets||[]).length+1}))+'</button>';
  h+='<div class="fw2-nav">';
  if(ci>0)`],
  [R`  else h+='<button class="fw2-nx fw2-fin" onclick="finishWorkout()">'+_t('סיים אימון')+' &#10003;</button>';
  h+='</div>';
  h+='</div>';`, R`  /* the last one: what comes now is another exercise or the end, so both are here in words */
  else h+='<button class="fw2-nx" onclick="workoutAddExercise()">'+_t('+ הוסף תרגיל')+'</button>'+
    '<button class="fw2-nx" onclick="finishWorkout()">'+_t('סיים אימון')+' &#10003;</button>';
  h+='</div></div>';
  h+='</div>';`],
  [R`  effortWheelSync();restWheelSync();wrSync();   // offsetTop is nothing until the node is in the document
  plateHint();   // the boxes`, R`  effortWheelSync();restWheelSync();wrSync();   // offsetTop is nothing until the node is in the document
  /* the exercise she is on, in the middle of its strip */
  var _tb2=document.querySelector('.fw2-ex .fx-tabs'),_on=_tb2&&_tb2.querySelector('.fx-tab.on');
  if(_on){var _a=_on.getBoundingClientRect(),_b=_tb2.getBoundingClientRect();_tb2.scrollLeft+=(_a.left+_a.right-_b.left-_b.right)/2;}
  plateHint();   // the boxes`],
  [R`       '</'+(m?'button':'div')+'>';
  }
  h+='</div>';
  if(!prev&&!mine.length)h+='<div class="fw-prev none">'+_t('הפעם הראשונה שאתה עושה את זה')+' &mdash; '+_t('מה שתרשום היום יהיה מה שתנסה לעבור בפעם הבאה.')+'</div>';
  return h;`, R`       '</'+(m?'button':'div')+'>';
  }
  return h+'</div>';`],
  [R`/* WHICH EXERCISE'S CHOOSER IS OPEN, or null. Inline like _rackOpen and
   _addEx rather than a sheet:`, R`/* WHICH EXERCISE'S CHOOSER IS OPEN, or null. Inline like _rackOpen
   rather than a sheet:`],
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
