/* rf-did-well: an answer already written sits in a pressed well (11 Dec; Asaf chose option D on
 * https://claude.ai/artifact/2pqrj4EAwCk2hyXX8CrP4G - "just add a well, and keep it to our design").
 * A tester wrote that a closed day cannot be edited. It can - פתח שוב, then a tap on a line of "מה כבר כתבת
 * היום" - but an answered line looked like printed summary text: only the unanswered ones said "+ להוסיף".
 * Now each answer sits in the same pressed channel as the field it was written in (.rf-in: the ground, an
 * inset shade and an inset light), a little shallower because it is small, and deeper while pressed.
 * No word, no arrow, no new colour.
 * Run: node tools/patches/rf-did-well.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`  for(i=0;i<one.length;i++){
    q=one[i];seen[q.id]=1;
    if(rfAnsweredIn(r,q))v=rfAnsShort(r,q);
    else if(q.kind==='photo'&&r.dayColor&&dayColorOf(r.dayColor))v='<span class="rf-did-c" style="--dc:'+dayColorOf(r.dayColor)+'"></span>';
    /* not answered yet: it stays here, so a skipped question can still be reached */
    else v='<span class="rf-did-add">'+_t('להוסיף')+'</span>';
    rows+='<button class="rf-did-r" onclick="rfEditAns(1,'+i+')"><span class="rf-did-l">'+(sumLabelFor(q.id)||q.t||q.q)+'</span><span class="rf-did-v">'+v+'</span></button>';n++;`,
   `  for(i=0;i<one.length;i++){
    q=one[i];seen[q.id]=1;var wl=' w';
    if(rfAnsweredIn(r,q))v=rfAnsShort(r,q);
    else if(q.kind==='photo'&&r.dayColor&&dayColorOf(r.dayColor))v='<span class="rf-did-c" style="--dc:'+dayColorOf(r.dayColor)+'"></span>';
    /* not answered yet: it stays here, so a skipped question can still be reached */
    else{v='<span class="rf-did-add">'+_t('להוסיף')+'</span>';wl='';}
    rows+='<button class="rf-did-r" onclick="rfEditAns(1,'+i+')"><span class="rf-did-l">'+(sumLabelFor(q.id)||q.t||q.q)+'</span><span class="rf-did-v'+wl+'">'+v+'</span></button>';n++;`],
  [`    rows+='<button class="rf-did-r" onclick="rfEditAns(2,'+i+')"><span class="rf-did-l">'+q.t+'</span><span class="rf-did-v">'+rfAnsShort(r,q)+'</span></button>';n++;`,
   `    rows+='<button class="rf-did-r" onclick="rfEditAns(2,'+i+')"><span class="rf-did-l">'+q.t+'</span><span class="rf-did-v w">'+rfAnsShort(r,q)+'</span></button>';n++;`],
  [`.rf-did-v .sm2-dot{`,
   `/* an answer sits in the channel it was written in (.rf-in), shallower because it is small: what can be
   pressed looks pressable, with no word and no arrow (11 Dec) */
.rf-did-v.w{background:var(--nu-ground);border-radius:14px;padding:7px 12px;
  box-shadow:inset 2px 3px 6px var(--nu-shade-soft),inset -2px -2px 5px var(--nu-lit);transition:box-shadow .15s}
.rf-did-r:active .rf-did-v.w{box-shadow:inset 3px 4px 8px var(--nu-shade),inset -3px -3px 7px var(--nu-lit)}
.rf-did-v .sm2-dot{`],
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
