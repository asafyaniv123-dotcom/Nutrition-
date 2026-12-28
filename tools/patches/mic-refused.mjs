// mic-refused.mjs [--reverse] - a refused microphone says one short line: where to allow it (28 Dec). Every other failure is silent, and dev
//   prints the browser's own reason. No sheet and no "busy in another app": Asaf, 28 Dec, "משהו שבחיים לא ראיתי בשום אפליקציה".
import fs from 'node:fs';
const F = 'dev/index.html', REV = process.argv.includes('--reverse');
const R = String.raw;
const P = [
[R`function dctRecOk(){return !!(SYNC_SERVER&&micCan());}
`, R`/* ── A MICROPHONE THAT WAS REFUSED ── (28 Dec) one short line, only when the person or the phone said no, with where to allow it.
   Any other failure says nothing (Asaf, 28 Dec: no app tells you the microphone is busy elsewhere); dev prints the browser's reason.
   e: the browser's error, or 'denied' from the iPhone app */
function micNoSay(e){
  var n=(e&&e.name)||'',u=navigator.userAgent||'';
  if(e!=='denied'&&n!=='NotAllowedError'&&n!=='SecurityError')return '';
  if(dctNative()!==null)return _t('אין אישור למיקרופון. אפשר לאשר אותו בהגדרות של האייפון, תחת {app}.',{app:'Olimei'});
  if(/iP(hone|ad|od)/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1))return _t('אין אישור למיקרופון. אפשר לאשר אותו בהגדרות של האייפון, תחת {app}.',{app:'Safari'});
  return _t('אין אישור למיקרופון. אפשר לאשר אותו ליד הכתובת של האתר.');
}
function micNoWhy(e){return window.__DEV__&&e?typeof e==='string'?e:((e.name||'?')+': '+(e.message||'')):'';}
function micNo(e,again,s){
  var t=micNoSay(e),w=micNoWhy(e),h=[t&&esc(t),w&&'<small dir="ltr">'+esc(w)+'</small>'].filter(Boolean).join('<br>'),L,ta=s&&s.ta;
  if(!h)return;
  if(document.getElementById('vl-ov')){vlogMsg(h);return;}
  if(!ta||!ta.isConnected){showToast(t||w);return;}
  L=document.createElement('div');L.className='dct-live bad mic-no';L.setAttribute('role','status');L.innerHTML='<b>'+h+'</b>';
  (s.btn.isConnected&&!ta.closest('.rfm-add')?s.btn:ta).insertAdjacentElement('afterend',L);
  L.style.top=(ta.offsetTop+ta.offsetHeight+6)+'px';L.style.left=ta.offsetLeft+'px';L.style.width=ta.offsetWidth+'px';
  L.onclick=function(){L.remove();if(again)again();};
}
function micNoOff(){[].forEach.call(document.querySelectorAll('.mic-no'),function(x){x.remove();});}
function dctRecOk(){return !!(SYNC_SERVER&&micCan());}
`],
[R`  },function(){dctTapeEnd(s,false);showToast(_t('אין גישה למיקרופון. אפשר לאשר אותה בהגדרות.'));});`,
 R`  },function(e){if(s.done)return;dctTapeEnd(s,false);micNo(e,function(){dctToggle(s.btn);},s);});`],
[R`  if(denied)showToast(_t('אין גישה למיקרופון. אפשר לאשר אותה בהגדרות.'));`,
 R`  if(denied)micNo('denied',function(){dctToggle(s.btn);},s);`],
[R`  },function(){
    /* refused the microphone, or there is none. On the phone the refusal is
       remembered and no prompt comes again, so the app has to say where to
       give it back. */
    _micErr=''+_t('אין גישה למיקרופון. אפשר לאשר אותה בהגדרות של הטלפון.')+'';
    micReset();
  });`,
 R`  },function(e){
    /* refused: micNoSay says where to allow it. Anything else is only told in dev */
    _micErr=(micNoSay(e)+' '+micNoWhy(e)).trim();
    micReset();
  });`],
// a recording dropped half way still hands over its last piece
[R`if(ev.data&&ev.data.size)_micChunks.push(ev.data);`, R`if(_micChunks&&ev.data&&ev.data.size)_micChunks.push(ev.data);`],
[R`function dctToggle(b){
`, R`function dctToggle(b){
  micNoOff();
`],
// the badge no longer has a sheet to step away from
[R`body:has(#vl-ov) #dev-badge,body:has(#micno) #dev-badge,`, R`body:has(#vl-ov) #dev-badge,`],
[R`function vlogClose(){
  var mn=document.getElementById('micno');if(mn)mn.remove();
  vlogDrop();
`, R`function vlogClose(){
  vlogDrop();
`],
];
let s = fs.readFileSync(F, 'utf8');
for (const [a, b] of REV ? [...P].reverse().map(([x, y]) => [y, x]) : P) {
  const n = s.split(a).length - 1;
  if (n !== 1) { console.error(`expected once, found ${n}: ${a.slice(0, 90)}`); process.exit(1); }
  s = s.replace(a, () => b);
}
fs.writeFileSync(F, s);
console.log((REV ? 'reversed ' : 'applied ') + P.length);
