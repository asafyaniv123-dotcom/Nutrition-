/* fit-log (Asaf, 31 Dec): the log of workouts in "tracking", made of the summary's parts: weeks as beads, one finding a workout, months
 * that fold. Replaces the grid of five weeks. Strings: tools/add-keys-log.mjs
 * Run: node tools/patches/fit-log.mjs [file] [--reverse]   (after stretch-last.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`  font-weight:700;color:var(--nu-muted);
  box-shadow:-2px -2px 5px var(--nu-lit),2px 3px 6px var(--nu-shade-soft)}
`,
   `  font-weight:700;color:var(--nu-muted);
  box-shadow:-2px -2px 5px var(--nu-lit),2px 3px 6px var(--nu-shade-soft)}
/* the log of workouts, on the summary's ground and of its parts */
.wsm.flg{padding-bottom:24px}
.wsm.flg .ws-s{margin-top:0;margin-bottom:15px}
.flg-t{text-align:center}
.flg-t .ws-dish{margin-bottom:12px}
.flg-t h3{margin:0;font-size:22px;font-weight:800;line-height:1.25;text-wrap:balance}
.flg-t p{margin:3px 0 0;font-size:15px;font-weight:700;color:var(--nu-muted)}
.flg-g{display:flex;justify-content:space-between;gap:4px;margin:13px 2px 0}
.flg-g span{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center}
.flg-g i{position:relative;width:21px;height:calc(var(--n)*17px + 5px);border-radius:12px;box-shadow:inset 2px 2px 5px var(--nu-shade),inset -2px -2px 4px var(--nu-lit)}
.flg-g u{position:absolute;left:3px;bottom:calc(3px + var(--i)*17px);width:15px;height:15px;border-radius:50%;background:radial-gradient(circle at 35% 28%,#fff0cf,#f3bd62 42%,#dd8f22 88%);box-shadow:1px 2px 3px rgba(150,105,40,.4)}
.flg-g .now i{box-shadow:inset 2px 2px 5px var(--nu-shade),inset -2px -2px 4px var(--nu-lit),0 0 0 2px rgba(240,169,46,.5)}
.flg-g small{height:15px;margin-top:7px;font-size:11.5px;font-weight:700;line-height:1.2;white-space:nowrap;color:var(--nu-muted)}
.flg-g .now small{color:var(--nu-ink)}
.flg .fsa-n>div:not(.ws-dish)+div{border-inline-start:1px solid rgba(143,136,126,.28)}
.flg .fsa-n b{font-size:23px}
.flg .fsa-n small,.flg .fsa-n em{font-size:13.5px}
.flg-cap{margin:13px 0 9px;padding-top:12px;border-top:1px solid rgba(143,136,126,.24);font-size:13.5px;font-weight:700;color:var(--nu-muted)}
.wsm.flg .flg-m{padding:6px 14px}
.wsm .flg-h{display:flex;align-items:center;gap:9px;position:relative;width:100%;min-height:46px;padding:0 2px;padding-inline-end:26px;text-align:start}
.flg-h b{font-size:19px;font-weight:800}
.flg-h small{margin-inline-start:auto;font-size:13.5px;font-weight:700;color:var(--nu-muted)}
.flg-h:after{content:"";position:absolute;inset-inline-end:6px;top:16px;width:8px;height:8px;border:solid var(--nu-muted);border-width:0 2px 2px 0;transform:rotate(45deg)}
.flg-h[aria-expanded=true]:after{top:21px;transform:rotate(225deg)}
.wsm .flg-r{display:flex;align-items:center;gap:12px;width:100%;min-height:80px;padding:9px 0;text-align:start;border-top:1px solid rgba(143,136,126,.24)}
.flg-w{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.flg-w>b{font-size:17px;font-weight:800;line-height:1.25}
.flg-f{display:flex;flex-wrap:wrap;align-items:center;gap:1px 7px;font-size:14.5px;font-weight:600;line-height:1.35}
.flg-f strong{font-weight:800}
.flg-w .ws-pr{display:inline-block;margin-inline-start:4px;vertical-align:1px;white-space:nowrap}
.flg-w>small{font-size:13px;font-weight:600;color:var(--nu-muted)}
.flg .wsh-a{width:62px;height:62px}
.flg .wsh-a .f{top:8px;height:45px}
.flg .wsh-a .c{inset:6px;width:50px;height:50px}
.flg .wsh-a .d{left:10px;top:19px;width:42px}
.flg .wsh-a .b{left:6px;top:6px;width:50px;height:50px}
.flg .wsh-a .b img{top:3px;height:122px}
.flg .wsh-a.lo .b img{top:-52px}
.flg .wsh-a.ph img{inset:5px;width:52px;height:52px;border-radius:50%;object-fit:cover;filter:none}
.flg-c{direction:ltr;flex:none;width:34px;height:34px;overflow:hidden;border-radius:50%;opacity:.92}
.flg-c .rfq-f{display:block;width:60px;height:60px;transform-origin:0 0;transform:scale(.57);background-repeat:no-repeat;background-size:300px 210px;background-position:calc(var(--fi) * -60px) -150px;-webkit-mask:radial-gradient(closest-side,#000 71%,transparent 77%);mask:radial-gradient(closest-side,#000 71%,transparent 77%)}
`],
  [`  '{n} פריטים נוספו':{one:'פריט אחד נוסף',two:'שני פריטים נוספו',other:'{n} פריטים נוספו'},
`,
   `  '{n} פריטים נוספו':{one:'פריט אחד נוסף',two:'שני פריטים נוספו',other:'{n} פריטים נוספו'},
  '{n} שיאים':{one:'שיא אחד',two:'שני שיאים',other:'{n} שיאים'},
  'שיאים':{one:'שיא',two:'שיאים',other:'שיאים'},
  '{n} שבועות ברצף עם אימון':{one:'שבוע אחד עם אימון',two:'שבועיים ברצף עם אימון',other:'{n} שבועות ברצף עם אימון'},
`],
  [`  document.body.classList.toggle('fit-sumv',_fitView==='summary'||_fitView==='talk');   /* the summary stands on its render's own ground */
`,
   `  document.body.classList.toggle('fit-sumv',/^(summary|talk|history)$/.test(_fitView));   /* the summary stands on its render's own ground */
`],
  [`    '<span><i class="k-now"></i>'+_t('היום')+'</span></div>'+
    '</div>';
}
`,
   `    '<span><i class="k-now"></i>'+_t('היום')+'</span></div>'+
    '</div>';
}
/* ── THE LOG OF WORKOUTS (31 Dec) ──
   Asaf, once every kept workout opened in the new summary: the list "no longer feels like the same kind of thing, I want it
   related, and more interesting as tracking". So it stands on the summary's ground and is made of its parts. At the top, the
   weeks: a bead for every workout, and how many weeks in a row had one. Under it a row for each workout: what it was, drawn;
   the one thing it is remembered for; when, how long, and how it felt. All of it is read from the log. */
var _flgC={},_flgS='',_flgOpen={};   // what was found is kept until the log changes
function flgWeek(back){return dayShift(-appNow().getDay()-back*7);}   // the first day of the week, that many weeks ago
/* the finding of a workout: a record first, then what changed since last time, then simply what was done */
function flgFind(e){
  var o,m=fitMetres(e),n=0,H,v;
  if(e.timer)return {t:e.rounds?_t('{n} סבבים',{n:e.rounds}):''};
  if(e.follow){(e.exercises||[]).forEach(function(x){n+=(x.timed||[]).length;});return {t:_t('{n} סטים',{n:n})};}
  if(m>0&&!fsVol(e)){
    H=loadWorkoutLog().filter(function(x){return x.date<e.date&&fitMetres(x)>0&&x.name===e.name;}).map(fitMetres);
    v=H.length?m-H[H.length-1]:0;n=Math.max.apply(null,H.concat(0));
    return {r:H.length&&m>n*1.01?1:0,b:'',v:fmtDist(m),t:v>m*.01?_t('{w} יותר',{w:fmtDist(v)}):''};
  }
  o=fsaHead(e);
  n=fsaLifts(e).filter(function(l){return /^[wer]$/.test(l.k);}).length;
  if(o&&o.x)return {r:n,b:o.n,v:o.v,t:o.pr?'':o.t};
  v=fsVol(e);
  if(!loadWorkoutLog().some(function(x){return x.date<e.date;}))return {t:_t('האימון הראשון שלך כאן')};
  (e.exercises||[]).forEach(function(x){H=(H||0)+(x.sets||[]).length;});
  return {t:v>0?_t('{u} נפח',{u:fsVolTxt(v)}):_t('{n} סטים',{n:H||0})};
}
function flgGet(e){var k=e.date+'|'+e.name+'|'+(e.exercises||[]).length+'|'+Math.round(fsVol(e)+fitMetres(e));return _flgC[k]||(_flgC[k]=flgFind(e));}
function flgArt(e){
  var m=fsqMuscles(e).p[0],lo=m&&/^(quads|hamstrings|glutes|calves|adductors|abductors)/.test(MU_ART[m.m]||'');
  if(e.photo)return '<span class="wsh-a ph">'+photoImg(e.photo,'alt=""')+'</span>';
  return '<span class="wsh-a'+(lo?' lo':'')+'" style="background-image:url('+liveBase()+'assets/fit/sum/dish.webp)" aria-hidden="true">'+fsHeroArt(e,m?0:fsVol(e),fitMetres(e))+'</span>';
}
function flgRow(e,i){
  var f=flgGet(e),nm=e.timer?wtPlanLabel(e.timer):e.type?wtLabel(e.type):e.name;
  return '<button class="flg-r" onclick="fitOpenSummary('+i+')">'+flgArt(e)+'<span class="flg-w"><b>'+esc(nm)+(f.r?' <span class="ws-pr">'+(f.r>1?_t('{n} שיאים',{n:f.r}):_t('שיא'))+'</span>':'')+'</b>'+
    (f.b||f.v||f.t?'<span class="flg-f">'+(f.b||f.v?'<span>'+esc(f.b)+(f.v?' <strong>'+esc(f.v)+'</strong>':'')+'</span>':'')+(f.t?'<span>'+esc(f.t)+'</span>':'')+'</span>':'')+
    '<small>'+esc(dfmt(new Date(e.date),{weekday:'long',day:'numeric',month:'numeric'}))+(e.duration>0?' · '+_t('{n} דקות',{n:e.duration}):'')+'</small></span>'+
    (e.feel?'<span class="flg-c" aria-label="'+esc(fitFeelWord(+e.feel,e))+'">'+rfqFace(e.feel-1)+'</span>':'')+'</button>';
}
/* eight weeks, each a groove with a bead for every workout in it: left to right in every language, like every line of progress here */
function flgWeeks(log){
  var N=[],i,k,mx=4,run=0,d,h='',on={},t,sub;
  log.forEach(function(e){d=weekStartOf(appDayOf(e.date));on[d]=(on[d]||0)+1;});
  for(i=0;i<8;i++){N.unshift({d:flgWeek(i),n:on[flgWeek(i)]||0});mx=Math.max(mx,Math.min(7,N[0].n));}
  for(i=on[flgWeek(0)]?0:1;on[flgWeek(i)];i++)run++;
  k=N[7].n;
  t=!log.length?_t('עדיין לא ביצעת אימון'):run>1?_t('{n} שבועות ברצף עם אימון',{n:run}):k?_t('{n} אימונים השבוע',{n:k}):_t('הקצב שלך');
  if(k)sub=run>1?_t('{n} אימונים השבוע',{n:k}):'';
  else if(run)sub=_t('אימון אחד השבוע, והרצף ממשיך.');
  else sub=_t('אימון אחד השבוע, והרצף מתחיל.');
  h='<h3>'+esc(t)+'</h3>'+(sub?'<p>'+esc(sub)+'</p>':'')+'<div class="flg-g" dir="ltr" aria-hidden="true">';
  N.forEach(function(w,j){
    h+='<span'+(j===7?' class="now"':'')+'><i style="--n:'+mx+'">';
    for(i=0;i<Math.min(mx,w.n);i++)h+='<u style="--i:'+i+'"></u>';
    h+='</i><small>'+(j===7?_t('השבוע'):j%2||j===6&&_t('השבוע').length>7?'':esc(fmtDayShort(new Date(w.d+'T12:00:00'))))+'</small></span>';
  });
  return h+'</div>';
}
/* thirty days beside the thirty before them: a calendar month would begin every month by losing */
function flgNums(log){
  var now=Date.now(),D=30*864e5,sum=function(a,b){var o={n:0,m:0,r:0,k:0};log.forEach(function(e){if(e.date>a&&e.date<=b){o.n++;o.m+=+e.duration||0;o.k+=fitMetres(e);o.r+=flgGet(e).r||0;}});return o;},
      a=sum(now-D,now+864e5),b=sum(now-2*D,now-D),cell=function(v,l,p){return '<div><b>'+v+'</b><small>'+l+'</small>'+(p?'<em>'+esc(_t('קודם {n}',{n:p}))+'</em>':'')+'</div>';};
  if(!a.n)return '';
  return '<div class="flg-cap">'+(b.n?_t('{n} הימים האחרונים, לעומת {n} שלפניהם',{n:30}):_t('{n} הימים האחרונים',{n:30}))+'</div><div class="fsa-n">'+cell(nfmt(a.n),_t('אימונים',{n:a.n}),b.n&&nfmt(b.n))+cell(nfmt(a.m),_t('דקות|סיכום אימון',{n:a.m}),b.m&&nfmt(b.m))+
    (a.r||!a.k?cell(nfmt(a.r),_t('שיאים',{n:a.r}),b.n&&nfmt(b.r)):cell(nfmt(toDisplayDist(a.k),{maximumFractionDigits:1}),esc(distUnit()),b.k&&nfmt(toDisplayDist(b.k),{maximumFractionDigits:1})))+'</div>';
}
function flgToggle(k){_flgOpen[k]=!_flgOpen[k];var y=window.scrollY;renderFitness();window.scrollTo(0,y);}
`],
  [`  var log=loadWorkoutLog();
  var h='<div style="padding-bottom:20px">';
  // one header (1 Dec): the tab says which - history
  /* ALWAYS, including with nothing logged. The panel answers "have I been
     showing up", and "not yet" is an answer - the one worth seeing most. It
     used to be replaced by a line of grey text, so the first thing a new
     person met was the absence of the thing that is supposed to pull them
     in. Five empty weeks say it better than a sentence about emptiness. */
  h+=fitRhythmHTML(log);
  if(log.length===0)h+='<div style="text-align:center;padding:28px 20px;color:var(--muted)">'+_t('עדיין לא ביצעת אימון')+'</div>';
  for(var i=log.length-1;i>=0;i--){
    var entry=log[i];var d=new Date(entry.date);
    var vol=entry.exercises.reduce(function(a,ex){return a+ex.sets.reduce(function(b,s){return b+(s.weight||0)*(s.reps||0);},0);},0);
    h+='<div class="wh-c" onclick="fitOpenSummary('+i+')">';
    h+='<div class="wh-t">';
    h+='<div class="wh-n">'+esc(entry.timer?wtPlanLabel(entry.timer):entry.type?wtLabel(entry.type):entry.name)+(entry.follow&&entry.name!==_t('אימון על זמן')?' <span class="wh-gt">'+esc(_t('אימון על זמן'))+'</span>':'')+'</div>';
    /* THE DELETE IS GONE FROM HERE, and it was the second thing read on every
       card. The whole card is a click target, so a 44px destructive control
       on its face - in the only strong colour on the screen - was a mis-aim
       away from throwing a workout out. It needed stopPropagation exactly
       because it was in the way. It lives in the summary now, beside
       "reopen and keep editing", where the workout is in front of her and
       the press is a decision rather than a slip. */
    h+='<div class="wh-d8">'+fmtDay(d)+'</div>';
    h+='</div>';
    h+='<div class="wh-f">';
    if(entry.exercises.length)h+='<span>'+_t('{n} תרגילים',{n:entry.exercises.length})+'</span>';
    /* A count beside a noun that never inflected, and the number raw with it.
       The plural key already existed and is used elsewhere; "דק" was its only
       call site and goes.

       GUARDED, because a workout logged before finishWorkout recorded a
       duration has no .duration at all - and _t leaves a hole it was given
       no value for exactly as it found it, so the row read "{n} דקות" in
       Hebrew, as text. The sibling call twenty lines up already tested
       s.mins>0 for the same reason. A workout with no recorded minutes says
       nothing about minutes, which is true; it still says what it was, when,
       how many exercises and how much volume. */
    if(entry.duration>0)h+='<span>'+_t('{n} דקות',{n:entry.duration})+'</span>';
    if(entry.follow)h+='<span class="wh-v">'+_t('{n} סטים',{n:entry.exercises.reduce(function(a,ex){return a+((ex.timed||[]).length);},0)})+'</span>';
    else if(!vol&&fitMetres(entry)>0)h+='<span class="wh-v">'+esc(fmtDist(fitMetres(entry)))+'</span>';
    else if(entry.exercises.length)h+='<span class="wh-v">'+nfmt(volDisp(vol))+' '+_t('{u} נפח',{u:weightUnit()})+'</span>';
    h+='</div>';
    h+='<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:5px">';
    for(var ei=0;ei<entry.exercises.length;ei++){
      var ex=entry.exercises[ei];
      var best=ex.sets.reduce(function(mx,s){return Math.max(mx,s.weight||0);},0);
      h+='<div class="wh-x">'+esc(exLabel(ex.name))+(best?' '+fmtWeight(best):'')+'</div>';
    }
    h+='</div></div>';
  }
  h+='</div>';
  document.getElementById('content').innerHTML=h;
`,
   "  var log=loadWorkoutLog(),h='<div class=\"wsm flg\">',M=[],i,k,m,shown=0;\n  k=localStorage.getItem('fit_log')||'';if(k!==_flgS){_flgS=k;_flgC={};}\n  h+='<div class=\"ws-s flg-t\">'+(log.length?'':'<div class=\"ws-dish\" style=\"background-image:url('+liveBase()+'assets/fit/sum/dish.webp)\"><div class=\"ws-mip\" id=\"ws-mip\"></div></div>')+flgWeeks(log)+flgNums(log)+'</div>';\n  for(i=log.length-1;i>=0;i--){k=appDayOf(log[i].date).slice(0,7);m=M[M.length-1];if(!m||m.k!==k)M.push(m={k:k,L:[]});m.L.push(i);}\n  /* the newest months stand open until there is a screenful or two; an older one is a line that opens */\n  M.forEach(function(m,j){\n    var auto=shown<8,open=_flgOpen[m.k]?!auto:auto,d=new Date(m.k+'-15T12:00:00');\n    if(auto)shown+=m.L.length;\n    h+='<div class=\"ws-s flg-m\"><button class=\"flg-h\" aria-expanded=\"'+open+'\" onclick=\"flgToggle(\\''+m.k+'\\')\"><b>'+esc(dfmt(d,d.getFullYear()===appNow().getFullYear()?{month:'long'}:{month:'long',year:'numeric'}))+'</b><small>'+_t('{n} אימונים',{n:m.L.length})+'</small></button>'+\n      (open?m.L.map(function(i){return flgRow(log[i],i);}).join(''):'')+'</div>';\n  });\n  document.getElementById('content').innerHTML=h+'</div>';\n  hydratePhotos();\n  if(!log.length)beemMount(document.getElementById('ws-mip'));\n"],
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
