/* ── THE TREADMILL (27 Dec) ──
   A tester asked for treadmill segments by speed and incline; Asaf approved the sketch as built. Single workouts
   by level, and plans of a few weeks named for what one can do at the end. A card shows what the feet do: the line
   is the floor, flat or climbing, and the amber part is the strong one.
   Speeds are kept in km/h and turned into the reader's unit where they are shown, like every other unit here.
   A workout is stored by its shape, never by its words: trdName, trdWho and the rest say it in her language.
     rep = strong + easy, again and again    one = a single long part
     seq = runs of different lengths         steps = the incline climbs and comes back
     h / e: [seconds, km/h against the personal pace, incline %] */
var TRD_KEY='fit_tread',TRD_PREP=5;
function trdRep(m,h,e,n,o){var c={k:'rep',m:m,h:h,e:e,n:n},x;for(x in o||{})c[x]=o[x];return c;}
function trdOne(m,s,v,g){return {k:'one',m:m,h:[s,v,g]};}
function trdSeq(a){return {k:'seq',m:'run',a:a};}
function trdSteps(s,a){return {k:'steps',m:'hill',h:[s,0,0],a:a};}
function trdRun(a,b,n){return trdRep('run',[a,0,0],[b,-.5,0],n,{drop:1});}
var TRD_ONE=[
  {id:'w1',lv:'easy',c:trdRep('walk',[60,1,1],[120,-.5,0],7)},
  {id:'g1',lv:'easy',c:trdRep('hill',[60,0,4],[60,0,0],8)},
  {id:'s1',lv:'easy',c:trdOne('hill',1200,-.5,5)},
  {id:'r1',lv:'easy',c:trdRun(60,90,8)},
  {id:'w2',lv:'mid',c:trdRep('walk',[180,1.5,1],[180,-.5,0],5)},
  {id:'g2',lv:'mid',c:trdSteps(180,[2,4,6,8,6,4,2])},
  {id:'s2',lv:'mid',c:trdOne('hill',1500,-.5,8)},
  {id:'r2',lv:'mid',c:trdRun(300,180,3)},
  {id:'d2',lv:'mid',c:trdSeq([240,90,180,90,120,90,60])},
  {id:'g4',lv:'hard',c:trdRep('hill',[60,0,8],[60,-1,0],7,{gs:[8,10,12,14,12,10,8]})},
  {id:'s3',lv:'hard',c:trdOne('hill',1800,-.2,12)},
  {id:'g3',lv:'hard',c:trdSteps(180,[4,6,8,10,12,10,8,6,4])},
  {id:'r3',lv:'hard',c:trdRep('run',[240,1.5,1],[180,-.5,0],4,{drop:1,warm:600})},
  {id:'r4',lv:'hard',c:trdRep('run',[60,1,1],[60,-.5,0],8,{drop:1,warm:600,up:1})}
];
function trdX3(a){return [a,a,a];}
/* ms: the number that grows, at three weeks of the plan - minutes, incline, or km/h over the personal run pace */
var TRD_PLANS=[
  {id:'p1',f:['walk0','walk'],mk:'min',ms:[[1,6],[2,10],[4,15]],
   w:[trdRep('walk',[60,1,0],[120,-.5,0],6),trdRep('walk',[60,1,0],[60,-.5,0],10),trdRep('walk',[120,1,1],[120,-.5,0],6),trdRep('walk',[180,1,1],[180,-.5,0],5)].map(trdX3)},
  {id:'p2',f:['walk0','run'],mk:'min',ms:[[1,1],[5,20],[9,30]],
   w:[trdX3(trdRun(60,90,8)),trdX3(trdRun(90,120,6)),trdX3(trdSeq([90,90,180,180,90,90,180])),trdX3(trdSeq([180,90,300,150,180,90,300])),
      [trdRun(300,180,3),trdRun(480,300,2),trdOne('run',1200,0,0)],[trdSeq([300,180,480,180,300]),trdRun(600,180,2),trdOne('run',1500,0,0)],
      trdX3(trdOne('run',1500,0,0)),trdX3(trdOne('run',1680,0,0)),trdX3(trdOne('run',1800,0,0))]},
  {id:'p3',f:['walk0','walk'],mk:'inc',ms:[[1,4],[3,8],[6,12]],
   w:[[900,4],[1200,6],[1200,8],[1500,9],[1500,10],[1800,12]].map(function(x){return trdX3(trdOne('hill',x[0],-.2,x[1]));})},
  {id:'p4',f:['run','run'],mk:'spd',ms:[[1,1],[4,1.5],[6,2]],
   w:[[3,1],[3,1],[4,1],[4,1.5],[4,1.5],[4,2]].map(function(x){var a=trdRep('run',[240,x[1],1],[180,-.5,0],x[0],{drop:1,warm:600});return [a,trdOne('walk',2400,0,1),a];})}
];
/* ── its words ── */
function trdName(id){
  return id==='w1'?_t('מהר ולאט'):id==='g1'?_t('גבעות קטנות'):id==='s1'?_t('עלייה ארוכה, מתונה'):id==='r1'?_t('הריצה הראשונה'):
    id==='w2'?_t('הליכה יפנית'):id==='g2'?_t('הר|הליכון'):id==='s2'?_t('עלייה ארוכה'):id==='r2'?_t('ריצה והליכה|הליכון'):id==='d2'?_t('סולם יורד'):
    id==='g4'?_t('פסגות|הליכון'):id==='s3'?_t('העלייה התלולה'):id==='g3'?_t('הר גבוה'):id==='r3'?_t('4 על 4|הליכון'):id==='r4'?_t('דקה מהר, דקה לאט'):
    id==='p1'?_t('להיכנס לכושר בהליכה'):id==='p2'?_t('לרוץ חצי שעה בלי לעצור'):id==='p3'?_t('חצי שעה בעלייה תלולה'):id==='p4'?_t('לרוץ מהר יותר'):_t('הליכון');
}
function trdWho(id){
  return id==='p1'?_t('למי שלא התאמן הרבה זמן. בלי ריצה.'):id==='p2'?_t('למי שהיום לא רץ בכלל.'):
    id==='p3'?_t('למי שהולך בקלות ורוצה להתאמץ בלי לרוץ.'):_t('למי שכבר רץ חצי שעה.');
}
function trdGrows(id){
  return id==='p1'?_t('כמה הולכים מהר בכל אימון'):id==='p2'?_t('כמה רצים בלי לעצור'):id==='p3'?_t('באיזה שיפוע הולכים'):_t('כמה מהר רצים, ב{u}',{u:speedUnit()});
}
/* the name of a part, by what it is: strong, easy, warm-up, cool-down */
function trdPart(k,m){return k==='w'?_t('חימום'):k==='c'?_t('שחרור|סוף אימון'):k==='e'?_t('הליכה קלה'):m==='hill'?_t('עלייה|הליכון'):m==='run'?_t('ריצה'):_t('הליכה מהירה');}
/* how long, inside a sentence and on a label */
function trdLong(s){return s===60?_t('דקה|אורך'):s===90?_t('דקה וחצי|אורך'):s===150?_t('2 וחצי דקות'):s%60?_t('{t} דקות',{t:wtFace(s)}):_t('{n} דקות',{n:s/60});}
function trdShort(s){return s===60?_t('דקה|תווית'):s===90?_t('דקה וחצי|תווית'):_t('{n} דק׳',{n:Math.round(s/6)/10});}
function trdV(kmh){return nfmt(toDisplaySpeed(kmh),{minimumFractionDigits:1,maximumFractionDigits:1});}
function trdSp(kmh){return trdV(kmh)+' '+speedUnit();}
/* ── what is kept: her two paces, what her treadmill can do, and how far she is in each plan ── */
var _trdS=null,_trd={v:'setup',c:null,id:'',adj:null,open:'',pl:'',wk:0,se:0,back:'setup'},_trp=null,_trpIv=null,_trs=null,_trdQ={},_trdQn=0,_trdRS=null;
function trdS(){
  if(_trdS)return _trdS;
  var j=null;try{j=JSON.parse(localStorage.getItem(TRD_KEY)||'null');}catch(e){}
  j=j&&typeof j==='object'?j:{};
  return _trdS={W:+j.W>=2?+j.W:5,R:+j.R>=4?+j.R:8,inc:[0,10,15].indexOf(j.inc)>=0?j.inc:15,tab:j.tab==='plan'?'plan':'one',lv:['easy','mid','hard'].indexOf(j.lv)>=0?j.lv:'easy',done:j.done||{}};
}
function trdKeep(){try{localStorage.setItem(TRD_KEY,JSON.stringify(trdS()));}catch(e){}}
function trdPlan(id){var i;for(i=0;i<TRD_PLANS.length;i++)if(TRD_PLANS[i].id===id)return TRD_PLANS[i];return TRD_PLANS[0];}
function trdIsDone(p,w,s){var d=trdS().done[p.id];return !!(d&&d[w+'.'+s]);}
/* the first workout not done yet; null when the plan is finished */
function trdNext(p){var w,s;for(w=0;w<p.w.length;w++)for(s=0;s<p.w[w].length;s++)if(!trdIsDone(p,w,s))return {w:w,s:s};return null;}
function trdBegun(p){var d=trdS().done[p.id],k;for(k in d||{})return true;return false;}
function trdBlank(){return {h:{s:0,v:0,g:0},e:{s:0,v:0,g:0},n:0};}
function trdCl(v,a,b){return Math.min(b,Math.max(a,v));}
/* a speed the machine can be set to: a tenth, in the unit written on it */
function trdSnap(v){return fromDisplaySpeed(Math.round(toDisplaySpeed(trdCl(v,2,20))*10)/10);}
/* the shape, turned into the parts one walks through */
function trdBuild(c,A){
  A=A||trdBlank();
  var S=trdS(),base=c.m==='run'?S.R:S.W,q=[],warm=c.warm||300,n=1,i;
  function add(k,s,v,g,r){q.push({k:k,s:s,v:trdSnap(v),g:trdCl(Math.round(g),0,S.inc),r:r||0});}
  function H(s,v,g,r){add('h',Math.max(60,s+A.h.s),base+v+A.h.v,g+A.h.g,r);}
  function E(s,v,g,r){add('e',Math.max(60,s+A.e.s),S.W+v+A.e.v,g+A.e.g,r);}
  add('w',120,S.W-1,0);add('w',warm-120,S.W,0);
  if(c.k==='rep'){
    n=trdCl(c.n+A.n,1,20);
    for(i=0;i<n;i++){
      H(c.h[0],c.h[1]+(c.up?Math.floor(i/2)*.5:0),c.gs?c.gs[i%c.gs.length]:c.h[2],i+1);
      if(!c.drop||i<n-1)E(c.e[0],c.e[1],c.e[2],i+1);
    }
  }else if(c.k==='one')H(c.h[0],c.h[1],c.h[2],1);
  else if(c.k==='steps'){n=c.a.length;for(i=0;i<n;i++)H(c.h[0],c.h[1],c.a[i],i+1);}
  else{n=(c.a.length+1)/2;for(i=0;i<c.a.length;i++)if(i%2)E(c.a[i],-.5,0,(i+1)/2);else H(c.a[i],0,0,i/2+1);}
  add('c',180,S.W-.5,0);add('c',120,S.W-1.5,0);
  q.n=n;q.c=c;return q;
}
function trdSum(q,i,j){var a=0;for(i=i||0,j=j==null?q.length:j;i<j;i++)a+=q[i].s;return a;}
/* kilometres walked by second T of the timeline */
function trdKm(q,T){var a=0,i,d;for(i=0;i<q.length&&T>0;i++){d=Math.min(q[i].s,T);a+=d*q[i].v/3600;T-=q[i].s;}return a;}
function trdFind(q,k){for(var i=0;i<q.length;i++)if(q[i].k===k)return q[i];return null;}
function trdHard(q){return q.filter(function(x){return x.k==='h';});}
function trdList(a){a=a.map(function(x){return nfmt(x);});try{return new Intl.ListFormat(APP_LOCALE,{type:'conjunction'}).format(a);}catch(e){return a.join(', ');}}
/* ── THE ROAD ──
   ground() is the line under the feet: pts are [place, height 0..1]. It runs the way the language reads. */
