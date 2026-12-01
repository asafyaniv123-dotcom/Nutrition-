/* fit-one-header: one header on every fitness screen (1 Dec; Asaf approved the comp,
 * .impeccable/mocks/decision/header-comp.png). Sixteen screens had a large title in the app's header and
 * then a second row under it - the title again, or a near copy - with its own "חזרה" pill: two answers to
 * "where am I" and two ways back. Now the pill at the top of the header is the way back, named for where it
 * goes ("‹ כושר", "‹ מאגר האימונים"), the large title is the screen's own name, once, and the rows are gone.
 * On the hub itself, and everywhere outside fitness, the pill is "בית" as before.
 * A view says where it goes back to with fitUp(view[, go]); renderFitness forgets it first and paints the
 * pill last, so a view that says nothing gets "בית".
 * Run: node tools/patches/fit-one-header.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  // the pill
  [`      <button class="hdr-home" onclick="goHome()">&#8962; <span data-t="בית">בית</span></button>`,
   `      <button class="hdr-home" onclick="hdrHomeTap()"><span class="hdr-hm">&#8962; <span data-t="בית">בית</span></span><span class="hdr-up"></span></button>`],
  [`.hdr-home{background:linear-gradient(135deg,var(--violet-100),var(--violet-200));border:none;
  border-radius:20px;padding:5px 12px;font-size:11px;font-weight:700;color:var(--violet-700);
  cursor:pointer;font-family:inherit}`, `.hdr-home{background:linear-gradient(135deg,var(--violet-100),var(--violet-200));border:none;
  border-radius:20px;padding:5px 12px;font-size:11px;font-weight:700;color:var(--violet-700);
  cursor:pointer;font-family:inherit}
/* the same pill is the way back on a fitness screen: "בית" stays in the markup, where the language pass
   finds it, and only gives way to the name of the place it goes back to */
.hdr-up{display:none}
.hdr-home.up .hdr-hm{display:none}
.hdr-home.up .hdr-up{display:inline}`],
  // the router: forget, then paint
  [`  if(typeof _exState!=='undefined'&&_exState==='idle')exLoad(function(){});
  document.getElementById('hdr-title').textContent=''+_t('כושר')+'';`,
   `  if(typeof _exState!=='undefined'&&_exState==='idle')exLoad(function(){});
  document.getElementById('hdr-title').textContent=''+_t('כושר')+'';
  _fitUpTo=null;`],
  [`    if(_c)_c.insertAdjacentHTML('afterbegin',fitTrackTabsHTML());
    document.getElementById('hdr-title').textContent=''+_t('מעקב')+'';
  }
}
`, `    if(_c)_c.insertAdjacentHTML('afterbegin',fitTrackTabsHTML());
    document.getElementById('hdr-title').textContent=''+_t('מעקב')+'';
    if(!_fitUpTo)fitUp('home');
  }
  hdrHomePaint();
}
/* ── ONE HEADER (1 Dec, header-comp.png) ──
   The pill at the top of the header is the way back, named for where it goes; the large title is the
   screen, once. A view calls fitUp(view) - or fitUp(view, go) when going back is more than a view change -
   and the router paints the pill after the view has had its say. Outside fitness it is always "בית". */
