/* fit-sum-smart: the summary reads the workout: one finding first, every exercise with its picture, weight and reps, the week of
 * each muscle, and what the numbers show. The treadmill the same (Asaf, 29 Dec: "more exact, smarter, more impressive").
 * Pictures: L-s1-tools/app-walks/summary-days.cjs
 * Run: node tools/patches/fit-sum-smart.mjs [file] [--reverse]   (after fit-sum-icons.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`.fsq-b img.o{opacity:.38}
`,
   `.fsq-b img.o{opacity:.38}
/* what the workout says */
.wsm.wsq .fsa-h{margin-top:14px;padding:16px}
.fsa-t{display:flex;align-items:center;gap:15px;margin-bottom:13px}
.fsa-t>div{display:flex;flex-direction:column;align-items:flex-start;gap:3px;min-width:0}
.fsa-t .ws-pr{font-size:13px;padding:3px 11px}
.fsa-t small{font-size:16px;font-weight:700;line-height:1.25}
.fsa-t b{font-size:32px;font-weight:800;line-height:1.1}
.fsa-t i{font-style:normal;font-size:15px;font-weight:700;color:var(--nu-muted)}
.fsa-v{flex:none;display:grid;place-items:center;width:78px;height:78px;border-radius:18px;overflow:hidden;box-shadow:-3px -3px 7px var(--nu-lit),3px 4px 9px var(--nu-shade)}
.fsa-v.big{width:128px;height:128px;border-radius:24px}
.fsa-v video{width:100%;height:100%;object-fit:cover;display:block;background:#1b100a}
.fsa-h h3{margin:0;font-size:22px;font-weight:800;line-height:1.25;text-wrap:balance}
.fsa-h>p{margin:5px 0 0;font-size:16px;line-height:1.4;color:var(--nu-muted)}
.fsa-c{margin:17px 0 8px;font-size:15px;font-weight:800}
.fsa-g{padding:12px 12px 11px;border-radius:20px;box-shadow:inset 3px 3px 7px var(--nu-shade),inset -3px -3px 7px var(--nu-lit)}
.fsa-g svg{display:block;width:100%;height:auto;overflow:visible}
.fsa-g path{fill:none;stroke-linecap:round;stroke-linejoin:round}
.fsa-g .s{stroke:#cbbfb3;stroke-width:9}.fsa-g .w{stroke:#efe7df;stroke-width:7;transform:translate(.8px,1.6px)}
.fsa-g .a{stroke:#f0a92e;stroke-width:4;filter:drop-shadow(0 0 3px rgba(240,169,46,.6));stroke-dasharray:1;transition:stroke-dashoffset 1.5s .6s cubic-bezier(.3,.7,.2,1)}
.wsq-h .fsa-g .a{stroke-dashoffset:1}
.fsa-g circle{fill:#f6efe8;stroke:#d9a24a;stroke-width:1.5}
.fsa-g .n{fill:#f3a21f;stroke:#fff3dc;stroke-width:2.5;filter:drop-shadow(0 0 5px rgba(240,150,30,.85))}
.fsa-e{direction:ltr;display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px}
.fsa-e span{display:flex;flex-direction:column;text-align:left}
.fsa-e :is(b,small,em){unicode-bidi:plaintext}
.fsa-e span:last-child{text-align:right}
.fsa-e b{font-size:17px;font-weight:800}
.fsa-e small{font-size:13px;color:var(--nu-muted)}
.fsa-e em{font-style:normal;font-size:14px;font-weight:800;color:#7a4e14;text-align:center}
.fsa-g p{margin:8px 0 0;font-size:13px;line-height:1.35;color:var(--nu-muted)}
.fsa-n{display:flex;gap:10px;margin:16px 0 0}
.fsa-n>div{flex:1 1 0;min-width:0;padding:12px 4px 10px;text-align:center;border-radius:20px;box-shadow:-4px -4px 10px var(--nu-lit),5px 6px 13px var(--nu-shade)}
.fsa-n b{display:block;font-size:24px;font-weight:800;line-height:1.1;font-variant-numeric:tabular-nums}
.fsa-n small{display:block;font-size:13px;font-weight:700;line-height:1.25;overflow-wrap:anywhere}
.fsa-n em{display:block;margin-top:4px;font-style:normal;font-size:13px;color:var(--nu-muted)}
.fsa-r{padding:14px 0;border-top:1px solid rgba(143,136,126,.24)}
.ws-h+.fsa-r{border-top:0;padding-top:4px}
.fsa-rt{display:flex;align-items:flex-start;gap:13px}
.fsa-rt>div{flex:1;min-width:0}
.fsa-r h4{margin:0 0 4px;padding-inline-end:26px;font-size:17px;font-weight:800;line-height:1.25}
.fsa-r p{margin:0;font-size:15px}
.fsa-w{display:flex;flex-wrap:wrap;align-items:center;gap:5px 10px;margin:0 0 5px}
.fsa-w b{font-size:18px;font-weight:800;white-space:nowrap}
.fsa-w span{display:flex;flex-wrap:wrap;gap:5px}
.fsa-w i{display:grid;place-items:center;min-width:33px;height:30px;padding:0 5px;border-radius:10px;font-style:normal;font-size:16px;font-weight:700;box-shadow:inset 2px 2px 4px var(--nu-shade),inset -2px -2px 4px var(--nu-lit)}
.fsa-f{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin:12px 0 4px;font-size:15px}
.fsa-f span{display:flex;gap:7px}
.fsa-f i{display:grid;place-items:center;min-width:36px;height:32px;border-radius:11px;font-style:normal;font-weight:800;box-shadow:inset 0 -3px 0 var(--c),inset 2px 2px 4px var(--nu-shade),inset -2px -2px 4px var(--nu-lit)}
.fsa-i>div:not(.ws-h){display:flex;align-items:center;gap:12px;padding:11px 0;border-top:1px solid rgba(143,136,126,.24)}
.fsa-i>.ws-h+div{border-top:0!important;padding-top:2px!important}
.fsa-i .ws-pz{margin:0}
.fsa-i span{flex:1;min-width:0}
.fsa-i b{display:block;font-size:17px;font-weight:800;line-height:1.3}
.fsa-i small{display:block;margin-top:2px;font-size:15px;line-height:1.4;color:var(--nu-muted)}
.fsa-b{display:block;height:8px;margin:5px 0 3px;border-radius:5px;overflow:hidden;box-shadow:inset 1px 2px 3px var(--nu-shade),inset -1px -1px 2px var(--nu-lit)}
.fsa-b u{float:inline-start;height:100%;background:#cdbfb2}
.fsa-b u+u{background:linear-gradient(90deg,#f3bd62,#f0a92e)}
.fsa-o>div{display:grid;grid-template-columns:minmax(0,1.5fr) 1fr 1.1fr .6fr;gap:6px;align-items:center;min-height:44px;border-top:1px solid rgba(143,136,126,.24);font-size:15px}
.fsa-o .h{color:#7a4e14;font-weight:700}
.fsa-o b{font-weight:800}
.fsa-o span{text-align:center}
`],
  [`.wsq .ws-r.wsq-up{border-top:0}
`,
   `.wsq :is(.ws-r,.fsa-r).wsq-up{border-top:0}
`],
  [`var HE={
`,
   `var HE={
  '{n} תרגילים השתפרו היום.':{one:'תרגיל אחד השתפר היום.',two:'שני תרגילים השתפרו היום.',other:'{n} תרגילים השתפרו היום.'},
  'ועוד {n} תרגילים שהשתפרו היום.':{one:'ועוד תרגיל אחד שהשתפר היום.',two:'ועוד שני תרגילים שהשתפרו היום.',other:'ועוד {n} תרגילים שהשתפרו היום.'},
  'אותו משקל, {n} חזרות יותר':{one:'אותו משקל, חזרה אחת יותר',two:'אותו משקל, שתי חזרות יותר',other:'אותו משקל, {n} חזרות יותר'},
  '{n} חזרות יותר מהפעם הקודמת':{one:'חזרה אחת יותר מהפעם הקודמת',two:'שתי חזרות יותר מהפעם הקודמת',other:'{n} חזרות יותר מהפעם הקודמת'},
  '{n} חזרות פחות מהפעם הקודמת':{one:'חזרה אחת פחות מהפעם הקודמת',two:'שתי חזרות פחות מהפעם הקודמת',other:'{n} חזרות פחות מהפעם הקודמת'},
  '{n} שניות יותר מהפעם הקודמת':{one:'שנייה אחת יותר מהפעם הקודמת',two:'שתי שניות יותר מהפעם הקודמת',other:'{n} שניות יותר מהפעם הקודמת'},
  '{n} שניות פחות מהפעם הקודמת':{one:'שנייה אחת פחות מהפעם הקודמת',two:'שתי שניות פחות מהפעם הקודמת',other:'{n} שניות פחות מהפעם הקודמת'},
  '{a} סטים היום, {b} השבוע':{one:'סט אחד היום, {b} השבוע',two:'שני סטים היום, {b} השבוע',other:'{a} סטים היום, {b} השבוע'},
  '{n} דקות במאמץ גבוה':{one:'דקה אחת במאמץ גבוה',two:'שתי דקות במאמץ גבוה',other:'{n} דקות במאמץ גבוה'},
  '{n} דקות אירובי השבוע':{one:'דקה אחת של אירובי השבוע',two:'שתי דקות אירובי השבוע',other:'{n} דקות אירובי השבוע'},
`],
  [`  var M=fsqMuscles(e),im=function(n,c){return '<img class="'+c+'" src="'+liveBase()+'assets/body/'+n+'.webp" alt="">';},
`,
   `  var M=fsqMuscles(e),K=fsaWeek(e).m,pc=function(n,x){return n/Math.max(SETS_BAND.lo,x.n+(K[x.m]||0))*100;},im=function(n,c){return '<img class="'+c+'" src="'+liveBase()+'assets/body/'+n+'.webp" alt="">';},
`],
  [`    M.p.map(function(x){return '<span><b>'+esc(_t(x.m))+'</b><small>'+esc(_t('{n} סטים',{n:x.n}))+'</small></span>';}).join('')+
    '</div><div class="fsq-b" aria-hidden="true">'+side(true)+side(false)+'</div></div></div>';
}
/* the whole workout in four numbers, which count up as they come */
function fsqNumsHTML(e){
  var sets=0,ex=0,v=fsVol(e),r=0,s=0,d=+e.duration||0,L;
  (e.exercises||[]).forEach(function(x){var k=(x.sets||[]).length||(x.timed||[]).length;sets+=k;if(k)ex++;(x.sets||[]).forEach(function(y){if(y.reps>0){if(fitHold(x.name))s+=y.reps;else r+=y.reps;}});});
  L=[[sets,_t('סטים',{n:sets})],v>0?[Math.round(volDisp(v)),_t('נפח כולל ({u})',{u:weightUnit()})]:r>0?[r,_t('חזרות',{n:r})]:s>0?[0,_t('זמן'),wtFace(s)]:0,[d,_t('דקות|סיכום אימון',{n:d})],[ex,_t('תרגילים|סיכום אימון',{n:ex})]];
  return '<div class="fsq-n">'+L.filter(Boolean).map(function(x){return '<div><b'+(x[2]?'':' data-up="'+x[0]+'"')+'>'+(x[2]||nfmt(x[0]))+'</b><small>'+x[1]+'</small></div>';}).join('')+'</div>';
`,
   `    M.p.map(function(x){return '<span><b>'+esc(_t(x.m))+'</b><i class="fsa-b"><u style="width:'+pc(K[x.m]||0,x)+'%"></u><u style="width:'+pc(x.n,x)+'%"></u></i><small>'+esc(K[x.m]?_t('{a} סטים היום, {b} השבוע',{n:x.n,a:x.n,b:x.n+K[x.m]}):_t('{n} סטים',{n:x.n}))+'</small></span>';}).join('')+
    '</div><div class="fsq-b" aria-hidden="true">'+side(true)+side(false)+'</div></div><p class="fsq-w">'+esc(_t('הפס מתמלא ב־{n} סטים בשבוע, הכמות המומלצת לבניית שריר.',{n:SETS_BAND.lo}))+'</p></div>';
`],
  [`    '<p class="fsq-w">'+_t('המלצה כללית ולא ייעוץ רפואי. עדיין כואב? עוד יום מנוחה.')+'</p></div>';
`,
   `    '<p class="fsq-w">'+_t('המלצה כללית ולא ייעוץ רפואי. עדיין כואב? עוד יום מנוחה.')+'</p></div>';
}
/* ── WHAT THE WORKOUT SAYS (29 Dec) ──
   Asaf: "a more exact, smarter, more impressive summary, in the analysis and in the wording, and the exercises shown with the
   weight they were done with". So the summary opens on the one thing that is most worth knowing about THIS workout, and says
   only what the diary proves: a record, a lift that is getting stronger, a level that was kept, a weaker day, a way back after
   a break, or a first time. Everything is worked out here from the diary; nothing is sent anywhere. */
function fsaHist(nm,date){
  var H=[];
  loadWorkoutLog().forEach(function(l){if(l.date<date)(l.exercises||[]).forEach(function(x){if(x.name===nm&&(x.sets||[]).length)H.push({date:l.date,sets:x.sets,w:l.name});});});
  return H.sort(function(a,b){return a.date-b.date;});
}
/* the strongest set, as what it says could be lifted once */
function fsaE(S){var m=0;S.forEach(function(s){m=Math.max(m,e1rm(s.weight,s.reps));});return m;}
/* the heaviest weight, and the most reps done with it */
function fsaTop(S){var t={w:0,r:0};S.forEach(function(s){var w=+s.weight||0,r=+s.reps||0;if(r&&(w>t.w||w===t.w&&r>t.r))t={w:w,r:r};});return t;}
function fsaPts(H,x,date,f){return H.concat({date:date,sets:x}).map(function(h){return {d:h.date,v:f(h.sets)};}).filter(function(p){return p.v>0;}).slice(-8);}
function fsaDay(d){return dfmt(new Date(d),{day:'numeric',month:'long'});}
/* each exercise against its own past, the most telling first */
function fsaLifts(e){
  var L=[];
  (e.exercises||[]).forEach(function(x){
    var S=(x.sets||[]).filter(function(s){return s.reps>0;}),H,p,t,o,b={w:0,e:0,r:0},k;
    if(!S.length)return;
    H=fsaHist(x.name,e.date);k=H.filter(function(h){return h.w===e.name;});p=(k[k.length-1]||H[H.length-1]||{}).sets||null;   // the same workout first: a light day in between is no yardstick
    t=fsaTop(S);o=p?fsaTop(p):null;
    H.forEach(function(h){b.w=Math.max(b.w,fsaTop(h.sets).w);b.e=Math.max(b.e,fsaE(h.sets));b.r=Math.max(b.r,fsMost(h.sets));});
    k={x:x,S:S,H:H,p:p,t:t,o:o,b:b,e:fsaE(S),pe:p?fsaE(p):0,dr:p?fsSum(S,'reps')-fsSum(p,'reps'):0,dw:o?t.w-o.w:0,hold:fitHold(x.name),k:'',n:0};
    if(!p)k.k='new';
    else if(b.w>0&&t.w>b.w){k.k='w';k.n=1000+(t.w/b.w-1)*100;}
    else if(b.e>0&&k.e>b.e*1.005&&t.w>0){k.k='e';k.n=600+(k.e/b.e-1)*100;}
    else if(!t.w&&!b.w&&fsMost(S)>b.r){k.k='r';k.n=600+fsMost(S)-b.r;}
    else if(k.dw>0||!k.dw&&k.dr>0){k.k='up';k.n=300+k.dw+k.dr;}
    else if(!k.dw&&!k.dr){k.k='eq';k.n=100;}
    else k.k='dn';
    L.push(k);
  });
  return L.sort(function(a,b){return b.n-a.n;});
}
function fsaPrev(e){var P=loadWorkoutLog().filter(function(x){return x.date<e.date&&x.name===e.name;});return P[P.length-1]||null;}
function fsaHead(e){
  var L=fsaLifts(e),a=L[0],all=loadWorkoutLog().filter(function(x){return x.date<e.date;}),last=all.reduce(function(m,x){return Math.max(m,x.date);},0),gap=last?Math.round((e.date-last)/864e5):0,
      up=L.filter(function(l){return /^(w|e|r|up)$/.test(l.k);}).length,dn=L.filter(function(l){return l.k==='dn';}).length,P=fsaPrev(e),v=fsVol(e),pv=P?fsVol(P):0,o,q,tr='';
  if(!all.length)return {t:_t('זו נקודת ההתחלה שלך'),s:_t('מהאימון הבא אפשר יהיה לראות כאן בדיוק מה השתנה.')};
  if(!a)return null;
  if(a.n<300){
    if(gap>=14)return {t:_t('חזרת אחרי {n} ימים',{n:gap}),s:dn?_t('ירידה קטנה אחרי הפסקה היא רגילה, והכוח בדרך כלל חוזר תוך כמה אימונים.'):_t('ושמרת על אותה רמה כמו לפני ההפסקה.')};
    if(dn)return {t:pv>0&&v>0&&v<pv?_t('היום הרמת {p} פחות מהפעם הקודמת',{p:pfmt(Math.max(1,Math.round((1-v/pv)*100)))}):_t('היום יצא קצת פחות מהפעם הקודמת'),s:_t('שינה, תזונה ועומס משנים את הכוח מיום ליום. אימון אחד כזה הוא לא סימן שנחלשת.')};
    if(a.k==='eq')return {t:_t('שמרת על הרמה שלך'),s:_t('אותם משקלים ואותן חזרות כמו בפעם הקודמת.')};
    return {t:_t('תרגילים חדשים, נקודת התחלה חדשה'),s:_t('מהאימון הבא אפשר יהיה לראות כאן בדיוק מה השתנה.')};
  }
  /* one rep more is not the news when the months say more */
  if(a.k==='up'&&!a.dw&&a.dr<3){
    q=L.map(function(l){var p=l.t.w>0&&l.k!=='dn'?fsaPts(l.H,l.S,e.date,fsaE):[];return {l:l,p:p,g:p.length>2?p[p.length-1].v/p[0].v:0};}).sort(function(x,y){return y.g-x.g;})[0];
    if(q.g>=1.05){a=q.l;tr=_t('התחזקת ב־{p} מאז {d}',{p:pfmt(Math.round((q.g-1)*100)),d:fsaDay(q.p[0].d)});}
  }
  o={x:a.x,n:exLabel(a.x.name),pr:/^[wer]$/.test(a.k),v:a.t.w>0?fmtWeight(a.t.w):fsMeasTxt(a.hold?'h':'r',fsMost(a.S)),r:a.t.w>0&&!a.hold?a.t.r:0};
  if(tr)o.t=tr;
  else if(a.dw>0)o.t=a.dr>=0?_t('{w} יותר, בלי לוותר על אף חזרה',{w:fmtWeight(a.dw)}):_t('{w} יותר מהפעם הקודמת',{w:fmtWeight(a.dw)});
  else if(a.k==='w')o.t=_t('המשקל הכי כבד שהרמת בתרגיל הזה');
  else if(a.k==='e')o.t=_t('הסט הכי חזק שלך בתרגיל הזה');
  else if(a.k==='r')o.t=a.hold?_t('הכי הרבה זמן שהחזקת'):_t('הכי הרבה חזרות שעשית בסט אחד');
  else o.t=a.hold?_t('{n} שניות יותר מהפעם הקודמת',{n:a.dr}):a.t.w>0?_t('אותו משקל, {n} חזרות יותר',{n:a.dr}):_t('{n} חזרות יותר מהפעם הקודמת',{n:a.dr});
  o.p=a.t.w>0?fsaPts(a.H,a.S,e.date,fsaE):fsaPts(a.H,a.S,e.date,fsMost);
  o.f=a.t.w>0?function(x){return fmtWeight(Math.round(toDisplayWeight(x))*x/toDisplayWeight(x));}:function(x){return fsMeasTxt(a.hold?'h':'r',x);};
  o.e=a.t.w>0;
  if(tr)o.s=up?_t('{n} תרגילים השתפרו היום.',{n:up}):'';
  else if(up>1)o.s=_t('ועוד {n} תרגילים שהשתפרו היום.',{n:up-1});
  return o;
}
/* the way there, left to right in every language, so that getting stronger climbs: a groove pressed into the porcelain, a bead for every time it was done, and today's lit */
function fsaLine(P,f,cap){
  var W=300,H=96,lo=1/0,hi=0,n=P.length,i,C=[],d='',a=P[0].v,b=P[n-1].v;
  P.forEach(function(p){lo=Math.min(lo,p.v);hi=Math.max(hi,p.v);});
  if(hi-lo<hi*.06)lo=hi-hi*.06;   // a kilo in a hundred must not look like a mountain
  for(i=0;i<n;i++){C.push([12+(W-24)*i/(n-1),82-66*(P[i].v-lo)/(hi-lo)]);d+=(i?'L':'M')+C[i][0].toFixed(1)+' '+C[i][1].toFixed(1);}
  return '<div class="fsa-g"><svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><path class="s" d="'+d+'"/><path class="w" d="'+d+'"/><path class="a" pathLength="1" d="'+d+'"/>'+
    C.map(function(c,k){return '<circle class="'+(k===n-1?'n':'')+'" cx="'+c[0].toFixed(1)+'" cy="'+c[1].toFixed(1)+'" r="'+(k===n-1?8:4)+'"/>';}).join('')+'</svg>'+
    '<div class="fsa-e"><span><b>'+esc(f(a))+'</b><small>'+esc(fsaDay(P[0].d))+'</small></span>'+(b>a*1.02?'<em>'+esc(_t('עלייה של {p}',{p:pfmt(Math.round((b/a-1)*100))}))+'</em>':'')+'<span><b>'+esc(f(b))+'</b><small>'+_t('היום')+'</small></span></div>'+
    (cap?'<p>'+cap+'</p>':'')+'</div>';
}
function fsaPic(nm,c){
  var r=exByName(nm);
  return '<span class="fsa-v'+(c||'')+'">'+(r&&EX_DEMO[exDemoId(r)]?'<video src="'+stVidSrc(r)+'" muted loop playsinline autoplay preload="metadata" aria-hidden="true"></video>':fsIcon('dumbbell'))+'</span>';
}
function fsaHeadHTML(e){
  var o=fsaHead(e),c=Date.now()-e.date<864e5;
  if(!o)return '';
  return '<div class="ws-s fsa-h">'+(o.x?'<div class="fsa-t">'+fsaPic(o.x.name,' big')+'<div>'+(o.pr?'<span class="ws-pr">'+_t('שיא חדש')+'</span>':'')+'<small>'+esc(o.n)+'</small><b>'+esc(o.v)+'</b>'+(o.r?'<i>'+esc(_t('{n} חזרות',{n:o.r}))+'</i>':'')+'</div></div>':'')+
    '<h3>'+esc(o.t)+'</h3>'+(o.s?'<p>'+esc(o.s)+'</p>':'')+
    (o.p&&o.p.length>2&&c?'<div class="fsa-c">'+(o.e?_t('הכוח שלך בתרגיל הזה'):_t('הסט הכי טוב שלך בכל פעם'))+'</div>'+fsaLine(o.p,o.f,o.e?_t('הערכה של המשקל שאפשר להרים פעם אחת, לפי מה שהרמת.'):''):'')+'</div>';
}
/* three figures, each beside what it was */
function fsaNumsHTML(e){
  var P=fsaPrev(e),cnt=function(w){var o={s:0,r:0,h:0};(w.exercises||[]).forEach(function(x){o.s+=(x.sets||[]).length||(x.timed||[]).length;(x.sets||[]).forEach(function(y){if(y.reps>0)o[fitHold(x.name)?'h':'r']+=y.reps;});});o.v=fsVol(w);o.d=+w.duration||0;return o;},
      a=cnt(e),b=P?cnt(P):null,W=function(v,l,p,t){return '<div><b'+(t?'':' data-up="'+v+'"')+'>'+(t||nfmt(v))+'</b><small>'+l+'</small>'+(p?'<em>'+esc(_t('קודם {n}',{n:p}))+'</em>':'')+'</div>';};
  return '<div class="fsa-n">'+W(a.s,_t('סטים',{n:a.s}),b&&b.s)+(a.v>0?W(Math.round(volDisp(a.v)),_t('נפח כולל ({u})',{u:weightUnit()}),b&&b.v>0&&Math.round(volDisp(b.v))):a.r?W(a.r,_t('חזרות',{n:a.r}),b&&b.r):a.h?W(0,_t('זמן'),0,wtFace(a.h)):'')+W(a.d,_t('דקות|סיכום אימון',{n:a.d}),b&&b.d)+'</div>';
}
/* every exercise: its picture, the weight, and the reps of each set */
function fsaSets(x){
  var G=[],hold=fitHold(x.name);
  (x.sets||[]).forEach(function(s){var w=+s.weight||0,g=G[G.length-1];if(!(s.reps>0))return;if(!g||g.w!==w)G.push(g={w:w,r:[]});g.r.push(s.reps);});
  if((x.timed||[]).length)G.push({w:0,r:x.timed,t:1});
  return G.map(function(g){return '<div class="fsa-w"><b>'+(g.w>0?esc(fmtWeight(g.w)):g.t||hold?_t('שניות|מטרה'):_t('משקל גוף'))+'</b><span>'+g.r.map(function(r){return '<i>'+nfmt(r)+'</i>';}).join('')+'</span></div>';}).join('');
}
function fsaExHTML(e){
  var K={};fsaLifts(e).forEach(function(l){K[l.x.name]=l;});
  var say=function(l){
    var n=l.dr,w=l.dw;
    if(l.k==='new')return _t('פעם ראשונה');
    if(w&&l.o.w>0&&l.t.w>0)return w>0?_t('{w} יותר מהפעם הקודמת',{w:fmtWeight(w)}):_t('{w} פחות מהפעם הקודמת',{w:fmtWeight(-w)});
    if(!n)return _t('כמו בפעם הקודמת');
    if(l.hold)return n>0?_t('{n} שניות יותר מהפעם הקודמת',{n:n}):_t('{n} שניות פחות מהפעם הקודמת',{n:-n});
    return n>0?_t('{n} חזרות יותר מהפעם הקודמת',{n:n}):_t('{n} חזרות פחות מהפעם הקודמת',{n:-n});
  };
  return '<div class="ws-s fsa-x"><div class="ws-h">'+fsIcon('dumbbell')+_t('מה עשית')+'</div>'+(e.exercises||[]).map(function(x,i){
    var d,rated=(x.sets||[]).some(function(s){return s.rpe!=null;});
    if(!(x.sets||[]).length&&!(x.timed||[]).length)return '';
    d=K[x.name];
    if((x.sets||[]).some(function(s){return s.mins>0||s.dist>0;}))return '<div class="fsa-r"><div class="fsa-rt">'+fsaPic(x.name)+'<div><h4>'+esc(exLabel(x.name))+'</h4>'+x.sets.map(function(s){return '<p>'+esc(cardioRowHTML(s))+'</p>';}).join('')+'</div></div></div>';
    return '<details class="fsa-r wsq-d"><summary><div class="fsa-rt">'+fsaPic(x.name)+'<div><h4>'+esc(exLabel(x.name))+'</h4>'+fsaSets(x)+
      (d?'<div class="ws-dl'+(d.n>=300?' up':'')+'">'+(/^[wer]$/.test(d.k)?'<span class="ws-pr">'+_t('שיא')+'</span> ':'')+esc(say(d))+'</div>':'')+'</div></div></summary>'+
      (rated?'<div class="fsa-f"><b>'+_t('כמה קשה היה כל סט')+'</b><span>'+x.sets.map(function(s){return '<i style="--c:'+effortColor(s.rpe!=null?s.rpe:null)+'">'+(s.rpe!=null?nfmt(s.rpe):'')+'</i>';}).join('')+'</span></div>':'')+fsNoteHTML(x,i)+'</details>';
  }).join('')+'</div>';
}
/* the muscles, and where today leaves each of them in its week */
function fsaWeek(e){
  var w=weekStartOf(appDayOf(e.date)),N={},n=0,mins=0;
  loadWorkoutLog().forEach(function(l){
    if(l.date>=e.date||appDayOf(l.date)<w)return;
    n++;fsqMuscles(l).p.forEach(function(x){N[x.m]=(N[x.m]||0)+x.n;});
    (l.exercises||[]).forEach(function(x){if(isCardioEx(x.name))mins+=fsSum(x.sets||[],'mins');});
  });
  (e.exercises||[]).forEach(function(x){if(isCardioEx(x.name))mins+=fsSum(x.sets||[],'mins');});
  return {m:N,n:n+1,mins:Math.round(mins)};
}
/* up to three things the numbers show, that the figures alone do not say */
function fsaNames(a){try{return new Intl.ListFormat(APP_LOCALE,{type:'conjunction'}).format(a);}catch(x){return a.join(', ');}}
function fsaFinds(e){
  var L=fsaLifts(e),st=fsaHead(e),P=fsaPrev(e),v=fsVol(e),pv=P?fsVol(P):0,F=[],R=[],D={},used={},a,b,q,k,W=fsaWeek(e),log=loadWorkoutLog(),
      sum=function(w){var o={s:0,r:0,n:[]};(w.exercises||[]).forEach(function(x){var S=(x.sets||[]).filter(function(s){return s.weight>0&&s.reps>0;});if(S.length)o.n.push(x.name);o.s+=S.length;o.r+=fsSum(S,'reps');});o.n=o.n.sort().join('|');return o;};
  if(st&&st.p&&st.p.length>2)used[st.x.name]=1;
  /* why more was lifted: only when it was the same exercises, or the reason would be a guess */
  if(pv>0&&v>pv*1.02){
    a=sum(e);b=sum(P);q='';
    if(a.n===b.n){k=[Math.log(a.s/b.s),Math.log((a.r/a.s)/(b.r/b.s)),Math.log((v/a.r)/(pv/b.r))];q=k[0]>0&&k[0]>=Math.max(k[1],k[2])?_t('בעיקר כי עשית יותר סטים.'):Math.min(k[1],k[2])>Math.max(k[1],k[2])*.4?_t('גם המשקלים היו כבדים יותר, וגם החזרות עלו.'):k[1]>k[2]?_t('בעיקר כי עשית יותר חזרות בכל סט.'):_t('בעיקר כי המשקלים היו כבדים יותר.');}
    F.push({i:'sunrise',o:1,t:_t('הרמת {p} יותר מהפעם הקודמת',{p:pfmt(Math.round((v/pv-1)*100))}),s:q});
  }
  L.forEach(function(l){
    var S=l.S,r=S.map(function(s){return +s.reps;}),n=r.length,same=S.every(function(s){return (+s.weight||0)===(+S[0].weight||0);}),nm=exLabel(l.x.name),p,i,c;
    if(l.hold)return;
    if(same&&n>2&&r[0]-r[n-1]>=3&&r[n-1]<=r[0]*.75)F.push({i:'hourglass',o:0,x:l.x.name,t:_t('{name}: מ־{a} חזרות ל־{b}',{name:nm,a:r[0],b:r[n-1]}),s:_t('הכוח ירד מהר בין הסטים. עוד חצי דקה עד דקה מנוחה תעזור לשמור עליו.')});
    else if(l.t.w>0&&same&&n>1&&l.p&&(k=nextAdvice(l.x.name,S,+l.x.targetReps))&&k.dir==='up'&&!S.some(function(s){return s.rpe>=9.5;}))R.push(nm);
    else if(l.k==='eq'&&l.t.w>0&&same&&n>2&&l.H.length>2&&l.H.slice(-3).every(function(h){var t=fsaTop(h.sets);return t.w===l.t.w&&t.r>=l.t.r;}))F.push({i:'target',o:2,x:l.x.name,t:_t('{name}: אותו משקל כבר {n} אימונים',{name:nm,n:4}),s:_t('בפעם הבאה לנסות חזרה אחת יותר, רק בסט הראשון.')});
    else if(!used[l.x.name]&&l.t.w>0&&(p=fsaPts(l.H,l.S,e.date,fsaE)).length>2&&p[p.length-1].v>p[0].v*1.04)F.push({i:'spark',o:3,x:l.x.name,t:_t('{name}: התחזקת ב־{p}',{name:nm,p:pfmt(Math.round((p[p.length-1].v/p[0].v-1)*100))}),s:_t('מאז {d}, לפי המשקל והחזרות.',{d:fsaDay(p[0].d)})});
  });
  if(R.length)F.push({i:'target',o:2,t:_t('אפשר להוסיף משקל בפעם הבאה'),s:_t('השלמת את כל החזרות: {list}.',{list:fsaNames(R)})});
  if(P&&v>0&&v>=pv*.98&&P.duration<=150&&e.duration>=15&&P.duration-e.duration>=5&&e.duration<=P.duration*.9)F.push({i:'clock',o:4,t:_t('{n} דקות פחות, בלי להרים פחות',{n:P.duration-e.duration}),s:''});
  /* a muscle that is part of the routine and has been waiting */
  log.forEach(function(l){if(l.date<=e.date)fsqMuscles(l).p.forEach(function(x){var g=MUSCLE_ROLLUP[x.m]||x.m;D[g]=D[g]||{n:0,d:0};D[g].n++;D[g].d=Math.max(D[g].d,l.date);});});
  a=null;Object.keys(D).forEach(function(g){var n=Math.floor((e.date-D[g].d)/864e5);if(D[g].n>1&&n>=8&&n<=28&&(!a||n>a.n))a={g:g,n:n};});
  if(a)F.push({i:'body',o:5,t:_t('{m}: {n} ימים בלי אימון',{m:_t(a.g),n:a.n}),s:_t('שווה לתת לזה מקום באימון הבא.')});
  if(W.n>2)F.push({i:'sun',o:6,t:_t('{n} אימונים השבוע',{n:W.n}),s:''});
  return F.sort(function(x,y){return x.o-y.o;}).slice(0,3);
}
function fsaFindsHTML(F){
  return !F.length?'':'<div class="ws-s fsa-i"><div class="ws-h">'+fsIcon('star')+_t('מה רואים במספרים')+'</div>'+F.map(function(f){return '<div>'+fsIcon(f.i)+'<span><b>'+esc(f.t)+'</b>'+(f.s?'<small>'+esc(f.s)+'</small>':'')+'</span></div>';}).join('')+'</div>';
}
/* ── a walk, a run, a ride: against its own past ── */
function fsaWay(e){
  var x=(e.exercises||[]).filter(function(y){return fsSum(y.sets||[],'dist')>0;})[0],H,p,m=function(S){return fsSum(S,'mins');},d=function(S){return fsSum(S,'dist');},a,b,o={},V;
  if(!x)return null;
  H=fsaHist(x.name,e.date).filter(function(h){return d(h.sets)>0;});a=d(x.sets);
  if(!H.length)return {t:_t('זו נקודת ההתחלה שלך'),s:_t('מהאימון הבא אפשר יהיה לראות כאן בדיוק מה השתנה.')};
  p=H[H.length-1].sets;b=d(p);V=m(x.sets)>0&&m(p)>0?(a/m(x.sets))/(b/m(p)):1;
  if(a>b*1.01){
    o.t=_t('{w} יותר מהפעם הקודמת',{w:fmtDist(a-b)});
    o.s=Math.abs(m(x.sets)-m(p))<=1&&V>1.02?_t('ובאותו זמן, כלומר בקצב מהיר יותר.'):V>1.02?_t('וגם הקצב היה מהיר יותר.'):V>.98?_t('ובלי לאבד קצב.'):'';
  }else if(a>=b*.99)o=V>1.02?{t:_t('אותו מרחק, בקצב מהיר יותר'),s:''}:{t:_t('שמרת על הרמה שלך'),s:_t('אותו מרחק ואותו קצב כמו בפעם הקודמת.')};
  else o=V>1.02?{t:_t('קצר יותר, אבל מהיר יותר'),s:_t('הקצב הממוצע עלה ב־{p}.',{p:pfmt(Math.round((V-1)*100))})}:{t:_t('היום יצא קצר יותר'),s:_t('{w} פחות מהפעם הקודמת.',{w:fmtDist(b-a)})};
  o.p=fsaPts(H,x.sets,e.date,d);
  return o;
}
function fsaWayHTML(e){
  var o=fsaWay(e);
  return !o?'':'<div class="ws-s fsa-h"><h3>'+esc(o.t)+'</h3>'+(o.s?'<p>'+esc(o.s)+'</p>':'')+(o.p&&o.p.length>2?'<div class="fsa-c">'+_t('המרחק שלך בכל פעם')+'</div>'+fsaLine(o.p,fmtDist,''):'')+'</div>';
}
function fsaWayFinds(e){
  var F=[],T=e.tread,left=T&&T.secs,up=0,h=0,all=0,W=fsaWeek(e);
  ((T&&T.q)||[]).forEach(function(x){var s=Math.max(0,Math.min(left,x[1]));left-=s;all+=s;up+=x[2]/3.6*s*x[3]/100;if(x[0]==='h')h+=s;});
  if(up>=10)F.push({i:'steps',t:_t('טיפסת {w} לגובה',{w:fmtDist(up)}),s:_t('בערך כמו לעלות {n} קומות.',{n:Math.round(up/3)})});
  if(h>=60&&h<all)F.push({i:'spark',t:_t('{n} דקות במאמץ גבוה',{n:Math.round(h/60)}),s:_t('מתוך {n} דקות באימון כולו.',{n:Math.round(all/60)})});
  if(W.mins>0)F.push({i:'heart',t:W.mins>=150?_t('{n} דקות אירובי השבוע, מעל ההמלצה',{n:W.mins}):_t('{n} דקות אירובי השבוע',{n:W.mins}),s:_t('ההמלצה לבריאות היא {n} דקות בשבוע.',{n:150})});
  return F;
}
/* the road in words: one line for each part, and the repeats once */
function fsaRoad(e){
  var T=e.tread,R=[],by={};
  ((T&&T.q)||[]).forEach(function(x){var k=x[0]+'|'+(x[0]==='h'?x.slice(1).join('|'):x[0]);if(!by[k]){by[k]={x:x,n:0,s:0};R.push(by[k]);}by[k].n++;by[k].s+=x[1];});
  return R.length<2||R.length>6?'':'<div class="fsa-o">'+R.map(function(r){var x=r.x;return '<div'+(x[0]==='h'?' class="h"':'')+'><b>'+esc(trdPart(x[0],/שיפוע/.test(e.exercises[0].name)?'hill':x[2]>=7?'run':'walk'))+'</b><span>'+(r.n>1&&x[0]==='h'?'<bdi dir="ltr">'+nfmt(r.n)+' × '+wtFace(x[1])+'</bdi>':wtFace(r.s))+'</span><span>'+esc(trdSp(x[2]))+'</span><span>'+(x[3]?pfmt(x[3]):'')+'</span></div>';}).join('')+'</div>';   // i18n-exempt: the library's own id
`],
  ["  else back.forEach(function(s){s.animate([{opacity:0},{opacity:1}],{duration:350});});\n}\n/* the bars say it; the sentence under them is for a tap */\nfunction fsqCmp(h){return h.replace('<div class=\"ws-s\">','<details class=\"ws-s wsq-d\"><summary>').replace('<div class=\"ws-up\">','</summary><div class=\"ws-up\">').replace(/<\\/div>$/,'</details>');}\n",
   `  else back.forEach(function(s){s.animate([{opacity:0},{opacity:1}],{duration:350});});
}
`],
  [`  if(q==='win')h+=fsqMusHTML(entry)+fsqNumsHTML(entry)+(fitHi(entry)?fsHeroHTML(entry,totalVol,_km,_ne,_ns):'')+(entry.together?'<div id="tg-sum">'+tgSummaryHTML(entry)+'</div>':'');
`,
   `  if(q==='win')h+=fsaHeadHTML(entry)+fsaNumsHTML(entry)+fsaExHTML(entry)+fsqMusHTML(entry)+fsaFindsHTML(fsaFinds(entry))+(entry.together?'<div id="tg-sum">'+tgSummaryHTML(entry)+'</div>':'');
`],
  [`  D.forEach(function(d){if(d&&d.up)up++;});
  if(on('did')){
  var hq=h;h='';
`,
   `  D.forEach(function(d){if(d&&d.up)up++;});
  if(!q){
`],
  [`  }else h+=fsCmpHTML(entry,log.slice(0,at),up);
  h=hq+(q?fsqCmp(h):h);
`,
   `  }else h+=fsCmpHTML(entry,log.slice(0,at),up);
`],
  [`    var hd='<b>'+esc(exLabel(ex.name))+'</b>'+(d&&d.pr?'<span class="ws-pr">'+_t('שיא')+'</span>':''),vt=v>0?'<em>'+fsVolTxt(v)+'</em>':'',sn=(ex.sets||[]).length||ex.timed.length;
    h+=(q?'<details class="ws-r wsq-d"><summary class="ws-rn">'+hd+'<em>'+esc(_t('{n} סטים',{n:sn}))+'</em></summary>'+(vt?'<div class="ws-rn">'+vt+'</div>':''):'<div class="ws-r"><div class="ws-rn">'+hd+vt+'</div>')+'<div class="ws-z">';
`,
   `    var hd='<b>'+esc(exLabel(ex.name))+'</b>'+(d&&d.pr?'<span class="ws-pr">'+_t('שיא')+'</span>':''),vt=v>0?'<em>'+fsVolTxt(v)+'</em>':'';
    h+='<div class="ws-r"><div class="ws-rn">'+hd+vt+'</div>'+'<div class="ws-z">';
`],
  [`    h+='</div>'+(d?'<div class="ws-dl'+(d.up?' up':'')+'">'+(d.up?'<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 11V1.5M2 5.5l4-4 4 4"/></svg>':'')+esc(d.t)+'</div>':'')+fsNoteHTML(ex,i)+(q?'</details>':'</div>');
`,
   `    h+='</div>'+(d?'<div class="ws-dl'+(d.up?' up':'')+'">'+(d.up?'<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 11V1.5M2 5.5l4-4 4 4"/></svg>':'')+esc(d.t)+'</div>':'')+fsNoteHTML(ex,i)+'</div>';
`],
  [`  if(at>=0&&on('did'))h+=(k1?fsqCmp:String)(fsCmpHTML(e,log.slice(0,at),0));
`,
   `  if(at>=0&&on('did'))h+=k1?fsaWayHTML(e):fsCmpHTML(e,log.slice(0,at),0);
`],
  [`    h+='<div class="ws-s">'+(k1?'<div class="ws-h">'+fsIcon('timeline')+_t('מה עשית')+'</div>':'')+trdRoute(q,{line:1,h:q.some(function(x){return x.g>3;})?100:58})+'</div>';
`,
   `    h+='<div class="ws-s">'+(k1?'<div class="ws-h">'+fsIcon('timeline')+_t('מה עשית')+'</div>':'')+trdRoute(q,{line:1,h:q.some(function(x){return x.g>3;})?100:58})+(k1?fsaRoad(e):'')+'</div>';
`],
  [`  if(k1==='win'&&at>=0)h+=fsPhotoHTML(e);
`,
   `  if(k1==='win'&&at>=0)h+=fsaFindsHTML(m>0?fsaWayFinds(e):[])+fsPhotoHTML(e);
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