function trdGround(pts,W,H,top,bot,soft){
  var T=pts[pts.length-1][0],P=12,d=T*(soft||.02),rtl=document.documentElement.dir==='rtl';
  function X(t){var x=P+t/T*(W-2*P);return rtl?W-x:x;}
  function raw(t){t=trdCl(t,0,T);var i=1,a,b;while(i<pts.length-1&&t>pts[i][0])i++;a=pts[i-1];b=pts[i];return a[1]+(b[1]-a[1])*(b[0]>a[0]?(t-a[0])/(b[0]-a[0]):1);}
  function Y(t){var z=0,i;for(i=-5;i<=5;i++)z+=raw(t+d*i/5);return H-bot-(H-top-bot)*z/11;}
  function line(a,b){var o='',k=Math.max(2,Math.ceil((b-a)/T*W/1.5)),j,t;for(j=0;j<=k;j++){t=a+(b-a)*j/k;o+=(j?'L':'M')+X(t).toFixed(1)+' '+Y(t).toFixed(1);}return o;}
  return {T:T,X:X,Y:Y,line:line,rtl:rtl,L:[]};
}
function trdHi(g){return g>=4?.3+.7*g/15:0;}
/* the whole workout in real time */
function trdTrack(q,W,H,top,bot){
  var p=[[0,0]],L=[],a=0,k;
  q.forEach(function(x){
    var b=a+x.s,pv=p[p.length-1][1],g=trdHi(x.g);
    if(q.c.k==='steps'&&x.k==='h')p.push([a+x.s*.25,g],[b,g]);
    else if(g&&x.k==='h')p.push([b,g]);
    else if(pv)p.push([a+Math.min(x.s*.4,90),0],[b,0]);
    else p.push([b,0]);
    if(x.k==='h')L.push([a,b]);a=b;
  });
  k=trdGround(p,W,H,top,bot,.006);k.L=L;return k;
}
/* what one does: each part once, wide enough to stand on */
function trdScene(q,big){
  var c=q.c,hs=trdHard(q),h=hs[0],e=trdFind(q,'e'),p=[[0,0]],L=[],F=[],a=0;
  function seg(u,g,lit,f,lab,sub){
    var pv=p[p.length-1][1],b=a+u;
    if(c.k==='steps'&&lit)p.push([a+u*.3,g],[b,g]);
    else if(g)p.push([b,g]);
    else if(pv)p.push([a+Math.min(u*.42,.6),0],[b,0]);
    else p.push([b,0]);
    if(lit)L.push([a,b]);
    F.push({t:c.k==='steps'?a+u*.65:g?a+u*.62:pv&&u>.6?a+u*.68:a+u/2,f:f,lab:lab,sub:sub,g:g});a=b;
  }
  var gg=hs.map(function(x){return x.g;}),g0=Math.min.apply(0,gg),g1=Math.max.apply(0,gg),up=trdHi(g1),hot=c.m==='run'?'run':'walk',
      word=c.m==='walk'?_t('מהר|הליכון'):c.m==='run'?_t('ריצה'):g0===g1?_t('שיפוע {p}',{p:pfmt(g0)}):_t('שיפוע {a} עד {b}',{a:nfmt(g0),b:pfmt(g1)}),
      ew=c.m==='walk'?_t('לאט|הליכון'):c.m==='run'?_t('הליכה'):_t('במישור');
  if(big)seg(1.05,0,0,'w0',_t('חימום'),trdShort(trdSum(q,0,2)));else seg(.3,0,0);
  if(c.k==='rep'){seg(1.6,up,1,hot,word,trdShort(h.s));if(e)seg(1.6,trdHi(e.g),0,'walk0',ew,trdShort(e.s));}
  else if(c.k==='one')seg(3,up,1,hot,c.m==='hill'?word:c.m==='run'?_t('ריצה רצופה'):_t('הליכה רצופה'),trdShort(h.s));
  else if(c.k==='steps'){
    var pk=gg.indexOf(g1);
    hs.forEach(function(x,i){seg(3.6/hs.length,.12+.88*x.g/Math.max(g1,1),1,i===pk?'walk':'');});
    F.slice(1).forEach(function(f,i){f.pc=hs[i].g;f.end=!i||i===hs.length-1;});
  }else{
    var m=q.filter(function(x){return x.k==='h'||x.k==='e';}),z=trdSum(m);
    m.forEach(function(x){var r=x.k==='h';seg(3.6*x.s/z,0,r,r?'run':'','',r?nfmt(x.s/60):'');});
  }
  if(big)seg(1.05,0,0,'',_t('שחרור|סוף אימון'),trdShort(trdSum(q,q.length-2)));else seg(up||c.k==='steps'?.55:.3,0,0);
  return {p:p,L:L,F:F};
}
/* the app's own porcelain man. Amber on him = this is the strong part */
function trdFig(k,sz){
  var w=sz*(k==='run'?.837:.597);
  return '<b class="trd-fg" style="width:'+w.toFixed(1)+'px;height:'+sz+'px"><img src="'+liveBase()+'assets/fit/trd-'+(k==='run'?'run':k==='walk'?'walkh':'walk')+'.webp" alt=""></b>';
}
function trdRoute(q,o){o=o||{};o.q=q;var id='trd-r'+(++_trdQn);_trdQ[id]=o;
  return '<div class="trd-rt" id="'+id+'" style="height:'+(o.h||150)+'px"><canvas></canvas>'+(o.live?'<canvas class="lit" id="trd-lit"></canvas><i class="bead" id="trd-me"></i>':'')+'</div>';}
