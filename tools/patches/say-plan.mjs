/* say-plan: planning by voice on the home's own line (Asaf, 31 Dec; approved for dev on a card). What was said rises to the top, what was
 * understood unrolls under it, a missing day is asked for, a workout also goes into the fitness week. Sources: tools/patches/say-plan/.
 * The new fields come from /route with v:2 (push-server); against a server without them the line works as before.
 * Test: node tools/test-say-plan.mjs, node tools/test-route-plan.mjs
 * Run: node tools/patches/say-plan.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const src = (n) => fs.readFileSync(new URL('./say-plan/' + n, import.meta.url), 'utf8');
const R = String.raw, OLD = src('old-multi.js');

const PAIRS = [
  ['/* the short summary: everything asked and the way out on one screen */', src('say.css') + '/* the short summary: everything asked and the way out on one screen */'],
  [OLD, src('say.js')],
  // the plural forms
  [R`  '{n} ימי מנוחה':{one:'יום מנוחה',`, R`  'הבנתי {n} דברים':{one:'הבנתי דבר אחד',two:'הבנתי שני דברים',other:'הבנתי {n} דברים'},
  'להכניס הכול':{one:'להכניס',other:'להכניס הכול'},
  '{n} צעדים':{one:'צעד אחד',two:'שני צעדים',other:'{n} צעדים'},
  '{n} ימי מנוחה':{one:'יום מנוחה',`],
  // what the line sends
  [R`function hcmdBody(q){`, R`function hcmdBody(q,more){`],
  [R`  return JSON.stringify({q:q,lang:appLang(),today:todayStr(),
    now:hcmdTwo(n.getHours())+':'+hcmdTwo(n.getMinutes()),
    book:(book&&book.title)||'',people:people});`, R`  return JSON.stringify(Object.assign({q:q,lang:appLang(),today:todayStr(),
    now:hcmdTwo(n.getHours())+':'+hcmdTwo(n.getMinutes()),
    book:(book&&book.title)||'',people:people},more));`],
  // while speaking: only the areas, from the small model
  [R`headers:{'Content-Type':'application/json'},body:hcmdBody(q)})
    .then(function(r){return r.json();}).then(function(j){
      v.busy=false;
      if(_hv===v&&j&&j.ok)hcmdHeardFrom(j.routes||[j.route]);`, R`headers:{'Content-Type':'application/json'},body:hcmdBody(q,{hint:1})})
    .then(function(r){return r.json();}).then(function(j){
      v.busy=false;
      if(_hv!==v||!j||!j.ok)return;
      if(j.areas){var on={},i;for(i=0;i<j.areas.length;i++)on[j.areas[i]]=1;hcmdHeardSet(on);}
      else hcmdHeardFrom(j.routes||[j.route]);`],
  [R`    if(a)on[a]=1;
  }
  hcmdHeardSet(on);`, R`    if(a)on[a]=1;
    if(rs[i].workout)on.fitness=1;
  }
  hcmdHeardSet(on);`],
  [R`  if(q.length<2||_hcmd.busy)return;
  ppmOffer(q,'ppm-out');`, R`  if(q.length<2||_hcmd.busy)return;
  el.blur();
  ppmOffer(q,'ppm-out');`],
  [R`  fetch(SYNC_SERVER+'/route'+meterQ(),{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:hcmdBody(q)
  })`, R`  fetch(SYNC_SERVER+'/route'+meterQ(),{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:hcmdBody(q,{v:2})
  })`],
  // everything that can be put in goes to the one list, also when it is a single thing
  [R`    if(rs.length>1){_hcmd.multi=rs;hcmdPaint();return;}
    hcmdLand(x.j.route);`, R`    /* a sentence from a book with no book open is kept as a moment, and the list says so */
    var bk=loadBook();
    rs.forEach(function(r){if(r.intent==='quote'&&!(bk&&bk.title))r.intent='moment';});
    if(rs.length>1||rs.length&&SAY_AREA[rs[0].intent]&&rs[0].intent!=='food'){_hcmd.multi=rs.filter(function(r){return SAY_AREA[r.intent];});if(_hcmd.multi.length){hcmdPaint();return;}_hcmd.multi=null;}
    hcmdLand(x.j.route);`],
  [R`  if(!out)return;
  var h='',r=_hcmd.route,q='',edit=true,meta='',ok=true;`, R`  if(!out)return;
  var h='',r=_hcmd.route,q='',edit=true,meta='',ok=true;
  sayMode(!!(_hcmd.busy||_hcmd.done||_hcmd.msg||_hcmd.multi||_hcmd.saved||r),!!(_hcmd.saved||_hcmd.done));`],
  [R`  if(_hcmd.multi){out.innerHTML=hcmdMultiHTML();return;}`, R`  if(_hcmd.multi||_hcmd.saved){
    out.innerHTML=_hcmd.multi?hcmdMultiHTML():saySavedHTML();
    out.querySelectorAll('textarea').forEach(rfmGrow);
    return;
  }`],
  // the write: the planner's own functions, with the place as the task's note and the reminder in the day's record
  [R`    var date=r.date||today,dp=loadDPlan(date);
    var it={id:'d'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),w:text,c:'lav'};
    if(r.time){var t=r.time.split(':');it.h=+t[0];if(+t[1])it.mn=+t[1];}
    dp.items.push(it);saveDPlan(date,dp);area='planning';`, R`    var it={text:text,start:r.time||'',end:r.end||'',place:r.place||'',rem:sayRem(r)};
    if(r.workout)sayFitWrite(Object.assign({},r,{text:text,date:r.date||(sayRep(r)?'':today)}));
    if(sayRep(r))psSeriesAdd(Object.assign(it,{date:r.date||'',until:r.until||'',days:r.repeat==='daily'?[0,1,2,3,4,5,6]:(r.days||[])}),'lav');
    else psPlace(r.date||today,it,'lav','');
    area='planning';`],
  [R`  if(rid)o.rid=rid;
  dp.items.push(o);`, R`  if(rid)o.rid=rid;
  if(it.place)o.n=it.place;
  if(it.rem>=0&&it.start){dp.rem=dp.rem||{};dp.rem[o.id]=it.rem;}
  dp.items.push(o);`],
  [R`           from:(it.date&&it.date>today)?it.date:today,upto:'',until:it.until||''};`, R`           from:(it.date&&it.date>today)?it.date:today,upto:'',until:it.until||''};
  if(it.place)rec.place=it.place;if(it.rem>=0)rec.rem=it.rem;`],
  // the fitness week shows a workout put on one date, and a change made there by hand wins over it
  [R`    var d=dayShift(i-dow), e=plan['w0d'+i];`, R`    var d=dayShift(i-dow), e=fitMoved(d)||plan['w0d'+i];`],
  [R`_e=weekPlan[_k]||{type:'rest'},_rest`, R`_e=fitMoved(dayShift(dw-dowNow))||weekPlan[_k]||{type:'rest'},_rest`],
  [R`  var plan=loadWeekPlan(),e=plan[key]||{type:'rest',label:'',note:''},cur=`, R`  var plan=loadWeekPlan(),date=dayShift(+key.charAt(3)-appNow().getDay()),e=fitMoved(date)||plan[key]||{type:'rest',label:'',note:''},cur=`],
  [R`    p[key]=cur;saveWeekPlan(p);fitSheetClose();renderFitness();`, R`    p[key]=cur;saveWeekPlan(p);
    try{localStorage.removeItem('fit_day_'+date);}catch(x){}
    fitSheetClose();renderFitness();`],
  [R`  closet:   function(){enterModule('closet');},
  summary:`, R`  closet:   function(){enterModule('closet');},
  /* planning by voice, as after a long sentence: the words are ready in the line and the list is under them */
  say:      function(){goHome();setTimeout(function(){
    var d=function(n){return dayShift(n);},el=document.getElementById('hcmd-in'),x=function(o){return Object.assign({intent:'task',date:'',time:'',end:'',place:'',remind:-1,repeat:'none',days:[],until:'',workout:''},o);};
    el.value='מחר בשמונה בבוקר קפה עם נועה בתל אביב, שעה. מחרתיים בשבע אימון רגליים. עוד שלושה ימים בעשר תזכיר לי להתקשר לביטוח. וצריך לקבוע תור לרופא שיניים';rfmGrow(el);   // i18n-exempt: a sample sentence, dev only
    _hcmd.multi=[x({text:'קפה עם נועה',date:d(1),time:'08:00',end:'09:00',place:'תל אביב'}),x({text:'אימון רגליים',date:d(2),time:'07:00',workout:'strength'}),   // i18n-exempt: a sample sentence, dev only
      x({text:'להתקשר לביטוח',date:d(3),time:'10:00',remind:0}),x({text:'לקבוע תור לרופא שיניים'})];   // i18n-exempt: a sample sentence, dev only
    hcmdHeardFrom(_hcmd.multi);hcmdPaint();},300);},
  summary:`],
];
let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of rev ? [...PAIRS].reverse().map(([a, b]) => [b, a]) : PAIRS) {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(n + ' x ' + a.slice(0, 90));
  s = s.replace(a, () => b);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + PAIRS.length + ' pairs to ' + file);
