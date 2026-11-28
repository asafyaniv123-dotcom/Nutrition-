/* Wave 2 of fitness (28 Nov): a workout from the plan, finished, and the next one. Three defects in how
 * the app uses what she logged:
 *  1. The plan and the advice disagreed. A plan writes 3x9 for mass (the middle of 6-12), and "go up"
 *     waited for 12 in every set. Doing exactly what the plan says, she was never told to add weight.
 *     The plan's number is the bar now. With no plan number, the top of the goal's range is the bar.
 *  2. The summary said "next time: go up to 22.5" and the next workout opened on 20. The first set now
 *     opens on the same advice, with its line above the boxes. Not after a workout she marked too hard.
 *     A plan that writes its own weights still wins.
 *  3. After finishing today's plan day, home still said "today's workout - start". Now it says when the last one was.
 * No new strings: the line is the advice's own sentence, already in every language and in he-f/he-x.
 * Run: node tools/patches/wave2-progress.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [String.raw`function nextAdvice(exName,sets){
  var g=fitGoal();`,
   String.raw`function nextAdvice(exName,sets,target){
  var g=fitGoal();
  /* THE PLAN'S NUMBER IS THE BAR (wave 2): a plan of 3x9 waited for 12 here, so following it never went up */
  var hi=(+target>0&&+target<g.hi)?+target:g.hi;`],
  [String.raw`    if(r<g.hi)allOver=false;`,
   String.raw`    if(r<hi)allOver=false;`],
  [String.raw`{hi:g.hi,w:fmtWeight(w)}`,
   String.raw`{hi:hi,w:fmtWeight(w)}`],
  [String.raw`var a=nextAdvice(e.name,e.sets);`,
   String.raw`var a=nextAdvice(e.name,e.sets,e.targetReps);`],
  [String.raw`return {date:log[i].date,sets:exs[j].sets,workout:log[i].name};`,
   String.raw`return {date:log[i].date,sets:exs[j].sets,workout:log[i].name,feel:log[i].feel,target:exs[j].targetReps};`],
  [String.raw`  var prev=exLastTime(ex.name);
  if(prev&&prev.sets[n])`,
   String.raw`  var prev=exLastTime(ex.name);
  /* WHAT LAST TIME SAYS TO DO (wave 2): the summary said "go up to 22.5" and this box opened on 20.
     The first set opens on that advice, by the same rule, and not after a workout that felt too hard. */
  if(prev&&n===0&&prev.feel!==1){
    var _a=nextAdvice(ex.name,prev.sets,+ex.targetReps||prev.target);
    if(_a&&_a.dir!=='hold'&&_a.w>0)return {w:_a.w,r:+ex.targetReps||prev.sets[0].reps,adv:_a.t};
  }
  if(prev&&prev.sets[n])`],
  [String.raw`    var _boxR=(_fitTyped&&_fitTyped.r!==undefined)?_fitTyped.r:pf.r;`,
   String.raw`    var _boxR=(_fitTyped&&_fitTyped.r!==undefined)?_fitTyped.r:pf.r;
    /* why the box says what it says, when it is not simply last time's number */
    if(pf.adv&&!(_fitTyped&&_fitTyped.w!==undefined))h+='<div class="fw2-adv">'+esc(pf.adv)+'</div>';`],
  [String.raw`.fw2-note{font-size:12px;color:var(--muted);margin:0 2px 8px;white-space:pre-wrap}`,
   String.raw`.fw2-note{font-size:12px;color:var(--muted);margin:0 2px 8px;white-space:pre-wrap}
.fw2-adv{font-size:12px;font-weight:700;color:var(--ink-soft);margin:2px 2px 6px}`],
  [String.raw`  var tp=fitTodayPlan(),tg=fitTodayProg(),go='fitStartSheet()',title=a.t;`,
   String.raw`  var tp=fitTodayPlan(),tg=fitTodayProg(),go='fitStartSheet()',title=a.t;
  /* TODAY'S IS DONE (wave 2): after finishing it, the card still said "today's workout - start". A strength
     session logged today answers it, so the card falls back to "last: today" and the ordinary start. */
  if(tp&&workoutsOn(todayStr()).some(function(w){return (!w.type||w.type==='strength')&&(w.exercises||[]).length;})){tp=null;tg=null;}`],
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