/* one groove, pressed: the light falls from the top left, so its upper wall is in shade and its lower lip is lit */
function trdCarve(cv,k,W,H,gw,mode,ramp){
  var D=Math.min(3,window.devicePixelRatio||1),X,F,N,all=new Path2D(k.line(0,k.T));
  cv.width=W*D;cv.height=H*D;X=cv.getContext('2d');X.scale(D,D);
  function mk(){var c=document.createElement('canvas'),x;c.width=W*D;c.height=H*D;x=c.getContext('2d');x.scale(D,D);x.lineCap=x.lineJoin='round';return x;}
  function sh(x,c,b,dx,dy){x.shadowColor=c;x.shadowBlur=b*D;x.shadowOffsetX=dx*D;x.shadowOffsetY=dy*D;}
  X.lineCap=X.lineJoin='round';
  /* the lips */
  if(mode!=='lit'){X.lineWidth=gw+2;X.strokeStyle='#e9e7e3';sh(X,'rgba(255,255,255,1)',gw*.35,gw*.2,gw*.25);X.stroke(all);sh(X,'rgba(168,158,142,.5)',gw*.4,-gw*.13,-gw*.16);X.stroke(all);sh(X,'transparent',0,0,0);}
  /* the floor */
  F=mk();F.lineWidth=gw;F.strokeStyle='#dcd7cf';F.stroke(all);F.globalCompositeOperation='source-atop';
  if(mode==='lit'){F.lineWidth=gw*1.1;F.strokeStyle='#f3cd92';F.stroke(all);F.lineWidth=gw*.45;F.strokeStyle='#fdeccb';F.stroke(all);}
  function fade(x,l,rgb,a){
    var x0=k.X(l[0]),x1=k.X(l[1]),e=Math.min(.3,8/Math.max(1,Math.abs(x1-x0))),g=x.createLinearGradient(x0,0,x1,0);
    g.addColorStop(0,'rgba('+rgb+',0)');
    if(ramp){g.addColorStop(ramp,'rgba('+rgb+',0)');g.addColorStop(.92,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+','+a+')');return g;}
    g.addColorStop(e,'rgba('+rgb+','+a+')');g.addColorStop(1-e,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');return g;
  }
  F.lineCap='butt';
  k.L.forEach(function(l){var p=new Path2D(k.line(l[0],l[1])),a=mode==='dim'?.55:1;
    [[1.1,'245,186,98'],[.62,'254,232,190'],[.34,'255,250,236']].forEach(function(z){F.lineWidth=gw*z[0];F.strokeStyle=fade(F,l,z[1],a);F.stroke(p);});});
  /* its walls: the shape's own outside, casting inward */
  N=mk();N.fillStyle='#000';N.fillRect(-60,-60,W+120,H+120);N.globalCompositeOperation='destination-out';N.lineWidth=gw;N.stroke(all);
  function cast(c,b,dx,dy){F.save();sh(F,c,b,dx+2000,dy);F.drawImage(N.canvas,-2000,0,W,H);F.restore();}
  cast(mode==='lit'?'rgba(190,130,50,.5)':'rgba(132,118,96,.62)',gw*.34,gw*.16,gw*.2);cast('rgba(255,255,255,.75)',gw*.2,-gw*.08,-gw*.1);
  /* the light it throws on the porcelain around it */
  if(mode!=='dim'){X.save();X.lineCap='butt';k.L.forEach(function(l){X.globalAlpha=.6;sh(X,'rgba(246,184,88,1)',gw*1.3,0,0);X.lineWidth=gw*.8;X.strokeStyle=fade(X,l,'246,194,116',1);X.stroke(new Path2D(k.line(l[0],l[1])));});X.restore();}
  X.drawImage(F.canvas,0,0,W,H);
}
function trdFlag(cv,x,y,W,rtl){
  var D=cv.width/W,X=cv.getContext('2d'),g,p;
  X.save();X.shadowColor='rgba(150,138,120,.6)';X.shadowBlur=5*D;X.shadowOffsetX=2.5*D;X.shadowOffsetY=3.5*D;
  X.translate(x,y);if(!rtl)X.scale(-1,1);
  g=X.createLinearGradient(0,-40,26,-16);g.addColorStop(0,'#fdfbf7');g.addColorStop(1,'#e2dcd2');X.fillStyle=g;
  p=new Path2D('M-2.5 0V-38q0-3.5 3.5-3.5q12 1 25 8.5q2.5 1.8 0 3.6q-12 7-23.5 8.9V0q-2.5 2-5 0Z');X.fill(p);X.shadowColor='transparent';
  X.clip(p);X.strokeStyle='rgba(255,255,255,.95)';X.lineWidth=2;X.stroke(p);X.restore();
}
/* the way to the goal: the road climbs from today to what one can do at the end */
function trdDrawPlan(el,p,H){
  var W=el.clientWidth,N=p.w.length,fs=64,k=trdGround([[0,0],[.16,0],[.84,1],[1,1]],W,H,fs+34,34,.06),h='';
  k.L=[[0,1]];trdCarve(el.querySelector('canvas'),k,W,H,11,'on',.12);
  p.ms.forEach(function(m,i){
    var t=.1+.8*(m[0]-1)/(N-1),X=k.X(t),Y=k.Y(t),f=i===0?p.f[0]:i===p.ms.length-1?p.f[1]:'',
        v=p.mk==='min'?trdShort(m[1]*60):p.mk==='inc'?pfmt(m[1]):trdV(trdSnap(trdS().R+m[1]));
    h+=f?'<i style="left:'+X+'px;top:'+(Y-4)+'px">'+trdFig(f,fs)+'</i>':'<i class="dot" style="left:'+X+'px;top:'+Y+'px"></i>';
    h+='<span class="n rv" style="left:'+X+'px;top:'+(Y-(f?fs+24:36))+'px">'+esc(v)+'</span><span class="lb" style="left:'+X+'px;bottom:0">'+esc(_t('שבוע {n}',{n:m[0]}))+'</span>';
  });
  el.insertAdjacentHTML('beforeend',h);
}
/* the words under a road, side by side: each stands under its own part, and moves over, then breaks into two lines,
   rather than touch the next one or leave the card. Answers how tall the tallest is */
function trdWords(el,lb,W){
  var S=[],G=8,tall=0,lvl,i,n=lb.length,ok;
  lb.sort(function(a,b){return a.x-b.x;});
  lb.forEach(function(l){var s=document.createElement('span');s.className='lb';s.style.bottom='0';s.style.left='0';s.innerHTML=l.h;el.appendChild(s);S.push(s);});
  for(lvl=0;lvl<6;lvl++){
    if(lvl===1)el.classList.add('w2');
    if(lvl>1)S.forEach(function(s){s.style.whiteSpace='normal';s.style.width='max-content';s.style.maxWidth=Math.floor((W-G*(n-1))/n*(lvl===3?1:1.18))+'px';if(lvl>3)s.style.fontSize=(lvl===4?12.5:11.5)+'px';});
    lb.forEach(function(l,i){l.w=Math.max(S[i].offsetWidth,S[i].scrollWidth);l.c=l.x;});
    for(i=0;i<n;i++)lb[i].c=Math.max(lb[i].c,i?lb[i-1].c+lb[i-1].w/2+G+lb[i].w/2:lb[i].w/2);
    for(i=n-1;i>=0;i--)lb[i].c=Math.min(lb[i].c,i<n-1?lb[i+1].c-lb[i+1].w/2-G-lb[i].w/2:W-lb[i].w/2);
    ok=!n||lb[0].c-lb[0].w/2>=-1;
    if(ok)break;
  }
  S.forEach(function(s,i){s.style.left=lb[i].c+'px';tall=Math.max(tall,s.offsetHeight);});
  return tall;
}
function trdDraw(){
  for(var id in _trdQ){
    var o=_trdQ[id],el=document.getElementById(id);delete _trdQ[id];
    if(!el||!el.clientWidth)continue;
    var q=o.q,H=o.h||150,W=el.clientWidth,cs=el.querySelectorAll('canvas'),k,h='';
    if(o.plan){trdDrawPlan(el,o.plan,H);continue;}
    if(o.live||o.line){
      k=trdTrack(q,W,H,20,14);trdCarve(cs[0],k,W,H,11,o.live?'dim':'on');
      if(o.live){_trdRS=k;trdCarve(cs[1],k,W,H,11,'lit');k.W=W;}
      continue;
    }
    var big=o.big,z=trdScene(q,big),fs=big?80:64,st=q.c.k==='steps',gw=big?13:10,lb=[],up;
    k=trdGround(z.p,W,H,0,0,.03);
    z.F.forEach(function(f){if(f.lab||f.sub)lb.push({x:k.X(f.t),h:'<b>'+esc(f.sub||'')+'</b> '+esc(f.lab||'')});});
    if(st)lb.push({x:W/2,h:esc(_t('{t} בכל שיפוע',{t:trdShort(trdFind(q,'h').s)}))});
    /* the words first: a longer language takes a second line, and the road makes room above it */
    up=Math.max(0,trdWords(el,lb,W)-(big?33:15));
    if(up){H+=up;el.style.height=H+'px';}
    k=trdGround(z.p,W,H,fs+(st?24:12),(big?50:28)+up,.03);k.L=z.L;trdCarve(cs[0],k,W,H,gw,'on');
    z.F.forEach(function(f){
      var x=k.X(f.t),y=k.Y(f.t);
      if(f.f)h+='<i style="left:'+x+'px;top:'+(y-gw/2+2)+'px'+(f.g?';--r:'+(k.rtl?-7:7)+'deg':'')+'">'+trdFig(f.f,f.f==='w0'?fs*.86:fs)+'</i>';
      if(f.pc!==undefined&&(f.f||f.end))h+='<span class="n" style="left:'+x+'px;top:'+(f.f?y-gw/2-fs-15:y-gw/2-18)+'px">'+esc(pfmt(f.pc))+'</span>';
    });
    if(big)trdFlag(cs[0],k.X(k.T)+(k.rtl?6:-6),k.Y(k.T)-3,W,k.rtl);
    el.insertAdjacentHTML('beforeend',h);
  }
}
/* ── what it says: one sentence, the whole workout ── */
function trdSent(c,q){
  var h=trdFind(q,'h'),e=trdFind(q,'e'),mx=Math.max.apply(0,q.map(function(x){return x.g;})),a=trdLong(h.s),b=e?trdLong(e.s):'';
  if(c.k==='rep'){
    if(!e)return c.m==='run'?_t('{t} ריצה,\nפעם אחת',{t:a}):c.m==='hill'?_t('{t} בעלייה,\nפעם אחת',{t:a}):_t('{t} מהר,\nפעם אחת',{t:a});
    return c.m==='run'?_t('{a} ריצה,\n{b} הליכה,\nחוזרים {n} פעמים',{a:a,b:b,n:q.n}):
      c.m==='hill'?_t('{a} בעלייה,\n{b} במישור,\nחוזרים {n} פעמים',{a:a,b:b,n:q.n}):_t('{a} מהר,\n{b} לאט,\nחוזרים {n} פעמים',{a:a,b:b,n:q.n});
  }
  if(c.k==='one')return c.m==='run'?_t('{t}\nריצה רצופה',{t:a}):c.m==='walk'?_t('{t}\nהליכה רצופה',{t:a}):
    h.g?_t('{t}\nהליכה בעלייה\nבשיפוע {p}',{t:a,p:pfmt(h.g)}):_t('{t}\nהליכה רצופה',{t:a});
  if(c.k==='steps')return _t('מטפסים לאט\nעד שיפוע {p}\nוחוזרים למטה',{p:pfmt(mx)});
  return _t('ריצות של\n{list} דקות,\nוהליכה ביניהן',{list:trdList(trdHard(q).map(function(x){return x.s/60;}))});
}
/* and one line for a plan's week */
function trdLine(c){
  var q=trdBuild(c),h=trdFind(q,'h'),e=trdFind(q,'e'),a=trdLong(h.s);
  if(c.k==='rep')return c.m==='run'?[_t('{n} ריצות של {t}',{n:q.n,t:a}),_t('{t} הליכה בין ריצה לריצה',{t:trdLong(e.s)})]:[_t('{n} פעמים {t} מהר',{n:q.n,t:a}),_t('{t} לאט בין לבין',{t:trdLong(e.s)})];
  if(c.k==='one')return c.m==='hill'?[_t('{t} בשיפוע {p}',{t:a,p:pfmt(h.g)}),_t('הליכה, בלי לרוץ')]:c.m==='run'?[_t('{t} ריצה',{t:a}),_t('בלי לעצור')]:[_t('{t} הליכה',{t:a}),_t('בקצב נוח')];
  return [_t('ריצות של {list} דקות',{list:trdList(trdHard(q).map(function(x){return x.s/60;}))}),_t('הליכה בין ריצה לריצה')];
}
function trdPlanTimes(p){
  var a=[],lo,hi;
  p.w.forEach(function(w){w.forEach(function(c){a.push(Math.round(trdSum(trdBuild(c))/300)*5);});});
  lo=Math.min.apply(0,a);hi=Math.max.apply(0,a);
  return lo===hi?_t('{w} שבועות, {k} אימונים בשבוע, {m} דקות כל אימון',{w:p.w.length,k:p.w[0].length,m:lo}):
    _t('{w} שבועות, {k} אימונים בשבוע, {a} עד {b} דקות כל אימון',{w:p.w.length,k:p.w[0].length,a:lo,b:hi});
}
/* ── its screens ── */
function trdOpen(){_trd.v='setup';_trd.open='';_fitView='tread';renderFitness();window.scrollTo(0,0);}
function trdShow(v){_trd.v=v;_trd.open='';_fitView='tread';renderFitness();window.scrollTo(0,0);}
function trdStepHTML(lab,val,k){
  return '<div class="trd-st"><span>'+esc(lab)+'</span><button class="trd-rb" aria-label="'+esc(_t('{what}: פחות',{what:lab}))+'" onclick="trdStep(\''+k+'\',-1)">&minus;</button><b>'+esc(val)+'</b>'+
    '<button class="trd-rb" aria-label="'+esc(_t('{what}: יותר',{what:lab}))+'" onclick="trdStep(\''+k+'\',1)">+</button></div>';
}
function trdSegB(on,js,t){return '<button class="tmz-p'+(on?' on':'')+'" aria-pressed="'+!!on+'" onclick="'+js+'">'+esc(t)+'</button>';}
function trdSet(k,v){trdS()[k]=v;trdKeep();renderFitness();}
function trdStep(k,d){
  var S=trdS(),dv=fromDisplaySpeed(.5),z,f,x,c;
  if(k==='W'){S.W=trdSnap(trdCl(S.W+d*dv,3,6.5));trdKeep();}
  else if(k==='R'){S.R=trdSnap(trdCl(S.R+d*dv,7,15));trdKeep();}
  else if(k==='n'){c=_trd.c.n+_trd.adj.n+d;if(c>=1&&c<=20)_trd.adj.n+=d;}
  else if(k==='dist'){trdDist(d);return;}
  else{
    z=k.charAt(0);f=k.charAt(2);
    x=trdBuild(_trd.c,_trd.adj).filter(function(y){return y.k===z;}).map(function(y){return y[f];});
    if(d<0?Math.min.apply(0,x)>(f==='s'?60:f==='v'?2.05:0):Math.max.apply(0,x)<(f==='s'?3600:f==='v'?19.95:S.inc))_trd.adj[z][f]+=d*(f==='s'?30:f==='v'?dv:1);
  }
  renderFitness();
}
function trdPick(id){for(var i=0;i<TRD_ONE.length;i++)if(TRD_ONE[i].id===id){_trd.c=TRD_ONE[i].c;_trd.id=id;}_trd.adj=trdBlank();_trd.back='setup';trdShow('prev');}
function trdPickPlan(id){_trd.pl=id;trdShow('plan');}
function trdPickWeek(w,s){var p=trdPlan(_trd.pl);_trd.wk=w;_trd.se=s;_trd.c=p.w[w][s];_trd.id=p.id;_trd.adj=trdBlank();_trd.back='plan';trdShow('prev');}
/* the plan is done and she wants it again: every workout is marked not done, nothing leaves the diary */
function trdAgain(){delete trdS().done[_trd.pl];trdKeep();trdPickWeek(0,0);}
function trdEdit(k){_trd.open=_trd.open===k?'':k;renderFitness();}
function trdSetupHTML(){
  var S=trdS(),h='<div class="trd"><div class="trd-seg two">'+trdSegB(S.tab==='one',"trdSet('tab','one')",_t('אימון בודד'))+trdSegB(S.tab==='plan',"trdSet('tab','plan')",_t('תוכנית אימונים'))+'</div>';
  if(S.tab==='one'){
    h+='<div class="trd-seg">'+['easy','mid','hard'].map(function(k){return trdSegB(S.lv===k,"trdSet('lv','"+k+"')",tmzLvLabel(k));}).join('')+'</div>';
    TRD_ONE.forEach(function(w){
      if(w.lv!==S.lv||(!S.inc&&w.c.m==='hill'))return;
      var q=trdBuild(w.c);
      h+='<button class="trd-wk" onclick="trdPick(\''+w.id+'\')"><span class="trd-wt"><b>'+esc(trdName(w.id))+'</b><i>'+esc(trdShort(Math.round(trdSum(q)/60)*60))+'</i></span>'+
         '<span class="trd-wb">'+trdRoute(q,{h:w.c.m==='hill'?134:110})+(w.c.k==='rep'?'<em>&times;'+nfmt(q.n)+'</em>':'')+'</span></button>';
    });
  }else TRD_PLANS.forEach(function(p){
    if(S.inc<12&&p.id==='p3')return;
    var nx=trdNext(p);
    h+='<button class="trd-wk" onclick="trdPickPlan(\''+p.id+'\')"><span class="trd-wt"><b>'+esc(trdName(p.id))+'</b></span><span class="trd-who">'+esc(trdWho(p.id))+'</span><span class="trd-un">'+esc(trdGrows(p.id))+'</span>'+
       trdRoute(null,{plan:p,h:162})+'<span class="trd-tm">'+esc(!trdBegun(p)?trdPlanTimes(p):nx?_t('התוכנית שלך: שבוע {n} מתוך {m}',{n:nx.w+1,m:p.w.length}):_t('סיימת את התוכנית'))+'</span></button>';
  });
  return h+'<div class="tmz-card trd-card"><div class="trd-l">'+esc(_t('הקצב שלי'))+'</div>'+trdStepHTML(_t('הליכה נוחה'),trdSp(S.W),'W')+trdStepHTML(_t('ריצה נוחה'),trdSp(S.R),'R')+
    '<div class="trd-l" style="margin-top:8px">'+esc(_t('השיפוע בהליכון שלי'))+'</div><div class="trd-seg">'+
    [0,10,15].map(function(x){return trdSegB(S.inc===x,"trdSet('inc',"+x+')',x?_t('עד {p}',{p:pfmt(x)}):_t('בלי שיפוע'));}).join('')+'</div></div></div>';
}
function trdPlanHTML(){
  var p=trdPlan(_trd.pl),nx=trdNext(p),h='<div class="trd"><p class="trd-ps">'+esc(trdPlanTimes(p))+'</p><div class="tmz-card trd-slab"><span class="trd-un">'+esc(trdGrows(p.id))+'</span>'+trdRoute(null,{plan:p,h:162})+'</div>';
  p.w.forEach(function(w,i){
    var same=w[0]===w[1]&&w[1]===w[2];
    h+='<div class="trd-wr'+(nx&&nx.w===i?' now':'')+'"><span class="trd-no"><small>'+esc(_t('שבוע'))+'</small>'+nfmt(i+1)+'</span><div>';
    (same?[0]:[0,1,2]).forEach(function(s){
      var z=trdLine(w[s]),go=s,dn=(same?[0,1,2]:[s]);
      if(same)for(go=0;go<2&&trdIsDone(p,i,go);)go++;
      h+='<button class="trd-se" onclick="trdPickWeek('+i+','+go+')"><span class="trd-ic">'+trdFig(w[s].m==='run'?'run':'walk',44)+'</span><span class="x"><b>'+esc(z[0])+'</b><small>'+esc(z[1])+'</small></span>'+
         '<span class="trd-dn" role="img" aria-label="'+esc(_t('{n} מתוך {m} אימונים נעשו',{n:dn.filter(function(x){return trdIsDone(p,i,x);}).length,m:dn.length}))+'">'+dn.map(function(x){return '<u'+(trdIsDone(p,i,x)?' class="on"':'')+'></u>';}).join('')+'</span></button>';
    });
    h+='</div></div>';
  });
  h+='<p class="trd-ps" style="margin:4px 4px 0">'+esc(_t('היה קשה מדי? עושים את אותו שבוע שוב.'))+'</p>';
  return h+(nx?'<button class="tmz-go" onclick="trdPickWeek('+nx.w+','+nx.s+')">'+esc(trdBegun(p)?_t('לאימון הבא'):_t('לאימון הראשון'))+'</button>':
    '<p class="trd-ps" style="margin-top:16px">'+esc(_t('סיימת את התוכנית'))+'</p><button class="tmz-go" onclick="trdAgain()">'+esc(_t('להתחיל את התוכנית מההתחלה'))+'</button>')+'</div>';
}
function trdPrevHTML(){
  var c=_trd.c,q=trdBuild(c,_trd.adj),h=trdHard(q),e=trdFind(q,'e'),S=trdS(),o='',
      gs=h.map(function(x){return x.g;}),vs=h.map(function(x){return x.v;}),g0=Math.min.apply(0,gs),g1=Math.max.apply(0,gs),v0=Math.min.apply(0,vs),v1=Math.max.apply(0,vs),
      vt=v0===v1?trdV(v0):trdV(v0)+'–'+trdV(v1);
  function inc(a,b){return !b?_t('בלי שיפוע'):a===b?_t('שיפוע {p}',{p:pfmt(a)}):_t('שיפוע {a} עד {b}',{a:nfmt(a),b:pfmt(b)});}
  function tile(k,x,v,g){
    return '<button class="trd-tl" aria-expanded="'+(_trd.open===k)+'" onclick="trdEdit(\''+k+'\')"><b>'+esc(trdPart(k,c.m))+'</b><i class="trd-slit'+(k==='h'?' lt':'')+(v.length>5?' rg':'')+'">'+esc(v)+'</i><span>'+esc(speedUnit())+'</span><span>'+esc(g)+'</span>'+
      (c.k==='seq'?'':'<span>'+esc(c.k==='steps'?_t('{t} בכל שיפוע',{t:trdLong(x.s)}):trdLong(x.s))+'</span>')+'<em>'+esc(_trd.open===k?_t('לסגור'):_t('לשנות'))+'</em></button>';
  }
  function ed(k,x,v,g){
    return _trd.open!==k?'':'<div class="tmz-card trd-card">'+(c.k==='seq'?'':trdStepHTML(_t('זמן'),wtFace(x.s),k+'.s'))+trdStepHTML(_t('מהירות'),v+' '+speedUnit(),k+'.v')+(S.inc?trdStepHTML(_t('שיפוע|הליכון'),g,k+'.g'):'')+'</div>';
  }
  o='<div class="trd"><div class="trd-top"><div><div class="trd-sm">'+esc(_trd.back==='plan'?_t('שבוע {w}, אימון {s}, {n} דקות',{w:_trd.wk+1,s:_trd.se+1,n:Math.round(trdSum(q)/60)}):_t('{n} דקות',{n:Math.round(trdSum(q)/60)}))+'</div><p class="trd-say">'+esc(trdSent(c,q))+'</p></div>'+
    '<img class="trd-mc" src="'+liveBase()+'assets/fit/trd-machine.webp" alt=""></div>';
  o+='<div class="tmz-card trd-slab">'+trdRoute(q,{h:c.m==='hill'?226:186,big:1})+
    (c.k==='rep'?'<div class="trd-rep"><button class="trd-rb" aria-label="'+esc(_t('פחות סבבים'))+'" onclick="trdStep(\'n\',-1)">&minus;</button><b>'+esc(_t('חוזרים {n} פעמים',{n:q.n}))+'</b><button class="trd-rb" aria-label="'+esc(_t('יותר סבבים'))+'" onclick="trdStep(\'n\',1)">+</button></div>':'')+'</div>';
  o+='<div class="trd-two'+(e?'':' uno')+'">'+tile('h',h[0],vt,inc(g0,g1))+(e?tile('e',e,trdV(e.v),inc(e.g,e.g)):'')+'</div>';
  o+=ed('h',h[0],vt,g0===g1?pfmt(g0):_t('{a} עד {b}',{a:nfmt(g0),b:pfmt(g1)}))+(e?ed('e',e,trdV(e.v),pfmt(e.g)):'');
  return o+'<button class="tmz-go" onclick="trdGo()">'+esc(_t('להתחיל'))+'</button></div>';
}
function trdDoneHTML(){
  var s=_trs,mins=s.secs/3600;
  return '<div class="trd"><div class="trd-dish" style="background-image:url('+liveBase()+'assets/fit/sum/dish.webp)"><img src="'+liveBase()+'assets/fit/trd-machine.webp" alt=""></div>'+
    '<div class="tmz-card trd-card"><div class="trd-sum"><div><small>'+esc(_t('זמן'))+'</small><b>'+wtFace(s.secs)+'</b></div><div><small>'+esc(_t('מרחק'))+'</small><b>'+esc(fmtDist(s.dist))+'</b></div>'+
    '<div><small>'+esc(_t('מהירות ממוצעת'))+'</small><b>'+esc(trdSp(s.dist/1000/mins))+'</b></div></div>'+trdRoute(s.q,{line:1,h:s.q.some(function(x){return x.g>3;})?100:58})+'</div>'+
    '<div class="tmz-card trd-card">'+trdStepHTML(_t('המרחק לפי ההליכון'),nfmt(toDisplayDist(s.dist),{minimumFractionDigits:1,maximumFractionDigits:1})+' '+distUnit(),'dist')+
    '<p class="trd-note q">'+esc(_t('חישבנו מהמהירות ומהזמן. אם המסך של ההליכון מראה משהו אחר, אפשר לתקן כאן.'))+'</p></div>'+
    '<div class="tmz-card trd-card"><p class="trd-note" style="margin:0">'+esc(s.week?_t('נשמר ביומן האימונים, וסומן בתוכנית שלך.'):_t('נשמר ביומן האימונים, ונספר בשבוע.'))+'</p></div>'+
    '<button class="tmz-go" onclick="trdSumClose()">'+esc(_t('סגור'))+'</button></div>';
}
function renderFitTread(){
  var v=_trd.v,t=document.getElementById('hdr-title'),c=document.getElementById('content');
  if((v==='prev'&&!_trd.c)||(v==='done'&&!_trs))v=_trd.v='setup';
  /* she came back to a treadmill screen while it is running: the screen under it stays the one it started from */
  t.textContent=v==='prev'||v==='plan'?trdName(v==='plan'?_trd.pl:_trd.id):v==='done'?_t('סיימת'):_t('הליכון');
  if(v==='setup'||v==='done')fitUp('home',function(){if(v==='done')trdSumClose();else{_fitView='home';renderFitness();window.scrollTo(0,0);}});
  else if(v==='prev'&&_trd.back==='plan')fitUp('treadplan',function(){trdShow('plan');});
  else fitUp('tread',function(){trdShow('setup');});
  c.innerHTML=v==='plan'?trdPlanHTML():v==='prev'?trdPrevHTML():v==='done'?trdDoneHTML():trdSetupHTML();
  trdDraw();
}
/* ── THE PLAYER ──
   Read off the wall clock like the timer, so a locked phone comes back to the right part. p.from is where the
   timeline began; a jump moves it. What was really walked is added up as it happens (did), so skipping ahead is
   not counted as walking and slowing down is not counted at the old speed. */
function trdGo(){
  if(_trp)return trdFull(true);
  if(_wtOpen||wtRunning())wtDone();
  var plan=_trd.back==='plan';
  _trp={q:trdBuild(_trd.c,_trd.adj),m:_trd.c.m,title:trdName(_trd.id),plan:plan?_trd.pl:'',wk:_trd.wk,se:_trd.se,from:Date.now()+TRD_PREP*1000,paused:0,last:0,did:{s:0,d:0},seg:-1,cued:{},full:true};
  sndPrime();trdRunOn();trdPaint();
}
function trdRunOn(){clearInterval(_trpIv);_trpIv=setInterval(trdTick,200);wtLockOn();trdTick();}
document.addEventListener('visibilitychange',function(){if(!document.hidden&&_trp&&!_trp.paused)wtLockOn();});
function trdEl(){return ((_trp.paused||Date.now())-_trp.from)/1000;}
function trdAt(t){
  var q=_trp.q,a=0,i=0,T=Math.max(0,t);
  for(;i<q.length-1&&T>=a+q[i].s;i++)a+=q[i].s;
  return {i:i,a:a,x:q[i],nx:q[i+1]||null,left:Math.max(0,Math.ceil(a+q[i].s-T))};
}
/* add what was walked since the last look */
function trdWalk(t){
  var p=_trp,T=trdSum(p.q),a=trdCl(p.last,0,T),b=trdCl(t,0,T);
  if(b>a){p.did.s+=b-a;p.did.d+=(trdKm(p.q,b)-trdKm(p.q,a))*1000;}
  p.last=t;
}
function trdPause(){
  if(!_trp)return;
  if(_trp.paused){_trp.from+=Date.now()-_trp.paused;_trp.paused=0;sndPrime();trdRunOn();}
  else{trdTick();if(!_trp)return;_trp.paused=Date.now();clearInterval(_trpIv);wtLockOff();try{window.speechSynthesis.cancel();}catch(e){}}
  trdPaint();
}
function trdJump(d){
  var p=_trp;if(!p)return;
  var t=trdEl(),at=trdAt(t),to;
  trdWalk(t);
  to=t<0?0:d>0?at.a+at.x.s:(t-at.a>3||!at.i)?at.a:at.a-p.q[at.i-1].s;
  p.from=(p.paused||Date.now())-to*1000;p.last=to;p.seg=-1;p.cued={};
  trdTick();
}
/* a change on the machine, from here on: this part, and every part like it */
function trdNow(f,d){
  var p=_trp;if(!p)return;
  var t=trdEl(),at=trdAt(t),k=at.x.k,dv=fromDisplaySpeed(.5);
  trdWalk(t);
  p.q.forEach(function(x,i){
    if(i<at.i||x.k!==k||(k!=='h'&&k!=='e'&&i!==at.i))return;
    if(f==='v')x.v=trdSnap(x.v+d*dv);else x.g=trdCl(x.g+d,0,trdS().inc);
  });
  trdRoad();trdTick();
}
function trdFull(on){if(!_trp)return;_trp.full=on;trdPaint();}
function trdSnd(){gtAudNext();gtTx('trd-snd',gtAudLabel(gtAudMode()));}
/* "in ten seconds": what to press on the machine, before it has to be pressed */
function trdSay(nx){
  var v=nfmt(toDisplaySpeed(nx.v),{maximumFractionDigits:1}),nm=trdPart(nx.k,_trp.m);
  gtSpeak(!trdS().inc?_t('בעוד עשר שניות, {name}. מהירות {v}.',{name:nm,v:v}):nx.g?_t('בעוד עשר שניות, {name}. מהירות {v}, שיפוע {g}.',{name:nm,v:v,g:nfmt(nx.g)}):_t('בעוד עשר שניות, {name}. מהירות {v}, בלי שיפוע.',{name:nm,v:v}));
}
function trdTick(){
  var p=_trp;if(!p)return;
  var t=trdEl(),T=trdSum(p.q),at;
  trdWalk(t);
  if(t>=T){wtSound('done');trdFinish();return;}
  at=trdAt(t);
  if(!p.paused){
    if(t<0){var c=Math.ceil(-t);if(c<=3&&!p.cued['p'+c]){p.cued['p'+c]=1;wtSound('tick');}}
    else{
      if(at.i!==p.seg){
        var first=p.seg<0&&!at.i&&t<2;
        p.seg=at.i;p.cued={};wtSound(at.x.k==='h'||first?'go':'rest');
        if(first)gtSpeak(_t('מתחילים בחימום. מהירות {v}.',{v:nfmt(toDisplaySpeed(at.x.v),{maximumFractionDigits:1})}));
      }
      if(at.nx&&at.left<=10&&at.left>6&&!p.cued.ten){p.cued.ten=1;wtSound('tick');trdSay(at.nx);}
      if(at.left<=3&&at.left>0&&!p.cued['t'+at.left]){p.cued['t'+at.left]=1;wtSound('tick');}
    }
  }
  trdWrite(t,T,at);
}
function trdRoad(){var g=document.getElementById('trd-gr');if(g&&_trp){g.innerHTML=trdRoute(_trp.q,{live:1,h:_trp.q.some(function(x){return x.g>3;})&&window.innerHeight>700?100:58});trdDraw();}}
function trdPaint(){
  var p=_trp,el=document.getElementById('trp'),h,r;
  if(!p){if(el)el.remove();return;}
  if(!el){document.body.insertAdjacentHTML('beforeend','<div id="trp"></div>');el=document.getElementById('trp');}
  r=!p.paused;
  if(!p.full){
    el.className='wtp trd-pill';
    el.innerHTML='<button class="wtp-o" onclick="trdFull(true)"><span class="wtp-n" id="trd-fc"></span><span class="wtp-s"><span id="trd-nm"></span><i id="trd-rd"></i></span></button>'+
      '<button class="wtp-x" onclick="trdPause()">'+esc(r?_t('עצור'):_t('המשך'))+'</button>'+(r?'':'<button class="wtp-c" aria-label="'+esc(_t('סיום האימון'))+'" onclick="trdFinish()">&times;</button>');
    trdTick();return;
  }
  function dial(f,lab){return '<div class="tmz-card"><small>'+esc(lab)+'</small><b id="trd-d'+f+'"></b><p><button class="trd-rb" aria-label="'+esc(_t('{what}: פחות',{what:lab}))+'" onclick="trdNow(\''+f+'\',-1)">&minus;</button><button class="trd-rb" aria-label="'+esc(_t('{what}: יותר',{what:lab}))+'" onclick="trdNow(\''+f+'\',1)">+</button></p></div>';}
  el.className='wtr trp';
  h='<div class="trd-top3"><button class="wtr-min" onclick="trdFull(false)">&#8964; '+_t('הקטן')+'</button><span id="trd-rd"></span><button class="wtr-min" id="trd-snd" onclick="trdSnd()">'+esc(gtAudLabel(gtAudMode()))+'</button></div>'+
    '<div class="wtr-face" id="trd-fc"></div><div class="wtr-track"><div class="wtr-fill" id="trd-tr" style="width:0"></div></div><div class="trd-nm" id="trd-nm"></div>'+
    '<div class="trd-dl'+(trdS().inc?'':' uno')+'">'+dial('v',_t('מהירות, {u}',{u:speedUnit()}))+(trdS().inc?dial('g',_t('שיפוע, אחוזים')):'')+'</div>'+
    '<div class="trd-nx" id="trd-nx"></div><div id="trd-gr"></div><div class="trd-gl"><span id="trd-el"></span><span id="trd-lf"></span></div>'+
    '<div class="gt-c3"><button class="gt-rb gt-sk" onclick="trdJump(-1)"><svg viewBox="0 0 24 24"><path d="M18 5v14M5 5l10 7-10 7z"/></svg><span>'+esc(_t('הקודם'))+'</span></button>'+
    '<button class="gt-rb big" onclick="trdPause()">'+(r?'<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>':'<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>')+'<span>'+esc(r?_t('עצור'):_t('המשך'))+'</span></button>'+
    '<button class="gt-rb gt-sk" onclick="trdJump(1)"><svg viewBox="0 0 24 24"><path d="M6 5v14M19 5l-10 7 10 7z"/></svg><span>'+esc(_t('הבא'))+'</span></button></div>'+
    '<button class="gt-end" onclick="trdFinish()">'+esc(_t('סיום האימון'))+'</button>';
  el.innerHTML=h;trdRoad();trdTick();
}
/* what changes, five times a second */
function trdWrite(t,T,at){
  var p=_trp,x=at.x,nx=at.nx,pre=t<0,soon=!pre&&nx&&at.left<=10,el=document.getElementById('trp'),k=_trdRS,f=trdCl(t,0,T),w,s;
  if(!el)return;
  gtTx('trd-fc',pre?nfmt(Math.ceil(-t)):wtFace(at.left));
  gtTx('trd-nm',pre?_t('מתחילים בחימום'):trdPart(x.k,p.m));
  gtTx('trd-rd',x.r&&p.q.n>1?_t('סבב {n} מתוך {m}',{n:x.r,m:p.q.n}):p.title);
  if(!p.full)return;
  el.classList.toggle('soon',!!(soon||pre));
  w=document.getElementById('trd-tr');if(w)w.style.width=(pre?0:(1-(t-at.a)/x.s)*100).toFixed(1)+'%';
  gtTx('trd-dv',trdV(x.v));gtTx('trd-dg',nfmt(x.g));
  if(nx){
    s={n:at.left,name:trdPart(nx.k,p.m),v:trdSp(nx.v),p:pfmt(nx.g)};
    s=!trdS().inc?(soon?_t('בעוד {n}: {name}, {v}',s):_t('בהמשך: {name}, {v}',s)):(soon?_t('בעוד {n}: {name}, {v}, שיפוע {p}',s):_t('בהמשך: {name}, {v}, שיפוע {p}',s));
  }
  gtTx('trd-nx',pre?_t('לחבר את מפתח הבטיחות לבגד'):nx?s:_t('זה המקטע האחרון'));
  w=document.getElementById('trd-nx');if(w)w.classList.toggle('lt',!!(soon||pre));
  gtTx('trd-el',_t('עברו {t}',{t:wtFace(Math.floor(f))}));gtTx('trd-lf',_t('נשארו {t}',{t:wtFace(Math.ceil(T-f))}));
  w=document.getElementById('trd-me');
  if(w&&k){
    w.style.left=k.X(f)+'px';w.style.top=k.Y(Math.min(f,T-.01))+'px';
    document.getElementById('trd-lit').style.clipPath=k.rtl?'inset(0 0 0 '+k.X(f)+'px)':'inset(0 '+(k.W-k.X(f))+'px 0 0)';
  }
}
/* INTO THE DIARY the moment it ends, as a workout with one cardio row - minutes and metres, the shape logCardio
   writes - so the week, the history and the treadmill's own card count it. Under a minute there is nothing to keep. */
function trdFinish(){
  var p=_trp,log,ent,all;
  if(!p)return;
  trdWalk(trdEl());
  clearInterval(_trpIv);_trpIv=null;_trp=null;wtLockOff();
  if(p.did.s<60){trdPaint();return;}
  all=trdSum(p.q);
  _trs={secs:Math.round(p.did.s),dist:Math.round(p.did.d),q:p.q,at:Date.now(),week:false};
  log=loadWorkoutLog();
  log.push(ent={date:_trs.at,name:p.title,duration:Math.max(1,Math.round(_trs.secs/60)),tread:{plan:p.plan,w:p.wk,s:p.se},
    exercises:[{name:p.m==='hill'?'הליכה בשיפוע':'הליכון',targetSets:1,targetReps:0,warm:[],sets:[{mins:Math.max(1,Math.round(_trs.secs/60)),dist:_trs.dist}]}]});   // i18n-exempt: the library's own ids for x212 and x211
  saveWorkoutLog(log);_stkWorkoutDays=null;
  /* a plan's workout counts from three quarters of it */
  if(p.plan&&p.did.s>=all*.75){var S=trdS();(S.done[p.plan]=S.done[p.plan]||{})[p.wk+'.'+p.se]=1;_trs.week=true;trdKeep();}
  _trs.plan=p.plan;
  trdPaint();
  if(currentModule!=='fitness')enterModule('fitness');
  trdShow('done');
}
function trdDist(d){
  var s=_trs,l=loadWorkoutLog(),i,u=fromDisplayDist(.1);
  s.dist=Math.max(0,Math.round(fromDisplayDist(Math.round(toDisplayDist(s.dist)*10)/10)+d*u));
  for(i=l.length-1;i>=0;i--)if(l[i].date===s.at){l[i].exercises[0].sets[0].dist=s.dist;break;}
  saveWorkoutLog(l);renderFitness();
}
function trdSumClose(){
  var s=_trs;_trs=null;
  if(s&&s.plan){_trd.pl=s.plan;trdShow('plan');return;}
  _trd.v='setup';_fitView='home';renderFitness();window.scrollTo(0,0);
}
