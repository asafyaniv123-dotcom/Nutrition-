// node tools/patches/tmz-rules.mjs [--undo]  - Asaf's final rules for the timed workout (19 Dec), exercise-sheets/generator/rules-final.md,
// with his three answers: 26 sets win (from 30 min: circuit A x3 + circuit B x2), the aerobic station is a jump that is a squat,
// and a short workout has 2 rounds. tmzPick is rewritten; the old pick stays as tmzPickGrp for the command line's "part of the body".
// The region from tmzPick to the preview is replaced whole; its old text is kept in tmz-rules.orig.txt so --undo restores the file
// byte for byte. Every other edit is an exact anchor.
import fs from 'fs';
const F = 'dev/index.html', UNDO = process.argv.includes('--undo'), ORIG = 'tools/patches/tmz-rules.orig.txt';
let s = fs.readFileSync(F, 'utf8'); const EOL = s.includes('\r\n') ? '\r\n' : '\n';
const L = (t) => t.replace(/\r?\n/g, EOL);
const A0 = '/* THE WORKOUT, from the library as it is today */' + EOL + 'function tmzPick(s){', A1 = '/* the label over the name and the line under it, for a built workout\'s three parts */';
const B0 = '/* THE RULES (19 Dec)', B1 = A1;

const NEW_CODE = L(String.raw`/* THE RULES (19 Dec) - Asaf's final version, as he wrote it (exercise-sheets/generator/rules-final.md), and his three answers.
   A circuit is five stations, one for each pattern he named, in an order that goes large to small and never puts one group
   twice in a row: legs, push, hinge, pull, core. In medium and hard the legs station is a jump that is a squat - his answer:
   one exercise that is both, so the aerobic station is not a sixth. Under 30 minutes one circuit of 4 or 3 rounds, and 2 when
   short; from 30, circuit A in 3 rounds and then circuit B, other exercises, in 2 - 25 sets, because his 26 wins. What a rule
   cannot have with this equipment is replaced by the nearest, and the preview says so in one sentence. */
var TMZ_SLOT=[['legs',['squat','single-leg'],'leg'],['push',['push-h','push-v'],'push'],['hinge',['hinge'],'leg'],['pull',['pull'],'pull'],['core',['core','rotation'],'core']];   // i18n-exempt: the library's pattern keys
var TMZ_BIG={'ארבע ראשי':1,'ירך אחורית':1,'ישבן':1,'מקרבים':1,'מרחיקים':1,'חזה':1,'רחב גבי':1,'מעוינים וטרפז אמצעי':1,'זוקפי גב':1};   // i18n-exempt: stored muscles, compared
var TMZ_SMALL={'כתפיים':1,'כתף אחורית':1,'יד קדמית':1,'יד אחורית':1,'אמה':1,'שוקיים':1,'טרפז עליון':1};   // i18n-exempt: stored muscles, compared
var TMZ_LVOK={easy:{'מתחיל':1},mid:{'מתחיל':1,'בינוני':1},hard:{'מתחיל':1,'בינוני':1,'מתקדם':1}};   // i18n-exempt: the library's level values, compared
/* the muscles an exercise works, the aerobic label left out: the first takes the set, the others half of it (rule 7) */
function tmzMus(e){var o=[],m=(e.m||[]).concat(e.m2||[]);for(var i=0;i<m.length;i++)if(m[i]!=='אירובי'&&o.indexOf(m[i])<0)o.push(m[i]);return o;}   // i18n-exempt: a stored muscle, compared
function tmzPrim(e){return tmzMus(e)[0]||'';}
/* an exercise that needs something besides her body and the floor - only what she chose ever reaches the pick */
/* the stations of the last build, put last in the next one (rule 12) */
var TMZ_LAST={};
function tmzGear(e){return (e.q||[]).some(function(t){return t!=='משקל גוף'&&t!=='מזרן';});}   // i18n-exempt: equipment tags, compared
/* a jump that is a squat: the legs station and the aerobic one at once */
function tmzJump(e){return e.pt==='cardio'&&TMZ_GRP[tmzPrim(e)]==='leg'&&/סקוואט|קפיצה לרוחק|קפיצה לקופסה|לאנג/.test(e.n||'');}   // i18n-exempt: the library's names, matched
function tmzAdd(cnt,e,R){var m=tmzMus(e);cnt.d[m[0]]=(cnt.d[m[0]]||0)+R;for(var i=1;i<m.length;i++)cnt.h[m[i]]=(cnt.h[m[i]]||0)+R/2;}
/* rules 6 and 8: 6 direct sets a muscle at most, 11 with the halves; a small muscle never more than the largest large one */
function tmzFit(cnt,e,R){
  var c={d:JSON.parse(JSON.stringify(cnt.d)),h:JSON.parse(JSON.stringify(cnt.h))},k,big=0;
  for(k in cnt.d)if(TMZ_BIG[k]&&cnt.d[k]>big)big=cnt.d[k];
  tmzAdd(c,e,R);
  var p=tmzPrim(e);if(TMZ_SMALL[p]&&c.d[p]>big)return false;
  for(k in c.d)if(c.d[k]>6||c.d[k]+(c.h[k]||0)>11)return false;
  for(k in c.h)if((c.d[k]||0)+c.h[k]>11)return false;
  return true;
}
/* the counts of a pick, one station left out (the one being swapped) */
function tmzCount(p,cc,kk){
  var cnt={d:{},h:{}};
  p.circ.forEach(function(C,c){C.st.forEach(function(e,k){if(c!==cc||k!==kk)tmzAdd(cnt,e,C.R);});});
  return cnt;
}
/* the length of a plan before it is picked: warm-up and stretches have no rest, a round ends on the long rest */
function tmzEst(s,Rs,W,Cn){
  var pace=TMZ_PACE[s.lvl],work=pace[0],rest=pace[1],rr=pace[2],n=W+Cn,r=0;
  Rs.forEach(function(R){n+=R*5;r+=R;});
  return GT_PREP+n*(work+rest)-(W+Cn)*rest+(r-1)*(rr-rest);
}
/* may e stand where old stands: the same slot, the same jump, the same nearest-pull */
function tmzSame(p,kind,e){
  if(kind==='pullalt')return TMZ_GRP[tmzPrim(e)]==='pull'&&!!TMZ_BIG[tmzPrim(e)]&&e.pt!=='pull'&&e.pt!=='cardio';
  if(kind==='legsjump')return tmzJump(e);
  if(kind==='hingeback')return e.pt==='hinge'&&tmzPrim(e)==='זוקפי גב';   // i18n-exempt: a stored muscle, compared
  var S=TMZ_SLOT.filter(function(x){return x[0]===kind;})[0];
  /* the pattern AND the group its first muscle belongs to: a back extension is not the core, a good morning led by the lower
     back is not the hinge station - otherwise two back exercises meet and rule 10 breaks */
  return !!S&&S[1].indexOf(e.pt)>=0&&e.pt!=='cardio'&&TMZ_GRP[tmzPrim(e)]===S[2];
}
function tmzPick(s){
  if(s.grp&&s.grp.length){
    var o=tmzPickGrp(s);
    return o?{work:o.work,rest:o.rest,rr:o.rest,warm:o.warm,cool:o.cool,circ:[{st:o.main,R:o.R}],alt:o.alt,notes:[],out:[]}:null;
  }
  var pace=TMZ_PACE[s.lvl],work=pace[0],rest=pace[1],rr=pace[2],ok={'משקל גוף':1,'מזרן':1},lim=genLimitSet(),back=s.back||{},i,j,e;   // i18n-exempt: equipment tags, compared
  for(i=0;i<TMZ_EQ.length;i++)if(s.eq.indexOf(TMZ_EQ[i][0])>=0)for(j=0;j<TMZ_EQ[i][1].length;j++)ok[TMZ_EQ[i][1][j]]=1;
  /* rule 13: every piece of kit an exercise needs is in her answer */
  function kit(e){
    if(!e||e.st||!EX_DEMO[exDemoId(e)])return false;
    if(TMZ_NEED[e.id]&&s.eq.indexOf(TMZ_NEED[e.id])<0)return false;
    var q=e.q||[];for(var k=0;k<q.length;k++)if(!ok[q[k]])return false;
    return !!TMZ_GRP[(e.m||[])[0]];
  }
  var kitted=exShown().filter(kit);
  /* rule 14: what she marked as hurting, and what her health rules out, stays out - unless she brought it back */
  var kept=hlAdjust(kitted.map(function(e){return {name:e.n};})).exs.map(function(x){return x.name;}),out=[];
  var all=kitted.filter(function(e){if((lim[e.id]||kept.indexOf(e.n)<0)&&!back[e.id]){out.push(e);return false;}return true;});
  /* the warm-up: gentle and whole-body (rule 1) */
  var W=s.min<=15?2:s.min<=25?3:4,Cn=s.min<=15?2:s.min<=30?3:4,warm=[],used={},notes=[];
  for(i=0;i<TMZ_WARM.length&&warm.length<W;i++){e=all.filter(function(x){return x.id===TMZ_WARM[i];})[0];if(e){warm.push(e);used[exDemoId(e)]=1;}}
  W=warm.length;
  /* rules 2 and 8: how many circuits and rounds, from the minutes */
  var T=s.min*60,Rs;
  if(s.min>=30){Rs=[3,2];if(tmzEst(s,Rs,W,Cn)<T-300)notes.push(_t('האימון נגמר לפני הזמן שבחרת: יותר מ-26 סטים באימון אחד כבר לא מוסיפים.'));}
  else if(tmzEst(s,[4],W,Cn)<=T+120)Rs=[4];
  else if(tmzEst(s,[3],W,Cn)<=T+120)Rs=[3];
  else{Rs=[2];notes.push(_t('באימון קצר: 2 סבבים במקום 3, כדי שכל התחנות ייכנסו.'));}
  /* rule 11: the level caps the exercise; rule 9: compound only, the isolation and the mobility stay out of the circuits */
  var lv=TMZ_LVOK[s.lvl],cand=all.filter(function(e){return lv[e.lv||'בינוני']&&e.pt!=='isolation'&&e.pt!=='mobility';}),cnt,circ,miss,best=null,used0=JSON.stringify(used),att,gap;   // i18n-exempt: a library level, compared
  /* the caps of rule 8 can leave a station empty when the first picks were heavy on one muscle (glutes, the abs); so the pick is
     tried again with a new shuffle, up to 12 times, and the one with the fewest empty stations is kept */
  for(att=0;att<12;att++){
  cand=tmzShuffle(cand);cnt={d:{},h:{}};circ=[];miss={};used=JSON.parse(used0);gap=0;
  for(var c=0;c<Rs.length;c++){
    var R=Rs[c],st=[],sl=[];
    TMZ_SLOT.forEach(function(S){
      var want=S[0],kind=want,pick=null,k,Lc;
      function take(f){Lc=cand.filter(function(x){return !used[exDemoId(x)]&&f(x);});
        /* what the last build did NOT use first (rule 12: with one kettlebell exercise per station, 'what she brought first' alone
           built the same workout every time); then what she brought (Asaf, 19 Dec: choosing the dip station puts the dips in), shuffled; then the body-weight
           ones, large before small (rule 9) and a horizontal push - the chest - before a vertical one. tmzFit still guards rules 6 and 8 */
        Lc.sort(function(a,b){var la=TMZ_LAST[a.id]?1:0,lb=TMZ_LAST[b.id]?1:0,ka=tmzGear(a),kb=tmzGear(b);if(la!==lb)return la-lb;if(ka!==kb)return ka?-1:1;if(ka)return 0;
          return (TMZ_SMALL[tmzPrim(a)]?1:0)-(TMZ_SMALL[tmzPrim(b)]?1:0)||(want==='push'?(a.pt==='push-h'?0:1)-(b.pt==='push-h'?0:1):0);});
        for(k=0;k<Lc.length;k++)if(tmzFit(cnt,Lc[k],R))return Lc[k];return null;}
      if(want==='legs'&&s.lvl!=='easy'){kind='legsjump';pick=take(tmzJump);   /* rule 4, by his answer: the jump is the aerobic station */
        if(!pick){kind='legs';pick=take(function(x){return tmzSame(null,'legs',x);});if(pick)miss.jump=1;}}
      else if(want==='hinge'){   /* a hinge led by the lower back (the back-extension bench) is the hinge station too; its circuit is re-ordered below */
        pick=take(function(x){return tmzSame(null,'hinge',x)||tmzSame(null,'hingeback',x);});if(pick&&tmzSame(null,'hingeback',pick))kind='hingeback';}
      else pick=take(function(x){return tmzSame(null,want,x);});
      if(!pick&&want==='pull'){pick=take(function(x){return tmzSame(null,'pullalt',x);});if(pick){kind='pullalt';miss.pullalt=pick;}}   /* rule 3: the nearest pull */
      if(!pick){miss[want]=1;return;}
      used[exDemoId(pick)]=1;tmzAdd(cnt,pick,R);st.push(pick);sl.push(kind);
    });
    /* rule 10 with a back-led hinge: legs, pull, push, hinge, core - the two back stations never meet, nor do the two leg ones */
    if(sl.indexOf('hingeback')>=0){var ORD=['legs','legsjump','pull','pullalt','push','hingeback','core'],ix=st.map(function(x,i){return i;});
      ix.sort(function(a,b){return ORD.indexOf(sl[a])-ORD.indexOf(sl[b]);});st=ix.map(function(i){return st[i];});sl=ix.map(function(i){return sl[i];});}
    if(st.length<2)gap=99;
    circ.push({st:st,R:R,sl:sl});
  }
  gap+=Object.keys(miss).filter(function(k){return k!=='pullalt';}).length;
  if(!best||gap<best.gap)best={gap:gap,cnt:cnt,circ:circ,miss:miss,used:used};
  if(!gap)break;
  }
  if(best.gap>=99)return null;
  cnt=best.cnt;circ=best.circ;miss=best.miss;used=best.used;
  TMZ_LAST={};circ.forEach(function(C){C.st.forEach(function(x){TMZ_LAST[x.id]=1;});});
  if(miss.pullalt)notes.push(_t('עם הציוד שבחרת אין תרגיל משיכה, ולכן במקומו {name}, שעובד על הגב. גומייה תאפשר חתירה.',{name:exLabel(miss.pullalt.n)}));
  if(miss.pull&&!miss.pullalt)notes.push(_t('עם הציוד שבחרת אין תרגיל משיכה וגם לא תרגיל גב, ולכן המחזור בלי משיכה. גומייה תאפשר חתירה.'));
  if(miss.jump)notes.push(_t('לא נמצאה קפיצה שמתאימה לך, ולכן במחזור אין תחנה אירובית.'));
  if(miss.legs)notes.push(_t('עם הציוד שבחרת אין תרגיל רגליים, ולכן המחזור בלי התחנה הזאת.'));
  if(miss.hinge)notes.push(_t('עם הציוד שבחרת אין תרגיל לירך האחורית, ולכן המחזור בלי התחנה הזאת.'));
  if(miss.push)notes.push(_t('עם הציוד שבחרת אין תרגיל דחיפה, ולכן המחזור בלי התחנה הזאת.'));
  if(miss.core)notes.push(_t('עם הציוד שבחרת אין תרגיל ליבה, ולכן המחזור בלי התחנה הזאת.'));
  /* the stretches: for what worked, as the summary offers them (rule 1) */
  var mainAll=[];circ.forEach(function(C){C.st.forEach(function(x){mainAll.push({name:x.n,sets:new Array(C.R)});});});
  var stc=stCooldown(mainAll),cool=[],altC=[];
  for(i=0;i<stc.length;i++){e=exAll().filter(function(x){return x.id===stc[i];})[0];if(!e||!EX_DEMO[exDemoId(e)]||(e.q||[]).some(function(t){return !ok[t];}))continue;if(cool.length<Cn)cool.push(e);else altC.push(e);}
  var altW=all.filter(function(x){return TMZ_WARM.indexOf(x.id)>=0&&warm.indexOf(x)<0;});
  var p={work:work,rest:rest,rr:rr,warm:warm,cool:cool,circ:circ,cand:cand,alt:{w:altW,c:altC},notes:notes,out:out,lvl:s.lvl};
  if(s.min<30&&tmzPlan(p).secs>T+120)notes.push(_t('האימון יוצא ארוך מהזמן שבחרת: זה הקצר ביותר שמכיל את כל התחנות.'));
  return p;
}
/* the earlier pick, for the command line when it asks for part of the body */
`);

