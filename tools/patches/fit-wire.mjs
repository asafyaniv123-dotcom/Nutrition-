/* fit-wire: three things the fitness code already knew and never used (30 Nov, stage 1 of the plan Asaf
 * approved: "connect what exists before designing anything new").
 *  1. HEALTH IN THE BUILDER. hlAdjust - pregnancy, osteoporosis, myasthenia: the conditions a person
 *     switches on, with their sources, after saying they understand it is not medical advice - only ever
 *     ran inside the single-workout generator, which nothing opens since 28 Nov. The program builder,
 *     which is the one that is used, never asked. Now every day it builds goes through hlAdjust, and
 *     myasthenia's two sets reach the program's own set count.
 *  2. THE PLAN'S REST. Every program row carries a rest (the builder writes the goal's), and a
 *     workout started from a program dropped it: the timer always read the one global length. Now the
 *     row's rest is the rest for that exercise - until she turns the wheel herself during the
 *     workout, and then hers wins. The wheels no longer write the value they were opened on, so
 *     opening one is not mistaken for choosing. The rest after a set is the rest of the exercise that
 *     set belonged to, not of the one the screen has already moved on to.
 *  3. THE SIXTH WEEK. progWeekNum was written and never called, so the deload sentence the advice
 *     carries for week six never appeared. A workout started from a built program now knows its week,
 *     says it once at the top from week six, and the target pane's advice reads it too.
 * No new strings.
 * Run: node tools/patches/fit-wire.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  /* 1. every built day goes through the health conditions */
  [`    for(j=0;j<day.length;j++)out.push(day[j]);
    usedA=`,
   `    /* HEALTH IN THE BUILDER (30 Nov): the conditions she switched on adjust a built PROGRAM too */
    if(typeof hlAdjust==='function'){day=hlAdjust(day).exs;if(hlHas('mg'))day.forEach(function(x){x.sets=Math.min(2,x.sets);});}
    for(j=0;j<day.length;j++)out.push(day[j]);
    usedA=`],
  /* 2+3. a workout from a program carries its rows' rest and the program's week */
  [`    _fitWorkout={templateIdx:-1,name:progLabel(p.name)+(d?' · '+progDayLabel(d):''),startTime:Date.now(),
      exercises:exs.map(function(x){return {name:x.name,targetSets:+x.sets||3,targetReps:+x.targetReps||10,plan:[],sets:[],warm:[],ss:null};}),`,
   `    _fitWorkout={templateIdx:-1,name:progLabel(p.name)+(d?' · '+progDayLabel(d):''),startTime:Date.now(),
      progWeeks:progWeekNum(p),restAt:restLenRaw(),
      exercises:exs.map(function(x){return {name:x.name,targetSets:+x.sets||3,targetReps:+x.targetReps||10,rest:+x.rest||0,plan:[],sets:[],warm:[],ss:null};}),`],
  /* 2. the rest for an exercise: the plan's, unless she chose another during this workout */
  [`function restLen(){
  if(typeof hlHas==='function'&&hlHas('mg')){var r0=restLenRaw();return r0&&r0<150?150:r0;}
  return restLenRaw();
}`,
   `function restLen(ex0){
  var r0=restLenRaw(),w=(typeof _fitWorkout!=='undefined')?_fitWorkout:null;
  var ex=ex0||(w&&w.exercises&&w.exercises[w.currentEx]);
  /* THE PLAN'S REST (30 Nov): the row's own rest, while the stored length is still the one the
     workout started with - turning the wheel changes it, and then her choice wins. Zero is off. */
  if(r0&&w&&ex&&+ex.rest>0&&w.restAt===r0)r0=+ex.rest;
  if(typeof hlHas==='function'&&hlHas('mg'))return r0&&r0<150?150:r0;
  return r0;
}`],
  [`function restStart(){
  var n=restLen();`,
   `function restStart(ex0){
  var n=restLen(ex0);`],
  [`    ex.warm.push({weight:weight,reps:reps});
    _fitWarm=false;_fitRpe=null;
    restStart();`,
   `    ex.warm.push({weight:weight,reps:reps});
    _fitWarm=false;_fitRpe=null;
    restStart(ex);`],
  [`    restStart();   // rest begins the moment the set ends, not when you remember`,
   `    restStart(ex);   // rest begins the moment the set ends - and it is THIS exercise's rest`],
  /* opening a wheel is not choosing: it writes only a value other than the one in force */
  [`  if(box.getAttribute('data-for')==='rest'){   // i18n-exempt: a stored key
    try{localStorage.setItem(REST_KEY,best.getAttribute('data-v'));}catch(e){}`,
   `  if(box.getAttribute('data-for')==='rest'){   // i18n-exempt: a stored key
    if(+best.getAttribute('data-v')!==restLen())try{localStorage.setItem(REST_KEY,best.getAttribute('data-v'));}catch(e){}`],
  [`  if(k>=0&&k<REST_STOPS.length){
    try{localStorage.setItem(REST_KEY,String(REST_STOPS[k]));}catch(e){}`,
   `  if(k>=0&&k<REST_STOPS.length){
    if(REST_STOPS[k]!==restLen())try{localStorage.setItem(REST_KEY,String(REST_STOPS[k]));}catch(e){}`],
  /* 3. the sixth week, said once at the top of the workout and read by the target pane */
  [`  var h=hlNotesHTML(_fitWorkout);if(h&&!document.getElementById('hl-wn-once'))c.insertAdjacentHTML('afterbegin','<div id="hl-wn-once">'+h+'</div>');`,
   `  var h=hlNotesHTML(_fitWorkout);
  /* THE SIXTH WEEK (30 Nov): the deload the advice always carried, now that the workout knows its week */
  if(+_fitWorkout.progWeeks>=6)h+='<div class="hl-wn"><div><i></i>'+esc(_t('שבוע {n} בתוכנית — זמן לשבוע הקלה, ולהחליף תוכנית תוך שבועיים.',{n:+_fitWorkout.progWeeks}))+'</div></div>';
  if(h&&!document.getElementById('hl-wn-once'))c.insertAdjacentHTML('afterbegin','<div id="hl-wn-once">'+h+'</div>');`],
  [`      return {name:x.name,sets:(+x.targetSets||(x.sets&&x.sets.length)||0),reps:+x.targetReps||0};}));`,
   `      return {name:x.name,sets:(+x.targetSets||(x.sets&&x.sets.length)||0),reps:+x.targetReps||0};}),'',{weeks:+w.progWeeks||0});`],
];

let s = fs.readFileSync(file, 'utf8');
const list = rev ? PAIRS.map(([a, b]) => [b, a]).reverse() : PAIRS;
for (const [from, to] of list) {
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor found ' + n + ' times:\n' + from.slice(0, 200)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + list.length + ' pairs to ' + file);
