/* Wave 1b (28 Nov, Asaf said yes to all three): what wave 1 found that was a choice, not a defect.
 *  1. Full body twice a week or more is TWO workouts, A and B: the same muscles, and B takes the movements
 *     A did not use where the library has them. It was one session repeated all week.
 *  2. Eight exercises at most in a session. An upper-body day held ten (two for each of five muscles);
 *     the smaller muscles at the end give up their second exercise, and its sets go to the first.
 *  3. A short session trains fewer muscles. Two sets each is the floor, so twenty minutes held six muscles
 *     and ran about thirty-five; the big ones stay, in the order the split lists them, never under three.
 * Two new keys (the day names A and B), answered in every language.
 * Run: node tools/patches/wave1b-plan.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [String.raw`  for(i=0;i<sp.days.length;i++){
    var dayName=sp.days[i][0],ms=sp.days[i][1];`,
   String.raw`  /* FULL BODY TWICE IS TWO WORKOUTS (wave 1b, Asaf 28 Nov): the same muscles, and the second day takes
     the movements the first did not use. It was one session, repeated every strength day of the week. */
  var spd=sp.days;
  if(key==='full'&&days>=2)spd=[['כל הגוף א',sp.days[0][1]],['כל הגוף ב',sp.days[0][1]]];   // i18n-exempt: day keys, painted through progDayLabel
  var usedA=[];
  for(i=0;i<spd.length;i++){
    var dayName=spd[i][0],ms=spd[i][1];
    /* A SHORT SESSION TRAINS FEWER MUSCLES (wave 1b): two sets each is the floor, so twenty minutes held six
       muscles and ran thirty-five. The big ones stay, in the order the split lists them. */
    if(budget<2*ms.length)ms=ms.slice(0,Math.max(3,Math.floor(budget/2)));`],
  [String.raw`maxPerMuscle:sp.perMuscle,avoid:opt.avoid}),day=[];`,
   String.raw`maxPerMuscle:sp.perMuscle,avoid:(opt.avoid||[]).concat(usedA)}),day=[],dm=[];`],
  [String.raw`                baseWeight:0,rest:g.rest||90,note:'',day:dayName});`,
   String.raw`                baseWeight:0,rest:g.rest||90,note:'',day:dayName});
      dm.push(rows[j].m);`],
  [String.raw`    for(j=0;j<day.length;j++)out.push(day[j]);`,
   String.raw`    for(j=0;j<day.length;j++)out.push(day[j]);
    usedA=usedA.concat(day.map(function(x){return x.name;}));`],
  [String.raw`var PROG_DAY_OPTS=['כל הגוף','פלג גוף עליון','פלג גוף תחתון','דחיפה','משיכה','רגליים'];`,
   String.raw`var PROG_DAY_OPTS=['כל הגוף','פלג גוף עליון','פלג גוף תחתון','דחיפה','משיכה','רגליים','כל הגוף א','כל הגוף ב'];`],
  [String.raw`  sp.days.forEach(function(x){zs[x[0]]=Object.keys(FIT_ZONE)`,
   String.raw`  if(p.splitType==='full')zs['כל הגוף א']=zs['כל הגוף ב']=Object.keys(FIT_ZONE);   // i18n-exempt: day keys; full body works every zone
  sp.days.forEach(function(x){zs[x[0]]=Object.keys(FIT_ZONE)`],
];
/* the eight-exercise cap sits between the rows and the budget trim */
PAIRS.push([String.raw`    /* genPick floors every exercise at two sets and rounds, so a day can`,
  String.raw`    /* EIGHT AT MOST (wave 1b): ten exercises in an upper-body day is a list, not a workout. Where a
       muscle has two, the smaller muscles at the end give up their second, and its sets go to the first. */
    for(j=day.length-1;j>0&&day.length>8;j--)
      if(dm[j]===dm[j-1]){day[j-1].sets=Math.min(5,day[j-1].sets+day[j].sets);day.splice(j,1);dm.splice(j,1);}
    /* genPick floors every exercise at two sets and rounds, so a day can`]);

let s = fs.readFileSync(file, 'utf8');
const list = rev ? PAIRS.map(([a, b]) => [b, a]).reverse() : PAIRS;
for (const [from, to] of list) {
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor found ' + n + ' times:\n' + from.slice(0, 200)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + list.length + ' pairs to ' + file);