const NEW_TAIL = L(String.raw`/* a pick as the player takes it; secs is the whole length, the count-in included. A round ends on the long rest. */
function tmzPlan(p){
  var work=p.work,rest=p.rest,rr=p.rr||rest,c,r;
  var names=[],part=[],setn=[],exi=[],rt=[],et=[],adj={},cut=-rest*1000,ex=0;
  p.warm.forEach(function(e){adj[names.length]=cut;names.push(e.n);part.push('w');setn.push(1);exi.push(0);rt.push(1);et.push(1);});
  for(c=0;c<p.circ.length;c++){var C=p.circ[c];ex+=C.st.length;
    for(r=1;r<=C.R;r++){C.st.forEach(function(e,k){names.push(e.n);part.push('m');setn.push(r);exi.push(k);rt.push(C.R);et.push(C.st.length);});
      if(rr!==rest)adj[names.length-1]=(rr-rest)*1000;}}
  delete adj[names.length-1];   /* the last round runs into the stretches on the ordinary rest */
  p.cool.forEach(function(e){adj[names.length]=cut;names.push(e.n);part.push('c');setn.push(1);exi.push(0);rt.push(1);et.push(1);});
  adj[names.length-1]=cut;
  var secs=GT_PREP+names.length*(work+rest)+Object.keys(adj).reduce(function(a,k){return a+adj[k]/1000;},0);
  return {work:work,rest:rest,names:names,secs:secs,gt:{title:_t('אימון על זמן'),setn:setn,exi:exi,sets:p.circ[0].R,exn:ex,rt:rt,et:et,adj:adj,part:part}};
}
function tmzBuild(s){var p=tmzPick(s);return p?tmzPlan(p):null;}
/* THE PREVIEW (19 Dec): Asaf - "before it starts, show me how the workout will run". 'להתחיל' plays the pick on screen. */
var _tmzPrev=null;
function tmzGo(){
  var s=tmzLoad();
  exLoad(function(){
    var p=tmzPick(s);
    if(!p){showToast(_t('אין תרגילים מתאימים לציוד שבחרת'));return;}
    _tmzPrev=p;_fitView='tmzprev';renderFitness();window.scrollTo(0,0);
  });
}
function tmzStart(){
  var p=_tmzPrev;if(!p)return;
  var b=tmzPlan(p);
  _fitView='home';
  document.getElementById('hdr-title').textContent=_t('כושר');   // the hub is what is under the player now
  _wtFull=true;
  wtPlanStart('follow',b.work,b.rest,1,GT_PREP,b.names,[],b.gt);
}
/* rule 14: an exercise left out for a limit comes back at her word, and stays back */
function tmzBack(id){var s=tmzLoad();s.back[id]=1;tmzSave(s);tmzGo();}
/* one exercise for another that keeps every rule: the same station, the same jump, the sets still in bounds */
function tmzSwap(part,k,c){
  var p=_tmzPrev;if(!p)return;
  var used={},i;p.warm.concat(p.cool).forEach(function(e){used[exDemoId(e)]=1;});
  p.circ.forEach(function(C){C.st.forEach(function(e){used[exDemoId(e)]=1;});});
  function done(){var y=window.scrollY;renderFitness();window.scrollTo(0,y);}
  if(part==='m'){
    var C=p.circ[c],old=C&&C.st[k];if(!old)return;
    if(p.cand){
      var kind=C.sl[k],cnt=tmzCount(p,c,k),A=p.cand;
      for(i=0;i<A.length;i++){var e=A[i];
        if(used[exDemoId(e)]||!tmzSame(p,kind,e)||!tmzFit(cnt,e,C.R))continue;
        C.st[k]=e;A.splice(i,1);A.push(e);var o=A.indexOf(old);if(o>=0){A.splice(o,1);A.push(old);}
        return done();
      }
    }else{
      var G=p.alt.g[TMZ_GRP[old.m[0]]]||[];
      for(i=0;i<G.length;i++)if(!used[exDemoId(G[i])]){C.st[k]=G.splice(i,1)[0];G.push(old);return done();}
    }
  }else{
    var arr=part==='w'?p.warm:p.cool,A2=part==='w'?p.alt.w:p.alt.c,old2=arr[k];if(!old2)return;
    for(i=0;i<A2.length;i++)if(!used[exDemoId(A2[i])]){arr[k]=A2.splice(i,1)[0];A2.push(old2);return done();}
  }
  showToast(_t('אין תרגיל חלופי עם הציוד הזה'));
}
function tmzEffort(l){return l==='easy'?_t('מאמץ 4–6 מתוך 10.'):l==='hard'?_t('מאמץ 8–10 מתוך 10: עד 0–2 חזרות בטנק.'):_t('מאמץ 6–8 מתוך 10: נשארות 2–4 חזרות בטנק.');}
function renderFitTmzPrev(){
  var p=_tmzPrev;
  if(!p){_fitView='timed';renderFitTimed();return;}
  document.getElementById('hdr-title').textContent=_t('אימון על זמן');
  fitUp('timed');
  var b=tmzPlan(p),h='<div class="tmz tmzp">',rounds=p.circ.map(function(C){return nfmt(C.R);}).join(' + ');
  h+='<div class="tmz-card tmzp-sum">'+
     '<div><small>'+_t('משך')+'</small><b>'+esc(_t('{n} דקות',{n:Math.max(1,Math.round(b.secs/60))}))+'</b></div>'+
     '<div><small>'+_t('עבודה|טיימר')+'</small><b>'+esc(_t('{n} שניות',{n:p.work}))+'</b></div>'+
     '<div><small>'+_t('מנוחה')+'</small><b>'+esc(_t('{n} שניות',{n:p.rest}))+'</b></div>'+
     '<div><small>'+_t('מנוחה בין סבבים')+'</small><b>'+esc(_t('{n} שניות',{n:p.rr||p.rest}))+'</b></div>'+
     '<div><small>'+_t('סבבים')+'</small><b>'+esc(rounds)+'</b></div>'+
     (p.lvl?'<p class="tmzp-eff">'+esc(tmzEffort(p.lvl))+'</p>':'')+'</div>';
  if(p.notes&&p.notes.length)h+='<div class="tmz-card tmzp-notes">'+p.notes.map(function(x){return '<p>'+esc(x)+'</p>';}).join('')+'</div>';
  function sec(title,sub,L,part,c){
    if(!L.length)return '';
    var o='<div class="tmz-card tmzp-sec"><div class="tmzp-h"><b>'+esc(title)+'</b>'+(sub?'<span>'+esc(sub)+'</span>':'')+'</div>',sw=esc(_t('להחליף תרגיל'));
    L.forEach(function(e,k){
      o+='<div class="tmzp-r"><video class="tmzp-v" src="'+stVidSrc(e)+'" muted loop playsinline autoplay preload="metadata"></video>'+
         '<span class="tmzp-n">'+esc(exLabel(e.n))+'</span>'+
         '<button class="tmzp-sw" aria-label="'+sw+'" title="'+sw+'" onclick="tmzSwap(\''+part+'\','+k+','+(c||0)+')">'+
         '<svg viewBox="0 0 24 24"><path d="M5 9h13l-3.5-3.5"/><path d="M19 15H6l3.5 3.5"/></svg></button></div>';
    });
    return o+'</div>';
  }
  h+=sec(_t('חימום'),'',p.warm,'w');
  p.circ.forEach(function(C,c){
    var t=p.circ.length<2?_t('האימון המרכזי'):c===0?_t('מחזור א׳'):_t('מחזור ב׳');
    h+=sec(t,C.R>1?_t('{n} סבבים',{n:C.R}):'',C.st,'m',c);
  });
  h+=sec(_t('שחרור|סוף אימון'),'',p.cool,'c');
  if(p.out&&p.out.length){
    h+='<details class="tmz-card tmzp-out"><summary>'+esc(_t('תרגילים שהוצאו בגלל כאב או מגבלה שסימנת'))+'<span>'+nfmt(p.out.length)+'</span></summary>';
    p.out.forEach(function(e){h+='<div class="tmzp-o"><span>'+esc(exLabel(e.n))+'</span><button class="tmz-p" onclick="tmzBack(\''+e.id+'\')">'+esc(_t('להחזיר לאימון'))+'</button></div>';});
    h+='</details>';
  }
  h+='<button class="tmz-go" onclick="tmzStart()">'+_t('להתחיל')+'</button>'+
     '<button class="tmz-p tmzp-again" onclick="tmzGo()">'+_t('לבנות אחר')+'</button></div>';
  document.getElementById('content').innerHTML=h;
}
`);

