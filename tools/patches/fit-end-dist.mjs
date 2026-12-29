/* fit-end-dist: the distance in the treadmill's summary reads as what was walked; correcting it opens on a tap (Asaf, 29 Dec).
 * Strings: tools/add-keys-fit-end-dist.mjs   Walk: L-s1-tools/app-walks/start-end-walk.cjs
 * Run: node tools/patches/fit-end-dist.mjs [file] [--reverse]   (after fit-end-short.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`/* the belt's own number wins: a tenth at a time */
function fseDist(d){`,
   `/* the belt's own number wins: a tenth at a time. The plus and minus wait behind a tap: beside the number from the start they
   read as a control of the treadmill (Asaf, 29 Dec) */
var _fseOpen=0;
function fseDistOpen(){_fseOpen=_fseOpen?0:_fitSummaryEntry.date;renderFitEnd(_fitSummaryEntry);}
function fseDist(d){`],
  [`  var bg=function(x){return ' style="background-image:url('+A+x+'.webp)"';},stat=function(ic,v,l){`,
   `  var ed=m>0&&T&&fresh,open=ed&&_fseOpen===e.date;
  var bg=function(x){return ' style="background-image:url('+A+x+'.webp)"';},stat=function(ic,v,l){`],
  [`(m>0&&T&&fresh?rb(-1,'&minus;'):'')+'<b>'+`,
   `(open?rb(-1,'&minus;'):'')+(ed?'<button class="wse-ed" aria-expanded="'+!!open+'" aria-label="'+esc(_t('לתקן את המרחק'))+'" onclick="fseDistOpen()">':'')+'<b>'+`],
  [`+'</b>'+(m>0&&T&&fresh?rb(1,'+',1):'')+'</div>'+`,
   `+'</b>'+(ed?(open?'':fsIcon('pen'))+'</button>':'')+(open?rb(1,'+',1):'')+'</div>'+(m>0?'<small class="cap">'+(open?_t('איזה מרחק הראה ההליכון?'):_t('המרחק שעברת'))+'</small>':'')+`],
  [`.wse .ws-d{display:flex;`,
   `.wsm .wse-ed{display:flex;align-items:center;gap:9px;min-height:44px;padding:0 6px}
.wse-ed .ws-ic{width:17px;height:17px}
.wse-w .cap{margin-top:-5px;font-weight:700}
.wse .ws-d{display:flex;`],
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
