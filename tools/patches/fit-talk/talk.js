/* PROTOTYPE of the talk about a workout (29 Dec), for pictures only: sample answers, nothing translated, not in dev. Waits for Asaf. */
var _ftk={e:null,at:''};
var FTK_MIC='<svg viewBox="0 0 24 24"><rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>',FTK_UP='<svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
function ftkOpts(){return [['rest','כמה זמן לנוח?'],['next','מה לעשות באימון הבא?'],['prog','איך התקדמתי?'],['food','מה כדאי לאכול עכשיו?'],['swap','להחליף תרגיל']];}
function fitTalk(e,el){_ftk={e:e,at:''};_fitView='talk';riseTo(el||document.querySelector('.wsq-talk'),ftkDraw);}
function ftkGo(k,el){_ftk.at=k;riseTo(el,ftkDraw);}
function ftkVid(n){var r=exByName(n);return r&&EX_DEMO[exDemoId(r)]?'<video src="'+stVidSrc(r)+'" muted loop playsinline autoplay></video>':'';}
function ftkIn(t){return '<div class="ftk-in" data-fall><textarea rows="1" data-nomic placeholder="'+t+'"></textarea><button>'+FTK_MIC+'</button></div>';}
function ftkDraw(){
  var k=_ftk.at,e=_ftk.e,h='<div class="ftk">',nm=greetName(),T=ftkOpts().filter(function(o){return o[0]===k;})[0];
  document.body.classList.add('fit-talk');document.body.classList.remove('fit-sumq');
  document.getElementById('hdr-title').textContent='האימון שלך';
  if(!k)h+='<button class="ftk-c" data-rise><span class="ws-dish" style="background-image:url('+liveBase()+'assets/fit/sum/dish.webp)"><span class="ws-mip" id="ws-mip"></span></span><span>'+_t('נדבר על האימון')+'</span></button>'+
    '<div class="ftk-say" data-fall>'+esc('כל הכבוד, '+nm+'. על מה נדבר?')+'</div>'+ftkOpts().map(function(o){return '<div data-fall><button class="ftk-o" onclick="ftkGo(\''+o[0]+'\',this)">'+o[1]+'</button></div>';}).join('')+ftkIn('או לכתוב כאן…');
  else if(T)h+='<button class="ftk-o top" data-rise>'+T[1]+'</button>'+ftkAns(k,e)+ftkIn('עוד משהו?');
  else h+=ftkAns(k,e)+ftkIn('לענות למיפ…');
  document.getElementById('content').innerHTML=h+'</div>';
  var m=document.getElementById('ws-mip');if(m)beemMount(m,{play:'counted'});
}
function ftkAns(k,e){
  var row=function(v,b,s,em){return '<div class="ftk-r">'+v+'<div><b>'+b+'</b>'+(s?'<small>'+s+'</small>':'')+'</div>'+(em?'<em>'+em+'</em>':'')+'</div>';};
  if(k==='rest')return '<div class="ftk-big" data-fall><b>יומיים מנוחה לחזה</b><span>אפשר לאמן אותו שוב ביום חמישי</span></div>'+
    '<div class="ftk-l" data-fall>'+row('','למה יומיים?','היו 9 סטים לחזה, וחלקם עד הסוף','')+row('','מחר אפשר לאמן','גב או רגליים','')+'</div><p class="ftk-n" data-fall>זו המלצה כללית. אם השריר עוד כואב, אפשר לחכות עוד יום.</p>';
  if(k==='next')return '<div class="ftk-l" data-fall style="margin-top:28px">'+e.exercises.map(function(x){var g=fsgGoal(x,e);return row(ftkVid(x.name),esc(exLabel(x.name)),x.sets.length+' סטים של '+g.r,fmtWeight(g.w));}).join('')+'</div><p class="ftk-n" data-fall>האימון הבא ייפתח על המשקלים האלה. אפשר לשנות אותם תוך כדי.</p>';
  if(k==='food')return '<div class="ftk-big" data-fall><b>20 עד 40 גרם חלבון</b><span>בארוחה הקרובה</span></div><div class="ftk-l" data-fall>'+row('','קופסת טונה','','25 גרם')+row('','גביע קוטג׳','','27 גרם')+row('','חזה עוף, 120 גרם','','37 גרם')+'</div><p class="ftk-n" data-fall>נשארו לך היום 62 גרם חלבון.</p><div class="ftk-act" data-fall style="padding:14px 40px"><button class="y">לרשום ארוחה</button></div>';
  if(k==='pain'){var x=e.exercises[0];return '<div class="ftk-u">כאבה לי קצת הכתף בסט האחרון</div><div class="ftk-b"><span class="av" id="ws-mip"></span><div><p>טוב שכתבת. בפעם הבאה כדאי להתחיל קל יותר, ואם זה כואב שוב, עוצרים.</p><p>אם הכאב חזק או לא עובר, כדאי להיבדק אצל רופא.</p></div></div>'+
    '<div class="ftk-l">'+row(ftkVid(x.name),esc(exLabel(x.name)),'במקום '+fmtWeight(62.5),fmtWeight(50))+'<div class="ftk-act"><button class="y">כן, להקל</button><button class="n">לא עכשיו</button></div></div>';}
  return '';
}