const CSS_AT = '.tmzp-again{display:block;width:100%;margin-top:24px}';
const CSS = L(String.raw`
.tmzp-sum{grid-template-columns:repeat(3,minmax(0,1fr));row-gap:12px}
.tmzp-eff{grid-column:1/-1;margin:2px 6px 0;font-size:14px;font-weight:700;color:var(--nu-ink);text-align:center}
.tmzp-notes{padding:12px 16px;margin-bottom:14px}
.tmzp-notes p{margin:4px 0;font-size:14.5px;font-weight:700;color:var(--nu-ink);line-height:1.4}
.tmzp-out{padding:12px 16px;margin-bottom:14px}
.tmzp-out summary{font-size:14.5px;font-weight:800;color:var(--nu-ink);cursor:pointer}
.tmzp-out summary span{margin-inline-start:8px;color:var(--nu-muted)}
.tmzp-o{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px}
.tmzp-o span{font-size:14.5px;font-weight:700;color:var(--nu-ink)}
.tmzp-o .tmz-p{font-size:14px;padding:8px 14px;flex:none}`);

const ICONS = {
  'מתקן מקבילים': '<path d="M3 9.5h7.5"/><path d="M13.5 13.5H21"/><path d="M4.6 9.5V20"/><path d="M8.9 9.5V20"/><path d="M15.1 13.5V20"/><path d="M19.4 13.5V20"/><path d="M3 20h7.5"/><path d="M13.5 20H21"/>',
  'משטח מוגבה': '<rect class="f" x="3.5" y="9" width="17" height="4.4" rx="1.2"/><path d="M6 13.4V19"/><path d="M18 13.4V19"/>',
  'גלגל בטן': '<circle class="f" cx="12" cy="12" r="5.2"/><circle cx="12" cy="12" r="1.4"/><path d="M3 12h3.8"/><path d="M17.2 12H21"/>',
  'כלוב': '<path d="M5 3.2V21"/><path d="M19 3.2V21"/><path d="M5 3.2h14"/><path d="M3 21h18"/><path d="M5 8.2h3"/><path d="M16 8.2h3"/><rect class="f" x="3.6" y="11.2" width="16.8" height="1.8" rx="0.9"/>',
};
const iconLines = Object.entries(ICONS).map(([k, v]) => `  '${k}':'${v}',   // i18n-exempt: icon lookup key`).join(EOL);

