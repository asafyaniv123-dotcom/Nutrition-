/* fit-did-past: a workout that already happened can be logged on its own day, and with its exercises
 * (11 Dec; a tester asked Mip "how do I log a workout I didn't record?" and Mip did not know; Asaf: "we need
 * a way to enter a workout that already happened"). "A workout I already did" saved only today, only minutes
 * and a feeling, and was the last row of the sheet. Now:
 *  - it sits right after "empty workout", not last;
 *  - it asks WHEN: today, yesterday, or another date (a real date input under the chip, so the phone's own
 *    picker opens; no future day);
 *  - beside the kinds of session there is "strength, with exercises", which opens the ordinary empty workout
 *    filed under the chosen day. It rides on the reopen path finishWorkout already has - a workout put back
 *    on its own day with what it carried - so nothing that reads the log learns a new shape.
 * A past day is stored at local noon, which appDayOf reads as that day whatever the 04:00 rollover.
 * Run: node tools/patches/fit-did-past.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const DID_ROW = `  h+='<button onclick="fitDidOpen(\\'\\')"><b>'+esc(_t('אימון שכבר עשיתי'))+'</b><span>'+esc(_t('בלי תרגילים: כמה זמן ואיך היה'))+'</span></button>';\n`;
const DID_ROW_NEW = `  h+='<button onclick="fitDidOpen(\\'\\')"><b>'+esc(_t('אימון שכבר עשיתי'))+'</b><span>'+esc(_t('היום או יום אחר, עם תרגילים או בלי'))+'</span></button>';\n`;

const PAIRS = [
  // the row moves up, under "empty workout", and says what it now does
  [`  h+='<button onclick="fitSheetClose();startEmptyWorkout()"><b>'+esc(_t('אימון ריק'))+'</b><span>'+esc(_t('מוסיפים תרגילים תוך כדי'))+'</span></button>';\n`,
   `  h+='<button onclick="fitSheetClose();startEmptyWorkout()"><b>'+esc(_t('אימון ריק'))+'</b><span>'+esc(_t('מוסיפים תרגילים תוך כדי'))+'</span></button>';\n` +
   `  /* a workout that already happened, right under the empty one (11 Dec): it was last, and nobody found it */\n` + DID_ROW_NEW],
  [`  /* one plan, so no second generator here (28 Nov); a workout already done is the last way in */\n` + DID_ROW,
   `  /* one plan, so no second generator here (28 Nov) */\n`],
  // when
  [`function fitDidOpen(type){_fitDid={type:type||'',min:0,feel:0,ask:!type};fitDidPaint();}`,
   `function fitDidOpen(type){_fitDid={type:type||'',min:0,feel:0,ask:!type,day:todayStr()};fitDidPaint();}
/* the moment a past day is filed at: local noon, which every day reader takes as that day */
function fitDidTs(day){
  if(!day||day===todayStr())return Date.now();
  var p=day.split('-');return new Date(+p[0],+p[1]-1,+p[2],12).getTime();
}
function fitDidDay(v){if(!_fitDid||!/^\\d{4}-\\d{2}-\\d{2}$/.test(v||''))return;_fitDid.day=v>todayStr()?todayStr():v;fitDidPaint();}
function fitDidDayHTML(d){
  var t=todayStr(),y=dayShift(-1),other=d.day!==t&&d.day!==y,p=d.day.split('-');
  return '<div class="fdn-q">'+_t('מתי?')+'</div><div class="gn-w fdid-w">'+
    '<button class="gn-e'+(d.day===t?' on':'')+'" onclick="_fitDid.day=\\''+t+'\\';fitDidPaint()">'+esc(_t('היום'))+'</button>'+
    '<button class="gn-e'+(d.day===y?' on':'')+'" onclick="_fitDid.day=\\''+y+'\\';fitDidPaint()">'+esc(_t('אתמול'))+'</button>'+
    '<label class="gn-e fdid-dt'+(other?' on':'')+'">'+(other?esc(dfmt(new Date(+p[0],+p[1]-1,+p[2],12),{day:'numeric',month:'long'})):esc(_t('תאריך אחר')))+
    '<input type="date" max="'+t+'" value="'+d.day+'" onchange="fitDidDay(this.value)"></label></div>';
}
/* strength, with its exercises: the ordinary empty workout, filed under the chosen day when it is not today */
function fitDidStrength(){
  var d=_fitDid;if(!d)return;
  var day=d.day||todayStr(),mins=d.min||0;
  _fitDid=null;fitSheetClose();
  fitwReplaceAsk(function(){
    _fitWorkout={templateIdx:-1,name:''+_t('אימון חדש')+'',startTime:Date.now(),exercises:[],currentEx:0};
    if(day!==todayStr())_fitWorkout.reopen={e:{date:fitDidTs(day),duration:mins},at:1e9};
    _fitView='workout';renderFitness();
    workoutAddExercise();
  });
}`],
  [`  h='<div class="cf-card fss fdid"><div class="cf-q" style="margin-bottom:12px">'+esc(d.ask?_t('אימון שכבר עשיתי'):_t('עשיתי {name}',{name:wtLabel(d.type)}))+'</div>';
  if(d.ask){h+='<div class="gn-w fdid-w">';fitDidTypes().forEach(function(x){`,
   `  h='<div class="cf-card fss fdid"><div class="cf-q" style="margin-bottom:12px">'+esc(d.ask?_t('אימון שכבר עשיתי'):_t('עשיתי {name}',{name:wtLabel(d.type)}))+'</div>';
  h+=fitDidDayHTML(d);
  if(d.ask){h+='<div class="gn-w fdid-w"><button class="gn-e fdid-str" onclick="fitDidStrength()">'+esc(_t('אימון כוח, עם תרגילים'))+'</button>';fitDidTypes().forEach(function(x){`],
  [`  var log=loadWorkoutLog(),e={date:Date.now(),name:wtLabel(d.type),type:d.type,duration:d.min,exercises:[]};`,
   `  var log=loadWorkoutLog(),e={date:fitDidTs(d.day),name:wtLabel(d.type),type:d.type,duration:d.min,exercises:[]};`],
  [`.fdid .gn-w{margin:0 0 16px}`,
   `.fdid .gn-w{margin:0 0 16px}
/* the date chip is a chip; the phone's own picker sits invisibly over it */
.fdid-dt{position:relative;overflow:hidden;cursor:pointer}
.fdid-dt input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;border:0;padding:0;margin:0}
.fdid-str{font-weight:800}`],
];
let s = fs.readFileSync(file, 'utf8');
const list = rev ? PAIRS.map(([a, b]) => [b, a]).reverse() : PAIRS;
for (const [from, to] of list) {
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor found ' + n + ' times:\n' + from.slice(0, 300)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + list.length + ' pairs to ' + file);
