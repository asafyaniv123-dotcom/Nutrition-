// one-plan.mjs - one subscription instead of two, the evening free for good, and a trial that has the AI in it
// (Asaf, 27 Dec, the plan for a paid app: "תתחיל לעבוד על זה"; replaces the two levels of 26 Nov). The free week is the App
// Store's own offer on the products olimei.pro.*, so the store and the server both know it and the AI works from its first day.
// Nothing is asked of anyone until PAYWALL is on. Words: tools/lang-one-plan.mjs. Check: tools/test-one-plan.mjs
import fs from 'fs';
const P=[
 [`/* ── OLIMEI, THE SUBSCRIPTION ── Asaf, 26 Nov 2026: a week free inside the
   app, no card; then Olimei - סיום יום, the days already written, the week's
   summary, everything that calls no model - or Olimei Pro, which adds the
   AI. One subscription group in the App Store, two levels.
`,`/* ── OLIMEI, THE SUBSCRIPTION ── Asaf, 27 Dec 2026 (instead of the two
   levels of 26 Nov): סיום יום and every day already written are free for
   good; one subscription, Olimei, opens all the rest, the AI included. It
   starts with the App Store's own free week, so the server knows the trial
   as a subscription and the AI works in it. The products are olimei.pro.*.
`],
 [`   What is locked after the week, without a subscription: opening an area,
   and starting a new evening. סיום יום itself still opens, so every day
   already written can be read - and exported from settings - for good. The
   AI is the server's to refuse (402), and a 402 opens this screen on Pro.
`,`   What is locked without it: opening an area other than סיום יום. The AI is
   the server's to refuse (402), and a 402 opens this screen. It also opens
   by itself twice: after the first evening closed, and after a week's
   summary. Never on opening the app.
`],
 ["var OLP_TRIAL_DAYS=7;\n",""],
 ["offer:null,tab:'base',per:'year',busy","offer:null,free:{},per:'year',busy"],
 [`/* the first day the app was opened on this phone: the week counts from it */
function olpFirst(){
  var f='';try{f=localStorage.getItem('olp_first')||'';}catch(e){}
  if(!/^\\d{4}-\\d\\d-\\d\\d$/.test(f)){f=todayStr();try{localStorage.setItem('olp_first',f);}catch(e){}}
  return f;
}
function olpTrialEnd(){return dayShift(OLP_TRIAL_DAYS,new Date(olpFirst()+'T12:00:00'));}
function olpTrialOver(){return todayStr()>=olpTrialEnd();}
`,""],
 ["function olpLocked(){return _olp.on&&!!olpStore()&&olpTrialOver()&&olpLevel()==='none';}\n/* a Pro feature (meal prep, 14 Dec): asked only where the paywall is asked at all */\nfunction olpNeedsPro(){return _olp.on&&!!olpStore()&&olpLevel()!=='pro';}\n/* the two places that write: an area, and a new evening. Reading is never locked. */\n","function olpLocked(){return _olp.on&&!!olpStore()&&olpLevel()==='none';}\n/* an area; the evening is free */\n"],
 ["  if(what==='endofday'||!olpLocked())return false;\n  olpOpen('base');return true;","  if(what==='endofday'||!olpLocked())return false;\n  olpOpen();return true;"],
 ["  _olp.rc=a.pro?'pro':a.base?'base':'none';","  _olp.rc=e?'pro':'none';"],
 ["  if(!olpNative())return;\n  olpFirst();\n","  if(!olpNative())return;\n"],
 [`    /* once a day, when the week is over and nothing was bought */
    var d='';try{d=localStorage.getItem('olp_shown')||'';}catch(e){}
    if(olpLocked()&&d!==todayStr()){try{localStorage.setItem('olp_shown',todayStr());}catch(e){}olpOpen('base');}
`,""],
 ["/* a paid call refused by the server opens the screen on Pro */","/* a paid call refused by the server opens the screen */"],
 ["if(r&&r.status===402)olpOpen('pro');","if(r&&r.status===402)olpOpen();"],
 ["/* day 8: the first week's summary has just been shown - the moment to ask */\nfunction olpAfterWeek(){if(olpLocked())olpOpen('base');}\nfunction olpPkg(lv,per){var o=_olp.offer||{};return o['olimei.'+lv+'.'+(per","/* the two moments it is offered: the first evening closed, once, and a week's summary just read */\nfunction olpAfterWeek(){if(olpLocked())olpOpen();}\nfunction olpAfterDay(){\n  var d='';try{d=localStorage.getItem('olp_day1')||'';}catch(e){}\n  if(d||!olpLocked())return;\n  try{localStorage.setItem('olp_day1',todayStr());}catch(e){}\n  olpOpen();\n}\n/* the free days the store gives THIS person on that product, 0 when none. Said only when the store says so. */\nfunction olpFree(pk){\n  var i=pk&&pk.product&&pk.product.introPrice,u;\n  if(!i||i.price!==0||!_olp.free[pk.product.identifier])return 0;\n  u={DAY:1,WEEK:7,MONTH:30}[i.periodUnit]||0;return u*(i.periodNumberOfUnits||1)*(i.cycles||1);\n}\nfunction olpPkg(per){var o=_olp.offer||{};return o['olimei.pro.'+(per"],
 ["function olpOpen(tab){\n  if(!olpNative())return;\n  _olp.tab=tab==='pro'?'pro':'base';_olp.per","function olpOpen(){\n  if(!olpNative())return;\n  _olp.per"],
 ["    for(i=0;i<k.length;i++)if(k[i]&&k[i].product)_olp.offer[k[i].product.identifier]=k[i];\n    olpPaint();\n","    for(i=0;i<k.length;i++)if(k[i]&&k[i].product)_olp.offer[k[i].product.identifier]=k[i];\n    olpPaint();\n    /* 2 is ELIGIBLE: someone who had a free week already is not promised another */\n    return P.checkTrialOrIntroductoryPriceEligibility({productIdentifiers:Object.keys(_olp.offer)}).then(function(m){\n      for(var id in m)_olp.free[id]=!!(m[id]&&m[id].status===2);olpPaint();\n    }).catch(function(){});\n"],
 ["function olpTab(t){_olp.tab=t;_olp.msg='';olpPaint();}\n",""],
 ["  var pro=_olp.tab==='pro',name=pro?'Olimei Pro':'Olimei';\n  var y=olpPkg(_olp.tab,'year'),m=olpPkg(_olp.tab,'month'),pk=olpPkg(_olp.tab,_olp.per);\n","  var name='Olimei',y=olpPkg('year'),m=olpPkg('month'),pk=olpPkg(_olp.per),fr=olpFree(pk);\n"],
 ["  var f=pro?[_t('המאמן – לשאול, לתכנן, לקבל תשובה על היום'),_t('צילום של ארוחה, והערכים שלה'),_t('תכנון שבוע ומתכונים'),_t('לדבר במקום להקליד, ו־Mip שעונה')]\n           :[_t('סיום יום, וכל הימים שכבר נכתבו'),_t('הסיכום השבועי'),_t('הרגלים, אימונים והארון'),_t('יומן האוכל')];\n","  var f=[_t('המאמן – לשאול, לתכנן, לקבל תשובה על היום'),_t('צילום של ארוחה, והערכים שלה'),_t('תכנון שבוע ומתכונים'),\n    _t('הסיכום השבועי'),_t('הרגלים, אימונים והארון'),_t('לדבר במקום להקליד, ו־Mip שעונה')];\n"],
 ["    '<div class=\"olp-seg\"><button class=\"'+(pro?'':'on')+'\" onclick=\"olpTab(\\'base\\')\">Olimei</button>'+\n    '<button class=\"'+(pro?'on':'')+'\" onclick=\"olpTab(\\'pro\\')\">Olimei Pro</button></div>'+\n",""],
 ["'<p class=\"olp-s\">'+(pro?_t('כל מה שיש ב־{name}, ועוד ה־AI, בלי הגבלה',{name:'Olimei'}):_t('להמשיך לסגור כל יום, ולשמור כל זיכרון'))+'</p>'","'<p class=\"olp-s\">'+_t('כל האזורים, וה־AI שמכיר את היום שלך')+'</p>'"],
 ["(_olp.busy?'&#8230;':_t('להמשיך עם {name}',{name:name}))+'</button>'+\n    '<p class=\"olp-m\">'","(_olp.busy?'&#8230;':fr?_t('להתחיל {n} ימים חינם',{n:fr}):_t('להמשיך עם {name}',{name:name}))+'</button>'+\n    '<p class=\"olp-m\">'"],
 ["  if(pk)h+='<p class=\"olp-fine\">'+(_olp.per==='year'\n","  if(pk)h+='<p class=\"olp-fine\">'+(fr?_t('{n} הימים הראשונים חינם, והחיוב מתחיל רק אחריהם.',{n:fr})+' ':'')+(_olp.per==='year'\n"],
 ["    (pro?_t('אפשר לעבור בין הרמות בכל רגע.'):_t('הימים שכבר נכתבו נשארים זמינים גם בלי מנוי: לקרוא ולייצא, תמיד.'))+'</p>';\n","    _t('סיום יום, וכל הימים שכבר נכתבו, נשארים חינם גם בלי מנוי.')+'</p>';\n  else h+='<p class=\"olp-fine\">'+_t('סיום יום, וכל הימים שכבר נכתבו, נשארים חינם גם בלי מנוי.')+'</p>';\n"],
 ["  var P=olpStore(),pk=olpPkg(_olp.tab,_olp.per);","  var P=olpStore(),pk=olpPkg(_olp.per);"],
 [`    sub=(lv==='pro'?'Olimei Pro':'Olimei')+(_olp`,`    sub='Olimei'+(_olp`],
 [`    go=lv==='pro'?'olpManage()':'olpOpen(\\'pro\\')';`,`    go='olpManage()';`],
 [`    sub=olpTrialOver()?_t('אין מנוי פעיל'):_t('שבוע הניסיון נגמר ב־{d}',{d:dfmt(new Date(olpTrialEnd()+'T12:00:00'))});
    go='olpOpen(\\'base\\')';`,`    sub=_t('אין מנוי פעיל');
    go='olpOpen()';`],
 ["/* meal prep is Olimei Pro: where the paywall is asked, the door leads to it */","/* meal prep reached without the subscription, from inside an area already open */"],
 ["ורשימת הקניות הם חלק מ־{name}.',{name:'Olimei Pro'})","ורשימת הקניות הם חלק מ־{name}.',{name:'Olimei'})"],
 ["onclick=\"olpOpen(\\'pro\\')\">'+_t('להמשיך עם {name}',{name:'Olimei Pro'})","onclick=\"olpOpen()\">'+_t('להמשיך עם {name}',{name:'Olimei'})"],
 ["  if(olpNeedsPro())return mpwProRender();","  if(olpLocked())return mpwProRender();"],
 ["{if(olpBlocks('write'))return;if(!asked","{if(!asked"],
 ["function rfFileLand(ds,ov){\n  _rffBusy=false;\n","function rfFileLand(ds,ov){\n  _rffBusy=false;\n  setTimeout(olpAfterDay,2600);   // once the page has landed in the calendar\n"],
 [".olp-seg{display:inline-flex;background:#ebe7e0;border-radius:999px;padding:4px;margin:2px 0 10px;box-shadow:inset 0 2px 5px var(--nu-shade)}\n.olp-seg button{border:none;background:none;border-radius:999px;padding:7px 15px;font:inherit;font-size:13.5px;font-weight:800;color:var(--nu-muted)}\n.olp-seg button.on{background:var(--nu-lit);color:var(--nu-ink);box-shadow:0 2px 6px var(--nu-shade),0 0 10px rgba(232,193,98,.45)}\n",""],
 ["_wkRevText=got.text; else wkFetch(from);","_wkRevText=got.text; else if(!olpLocked())wkFetch(from);   // its words are the AI's; the pages are not"],
];
const W=[
 ["'/recipe', '/analyze', '/ask', '/estimate', '/parts'];","'/recipe', '/analyze', '/ask', '/estimate', '/parts',\n  '/route', '/schedule', '/fitcmd', '/parse', '/match', '/cross'];"],
 ["const e = j && j.subscriber && j.subscriber.entitlements && j.subscriber.entitlements.pro;","const en = (j && j.subscriber && j.subscriber.entitlements) || {}, e = en.pro || en.base;"],
 ["a paid route asked for without Olimei Pro is a 402","a paid route asked for without it is a 402"],
];
function run(F,L){let s=fs.readFileSync(F,'utf8');
 for(const [o,n] of L){const c=s.split(o).length-1;if(c!==1)throw new Error(F+' anchor x'+c+': '+o.slice(0,80));s=s.replace(o,()=>n);}
 return s;}
const a=run('dev/index.html',P),b=run('push-server/src/worker.js',W);
fs.writeFileSync('dev/index.html',a);fs.writeFileSync('push-server/src/worker.js',b);console.log('applied');
// 27 Dec, by hand after it: the six lines of the list moved from a variable into the markup, for find-translated-data.
