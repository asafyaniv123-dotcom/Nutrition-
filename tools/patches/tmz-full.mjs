/* tmz-full (Asaf, 2 Jan 2027): a timed workout fills the minutes chosen. From 35 minutes the length comes from the minutes and the limit is
 * per muscle, not 26 sets a workout. Strings: answered in data/lang
 * Run: node tools/patches/tmz-full.mjs [file] [--reverse]   (after fit-log.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`.tmzp-eff{grid-column:1/-1;margin:2px 6px 0;font-size:14px;font-weight:700;color:var(--nu-ink);text-align:center}
`,
   `.tmzp-eff{grid-column:1/-1;margin:2px 6px 0;font-size:14px;font-weight:700;color:var(--nu-ink);text-align:center}
.tmzp-brk{margin:0 0 14px;text-align:center;font-size:14px;font-weight:700;color:var(--nu-muted)}
.tmzp-say{margin:0 4px 6px;font-size:14px;font-weight:700;color:var(--nu-muted)}
`],
  [`  treadmill:function(){enterModule('fitness');setTimeout(trdOpen,420);},
`,
   `  treadmill:function(){enterModule('fitness');setTimeout(trdOpen,420);},
  /* an hour on the clock, built and shown before it starts, with her own level and equipment */
  hour:     function(){enterModule('fitness');setTimeout(function(){var s=tmzLoad();s.min=60;tmzSave(s);tmzGo();},420);},
