/* draft of two more questions: how am I doing, and swapping an exercise. Shown to Asaf as pictures first */
/* the same strength as the summary's (fsaE, fsaPts) and the same line (fsaLine), for every exercise of the workout */
function p2Rows(e){return e.exercises.map(function(x){var S=x.sets.filter(function(s){return s.reps>0;}),P=fsaPts(fsaHist(x.name,e.date),S,e.date,fsaE),a=P[0],b=P[P.length-1];return {n:x.name,P:P,g:P.length>1?Math.round((b.v/a.v-1)*100):0};}).sort(function(a,b){return b.g-a.g;});}
function p2Say(g){return g>1?'עלייה של '+pfmt(g):g<-1?'ירידה של '+pfmt(-g):'אותה רמה';}
var p2X=-1;
function p2Prog(e){
  var R=p2Rows(e),up=R.filter(function(r){return r.g>1;}).length;
  return '<div class="ftk-big" data-fall><b>'+(up===R.length&&up>1?'התחזקת בכל התרגילים':up>1?'התחזקת ב־'+up+' תרגילים':up?'התחזקת בתרגיל אחד':'שמרת על הרמה שלך')+'</b><span>מאז '+fsaDay(R[0].P[0].d)+'</span></div>'+
  '<div class="ftk-xs" style="margin-top:28px">'+R.map(function(r){return '<div data-fall><button class="ftk-x">'+ftkVid(r.n)+'<div><b>'+esc(exLabel(r.n))+'</b><small'+(r.g>1?' style="color:#7a4e14;font-weight:700"':'')+'>'+p2Say(r.g)+'</small></div></button></div>';}).join('')+'</div>';
}
function p2One(e){var r=p2Rows(e)[0],f=function(x){return fmtWeight(Math.round(toDisplayWeight(x))*x/toDisplayWeight(x));};
  return '<div class="ftk-x" data-rise>'+ftkVid(r.n)+'<div><b>'+esc(exLabel(r.n))+'</b></div></div><div class="ftk-q" style="margin-bottom:16px">הכוח שלך בתרגיל הזה</div>'+fsaLine(r.P,f,'הערכה של המשקל שאפשר להרים פעם אחת, לפי מה שהרמת.');}
var p2At=-1,p2To='';
function p2Vid(n){return ftkVid(n);}
function p2Pick(e){return '<div class="ftk-q" data-fall>איזה תרגיל לא הרגיש נוח?</div><div class="ftk-xs">'+e.exercises.map(function(x,i){return '<div data-fall><button class="ftk-x" data-i="'+i+'">'+p2Vid(x.name)+'<div><b>'+esc(exLabel(x.name))+'</b></div></button></div>';}).join('')+'</div>';}
function p2Alt(e){var x=e.exercises[p2At],A=exAlternatives(x.name,60,true).filter(function(a){return EX_DEMO[exDemoId(a)]&&!e.exercises.some(function(y){return y.name===a.n;});}),seen={},L=[];
  A.forEach(function(a){var k=a.q.join();if(L.length<3&&!seen[k]){seen[k]=1;L.push(a);}});window.p2L=L.map(function(a){return a.n;});
  return '<div class="ftk-x" data-rise>'+p2Vid(x.name)+'<div><b>'+esc(exLabel(x.name))+'</b></div></div><div class="ftk-q" data-fall>אלה עובדים על אותו שריר</div><div class="ftk-xs">'+L.map(function(a){return '<div data-fall><button class="ftk-x">'+p2Vid(a.n)+'<div><b>'+esc(exLabel(a.n))+'</b></div></button></div>';}).join('')+'</div>';}
function p2Done(e){var x=e.exercises[p2At];return '<div class="ftk-x" data-rise>'+p2Vid(p2To)+'<div><b>'+esc(exLabel(p2To))+'</b><small>במקום '+esc(exLabel(x.name))+'</small></div></div><div class="ftk-q" data-fall>להחליף מהאימון הבא?</div><p class="ftk-n" data-fall style="margin-top:8px">התוכנית "אימון חזה" תתעדכן.</p><div class="ftk-act ftk-w" data-fall style="margin-top:14px"><button class="y">כן, להחליף</button><button class="n">לא עכשיו</button></div>';}
var p2F=ftkL;ftkL=function(){var L=p2F();return [L[0],L[1],{k:'prog',t:function(){return 'איך התקדמתי?';},h:p2Prog},L[2],{k:'swap',t:function(){return 'להחליף תרגיל';},h:function(e){return p2Pick(e);}}];};
