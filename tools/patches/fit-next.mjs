/* fit-next: the next workout's targets hear how it felt, go up for body weight too, and say why (Asaf, 31 Dec: he wrote that the back raise was
 * very easy and got the same nine reps). Sources: tools/patches/fit-next/. Keys: node tools/add-keys-fit-next.mjs. Test: node tools/test-fit-next.mjs
 * Run: node tools/patches/fit-next.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const src = (n) => fs.readFileSync(new URL('./fit-next/' + n, import.meta.url), 'utf8');
const R = String.raw;
const PAIRS = [
  [src('old.js'), src('next.js')],
  // the first set opens on the target the summary showed; a flat plan leads only where it asks for more
  [R`  if(p&&(p.w!==''||p.r!=='')&&(ramps||n===0))
    return {w:p.w||'',r:p.r||''};`, R`  var prev=exLastTime(ex.name),_a=prev&&n===0&&!ramps?nextAdvice(ex.name,prev.sets,+ex.targetReps||prev.target,fitLogAt(prev.date)):null;
  if(_a&&!(p&&+p.w>_a.w))return {w:_a.w,r:_a.r,adv:_a.dir!=='hold'&&_a.w>0?_a.t:''};
  if(p&&(p.w!==''||p.r!=='')&&(ramps||n===0))
    return {w:p.w||'',r:p.r||''};`],
  [R`  var prev=exLastTime(ex.name);
  /* WHAT LAST TIME SAYS TO DO (wave 2): the summary said "go up to 22.5" and this box opened on 20.
     The first set opens on that advice, by the same rule, and not after a workout that felt too hard. */
  if(prev&&n===0&&!fitTooHard(prev)){
    var _a=nextAdvice(ex.name,prev.sets,+ex.targetReps||prev.target);
    if(_a&&_a.dir!=='hold'&&_a.w>0)return {w:_a.w,r:+ex.targetReps||prev.sets[0].reps,adv:_a.t};
  }
  if(prev&&prev.sets[n])`, R`  if(prev&&prev.sets[n])`],
  [R`      rows.push({name:nm,st:st,adv:nextAdvice(nm,st.last.sets)});`, R`      var _l=exLastTime(nm);
      rows.push({name:nm,st:st,adv:_l&&nextAdvice(nm,_l.sets,_l.target,fitLogAt(_l.date))});`],
  [R`(k=nextAdvice(l.x.name,S,+l.x.targetReps))`, R`(k=nextAdvice(l.x.name,S,+l.x.targetReps,e))`],
  [R`  if(g)return {w:+g.w||0,r:+g.r||0};
  a=fitTooHard(entry)?null:nextAdvice(ex.name,ex.sets,+ex.targetReps);
  if(a&&a.dir!=='hold'&&a.w>0)return {w:a.w,r:+ex.targetReps||ex.sets[0].reps||0};
  return {w:ex.sets[0].weight||0,r:ex.sets[0].reps||0};`, R`  if(g)return {w:+g.w||0,r:+g.r||0,why:_t('לפי מה שבחרת')};
  a=nextAdvice(ex.name,ex.sets,+ex.targetReps,entry);
  return a?{w:a.w,r:a.r,why:a.why}:{w:ex.sets[0].weight||0,r:ex.sets[0].reps||0,why:''};`],
  [R`onclick="fsgOpen('+i+')"><b>'+esc(exLabel(ex.name))+'</b>`, R`onclick="fsgOpen('+i+')"><b>'+esc(exLabel(ex.name))+(g.why?'<small>'+esc(g.why)+'</small>':'')+'</b>`],
  [R`esc(ftkSets(o.x,g.r)),g.w>0`, R`esc(ftkSets(o.x,g.r))+(g.why?'</small><small>'+esc(g.why):''),g.w>0`],
  [R`.ws-go>span{display:flex;`, R`.ws-go b small{display:block;margin-top:3px;font-size:14.5px;font-weight:600;line-height:1.35;color:var(--nu-muted);text-wrap:pretty}
.ws-go>span{flex:none;display:flex;`],
  // ?try=targets: the targets of the last workout. The sample gets a back raise that was very easy
  [R`  /* the first screen of that same summary */`, R`  /* the next workout's targets, one step before the talk */
  targets:  function(){var n=0,t;_fsq.at=0;TRY_ROUTES.talk();t=setInterval(function(){
    var e=_fitSummaryEntry,i,k;
    if(_fitView==='summary'&&_fsq.at&&e){clearInterval(t);
      if(window.__TRY__.sample&&!e.exercises.some(function(x){return x.note;})){k=loadWorkoutLog();
        e.exercises.push({name:exAll().find(function(x){return x.id==='x67';}).n,targetReps:10,targetSets:3,note:'היה ממש קל',sets:[9,9,9].map(function(r){return {weight:0,reps:r,rpe:null};})});   // i18n-exempt: a sample note, dev only
        k[k.length-1]=e;saveWorkoutLog(k);}
      for(i=0,k=fsqSteps(e).length;i<k;i++){_fsq.i=i;renderFitness();if(document.querySelector('.ws-go'))break;}
      window.scrollTo(0,0);}else if(++n>400)clearInterval(t);},30);},
  /* the first screen of that same summary */`],
];
let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of rev ? [...PAIRS].reverse().map(([a, b]) => [b, a]) : PAIRS) {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(n + ' x ' + a.slice(0, 90));
  s = s.replace(a, () => b);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + PAIRS.length + ' pairs to ' + file);
