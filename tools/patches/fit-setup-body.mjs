/* fit-setup-body: before the start, what the workout works; at the start, Mip (27 Dec; Asaf: "after you have chosen the exercises,
 * a display of the exercises and of the areas of the body. Then after pressing start, some let's do it, or Mip who comes and
 * does some let's do it").
 *  - the chosen workout opens with its muscles in words and lit on a body, front and back; hidden when nothing is known;
 *  - the picker's button is "continue" and leads there, so the start is in one place, after the display;
 *  - the start: Mip hops with "Let's do it!" for a second and a half over the ready set screen; a touch passes it. No sound.
 * Pictures: python3 tools/build-body-map.py. No new strings. Walk: L-s1-tools/app-walks/empty-flow-walk.cjs
 * Run: node tools/patches/fit-setup-body.mjs [file] [--reverse]   (after fit-no-kind.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const R = String.raw;

const PAIRS = [
  [R`.fws-r{display:flex;align-items:center;gap:12px;padding:8px;`,
   R`/* what the workout works: the muscles in words beside one body, front and back, lit where they are */
.fws-m{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 2px 16px}
.fws-ml{min-width:0;display:flex;flex-direction:column;gap:5px;font-size:15px;font-weight:700;line-height:1.25;color:var(--ink)}
.fws-ml.lots{gap:2px;font-size:13px}
.fws-mb{flex:none;display:flex;gap:16px;direction:ltr;filter:drop-shadow(1px 3px 4px rgba(120,105,85,.3))}
.fws-mb span{position:relative;display:block;height:min(176px,24dvh)}
.fws-mb img{display:block;height:100%;width:auto}
.fws-mb img+img{position:absolute;inset:0;filter:saturate(1.7) contrast(1.08)}
/* Mip sends her off: a breath between the choice and the first set, gone by itself or at a touch */
.fgo{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:var(--nu-ground,#e9e7e3);transition:opacity .3s}
.fgo.out{opacity:0;pointer-events:none}
.fgo-b{position:relative;width:min(58vw,230px);height:min(58vw,230px)}
.fgo b{font-size:clamp(30px,9vw,40px);font-weight:800;line-height:1.1;color:var(--ink);animation:fgoIn .45s cubic-bezier(.2,.9,.3,1.2) both}
@keyframes fgoIn{from{opacity:0;transform:translateY(16px) scale(.9)}}
@media(prefers-reduced-motion:reduce){.fgo,.fgo b{animation:none;transition:none}}
.fws-r{display:flex;align-items:center;gap:12px;padding:8px;`],
  [R`.ex-bag-n{flex:0 1 auto;border:none;background:none;padding:0 4px;font:inherit;font-size:13.5px;font-weight:700;color:var(--muted);cursor:pointer}`,
   R`.ex-bag-n{flex:0 1 auto;align-self:center;padding:0 4px;font-size:14px;font-weight:700;color:var(--ink)}`],
  [R`  el.innerHTML=n?'<button class="ex-bag-n" onclick="exClose()">'+esc(_t('{n} תרגילים',{n:n}))+' &#8250;</button>'+
    '<button class="xd-pick" onclick="fitSetupGo()">'+esc(_t('התחל אימון'))+'</button>':'';`,
   R`  /* on to the workout as a whole - what it is, what it works - and the start is there */
  el.innerHTML=n?'<span class="ex-bag-n">'+esc(_t('{n} תרגילים',{n:n}))+'</span>'+
    '<button class="xd-pick" onclick="exClose();window.scrollTo(0,0)">'+esc(_t('המשך'))+'</button>':'';`],
  [R`  exClose();_fitView='workout';renderFitness();window.scrollTo(0,0);
}
function fitSetupHTML(w){`,
   R`  exClose();_fitView='workout';renderFitness();window.scrollTo(0,0);
  fitGoMip();
}
/* The workout is already drawn underneath; this only stands over it. English in every build, like the
   coach's four words (WT_SAY). No sound. If Mip is slow to load the words go alone, and nothing waits for him. */
function fitGoMip(){
  var o=document.createElement('div'),t0=Date.now(),off=0;o.className='fgo';
  o.innerHTML='<div class="fgo-b"></div><b dir="ltr">Let’s do it!</b>';   // i18n-exempt: English in every build, by decision
  function end(){if(off)return;off=1;o.classList.add('out');setTimeout(function(){o.remove();},320);}
  o.onclick=end;document.body.appendChild(o);
  var last=setTimeout(end,1900);
  beemKit().then(function(K){
    if(off||Date.now()-t0>1200)return;
    K.mount(o.firstChild,{play:'react'});
    clearTimeout(last);setTimeout(end,1500);
  }).catch(function(){});
}
/* ── WHAT IT WORKS ── the main muscles of everything chosen, in the order the picker shows them. The pictures
   are assets/muscles taken apart by tools/build-body-map.py: one body from each side, one light per muscle. */
var MU_FRONT=['abductors','abs','adductors','biceps','chest','forearm','obliques','quads','shoulders'];
function fitMuscles(w){
  var on={},out=[],i,j;
  w.exercises.forEach(function(x){var e=exByName(x.name);((e&&e.m)||[]).forEach(function(m){on[m]=1;});});
  for(i=0;i<MU_SECTIONS.length;i++)for(j=0;j<MU_SECTIONS[i].m.length;j++)if(on[MU_SECTIONS[i].m[j]])out.push(MU_SECTIONS[i].m[j]);
  return out;
}
function fitBodyHTML(w){
  var L=fitMuscles(w),k=L.map(function(m){return MU_ART[m];}).filter(function(x){return x&&x!=='cardio';});
  if(!k.length)return '';
  function side(f){
    function im(n){return '<img src="'+liveBase()+'assets/body/'+n+'.webp" alt="">';}
    return '<span>'+im(f?'body-front':'body-back')+k.filter(function(x){return (MU_FRONT.indexOf(x)>=0)===f;}).map(im).join('')+'</span>';
  }
  return '<div class="fws-m"><div class="fws-ml'+(L.length>6?' lots':'')+'">'+L.map(function(m){return '<span>'+esc(_t(m))+'</span>';}).join('')+'</div>'+
    '<div class="fws-mb" aria-hidden="true">'+side(true)+side(false)+'</div></div>';
}
function fitSetupHTML(w){
  beemKit().catch(function(){});   // he takes a second to get ready, and the start is the next tap`],
  [R`    '<div class="fws-t">'+esc(w.name)+'</div>',i,x,le;`,
   R`    '<div class="fws-t">'+esc(w.name)+'</div>'+fitBodyHTML(w),i,x,le;`],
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
