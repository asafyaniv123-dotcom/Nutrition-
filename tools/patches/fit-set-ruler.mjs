/* fit-set-ruler: screen 5 of the fitness pass - the strength set and its rest (1 Dec; Asaf approved the third
 * comp, .impeccable/mocks/decision/set-comp3.png). Sized for a phone on the bench: the set is read at arm's
 * length, the rest from two metres.
 *  - the demo is a square beside the name, with "set n of m" under the name;
 *  - weight has no plus and minus: "someone lifting 80 kg would have to press plus so many times". A ruler
 *    under the number is dragged sideways and stops on a real plate step (2.5 kg / 5 lb); the number is
 *    still an input, so a tap types it, and it still opens on last time / the advice (exPrefill);
 *  - the 1-10 effort wheel is always on the screen, titled "how hard was it?", above the sets table - it
 *    used to hide behind ⋯ for anyone who had not rated a set yet, which is how a comp lost it;
 *  - the plate helper is one line; the drawing of the bar stays in ⋯ "הרכבת המשקל";
 *  - rest: "rest" and the time very large in ink, a soft amber halo only, a thin channel instead of the
 *    ring, then the next set with last time, then +15 and skip. Amber is an accent, never the screen.
 * Run: node tools/patches/fit-set-ruler.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  // the head: name column beside a square demo
  [`  if(le&&EX_DEMO[exDemoId(le)])
    h+='<div class="fw2-fig"><video src="'+stVidSrc(le)+'" muted loop playsinline autoplay preload="metadata" aria-hidden="true"></video></div>';
  var lbl=ssLabel(ci);
  h+='<div class="fw2-nm"><div class="fw2-nmx"><div class="fx-exname">'+esc(exLabel(ex.name))+'</div>';`,
   `  var _fig=(le&&EX_DEMO[exDemoId(le)])?'<div class="fw2-fig"><video src="'+stVidSrc(le)+'" muted loop playsinline autoplay preload="metadata" aria-hidden="true"></video></div>':'';
  var lbl=ssLabel(ci);
  h+='<div class="fw2-hd"><div class="fw2-nm"><div class="fw2-nmx"><div class="fx-exname">'+esc(exLabel(ex.name))+'</div>';
  if(!isCardioEx(ex.name)){var _sn=ex.sets.length+1;
    h+='<div class="fw2-of2">'+esc(_t('סט {n} מתוך {total}',{n:_sn,total:Math.max(+ex.targetSets||1,_sn)}))+'</div>';}`],
  [`  h+='</div><button class="fw2-more" onclick="fw2Menu()" aria-label="'+esc(_t('עוד|תפריט'))+'">&#8943;</button></div>';
`, `  h+='</div><button class="fw2-more" onclick="fw2Menu()" aria-label="'+esc(_t('עוד|תפריט'))+'">&#8943;</button></div>';
  h+=_fig+'</div>';
`],
  // the table is held and written under the effort wheel
  [`  h+='<div class="fw-now fw2-sets">'+exSetCardsHTML(ex,curPR)+exPrevHTML(ex,curPR,true);
  var _wu=ex.warm||[];
  for(var wi=0;wi<_wu.length;wi++){
    h+='<div class="fw-set fw-warm">';
    h+='<div class="fw-set-i">'+_t('חימום')+'</div>';
    h+='<div class="fw-set-v">'+fmtWeight(_wu[wi].weight)+' &times; '+nfmt(_wu[wi].reps)+'</div>';
    h+='<button onclick="removeWarm('+wi+')" style="background:none;border:none;cursor:pointer;color:var(--terra-700);font-size:13px;padding:2px">&times;</button>';
    h+='</div>';
  }
  if(isCardioEx(ex.name)){
    h+=cardioAddHTML(ex);`,
   `  h+='<div class="fw-now fw2-sets">';var _tb=exSetCardsHTML(ex,curPR)+exPrevHTML(ex,curPR,true);
  var _wu=ex.warm||[];
  for(var wi=0;wi<_wu.length;wi++){
    _tb+='<div class="fw-set fw-warm">';
    _tb+='<div class="fw-set-i">'+_t('חימום')+'</div>';
    _tb+='<div class="fw-set-v">'+fmtWeight(_wu[wi].weight)+' &times; '+nfmt(_wu[wi].reps)+'</div>';
    _tb+='<button onclick="removeWarm('+wi+')" style="background:none;border:none;cursor:pointer;color:var(--terra-700);font-size:13px;padding:2px">&times;</button>';
    _tb+='</div>';
  }
  if(isCardioEx(ex.name)){
    h+=_tb+cardioAddHTML(ex);`],
  // weight: a box with a ruler, not a label (a label would hand every drag on the ruler to the input)
  [`    h+='<label class="fx-in"><span class="fw-fl">'+_t('משקל')+' ('+weightUnit()+')'+'</span><input id="fit-w" class="fx-inn" type="number" inputmode="decimal" step="0.5" placeholder="&ndash;" value="'+esc(_boxW)+'" oninput="fitTyped();plateHint()">'+(_adv?'<span class="fw2-adv">'+esc(_adv)+'</span>':'')+'</label>';`,
   `    h+='<div class="fx-in fw2-wt"><span class="fw-fl">'+_t('משקל')+' ('+weightUnit()+')'+'</span><input id="fit-w" class="fx-inn" type="number" inputmode="decimal" step="0.5" placeholder="&ndash;" value="'+esc(_boxW)+'" oninput="fitTyped();plateHint();wrSync()">'+(_adv?'<span class="fw2-adv">'+esc(_adv)+'</span>':'')+wrHTML()+'</div>';`],
  // effort: always there
  [`    /* effort is hers to switch on, from ⋯ - on for anyone who has been rating sets */
    if(fw2Rpe()){
      var _sc=effortScale();
      h+='<div class="fw-effort fw2-eff"><button onclick="toggleEffort()" class="fw-fl fw-fl-b">'+(_sc==='rir'?'RIR':'RPE')+'</button>';
      h+=effortWheelHTML('fit');   // i18n-exempt: a stored key
      h+='</div>';
    }
