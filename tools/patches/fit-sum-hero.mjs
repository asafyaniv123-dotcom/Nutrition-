/* fit-sum-hero: the card at the top of every workout's summary - a porcelain thing in its dish, a planned place for each line,
 * a well for each figure, no line icons (Asaf, 29 Dec). Art: what the app has; the dumbbell is cut by tools/cut-sum-dumbbell.py.
 * Strings: tools/add-keys-fit-end-dist.mjs   Walks: L-s1-tools/app-walks/summary-walk.cjs, start-end-walk.cjs
 * Run: node tools/patches/fit-sum-hero.mjs [file] [--reverse]   (after fit-end-dist.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`function fitHi(entry){`,
   `/* parts: the same thing in pieces - what it is, of what, how much - for a card that gives each its own place */
function fitHi(entry,parts){
  var pr=function(n,w){return parts?{t:_t('שיא חדש'),n:exLabel(n),w:w}:esc(_t('שיא חדש: {name} {w}',{name:exLabel(n),w:w}));};`],
  [`  if(best)return esc(_t('שיא חדש: {name} {w}',{name:exLabel(best.n),w:fmtWeight(best.w)}));`,
   `  if(best)return pr(best.n,fmtWeight(best.w));`],
  [`    return esc(_t('שיא חדש: {name} {w}',{name:exLabel(ex.name),w:k>0?fmtDist(k):fsMeasTxt(fitHold(ex.name)?'h':'r',fsMost(ex.sets))}));`,
   `    return pr(ex.name,k>0?fmtDist(k):fsMeasTxt(fitHold(ex.name)?'h':'r',fsMost(ex.sets)));`],
  [`  /* the card: five slices of the render, the headline and the panel free to grow */
  var stat=function(ic,v,l){return '<div>'+fsIcon(ic)+'<b>'+v+'</b><small>'+l+'</small></div>';};
  h+='<div class="ws-pl"><div class="ws-a"'+bg('a')+'></div><div class="ws-b"'+bg('b')+'><div><small>'+
     dfmt(new Date(entry.date),{weekday:'long',day:'numeric',month:'long'})+'</small>'+(function(t){return t?'<b>'+t+'</b>':'';})(fitHi(entry))+'</div></div><div class="ws-c"'+bg('c')+'></div><div class="ws-d"'+bg('d')+'>'+
     stat('clock',nfmt(entry.duration||0),_t('דקות|סיכום אימון',{n:entry.duration||0}))+
     stat('dumbbell',nfmt(_ne),_t('תרגילים|סיכום אימון',{n:_ne}))+
     stat('sets',nfmt(_ns),_t('סטים',{n:_ns}))+
     (_km>0&&!totalVol?stat('steps',nfmt(toDisplayDist(_km),{maximumFractionDigits:1}),_t('מרחק ({u})',{u:distUnit()})):stat('vol',totalVol>0?nfmt(volDisp(totalVol)):'&ndash;',_t('נפח ({u})',{u:weightUnit()})))+
     '</div><div class="ws-e"'+bg('e')+'></div></div>';
`,
   `  h+=fsHeroHTML(entry,totalVol,_km,_ne,_ns);
`],
  [`/* metres walked, run or ridden in a workout */`,
   `/* ── THE CARD AT THE TOP (29 Dec) ──
   Asaf: the small writing under the dumbbell looked as if nobody had planned for it, and the line-drawn shoe was not this
   app's kind of drawing. So: one of the app's own porcelain things in its dish, and beside it a place for the date, for what
   was good, and for its number; under them a well for each figure, and no line icons. */
function fsHeroArt(e,vol,km){
  var A=liveBase()+'assets/',N=(e.exercises||[]).filter(function(x){return (x.sets||[]).length;}).map(function(x){return x.name;}),
      im=function(c,u){return '<img class="'+c+'" src="'+A+u+'.webp" alt="">';},ms,front;
  if(vol>0)return im('d','fit/sum/dumbbell');
  if(km>0&&N.some(function(n){return /ריצ/.test(n);}))return im('f','fit/trd-run');   // i18n-exempt: the library's own ids
  if(km>0&&N.some(function(n){return /הליכ/.test(n);}))return im('f','fit/trd-walkh');   // i18n-exempt: the library's own ids
  ms=fitMuscles({exercises:N.map(function(n){return {name:n};})}).map(function(m){return MU_ART[m];}).filter(function(x){return x&&x!=='cardio';});
  if(!ms.length)return im('d','fit/sum/dumbbell');
  front=ms.filter(function(x){return MU_FRONT.indexOf(x)>=0;}).length*2>=ms.length;
  return '<span class="b">'+im('',front?'body/body-front':'body/body-back')+ms.filter(function(x){return (MU_FRONT.indexOf(x)>=0)===front;}).map(function(x){return im('l','body/'+x);}).join('')+'</span>';
}
function fsWells(L){return '<div class="wsh-st">'+L.map(function(x){return '<div><b>'+x[0]+'</b><small>'+x[1]+'</small></div>';}).join('')+'</div>';}
function fsHeroHTML(e,vol,km,ne,ns){
  var p=fitHi(e,1),d=e.duration||0,L=[[nfmt(d),_t('דקות|סיכום אימון',{n:d})]],r=0,s=0;
  (e.exercises||[]).forEach(function(x){(x.sets||[]).forEach(function(y){if(y.reps>0){if(fitHold(x.name))s+=y.reps;else r+=y.reps;}});});
  L.push([nfmt(ne),_t('תרגילים|סיכום אימון',{n:ne})],[nfmt(ns),_t('סטים',{n:ns})]);
  if(vol>0)L.push([nfmt(volDisp(vol)),_t('נפח ({u})',{u:weightUnit()})]);
  else if(r>0)L.push([nfmt(r),_t('חזרות',{n:r})]);
  else if(s>0)L.push([wtFace(s),_t('זמן')]);
  return '<div class="ws-s wsh"><div class="wsh-t"><div class="wsh-a" style="background-image:url('+liveBase()+'assets/fit/sum/dish.webp)">'+fsHeroArt(e,vol,km)+'</div><div class="wsh-w"><small>'+
    dfmt(new Date(e.date),{weekday:'long',day:'numeric',month:'long'})+'</small>'+(p.t?'<span class="ws-pr">'+esc(p.t)+'</span><b>'+esc(p.n)+'</b><em>'+esc(p.w)+'</em>':'<b>'+(p||esc(e.name))+'</b>')+'</div></div>'+fsWells(L)+'</div>';
}
/* metres walked, run or ridden in a workout */`],
  [`hi=at>=0&&!e.timer&&!short?fitHi(e):'';`,
   `hi=at>=0&&!e.timer&&!short?fitHi(e,1):'';hi=hi.t||hi;`],
  [`(hi?'<small class="hi">'+hi+'</small>':'')`,
   `(hi?'<span class="ws-pr">'+hi+'</span>':'')`],
  [`.wse-w{flex:1;min-width:0;text-align:center}
.wse-w small{display:block;font-size:14px;line-height:1.3;color:var(--nu-muted);overflow-wrap:anywhere}
.wse-w .hi{color:#7a4e14;font-weight:700;font-size:13.5px}
.wse-n{display:flex;align-items:center;justify-content:center;gap:9px;margin:3px 0}
`,
   `.wse-w{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;text-align:start}
.wse-w small{font-size:14px;line-height:1.3;color:var(--nu-muted);overflow-wrap:anywhere}
.wse-w .ws-pr{font-size:12.5px;padding:2px 10px;margin-top:5px}
.wse-n{display:flex;align-items:center;gap:10px;min-height:42px}
`],
  [`.wsm .wse-ed{display:flex;align-items:center;gap:9px;min-height:44px;padding:0 6px}`,
   `.wsm .wse-ed{display:flex;align-items:center;gap:11px;min-height:44px;padding:0}`],
  [`.wse-w .cap{margin-top:-5px;font-weight:700}`,
   `.wse-w .cap{margin-top:-4px;font-weight:700}`],
  [`.wse-top{display:flex;align-items:center;gap:10px}`,
   `.wse-top{display:flex;align-items:center;gap:16px}`],
  [`,stat=function(ic,v,l){return '<div>'+fsIcon(ic)+'<b>'+v+'</b><small>'+l+'</small></div>';},
      min=short`,
   `,stat=function(ic,v,l){return '<div><b>'+v+'</b><small>'+l+'</small></div>';},
      min=short`],
  [`'<div class="ws-in ws-d">'+h+'</div>'`,
   `'<div class="wsh-st">'+h+'</div>'`],
  [`esc(trdSp(m/1000/(secs/3600))),esc(_t('מהירות ממוצעת'))`,
   `esc(trdV(m/1000/(secs/3600))),_t('מהירות, {u}',{u:esc(speedUnit())})`],
  [`.wse .ws-d{display:flex;margin-top:11px;padding:9px 4px 8px}
.wse .ws-d>div{margin:0;flex:1 1 auto}
`,
   `/* (its figures: .wsh-st) */
`],
  [`.ws-a{padding-top:27.39%}
.ws-b{padding:0 9%;min-height:38px;margin-top:-1px;text-align:center}
.ws-b>div{position:relative;top:-9px}
.ws-b small{display:block;font-family:var(--ws-ser);font-size:14px;color:var(--nu-muted);line-height:1.3}
.ws-b b{display:block;font-family:var(--ws-ser);font-weight:500;font-size:23px;line-height:1.2;text-wrap:balance;overflow-wrap:anywhere}
.ws-c{padding-top:11.37%;margin-top:-1px}
.ws-pl>.ws-d{display:flex;padding:0 9.6%;margin-top:-1px;min-height:27px}
.ws-d>div{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;text-align:center;margin:-14px 0 -10px;padding:0 4px}
`,
   `.wsm .wsh{margin-top:12px;padding:16px 14px 14px}
.wsh-t{display:flex;align-items:center;gap:14px}
.wsh-a{position:relative;flex:none;width:122px;height:122px;background:center/100% 100% no-repeat}
.wsh-a>*{position:absolute;filter:drop-shadow(2px 5px 5px rgba(120,100,76,.38))}
.wsh-a .d{left:19px;top:38px;width:84px}
.wsh-a .f{left:50%;top:17px;height:86px;transform:translateX(-50%)}
.wsh-a .b{left:12px;top:12px;width:98px;height:98px;border-radius:50%;overflow:hidden;filter:none}
.wsh-a .b img{position:absolute;left:50%;top:7px;height:218px;transform:translateX(-50%)}
.wsh-a .b .l{filter:saturate(1.7) contrast(1.08)}
.wsh-w{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:5px;text-align:start}
.wsh-w small{font-size:14px;line-height:1.3;color:var(--nu-muted)}
.wsh-w .ws-pr{font-size:13px;padding:3px 11px;margin:2px 0}
.wsh-w b{font-size:18px;font-weight:800;line-height:1.25;overflow-wrap:anywhere}
.wsh-w em{font-style:normal;font-family:var(--ws-ser);font-size:29px;line-height:1.1}
.wsh-st{display:flex;gap:8px;margin-top:14px}
.wsh-st>div{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:9px 3px;text-align:center;border-radius:15px;box-shadow:inset 2px 3px 6px var(--nu-shade),inset -2px -2px 6px var(--nu-lit)}
.wsh-st b{font-family:var(--ws-ser);font-weight:500;font-size:21px;line-height:1.1}
.wsh-st small{max-width:100%;font-size:12px;font-weight:700;line-height:1.2;color:var(--nu-muted);overflow-wrap:anywhere}
.wse .wsh-st{margin-top:11px}
`],
  [`.ws-d b{font-family:var(--ws-ser);font-weight:500;font-size:18px;line-height:1.15;overflow-wrap:anywhere}
.ws-d small{font-size:11.5px;font-weight:700;color:var(--nu-muted);line-height:1.2;overflow-wrap:anywhere}
.ws-e{padding-top:13.41%;margin-top:-1px}
`,
   `/* (the card at the top: .wsh) */
`],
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
