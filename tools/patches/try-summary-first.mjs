/* try-summary-first: ?try=summaryfirst (dev) opens the workout summary on its first screen; ?try=talk opens the last one,
 * and four presses on "חזרה" were the only way back (30 Dec). It rides on talk, so the sample workout is written once.
 * Run: node tools/patches/try-summary-first.mjs [file] [--reverse]   (after fit-talk.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const A = `  treadmill:function(){enterModule('fitness');setTimeout(trdOpen,420);},
  remember: `;
const B = `  treadmill:function(){enterModule('fitness');setTimeout(trdOpen,420);},
  /* the first screen of that same summary */
  summaryfirst:function(){var n=0,t;_fsq.at=0;TRY_ROUTES.talk();t=setInterval(function(){
    if(_fitView==='summary'&&_fsq.at){clearInterval(t);_fsq.i=0;renderFitness();window.scrollTo(0,0);}else if(++n>400)clearInterval(t);},30);},
  remember: `;
const [from, to] = rev ? [B, A] : [A, B];
const s = fs.readFileSync(file, 'utf8'), n = s.split(from).length - 1;
if (n !== 1) { console.error('anchor found ' + n + ' times'); process.exit(1); }
fs.writeFileSync(file, s.replace(from, () => to));
console.log((rev ? 'reversed ' : 'applied ') + file);
