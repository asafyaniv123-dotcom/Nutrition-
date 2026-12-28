// dct-live.mjs [--reverse] - the words are written into the field while they are said (Asaf, 28 Dec: "תוך כדי שאני מדבר, שזה יכתוב").
//   On an iPhone's browser the live recogniser comes first again: the audio session the chimes left behind, fixed the same day, may be
//   why it heard nothing. The recorder (dct-hear.mjs) takes over only where the recogniser says nothing. Applied on top of dct-hear.mjs.
import fs from 'fs';
const F = new URL('../../dev/index.html', import.meta.url), REV = process.argv.includes('--reverse');
const P = [
  [`error to go by (webkit.org/b/321436: iOS 27, sometimes 26, also in browsers inside other apps). There the same button
   records, and each stretch of speech is written at the pause after it (/transcribe, as the journal does), until the
   button is pressed again. Any other browser gets there when its recogniser fails.`,
   `error to go by (webkit.org/b/321436: iOS 27, sometimes 26, also in browsers inside other apps). The recogniser is still
   first, because it writes while the person speaks. After five seconds without a word (twelve where it has worked) the
   same press goes on as a recording, each stretch written at the pause after it (/transcribe). Where a voice was there to be heard twice, the
   next three days record from the start. Any other browser gets there when its recogniser fails.`],
  [`function dctRecNow(){return dctNative()===null&&dctRecOk()&&(_dctRec||!dctWeb()||dctDeaf());}`,
   `function dctRecNow(){return dctNative()===null&&dctRecOk()&&(_dctRec||!dctWeb()||(dctDeaf()&&dctDeafN()>1));}
/* how many times in a row the recogniser missed a voice on this phone, kept three days; -1: it was heard. */
function dctDeafN(){try{var a=(localStorage.getItem('dct_deaf')||'').split('|');return Date.now()-(+a[1]||0)<2592e5?+a[0]||0:0;}catch(e){return 0;}}
function dctDeafSet(n){try{localStorage.setItem('dct_deaf',n+'|'+Date.now());}catch(e){}}
/* the recogniser lets go of the microphone first, then the recording takes it. The button and the strip stay as they are */
function dctSwap(s){
  if(_dct!==s||s.done||s.said)return;
  var k=0,go=function(){
    if(k++||s.done)return;
    var on=_dct===s&&!s.said;
    if(!on){dctDone(s);return;}
    s.drop=true;dctDone(s);if(s.btn.isConnected)dctTapeAsk(s.btn,'recogniser '+(s.ev||[]).join(' '));
  };
  s.swap=go;
  try{s.rec.abort();}catch(e){}
  setTimeout(go,600);
}`],
  [`function dctTapeAsk(b){
  if(aicOk()){dctTape(b);return;}
  aicAsk().then(function(yes){if(yes&&b.isConnected&&!_dct)dctTape(b);});`,
   `function dctTapeAsk(b,after){
  if(aicOk()){dctTape(b);if(after&&_dct)_dct.after=_dct.was=after;return;}
  aicAsk().then(function(yes){if(yes&&b.isConnected&&!_dct)dctTape(b);});`],
  [`if(x>Math.max(.012,m.f*3)){`, `if(x>Math.max(.012,Math.min(.08,m.f*3))){`],
  [`s.run++;if(s.run>2)s.voiced=1;`, `s.run++;if(s.run>2)s.voiced=1;
      /* already speaking when the recording took over: the recogniser had missed a voice */
      if(s.voiced&&s.after){if(now-s.t0<2000)dctDeafSet(Math.max(0,dctDeafN())+1);s.after=0;}`],
  [`   Every piece that is settled goes to the END of what the field holds at that moment - typed before, typed
   while listening, said earlier - with a space between pieces. The words still being heard are shown apart,
   in a strip under the field, and change as they are revised; only settled words enter the field. Settled
   means: the recogniser calls them final, she paused for 1.2 s, or a new transcript began.`,
   `   Everything said goes to the END of what the field holds at that moment - typed before, typed while listening,
   said earlier - with a space between pieces. The words still being heard are written there too, as they are said
   (28 Dec, Asaf), and only they change as they are revised (dctPut): what stood before them is never touched. They are
   settled when the recogniser calls them final, she paused for 1.2 s, or a new transcript began.`],
  [`function dctCommit(s){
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
}`, `/* writes what is being heard at the end of the field, in place of what the last hearing wrote there. If the field no longer
   ends with that - she typed after it - those words are hers now, and only what came after them is added */
function dctPut(s){
  var ta=s.ta,n,v,g,iv=s.iv||'',w;
  if(s.drop)return;
  /* the field was drawn again while listening: the same id is the same field */
  if(!ta.isConnected&&ta.id&&(n=document.getElementById(ta.id)))ta=s.ta=n;
  if(!ta.isConnected)return;
  v=ta.value;
  if(iv){if(v.slice(-iv.length)===iv)v=v.slice(0,-iv.length);else s.cm=s.ivt;}
  w=dctRest(s,s.cur||'').trim();
  g=w?dctGlue(v,w):v;
  s.iv=g.slice(v.length);s.ivt=s.cur||'';
  if(g===ta.value)return;
  ta.value=g;
  ta.dispatchEvent(new Event('input',{bubbles:true}));
  ta.scrollTop=ta.scrollHeight;
}
function dctCommit(s){
  dctPut(s);
  s.cm=s.cur||'';s.iv='';
  dctShow(s,'');
}`],
  [`  dctShow(s,dctRest(s,txt).trim());
  s.q=`, `  dctPut(s);
  s.q=`],
  [`/* the strip under the field: 'listening' while nothing is heard, the words being heard otherwise */
`, `/* the strip under the field: listening, writing, or what went wrong */
`],
  [`_dct.live=null;dctPaint();dctShow(_dct,dctRest(_dct,_dct.cur||'').trim());}`, `_dct.live=null;dctPaint();dctShow(_dct,'');}`],
  [`      dctHear(s,t.filter(Boolean).join(DCT_NOSP.test(APP_LOCALE)?'':' '),fin);
`, `      if(!s.said&&t.join(''))dctDeafSet(-1);
      dctHear(s,t.filter(Boolean).join(DCT_NOSP.test(APP_LOCALE)?'':' '),fin);
`],
  [`    R.onerror=function(e){var x=e&&e.error;`, `    R.onerror=function(e){var x=e&&e.error;if(s.swap)return;`],
  [`    R.onend=function(){if(_dct===s)`, `    R.onend=function(){if(s.swap)s.swap();else if(_dct===s)`],
  [`    sndMicHear(R);R.start();
  }catch(e){dctFail(s,false);}`, `    sndMicHear(R);R.start();
    if(dctDeaf()&&dctRecOk())s.t=setTimeout(function(){dctSwap(s);},dctDeafN()<0?12000:5000);
  }catch(e){dctFail(s,false);}`],
  [`'parts '+s.sent,s.ans?`, `'parts '+s.sent,s.was,s.ans?`],
];
let s = fs.readFileSync(F, 'utf8');
for (const [a, b] of REV ? [...P].reverse().map(([x, y]) => [y, x]) : P) {
  const n = s.split(a).length - 1;
  if (n !== 1) { console.error(`expected once, found ${n}: ${a.slice(0, 90)}`); process.exit(1); }
  s = s.replace(a, () => b);
}
fs.writeFileSync(F, s);
console.log((REV ? 'reversed ' : 'applied ') + P.length);
