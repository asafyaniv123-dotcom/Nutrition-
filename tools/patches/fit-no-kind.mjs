/* fit-no-kind: the "all 450 / strength 405 / stretches 45" row under the exercise search is gone (27 Dec; Asaf: "this can be
 * removed, it is unnecessary"). Every exercise is still there, by muscle, by equipment and by name; the stretching screen
 * still opens the sheet on stretches alone.
 * Run: node tools/patches/fit-no-kind.mjs [file] [--reverse]   (after fit-rest-row.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const R = String.raw;

const PAIRS = [
  [R`/* WHICH KIND, strength or stretch - asked before which muscle, because it is
   the bigger question: a hamstring curl and a hamstring stretch answer
   different needs. Every other filter applies inside it. */
var _exKind='all';
function exKindOk(e){return _exKind==='st'?!!e.st:_exKind==='str'?!e.st:true;}
function exKindLabel(){
  return _exKind==='st'?_t('מתיחות וגמישות'):_exKind==='str'?_t('כוח'):_t('הכל');
}
function exKindHTML(){
  var all=exShown(),ns=0,i;
  for(i=0;i<all.length;i++)if(all[i].st)ns++;
  function c(k,label,n){
    return '<button class="ex-chip'+(_exKind===k?' on':'')+'" onclick="exSetKind(\''+k+'\')">'+esc(label)+'<b>'+nfmt(n)+'</b></button>';
  }
  return '<div class="ex-chips">'+c('all',_t('הכל'),all.length)+c('str',_t('כוח'),all.length-ns)+
    c('st',_t('מתיחות וגמישות'),ns)+'</div>';
}
function exSetKind(k){_exKind=k;_exPaintBody();}
`,
   R`/* STRETCHES ONLY, when the sheet is opened from the stretching screen; otherwise everything. It was a
   row of three chips under the search until 27 Dec: one more question before the muscle, and nobody
   needed it - a stretch is found under its muscle or by its name. */
var _exKind='all';
function exKindOk(e){return _exKind!=='st'||!!e.st;}
`],
  [R`  var h=exKindHTML();
  if(choosing){`,
   R`  var h='';
  if(choosing){`],
  [R`:exKindLabel())+'</span></button>';`,
   R`:_exKind==='st'?_t('מתיחות וגמישות'):_t('הכל'))+'</span></button>';`],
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
