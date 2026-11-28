/* Wave 1 of fitness (28 Nov): 451 answer combinations run through the questions to the plan, each
 * plan judged (scratchpad wave1-check.mjs). Two real defects:
 *  1. A strength plan overran her time: a set was counted as 2.5 minutes whatever the rest, so a
 *     60-minute strength session held 24 sets with 3-minute rests - about 98 minutes. A set now costs
 *     its rest plus about 45 seconds of lifting, never less than the 2.5 it was.
 *  2. Two exercises of one muscle were often one movement twice - pull-up and chin-up, squat and front
 *     squat, the Romanian deadlift with a bar and with dumbbells. The second pick is now a different
 *     movement when there is one; the same movement only when nothing else is left.
 * Run: node tools/patches/wave1-plan.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [String.raw`function progSetsPerSession(mins,cap){
  var fromTime=Math.round((+mins||60)/2.5);`,
   String.raw`function progSetsPerSession(mins,cap,rest){
  /* a set costs its rest plus about 45 seconds of lifting - three-minute rests are not 2.5 (wave 1) */
  var fromTime=Math.round((+mins||60)/Math.max(2.5,((+rest||0)+45)/60));`],
  [String.raw`  var budget=progSetsPerSession(opt.minutes,sp.cap),out=[];`,
   String.raw`  var budget=progSetsPerSession(opt.minutes,sp.cap,g.rest),out=[];`],
  [String.raw`    var picked=cands.slice(0,n);`,
   String.raw`    /* TWO OF A MUSCLE ARE TWO MOVEMENTS (wave 1, 28 Nov): the order by id put the pull-up beside the
       chin-up and the squat beside the front squat. The same movement only when nothing else is left. */
    var picked=[],later=[];
    for(j=0;j<cands.length&&picked.length<n;j++){
      if(picked.some(function(p){return genSameMove(p.n,cands[j].n);}))later.push(cands[j]);else picked.push(cands[j]);}
    for(j=0;j<later.length&&picked.length<n;j++)picked.push(later[j]);`],
  [String.raw`function genPick(opt){`,
   String.raw`/* one movement in two forms: the same first word, and either one name is that word alone, or the
   second word is the same, or it only names the tool (במוט, במשקולות, בפולי...) */
function genSameMove(a,b){
  var A=String(a).split(' '),B=String(b).split(' ');
  if(A[0]!==B[0])return false;
  if(A.length===1||B.length===1||A[1]===B[1])return true;
  return A[1].charAt(0)==='ב'&&B[1].charAt(0)==='ב';   // i18n-exempt: the Hebrew preposition of a stored id, compared
}
function genPick(opt){`],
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
