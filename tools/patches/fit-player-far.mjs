/* fit-player-far: the follow-along player, sized for someone two or three metres from the phone (1 Dec;
 * Asaf rejected a comp that made the demo the hero: "the person is not standing over the phone, and needs
 * to know exactly how long until the exercise ends, or when the next one starts"). The approved comp
 * (.impeccable/mocks/decision/player-comp2.png) ranks by what is read from across the room:
 *   1. the time left, enormous, at the top, with a thin channel under it;
 *   2. the exercise name, large;
 *   3. the demo, taking the rest of the height, the whole body always (contain, never cover - the squat's
 *      head was cut on a short screen because the old square frame shrank in a flex column);
 *   4. in the rest the same clock in the same place glows amber, and the name and demo are the next one;
 *   5. what is only read up close - round, exercise n of N, the controls - small at the bottom.
 * The step text and the small "next" window are gone: neither can be read from the floor, and in the rest
 * the whole screen already is the next exercise.
 * Run: node tools/patches/fit-player-far.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  // the demo: the rest of the height, the whole figure
  [`.wtr.gt .wtr-demo{width:min(290px,70vw,33dvh);margin-top:10px;background:#140f0c}
.gt-hd{text-align:center;margin-top:8px;min-width:0}
.gt-lb{font-size:11.5px;font-weight:800;color:var(--nu-muted);min-height:1.3em}
.gt-nm{font-size:20px;font-weight:800;color:var(--nu-ink);line-height:1.2;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gt-of{font-size:12.5px;font-weight:700;color:var(--nu-muted);margin-top:2px;min-height:1.3em}
/* three lines are kept whether or not they are used, so a short step and a
   long one do not move the ring up and down between them */
.gt-cue{min-height:5.7em;max-width:360px;margin:10px auto 0;text-align:center;
  font-size:14.5px;font-weight:700;line-height:1.4;color:var(--nu-ink)}