`],
  [`function stCooldown(exs){
`,
   `function stCooldown(exs,max){
`],
  [`  for(i=0;i<order.length&&out.length<4;i++){
`,
   `  for(i=0;i<order.length&&out.length<(max||4);i++){
`],
  [`var TMZ_WARM=['x131','x162','x70','x229','x219','x195'];   // i18n-exempt: exercise ids
`,
   `var TMZ_WARM=['x131','x162','x70','x229','x373','x219','x195'];   // i18n-exempt: exercise ids
`],
  [`function tmzAdd(cnt,e,R){var m=tmzMus(e);cnt.d[m[0]]=(cnt.d[m[0]]||0)+R;for(var i=1;i<m.length;i++)cnt.h[m[i]]=(cnt.h[m[i]]||0)+R/2;}
`,
   `/* A LONG WORKOUT (2 Jan 2027). Asaf asked for 60 minutes and was given 33: his 26 sets are for lifting close to failure, and a
   timed workout is not that. So from 35 minutes the length comes from the minutes, and the limits are the ones that hold for
   it: each muscle (rules 6 and 8, 12 with the halves so that both circuits keep all five stations; the core, which is held and not loaded, up to 9), and the jumps, which stay in the first circuit only. After two full-body circuits comes a
   calm one: light cardio, core, arms (or a second opening move), the sides of the hips, and a movement that opens the joints. Then the warm-up and
   the stretches grow, and there is time to drink between the circuits. */
var TMZ_LOW={x354:1,x355:1,x446:1},TMZ_MOB=['x340','x341','x377','x374','x343','x430'];   // i18n-exempt: exercise ids; light cardio, and stretches that move
var TMZ_CALM=[['low'],['soft'],['arms'],['hip'],['mob']];   // i18n-exempt: stored keys
function tmzShapes(){
  var o=[];
  [[3,2],[3,3]].forEach(function(F){[[],[2],[3],[3,2],[3,3],[3,3,2],[3,3,3]].forEach(function(C){o.push({r:F.concat(C),f:F.length});});});
  return o;
}
function tmzAdd(cnt,e,R){if(e.st||TMZ_LOW[e.id])return;var m=tmzMus(e);cnt.d[m[0]]=(cnt.d[m[0]]||0)+R;for(var i=1;i<m.length;i++)cnt.h[m[i]]=(cnt.h[m[i]]||0)+R/2;}
`],
  [`function tmzFit(cnt,e,R){
`,
   `function tmzFit(cnt,e,R,calm){
`],
  [`  var p=tmzPrim(e);if(TMZ_SMALL[p]&&c.d[p]>big)return false;
  for(k in c.d)if(c.d[k]>6||c.d[k]+(c.h[k]||0)>11)return false;
  for(k in c.h)if((c.d[k]||0)+c.h[k]>11)return false;
`,
   `  if(e.st||TMZ_LOW[e.id])return true;
  var p=tmzPrim(e),M=tmzMus(e),soft=calm===2||(calm&&TMZ_GRP[p]==='core');if(TMZ_SMALL[p]&&!soft&&c.d[p]>big)return false;
  if(c.d[p]>(soft?9:6))return false;
  for(k=0;k<M.length;k++)if((c.d[M[k]]||0)+(c.h[M[k]]||0)>(cnt.max||11)&&!(soft&&TMZ_GRP[M[k]]==='core'))return false;
`],
  [`  var cnt={d:{},h:{}};
`,
   `  var cnt={d:{},h:{},max:p.brk?12:11};
`],
  [`function tmzSame(p,kind,e){
`,
   `function tmzSame(p,kind,e){
  if(kind==='mob')return !!e.st;
  if(e.st)return false;
  if(kind==='soft')return e.lv!=='מתקדם'&&e.id!=='x195'&&e.id!=='x487'&&tmzSame(p,'core',e);   // i18n-exempt: a library level, compared; the climbers and the bear crawl are not calm
  if(kind==='low')return !!TMZ_LOW[e.id];
  if(kind==='hip')return e.pt==='isolation'&&TMZ_GRP[tmzPrim(e)]==='leg';
  if(kind==='arms')return e.pt==='isolation'&&/^pu/.test(TMZ_GRP[tmzPrim(e)]||'')&&e.id!=='x376';
  if(e.pt==='isolation')return false;
`],
  [`function tmzPick(s){
`,
   `function tmzPick(s){
  if(s.min<35||(s.grp&&s.grp.length))return tmzPickOne(s);
  /* the shapes nearest to the minutes first; the first that fills them, with every station, is the workout */
  var T=s.min*60,best=null,L=tmzShapes().map(function(x){return {x:x,d:Math.abs(tmzEst(s,x.r,5,5)+(x.r.length-1)*60-T)+Math.max(0,x.r.length-3)*60};}).sort(function(a,b){return a.d-b.d;});
  for(var i=0;i<14;i++){
    var p=tmzPickOne(s,L[i<4?0:Math.floor(i/2)-1].x);   /* the nearest shape gets four shuffles, the next ones two */if(!p)continue;
    p.off=Math.abs(tmzPlan(p).secs-T)+p.gap*120;
    if(!best||p.off<best.off)best=p;
    if(best.off<=60)break;
  }
  if(best){TMZ_LAST={};best.circ.forEach(function(C){C.st.forEach(function(x){TMZ_LAST[x.id]=1;});});}
  return best;
}
function tmzPickOne(s,sh){
`],
  [`  W=warm.length;
`,
   `  W=warm.length;
  /* a long workout: the gentle moves that open the joints, for its calm circuit */
  var mob=[];
  if(sh){Cn=5;mob=exAll().filter(function(x){return TMZ_MOB.indexOf(x.id)>=0&&EX_DEMO[exDemoId(x)]&&!lim[x.id]&&(x.q||[]).every(function(t){return ok[t];});});
    var mk=hlAdjust(mob.map(function(x){return {name:x.n};})).exs.map(function(x){return x.name;});mob=mob.filter(function(x){return mk.indexOf(x.n)>=0;});}
`],
  [`  if(s.min>=30){Rs=[3,2];if(tmzEst(s,Rs,W,Cn)<T-300)notes.push(_t('האימון נגמר לפני הזמן שבחרת: יותר מ-26 סטים באימון אחד כבר לא מוסיפים.'));}
`,
   `  if(sh)Rs=sh.r;
  else if(s.min>=30)Rs=[3,2];
`],
  [`  var lv=TMZ_LVOK[s.lvl],cand=all.filter(function(e){return lv[e.lv||'בינוני']&&e.pt!=='isolation'&&e.pt!=='mobility';}),cnt,circ,miss,best=null,used0=JSON.stringify(used),att,gap;   // i18n-exempt: a library level, compared
`,
   `  var lv=TMZ_LVOK[s.lvl],cand=all.filter(function(e){return lv[e.lv||'בינוני']&&(sh||e.pt!=='isolation')&&e.pt!=='mobility';}).concat(mob),cnt,circ,miss,best=null,used0=JSON.stringify(used),att,gap;   // i18n-exempt: a library level, compared
`],
  [`  for(att=0;att<12;att++){
  cand=tmzShuffle(cand);cnt={d:{},h:{}};circ=[];miss={};used=JSON.parse(used0);gap=0;
`,
   `  for(att=0;att<(sh?40:12);att++){
  cand=tmzShuffle(cand);cnt={d:{},h:{},max:sh?12:11};circ=[];miss={};used=JSON.parse(used0);gap=0;
`],
  [`    TMZ_SLOT.forEach(function(S){
`,
   `    (sh&&c>=sh.f?TMZ_CALM:TMZ_SLOT).forEach(function(S){
`],
  [`        for(k=0;k<Lc.length;k++)if(tmzFit(cnt,Lc[k],R))return Lc[k];return null;}
      if(want==='legs'&&s.lvl!=='easy'){kind='legsjump';pick=take(tmzJump);   /* rule 4, by his answer: the jump is the aerobic station */
`,
   `        for(k=0;k<Lc.length;k++)if(tmzFit(cnt,Lc[k],R,sh&&c>=sh.f))return Lc[k];return null;}
      if(want==='legs'&&s.lvl!=='easy'&&!(sh&&c)){kind='legsjump';pick=take(tmzJump);   /* rule 4, by his answer: the jump is the aerobic station */
`],
  [`      else pick=take(function(x){return tmzSame(null,want,x);});
`,
   `      else pick=take(function(x){return tmzSame(null,want,x);});
      if(!pick&&want==='arms'){kind='mob';pick=take(function(x){return tmzSame(null,'mob',x);});}
      if(!pick&&sh&&want==='hinge'){kind='hip';pick=take(function(x){return tmzSame(null,'hip',x);});gap+=.3;}
`],
  [`      if(!pick){miss[want]=1;return;}
`,
   `      if(!pick&&sh&&want==='pull'){kind='mob';pick=take(function(x){return tmzSame(null,'mob',x);});gap+=.3;}
      /* a very long workout: a light move she already did, rather than an empty station */
      if(!pick&&sh&&c>sh.f){kind=want==='arms'?'mob':want;k=cand.filter(function(x){return st.indexOf(x)<0&&warm.indexOf(x)<0&&tmzSame(null,kind,x)&&tmzFit(cnt,x,R,2);});pick=k[0]||null;}
      if(!pick){if(!sh||c<sh.f)miss[want]=1;else gap++;return;}
`],
  [`    if(st.length<2)gap=99;
    circ.push({st:st,R:R,sl:sl});
`,
   `    if(st.length<2)gap+=sh?9:99;
    circ.push({st:st,R:R,sl:sl,calm:sh&&c>=sh.f?1:0});
`],
  [`  TMZ_LAST={};circ.forEach(function(C){C.st.forEach(function(x){TMZ_LAST[x.id]=1;});});
`,
   `  if(!sh)TMZ_LAST={};if(!sh)circ.forEach(function(C){C.st.forEach(function(x){TMZ_LAST[x.id]=1;});});
`],
  [`  var stc=stCooldown(mainAll),cool=[],altC=[];
  for(i=0;i<stc.length;i++){e=exAll().filter(function(x){return x.id===stc[i];})[0];if(!e||!EX_DEMO[exDemoId(e)]||(e.q||[]).some(function(t){return !ok[t];}))continue;if(cool.length<Cn)cool.push(e);else altC.push(e);}
`,
   `  var stc=stCooldown(mainAll,sh?10:4),cool=[],altC=[];
  for(i=0;i<stc.length;i++){e=exAll().filter(function(x){return x.id===stc[i];})[0];if(!e||(sh&&used[exDemoId(e)])||!EX_DEMO[exDemoId(e)]||(e.q||[]).some(function(t){return !ok[t];}))continue;if(cool.length<Cn)cool.push(e);else altC.push(e);}
`],
  [`  var p={work:work,rest:rest,rr:rr,warm:warm,cool:cool,circ:circ,cand:cand,alt:{w:altW,c:altC},notes:notes,out:out,lvl:s.lvl};
`,
   `  var p={work:work,rest:rest,rr:rr,warm:warm,cool:cool,circ:circ,cand:cand,alt:{w:altW,c:altC},notes:notes,out:out,lvl:s.lvl,gap:best.gap};
  if(sh){
    /* what is left of the minutes: one more gentle move, a few more stretches, and a longer break between the circuits */
    p.brk=Math.max(rr,90);altW=altW.filter(function(x){return !used[exDemoId(x)]&&lv[x.lv||'בינוני'];});   // i18n-exempt: a library level, compared
    altC=altC.filter(function(x){return !used[exDemoId(x)];});
    var left=T-tmzPlan(p).secs;
    while(left>=work/2&&(p.cool.length<8&&altC.length||p.warm.length<6&&altW.length)){
      if(p.warm.length<6&&altW.length&&(p.warm.length<=p.cool.length||!altC.length||p.cool.length>=8))p.warm.push(altW.shift());else p.cool.push(altC.shift());
      left-=work;
    }
    p.brk=Math.max(rr,Math.min(150,p.brk+Math.round(left/(circ.length-1)/10)*10));
  }
`],
  [`    for(r=1;r<=C.R;r++){C.st.forEach(function(e,k){names.push(e.n);part.push('m');setn.push(r);exi.push(k);rt.push(C.R);et.push(C.st.length);});
`,
   `    for(r=1;r<=C.R;r++){if(c&&r===1&&p.brk)adj[names.length-1]=(p.brk-rest)*1000;C.st.forEach(function(e,k){names.push(e.n);part.push('m');setn.push(r);exi.push(k);rt.push(C.R);et.push(C.st.length);});
`],
  [`        if(used[exDemoId(e)]||!tmzSame(p,kind,e)||!tmzFit(cnt,e,C.R))continue;
`,
   `        if(used[exDemoId(e)]||!tmzSame(p,kind,e)||!tmzFit(cnt,e,C.R,C.calm))continue;
`],
  [`  function sec(title,sub,L,part,c){
`,
   `  function sec(title,sub,L,part,c,say){
`],
  [`    var o='<div class="tmz-card tmzp-sec"><div class="tmzp-h"><b>'+esc(title)+'</b>'+(sub?'<span>'+esc(sub)+'</span>':'')+'</div>',sw=esc(_t('להחליף תרגיל'));
`,
   `    var o='<div class="tmz-card tmzp-sec"><div class="tmzp-h"><b>'+esc(title)+'</b>'+(sub?'<span>'+esc(sub)+'</span>':'')+'</div>'+(say?'<p class="tmzp-say">'+esc(say)+'</p>':''),sw=esc(_t('להחליף תרגיל'));
`],
  [`    var t=p.circ.length<2?_t('האימון המרכזי'):c===0?_t('מחזור א׳'):_t('מחזור ב׳');
    h+=sec(t,C.R>1?_t('{n} סבבים',{n:C.R}):'',C.st,'m',c);
`,
   `    var t=p.circ.length<2?_t('האימון המרכזי'):[_t('מחזור א׳'),_t('מחזור ב׳'),_t('מחזור ג׳'),_t('מחזור ד׳'),_t('מחזור ה׳')][c];
    if(c&&p.brk)h+='<p class="tmzp-brk">'+esc(_t('הפסקה ומים, {n} שניות',{n:p.brk}))+'</p>';
    h+=sec(t,C.R>1?_t('{n} סבבים',{n:C.R}):'',C.st,'m',c,C.calm?_t('רגוע יותר: ליבה, ירכיים ותנועה'):'');
`],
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