const E = [
  ["var TMZ_PACE={easy:[30,30],mid:[40,20],hard:[45,15]};   // i18n-exempt: stored keys",
   "var TMZ_PACE={easy:[30,30,90],mid:[40,20,60],hard:[45,15,50]};   // i18n-exempt: stored keys; work, rest, and the rest between rounds (his rules, 19 Dec)"],
  ["['bench',['ספסל']]", "['bench',['ספסל','משטח מוגבה']]"],
  ["['step',['מדרגה']]", "['step',['מדרגה','משטח מוגבה']]"],
  ["['chair',['כיסא']]", "['chair',['כיסא','משטח מוגבה']]"],
  ["  return {min:(min>=10&&min<=90)?Math.round(min/5)*5:30,lvl:TMZ_PACE[s.lvl]?s.lvl:'mid',eq:eq};",
   "  return {min:(min>=10&&min<=90)?Math.round(min/5)*5:30,lvl:TMZ_PACE[s.lvl]?s.lvl:'mid',eq:eq,back:s.back&&typeof s.back==='object'?s.back:{}};"],
  ["  return g.exn>1?_t('תרגיל {n} מתוך {total}',{n:g.exi[i]+1,total:g.exn}):'';",
   "  var N=g.et?g.et[i]:g.exn;" + EOL + "  return N>1?_t('תרגיל {n} מתוך {total}',{n:g.exi[i]+1,total:N}):'';"],
  ["  if(g.part)return g.part[i]==='m'&&g.sets>1?_t('סבב {n} מתוך {total}',{n:g.setn[i],total:g.sets}):'';",
   "  if(g.part){var R=g.rt?g.rt[i]:g.sets;return g.part[i]==='m'&&R>1?_t('סבב {n} מתוך {total}',{n:g.setn[i],total:R}):'';}"],
  ["'כדור כוח','מיני-בנד','רולר','חבל קפיצה'],", "'כדור כוח','מיני-בנד','רולר','חבל קפיצה','מתקן מקבילים','משטח מוגבה','גלגל בטן','כלוב'],"],
  ["  home:['משקל גוף','מזרן','גומייה','משקולות יד','ספסל','מדרגה','כדור פיזיו','כיסא'],", "  home:['משקל גוף','מזרן','גומייה','משקולות יד','ספסל','מדרגה','כדור פיזיו','כיסא','משטח מוגבה'],"],
  ["  park:['משקל גוף','מזרן','מתח','ספסל','מדרגה'],", "  park:['משקל גוף','מזרן','מתח','ספסל','מדרגה','מתקן מקבילים','משטח מוגבה'],"],
  ["var EQ_ICONS={", "var EQ_ICONS={" + EOL + iconLines],
  [CSS_AT, CSS_AT + CSS],
];
if (!UNDO) {
  const i0 = s.indexOf(A0), i1 = s.indexOf(A1);
  if (i0 < 0 || i1 < 0 || s.indexOf(A0, i0 + 1) >= 0) { console.error('region anchors', i0, i1); process.exit(1); }
  const old = s.slice(i0, i1), j = old.indexOf('/* a pick as the player takes it');
  if (j < 0) { console.error('old pick end'); process.exit(1); }
  const oldPick = old.slice(old.indexOf('function tmzPick(s){'), j).replace('function tmzPick(s){', 'function tmzPickGrp(s){');
  fs.writeFileSync(ORIG, old);
  s = s.slice(0, i0) + NEW_CODE + oldPick + NEW_TAIL + s.slice(i1);
} else {
  const i0 = s.indexOf(B0), i1 = s.indexOf(B1);
  if (i0 < 0 || i1 < 0) { console.error('new region anchors', i0, i1); process.exit(1); }
  s = s.slice(0, i0) + fs.readFileSync(ORIG, 'utf8') + s.slice(i1);
}
for (const [a, b] of E) {
  const [from, to] = UNDO ? [b, a] : [a, b];
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor count', n, 'for', from.slice(0, 90)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(F, s); console.log(UNDO ? 'undone' : 'applied', E.length + 1, 'edits');
