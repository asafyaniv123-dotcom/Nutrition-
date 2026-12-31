/* hobbies-out: the hobbies area is left out of the first version (Asaf's idea, 31 Dec; NOT approved, so not applied to dev).
 * It hides and deletes nothing: every hobby, minute and goal stays on the phone and in the backup. AREAS_OUT is the one switch.
 * To bring it back: --reverse, and give the area fresh:true, so whoever chose their areas meanwhile is shown it.
 * Run: node tools/patches/hobbies-out.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const R = String.raw;
const PAIRS = [
  [R`var HOME_AREAS;langOn(function(){HOME_AREAS=[`,
   R`/* an area not in this version: off the home, the lists and the first run. What it holds is kept, not deleted */
var AREAS_OUT={hobbies:1};
if(AREAS_OUT.hobbies)try{hbCommit();}catch(e){}   // a hobby timer left running is written down, there is no screen left to stop it on
var HOME_AREAS;langOn(function(){HOME_AREAS=[`],
  [R`];});
/* ── THE DOOR ──`, R`].filter(function(a){return !AREAS_OUT[a.id];});});
/* ── THE DOOR ──`],
  [R`function enterModule(mod){
`, R`function enterModule(mod){
  if(AREAS_OUT[mod]){goHome();return;}   // an old shortcut to an area that is not in this version
`],
  [R`'steps','hobbies','mood','book']}`, R`'steps','hobbies','mood','book'].filter(function(k){return !AREAS_OUT[k];})}`],
  [R`function hcmdGo(){`, R`/* a goal went to the hobbies' list, and "open hobbies" to its screen: without the area a goal is kept as a moment, once it is confirmed */
function hcmdOut(r){
  if(!r||!AREAS_OUT.hobbies)return r;
  if(r.intent==='open'&&r.area==='hobbies')return {intent:'unclear'};
  return r.intent==='goal'?{intent:'moment',text:r.text}:r;
}
function hcmdGo(){`],
  [R`    var rs=[],k;
    hcmdHeardFrom(`, R`    var rs=[],k;
    x.j.route=hcmdOut(x.j.route);x.j.routes=(x.j.routes||[]).map(hcmdOut);
    if(x.j.routes.length>1)x.j.routes=x.j.routes.filter(function(r){return r.intent!=='unclear';});
    hcmdHeardFrom(`],
];
let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of rev ? [...PAIRS].reverse().map(([a, b]) => [b, a]) : PAIRS) {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(n + ' x ' + a.slice(0, 70));
  s = s.replace(a, () => b);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + PAIRS.length + ' pairs to ' + file);
