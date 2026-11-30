/* rf-did-once: "what you already wrote today" listed a question twice (30 Nov,
 * seen on the first user's phone: how you felt, your body and steps, each twice).
 * rfDidHTML lists the evening's own questions first, then every bank card that
 * is answered - and a bank card the person switched on as a nightly question is
 * in BOTH lists. Each row is now drawn once, under the evening's questions, and
 * the board does not offer a card for it either.
 * Run: node tools/patches/rf-did-once.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`  var r=rfRec(_rfDate)||{},rows='',n=0,i,q,v;
  var st=_rfStage;_rfStage=1;var one=rfSteps();_rfStage=st;
  for(i=0;i<one.length;i++){
    q=one[i];`,
   `  var r=rfRec(_rfDate)||{},rows='',n=0,i,q,v,seen={};
  var st=_rfStage;_rfStage=1;var one=rfSteps();_rfStage=st;
  for(i=0;i<one.length;i++){
    q=one[i];seen[q.id]=1;`],
  [`    q=bank[i];if(!rfAnsweredIn(r,q))continue;
    rows+='<button class="rf-did-r" onclick="rfEditAns(2,'+i+')">`,
   `    q=bank[i];if(seen[q.id]||!rfAnsweredIn(r,q))continue;
    rows+='<button class="rf-did-r" onclick="rfEditAns(2,'+i+')">`],
  /* the board: a nightly question already has its row above, with its own "add" */
  [`    var q=bank[i],g=RF_GRAD[q.g]||RF_GRAD.lav,ok=rfAnswered(q);
    if(ok)continue;`,
   `    var q=bank[i],g=RF_GRAD[q.g]||RF_GRAD.lav,ok=rfAnswered(q);
    if(ok||rfNightlyOn(q.id))continue;`],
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
