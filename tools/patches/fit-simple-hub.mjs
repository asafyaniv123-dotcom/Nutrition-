/* A simpler כושר (28 Nov, Asaf agreed to all of it after the Hevy and Gymshark research):
 *  1. The day's card knows what today is. A strength day: the workout, how many exercises and about how
 *     many minutes, one tap. A rest day: "rest today" and the next workout and its day, with "train
 *     anyway". Done: "today's workout is done", the next one, and the summary. A sport day as before.
 *  2. The new-workout sheet loses its second generator ("אימון בקליק"): the plan, an empty workout, and
 *     "a workout I already did" last.
 *  3. The three tools are one small row under the card, not three tiles beside it.
 *  4. The goal lives with the plan (the schedule screen), not on the hub; the hub asks for it only when
 *     the questions were never answered.
 *  5. Reps by kind of exercise: a big movement, a single-joint one, and calves and core each get their
 *     own number for the goal (mass: 8, 12, 15). The number is the bar for going up, whatever it is.
 * Run: node tools/patches/fit-simple-hub.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  /* 1. the card */
  [String.raw`  var tp=fitTodayPlan(),tg=fitTodayProg(),go='fitStartSheet()',title=a.t;
  /* TODAY'S IS DONE (wave 2): after finishing it, the card still said "today's workout - start". A strength
     session logged today answers it, so the card falls back to "last: today" and the ordinary start. */
  if(tp&&workoutsOn(todayStr()).some(function(w){return (!w.type||w.type==='strength')&&(w.exercises||[]).length;})){tp=null;tg=null;}
  if(tp)when=esc(_t('היום לפי הלוז: {name}',{name:fitPlanName(tp)}));
  /* a plan day starts in one tap: its exercises, straight into the guided workout */
  if(tg){title=_t('האימון של היום');when=esc(fitPlanName(tp))+' \u00b7 '+_t('{n} תרגילים',{n:tg.n});go='fitProgStart('+tg.pi+','+tg.di+')';}`,
   String.raw`  var tp=fitTodayPlan(),tg=fitTodayProg(),go='fitStartSheet()',title=a.t,btn=_t('להתחיל');
  /* THE CARD KNOWS WHAT TODAY IS (28 Nov, the simpler כושר): a strength day, a sport day, a rest day, or
     today's already done - each said in words, each with one button. */
  var _str=workoutsOn(todayStr()).some(function(w){return (!w.type||w.type==='strength')&&(w.exercises||[]).length;});
  var _nx=fitNextPlan(),_nxs=_nx?_t('הבא: {name}, {day}',{name:fitPlanName(_nx.e),day:_nx.k===1?_t('מחר'):dfmt(_nx.d+'T12:00:00',{weekday:'long'})}):'';
  if(tp&&_str){
    var _L=loadWorkoutLog(),_li=-1,_i;
    for(_i=_L.length-1;_i>=0;_i--)if(_L[_i].date&&appDayOf(_L[_i].date)===todayStr()&&(_L[_i].exercises||[]).length){_li=_i;break;}
    title=_t('האימון של היום בוצע');when=esc(_nxs||_t('האחרון: היום'));btn=_t('הסיכום');
    if(_li>=0)go='fitOpenSummary('+_li+')';
    tp=null;tg=null;
  }else if(!tp&&!_str&&_nx){title=_t('היום מנוחה');when=esc(_nxs);btn=_t('להתאמן בכל זאת');}
  if(tp)when=esc(_t('היום לפי הלוז: {name}',{name:fitPlanName(tp)}));
  /* a plan day starts in one tap: its exercises, straight into the guided workout, and about how long */
  if(tg){title=_t('האימון של היום');
    var _P=loadPrograms()[tg.pi],_ds=[],_m=0;
    _P.exercises.forEach(function(x){if(_ds.indexOf(x.day||'')<0)_ds.push(x.day||'');});
    _P.exercises.forEach(function(x){if((x.day||'')===_ds[tg.di])_m+=(+x.sets||3)*((+x.rest||90)+45)/60;});
    when=esc(fitPlanName(tp))+' \u00b7 '+_t('{n} תרגילים',{n:tg.n})+' \u00b7 '+_t('{n} דקות',{n:Math.max(10,Math.round((_m+5)/5)*5)});
    go='fitProgStart('+tg.pi+','+tg.di+')';}`],
  [String.raw`    '<div class="fh-go" style="background:'+gr[1]+'">'+(did?_t('עשיתי'):_t('להתחיל'))+'</div>'+`,
   String.raw`    '<div class="fh-go" style="background:'+gr[1]+'">'+(did?_t('עשיתי'):btn)+'</div>'+`],
  [String.raw`function fitTodayPlan(){`,
   String.raw`/* the next day the plan has something on, and how many days away it is */
function fitNextPlan(){
  var dow=appNow().getDay(),P=loadWeekPlan(),k,d,e;
  for(k=1;k<=7;k++){d=dayShift(k);e=fitMoved(d)||P['w0d'+((dow+k)%7)];
    if(e&&e.type&&e.type!=='rest')return {e:e,k:k,d:d};}
  return null;
}
function fitTodayPlan(){`],
  /* 2. the sheet */
  [String.raw`  h+='<button onclick="fitDidOpen(\'\')"><b>'+esc(_t('אימון שכבר עשיתי'))+'</b><span>'+esc(_t('בלי תרגילים: כמה זמן ואיך היה'))+'</span></button>';
  /* first the plan, then nothing planned, then one built for you.`,
   String.raw`  /* first the plan, then nothing planned, then one built for you.`],
  [String.raw`  h+='<button onclick="fitSheetClose();_gen=null;_fitView=\'build\';renderFitness()"><b>'+esc(_t('אימון בקליק'))+'</b><span>'+esc(_t('כמה זמן יש לך, במה להתרכז, ואיזה ציוד'))+'</span></button>';`,
   String.raw`  /* one plan, so no second generator here (28 Nov); a workout already done is the last way in */
  h+='<button onclick="fitDidOpen(\'\')"><b>'+esc(_t('אימון שכבר עשיתי'))+'</b><span>'+esc(_t('בלי תרגילים: כמה זמן ואיך היה'))+'</span></button>';`],
  /* 3. the tools */
  [String.raw`  h+='<div class="fr-list">';`, String.raw`  h+='<div class="fr-list ftl">';`],
  [String.raw`  align-items:center;gap:12px;min-height:64px}`,
   String.raw`  align-items:center;gap:12px;min-height:64px}
/* THE TOOLS, ONE ROW (28 Nov): three small doors under the day's card, not three tiles beside it */
html body.mod-fitness .fr-list.ftl{grid-template-columns:repeat(3,1fr);padding:8px;gap:7px}
html body.mod-fitness .ftl .fr,html body.mod-fitness .ftl .fr:last-child:nth-child(odd){grid-column:auto;flex-direction:column;
  align-items:center;gap:6px;min-height:0;padding:10px 4px;text-align:center}
html body.mod-fitness .ftl .fr-ic{width:32px;height:32px;border-radius:11px}
html body.mod-fitness .ftl .fr-ic svg{width:17px;height:17px}
html body.mod-fitness .ftl .fr-t{font-size:11px}
html body.mod-fitness .ftl .fr-s{display:none}`],
  /* 4. the goal */
  [String.raw`  var fg=fitGoal(),fo=fitMe().out||[];
  if(fitNoStrength()){`,
   String.raw`  h+=fitGoalCardHTML(true);
  h+='</div>';
  document.getElementById('content').innerHTML=h;
}
/* THE GOAL LIVES WITH THE PLAN (28 Nov): it decides the plan's reps, so it is shown on the schedule;
   the hub asks for it only while the questions were never answered */
function fitGoalCardHTML(hub){
  var h='',fg=fitGoal(),fo=fitMe().out||[];
  if(hub&&fo.length)return '';
  if(fitNoStrength()){`],
  [String.raw`  h+='</div><div class="fg-n">'+esc(fg.n)+'</div></div>';
  }

  h+='</div>';
  document.getElementById('content').innerHTML=h;
}`,
   String.raw`  h+='</div><div class="fg-n">'+esc(fg.n)+'</div></div>';
  }
  return h;
}`],
  [String.raw`  /* (the copy to a week two went with week two) */`,
   String.raw`  /* (the copy to a week two went with week two) */
  h+='<div style="margin-top:14px">'+fitGoalCardHTML(false)+'</div>';`],
  /* 5. reps by kind */
  [String.raw`day.push({name:rows[j].name,sets:rows[j].sets,targetReps:reps,`,
   String.raw`day.push({name:rows[j].name,sets:rows[j].sets,targetReps:genRepsFor(goalV,rows[j].m,rows[j].name),`],
  [String.raw`function genProgram(opt){`,
   String.raw`/* REPS BY KIND OF EXERCISE (28 Nov, after Hevy): for mass a squat is 8, a fly 12, a calf raise 15. One
   number for every exercise was the middle of the goal's range for all of them. The number written is
   the bar: every set at it, and the weight goes up next time. */
var GEN_REPS={strength:[5,8,12],size:[8,12,15],endure:[15,15,20],general:[10,12,15]};
function genRepsFor(goalV,m,name){
  var R=GEN_REPS[goalV]||GEN_REPS.size,e=exByName(name)||{},mm=(e.m||[])[0]||'';
  if(m==='שוקיים'||m==='ליבה'||mm==='בטן')return R[2];   // i18n-exempt: library muscle keys, compared
  /* a big movement works more than one other muscle, or is a bar on anything but the arms (the hip thrust) */
  var arm=(m==='יד קדמית'||m==='יד אחורית'),bar=(e.q||[]).indexOf('מוט')>=0;   // i18n-exempt: library keys, compared
  return ((e.m2||[]).length>=2||(bar&&!arm))?R[0]:R[1];
}
function genProgram(opt){`],
  [String.raw`  var hi=(+target>0&&+target<g.hi)?+target:g.hi;`,
   String.raw`  var hi=+target>0?+target:g.hi;   /* the plan's own number, above the goal's range too (a calf raise at 15) */`],
  /* 6. the advice line moves into the weight box: as its own line it pushed "log set" under the tab bar on a
        four-set exercise */
  [String.raw`    if(pf.adv&&!(_fitTyped&&_fitTyped.w!==undefined))h+='<div class="fw2-adv">'+esc(pf.adv)+'</div>';`,
   String.raw`    var _adv=(pf.adv&&!(_fitTyped&&_fitTyped.w!==undefined))?pf.adv:'';`],
  [String.raw`oninput="fitTyped();plateHint()"></label>';`,
   String.raw`oninput="fitTyped();plateHint()">'+(_adv?'<span class="fw2-adv">'+esc(_adv)+'</span>':'')+'</label>';`],
  [String.raw`.fw2-adv{font-size:12px;font-weight:700;color:var(--ink-soft);margin:2px 2px 6px}`,
   String.raw`.fw2-adv{display:block;font-size:11px;font-weight:700;color:var(--ink-soft);margin-top:4px;text-align:center}`],
];

let s = fs.readFileSync(file, 'utf8');
const list = rev ? PAIRS.map(([a, b]) => [b, a]).reverse() : PAIRS;
for (const [from, to] of list) {
  if (!from) { console.error('empty anchor'); process.exit(1); }
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor found ' + n + ' times:\n' + from.slice(0, 200)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + list.length + ' pairs to ' + file);
