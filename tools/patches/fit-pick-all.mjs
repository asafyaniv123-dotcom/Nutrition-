/* fit-pick-all: an empty workout is chosen whole, and then started (27 Dec; Asaf, on fit-empty-flow: "why, after I add
 * an exercise, does it send me to start the workout instead of back to choosing more? Only after all the exercises are
 * chosen should there be a 'start workout'"). The open workout carries setup:true until she starts it:
 *  - adding goes back to the same list, where it was scrolled to, with a check on what is already in; a bar at the
 *    bottom of the sheet holds how many are in and "start workout". An exercise already in offers to come out;
 *  - the sheet closed, or the count tapped: the list of what was chosen, add, start. The clock starts at "start";
 *  - a choice not started waits as the hub's resume card; it does not take the fitness area over on entry.
 * During a running workout + still adds one exercise and returns to it.
 * Languages: node tools/add-keys-pick-all.mjs. Walk: L-s1-tools/app-walks/empty-flow-walk.cjs
 * Run: node tools/patches/fit-pick-all.mjs [file] [--reverse]   (after fit-empty-flow.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const R = String.raw;

const PAIRS = [
  [R`.ex-foot{position:sticky;bottom:calc(-18px - env(safe-area-inset-bottom));display:flex;gap:8px;margin-top:14px;padding:10px 0 calc(10px + env(safe-area-inset-bottom));background:var(--panel)}`,
   R`.ex-foot{position:sticky;bottom:calc(-18px - env(safe-area-inset-bottom));display:flex;gap:8px;margin-top:14px;padding:10px 0 calc(10px + env(safe-area-inset-bottom));background:var(--panel)}
/* choosing a whole workout: what is in it so far, and the start, under the list. The bar has the phone's bottom inset now */
.ex-sheet.bag #ex-body{padding-bottom:18px}
.ex-sheet.bag .ex-foot{bottom:-18px;padding-bottom:10px}
.ex-bag{flex:none;display:flex;align-items:stretch;gap:12px;margin:0 -14px;padding:10px 14px calc(14px + env(safe-area-inset-bottom));background:var(--panel);z-index:3}
.ex-bag:empty,.ex-sheet.one .ex-bag{display:none}
.ex-bag-n{flex:0 1 auto;border:none;background:none;padding:0 4px;font:inherit;font-size:13.5px;font-weight:700;color:var(--muted);cursor:pointer}
.ex-bag .xd-pick{flex:1 1 0;min-width:0}
.ex-tile.in .ex-tile-v::after{content:"";position:absolute;inset-block-start:8px;inset-inline-end:8px;width:28px;height:28px;border-radius:50%;
  background:#3f7a52 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 12.5 4 4 8-9'/%3E%3C/svg%3E") center/18px no-repeat}
/* the chosen exercises, before the start */
.fws-t{font-size:24px;font-weight:800;color:var(--ink);margin:6px 2px 14px}
.fws-r{display:flex;align-items:center;gap:12px;padding:8px;margin-bottom:12px;border-radius:18px;background:var(--card);box-shadow:-3px -3px 8px var(--nu-lit),4px 5px 12px var(--nu-shade-soft)}
.fws-v{flex:none;width:60px;height:60px;border-radius:13px;overflow:hidden;background:#140f0c}
.fws-v video{width:100%;height:100%;display:block;object-fit:cover}
.fws-n{flex:1;min-width:0;font-size:15px;line-height:1.25;font-weight:800;color:var(--ink);unicode-bidi:plaintext;text-align:start}
.fws-x{flex:none;width:44px;height:44px;border:none;background:none;font:inherit;font-size:20px;line-height:1;color:var(--muted);cursor:pointer;padding:0}`],
  [R`    '<div id="ex-body"></div>'+
    '</div></div>');`, R`    '<div id="ex-body"></div><div class="ex-bag" id="ex-bag"></div>'+
    '</div></div>');`],
  [R`  el.parentNode.classList.toggle('one',!!_exDetail&&_exState==='ready');`,
   R`  el.parentNode.classList.toggle('one',!!_exDetail&&_exState==='ready');
  exBagPaint();`],
  [R`      h+='<button class="ex-tile" onclick="exDetailOpen('+j+')">'+`,
   R`      h+='<button class="ex-tile'+(exBagAt(e.n)>=0?' in':'')+'" onclick="exDetailOpen('+j+')">'+`],
  [R`  if(!v)return;
  exClose();
  if(_exPick)_exPick(v,null);`, R`  if(!v)return;
  if(exBagOn()){_exPick(v,null);el.value='';exBagPaint();return;}
  exClose();
  if(_exPick)_exPick(v,null);`],
  [R`    (_exPick?'<button class="xd-pick" onclick="exDetailChoose()">'+(_exPickAdd?`,
   R`    (exBagAt(e.n)>=0?'<button class="xd-pick" onclick="exBagDrop(exBagAt(_exDetail.n));exDetailClose()">'+_t('הסר מהאימון')+'</button>'
    :_exPick?'<button class="xd-pick" onclick="exDetailChoose()">'+(_exPickAdd?`],
  [R`function exDetailOpen(i){
  _exDetail=exList()[i];
  if(!_exDetail)return;
  _exPaintBody();
  var b=document.getElementById('ex-body');
`, R`var _exListTop=0;
function exDetailOpen(i){
  _exDetail=exList()[i];
  if(!_exDetail)return;
  var b=document.getElementById('ex-body');
  _exListTop=b?b.scrollTop:0;
  _exPaintBody();
`],
  [R`function exDetailClose(){_exDetail=null;_exPaintBody();}
function exDetailChoose(){
  var e=_exDetail;
  _exDetail=null;
`, R`/* back to the list where it was left, not to its top */
function exDetailClose(){
  _exDetail=null;_exPaintBody();
  var b=document.getElementById('ex-body');if(b)b.scrollTop=_exListTop;
}
/* ── CHOOSING A WHOLE WORKOUT ── the open workout is still being chosen (setup), so a pick returns to the list */
function exBagOn(){return !!(_exPickAdd&&_fitWorkout&&_fitWorkout.setup);}
function exBagAt(name){
  if(exBagOn())for(var i=0;i<_fitWorkout.exercises.length;i++)if(_fitWorkout.exercises[i].name===name)return i;
  return -1;
}
function exBagDrop(i){if(_fitWorkout&&i>=0){_fitWorkout.exercises.splice(i,1);renderFitness();}}
function exBagPaint(){
  var el=document.getElementById('ex-bag');if(!el)return;
  var n=exBagOn()?_fitWorkout.exercises.length:0;
  el.parentNode.classList.toggle('bag',n>0&&!_exDetail);
  el.innerHTML=n?'<button class="ex-bag-n" onclick="exClose()">'+esc(_t('{n} תרגילים',{n:n}))+' &#8250;</button>'+
    '<button class="xd-pick" onclick="fitSetupGo()">'+esc(_t('התחל אימון'))+'</button>':'';
}
/* chosen: from here it is a workout like any other, and its clock starts now */
function fitSetupGo(){
  var w=_fitWorkout;if(!w||!w.exercises.length)return;
  delete w.setup;w.startTime=Date.now();w.currentEx=0;_fitPinned=false;
  fitTypedClear();_fitRpe=null;_fitWarm=false;
  exClose();_fitView='workout';renderFitness();window.scrollTo(0,0);
}
function fitSetupHTML(w){
  var h='<div class="fw2 fws"><div class="fw2-top"><button class="fw2-x" onclick="fw2Exit()" aria-label="'+esc(_t('סגור'))+'">&times;</button></div>'+
    '<div class="fws-t">'+esc(w.name)+'</div>',i,x,le;
  for(i=0;i<w.exercises.length;i++){x=w.exercises[i];le=exByName(x.name);
    h+='<div class="fws-r">'+(le&&EX_DEMO[exDemoId(le)]?'<div class="fws-v"><video src="'+stVidSrc(le)+'" muted loop playsinline autoplay preload="metadata" aria-hidden="true"></video></div>':'')+
      '<div class="fws-n">'+esc(exLabel(x.name))+'</div>'+
      '<button class="fws-x" onclick="exBagDrop('+i+')" aria-label="'+esc(_t('הסר מהאימון'))+'">&times;</button></div>';}
  return h+'<div class="fw2-dock"><div class="fw2-nav" style="margin:0 0 12px"><button class="fw2-nx" onclick="workoutAddExercise()">'+_t('+ הוסף תרגיל')+'</button></div>'+
    '<button class="xd-pick" onclick="fitSetupGo()">'+esc(_t('התחל אימון'))+'</button></div></div>';
}
function exDetailChoose(){
  var e=_exDetail;
  if(exBagOn()){_exPick(e.n,e);exDetailClose();return;}
  _exDetail=null;
`],
  [R`startTime:Date.now(),exercises:[],currentEx:0};
    _fitView='workout';renderFitness();
    workoutAddExercise();`, R`startTime:Date.now(),exercises:[],currentEx:0,setup:true};
    _fitView='workout';renderFitness();
    workoutAddExercise();`],
  [R`      '<div style="font-size:15px;font-weight:800;color:var(--ink);margin-bottom:6px">'+_t('אימון חדש')+'</div>'+
      '<div style="font-size:12px;color:var(--muted);line-height:1.6;margin-bottom:18px">'+_t('הוסף את התרגיל הראשון וההקלטה מתחילה.')+'</div>'+`,
   R`      '<div style="font-size:15px;font-weight:800;color:var(--ink);margin-bottom:18px">'+_t('אימון חדש')+'</div>'+`],
  [R`  var ex=w.exercises[w.currentEx];
  var prs=loadPRs();
  var elapsed=`, R`  if(w.setup){
    if(_exState!=='ready')exLoad();
    document.getElementById('content').innerHTML=fitSetupHTML(w);
    return;
  }
  var ex=w.exercises[w.currentEx];
  var prs=loadPRs();
  var elapsed=`],
  [R`  if(!_fitWorkout)return;
  fw2Sheet(_fitWorkout.name||_t('אימון'),[`, R`  if(!_fitWorkout)return;
  if(_fitWorkout.setup){fw2Sheet(_fitWorkout.name||_t('אימון'),[[_t('חזרה לכושר'),'','fitBack()'],[_t('ביטול האימון'),'','fitCancelAsk()',1]]);return;}
  fw2Sheet(_fitWorkout.name||_t('אימון'),[`],
  [R`    if(!_fitWorkout&&fitwRestore())_fitView='workout';`,
   R`    if(!_fitWorkout&&fitwRestore())_fitView=_fitWorkout.setup?'home':'workout';   // chosen, not started: the hub's card holds it`],
  [R`    '<span class="fw-res-s">'+_t('{n} דקות',{n:mins})+' &middot; '+
      (n?_t('{n} סטים',{n:n}):_t('עוד לא נרשם כלום'))+'</span></span>'+`,
   R`    '<span class="fw-res-s">'+(w.setup?_t('{n} תרגילים',{n:w.exercises.length}):_t('{n} דקות',{n:mins})+' &middot; '+
      (n?_t('{n} סטים',{n:n}):_t('עוד לא נרשם כלום')))+'</span></span>'+`],
  /* the next muscle is a new question, not chest AND legs */
  [R`function exBackToFilters(){_exShow=false;`, R`function exBackToFilters(){_exShow=false;if(exBagOn()&&_fitWorkout.exercises.length)_exFilters=[];`],
  /* the English name stands at the reading side, with the lines above it */
  [R`'<div class="xd-en">'+esc(e.en)+'</div>'`, R`'<div><span class="xd-en">'+esc(e.en)+'</span></div>'`],
  [R`esc(_t('מוסיפים תרגילים תוך כדי'))`, R`esc(_t('בוחרים תרגילים ומתחילים'))`],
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
