// rfm-inline.mjs [--reverse] - two things Asaf asked for on 27 Dec, on the end-of-day screen:
//   1. "ההקלטה לא עובדת באזור של לזכור": on an iPhone's home-screen app, and in Safari from iOS 27, the browser's recogniser
//      starts, lights the microphone and hears nothing (bugs.webkit.org 321436 and 225298). There dct* now records and has the
//      words written at the end through /transcribe, the way the journal's microphone already does. The iPhone shell is
//      untouched: Apple's recogniser, on the phone. Any other browser falls back to the same when its recogniser fails.
//      Leaving the field while the words are being written waits for them (dctHold); a failed send keeps the recording.
//   2. "פשוט יהיה אפשר תמיד ישר לכתוב למטה": the moments sit on the screen under 'התחל סיכום', always open; no tile, no sheet.
import fs from 'node:fs';
const F = 'dev/index.html', REV = process.argv.includes('--reverse');
const R = String.raw;
const P = [
// ── the look
[R`.rfm{background:var(--card);border-radius:22px;padding:18px;margin-bottom:16px}`,
 R`.rfm{background:var(--card);border-radius:22px;padding:18px;margin-bottom:16px}
/* one pressed well holds the words and their tools (27 Dec): the box is the screen's, not a sheet's */
html body.mod-endofday .rfm-add{gap:4px;margin-top:12px;padding:6px 8px 8px;border-radius:18px;
  box-shadow:inset 3px 4px 8px var(--nu-shade),inset -3px -3px 7px var(--nu-lit)}
html body.mod-endofday .rfm-add .rfm-in{background:none;box-shadow:none;border-radius:0;padding:8px 8px 6px;font-size:16px}
html body.mod-endofday .rfm-add .rfm-tools{padding:0 2px}
html body.mod-endofday .rfm-add .rfm-tools .dct,html body.mod-endofday .rfm-add .rfm-cam{width:44px;height:44px;border-radius:50%}
.rfm-add:not(.rfm-add-ed):not(.has):not(:has(.dct.on)) .rfm-b{display:none}
.rfm-add .dct-live{position:static;width:auto!important;padding:2px 8px 6px;background:none;box-shadow:none}
.dct-live.bad{pointer-events:auto;cursor:pointer}`],
[R`.rf-mem-sh .rfm{box-shadow:none;padding:0;background:none}
.rf-mem-sh .rfm-t{display:none}
`, ''],
[R`html body.mod-endofday .rf-tiles .rf-mem.rf-vlog .vlog-dot{background-position:0 0;box-shadow:none}
`, ''],
[R`html body.mod-endofday .rf-mem .vlog-dot{box-shadow:-3px -3px 8px var(--nu-lit),4px 5px 11px var(--nu-shade-soft)}
html body.mod-endofday .rf-mem .vlog-dot svg{stroke:#c98a1e}
`, ''],
[R`html body.mod-endofday .rf-tiles{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:14px 0 16px}`,
 R`html body.mod-endofday .rf-tiles{margin:0 0 16px}`],
[R`html body.mod-endofday .rfp-on .rf-tiles{margin:12px 0 14px}
`, ''],
[R`html body.mod-endofday .rf-tiles .rf-vlog{flex-direction:column;align-items:flex-start;margin:0;padding:16px;height:100%}`,
 R`html body.mod-endofday .rf-tiles .rf-vlog{margin:0;padding:12px 16px}`],
[R`html body.mod-endofday .rf-tiles .rf-vlog{align-items:center;text-align:center}
html body.mod-endofday .rf-tiles .rf-vlog-t{align-items:center}
`, ''],
// ── the recorder behind the same button
[R`function dctCan(){var P=dctNative();return P===null?!!dctWeb():!!P;}`,
 R`function dctCan(){var P=dctNative();return P===null?!!dctWeb()||dctRecOk():!!P;}
/* ── WHERE THE BROWSER LISTENS AND HEARS NOTHING (27 Dec, Asaf's iPhone) ──
   In an iPhone's home-screen app, and in Safari from iOS 27, the recogniser starts, the phone shows its microphone, and
   no word ever comes, with no error to go by. There the same button records, and the words are written when it is
   pressed again (/transcribe, as the journal does). Any other browser gets there when its recogniser fails.
   The iPhone app itself never does: it has Apple's recogniser on the phone, and the voice stays there. */
function dctRecOk(){return !!(SYNC_SERVER&&micCan());}
function dctDeaf(){
  var u=navigator.userAgent||'',v=/Version\/(\d+)/.exec(u);
  if(!/iP(hone|ad|od)/.test(u)&&!(/Macintosh/.test(u)&&navigator.maxTouchPoints>1))return false;
  return navigator.standalone===true||!v||+v[1]>=27;
}
function dctRecNow(){return dctNative()===null&&dctRecOk()&&(_dctRec||!dctWeb()||dctDeaf());}
var _dctTape=null,DCT_TAPE_MAX=300000;   // the recording whose words are being written; five minutes at most
function dctKey(ta){return ta.id+(/^rf-/.test(ta.id)?'|'+_rfDate+'|'+_rfStage+'|'+_rfStep:'');}
function dctTape(b){
  var s={ta:b._ta,btn:b,cm:'',cur:'',h:[],tape:1,key:dctKey(b._ta),day:todayStr()};
  if(_dctTape)dctTapeEnd(_dctTape,false);
  _dct=s;dctPaint();dctShow(s,'');
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){
    var off=function(){st.getTracks().forEach(function(t){t.stop();});},mt=micMime(),o={audioBitsPerSecond:32000},ch=[],r;
    if(_dct!==s||s.done){off();return;}
    if(mt)o.mimeType=mt;
    try{
      try{r=new MediaRecorder(st,o);}catch(e){r=new MediaRecorder(st);}
      r.ondataavailable=function(e){if(e.data&&e.data.size)ch.push(e.data);};
      r.onstop=function(){
        off();
        if(s.done)return;
        if(_dct===s){_dct=null;dctPaint();}   // the phone ended it (a call): what was said is still written
        if(s.drop){dctTapeEnd(s,true);return;}
        s.blob=new Blob(ch,{type:r.mimeType||mt||'audio/mp4'});
        dctTapeSend(s);
      };
      r.start();s.mr=r;
    }catch(e){off();dctTapeEnd(s,false);showToast(_t('זיהוי הדיבור לא זמין כרגע.'));return;}
    s.t=setTimeout(function(){if(_dct===s)dctStop();},DCT_TAPE_MAX);
  },function(){dctTapeEnd(s,false);showToast(_t('אין גישה למיקרופון. אפשר לאשר אותה בהגדרות.'));});
}
function dctTapeSend(s){
  if(s.done)return;
  _dctTape=s;s.wait=1;s.bad=0;dctShow(s,'');
  var bad=function(){if(s.done)return;s.bad=1;s.then=null;dctShow(s,'');};
  if(!s.blob.size){dctTapeEnd(s,true);showToast(_t('לא נקלט כלום. אפשר לנסות שוב.'));return;}
  var fr=new FileReader(),ac=window.AbortController?new AbortController():null,k=setTimeout(function(){if(ac)ac.abort();},60000);
  fr.onerror=bad;
  fr.onload=function(){
    var d=String(fr.result||'');
    fetch(SYNC_SERVER+'/transcribe'+meterQ(),{method:'POST',headers:{'Content-Type':'application/json'},signal:ac?ac.signal:undefined,
      body:JSON.stringify({mime:s.blob.type.split(';')[0],data:d.slice(d.indexOf(',')+1),lang:appLang(),mode:'prose'})})
    .then(function(r){return r.ok?r.json():Promise.reject(r.status);}).then(function(j){
      clearTimeout(k);
      if(s.done)return;
      var w=String((j&&j.text)||'').trim();
      if(w)dctTapeLand(s,w);
      dctTapeEnd(s,true);
      if(!w)showToast(_t('לא נקלט כלום. אפשר לנסות שוב.'));
    }).catch(function(){clearTimeout(k);bad();});
  };
  fr.readAsDataURL(s.blob);
}
/* the words go to the end of the field they were said to. A moment whose box is gone is kept as a moment of that day */
function dctTapeLand(s,w){
  var ta=s.ta,n=ta.isConnected?ta:document.getElementById(ta.id);
  if(n&&dctKey(n)===s.key)ta=n;
  else if(/^rfm-/.test(ta.id)){var a=rfmLoad(s.day);a.push({ts:Date.now(),w:w});rfmSave(s.day,a);return;}
  ta.value=dctGlue(ta.value,w);
  ta.dispatchEvent(new Event('input',{bubbles:true}));
  ta.scrollTop=ta.scrollHeight;
}
function dctTapeEnd(s,go){
  var f=s.then;
  s.then=null;if(_dctTape===s)_dctTape=null;
  dctDone(s);
  if(go&&f)f();
}
/* a button that takes the field away (add, next, home) waits for words still on their way, then does what it does */
function dctHold(f){
  var s=_dct&&_dct.tape?_dct:_dctTape;
  if(!s||s.done||s.bad||!s.ta.isConnected)return false;
  s.then=f;
  if(_dct===s)dctStop();
  return true;
}`],
[R`      if(_dct&&_dct.ta!==ta&&_dct.ta.id===ta.id&&!_dct.ta.isConnected){_dct.ta=ta;_dct.btn=b;_dct.live=null;dctPaint();dctShow(_dct,dctRest(_dct,_dct.cur||'').trim());}}continue;}`,
 R`      if(_dct&&_dct.ta!==ta&&_dct.ta.id===ta.id&&!_dct.ta.isConnected){_dct.ta=ta;_dct.btn=b;_dct.live=null;dctPaint();dctShow(_dct,dctRest(_dct,_dct.cur||'').trim());}
      if(_dctTape&&_dctTape.ta!==ta&&_dctTape.ta.id===ta.id&&!_dctTape.ta.isConnected){_dctTape.ta=ta;_dctTape.btn=b;_dctTape.live=null;dctShow(_dctTape,'');}}continue;}`],
[R`  if(b.hasAttribute('data-rec')&&(_dctRec||_micState!=='idle')){micToggle(b._ta.id,b.id);return;}
  var same=_dct&&_dct.btn===b;
  if(_dct)dctStop();
  if(!same)dctStart(b);`,
 R`  if(b.hasAttribute('data-rec')&&(dctRecNow()||_micState!=='idle')){micToggle(b._ta.id,b.id);return;}
  if(_dctTape&&!_dctTape.bad)return;   // the last recording's words are a moment away
  var same=_dct&&_dct.btn===b;
  if(_dct)dctStop();
  if(!same){if(dctRecNow())dctTape(b);else dctStart(b);}`],
[R`    (s.btn.isConnected?s.btn:ta).insertAdjacentElement('afterend',L);`,
 R`    (s.btn.isConnected&&!ta.closest('.rfm-add')?s.btn:ta).insertAdjacentElement('afterend',L);
    L.onclick=function(){if(s.bad)dctTapeSend(s);};`],
[R`  L.innerHTML=w?'<span>'+esc(w)+'</span>':'<b>'+esc(_t('מקשיב'))+'<i></i><i></i><i></i></b>';`,
 R`  L.classList.toggle('bad',!!s.bad);
  L.innerHTML=w?'<span>'+esc(w)+'</span>':s.bad?'<b>'+esc(_t('לא הצלחתי לתמלל. לחיצה כאן, וננסה שוב.'))+'</b>'
    :'<b>'+esc(s.wait?_t('כותב את מה שאמרת'):_t('מקשיב'))+'<i></i><i></i><i></i></b>';`],
[R`  if(s.rec&&!s.said&&s.btn.hasAttribute('data-rec')&&micCan()){_dctRec=true;micToggle(s.ta.id,s.btn.id);return;}`,
 R`  if(s.rec&&!s.said&&dctRecOk()&&s.btn.isConnected){_dctRec=true;if(s.btn.hasAttribute('data-rec'))micToggle(s.ta.id,s.btn.id);else dctTape(s.btn);return;}`],
[R`  if(s.ends.length>=5&&!s.said){dctDone(s);return;}`,
 R`  if(s.ends.length>=5&&!s.said){if(s.rec)dctFail(s,false);else dctDone(s);return;}`],
[R`  _dct=null;dctPaint();clearTimeout(s.t);
`, R`  _dct=null;dctPaint();clearTimeout(s.t);
  if(s.tape){if(s.mr&&s.mr.state!=='inactive')s.mr.stop();else dctTapeEnd(s,true);return;}
`],
[R`  if(!s||s.ta.id!==id)return;
  dctCommit(s);s.drop=true;dctStop();`,
 R`  if(!s||s.tape||s.ta.id!==id)return;   // a recording's words are waited for instead (dctHold)
  dctCommit(s);s.drop=true;dctStop();`],
// the home line's own microphone meets the same silence
[R`  if(!HV_SR||_hvNoWords){micToggle('hcmd-in','hcmd-mic',hcmdGo);return;}`,
 R`  if(!HV_SR||_hvNoWords||dctRecNow()){micToggle('hcmd-in','hcmd-mic',hcmdGo);return;}`],
// ── whatever takes the field away waits
[R`function goHome(){
`, R`function goHome(){
  if(dctHold(goHome))return;
`],
[R`function rfNext(){rfCommitText();rfAdvance();}
function rfSkip(){rfCommitText();rfAdvance();}
function rfBack(){
`, R`function rfNext(){if(dctHold(rfNext))return;rfCommitText();rfAdvance();}
function rfSkip(){if(dctHold(rfSkip))return;rfCommitText();rfAdvance();}
function rfBack(){
  if(dctHold(rfBack))return;
`],
[R`&&rfAskDay())return;rfmKeep();_rfDate=d||todayStr();`,
 R`&&rfAskDay())return;if(dctHold(function(){rfStart(d,1);}))return;rfmKeep();_rfDate=d||todayStr();`],
[R`function rfmAdd(){
  dctFlush('rfm-in');`, R`function rfmAdd(){
  if(dctHold(rfmAdd))return;
  dctFlush('rfm-in');`],
[R`  if(_rfmEd<0)return;
  dctFlush('rfm-ed');`, R`  if(_rfmEd<0)return;
  if(!quiet&&dctHold(rfmEdSave))return;
  dctFlush('rfm-ed');`],
[R`function rfmEdCancel(){
  if(_rfmEd<0)return;
`, R`function rfmEdCancel(){
  if(_rfmEd<0)return;
  if(_dctTape&&_dctTape.ta.id==='rfm-ed')dctTapeEnd(_dctTape,false);
`],
// ── the moments, on the screen itself
[R`var _rfmEd=-1,`, R`var _rfmNew='';   // the words waiting in the box: the screen may be drawn again around them
var _rfmEd=-1,`],
[R`    '<div class="rfm-s">'+_t('רגעים קטנים מהיום. הם יחכו כאן כשמסכמים את היום.')+'</div>'+
    '<div class="rfm-add">'+`, R`    '<div class="rfm-add'+(_rfmNew.trim()||_rfmNewPh.length?' has':'')+'">'+`],
[R`      ' placeholder="'+_t('משהו קטן שקרה…')+'" oninput="rfmGrow(this)"'+(dctCan()?' data-dct="rfm-mic"':'')+
      ' onkeydown="if(event.key===\'Enter\'&&!event.shiftKey){event.preventDefault();rfmAdd();}"></textarea>'+`,
 R`      ' placeholder="'+_t('משהו קטן שקרה…')+'" oninput="rfmType(this)"'+(dctCan()?' data-dct="rfm-mic"':'')+
      ' onkeydown="if(event.key===\'Enter\'&&!event.shiftKey){event.preventDefault();rfmAdd();}">'+esc(_rfmNew)+'</textarea>'+`],
[R`function rfmGrow(el){el.style.height='auto';el.style.height=el.scrollHeight+'px';}`,
 R`function rfmGrow(el){el.style.height='auto';el.style.height=el.scrollHeight+'px';}
function rfmType(el){_rfmNew=el.value;rfmGrow(el);el.parentNode.classList.toggle('has',!!_rfmNew.trim()||!!_rfmNewPh.length);}`],
[R`  _rfmNewPh=[];
  rfmSave(d,a);
  if(i)i.value='';`, R`  _rfmNewPh=[];_rfmNew='';
  rfmSave(d,a);
  if(i)i.value='';`],
[R`  var _rm=rfmLoad(today).length;
  var _tiles='<div class="rf-tiles" style="--tl:url('+liveBase()+'assets/rf-tiles.webp)">'+rfVlogHTML()+
     '<button class="rf-vlog rf-mem" onclick="rfmSheetOpen()"><span class="vlog-dot" aria-hidden="true">'+
     '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg></span>'+
     '<span class="rf-vlog-t"><b>'+_t('לזכור')+'</b>'+
     '<i>'+(_rm?_t('{n} רגעים מהיום',{n:_rm}):_t('משהו קטן שקרה…'))+'</i></span></button></div>';`,
 R`  if(_rfmEd>=0)rfmEdSave(true);
  var _tiles=rfmCardHTML()+'<div class="rf-tiles" style="--tl:url('+liveBase()+'assets/rf-tiles.webp)">'+rfVlogHTML()+'</div>';`],
[R`(RFP_LAY==='top'?rfPolHTML(today,r)+_dish:_dish+rfPolHTML(today,r))+'</div>'+_tiles;`,
 R`(RFP_LAY==='top'?rfPolHTML(today,r)+_dish:_dish+rfPolHTML(today,r))+'</div>';`],
[R`  h+='</div>';

  h+=rfWoHTML();
  h+=ppnEveHTML();
  /* the vlog and the moments to remember are two tiles side by side, and the
     moments open in a sheet: as eight cards in a column the screen read as
     too full (Asaf, 1 Nov, option 3 of four) */
  if(!_bDone)h+=_tiles;
`, R`  h+='</div>';

  /* the moments are written right here, under the button, with nothing to open first (Asaf, 27 Dec);
     the vlog is one row beneath them */
  h+=_tiles;
  h+=rfWoHTML();
  h+=ppnEveHTML();
`],
[R`  document.getElementById('content').innerHTML=h;
  var _bNight=`, R`  document.getElementById('content').innerHTML=h;
  var _rin=document.getElementById('rfm-in');if(_rin&&_rin.value)rfmGrow(_rin);
  rfmAfter();
  var _bNight=`],
[R`/* the moments to remember, in a sheet - the same card the screen used to
   carry, so adding and deleting work exactly as they did */
function rfmSheetOpen(){
  var old=document.getElementById('rf-secs');if(old)old.remove();
  document.body.insertAdjacentHTML('beforeend',
    '<div class="rf-secs-ov" id="rf-secs" onclick="if(event.target===this)rfmSheetClose()"><div class="rf-secs rf-mem-sh">'+
    '<div class="rf-secs-hd"><span>'+_t('דברים שאני רוצה לזכור')+'</span>'+
    '<button class="rf-secs-x" onclick="rfmSheetClose()">&times;</button></div>'+rfmCardHTML()+'</div></div>');
  document.body.style.overflow='hidden';
  setTimeout(function(){var i=document.getElementById('rfm-in');if(i)i.focus();},60);
}
function rfmSheetClose(){if(_rfmEd>=0)rfmEdSave(true);rfmViewClose();rfSecsClose();if(_rfView==='home'&&document.querySelector('.rf-tabs'))renderReflectHome();}
`, ''],
[R`  '{n} רגעים מהיום':{one:'רגע אחד מהיום',two:'שני רגעים מהיום',other:'{n} רגעים מהיום'},
`, ''],
[R`    ['.rf-mem',_t('דברים לזכור.')`, R`    ['#rfm',_t('דברים לזכור.')`],
];
/* a removed block leaves nothing to find on the way back, so each is put back after the line that stood before it */
let t = fs.readFileSync(F, 'utf8');
if (t.includes('\r\n')) throw new Error('dev/index.html is CRLF - convert to LF first');
const ORIG = new URL('./rfm-inline.anchors.json', import.meta.url);
const count = (s, x) => s.split(x).length - 1;
if (!REV) {
  const anchors = {};
  P.forEach(([a, b], i) => {
    if (count(t, a) !== 1) throw new Error(`#${i} found ${count(t, a)} times: ${a.slice(0, 80)}`);
    const at = t.indexOf(a);
    t = t.slice(0, at) + b + t.slice(at + a.length);
    if (!b) { let k = 80; while (count(t, t.slice(at - k, at)) !== 1) k += 40; anchors[i] = t.slice(at - k, at); }
  });
  fs.writeFileSync(ORIG, JSON.stringify(anchors, null, 1) + '\n');
} else {
  const anchors = JSON.parse(fs.readFileSync(ORIG, 'utf8'));
  for (let i = P.length - 1; i >= 0; i--) {
    const [a, b] = P[i], find = b || anchors[i];
    if (count(t, find) !== 1) throw new Error(`#${i} found ${count(t, find)} times on the way back`);
    t = t.replace(find, () => (b ? a : find + a));
  }
}
fs.writeFileSync(F, t);
console.log(REV ? 'reversed' : 'applied', P.length);
