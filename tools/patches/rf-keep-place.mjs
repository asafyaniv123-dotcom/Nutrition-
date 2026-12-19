// node tools/patches/rf-keep-place.mjs [--reverse] - coming back to the summary where she left it (a user, 20 Dec: she was in the
//   middle of סיום יום, left the app for a moment, and had to start from the beginning). Every answer was already saved; what was
//   lost is WHERE she was: _rfView/_rfStep live only in memory, so when iOS discards a backgrounded web app (or verWatch reloads
//   it for a new version) she lands on the home screen. This keeps the place in storage, puts her back on the same question
//   after a reload, and stops verWatch from reloading in the middle of the flow at all. Reverses byte for byte.
import fs from 'node:fs';
const F = 'dev/index.html', REV = process.argv.includes('--reverse');
let t = fs.readFileSync(F, 'utf8');
if (t.includes('\r\n')) throw new Error('dev/index.html is CRLF - convert to LF first');

const JS = `/* ── COMING BACK TO THE SAME QUESTION (20 Dec) ── a user left the app for a moment in the middle of
   the summary and came back to the beginning. Her answers were all saved; her PLACE was not - the view
   and the step live in memory, and iOS discards a web app in the background whenever it wants the
   memory back (opening the camera is enough). So the place is kept in storage while she is inside the
   flow, read once when the page loads, and she is put back on that question. Not after three hours,
   and not if she left the flow on purpose: going home or into another area forgets it. */
var RF_PLACE_KEY='rf_place',RF_PLACE_MS=3*3600*1000,_rfPlaceAt=null;
try{_rfPlaceAt=JSON.parse(localStorage.getItem(RF_PLACE_KEY)||'null');}catch(e){}
function rfPlaceKeep(){
  try{
    if(currentModule==='endofday'&&(_rfView==='intro'||_rfView==='step'||_rfView==='bridge'||_rfView==='board'))
      localStorage.setItem(RF_PLACE_KEY,JSON.stringify({d:_rfDate||todayStr(),v:_rfView,s:_rfStage,i:_rfStep,t:Date.now()}));
    else localStorage.removeItem(RF_PLACE_KEY);
  }catch(e){}
}
function rfPlaceDrop(){try{localStorage.removeItem(RF_PLACE_KEY);}catch(e){}}
function rfPlaceBack(){
  var p=_rfPlaceAt;_rfPlaceAt=null;
  if(!p||!p.d||!p.v||!(Date.now()-(+p.t||0)<RF_PLACE_MS))return;
  if(p.d>todayStr())return;
  enterModule('endofday');
  if(currentModule!=='endofday')return;   // refused (the subscription gate) - stay home
  /* enterModule draws the module's home first; a view set in the same tick is painted over (see ?go=day) */
  setTimeout(function(){try{
    _rfDate=p.d;_rfStage=p.s===2?2:1;_rfView=p.v;
    _rfStep=Math.max(0,Math.min(rfSteps().length-1,p.i|0));
    renderReflect();
  }catch(e){}},420);
}
document.addEventListener('visibilitychange',function(){if(document.hidden)rfPlaceKeep();});
`;

const edits = [
  // the functions, right after the half-written-text keeper they complete
  ["document.addEventListener('visibilitychange',function(){if(document.hidden)rfHold();});\nwindow.addEventListener('pagehide',rfHold);\n",
   "document.addEventListener('visibilitychange',function(){if(document.hidden)rfHold();});\nwindow.addEventListener('pagehide',rfHold);\n" + JS],
  // every drawing of the flow records where it is
  ["  else if(_rfView==='done')renderReflectDone();\n  hydratePhotos();\n",
   "  else if(_rfView==='done')renderReflectDone();\n  rfPlaceKeep();\n  hydratePhotos();\n"],
  // leaving on purpose forgets it
  ["function goHome(){\n  document.body.classList.remove('rf-night');\n",
   "function goHome(){\n  rfPlaceDrop();\n  document.body.classList.remove('rf-night');\n"],
  ["  if(mod!=='endofday')document.body.classList.remove('rf-night');\n",
   "  if(mod!=='endofday'){document.body.classList.remove('rf-night');rfPlaceDrop();}\n"],
  // a new version never reloads the page under her while she is inside the summary
  ["function verWatch(){\n  if(!navigator.onLine)return;\n",
   "function verWatch(){\n  if(!navigator.onLine)return;\n  if(currentModule==='endofday'&&_rfView!=='home')return;   // not in the middle of the summary\n"],
  // on load: back to the question, unless the address asks for somewhere else
  ["  goRoute();   // ?go=nutrition and friends, once the home screen exists\n",
   "  if(!goParam())rfPlaceBack();   // back to the question she was on, if the page was discarded under her\n  goRoute();   // ?go=nutrition and friends, once the home screen exists\n"],
  // a place on this phone is not data to back up
  ["gcal_tok:1,gcal_cache:1,gcal_pend:1};   // health stays", "gcal_tok:1,gcal_cache:1,gcal_pend:1,rf_place:1};   // health stays"],
  ["gcal_tok:1,gcal_cache:1,gcal_pend:1};   // health goes", "gcal_tok:1,gcal_cache:1,gcal_pend:1,rf_place:1};   // health goes"],
];

if (!REV) {
  for (const n of ['RF_PLACE_KEY', 'RF_PLACE_MS', '_rfPlaceAt', 'rfPlaceKeep', 'rfPlaceDrop', 'rfPlaceBack'])
    if (new RegExp('\\b' + n + '\\b').test(t)) throw new Error('name taken: ' + n);
}
for (const [a, b] of edits) {
  const [from, to] = REV ? [b, a] : [a, b];
  const n = t.split(from).length - 1;
  if (n !== 1) throw new Error((REV ? 'reverse' : 'apply') + ': anchor found ' + n + 'x: ' + from.slice(0, 70));
  t = t.replace(from, () => to);
}
fs.writeFileSync(F, t); console.log(REV ? 'reversed' : 'applied');
