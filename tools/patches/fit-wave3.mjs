/* Fitness wave 3 (29 Nov): tracking and editing, walked from a logged set to the screens that read it.
 *  1. A PR is read from what was lifted. fit_prs was written when a set was logged and never again, so a
 *     400 typed by mistake and corrected stayed her record for ever, and so did the PRs of a workout she
 *     deleted or cancelled. It is rebuilt now from the log (and the open workout) whenever either changes.
 *  2. "New PR" only when a record is beaten. The first set of every exercise used to say it - six toasts
 *     in a first workout - and none of them was a record.
 *  3. The exercise is named in the reader's language, in the toast and on the PR strip (it was the
 *     library's Hebrew key: "New PR! 80 kg on סקוואט").
 *  4. Reopening a workout keeps it what it was. "Reopen and keep editing" can be pressed on any workout in
 *     the history, and finishing again filed it under today, at the end of the log, without its "too hard"
 *     or its kind - so home said today's workout was done because last Thursday's had been edited. It goes
 *     back to its own date and place, keeps its other fields, and keeps its minutes unless it is today's.
 *  5. A sport day that is done says so: "today's workout is done", the next one, and "train anyway". It
 *     still said "today: running - start" after the run was logged. No new strings.
 * Run: node tools/patches/fit-wave3.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  /* 1. PRs from the log */
  [String.raw`function saveWorkoutLog(arr){try{localStorage.setItem('fit_log',JSON.stringify(arr));}catch(e){}}`,
   String.raw`function saveWorkoutLog(arr){try{localStorage.setItem('fit_log',JSON.stringify(arr));}catch(e){}prsRebuild();}
/* THE RECORDS ARE READ FROM WHAT WAS LIFTED (29 Nov): the heaviest working set of each exercise in the log
   and in the workout that is open. Written only as sets were logged, a corrected typo or a deleted
   workout kept its record for ever. */
function prsRebuild(){
  var P={},add=function(ex){(ex.sets||[]).forEach(function(s){var w=+s.weight||0;if(w>0&&w>(P[ex.name]||0))P[ex.name]=w;});};
  loadWorkoutLog().forEach(function(e){(e.exercises||[]).forEach(add);});
  if(typeof _fitWorkout!=='undefined'&&_fitWorkout)(_fitWorkout.exercises||[]).forEach(add);
  savePRs(P);
}`],
  [String.raw`function fitwClear(){ _fitWorkout=null; _fitTgtOpen=-1; try{localStorage.removeItem(FITW_KEY);}catch(e){} }`,
   String.raw`function fitwClear(){ _fitWorkout=null; _fitTgtOpen=-1; try{localStorage.removeItem(FITW_KEY);}catch(e){} prsRebuild(); }`],
  [String.raw`  if(!reps){cancelEditSet();return;}          // a set with no reps is not a set`,
   String.raw`  if(!reps){cancelEditSet();return;}          // a set with no reps is not a set
  setTimeout(prsRebuild,0);                     /* after the corrected numbers are in */`],
  [String.raw`  _fitWorkout.exercises[_fitWorkout.currentEx].sets.splice(idx,1);`,
   String.raw`  _fitWorkout.exercises[_fitWorkout.currentEx].sets.splice(idx,1);prsRebuild();`],
  /* 2 + 3. the toast */
  [String.raw`    if(weight>(prs[key]||0)){var _beat=(prs[key]||0)>0;prs[key]=weight;savePRs(prs);showToast('★ '+_t('PR חדש! {w} ב{name}',{w:fmtWeight(weight),name:key}));
      if(_beat)beemPR('★ '+_t('PR חדש! {w} ב{name}',{w:fmtWeight(weight),name:key}));}`,
   String.raw`    if(weight>(prs[key]||0)){var _beat=(prs[key]||0)>0;prs[key]=weight;savePRs(prs);
      /* a first set is not a record: nothing was beaten */
      if(_beat){showToast('★ '+_t('PR חדש! {w} ב{name}',{w:fmtWeight(weight),name:exLabel(key)}));
        beemPR('★ '+_t('PR חדש! {w} ב{name}',{w:fmtWeight(weight),name:exLabel(key)}));}}`],
  [String.raw`    h+='&#9733; '+esc(prKeys[pi])+' &mdash; '+fmtWeight(prs[prKeys[pi]])+'</div>';`,
   String.raw`    h+='&#9733; '+esc(exLabel(prKeys[pi]))+' &mdash; '+fmtWeight(prs[prKeys[pi]])+'</div>';`],
  /* 4. reopen keeps the workout what it was */
  [String.raw`    currentEx:0
  };
  _fitSummaryEntry=null;
  _fitView='workout';`,
   String.raw`    currentEx:0,
    /* where it came from and everything else it carried, so finishing puts it back (29 Nov) */
    reopen:{at:i,e:Object.keys(e).reduce(function(o,k){if(k!=='exercises')o[k]=e[k];return o;},{})}
  };
  _fitSummaryEntry=null;
  _fitView='workout';`],
  [String.raw`  log.push(entry);saveWorkoutLog(log);
  restStop();
  fitwClear();`,
   String.raw`  /* a reopened workout goes back to its own day and place, with what it carried; its minutes are its
     own unless it is today's, which is the accidental "finish" this was made for */
  if(w.reopen&&w.reopen.e&&w.reopen.e.date){
    var _o=w.reopen.e,_today=appDayOf(_o.date)===todayStr();
    entry=Object.assign({},_o,{name:w.name,exercises:entry.exercises,duration:_today?entry.duration:(_o.duration||0)});
    if(w.photo)entry.photo=w.photo;
    log.splice(Math.min(w.reopen.at,log.length),0,entry);
  }else log.push(entry);
  saveWorkoutLog(log);
  restStop();
  fitwClear();`],
  /* 5. a sport day that is done */
  [String.raw`  var did=0,ic=a.ic;
  if(tp&&!tg&&tp.type!=='strength'&&!workoutsOn(todayStr()).some(function(w){return w.type===tp.type;})){`,
   String.raw`  var did=0,ic=a.ic;
  if(tp&&!tg&&tp.type!=='strength'&&workoutsOn(todayStr()).some(function(w){return w.type===tp.type;})){
    title=_t('האימון של היום בוצע');when=esc(_nxs||_t('האחרון: היום'));btn=_t('להתאמן בכל זאת');tp=null;}
  if(tp&&!tg&&tp.type!=='strength'&&!workoutsOn(todayStr()).some(function(w){return w.type===tp.type;})){`],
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
