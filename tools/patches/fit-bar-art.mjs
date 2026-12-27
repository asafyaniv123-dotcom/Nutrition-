/* fit-bar-art: the bar as it is loaded, in the app's porcelain, with exactly the discs the weight asks for (27 Dec; Asaf never
 * liked the photograph, and it could not match: three pictures for every weight. He chose "one side, close up" on a card).
 * One picture per disc (assets/fit/bar, made by tools/bar-art), laid by plateArtHTML(plates), its number beside it. The discs to
 * drag, the dumbbell and the stack are the same porcelain. The old photographs left the page: fit-bar-art.old.css keeps them for
 * --reverse. Two repairs with it: loading by hand opens on what the weight asks for, and one disc loaded by hand no longer means
 * the gym has no others.
 * Run: node tools/patches/fit-bar-art.mjs [file] [--reverse]   (after fit-ex-note.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const R = String.raw;

const OLD = fs.readFileSync(new URL('./fit-bar-art.old.css', import.meta.url), 'utf8').split('/*--*/\n');
const PAIRS = [
  [OLD[0], `/* the loaded bar's pictures are assets/fit/bar */
`],
  [OLD[1], `/* the discs: one porcelain picture, assets/fit/bar/face */
`],
  [R`.pl-gr2{width:100%;max-width:300px}
`,
   R`/* THE BAR, WITH EXACTLY WHAT IS ON IT (27 Dec): one picture per disc, laid where it belongs */
.brt{position:relative;display:block;width:100%;max-width:330px;margin:0 auto;aspect-ratio:5/4;direction:ltr;overflow:hidden}
.brt i{position:absolute;background-size:100% 100%;background-repeat:no-repeat}
.brt i.sh{-webkit-mask:linear-gradient(90deg,transparent 10%,#000 34%);mask:linear-gradient(90deg,transparent 10%,#000 34%)}
.brt i.pt{filter:drop-shadow(3px 5px 5px rgba(120,108,94,.34))}
.brt b{position:absolute;transform:translate(-50%,-100%);font-size:13px;font-weight:800;line-height:1.1;color:var(--ink);white-space:nowrap}
.fx-art .brt b{display:none}
.brt-o{display:block;width:100%;aspect-ratio:1;background-size:contain;background-position:center;background-repeat:no-repeat}
.brt-o.pl-gr{width:180px;max-width:100%}
`],
  [R`/* HOW HEAVY, IN COLOUR. Three photographs - a bare bar, one plate a side, a
   full stack - picked by how many discs the arithmetic put on.

   IT CANNOT NAME THE EXACT DISCS, and that is the trade, made deliberately.
   A photograph is not parametric, so a bar carrying a red and a blue may sit
   above a sentence that says 25 and 10. What carries the truth is that
   sentence, which is exact at every load and names plates from her own set.
   The picture says how heavy; the line under it says which. Three rounds of
   building this out of CSS circles instead produced something that was
   correct and looked cheap, which is the worse of the two failures. */
function plateArtHTML(plates){
  var n=(plates&&plates.length)||0;
  return '<span class="gr-art gr-bar'+(n===0?0:n===1?1:3)+' pl-gr2"></span>';
}`,
   R`/* disc: its picture, its radius and its thickness, in the units the pictures were made in */
var PB_D={25:[25,.98,.25],20:[20,.90,.225],15:[15,.80,.20],10:[10,.69,.18],5:[5,.56,.15],2.5:[2.5,.45,.125],1.25:[1.25,.37,.11]},
    PB_LB={45:25,35:20,25:15};
function pbDisc(p){return PB_D[APP_UNITS==='imperial'&&PB_LB[p]||p]||PB_D[5];}
function pbImg(n){return 'background-image:url('+liveBase()+'assets/fit/bar/'+n+'.webp)';}
function pbObj(n,cls){return '<span class="brt-o '+(cls||'')+'" style="'+pbImg(n)+'"></span>';}
/* one end of the bar, from the collar out: every disc in the list and nothing that is not in it */
function plateArtHTML(plates){
  var S=2.3,cx=.669,cy=.167,L=plates||[],x=0,l=-1.0,r=.42,t=-.5,b=.5,D=[],i,d,k,ox,oy,h;
  for(i=0;i<L.length;i++){
    d=pbDisc(L[i]);D.push({p:L[i],d:d,x:x});
    l=Math.min(l,cx*x-.70*d[1]);r=Math.max(r,cx*x+.70*d[1]+.2);t=Math.min(t,cy*x-d[1]-.24);b=Math.max(b,cy*x+d[1]+.12);
    x+=d[2]+.10;
  }
  x=Math.max(0,x-.10);r=Math.max(r,cx*x+.50);b=Math.max(b,cy*x+.35);
  k=Math.min(1/(r-l),.8/(b-t),.40);
  ox=.5-k*(l+r)/2;oy=.4-k*(t+b)/2;
  var at=function(X){return 'left:'+((ox+k*(cx*X-S/2))*100).toFixed(2)+'%;top:'+((oy+k*(cy*X-S/2))*125).toFixed(2)+'%;width:'+(k*S*100).toFixed(2)+'%;height:'+(k*S*125).toFixed(2)+'%;';};
  h='<span class="brt" aria-hidden="true"><i class="sh" style="'+at(0)+pbImg('shaft')+'"></i>';
  D.forEach(function(o){h+='<i class="pt" style="'+at(o.x)+pbImg('p'+o.d[0])+'"></i>';});
  h+='<i style="'+at(x)+pbImg('end')+'"></i>';
  D.forEach(function(o){h+='<b style="left:'+((ox+k*(cx*(o.x+o.d[2]*.6)+.04))*100).toFixed(2)+'%;top:'+((oy+k*(cy*o.x-o.d[1]*.985-.03))*125).toFixed(2)+'%">'+nfmt(o.p)+'</b>';});
  return h+'</span>';
}`],
  [R`'<div class="pl">'+'<span class="gr-art gr-stack pl-gr"></span>'+`,
   R`'<div class="pl">'+pbObj('stack','pl-gr')+`],
  [R`'<div class="pl">'+'<span class="gr-art gr-fixed pl-gr"></span>'+`,
   R`'<div class="pl">'+pbObj('bell','pl-gr')+`],
  [R`if(kind==='stack')art='<span class="gr-art gr-stack"></span>';
  else if(kind==='fixed')art='<span class="gr-art gr-fixed"></span>';
  else if(kind==='plate')art='<span class="gr-art gr-plate"></span>';
  else if(kind==='bar'){`,
   R`if(kind==='stack')art=pbObj('stack');
  else if(kind==='fixed')art=pbObj('bell');
  else if(kind==='bar'||kind==='plate'){`],
  [R`  return '<div class="pl">'+plateArtHTML(r.plates)+
    '<div class="pl-x"><div class="pl-m">'+msg+'</div>'+sw`,
   R`  /* while the bar is being loaded by hand the picture and the count are there, on the bar that is filling */
  return '<div class="pl">'+(_rackOpen?'':plateArtHTML(r.plates))+
    '<div class="pl-x">'+(_rackOpen?'':'<div class="pl-m">'+msg+'</div>')+sw`],
  [R`/* WHICH PHOTOGRAPH EACH WEIGHT GETS. The IPF code, as it always was - it is
   simply that the colour is now a picture of rubber instead of a fill. A
   weight the code does not name falls to silver, which says the colour
   carries nothing here rather than inventing one. */
var PLATE_PIC={25:'red',20:'blue',15:'yellow',10:'green',5:'white',2.5:'red',1.25:'silver'};
function rackHTML(){`,
   R`function rackHTML(){`],
  [R`function rackOpen(){_rackOpen=!_rackOpen;plateHint();}`,
   R`/* it opens on what the weight asks for, so the bar being filled is the bar just read about */
function rackOpen(){
  _rackOpen=!_rackOpen;
  var el=document.getElementById('fit-w'),t=el?parseFloat(el.value):NaN,b=bldBar();
  if(_rackOpen)_bld=t>b?plateSplit(t,b).plates:[];
  plateHint();
}`],
  [R`g.className='bld-p bld-ghost pw-'+(PLATE_PIC[p]||'silver');`,
   R`g.className='bld-p bld-ghost';g.style.cssText=bldDisc(p);`],
  [R`var BLD_D={25:74,20:68,15:62,10:56,5:48,2.5:41,1.25:36};`,
   R`var BLD_D={25:62,20:58,15:54,10:50,5:46,2.5:42,1.25:40};
function bldDisc(p){var w=BLD_D[pbDisc(p)[0]];return pbImg('face')+';width:'+w+'px;min-width:'+w+'px;height:'+w+'px;';}`],
  [R`'<button class="bld-c pw-'+(PLATE_PIC[p]||'silver')+'" onclick="bldDrop('+i+')" '+`,
   R`'<button class="bld-c" style="'+pbImg('face')+'" onclick="bldDrop('+i+')" '+`],
  [R`'<button class="bld-p pw-'+(PLATE_PIC[p]||'silver')+'" onpointerdown`,
   R`'<button class="bld-p" style="'+bldDisc(p)+'" onpointerdown`],
  [R`/* THE WEIGHT, ON A GROUND OF ITS OWN. Measured over all six photographs,
   the band the number sat in holds both a blown specular highlight and deep
   shadow, so white scored 1.00:1 on every one of them and dark ink under
   2.1:1 - no ink at all is legible on that rubber, which is what Asaf was
   reading off the screen. At 82% black this pill clears 9.9:1 over even the
   brightest pixel in the set. A text-shadow cannot do this: it softens an
   edge, it does not supply a background. */
.bld-p b,.bld-c b{background:rgba(24,20,17,.82);color:#fff;line-height:1;
  padding:.30em .52em;border-radius:.62em;letter-spacing:-.01em;
  box-shadow:0 1px 2px rgba(0,0,0,.28)}`,
   R`.bld-p b,.bld-c b{color:var(--ink);line-height:1;letter-spacing:-.02em}`],
  [R`.bld-pal{display:flex;flex-wrap:wrap;gap:9px;justify-content:center;margin-top:12px}`,
   R`.bld-pal{display:flex;flex-wrap:wrap;gap:9px;justify-content:center;align-items:center;margin-top:12px}`],
  [R`  /* THE DRAWING, NOT THE RENDER. Everywhere else the bar is a photograph and
     the sentence underneath names the discs; here the picture IS the answer -
     you are choosing plates - so it has to show which ones, in their own
     colours, with their weights on them. */
  /* the same photograph as the screen above it, so the rack a person loads by
     hand and the bar she reads about are one object. The chips underneath
     name every plate she has put on, exactly. */
`,
   R`  /* the drawing the sheet opens with, so what is loaded by hand and what was read about are one object */
`],
  [R`  if(have.indexOf(p)<0){have.push(p);`,
   R`  /* one disc loaded by hand does not say the gym has no others: it made the next weight "cannot be loaded" */
  if(have.length&&have.indexOf(p)<0){have.push(p);`],
  [R`  return raw.u===APP_UNITS?raw.p:null;`,
   R`  if(raw.p.length<4)return null;      /* that is such a list, not a gym */
  return raw.u===APP_UNITS?raw.p:null;`],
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
