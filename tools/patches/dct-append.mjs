// node tools/patches/dct-append.mjs [--reverse] - dictation ADDS, it never replaces (Asaf, 25 Dec, סיום יום 'לזכור'):
//   on the phone every new sentence wiped the one before and words arrived glued ('ישבנובסארבקס ודיברנושם').
//   Cause: the field was written as base + the LATEST transcript, and iOS begins a new transcript after a pause;
//   and a 4 s silence timer ended the listening. Now:
//   - every settled piece is appended to whatever the field holds at that moment (typed before or during), with a space;
//   - the words being heard are shown apart, in a strip under the field; only settled words enter it
//     (settled = the recogniser says final, a 1.2 s pause, or a new transcript beginning);
//   - listening goes on until the microphone is pressed again; a recogniser that ends by itself is started again;
//   - the button keeps its own place: the field gets padding on the button's side so no line (and no iOS inline
//     prediction) runs under it; and 'לזכור' has the microphone beside 'הוסף', outside the box.
//   The old block is kept in dct-append.orig.txt; --reverse restores it byte for byte.
import fs from 'node:fs';
const F = 'dev/index.html', REV = process.argv.includes('--reverse');
const ORIG = 'tools/patches/dct-append.orig.txt';
let t = fs.readFileSync(F, 'utf8');
if (t.includes('\r\n')) throw new Error('dev/index.html is CRLF - convert to LF first');

const A = "/* silence ends it: 4 s after the last words, 8 s if nothing was said at all */\n";
const B = "(function(){\n  var go=function(){\n    try{new MutationObserver(function(){if(!_dctT)";

