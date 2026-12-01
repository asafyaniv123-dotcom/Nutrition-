/* fit-timed-wheel: the minutes wheel, made from the approved comp (1 Dec; Asaf on his phone: "the wheel does
 * not look like what you showed me in the comp, and I want it to really look right"). The CSS drum was an
 * approximation of a render, which is what keeps being rejected here. The drum is now the comp's own object:
 * the comp's drum, numbers erased, redrawn sharp by Higgsfield from that crop (one credit, job 378cb48e),
 * in assets/fit/drum.webp. Only the numbers are live: each turns away (rotateX) and greys as it leaves the
 * lit band, the way a cylinder does. Also: the header kept "אימון על זמן" over the hub after a workout,
 * because the start went to 'home' without repainting the header.
 * Run: node tools/patches/fit-timed-wheel.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`/* the drum is raised inside a pressed well, as in the comp */
.tmz-drum{position:relative;height:196px;width:min(124px,100%);margin:0 auto;border-radius:40px;background:var(--nu-ground,#e9e7e3);
  box-shadow:inset 5px 6px 11px var(--nu-shade,rgba(176,168,156,.44)),inset -5px -5px 11px var(--nu-lit,rgba(255,255,255,.95))}
.tmz-wheel{position:absolute;inset:7px;border-radius:34px;overflow-y:auto;scroll-snap-type:y mandatory;scrollbar-width:none;overscroll-behavior:contain;
  background:linear-gradient(180deg,#dedad4,#f3f1ed 22%,#f6f4f0 50%,#f3f1ed 78%,#dedad4);box-shadow:3px 4px 8px rgba(176,168,156,.35)}
.tmz-wheel::-webkit-scrollbar{display:none}
.tmz-slot{position:absolute;left:7px;right:7px;top:calc(50% - 23px);height:46px;pointer-events:none;z-index:1;
  background:linear-gradient(180deg,rgba(242,169,59,0),rgba(242,169,59,.16) 30%,rgba(242,169,59,.16) 70%,rgba(242,169,59,0));
  box-shadow:0 -1px 0 rgba(242,169,59,.35),0 1px 0 rgba(242,169,59,.35),0 0 18px rgba(242,169,59,.28)}
.tmz-wheel>div{height:40px;display:flex;align-items:center;justify-content:center;scroll-snap-align:center;font-size:20px;font-weight:800;
  color:var(--nu-muted);opacity:.55;font-variant-numeric:tabular-nums;transition:font-size .15s,opacity .15s}
.tmz-wheel>div.on{font-size:34px;color:var(--nu-ink);opacity:1}
.tmz-wheel>.tmz-pad{height:71px;scroll-snap-align:none}
`, `/* the drum is the comp's own object (assets/fit/drum.webp): only the numbers are drawn here */
.tmz-drum{position:relative;width:min(150px,100%);aspect-ratio:880/1168;margin:0 auto;background:center/100% 100% no-repeat;
  -webkit-mask-image:radial-gradient(ellipse 58% 58% at 50% 50%,#000 90%,transparent 100%);mask-image:radial-gradient(ellipse 58% 58% at 50% 50%,#000 90%,transparent 100%)}
.tmz-wheel{position:absolute;left:12%;right:12%;top:7%;bottom:7%;overflow-y:auto;scroll-snap-type:y mandatory;scrollbar-width:none;overscroll-behavior:contain;perspective:260px;
  -webkit-mask-image:linear-gradient(transparent,#000 9%,#000 91%,transparent);mask-image:linear-gradient(transparent,#000 9%,#000 91%,transparent)}
.tmz-wheel::-webkit-scrollbar{display:none}
.tmz-wheel>div{height:36px;display:flex;align-items:center;justify-content:center;scroll-snap-align:center;font-size:32px;font-weight:800;
  color:var(--nu-muted);font-variant-numeric:tabular-nums}
.tmz-wheel>div.on{color:var(--nu-ink)}
.tmz-wheel>.tmz-pad{height:60px;scroll-snap-align:none}
`],
  [`<div class="tmz-drum"><div class="tmz-slot"></div><div class="tmz-wheel"`, `<div class="tmz-drum" style="background-image:url('+liveBase()+'assets/fit/drum.webp)"><div class="tmz-wheel"`],
  [`  var cells=[].slice.call(w.querySelectorAll('[data-m]')),cur=w.querySelector('.on')||cells[4],raf=0;
  function centre(el){return el.offsetTop+el.offsetHeight/2-w.clientHeight/2;}
  w.scrollTop=centre(cur);
  function mark(){
    raf=0;
    var c=w.scrollTop+w.clientHeight/2,best=cells[0],d=1e9;
    cells.forEach(function(el){var dd=Math.abs(el.offsetTop+el.offsetHeight/2-c);if(dd<d){d=dd;best=el;}});
`, `  var cells=[].slice.call(w.querySelectorAll('[data-m]')),cur=w.querySelector('.on')||cells[4],raf=0,pads=w.querySelectorAll('.tmz-pad');
  function centre(el){return el.offsetTop+el.offsetHeight/2-w.clientHeight/2;}
  /* the first and last number must be able to reach the lit band, whatever height the drum is drawn at */
  for(var k=0;k<pads.length;k++)pads[k].style.height=Math.max(0,(w.clientHeight-36)/2)+'px';
  w.scrollTop=centre(cur);
  /* A CYLINDER: each number turns away and fades as it leaves the band */
  function turn(c){
    cells.forEach(function(el){
      var a=Math.max(-3,Math.min(3,(el.offsetTop+el.offsetHeight/2-c)/36));
      el.style.transform='rotateX('+(-a*28)+'deg) scale('+(1-Math.abs(a)*.2)+')';
      el.style.opacity=Math.max(0,1-Math.abs(a)*.24);
    });
  }
  turn(w.scrollTop+w.clientHeight/2);
  function mark(){
    raf=0;
    var c=w.scrollTop+w.clientHeight/2,best=cells[0],d=1e9;
    turn(c);
    cells.forEach(function(el){var dd=Math.abs(el.offsetTop+el.offsetHeight/2-c);if(dd<d){d=dd;best=el;}});
`],
  [`    _fitView='home';
    _wtFull=true;
    wtPlanStart('follow',b.work,b.rest,1,GT_PREP,b.names,[],b.gt);`, `    _fitView='home';
    document.getElementById('hdr-title').textContent=_t('כושר');   // the hub is what is under the player now
    _wtFull=true;
    wtPlanStart('follow',b.work,b.rest,1,GT_PREP,b.names,[],b.gt);`],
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
