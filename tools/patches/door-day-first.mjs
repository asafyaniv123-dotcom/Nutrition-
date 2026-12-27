// door-day-first.mjs [--reverse] - the first run opens on the person's own day (Asaf, 27 Dec, the plan for a paid app:
// "תתחיל לעבוד על זה"): mood and best moment first, then the name, the saved page, and only then areas and the reminder.
// The birthday, the sample page and the bridge leave the walk; their screens stay in the code until he has seen this on
// his phone. In the morning it asks about yesterday and files the page under yesterday.
// Words: tools/lang-door-day-first.mjs. Check: tools/test-first-run.mjs
import fs from 'fs';
const F='dev/index.html',rev=process.argv.includes('--reverse');
const P=[
 [`  if(addrForms(appLang()))a.push('gender');
  a.push('birth');
  return a.concat(['areas','why','time','remind','bridge','mood','moment','day1']);`,`  if(addrForms(appLang()))a.push('gender');
  return a.concat(['mood','moment','name','day1','areas','time','remind']);`],
 ["concat(bkaLive()&&!bkaSess()?['acct']:[],['name']);","concat(bkaLive()&&!bkaSess()?['acct']:[]);"],
 [`     hi      ברוכים הבאים ל־Olimei, the language list in the corner
     name    Beem asks her name
     gender  how to address her - wherever addrForms says the language marks it
     areas   what matters, a cloud of chips, each a rendered object
     why     what the app is for, and how: a short questionnaire each evening
     time    at what hour to remind her - a wheel, and morning is a fine answer
     timeok  said back, and an invitation to the first summary
     mood    the first reflection, now - the well starts to fill
     moment  the best moment - the well is full
     day1    day one is saved
     remind  ONLY NOW the reminder, with one yes, then the phone's own prompt
`,`     hi      ברוכים הבאים ל־Olimei, the language list in the corner
     gender  how to address her - wherever addrForms says the language marks it
     mood    the first reflection, at once - the well starts to fill
     moment  the best moment - the well is full
     name    what to call her, so the page can say it
     day1    day one is saved
     areas   what matters, a cloud of chips, each a rendered object
     time    at what hour to remind her - a wheel, and morning is a fine answer
     remind  the reminder, with one yes, then the phone's own prompt
   The day comes first since 27 Dec: what the app gives, before what it asks.
   birth, why and bridge are not walked any more.
`],
 ["function doorDay1Page(){\n  var r=rfRec(todayStr())","/* before noon there is no day to look back on yet, so the first page is yesterday's */\nfunction doorYest(){var h=appNow().getHours();return h<12;}\nfunction doorDate(){return _dr.day||(_dr.day=doorYest()?dayShift(-1):todayStr());}\nfunction doorIsYest(){return doorDate()!==todayStr();}\nfunction doorDay1Page(){\n  var r=rfRec(doorDate())"],
 ["function doorFolio(dot,moment){\n  var day=new Date(appNow());","function doorFolio(dot,moment){\n  var day=new Date(doorDate()+'T12:00:00');"],
 ["'<div class=\"dr-body\"><div class=\"dr-q2\">'+_t('היי, אני מיפ.')+'<br>'+_t('איך קוראים לך?')+'</div>'","'<div class=\"dr-body\"><div class=\"dr-q2\">'+_t('איך קוראים לך?')+'</div>'"],
 ["    h='<div class=\"dr-body\"><div class=\"dr-q2\">'+_t('איך הרגשת היום?')+'</div><div class=\"dr-faces\">';","    h='<div class=\"dr-body\"><div class=\"dr-q2\">'+_t('היי, אני מיפ.')+'<br>'+(doorIsYest()?_t('איך הרגשת אתמול?'):_t('איך הרגשת היום?'))+'</div>'+\n      '<div class=\"dr-w2\">'+_t('שתי שאלות קטנות, וככה מתחיל היומן שלך.')+'</div><div class=\"dr-faces\">';"],
 ["rf-q13.webp)\"></div><div class=\"dr-q2\">'+_t('מה היה הרגע הכי טוב שלך היום?')+'</div>","rf-q13.webp)\"></div><div class=\"dr-q2\">'+(doorIsYest()?_t('מה היה הרגע הכי טוב שלך אתמול?'):_t('מה היה הרגע הכי טוב שלך היום?'))+'</div>"],
 ["      doorDay1Page()+'</div>'+","      '<div class=\"dr-sub2\">'+_t('שתי דקות בסוף כל יום, וכל יום נשמר כדף כזה.')+'</div>'+doorDay1Page()+'</div>'+"],
 ["  try{_rfDate=todayStr();rfSave({mood:RF_MOODS[i].v});}catch(e){}","  try{_rfDate=doorDate();rfSave({mood:RF_MOODS[i].v});}catch(e){}"],
 ["  try{_rfDate=todayStr();if(v&&!skip)rfSave({moment:v});}catch(er){}","  try{_rfDate=doorDate();if(v&&!skip)rfSave({moment:v});}catch(er){}"],
 ["      _doorSteps=doorSteps();\n      if(_doorStep>=_doorSteps.length)_doorStep=_doorSteps.length-1;\n","      /* the step she is on is found by name: signing in or choosing a form of address shortens the list */\n      var _ds=_doorSteps[_doorStep];_doorSteps=doorSteps();\n      if(_doorSteps.indexOf(_ds)>=0)_doorStep=_doorSteps.indexOf(_ds);\n      if(_doorStep>=_doorSteps.length)_doorStep=_doorSteps.length-1;\n"],
];
let s=fs.readFileSync(F,'utf8');
for(const [o,n] of rev?[...P].reverse():P){const [from,to]=rev?[n,o]:[o,n];const c=s.split(from).length-1;if(c!==1)throw new Error('anchor x'+c+': '+from.slice(0,90));s=s.replace(from,()=>to);}
fs.writeFileSync(F,s);console.log(rev?'reversed':'applied');