.gt-cue em{display:block;font-style:normal;font-size:11px;font-weight:800;color:var(--nu-muted);margin-bottom:3px}
.gt-cue span{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.wtr.gt .wtr-mid{padding-top:6px}
.wtr.gt .wtr-ringw{width:min(168px,21dvh)}
.wtr.gt .wtr-ringin{padding:0 14%}
.wtr.gt .wtr-ringin .wtr-phase{font-size:12.5px}
.wtr.gt .wtr-ringin .wtr-face{font-size:min(15vw,50px);margin-top:2px}
.wtr.gt .wtr-ringin .wtr-face.w5{font-size:min(12vw,40px)}
.wtr.gt .wtr-ringin .wtr-cue{font-size:14px}
.gt-nx{display:flex;align-items:center;gap:11px;margin-top:12px;border-radius:15px;padding:8px 11px;
  background:var(--nu-ground);box-shadow:-3px -3px 7px var(--nu-lit),3px 4px 9px var(--nu-shade-soft)}
.gt-nx .st-th{width:42px;height:42px;border-radius:11px;background:#140f0c}
`, `/* READ FROM THE FLOOR (1 Dec): she is two or three metres away, so the sizes follow what she has to read
   from there - the time left first, then the name, then the movement; the small print is for up close */
.gt-clk{text-align:center;margin-top:4px}
.wtr.gt .wtr-phase{font-size:15px;min-height:1.4em}
.wtr.gt[data-ph=work] .wtr-phase>span:first-child{visibility:hidden}
.wtr.gt .wtr-face{font-size:min(33vw,19dvh,150px);margin-top:0;transition:text-shadow .4s}
.wtr.gt .wtr-face.w5{font-size:min(27vw,16dvh,124px)}
/* the rest is told apart from across the room by light, not by a word: the same digits, glowing */
.wtr.gt[data-ph=rest] .wtr-face,.wtr.gt[data-ph=prep] .wtr-face{text-shadow:0 0 16px rgba(240,169,46,.8),0 0 40px rgba(240,169,46,.5)}
.wtr.gt .wtr-track{width:72%;height:10px;margin:12px auto 0}
.wtr.gt[data-ph=rest] .wtr-track{visibility:hidden}
.gt-hd{text-align:center;margin-top:10px;min-width:0}
.gt-lb{font-size:14px;font-weight:800;color:var(--nu-muted);min-height:1.3em}
.wtr.gt[data-ph=work] .gt-lb{visibility:hidden}
/* the whole name, read from the floor: two lines rather than an ellipsis */
.gt-nm{font-size:min(8.5vw,34px);font-weight:800;color:var(--nu-ink);line-height:1.12;
  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:break-word}
.gt-of{font-size:12.5px;font-weight:700;color:var(--nu-muted);margin-top:2px;min-height:1.3em}
/* the whole body, always: the frame takes the height that is left and the loop is fitted inside it, on
   the loops' own ground (#241202, measured at their edges) so the sides it leaves are not seen as bands */
.wtr.gt .wtr-demo{flex:1 1 0;min-height:110px;width:100%;aspect-ratio:auto;margin-top:12px;background:#241202}
.wtr.gt .wtr-demo{display:flex;align-items:center;justify-content:center}
/* the loop is square and carries its own vignette, so it is drawn at its own size and its edges are
   faded into the ground - otherwise each loop's darker rim reads as a band down the sides */
.wtr.gt .wtr-demo video{width:auto;height:100%;max-width:100%;aspect-ratio:1;object-fit:contain;
  -webkit-mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent),linear-gradient(transparent,#000 5%,#000 95%,transparent);
  -webkit-mask-composite:source-in;mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent),linear-gradient(transparent,#000 5%,#000 95%,transparent);mask-composite:intersect}
.gt-mt{text-align:center;font-size:13px;font-weight:700;color:var(--nu-muted);margin-top:10px;min-height:1.3em}
`],
  // the markup: clock, name, demo, the small row
  [`  var gt=plan&&_wtPlan.kind==='follow';
  if(gt)h+='<div class="gt-hd"><div class="gt-lb" id="gt-lb"></div><div class="gt-nm" id="gt-nm"></div>'+
           '<div class="gt-of" id="gt-of"></div></div>';
  if(plan&&(_wtPlan.kind==='stretch'||gt))
    h+='<div class="wtr-demo"><video id="wt-vid" muted loop playsinline autoplay aria-hidden="true"></video></div>';
  if(gt)h+='<div class="gt-cue" id="gt-cue"></div>';
  if(plan){`, `  var gt=plan&&_wtPlan.kind==='follow';
  if(gt)h+='<div class="gt-clk">'+mid.replace('<div class="wtr-of" id="wt-of"></div>','')+
           '<div class="wtr-track"><div class="wtr-fill" id="wt-fill" style="width:0"></div></div></div>'+
           '<div class="gt-hd"><div class="gt-lb" id="gt-lb"></div><div class="gt-nm" id="gt-nm"></div></div>';
  if(plan&&(_wtPlan.kind==='stretch'||gt))
    h+='<div class="wtr-demo"><video id="wt-vid" muted loop playsinline autoplay aria-hidden="true"></video></div>';
  if(gt)h+='<div class="gt-mt" id="gt-mt"></div>';
  if(gt){/* its clock is at the top */}else if(plan){`],
  [`  if(gt)h+='<div class="gt-nx" id="gt-nx"><span class="st-th"><video id="gt-nv" muted loop playsinline autoplay aria-hidden="true"></video></span>'+
           '<span class="st-x"><span>'+_t('בהמשך')+'</span><b id="gt-nn"></b></span></div>'+
           '<div class="gt-rr" id="gt-rr" style="display:none">`, `  if(gt)h+='<div class="gt-rr" id="gt-rr" style="display:none">`],
  // what changes: the phase on the screen itself, and the small row
  [`function gtWrite(at){
  var p=_wtPlan,g=p.gt,K=p.names.length,ph=at.phase,i,e,how,el,h='',k,n2,v,src,pr;
  i=ph==='work'?at.ex:ph==='prep'?0:Math.min(K-1,at.ex+1);
  e=exByName(p.names[i]);
  gtTx('gt-lb',ph==='done'?'':ph==='work'?gtLbl(g,i):_t('בהמשך'));
  gtTx('gt-nm',ph==='done'?g.title:(e?exTitle(e):exLabel(p.names[i])));
  gtTx('gt-of',ph==='done'?'':gtOf(g,i));
  if(e&&ph!=='done'){
    how=exHow(e);
    if(ph==='work'&&how.s&&how.s.length){
      k=Math.max(0,Math.min(how.s.length-1,Math.floor((p.work-at.left)/p.work*how.s.length)));
      h='<em>'+esc(_t('שלב {n} מתוך {total}',{n:k+1,total:how.s.length}))+'</em><span dir="auto">'+esc(how.s[k])+'</span>';
    } else if(ph!=='work'&&how.k&&how.k.length){
      h='<em>'+esc(_t('טעות נפוצה'))+'</em><span dir="auto">'+esc(how.k[(g.setn[i]-1)%how.k.length])+'</span>';
    }
  }
  el=document.getElementById('gt-cue');
  if(el&&el.getAttribute('data-h')!==h){el.innerHTML=h;el.setAttribute('data-h',h);}
  el=document.getElementById('gt-nx');
  if(el)el.style.display=ph==='work'?'':'none';
  if(ph==='work'){
    n2=at.idx+1<K?exByName(p.names[at.idx+1]):null;
    gtTx('gt-nn',at.idx+1>=K?_t('סוף האימון'):
      (n2?exTitle(n2):exLabel(p.names[at.idx+1]))+(gtOf(g,at.idx+1)?' · '+gtOf(g,at.idx+1):''));
    v=document.getElementById('gt-nv');
    src=(n2&&EX_DEMO[exDemoId(n2)])?stVidSrc(n2):'';
    if(v&&v.getAttribute('data-s')!==src){
      v.setAttribute('data-s',src);
      if(src){v.src=src;pr=v.play();if(pr&&pr.catch)pr.catch(function(){});}else v.removeAttribute('src');
    }
  }
  el=document.getElementById('gt-rr');`, `function gtWrite(at){
  var p=_wtPlan,g=p.gt,K=p.names.length,ph=at.phase,i,e,el;
  i=ph==='work'?at.ex:ph==='prep'?0:Math.min(K-1,at.ex+1);
  e=exByName(p.names[i]);
  /* the phase goes on the screen itself: the clock glows in the rest, and the word over the name shows */
  el=document.getElementById('wt');
  if(el&&el.getAttribute('data-ph')!==ph)el.setAttribute('data-ph',ph);
  gtTx('gt-lb',ph==='done'?'':ph==='work'?'':_t('בהמשך'));
  gtTx('gt-nm',ph==='done'?g.title:(e?exTitle(e):exLabel(p.names[i])));
  gtTx('gt-mt',ph==='done'?'':[gtOf(g,i),gtLbl(g,i)].filter(Boolean).join(' · '));
  el=document.getElementById('gt-rr');`],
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
