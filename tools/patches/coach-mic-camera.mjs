// coach-mic-camera.mjs [--reverse] - the nutrition chat gets the microphone, and its camera button opens a camera on Android
// (Asaf, 27 Dec: "a tester could not open the camera in nutrition, and there is no microphone there").
// Camera: Android 14+ answers <input accept="image/*"> with the photo picker, which has no camera in it. There the button now asks
// "photograph / gallery" and the first one carries `capture`. iPhone and desktop keep their own menu, which already offers both.
// Mic: the app's own dictation (dct*), with the record-and-transcribe one (mic*) where the browser has none or refuses it.
// A half-written line also survives a repaint now: adding a picture used to empty it.
import fs from 'fs';
const F='dev/index.html',rev=process.argv.includes('--reverse');
const P=[
// css
[`.co-cam,.co-go{flex:0 0 auto;width:46px;height:46px;border:none;`,
`/* the field and its microphone: one box, the button in the field's own end corner */
.co-box{position:relative;flex:1;min-width:0;display:flex}
.co-box.m .co-in{padding-inline-end:48px}
.co-in::placeholder{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dct.dct-in.co-mic{position:absolute;inset-inline-end:4px;bottom:4px;width:38px;height:38px}
.co-mic.mic-btn svg{width:19px;height:19px;stroke:var(--nu-muted,#6d675e);stroke-width:1.6}
.co-mic.mic-btn.listening{animation:none;box-shadow:inset 3px 4px 8px var(--nu-shade,rgba(176,168,156,.44)),inset -3px -3px 7px var(--nu-lit,rgba(255,255,255,.95)),0 0 0 2px rgba(240,169,46,.5),0 0 18px 3px rgba(240,169,46,.35)}
.co-mic.mic-btn.listening svg,.co-mic.mic-btn.on svg{stroke:#7a4e14}
/* the words being heard stand above the field: below it is the screen's edge, or the keyboard */
.co-box .dct-live{top:auto!important;bottom:calc(100% + 6px)}
/* camera or gallery, on the phones whose own chooser has no camera in it */
.co-pop{position:absolute;z-index:4;inset-inline-start:0;bottom:calc(100% + 8px);display:flex;flex-direction:column;gap:4px;padding:6px;border-radius:18px;
  background:var(--nu-ground,#e9e7e3);box-shadow:-4px -4px 10px var(--nu-lit,rgba(255,255,255,.95)),5px 7px 18px var(--nu-shade,rgba(176,168,156,.44))}
.co-pop[hidden]{display:none}
.co-pop button{display:flex;align-items:center;gap:10px;min-height:46px;padding:0 14px;border:none;border-radius:13px;background:none;font:inherit;font-size:15px;font-weight:700;
  color:var(--nu-ink,#4a453f);text-align:start;white-space:nowrap;cursor:pointer}
.co-pop button:active{box-shadow:inset 2px 3px 6px var(--nu-shade,rgba(176,168,156,.44)),inset -2px -2px 5px var(--nu-lit,rgba(255,255,255,.95))}
.co-pop svg{width:21px;height:21px;flex:none;fill:none;stroke:var(--nu-muted,#6d675e);stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}
.co-cam,.co-go{flex:0 0 auto;width:46px;height:46px;border:none;`],
[`.co-bar{display:flex;gap:8px;`,`.co-bar{position:relative;display:flex;gap:8px;`],
// "font:… inherit" is not a value CSS accepts, so the line was dropped whole: the box wrote in a typewriter face, too small for an iPhone, which zooms in on it
[`  font:400 16px/1.4 inherit;color:var(--nu-ink,#4a453f);background:var(--nu-ground,#e9e7e3);
  box-shadow:inset 2px 3px 6px var(--nu-shade,rgba(176,168,156,.44)),inset -2px -2px 5px`,`  font-family:inherit;font-size:16px;line-height:1.4;color:var(--nu-ink,#4a453f);background:var(--nu-ground,#e9e7e3);
  box-shadow:inset 2px 3px 6px var(--nu-shade,rgba(176,168,156,.44)),inset -2px -2px 5px`],
// a button drawn by its own screen with no recogniser behind it (it records instead) is not an orphan to be removed
["  if(!ta||!ta.isConnected){if(_dct&&","  if(!ta&&b.classList.contains('dct-in'))return;\n  if(!ta||!ta.isConnected){if(_dct&&"],
// dictation: a button redrawn while it listens stays the same button; a browser that refuses to listen records instead
[`b.onclick=function(e){e.preventDefault();dctToggle(this);};}continue;}`,
`b.onclick=function(e){e.preventDefault();dctToggle(this);};
      /* the screen was drawn again while listening: this is still that field's button */
      if(_dct&&_dct.ta!==ta&&_dct.ta.id===ta.id&&!_dct.ta.isConnected){_dct.ta=ta;_dct.btn=b;_dct.live=null;dctPaint();dctShow(_dct,dctRest(_dct,_dct.cur||'').trim());}}continue;}`],
[`function dctToggle(b){
`,
`/* data-rec: a button that may also record and transcribe (micToggle), for a browser whose recogniser is there but
   refuses - an iPhone home-screen app does. Once it refused, the next press records straight away. */
var _dctRec=false;
function dctToggle(b){
  if(b.hasAttribute('data-rec')&&(_dctRec||_micState!=='idle')){micToggle(b._ta.id,b.id);return;}
`],
[`function dctFail(s,denied){
  dctDone(s);
`,
`function dctFail(s,denied){
  dctDone(s);
  if(s.rec&&!s.said&&s.btn.hasAttribute('data-rec')&&micCan()){_dctRec=true;micToggle(s.ta.id,s.btn.id);return;}
`],
// camera
[`function coachPick(){
  var el=document.getElementById('co-file');
  if(el)el.click();
}`,
`/* ANDROID HAS NO CAMERA IN ITS CHOOSER (27 Dec). From Android 14 a plain image input opens the photo picker, and the
   picker offers only pictures already taken - so the camera button could not take one. Only \`capture\` opens the camera
   there, and an input with it cannot reach the gallery: hence two buttons, on Android alone. */
function coachPick(){
  if(!/Android/i.test(navigator.userAgent)){coachPickFrom(false);return;}
  var p=document.getElementById('co-pop');
  if(p)p.hidden=!p.hidden;
}
/* The input lives on the page's body, not in the chat: the chat may be drawn again while the camera is open, and a
   picture handed to an input that is gone is lost */
function coachPickFrom(cam){
  var i=document.getElementById('co-file'),p=document.getElementById('co-pop');
  if(p)p.hidden=true;
  if(i)i.remove();
  i=document.createElement('input');i.type='file';i.id='co-file';i.accept='image/*';i.style.display='none';
  if(cam)i.setAttribute('capture','environment');else i.multiple=true;
  i.onchange=function(){coachFiles(i);};
  document.body.appendChild(i);i.click();
}
document.addEventListener('click',function(e){
  var p=document.getElementById('co-pop');
  if(p&&!p.hidden&&!(e.target.closest&&e.target.closest('#co-pop,.co-cam')))p.hidden=true;
});`],
[`      if(d&&_coachPics.length<COACH_PICS_MAX){_coachPics.push(d);coachPaint();}
`,
`      if(!d){showToast(_t('לא הצלחתי לקרוא את התמונה.'));return;}
      if(_coachPics.length<COACH_PICS_MAX){_coachPics.push(d);coachPaint();}
`],
[`  if(_coachEdit){coachEditSend();return;}
  var el=document.getElementById('co-in');
`,
`  dctFlush('co-in');   // sent while listening: what was heard goes with it
  if(_coachEdit){coachEditSend();return;}
  var el=document.getElementById('co-in');
`],
// the bar
[`  h+='<div class="co-bar">';
`,
`  /* what is half written stays in the box when the chat is drawn again: a picture added, an answer that arrived */
  var _cin=document.getElementById('co-in'),_cdr=_cin?_cin.value:'',_cdc=dctCan(),_cmi=_cdc||micCan();
  h+='<div class="co-bar">';
`],
[`  h+='<input id="co-file" type="file" accept="image/*" multiple style="display:none" onchange="coachFiles(this)">';
`,
`  h+='<div class="co-pop" id="co-pop" hidden>'+
     '<button onclick="coachPickFrom(true)"><svg viewBox="0 0 24 24"><path d="M3 8.5h3.2l1.3-2h8l1.3 2H20a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13.5" r="3.3"/></svg>'+_t('צלם את הצלחת')+'</button>'+
     '<button onclick="coachPickFrom(false)"><svg viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l4.8-4 3.2 2.6 3.6-3.6 4.6 4.4"/></svg>'+_t('בחר מהגלריה')+'</button></div>';
`],
[`  h+='<textarea id="co-in" class="co-in" rows="1" placeholder="'+`,
`  h+='<div class="co-box'+(_cmi?' m':'')+'"><textarea id="co-in" class="co-in" rows="1"'+(_cdc?' data-dct="co-mic"':'')+' placeholder="'+`],
[`     '{event.preventDefault();coachSend();}"></textarea>';
`,
`     '{event.preventDefault();coachSend();}">'+esc(_cdr)+'</textarea>'+
     (_cmi?'<button type="button" class="dct dct-in co-mic mic-btn" id="co-mic" data-base="dct dct-in co-mic mic-btn" data-rec'+
       (_cdc?'':' onclick="micToggle(&quot;co-in&quot;,&quot;co-mic&quot;)"')+' aria-label="'+esc(_t('לדבר במקום לכתוב'))+'">'+DCT_MIC+'</button>':'')+'</div>';
  if(_micBtn==='co-mic'&&_micState!=='idle')setTimeout(micPaint,0);   // drawn again while it records
`],
];
let s=fs.readFileSync(F,'utf8');
for(const [o,n] of rev?[...P].reverse():P){const [from,to]=rev?[n,o]:[o,n];const c=s.split(from).length-1;if(c!==1)throw new Error('anchor x'+c+': '+from.slice(0,70));s=s.replace(from,()=>to);}
fs.writeFileSync(F,s);console.log(rev?'reversed':'applied');
