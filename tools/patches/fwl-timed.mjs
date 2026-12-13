/* fwl-timed: a workout from the library that runs ON THE CLOCK (13 Dec, Asaf: the follow-along workout fJQmoPKvjTg into the app
 * "as a workout you can choose, with the structure from the analysis: rounds, work and rest times, and all 18 exercises in order").
 * A library entry may carry `timed` instead of sets and reps:
 *   timed: { work, rest, blocks: [{ rounds, ex: [ids] }], end: { work, rest, ex: [ids] } }
 * Each block plays its exercises in turn, round after round (A B C A B C), then the next block; `end` is the finisher, which keeps
 * its own work and rest (fJQmoPKvjTg: 30 s on, no rest). The player had one work length for the whole plan, so the gt object now
 * carries `wk` - the work of each interval - read through wtWork(); with no `wk` every number is what it was. The finisher's
 * intervals are marked part 'f': no "round n of 2" over them, because they are not in a round.
 * A timed workout shows every exercise, demo or not: dropping one would break the trainer's block of three.
 * Run: node tools/patches/fwl-timed.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
let s = fs.readFileSync(file, 'utf8');
const crlf = s.includes('\r\n'); if (crlf) s = s.replace(/\r\n/g, '\n');

const P = [
// 1. the work of an interval
['function wtAt(elapsed){',
 `/* the work of interval idx: a plan's own, unless the workout gives each interval its own (a library finisher, 13 Dec) */
