function qTop(t){return '<div class="wtk-o top" data-rise>'+t+'</div>';}
function qEx(sub){return ftkEx(_fitSummaryEntry.exercises[0].name,sub||'','');}
var Q={
 list:function(){return ['עשיתי את התרגילים נכון?','כאב לי באמצע תרגיל, מה עושים?','כמה זמן לנוח?','מה לעשות באימון הבא?','איך התקדמתי?','מה כדאי לאכול עכשיו?'];},
 tech:function(){var r=exByName(_fitSummaryEntry.exercises[0].name),im=function(n,c){return '<img class="'+(c||'')+'" src="'+liveBase()+'assets/body/'+n+'.webp" alt="">';};
  return qEx()+'<div class="q2"><div><div class="bx"><video src="'+stVidSrc(r)+'" muted loop playsinline autoplay></video></div><b>ככה זה נראה</b></div><div><div class="bx"><span class="fg">'+im('body-front')+im('shoulders','o')+im('triceps','o x')+im('chest')+'</span></div><b>כאן מרגישים</b><small>בחזה, ופחות בכתף וביד</small></div></div>'+
  '<div class="qh">טעויות נפוצות בתרגיל הזה</div><div class="wtk-l">'+r.k.map(function(k){var p=k.replace(/\.$/,'').split(' — ');return '<div class="qr"><b>'+p[0]+'</b>'+(p[1]?'<small>'+p[1]+'</small>':'')+'</div>';}).join('')+'</div>';},
 where:function(){var F=[[50,13.5],[21,21.5],[79,21.5],[36,25.5],[64,25.5],[12,36.5],[88,36.5],[9,48],[91,48],[35,69.5],[65,69.5],[34,91],[66,91]],B=[[50,14.5],[33,24],[67,24],[50,37],[33,56],[67,56],[33,74],[67,74]];
  var d=function(L,on){return L.map(function(p,i){return '<i class="'+(i===on?'on':'')+'" style="left:'+p[0]+'%;top:'+p[1]+'%"></i>';}).join('');};
  return qEx()+'<div class="wtk-q">איפה כאב?</div><p class="wtk-n" style="margin-top:4px">לוחצים על המקום בגוף</p><div class="qb"><span><img src="'+liveBase()+'assets/body/body-front.webp">'+d(F,2)+'<em style="left:62%;top:9.5%">כתף</em></span><span><img src="'+liveBase()+'assets/body/body-back.webp">'+d(B,-1)+'</span></div>';},
 how:function(){return qEx('כאב בכתף')+'<div class="wtk-q">איך זה הרגיש?</div><div class="wtk-xs">'+['חד, כמו דקירה','לא נוח רק בחלק מהתנועה','שריר תפוס או עייף','כאב שהתחיל אחרי האימון'].map(function(t){return '<div class="wtk-o qx">'+t+'</div>';}).join('')+'</div>';},
 ans:function(){return qEx('כאב בכתף, בחלק מהתנועה')+'<div class="qt">בפעם הבאה, לשנות דבר אחד בכל פעם</div><div class="wtk-l">'+
  [['מרפקים קרובים יותר לגוף','בערך 45 מעלות. מרפקים פתוחים לצדדים מעמיסים על הכתף.'],['משקל קל יותר, ולרדת לאט','50 ק"ג במקום 62.5 ק"ג.'],['עדיין לא נוח? להחליף ללחיצה במשקולות','היד חופשייה לזוז במסלול שנוח לכתף.']].map(function(a,i){return '<div class="qr a"><i>'+(i+1)+'</i><div><b>'+a[0]+'</b><small>'+a[1]+'</small></div></div>';}).join('')+'</div>'+
  '<div class="wtk-act wtk-w"><button class="y">להתחיל מ־50 ק"ג</button></div><p class="qw">כאב חזק, נפיחות, נימול, או כאב שמגביל יותר משלושה ימים: לעצור ולפנות לרופא.</p>';},
 sharp:function(){return qEx('כאב חד בכתף')+'<div class="qt">לעצור את התרגיל הזה עד שהכאב עובר</div><div class="wtk-l">'+
  [['לא לבדוק אם זה עדיין כואב','לדחוף דרך כאב חד יכול להחמיר אותו.'],['אפשר להמשיך להתאמן בלי כאב','למשל רגליים ובטן, אם הכתף לא מרגישה את זה.'],['לחזור בהדרגה','כשהתנועה בלי משקל לא כואבת, להתחיל במשקל קל.']].map(function(a,i){return '<div class="qr a"><i>'+(i+1)+'</i><div><b>'+a[0]+'</b><small>'+a[1]+'</small></div></div>';}).join('')+'</div>'+
  '<p class="qw">היד לא זזה כרגיל, יש נפיחות או נימול, או שאין שיפור תוך שלושה ימים? לפנות לרופא.</p><p class="qw" style="color:var(--nu-ink);font-weight:800">הכאב בא עם לחץ בחזה, קוצר נשימה או סחרחורת? להתקשר עכשיו ל־101.</p>';}
};
function qShow(k){var c=document.querySelector('.wtk'),i=c.querySelector('.wtk-in');
 if(k==='list'){[].forEach.call(c.querySelectorAll('button.wtk-o'),function(b){b.parentNode.remove();});i.insertAdjacentHTML('beforebegin',Q.list().map(function(t){return '<div class="wtk-o qx">'+t+'</div>';}).join(''));return;}
 [].slice.call(c.children).forEach(function(x){if(x!==i)x.remove();});i.insertAdjacentHTML('beforebegin',Q[k]());scrollTo(0,0);}
