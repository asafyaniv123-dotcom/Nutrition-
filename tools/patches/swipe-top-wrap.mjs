// node tools/patches/swipe-top-wrap.mjs [--undo] - the swipe page's top line wraps instead of ending in "…", and the card area
// starts below however tall it is. Found on the wave-1 gate page: the wave sum and the balance were cut off at 390 px.
import fs from 'node:fs';
const F = 'tools/sheets/review-kit.mjs', UNDO = process.argv.includes('--undo');
const P = [
  ['.sw-top .sw-t{color:#aaa;font-weight:600;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}',
   '.sw-top .sw-t{color:#aaa;font:600 12px/1.35 system-ui;flex:1;text-align:left}'],
  [`var deck=document.getElementById('sw-deck'),x0=0,y0=0,dx=0,dy=0,on=false,axis=null;`,
   `var deck=document.getElementById('sw-deck'),x0=0,y0=0,dx=0,dy=0,on=false,axis=null;
function topFit(){var h=document.querySelector('.sw-top').offsetHeight+'px';deck.style.top=h;document.getElementById('sw-end').style.top=h;}topFit();addEventListener('resize',topFit);`],
];
let s = fs.readFileSync(F, 'utf8');
for (const [a, b] of P) { const [f, t] = UNDO ? [b, a] : [a, b]; const n = s.split(f).length - 1; if (n !== 1) { console.error('anchor count ' + n + ': ' + f.slice(0, 70)); process.exit(1); } s = s.replace(f, () => t); }
fs.writeFileSync(F, s); console.log(UNDO ? 'undone' : 'applied');