function wtWork(p,idx){var w=p&&p.gt&&p.gt.wk;return (w&&w[idx]!=null)?w[idx]:p.work;}
function wtAt(elapsed){`],
['  if(inCyc<p.work*1000)return at(\'work\',Math.ceil((p.work*1000-inCyc)/1000),idx);',
 '  var wk=wtWork(p,idx)*1000;\n  if(inCyc<wk)return at(\'work\',Math.ceil((wk-inCyc)/1000),idx);'],
// 2. the cues
['  half=Math.ceil(p.work/2);', '  var wkn=wtWork(p,at.idx);\n  half=Math.ceil(wkn/2);'],
['  if(p.work>=20&&!_wtCued.half&&', '  if(wkn>=20&&!_wtCued.half&&'],
['  if(p.work>=25&&!_wtCued.ten&&', '  if(wkn>=25&&!_wtCued.ten&&'],
// 3. the bar and the line under it
["      :at.phase==='work'?_wtPlan.work\n      :at.phase==='rest'?_wtPlan.rest+((_wtPlan.adj&&_wtPlan.adj[at.idx])||0)/1000:1;",
 "      :at.phase==='work'?wtWork(_wtPlan,at.idx)\n      :at.phase==='rest'?_wtPlan.work+_wtPlan.rest+((_wtPlan.adj&&_wtPlan.adj[at.idx])||0)/1000-wtWork(_wtPlan,at.idx):1;"],
["      ?_t('אחר כך: עבודה {t}',{t:wtFace(_wtPlan.work)}):'');", "      ?_t('אחר כך: עבודה {t}',{t:wtFace(wtWork(_wtPlan,at.idx+1))}):'');"],
// 4. labels: the finisher is not in a round
["function gtLbl(g,i){\n", "function gtLbl(g,i){\n  if(g.part&&g.part[i]==='f')return '';\n"],
// 5. the library: rows, minutes, the page and the start
['function fwlRows(w){\n',
 `/* a timed workout's exercises, in the order they first come (one row for the R and L of the same move), with the rounds and seconds of each */
function fwlTimedRows(w){
  var T=w.timed,by={},seen={},out=[];exAll().forEach(function(e){by[e.id]=e;});
  function add(id,rounds,work){var e=by[id];if(!e||seen[id])return;seen[id]=1;out.push({e:e,sets:rounds,work:work});}
  (T.blocks||[]).forEach(function(b){b.ex.forEach(function(id){add(id,b.rounds,T.work);});});
  seen={};   /* the finisher is its own list: fJQmoPKvjTg's plank row shares x366 with the renegade row of block two */
  if(T.end)T.end.ex.forEach(function(id){add(id,1,T.end.work);});
  return out;
}
/* the sequence ON THE CLOCK plays: each block A B C, round after round, then the finisher at its own pace */
function fwlTimedPlan(w){
  var T=w.timed,by={},names=[],setn=[],exi=[],part=[],wk=[],adj={},cyc=(T.work+T.rest)*1000,r;
  exAll().forEach(function(e){by[e.id]=e;});
  (T.blocks||[]).forEach(function(b){
    var L=b.ex.map(function(id){return by[id];}).filter(Boolean);
    for(r=1;r<=b.rounds;r++)L.forEach(function(e,k){names.push(e.n);setn.push(r);exi.push(k);part.push('m');wk.push(T.work);});
  });
  if(T.end)T.end.ex.forEach(function(id){
    var e=by[id];if(!e)return;
    adj[names.length]=(T.end.work+T.end.rest)*1000-cyc;
    names.push(e.n);setn.push(1);exi.push(0);part.push('f');wk.push(T.end.work);
  });
  if(!names.length)return null;
  /* nothing follows the last interval, so its rest is taken away */
  adj[names.length-1]=(adj[names.length-1]||0)-(part[names.length-1]==='f'?T.end.rest:T.rest)*1000;
  var b0=(T.blocks&&T.blocks[0])||{rounds:1,ex:[]};
  return {work:T.work,rest:T.rest,names:names,secs:GT_PREP+names.length*(T.work+T.rest)+Object.keys(adj).reduce(function(s,k){return s+adj[k]/1000;},0),
          gt:{title:fwlText(w.t),setn:setn,exi:exi,sets:b0.rounds,exn:b0.ex.length,adj:adj,part:part,wk:wk}};
}
function fwlRows(w){
  if(w.timed)return fwlTimedRows(w);
`],
['function fwlMins(rows){', 'function fwlMinsOf(w,rows){if(w.timed){var p=fwlTimedPlan(w);return p?Math.max(1,Math.round(p.secs/60)):0;}return fwlMins(rows);}\nfunction fwlMins(rows){'],
["'<span class=\"fwl-m\">'+_t('{n} תרגילים',{n:rows.length})+' &middot; '+_t('{n} דקות',{n:fwlMins(rows)})+'</span></div>';",
 "'<span class=\"fwl-m\">'+_t('{n} תרגילים',{n:rows.length})+' &middot; '+_t('{n} דקות',{n:fwlMinsOf(w,rows)})+'</span></div>';"],
["'<b>'+esc(exLabel(rows[i].e.n))+'</b><span>'+_t('{n} סטים',{n:rows[i].sets})+' &times; '+_t('{n} חזר',{n:rows[i].reps})+'</span></div>';",
 "'<b>'+esc(exLabel(rows[i].e.n))+'</b><span>'+_t('{n} סטים',{n:rows[i].sets})+' &times; '+(w.timed?wtFace(rows[i].work):_t('{n} חזר',{n:rows[i].reps}))+'</span></div>';"],
["'<span class=\"fwl-m\">'+_t('{n} תרגילים',{n:rows.length})+' &middot; '+_t('{n} דקות',{n:fwlMins(rows)})+'</span></button>';",
 "'<span class=\"fwl-m\">'+_t('{n} תרגילים',{n:rows.length})+' &middot; '+_t('{n} דקות',{n:fwlMinsOf(_fwLib[i],rows)})+'</span></button>';"],
['  var rows=fwlRows(w);if(!rows.length)return;\n  fitwReplaceAsk(function(){',
 `  var rows=fwlRows(w);if(!rows.length)return;
  if(w.timed){
    var b=fwlTimedPlan(w);if(!b)return;
    _fwlOpen='';_fitView='library';
    _wtFull=true;
    wtPlanStart('follow',b.work,b.rest,1,GT_PREP,b.names,[],b.gt);
    return;
  }
  fitwReplaceAsk(function(){`],
// 6. "a workout I already did" logs sets; a timed workout has none to log, and fwlStart would start the clock instead
["if(_fwLib&&exAll().length)_fwLib.forEach(function(w){if(fwlRows(w).length)lib+=", "if(_fwLib&&exAll().length)_fwLib.forEach(function(w){if(!w.timed&&fwlRows(w).length)lib+="],
];

for (const [a, b] of P) {
  const [from, to] = rev ? [b, a] : [a, b];
  const n = s.split(from).length - 1;
  if (n !== 1) throw new Error((rev ? 'reverse ' : '') + 'anchor found ' + n + ' times: ' + from.slice(0, 80));
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, crlf ? s.replace(/\n/g, '\r\n') : s);
console.log(rev ? 'reversed' : 'applied', P.length, 'edits to', file);
