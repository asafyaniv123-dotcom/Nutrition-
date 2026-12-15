// node tools/patches/fwl-warm-cool.mjs [--undo] - a timed workout from a video gets its own warm-up and cool-down (Asaf, 15 Dec):
//   `timed.warm` and `timed.cool`, each {work, rest, ex}, like `timed.end`. The player already plays parts 'w' and 'c' at their own
//   pace (the built workout, tmzBuild, has had them since November - gtLbl labels them), so this only teaches the library's two
//   readers: fwlTimedPlan puts the warm-up before the blocks and the cool-down after the finisher, each interval at its part's
//   pace; fwlTimedRows lists them, each row carrying its part, and the workout screen heads each part when there is more than one.
//   The card's three pictures stay from the main part. Two new keys: the main part's heading and the finisher's.
//   --undo restores dev/index.html byte for byte.
import fs from 'node:fs';
const F = 'dev/index.html', raw = fs.readFileSync(F, 'utf8');
const EOL = raw.includes('\r\n') ? '\r\n' : '\n';   // a checkout may be CRLF (core.autocrlf); the edits follow the file
const EDITS = [
  // 1. rows: one list per part, each row knows its part
  [`function fwlTimedRows(w){
  var T=w.timed,by={},seen={},out=[];exAll().forEach(function(e){by[e.id]=e;});
  function add(id,rounds,work){var e=by[id];if(!e||seen[id])return;seen[id]=1;out.push({e:e,sets:rounds,work:work});}
  (T.blocks||[]).forEach(function(b){b.ex.forEach(function(id){add(id,b.rounds,T.work);});});
  seen={};   /* the finisher is its own list: fJQmoPKvjTg's plank row shares x366 with the renegade row of block two */
  if(T.end)T.end.ex.forEach(function(id){add(id,1,T.end.work);});
  return out;
}`,
   `function fwlTimedRows(w){
  var T=w.timed,by={},seen={},out=[];exAll().forEach(function(e){by[e.id]=e;});
  function add(id,rounds,work,p){var e=by[id];if(!e)return;if(seen[id]){seen[id].sets++;return;}seen[id]={e:e,sets:rounds,work:work,part:p};out.push(seen[id]);}
  /* each part is its own list: fJQmoPKvjTg's plank row shares x366 with the renegade row of block two. Inside a warm-up or a
     cool-down a move done once per side is one row of two sets, as a block's rounds are */
  if(T.warm)T.warm.ex.forEach(function(id){add(id,1,T.warm.work,'w');});
  seen={};(T.blocks||[]).forEach(function(b){var s0={};b.ex.forEach(function(id){if(s0[id])return;s0[id]=1;if(!seen[id])add(id,b.rounds,T.work,'m');});});
  seen={};if(T.end)T.end.ex.forEach(function(id){add(id,1,T.end.work,'f');});
  seen={};if(T.cool)T.cool.ex.forEach(function(id){add(id,1,T.cool.work,'c');});
  return out;
}`],
  // 2. the clock: warm-up first, cool-down last, each at its own pace
  [`  exAll().forEach(function(e){by[e.id]=e;});
  (T.blocks||[]).forEach(function(b){
    var L=b.ex.map(function(id){return by[id];}).filter(Boolean);`,
   `  exAll().forEach(function(e){by[e.id]=e;});
  /* a warm-up, a finisher and a cool-down each run at their own pace: adj is what their interval differs from the main one */
  function seg(P,p){if(P)P.ex.forEach(function(id){var e=by[id];if(!e)return;
    adj[names.length]=(P.work+P.rest)*1000-cyc;names.push(e.n);setn.push(1);exi.push(0);part.push(p);wk.push(P.work);});}
  seg(T.warm,'w');
  (T.blocks||[]).forEach(function(b){
    var L=b.ex.map(function(id){return by[id];}).filter(Boolean);`],
  [`  if(T.end)T.end.ex.forEach(function(id){
    var e=by[id];if(!e)return;
    adj[names.length]=(T.end.work+T.end.rest)*1000-cyc;
    names.push(e.n);setn.push(1);exi.push(0);part.push('f');wk.push(T.end.work);
  });
  if(!names.length)return null;
  /* nothing follows the last interval, so its rest is taken away */
  adj[names.length-1]=(adj[names.length-1]||0)-(part[names.length-1]==='f'?T.end.rest:T.rest)*1000;`,
   `  seg(T.end,'f');seg(T.cool,'c');
  if(!names.length)return null;
  /* nothing follows the last interval, so its rest is taken away */
  var pl=part[names.length-1];
  adj[names.length-1]=(adj[names.length-1]||0)-({f:T.end,c:T.cool,w:T.warm}[pl]||T).rest*1000;`],
  // 3. the workout screen: a heading over each part when there is more than one; the card's pictures from the main part
  [`    h+='<div class="fwl-list">';
    for(i=0;i<rows.length;i++)
      h+='<div class="fw-ex">'`,
   `    h+='<div class="fwl-list">';
    var parts={};rows.forEach(function(r){if(r.part)parts[r.part]=1;});
    var heads=Object.keys(parts).length>1?{w:_t('חימום'),m:_t('אימון|חלק עיקרי'),f:_t('סיום|חלק באימון'),c:_t('שחרור|סוף אימון')}:{};
    for(i=0;i<rows.length;i++)
      h+=(heads[rows[i].part]&&(!i||rows[i-1].part!==rows[i].part)?'<div class="fwl-part">'+esc(heads[rows[i].part])+'</div>':'')+
         '<div class="fw-ex">'`],
  [`'<span class="fwl-pics">'+rows.slice(0,3).map(`,
   `'<span class="fwl-pics">'+rows.filter(function(r){return !r.part||r.part==='m';}).slice(0,3).map(`],
  [`.fwl-more{text-align:center;`,
   `.fwl-part{font-size:13px;font-weight:800;color:var(--nu-muted,#6d675e);padding:10px 0 2px}
.fwl-more{text-align:center;`],
];
EDITS.forEach((e) => { e[0] = e[0].split('\n').join(EOL); e[1] = e[1].split('\n').join(EOL); });
if (process.argv.includes('--undo')) {
  let s = raw;
  for (const [a, b] of EDITS.slice().reverse()) { if (s.split(b).length !== 2) throw new Error('undo: ' + b.slice(0, 60)); s = s.replace(b, () => a); }
  fs.writeFileSync(F, s); console.log('undone'); process.exit(0);
}
let s = raw;
for (const [a, b] of EDITS) { if (s.split(a).length !== 2) throw new Error('anchor x' + s.split(a).length + ': ' + a.slice(0, 70)); s = s.replace(a, () => b); }
fs.writeFileSync(F, s); console.log('applied', EDITS.length);
