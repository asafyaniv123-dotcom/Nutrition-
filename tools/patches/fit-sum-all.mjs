/* fit-sum-all: what a workout with weights gets in its summary - against last time, a record - for body weight and for a run too
 * (27 Dec; Asaf liked the strength one, "with the detail and everything"). A second run used to read "same as last time" whatever
 * it was: its reps were compared, and it has none. No new strings.
 * Walk: L-s1-tools/app-walks/summary-walk.cjs
 * Run: node tools/patches/fit-sum-all.mjs [file] [--reverse]   (after fit-bar-art.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const R = String.raw;

const PAIRS = [
  [R`  a=top(S);b=top(p);
  if(a!==b)return {up:a>b,pr:best>0&&a>best,`,
   R`  /* a run, a ride: how far, and for the same way how long */
  if(ex.sets.some(function(s){return s.mins>0||s.dist>0;})){
    a=fsSum(S,'dist');b=fsSum(p,'dist');
    if(a>0&&b>0&&fmtDist(a)!==fmtDist(b))return {up:a>b,pr:a>most.dist,t:_t('{a} במקום {b}',{a:fmtDist(a),b:fmtDist(b)})};
    n=Math.round((fsSum(S,'mins')-fsSum(p,'mins'))*10)/10;
    if(!n||(a>0)!==(b>0))return n?null:{t:_t('כמו בפעם הקודמת')};
    return {up:a>0?n<0:n>0,t:_t('{a} במקום {b}',{a:_t('{n} דקות',{n:fsSum(S,'mins')}),b:_t('{n} דקות',{n:fsSum(p,'mins')})})};
  }
  a=top(S);b=top(p);
  if(a!==b)return {up:a>b,pr:best>0&&a>best,`],
  [R`  n=reps(S)-reps(p);
  if(!n)return {t:_t('כמו בפעם הקודמת')};
  if(fitHold(ex.name)&&!a)return {up:n>0,t:`,
   R`  n=reps(S)-reps(p);
  /* with no weight the record is the longest set there has been */
  var pr=!a&&!best&&fsMost(S)>most.reps;
  if(!n)return {pr:pr,t:_t('כמו בפעם הקודמת')};
  if(fitHold(ex.name)&&!a)return {up:n>0,pr:pr,t:`],
  [R`  return {up:n>0,t:n>0?_t('{n} חזרות יותר',{n:n}):_t('{n} חזרות פחות',{n:-n})};
}`,
   R`  return {up:n>0,pr:pr,t:n>0?_t('{n} חזרות יותר',{n:n}):_t('{n} חזרות פחות',{n:-n})};
}
function fsSum(L,k){var v=0;L.forEach(function(s){v+=+s[k]||0;});return v;}
function fsMost(L){var m=0;L.forEach(function(s){m=Math.max(m,+s.reps||0);});return m;}
/* what a workout with no weight in it is measured by: the way, or the reps, or the seconds held */
function fsMeas(e){
  var m=fitMetres(e),r=0,h=0;
  if(fsVol(e)>0)return null;
  (e.exercises||[]).forEach(function(x){if(fitHold(x.name))h+=fsSum(x.sets||[],'reps');else r+=fsSum(x.sets||[],'reps');});
  return m>0&&!r&&!h?{k:'m',v:m}:m>0?null:r>0?{k:'r',v:r}:h>0?{k:'h',v:h}:null;
}
function fsMeasTxt(k,v){return k==='m'?fmtDist(v):k==='r'?_t('{n} חזרות',{n:v}):_t('{n} שניות',{n:v});}`],
  [R`  var l=loadWorkoutLog(),i,j,x,p=null,best=0,a,b,n,S=ex.sets||[],`,
   R`  var l=loadWorkoutLog(),i,j,x,p=null,best=0,most={dist:0,reps:0},a,b,n,S=ex.sets||[],`],
  [R`    best=Math.max(best,top(x.sets));
  }
  if(!p)return {t:_t('פעם ראשונה')};`,
   R`    best=Math.max(best,top(x.sets));
    most.dist=Math.max(most.dist,fsSum(x.sets,'dist'));most.reps=Math.max(most.reps,fsMost(x.sets));
  }
  if(!p)return {t:_t('פעם ראשונה')};`],
  [R`       (up?' '+esc(_t('שיפור ב־{n} תרגילים.',{n:up})):'')+'</div></div>';
  }`,
   R`       (up?' '+esc(_t('שיפור ב־{n} תרגילים.',{n:up})):'')+'</div></div>';
  }else h+=fsCmpHTML(entry,log.slice(0,at),up);`],
  [R`function fsNoteHTML(ex,i){`,
   R`/* the same card for a workout with no weight in it, against the last one of its name that was measured the same way */
function fsCmpHTML(entry,before,up){
  var N=fsMeas(entry),i,O=null,x;
  if(!N)return '';
  for(i=before.length-1;i>=0&&!O;i--)if(before[i].name===entry.name&&(x=fsMeas(before[i]))&&x.k===N.k)O=x;
  if(!O)return '';
  var mx=Math.max(N.v,O.v),a=fsMeasTxt(N.k,N.v),b=fsMeasTxt(N.k,O.v),d=fsMeasTxt(N.k,Math.abs(N.v-O.v)),
      bar=function(v,c){return '<i'+(c?' class="n"':'')+'><u style="width:'+Math.round(v/mx*94)+'%"></u></i>';};
  return '<div class="ws-s"><div class="ws-h">'+fsIcon('sunrise')+_t('לעומת הפעם הקודמת')+'</div><div class="ws-in ws-cmp"><span>'+_t('עכשיו')+'</span>'+bar(N.v,1)+'<b>'+esc(a)+'</b><span>'+_t('קודם')+'</span>'+bar(O.v,0)+'<b>'+esc(b)+'</b></div><div class="ws-up">'+
    (a===b?_t('כמו בפעם הקודמת'):N.v>O.v?esc(_t('{w} יותר מבפעם הקודמת ({p}).',{w:d,p:pfmt(Math.round((N.v-O.v)/O.v*100))})):esc(_t('{w} פחות מבפעם הקודמת.',{w:d})))+
    (up?' '+esc(_t('שיפור ב־{n} תרגילים.',{n:up})):'')+'</div></div>';
}
function fsNoteHTML(ex,i){`],
  [R`    if(pw>0&&w>pw&&(!best||w-pw>best.d))best={n:ex.name,w:w,d:w-pw};
  }
  if(best)return esc(_t('שיא חדש: {name} {w}',{name:exLabel(best.n),w:fmtWeight(best.w)}));`,
   R`    if(pw>0&&w>pw&&(!best||w-pw>best.d))best={n:ex.name,w:w,d:w-pw};
  }
  if(best)return esc(_t('שיא חדש: {name} {w}',{name:exLabel(best.n),w:fmtWeight(best.w)}));
  /* no weight in it: the furthest, or the longest set */
  for(i=0;i<(entry.exercises||[]).length;i++){
    ex=entry.exercises[i];w=fsDelta(ex,entry.date);if(!w||!w.pr||top(ex))continue;
    k=fsSum(ex.sets,'dist');
    return esc(_t('שיא חדש: {name} {w}',{name:exLabel(ex.name),w:k>0?fmtDist(k):fsMeasTxt(fitHold(ex.name)?'h':'r',fsMost(ex.sets))}));
  }`],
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
