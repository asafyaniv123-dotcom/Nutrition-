/* ── HOW IT FELT, FOR ONE EXERCISE (31 Dec) ──
   Asaf wrote that the back raise was very easy and got the same target again: the target was worked out from weights and
   reps alone. Now it hears three things: what was written, the 1-10 of each set, and the workout as a whole.
   A number on the 1-10 scale, or null when nothing was said. */
var FELT_EASY=/ממש קל|קל מדי|קל מאוד|מאוד קל|קליל|(?:way )?too easy|(?:very|really|super|so) easy|viel zu leicht|zu leicht|(?:sehr|total) leicht|(?:muy|demasiado) f[aá]cil|(?:tr[eè]s|trop) facile|(?:molto|troppo) facile|(?:muito|f[aá]cil) (?:f[aá]cil|demais)|とても(?:簡単|楽)|(?:簡単|楽)すぎ|太(?:容易|轻松|輕鬆|简单|簡單|轻|輕)|很(?:容易|轻松|輕鬆|简单|簡單)|سهل(?:ة)? جد|سهل(?:ة)? للغاية/i,   // i18n-exempt: words a person writes
    FELT_OK=/(?:היה|הרגיש|לי) קל(?! יותר|[א-ת])|היו קלות|(?:was|felt) easy(?!er)|war leicht(?!er)|fue f[aá]cil|[eé]tait facile|era facile|foi f[aá]cil|(?:簡単|楽)だった|كان سهل/i,   // i18n-exempt: words a person writes
    FELT_HARD=/קשה מדי|ממש קשה|קשה מאוד|מאוד קשה|כבד מדי|too (?:hard|heavy)|(?:very|really|super|so) hard|zu schwer|sehr schwer|(?:muy|demasiado) (?:dif[ií]cil|pesado)|(?:tr[eè]s|trop) (?:dur|lourd|difficile)|(?:molto|troppo) (?:difficile|pesante)|(?:muito|pesado) (?:dif[ií]cil|pesado|demais)|(?:きつ|重)すぎ|太(?:难|難|重)|صعب(?:ة)? جد|ثقيل(?:ة)? جد/i,   // i18n-exempt: words a person writes
    FELT_NOT=/(?:^|\s)(?:לא|not|n't|nicht|kein|no|pas|non|não|不|没|ليس|لم)(?:\s+\S+){0,2}\s*$/i;   // i18n-exempt: words a person writes
function feltIn(t){
  var L=[[FELT_EASY,2],[FELT_HARD,9.5],[FELT_OK,5]],i,m;
  for(i=0;i<L.length;i++){m=L[i][0].exec(t);if(m&&!FELT_NOT.test(t.slice(0,m.index)))return L[i][1];}
  return null;
}
/* free words name the exercise as people name it (כיסא קומר, hip thrust): the longest name that is there wins.
   What was felt belongs to the exercise in the same clause, or to the one named just before it. */
function feltNamed(text,names){
  var out={},last=[],W=names.map(function(n){var e=exByName(n);return foodKey([n,exLabel(n)].concat(e&&e.aka||[]).join(' ')).split(' ').filter(function(w,i,L){return w.length>3&&L.indexOf(w)===i;});});
  String(text||'').split(/(?<=\?)|[.,;!\n،。、，]+|\s(?=אבל\s|but\s)/).forEach(function(c){
    var k=' '+foodKey(c.replace(/כסא/g,'כיסא'))+' ',best=0,at=[],f;   // i18n-exempt: two spellings of one word
    if(/\?\s*$/.test(c)||!c.trim())return;
    names.forEach(function(n){
      var e=exByName(n),A=[n,exLabel(n)].concat(e&&e.aka||[],e&&e.t?Object.keys(e.t).map(function(l){return e.t[l];}):[]),b=0;
      A.forEach(function(a){a=foodKey(a);if(a.length>2&&a.length>b&&k.indexOf(a)>=0)b=a.length;});
      if(b>best){best=b;at=[n];}else if(b&&b===best)at.push(n);
    });
    /* or by one word that only this exercise has here: "the squat was too hard" */
    if(!best)names.forEach(function(n,i){if(W[i].some(function(w){return k.indexOf(w)>=0&&W.every(function(o,j){return j===i||o.indexOf(w)<0;});}))at.push(n);});
    f=feltIn(c);
    if(f!=null)(at.length?at:last).forEach(function(n){out[n]=f;});
    last=at.length?at:f!=null?[]:last;
  });
  return out;
}
function fitFelt(nm,sets,en){
  var R=(sets||[]).map(function(s){return s.rpe;}).filter(function(v){return v!=null&&isFinite(v);}),t,o,x,f=null;
  if(en){
    /* said in the talk, then in the note on the workout, then in the exercise's own note if it was written this time */
    try{o=JSON.parse(localStorage.getItem(FTK_KEY)||'null');}catch(e){}
    t=o&&o.at===en.date&&Array.isArray(o.m)?o.m.filter(function(m){return m.w==='u';}).map(function(m){return m.x;}).reverse():[];
    t.concat(en.note||'').some(function(q){if(!q)return false;f=feltNamed(q,(en.exercises||[]).map(function(y){return y.name;}))[nm];return f!=null;});
    if(f!=null)return f;
    x=(en.exercises||[]).filter(function(y){return y.name===nm;})[0];
    if(x&&x.note&&!loadWorkoutLog().some(function(l){return l.date<en.date&&(l.exercises||[]).some(function(y){return y.name===nm&&y.note===x.note;});})){f=feltIn(x.note);if(f!=null)return f;}
  }
  if(R.length)return Math.max.apply(null,R);
  return en&&+en.hard===1?5:null;
}
/* ── WHAT TO AIM AT NEXT TIME, AND WHY ──
   All the sets done: the weight goes up a step, 2 to 10 per cent where the plates allow (ACSM, Progression models, 2009).
   How hard it was sets the size: easy goes up more, to the last rep waits one more time (Helms 2018 moves the load 4 per
   cent for each point of the 1-10 scale). Without a weight the reps go up instead, which builds as well (Plotkin 2022).
   en: the workout itself, for how it felt. Everything that speaks of a next time reads this one function. */
function nextAdvice(exName,sets,target,en){
  var g=fitGoal(),hi=+target>0?+target:g.hi,done=(sets||[]).filter(function(s){return (s.reps||0)>0;}),
      hold=fitHold(exName),top,w,lo,mx,E,step,n,r,u,cap,W=function(v){return fmtWeight(v).replace(/ /g,'\u00a0');},tired=!!en&&fitTooHard(en);
  if(!done.length)return null;
  top=done.reduce(function(a,s){return (s.weight||0)>(a.weight||0)?s:a;},done[0]);w=+top.weight||0;
  lo=Math.min.apply(null,done.map(function(s){return +s.reps;}));mx=Math.max.apply(null,done.map(function(s){return +s.reps;}));
  E=fitFelt(exName,done,en);
  if(w>0){
    // an isolation movement moves in smaller steps than a compound one
    step=/הרחק|הרמה קדמית|פרפר|כפיפת מרפק|פשיטת מרפק|בעיטת|כפיפת שורש|כפיפת ריכוז|משיכת כתפיים/.test(exName)?Math.max(1.25,g.step/2):g.step;
    var nxa={w:w,r:+target>0?hi:done[0].reps,dir:'hold',t:''+_t('אותו משקל שוב')+''};
    if(lo>=hi){
      if(tired||E>=9.5)nxa.why=tired?_t('האימון היה קשה מדי'):_t('היה עד הסוף, אז עוד פעם');
      else{
        n=E!=null&&E<=5?Math.max(step,Math.round(w*(E<=3?.15:.08)/step)*step):step;
        if(/סיוע/.test(exName)){nxa.w=Math.max(0,w-n);nxa.why=_t('הצלחת {r}, אז פחות עזרה',{r:hi});nxa.t=_t('רד ל־{w}',{w:fmtWeight(nxa.w)});}   // i18n-exempt: the library's own word
        else{nxa.w=w+n;nxa.t=_t('העלה ל־{w}',{w:fmtWeight(nxa.w)});nxa.why=E!=null&&E<=5?_t('{w} היה קל',{w:W(w)}):_t('הצלחת {r} עם {w}',{r:hi,w:W(w)});}
        nxa.dir='up';
      }
    }else if(E!=null&&E<=5){nxa.r=hi;nxa.why=_t('היה קל, אבל קודם {r} בכל סט',{r:hi});}
    else if(mx<g.lo&&!/סיוע/.test(exName)){nxa.dir='down';nxa.w=Math.max(0,w-step);nxa.t=_t('רד ל־{w}',{w:fmtWeight(nxa.w)});nxa.why=_t('{w} היה כבד מדי',{w:W(w)});}   // i18n-exempt: the library's own word
    else{nxa.r=Math.min(hi,lo+2);nxa.why=tired?_t('האימון היה קשה מדי'):_t('קודם {r} בכל סט',{r:hi});}
    return nxa;
  }
  /* no weight: the reps, or the seconds, are what goes up */
  u=hold?5:1;cap=Math.max(hold?60:20,hi);
  if(tired||E>=9.5)return {dir:'hold',w:0,r:lo,t:''+_t('אותו דבר שוב')+'',why:tired?_t('האימון היה קשה מדי'):_t('היה עד הסוף, אז עוד פעם')};
  if(lo>=cap)return {dir:'hold',w:0,r:lo,t:''+_t('להוסיף משקל או גרסה קשה יותר')+'',why:''+_t('כדאי להוסיף משקל או לבחור גרסה קשה יותר')+''};
  n=E!=null&&E<=5;
  r=n?Math.max(hi,lo+u*(E<=3?(hold?3:4):2)):lo>=hi?lo+u:Math.min(hi,lo+2*u);r=Math.min(cap,r);
  return {dir:'up',w:0,r:r,t:hold?_t('{n} שניות',{n:r}):_t('{n} חזרות',{n:r}),
    why:n?(hold?_t('{r} שניות היו קלות',{r:lo}):_t('{r} חזרות היו קלות',{r:lo})):
        lo>=hi?_t('הצלחת {r} בכל סט',{r:lo}):hold?_t('קודם {r} שניות בכל סט',{r:hi}):_t('קודם {r} בכל סט',{r:hi})};
}