`, `    /* effort is always on the set (Asaf, 1 Dec: the 1-10 wheel is part of logging a set); the scale
       switch stays beside its title */
    var _sc=effortScale();
    h+='<div class="fw-effort fw2-eff"><div class="fw2-effh"><span>'+esc(_t('כמה קשה היה?'))+'</span><button onclick="toggleEffort()" class="fw-fl fw-fl-b">'+(_sc==='rir'?'RIR':'RPE')+'</button></div>';
    h+=effortWheelHTML('fit');   // i18n-exempt: a stored key
    h+='</div>'+_tb;
`],
  [`  if(!isCardioEx(ex.name))R.push([_t('דירוג מאמץ אחרי כל סט'),fw2Rpe()?_t('פועל|מצב'):_t('כבוי'),'fw2RpeToggle()']);
`, `  /* effort is no longer a switch here: its wheel is always on the set */
`],
  [`  effortWheelSync();restWheelSync();   // offsetTop is nothing until the node is in the document
  plateHint();   // the boxes open prefilled, so the line has something to say already`,
   `  effortWheelSync();restWheelSync();wrSync();   // offsetTop is nothing until the node is in the document
  plateHint();   // the boxes open prefilled, so the line has something to say already`],
  // the ruler itself, beside the rest of the set screen's helpers
  [`var _fw2P='',_fw2Pi=-1;
`, `var _fw2P='',_fw2Pi=-1;
/* ── THE WEIGHT RULER (screen 5, 1 Dec) ──
   Asaf: pressing plus to reach 80 kg is exhausting. So the number has a ruler under it, dragged
   sideways, stopping on a real plate step - 2.5 kg, or 5 lb - and one swipe goes from 30 to 80. The
   number stays an input, so a tap types it. Values are in the reader's unit, the unit the box holds;
   its labels are read by a person (nfmt), its data-v and positions by a machine (never formatted). */
var _wrLock=0;
function wrHTML(){
  var imp=APP_UNITS==='imperial',st=imp?5:2.5,n=imp?140:128,i,h='<div class="wr"><div class="wr-sc" onscroll="wrScroll(this)"><i class="wr-pad"></i>';
  for(i=0;i<=n;i++)
    h+='<i class="wr-t'+(i%2?'':' mj')+'" data-v="'+(i*st)+'">'+(i%2?'':'<b>'+nfmt(i*st)+'</b>')+'</i>';
  return h+'<i class="wr-pad"></i></div><i class="wr-c"></i></div>';
}
function wrAt(sc){
  var T=sc.getElementsByClassName('wr-t');if(!T.length)return null;
  var tw=T[0].offsetWidth,i=Math.round((sc.scrollLeft+sc.clientWidth/2-T[0].offsetLeft-tw/2)/tw);
  return T[Math.max(0,Math.min(T.length-1,i))];
}
function wrScroll(sc){
  if(_wrLock>Date.now())return;
  var t=wrAt(sc),el=document.getElementById('fit-w');if(!t||!el)return;
  var v=+t.getAttribute('data-v');
  if(parseFloat(el.value)===v)return;
  el.value=String(v);fitTyped();plateHint();
}
function wrSync(){
  var el=document.getElementById('fit-w'),sc=document.querySelector('.fw2 .wr-sc');if(!el||!sc)return;
  var T=sc.getElementsByClassName('wr-t');if(!T.length)return;
  var st=APP_UNITS==='imperial'?5:2.5,v=parseFloat(el.value),i=isFinite(v)?Math.round(v/st):0,tw=T[0].offsetWidth;
  i=Math.max(0,Math.min(T.length-1,i));
  _wrLock=Date.now()+300;
  sc.scrollLeft=T[0].offsetLeft+i*tw+tw/2-sc.clientWidth/2;
}
`],
  // rest: a thin channel under the time
  [`    '<span class="fw-rest-n" id="fw-rest-n"></span></div>'+`,
   `    '<span class="fw-rest-n" id="fw-rest-n"></span></div>'+
    '<div class="fwr2-only fwr2-ch"><i id="fw-rest-b"></i></div>'+`],
  [`  if(_rg)_rg.style.strokeDashoffset=String(452.4*(1-Math.min(1,left/_tt)));`,
   `  if(_rg)_rg.style.strokeDashoffset=String(452.4*(1-Math.min(1,left/_tt)));
  var _rb=document.getElementById('fw-rest-b');if(_rb)_rb.style.width=(100*Math.min(1,left/_tt)).toFixed(1)+'%';`],
  // the CSS
  [`.fwr2-nx b{display:block;font-size:15px;color:var(--ink)}
`, `.fwr2-nx b{display:block;font-size:15px;color:var(--ink)}
/* ── screen 5, the set and its rest (1 Dec, set-comp3) ── */
.fw2-hd{display:flex;gap:14px;align-items:stretch;margin:2px 0 12px}
.fw2-hd .fw2-nm{flex:1;min-width:0;flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:8px;margin:4px 2px 0}
.fw2-hd .fx-exname{font-size:clamp(24px,7.4vw,31px);line-height:1.1}
.fw2-hd .fw2-fig{flex:none;width:min(44%,200px);height:auto;aspect-ratio:1/1}
.fw2-hd .fw2-more{margin-top:auto}
.fw2-of2{display:inline-block;margin-top:6px;font-size:14px;font-weight:800;color:var(--ink);padding:5px 12px;border-radius:12px;background:var(--card);box-shadow:-3px -3px 7px var(--nu-lit),3px 4px 8px var(--nu-shade-soft)}
.fw2 .fw2-in{grid-template-columns:1.55fr 1fr}
.fw2 .fw2-in .fx-inn{font-size:34px;padding:2px 0 0}
.fw2-wt{cursor:default;min-width:0}
.wr{position:relative;direction:ltr;margin:6px 0 0;height:42px;border-radius:12px;background:var(--nu-ground);box-shadow:inset 2px 3px 6px var(--nu-shade-soft),inset -2px -2px 5px var(--nu-lit);overflow:hidden}
.wr-sc{height:100%;display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scrollbar-width:none;touch-action:pan-x;
  -webkit-mask:linear-gradient(90deg,transparent,#000 24%,#000 76%,transparent);mask:linear-gradient(90deg,transparent,#000 24%,#000 76%,transparent)}
.wr-sc::-webkit-scrollbar{display:none}
.wr-pad{flex:none;width:50%}
.wr-t{flex:none;width:14px;height:100%;position:relative;scroll-snap-align:center;font-style:normal}
.wr-t::before{content:'';position:absolute;left:50%;bottom:6px;width:1.5px;height:8px;margin-left:-.75px;border-radius:1px;background:var(--muted);opacity:.5}
.wr-t.mj::before{height:14px;opacity:.85}
.wr-t b{position:absolute;left:50%;top:4px;transform:translateX(-50%);font-size:10.5px;font-weight:700;color:var(--muted);white-space:nowrap}
.wr-c{position:absolute;left:50%;top:7px;bottom:4px;width:2px;margin-left:-1px;border-radius:2px;background:#e9a63c;box-shadow:0 0 5px rgba(233,166,60,.45);pointer-events:none}
.fw2 .ew{height:116px}.fw2 .ew-slot{top:40px}.fw2 .ew-pad{height:40px}
.fw2-effh{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:0 4px 4px;font-size:14px;font-weight:800;color:var(--ink)}
.fw2-pl .pl{flex-direction:row;align-items:center;gap:10px;padding:10px 12px}
.fw2-pl .pl-gr,.fw2-pl .pl-gr2{display:none}
.fw2-pl .pl-m{font-size:13px;color:var(--ink);display:flex;align-items:center;gap:9px}
.fw2-pl .pl-m::before{content:'';flex:none;width:24px;height:24px;border-radius:50%;
  background:radial-gradient(circle,var(--nu-ground) 0 3px,var(--muted) 3.5px 4.5px,var(--card) 5px 10px,var(--nu-ground) 10.5px);
  box-shadow:-2px -2px 4px var(--nu-lit),2px 3px 5px var(--nu-shade-soft)}
.fwr2 .fwr2-t{order:1;font-size:clamp(30px,9vw,40px);font-weight:800;color:var(--ink)}
.fwr2 .fwr2-ring{order:2;width:auto;height:auto}
.fwr2 .fwr2-ring svg{display:none}
.fwr2 .fw-rest-n{font-size:min(30vw,17dvh,132px);line-height:1;color:var(--ink);text-shadow:0 0 16px rgba(233,166,60,.32)}
.fwr2-ch{order:3;width:min(76vw,300px);height:5px;border-radius:5px;overflow:hidden;background:var(--nu-ground);box-shadow:inset 1px 2px 3px var(--nu-shade-soft),inset -1px -1px 2px var(--nu-lit)}
.fwr2-ch i{display:block;height:100%;width:100%;border-radius:5px;background:#e9a63c;transition:width .25s linear}
.fwr2 .fwr2-nx{order:4;max-width:360px;padding:14px;gap:14px}
.fwr2 .fwr2-th{width:min(26vw,104px);height:min(26vw,104px);border-radius:16px}
.fwr2 .fwr2-nx b{font-size:21px}
.fwr2 .fwr2-nx small{font-size:14px}
.fwr2 .fwr2-b{order:5;max-width:360px}
.fwr2 .fw-rest-x{font-size:17px;padding:16px}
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