var _fitUpTo=null;
function fitUp(to,go){_fitUpTo={to:to,go:go||function(){_fitView=to;renderFitness();window.scrollTo(0,0);}};}
function fitUpName(v){
  return v==='library'?_t('מאגר האימונים'):v==='weights'?_t('מעקב'):v==='timer'?_t('סטופר וטיימרים'):
    v==='weekly-plan'?_t('לוז האימונים'):v==='steps'?_t('צעדים'):v==='start'?_t('התוכניות שלי'):
    v==='view-program'?_t('התוכנית שלי'):_t('כושר');
}
function hdrHomePaint(){
  var el=document.querySelector('.hdr-home'),b=currentModule==='fitness'&&_fitUpTo,up;
  if(!el)return;
  el.classList.toggle('up',!!b);
  up=el.querySelector('.hdr-up');
  if(up&&b)up.textContent='‹ '+fitUpName(b.to);
}
function hdrHomeTap(){
  var b=currentModule==='fitness'&&_fitUpTo;
  if(b)b.go();else goHome();
}
`],
  [`function enterModule(mod){
  if(olpBlocks(mod))return;`, `function enterModule(mod){
  if(olpBlocks(mod))return;
  _fitUpTo=null;setTimeout(hdrHomePaint,0);   // the header's pill is "בית" again until fitness says otherwise`],
  // the library and a workout in it
  [`  var h='<div class="fwl" style="padding-bottom:24px"><div class="fwl-top"><div class="fv-h">'+esc(w?fwlText(w.t):_t('מאגר האימונים'))+'</div>'+
    '<button class="fit-back" onclick="'+(w?'_fwlOpen=\\'\\'':'_fitView=\\'home\\'')+';renderFitness();window.scrollTo(0,0)">&#8249; '+_t('חזרה')+'</button></div>';`,
   `  var h='<div class="fwl" style="padding-bottom:24px">';
  document.getElementById('hdr-title').textContent=w?fwlText(w.t):_t('מאגר האימונים');
  if(w)fitUp('library',function(){_fwlOpen='';renderFitness();window.scrollTo(0,0);});else fitUp('home');`],
  // the videos
  [`  h+='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">';
  h+='<div class="fv-h">'+_t('אימונים שאהבתי')+'</div>';
  h+='<button class="fit-back" onclick="_fitView=\\'home\\';renderFitness()">&#8249; '+_t('חזרה')+'</button></div>';
  h+='<div class="fv-add">';`, `  fitUp('home');
  h+='<div class="fv-add">';`],
  // the plan builder, when it was opened from a button
  [`  if(_fitW.back)h+='<div style="margin-bottom:12px"><button class="fit-back" onclick="_fitW=null;_fitView=\\'home\\';renderFitness()">&#8249; '+_t('חזרה')+'</button></div>';`,
   `  if(_fitW.back)fitUp('home',function(){_fitW=null;_fitView='home';renderFitness();});`],
  // tracking: the tabs already say which; the row said it again
  [`  h+='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">';
  h+='<div style="font-size:15px;font-weight:800;color:var(--ink)">'+_t('מעקב משקלים')+'</div>';
  h+='<button class="fit-back" onclick="_fitView=\\'home\\';renderFitness()">&#8249; '+_t('חזרה')+'</button>';
  h+='</div>';
`, `  // one header (1 Dec): the tab says which - weights
`],
  [`  h+='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">';
  h+='<div style="font-size:15px;font-weight:800;color:var(--ink)">'+_t('המספרים שלי')+'</div>';
  h+='<button class="fit-back" onclick="_fitView=\\'home\\';renderFitness()">&#8249; '+_t('חזרה')+'</button>';
  h+='</div>';
`, `  // one header (1 Dec): the tab says which - stats
`],
  [`  var h='<div style="padding-bottom:20px">';
  h+='<div style="display:flex;justify-content:flex-end;margin-bottom:14px"><button class="fit-back" onclick="_fitView=\\'home\\';renderFitness()">&#8249; '+_t('חזרה')+'</button></div>';
`, `  var h='<div style="padding-bottom:20px">';
  // one header (1 Dec): the tab says which - steps
`],
  [`  h+='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">';
  h+='<div style="font-size:15px;font-weight:800;color:var(--ink)">'+_t('היסטוריית אימונים')+'</div>';
  h+='<button class="fit-back" onclick="_fitView=\\'home\\';renderFitness()">&#8249; '+_t('חזרה')+'</button>';
  h+='</div>';
`, `  // one header (1 Dec): the tab says which - history
`],
  [`  h+='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">';
  h+='<div style="font-size:15px;font-weight:800;color:var(--ink)">'+_t('גרף התקדמות')+'</div>';
  h+='<button class="fit-back" onclick="_fitView=\\'weights\\';renderFitness()">&#8249; '+_t('חזרה')+'</button>';
  h+='</div>';
`, `  document.getElementById('hdr-title').textContent=_t('גרף התקדמות');
  fitUp('weights');
`],
  [`function renderFitStepsSetup(){
  document.getElementById('hdr-title').textContent=''+_t('מקורות צעדים')+'';`, `function renderFitStepsSetup(){
  document.getElementById('hdr-title').textContent=''+_t('מקורות צעדים')+'';
  fitUp('steps');`],
  // the follow-along setup, the stretches, the timers, the clock
  [`  h='<div class="tmz"><div class="fwl-top"><span></span>'+
    '<button class="fit-back" onclick="_fitView=\\'home\\';renderFitness();window.scrollTo(0,0)">&#8249; '+_t('חזרה')+'</button></div>';`,
   `  h='<div class="tmz">';
  fitUp('home');`],
  [`  h+='<button class="fit-back" style="margin-bottom:14px" onclick="_fitView=\\'home\\';renderFitness()">&#8249; '+_t('חזרה')+'</button>';
  if(_exState!=='ready'){`, `  fitUp('home');
  if(_exState!=='ready'){`],
  [`  var n=wtNums(),h='<div style="padding-bottom:20px">';
  h+='<button class="fit-back" style="margin-bottom:14px" onclick="fitTimerBack()">&#8249; '+_t('חזרה')+'</button>';`,
   `  var n=wtNums(),h='<div style="padding-bottom:20px">';
  document.getElementById('hdr-title').textContent=_t('סטופר וטיימרים');
  fitUp(_wtBackView||'home',fitTimerBack);`],
  [`  var h='<div class="ck" style="padding-bottom:20px">';
  h+='<button class="fit-back" style="margin-bottom:14px" onclick="_fitView=_ckBack||\\'timer\\';renderFitness()">&#8249; '+_t('חזרה')+'</button>';`,
   `  var h='<div class="ck" style="padding-bottom:20px">';
  document.getElementById('hdr-title').textContent=_t('סטופר וטיימרים');
  fitUp(_ckBack||'timer');`],
  // the week, a day in it, the plan, writing a plan
  [`  h+='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">';
  h+='<div style="font-size:15px;font-weight:800;color:var(--ink)">'+_t('השבוע')+'</div>';
  h+='<button class="fit-back" onclick="_fitView=\\'home\\';renderFitness()">&#8249; '+_t('חזרה')+'</button>';
  h+='</div>';
`, `  fitUp('home');   // the week
`],
  [`  document.getElementById('hdr-title').textContent=title;

  var h='<div style="padding-bottom:20px">';`, `  document.getElementById('hdr-title').textContent=title;
  fitUp('weekly-plan');

  var h='<div style="padding-bottom:20px">';`],
  [`  h+='<div style="display:flex;justify-content:flex-end;margin-bottom:12px"><button class="fit-back" onclick="_fitView=\\'home\\';renderFitness()">&#8249; '+_t('חזרה')+'</button></div>';
  for(i=0;i<prog.exercises.length;i++)`, `  fitUp('home');
  for(i=0;i<prog.exercises.length;i++)`],
  [`  h+='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">'+
     '<div class="tpl-t" style="margin:0">'+((_fitEditIdx>=0||_fitEditProg>=0)?_t('עריכת תוכנית'):_t('תוכנית חדשה'))+'</div>'+
     '<button class="fit-back" onclick="tplCancel()">&#8249; '+_t('חזרה')+'</button></div>';`,
   `  document.getElementById('hdr-title').textContent=(_fitEditIdx>=0||_fitEditProg>=0)?_t('עריכת תוכנית'):_t('תוכנית חדשה');
  fitUp('start',tplCancel);`],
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
