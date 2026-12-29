/* draft of two more questions: how am I doing, and swapping an exercise. Shown to Asaf as pictures first */
function p2Top(x){var S=(x.sets||[]).filter(function(s){return s.reps>0;}),b=null;S.forEach(function(s){if(!b||(s.weight||0)>b.w||(s.weight||0)===b.w&&s.reps>b.r)b={w:s.weight||0,r:s.reps};});return b;}
function p2Hist(n,e){var L=[];loadWorkoutLog().forEach(function(w){if(w.date>e.date||w.date<e.date-45*864e5)return;(w.exercises||[]).forEach(function(x){var b=x.name===n&&p2Top(x);if(b)L.push({d:w.date,w:b.w,r:b.r});});});return L;}
function p2Rows(e){return e.exercises.map(function(x){var H=p2Hist(x.name,e),a=H[0],z=H[H.length-1];return {n:x.name,H:H,dw:Math.round((z.w-a.w)*100)/100,dr:z.r-a.r,a:a,z:z};});}
function p2Say(r){return r.dw?(r.dw>0?'\u200e+':'\u200e\u2212')+fmtWeight(Math.abs(r.dw)):r.dr>0?'\u200e+'+r.dr+' חזרות':'אותו משקל';}
function p2Prog(e){
  var R=p2Rows(e),B=R.slice().sort(function(a,b){return b.dw/b.a.w-a.dw/a.a.w;})[0],H=B.H,W=310,T=34,Bm=112,lo=B.a.w,hi=B.z.w,n=H.length,
   X=function(i){return 14+i*(W-28)/(n-1);},Y=function(w){return Bm-(w-lo)/(hi-lo)*(Bm-T);},day=function(d){return dfmt(new Date(d),{day:'numeric',month:'long'});};
  var pts=H.map(function(h,i){return X(i)+','+Y(h.w);}).join(' ');
  return '<div class="ftk-big" data-fall><b>הוספת '+fmtWeight(B.dw)+'</b><span>ב'+esc(exLabel(B.n))+', מאז '+day(B.a.d)+'</span></div>'+
  '<div class="ftk-ch" data-fall><svg viewBox="0 0 310 148" style="direction:ltr" role="img" aria-label="'+esc(fmtWeight(lo)+' - '+fmtWeight(hi))+'"><polyline points="'+pts+'" fill="none" stroke="#e39a2b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>'+
   H.map(function(h,i){var end=i===n-1;return '<circle cx="'+X(i)+'" cy="'+Y(h.w)+'" r="'+(end?7:4)+'" fill="#e39a2b" stroke="#e6ddd6" stroke-width="2"/>';}).join('')+
   '<text x="2" y="'+(Bm-16)+'" style="direction:rtl" text-anchor="end">'+esc(fmtWeight(lo))+'</text><text x="'+(W-2)+'" y="'+(T-16)+'" style="direction:rtl" text-anchor="start">'+esc(fmtWeight(hi))+'</text>'+
   '<text class="d" x="2" y="142" style="direction:rtl" text-anchor="end">'+day(H[0].d)+'</text><text class="d" x="'+(W-2)+'" y="142" style="direction:rtl" text-anchor="start">היום</text></svg></div>'+
  '<div class="ftk-l" data-fall>'+R.filter(function(r){return r!==B;}).map(function(r){return ftkRow(ftkVid(r.n),esc(exLabel(r.n)),r.dw?'מ־'+esc(fmtWeight(r.a.w))+' ל־'+esc(fmtWeight(r.z.w)):r.dr>0?'באותו משקל, '+esc(fmtWeight(r.z.w)):'',p2Say(r));}).join('')+'</div>';
}
var p2At=-1,p2To='';
function p2Vid(n){return ftkVid(n);}
function p2Pick(e){return '<div class="ftk-q" data-fall>איזה תרגיל לא הרגיש נוח?</div><div class="ftk-xs">'+e.exercises.map(function(x,i){return '<div data-fall><button class="ftk-x" data-i="'+i+'">'+p2Vid(x.name)+'<div><b>'+esc(exLabel(x.name))+'</b></div></button></div>';}).join('')+'</div>';}
function p2Alt(e){var x=e.exercises[p2At],A=exAlternatives(x.name,60,true).filter(function(a){return EX_DEMO[exDemoId(a)]&&!e.exercises.some(function(y){return y.name===a.n;});}),seen={},L=[];
  A.forEach(function(a){var k=a.q.join();if(L.length<3&&!seen[k]){seen[k]=1;L.push(a);}});window.p2L=L.map(function(a){return a.n;});
  return '<div class="ftk-x" data-rise>'+p2Vid(x.name)+'<div><b>'+esc(exLabel(x.name))+'</b></div></div><div class="ftk-q" data-fall>אלה עובדים על אותו שריר</div><div class="ftk-xs">'+L.map(function(a){return '<div data-fall><button class="ftk-x">'+p2Vid(a.n)+'<div><b>'+esc(exLabel(a.n))+'</b></div></button></div>';}).join('')+'</div>';}
function p2Done(e){var x=e.exercises[p2At];return '<div class="ftk-x" data-rise>'+p2Vid(p2To)+'<div><b>'+esc(exLabel(p2To))+'</b><small>במקום '+esc(exLabel(x.name))+'</small></div></div><div class="ftk-q" data-fall>להחליף מהאימון הבא?</div><p class="ftk-n" data-fall style="margin-top:8px">התוכנית "אימון חזה" תתעדכן.</p><div class="ftk-act ftk-w" data-fall style="margin-top:14px"><button class="y">כן, להחליף</button><button class="n">לא עכשיו</button></div>';}
var p2F=ftkL;ftkL=function(){var L=p2F();return [L[0],L[1],{k:'prog',t:function(){return 'איך התקדמתי?';},h:p2Prog},L[2],{k:'swap',t:function(){return 'להחליף תרגיל';},h:function(e){return p2Pick(e);}}];};