const NEW = `/* ── IT ADDS, IT NEVER REPLACES (25 Dec, Asaf) ──
   Every piece that is settled goes to the END of what the field holds at that moment - typed before, typed
   while listening, said earlier - with a space between pieces. The words still being heard are shown apart,
   in a strip under the field, and change as they are revised; only settled words enter the field. Settled
   means: the recogniser calls them final, she paused for 1.2 s, or a new transcript began.
   It listens until the microphone is pressed again. iOS ends a recognition after a pause (and begins its
   transcript again from nothing - which is what used to wipe the sentence before), so an end that she did
   not ask for starts it again.
   Why: on the phone each new sentence replaced the one before and words arrived glued ('ישבנובסארבקס'). */
var DCT_NOSP=/^(ja|zh)/i;   // written without spaces between words: no space is added there
function dctGlue(a,b){
  if(!a||/\\s$/.test(a)||DCT_NOSP.test(APP_LOCALE)||/^[\\s.,!?;:\\u060c\\u061f\\u3002\\u3001\\uff01\\uff1f)\\]]/.test(b))return a+b;
  return a+' '+b;
}
function dctWords(x){return String(x||'').trim().split(/\\s+/).filter(Boolean);}
/* the part of this transcript that is not in the field yet. Earlier words may be revised a little after they
   went in (a letter, a mark), so when the start no longer matches exactly, the count of words decides */
function dctRest(s,txt){
  if(!s.cm)return txt;
  if(txt.indexOf(s.cm)===0||DCT_NOSP.test(APP_LOCALE))return txt.slice(s.cm.length);
  return dctWords(txt).slice(dctWords(s.cm).length).join(' ');
}
function dctCommit(s){
  var rest=dctRest(s,s.cur||'').trim(),ta=s.ta,n;
  s.cm=s.cur||'';
  dctShow(s,'');
  if(!rest||s.drop)return;
  /* the field was drawn again while listening: the same id is the same field */
  if(!ta.isConnected&&ta.id&&(n=document.getElementById(ta.id)))ta=s.ta=n;
  if(!ta.isConnected)return;
  ta.value=dctGlue(ta.value,rest);
  ta.dispatchEvent(new Event('input',{bubbles:true}));
  ta.scrollTop=ta.scrollHeight;
}
function dctHear(s,txt,fin){
  if(s.done)return;
  txt=String(txt||'');
  /* a transcript that no longer begins the way the last one did, and is shorter, is a new one: the last one goes in first */
  var p=s.cur||'',k=Math.min(6,p.length);
  if(k&&txt.slice(0,k)!==p.slice(0,k)&&txt.length<p.length){dctCommit(s);s.cm='';}
  s.cur=txt;s.said=1;
  clearTimeout(s.q);
  if(fin){dctCommit(s);return;}
  dctShow(s,dctRest(s,txt).trim());
  s.q=setTimeout(function(){if(!s.done)dctCommit(s);},1200);
}
/* the strip under the field: 'listening' while nothing is heard, the words being heard otherwise */
function dctShow(s,w){
  var L=s.live,ta=s.ta;
  if(!L){
    if(s.done||!ta.isConnected)return;
    L=s.live=document.createElement('div');L.className='dct-live';L.setAttribute('aria-live','polite');
    (s.btn.isConnected?s.btn:ta).insertAdjacentElement('afterend',L);
  }
  if(s.done){L.remove();s.live=null;return;}
  L.innerHTML=w?'<span>'+esc(w)+'</span>':'<b>'+esc(_t('מקשיב'))+'<i></i><i></i><i></i></b>';
  L.style.top=(ta.offsetTop+ta.offsetHeight+6)+'px';
  L.style.left=ta.offsetLeft+'px';L.style.width=ta.offsetWidth+'px';
  L.firstChild.scrollLeft=1e6;
}
function dctDone(s){
  if(s.done)return;
  if(!s.drop)dctCommit(s);
  s.done=true;clearTimeout(s.t);clearTimeout(s.q);
  (s.h||[]).forEach(function(h){try{h.remove();}catch(e){}});
  if(s.live){s.live.remove();s.live=null;}
  if(_dct===s)_dct=null;
  dctPaint();
  try{s.ta.dispatchEvent(new Event('change',{bubbles:true}));}catch(e){}
}
function dctFail(s,denied){
  dctDone(s);
  if(denied)showToast(_t('אין גישה למיקרופון. אפשר לאשר אותה בהגדרות.'));
  else showToast(_t('זיהוי הדיבור לא זמין כרגע.'));
}
/* an end she did not ask for: settle what was heard and listen again. Five ends in ten seconds with nothing
   said is a recogniser that cannot listen, not a pause - then it stops */
function dctAgain(s,go){
  dctCommit(s);s.cm='';s.cur='';
  var now=Date.now();
  s.ends=(s.ends||[]).filter(function(x){return now-x<10000;});s.ends.push(now);
  if(s.ends.length>=5&&!s.said){dctDone(s);return;}
  if(s.ends.length>=5)s.said=0;
  setTimeout(function(){if(_dct!==s||s.done)return;try{go();}catch(e){dctDone(s);}},150);
}
function dctStart(b){
  var ta=b._ta,P=dctNative(),W=dctWeb(),s,R;
  s={ta:ta,btn:b,cm:'',cur:'',h:[]};
  _dct=s;dctPaint();dctShow(s,'');
  if(P){
    /* the shell's injected plugin hands back { remove } from addListener, a registered one a promise of it: take either
       (20 Dec: .then on the plain object threw before start, so the iPhone app never asked and never listened).
       From the 25 Dec shell each result also carries its words (segs); joined with spaces they cannot arrive glued */
    var go=function(){P.start({locale:APP_LOCALE}).catch(function(e){dctFail(s,/denied/i.test(String(e&&(e.code||e.message))));});};
    try{
      Promise.resolve(P.addListener('result',function(d){
        var x=(d&&d.text)||'';
        /* only where the text has fewer words than the recogniser heard - glued - so its punctuation is kept otherwise */
        if(d&&Array.isArray(d.segs)&&d.segs.length>dctWords(x).length&&!DCT_NOSP.test(APP_LOCALE))
          x=d.segs.join(' ').replace(/\\s+([.,!?;:\\u060c\\u061f])/g,'$1');
        dctHear(s,x,false);
      })).then(function(h){s.h.push(h);if(s.done)h.remove();});
      Promise.resolve(P.addListener('end',function(){if(_dct===s)dctAgain(s,go);else dctDone(s);})).then(function(h){s.h.push(h);if(s.done)h.remove();});
      go();
    }catch(e){dctFail(s,false);}
    return;
  }
  try{
    R=new W();s.rec=R;
    R.lang=APP_LOCALE;R.interimResults=true;R.continuous=true;
    R.onresult=function(e){
      var t=[],fin=true,i;
      for(i=0;i<e.results.length;i++){t.push(e.results[i][0].transcript.trim());if(!e.results[i].isFinal)fin=false;}
      dctHear(s,t.filter(Boolean).join(DCT_NOSP.test(APP_LOCALE)?'':' '),fin);
    };
    R.onerror=function(e){var x=e&&e.error;if(x==='not-allowed'||x==='service-not-allowed')dctFail(s,true);else if(x!=='no-speech'&&x!=='aborted')dctFail(s,false);};
    R.onend=function(){if(_dct===s)dctAgain(s,function(){R.start();});else dctDone(s);};
    R.start();
  }catch(e){dctFail(s,false);}
}
/* Stopping is not the end: the recogniser hands over its last, punctuated words a moment after it is
   told to stop. So the button goes quiet at once, and the session keeps taking words until it ends. */
function dctStop(){
  var s=_dct,P;
  if(!s)return;
  _dct=null;dctPaint();clearTimeout(s.t);
  if(s.rec){try{s.rec.stop();}catch(e){dctDone(s);}}
  else{P=dctNative();if(P)P.stop().catch(function(){});}
  s.t=setTimeout(function(){dctDone(s);},1500);
}
/* 'הוסף' while listening: what is heard goes in now, and nothing heard after it lands in the next moment */
function dctFlush(id){
  var s=_dct;
  if(!s||s.ta.id!==id)return;
  dctCommit(s);s.drop=true;dctStop();
}
`;

