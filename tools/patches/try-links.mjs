// try-links.mjs [--reverse] - dev only: ?try=<screen> opens that screen at once (Asaf, 28 Dec: "כל פעם שאתה נותן לי את הקישור
//   לנסות משהו בעצמי, הוא גורם לי להתחיל מההתחלה את כל המסך כניסה"). The Claude app's browser holds none of his dev data.
//   - a browser with no profile gets a sample one in a store of its own ('try:' keys, 'try-photos'), so it can never mix
//     with a profile made there later; the address stays, so a refresh returns to the same screen.
//   - a browser that has a profile opens the screen on it, and nothing sample is written.
//   Either way: no splash, no door, no sign-in, no area questions or tours. Stable never sets __TRY__, so nothing changes there.
import fs from 'node:fs';
const F = 'dev/index.html', REV = process.argv.includes('--reverse');
const R = String.raw;
const P = [
[R`  var P=DEMO?'demo:':'dev:',SEEDED=P+'__seeded';
`,
 R`  /* ?try=<screen>: straight to a screen, for a link in a chat (tools/patches/try-links.mjs). A profile already here is
     used as it is; with none, a sample one lives under its own prefix. "Has a profile" is doorDone()'s own list. */
  var TM=DEMO?null:/[?&]try=([a-z]+)/i.exec(location.search),TRY=false;
  if(TM){
    TRY=true;
    for(var ti=0;ti<raw.length;ti++){var tk=raw.key(ti)||'';
      if(/^(dev:)?(app_onboarded|greet_name|home_areas|sum_reminder|profile_v1|targets_v1|day_|dplan_|sum_\d)/.test(tk)){TRY=false;break;}}
    window.__TRY__={go:TM[1].toLowerCase(),sample:TRY};
    document.addEventListener('DOMContentLoaded',function(){var s=document.getElementById('splash');if(s)s.remove();});
  }
  var P=DEMO?'demo:':TRY?'try:':'dev:',SEEDED=P+'__seeded';
  if(TRY&&raw.getItem(SEEDED)!=='1'){
    raw.setItem(P+'app_onboarded','1');raw.setItem(P+'app_lang','he');raw.setItem(P+'prg_intro','1');raw.setItem(SEEDED,'1');}
`],
[R`k=raw.key(i);if(k&&k.indexOf(P)!==0)pairs.push(`,
 R`k=raw.key(i);if(k&&k.indexOf(P)!==0&&!/^(try|demo):/.test(k))pairs.push(`],
[R`    var LABEL=(isolated?'DEV':'DEV ⚠ shared')+STAMP;`,
 R`    var LABEL=(isolated?'DEV':'DEV ⚠ shared')+STAMP+(TRY?' · דוגמה':'');   // i18n-exempt: the dev badge`],
[R`  window.__devDemoWeek=function(){`,
 R`  /* the sample's own days: last week, and an evening yesterday so nothing asks about it. Once. */
  window.__tryFill=function(){
    if(!TRY||raw.getItem(P+'try_ready'))return;
    raw.setItem(P+'try_ready','1');
    try{window.__devDemoWeek();var y=dayShift(-1),r=loadSummary(y)||{};r.done=true;r.dayRating=r.dayRating||7;saveSummary(y,r);}catch(e){}
  };
  window.__devDemoWeek=function(){`],
[R`    try{rq=indexedDB.open('bm-photos',1);}`,
 R`    try{rq=indexedDB.open(window.__TRY__&&window.__TRY__.sample?'try-photos':'bm-photos',1);}`],
[R`function asetMaybe(a){
`, R`function asetMaybe(a){
  if(window.__TRY__)return;
`],
[R`function areaTourMaybe(a,tries){
`, R`function areaTourMaybe(a,tries){
  if(window.__TRY__)return;
`],
[R`function goParam(){
`, R`/* the screens only a ?try= link reaches (dev) */
var TRY_ROUTES={
  closet:   function(){enterModule('closet');},
  summary:  function(){goHome();wkDeckOpen(wkBestWeek());},
  recipes:  function(){enterModule('nutrition');setTimeout(function(){switchTab('recipes');},420);},
  treadmill:function(){enterModule('fitness');setTimeout(trdOpen,420);},
  remember: function(){enterModule('endofday');setTimeout(function(){var e=document.getElementById('rfm');if(e)e.scrollIntoView({block:'center'});},420);}
};
function goParam(){
  if(window.__TRY__)return window.__TRY__.go;
`],
[R`  var k=goParam();
  if(!k||!GO_ROUTES[k])return;
`, R`  var k=goParam(),T=window.__TRY__,go=GO_ROUTES[k]||(T&&TRY_ROUTES[k]);
  if(T&&T.sample){window.__tryFill();try{renderHomeGrid();renderHomeToday();}catch(e){}}
  if(!k||!go)return;
`],
[R`  try{history.replaceState(null,'',location.pathname);}catch(e){}
  setTimeout(function(){
    try{GO_ROUTES[k]();window.scrollTo(0,0);}catch(e){}`,
 R`  if(!T||!T.sample)try{history.replaceState(null,'',location.pathname);}catch(e){}   // a sample link keeps its address: a refresh comes back here
  setTimeout(function(){
    try{go();window.scrollTo(0,0);}catch(e){}`],
[R`      }else if(!doorDone()){ doorOpen(); }
`, R`      }else if(window.__TRY__){ /* a ?try= link: straight to the screen */ }
      else if(!doorDone()){ doorOpen(); }
`],
];
let s = fs.readFileSync(F, 'utf8');
for (const [a, b] of REV ? [...P].reverse().map(([x, y]) => [y, x]) : P) {
  const n = s.split(a).length - 1;
  if (n !== 1) { console.error(`expected once, found ${n}: ${a.slice(0, 90)}`); process.exit(1); }
  s = s.replace(a, () => b);
}
fs.writeFileSync(F, s);
console.log((REV ? 'reversed ' : 'applied ') + P.length);
