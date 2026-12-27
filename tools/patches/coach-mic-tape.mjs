// coach-mic-tape.mjs [--reverse] - after rfm-inline.mjs: where an iPhone's browser hears nothing, the nutrition microphone records with
// the same code as the evening box (dctTape). So it says "listening" and "writing", can try again when the words did not come, and
// pressing send while it records stops it, waits for the words and sends them. micToggle did none of that: send left it recording.
import fs from 'fs';
const F='dev/index.html',rev=process.argv.includes('--reverse');
const P=[
[`.co-mic.mic-btn svg{`,`.dct.co-mic svg{`],
[`.co-mic.mic-btn.listening{animation:none;box-shadow:inset 3px 4px 8px var(--nu-shade,rgba(176,168,156,.44)),inset -3px -3px 7px var(--nu-lit,rgba(255,255,255,.95)),0 0 0 2px rgba(240,169,46,.5),0 0 18px 3px rgba(240,169,46,.35)}
.co-mic.mic-btn.listening svg,.co-mic.mic-btn.on svg{`,`.dct.co-mic.on svg{`],
[`/* data-rec: a button that may also record and transcribe (micToggle), for a browser whose recogniser is there but
   refuses - an iPhone home-screen app does. Once it refused, the next press records straight away. */
`,`/* a browser whose recogniser refused once: the next press records straight away */
`],
[`  if(b.hasAttribute('data-rec')&&(dctRecNow()||_micState!=='idle')){micToggle(b._ta.id,b.id);return;}
`,``,`function dctToggle(b){
`],
[`{_dctRec=true;if(s.btn.hasAttribute('data-rec'))micToggle(s.ta.id,s.btn.id);else dctTape(s.btn);return;}`,`{_dctRec=true;dctTape(s.btn);return;}`],
[`  dctFlush('co-in');   // sent while listening: what was heard goes with it
`,`  if(dctHold(coachSend))return;   // sent while recording: the words are waited for, then it is sent
  dctFlush('co-in');   // sent while listening: what was heard goes with it
`],
[`_cdc=dctCan(),_cmi=_cdc||micCan();`,`_cdc=dctCan();`],
[`<div class="co-box'+(_cmi?' m':'')+'">`,`<div class="co-box'+(_cdc?' m':'')+'">`],
[`     (_cmi?'<button type="button" class="dct dct-in co-mic mic-btn" id="co-mic" data-base="dct dct-in co-mic mic-btn" data-rec'+
       (_cdc?'':' onclick="micToggle(&quot;co-in&quot;,&quot;co-mic&quot;)"')+' aria-label="'+`,`     (_cdc?'<button type="button" class="dct dct-in co-mic" id="co-mic" aria-label="'+`],
[`  if(_micBtn==='co-mic'&&_micState!=='idle')setTimeout(micPaint,0);   // drawn again while it records
`,``,`+DCT_MIC+'</button>':'')+'</div>';
`],
];
let s=fs.readFileSync(F,'utf8');
// a third item is the text just before a line that is removed: what the reverse puts it back after
for(const [o,n,at=''] of rev?[...P].reverse():P){const [from,to]=rev?[at+n,at+o]:[at+o,at+n];const c=s.split(from).length-1;if(c!==1)throw new Error('anchor x'+c+': '+from.slice(0,70));s=s.replace(from,()=>to);}
fs.writeFileSync(F,s);console.log(rev?'reversed':'applied');