const edits = [
  // the button keeps its own place: padding on its side, never over a line; a button placed by the screen itself stays where it is
  ["  if(!ta.offsetWidth||!ta.offsetHeight||ta.offsetParent!==b.offsetParent&&b.offsetParent){b.style.display='none';return;}\n  b.style.display='';\n  s=ta.offsetHeight<96;b.classList.toggle('s',s);\n  w=s?38:46;h=s?8:12;\n",
   "  if(b.classList.contains('dct-in'))return;\n  if(!ta.offsetWidth||!ta.offsetHeight||ta.offsetParent!==b.offsetParent&&b.offsetParent){b.style.display='none';return;}\n  b.style.display='';\n  s=ta.offsetHeight<96;b.classList.toggle('s',s);\n  w=s?38:46;h=s?8:12;\n  /* 25 Dec: the lines break before the button, so it never covers the end of one (or the keyboard's inline suggestion) */\n  if(ta._dctPad==null)ta._dctPad=parseFloat(getComputedStyle(ta).paddingInlineEnd)||0;\n  ta.style.paddingInlineEnd=Math.max(ta._dctPad,w+h+8)+'px';\n"],
  ["    if(ta._dct||ta.readOnly||ta.disabled||ta.hasAttribute('data-nomic'))continue;\n",
   "    if(ta._dct||ta.readOnly||ta.disabled||ta.hasAttribute('data-nomic'))continue;\n    /* a field whose screen drew its microphone itself, beside it (data-dct names the button) */\n    if(ta.getAttribute('data-dct')){b=document.getElementById(ta.getAttribute('data-dct'));if(b){b._ta=ta;ta._dct=b;b.setAttribute('aria-label',_t('לדבר במקום לכתוב'));b.onclick=function(e){e.preventDefault();dctToggle(this);};}continue;}\n"],
  // 'listening' moved to the strip under the field: the bubble inside the field covered words
  ["    B[i].setAttribute('aria-label',on?_t('לעצור את ההקלטה'):_t('לדבר במקום לכתוב'));\n    y=B[i].querySelector('.dct-say');\n    if(on&&!y)B[i].insertAdjacentHTML('beforeend','<span class=\"dct-say\">'+esc(_t('מקשיב'))+'<i></i><i></i><i></i></span>');\n    if(!on&&y)y.remove();\n",
   "    B[i].setAttribute('aria-label',on?_t('לעצור את ההקלטה'):_t('לדבר במקום לכתוב'));\n"],
  // CSS: the strip, and a microphone that sits in the row instead of over the field
  ["@keyframes dctb{0%,100%{opacity:.35}50%{opacity:1}}\n",
   "@keyframes dctb{0%,100%{opacity:.35}50%{opacity:1}}\n.dct.dct-in{position:relative;flex:0 0 auto;align-self:flex-end;width:45px;height:45px}\n.dct-live{position:absolute;z-index:3;box-sizing:border-box;padding:7px 12px;border-radius:12px;background:var(--nu-ground,#e9e7e3);box-shadow:3px 4px 10px var(--nu-shade,rgba(176,168,156,.44));font-size:13.5px;line-height:1.4;color:var(--nu-muted,#6d675e);pointer-events:none;overflow:hidden}\n.dct-live span{display:block;white-space:nowrap;overflow:hidden;direction:inherit;unicode-bidi:plaintext;text-overflow:ellipsis;font-style:italic}\n.dct-live b{font-weight:700;color:#7a4e14}\n.dct-live i{display:inline-block;width:4px;height:4px;border-radius:50%;background:#f0a92e;margin-inline-start:4px;vertical-align:middle;box-shadow:0 0 5px rgba(240,169,46,.7);animation:dctb 1.2s ease-in-out infinite}\n.dct-live i:nth-child(2){animation-delay:.2s}.dct-live i:nth-child(3){animation-delay:.4s}\n@media (prefers-reduced-motion:reduce){.dct-live i{animation:none}}\n"],
  // 'לזכור': the microphone beside 'הוסף', outside the box
  ["      ' placeholder=\"'+_t('משהו קטן שקרה…')+'\" oninput=\"rfmGrow(this)\"'+\n",
   "      ' placeholder=\"'+_t('משהו קטן שקרה…')+'\" oninput=\"rfmGrow(this)\"'+(dctCan()?' data-dct=\"rfm-mic\"':'')+\n"],
  ["      '<button class=\"rfm-b\" onclick=\"rfmAdd()\">'+_t('הוסף')+'</button>'+\n    '</div>'+\n    (a.length?rfmRowsHTML(a,true):'')+",
   "      (dctCan()?'<button type=\"button\" class=\"dct dct-in\" id=\"rfm-mic\">'+DCT_MIC+'</button>':'')+\n      '<button class=\"rfm-b\" onclick=\"rfmAdd()\">'+_t('הוסף')+'</button>'+\n    '</div>'+\n    (a.length?rfmRowsHTML(a,true):'')+"],
  ["function rfmAdd(){\n  var i=document.getElementById('rfm-in');\n",
   "function rfmAdd(){\n  dctFlush('rfm-in');\n  var i=document.getElementById('rfm-in');\n"],
];

if (!REV) {
  const a = t.indexOf(A), b = t.indexOf(B);
  if (a < 0 || b < 0 || b < a || t.indexOf(A, a + 1) >= 0) throw new Error('apply: block anchors not found once');
  fs.writeFileSync(ORIG, t.slice(a, b));
  t = t.slice(0, a) + NEW + t.slice(b);
} else {
  const old = fs.readFileSync(ORIG, 'utf8').replace(/\r\n/g, '\n');   // a clone checks it out as CRLF
  const n = t.split(NEW).length - 1;
  if (n !== 1) throw new Error('reverse: new block found ' + n + 'x');
  t = t.replace(NEW, () => old);
}
for (const [x, y] of edits) {
  const [from, to] = REV ? [y, x] : [x, y];
  const n = t.split(from).length - 1;
  if (n !== 1) throw new Error((REV ? 'reverse' : 'apply') + ': anchor found ' + n + 'x: ' + from.slice(0, 80));
  t = t.replace(from, () => to);
}
fs.writeFileSync(F, t); console.log(REV ? 'reversed' : 'applied');
