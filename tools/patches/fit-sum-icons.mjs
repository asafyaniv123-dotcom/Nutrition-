/* fit-sum-icons: the end of a workout uses the app's own porcelain icons in place of the thin line ones (Asaf, 29 Dec).
 * Walks: L-s1-tools/app-walks/summary-walk.cjs, start-end-walk.cjs
 * Run: node tools/patches/fit-sum-icons.mjs [file] [--reverse]   (after fit-sum-closing.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`function fsIcon(k){return '<svg`,
   `/* the app's own porcelain icons, from the sheet the evening uses (Asaf, 29 Dec: "do we lack icons of the app?"); a line drawing
   only for the pen, which has no porcelain one */
function fsIcon(k){
  if(k==='stretch')return '<i class="ws-pz s" style="background-image:url('+liveBase()+'assets/fit/stretch.webp)" aria-hidden="true"></i>';
  if(RF_PZ[k]!==undefined)return '<i class="ws-pz" style="'+rfPzStyle(k)+'" aria-hidden="true"></i>';
  return '<svg`],
  [`+(RF_ICONS[k]||FS_ICONS[k])+'</svg>';}`,
   `+(RF_ICONS[k]||FS_ICONS[k])+'</svg>';
}`],
  [`.ws-ic{width:21px;`,
   `.ws-pz{--z:46px;flex:none;display:block;width:var(--z);height:var(--z);margin:-8px 0;background-repeat:no-repeat;background-size:calc(var(--z)*4) calc(var(--z)*6);background-position:calc(var(--pzc)*var(--z)*-1) calc(var(--pzr)*var(--z)*-1);-webkit-mask:radial-gradient(circle,#000 48%,transparent 70%);mask:radial-gradient(circle,#000 48%,transparent 70%)}
.ws-pz.s{background-size:cover;background-position:center;-webkit-mask:radial-gradient(closest-side,#000 96%,transparent);mask:radial-gradient(closest-side,#000 96%,transparent)}
.wsq-l .ws-pz,.ws-st .ws-pz{--z:52px;margin:-4px 0}
.ws-ic{width:21px;`],
  [`bottom:0;inset-inline-start:29px;width:26px;`,
   `bottom:0;inset-inline-start:54px;width:26px;`],
  [`(k1?'<div class="ws-h">'+fsIcon('clock')+_t('מה עשית')`,
   `(k1?'<div class="ws-h">'+fsIcon('timeline')+_t('מה עשית')`],
  [`      h+='<details class="ws-s ws-st"><summary>'+fsIcon('body')+'<b>'`,
   `      h+='<details class="ws-s ws-st"><summary>'+fsIcon('stretch')+'<b>'`],
  [`  return '<details class="ws-s ws-st"><summary>'+fsIcon('body')+'<b>'`,
   `  return '<details class="ws-s ws-st"><summary>'+fsIcon('stretch')+'<b>'`],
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
