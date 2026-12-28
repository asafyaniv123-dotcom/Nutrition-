// mic-refused.mjs [--reverse] - what a microphone that did not open says (Asaf, 28 Dec: "הוא אומר שאין לי גישה למיקרופון, אבל הוא גם
//   לא יקפיץ לי שום אישור"). One sheet, micNo(), for every microphone in the app: what to do, for the place it is open in - a page
//   in a browser, the home-screen icon, the iPhone app, anything else - with a button that asks again from the tap itself.
//   A microphone that is busy or missing is no longer called "no access". In dev the browser's own reason is printed too.
//   A page cannot tell Safari from a browser inside another app (same user agent), so the browser answer fits both.
import fs from 'node:fs';
const F = 'dev/index.html', REV = process.argv.includes('--reverse');
const R = String.raw;
const P = [
[R`function dctRecOk(){return !!(SYNC_SERVER&&micCan());}
`, R`/* ── THE MICROPHONE DID NOT OPEN ── (28 Dec) one sheet for every microphone. e: the browser's error, or 'denied' from
   the iPhone app. again: the same press once more, called from the tap, since a phone asks only then */
function micNoSay(e){
  var n=(e&&e.name)||'',u=navigator.userAgent||'',ios=/iP(hone|ad|od)/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1),v=/Version\/(\d+)/.exec(u),
      set=_t('לא הופיעה שאלה? בהגדרות של האייפון: אפליקציות, ספארי, מיקרופון, ולבחור "לשאול".');
  if(n==='NotFoundError')return {p:[_t('לא נמצא מיקרופון במכשיר.')]};
  if(e!=='denied'&&n!=='NotAllowedError'&&n!=='SecurityError')return {p:[_t('אולי הוא תפוס בשיחה או באפליקציה אחרת. סוגרים אותה ומנסים שוב.')]};
  if(dctNative()!==null)return {p:[_t('בהגדרות של האייפון: אפליקציות, {app}, ולהדליק את המיקרופון ואת זיהוי הדיבור.',{app:'Olimei'})]};
  if(!ios)return {p:[_t('לוחצים על הסמל שליד הכתובת של האתר, ומאשרים את המיקרופון.')]};
  if(navigator.standalone===true)return {p:[_t('סוגרים את האפליקציה לגמרי, פותחים שוב ולוחצים על המיקרופון. כשהאייפון שואל, מאשרים.'),set]};
  return {p:[_t('אם הגעת לכאן מאפליקציה אחרת, צריך לפתוח את הדף בספארי. שם האייפון ישאל, ומאשרים.'),set],safari:v&&+v[1]>=17};
}
function micNo(e,again){
  var o=document.getElementById('micno'),s=micNoSay(e);if(o)o.remove();
  o=document.createElement('div');o.id='micno';o.className='olp';
  o.innerHTML='<div class="olp-box" role="dialog" aria-modal="true" aria-labelledby="micno-t"><p class="olp-t" id="micno-t">'+_t('המיקרופון לא נפתח')+'</p>'+
    s.p.map(function(x){return '<p class="olp-s">'+esc(x)+'</p>';}).join('')+
    (window.__DEV__?'<p class="olp-fine" dir="ltr">'+esc(typeof e==='string'?e:((e&&e.name)||'?')+': '+((e&&e.message)||''))+'</p>':'')+
    (s.safari?'<a class="olp-cta" style="box-sizing:border-box;text-align:center;text-decoration:none" href="'+esc('x-safari-'+location.href)+'">'+_t('לפתוח בספארי')+'</a>':'')+
    (again?'<button class="'+(s.safari?'rf-ghost':'olp-cta')+'" data-a="1">'+_t('לנסות שוב')+'</button>':'')+
    '<button class="rf-ghost" data-x="1">'+_t('סגור')+'</button></div>';
  o.onclick=function(ev){
    var b=ev.target.closest('button,a');
    if(!b&&ev.target!==o)return;
    o.remove();
    if(b&&b.getAttribute('data-a')&&again)again();
  };
  document.body.appendChild(o);
}
function dctRecOk(){return !!(SYNC_SERVER&&micCan());}
`],
[R`  },function(){dctTapeEnd(s,false);showToast(_t('אין גישה למיקרופון. אפשר לאשר אותה בהגדרות.'));});`,
 R`  },function(e){if(s.done)return;dctTapeEnd(s,false);micNo(e,function(){dctToggle(s.btn);});});`],
[R`  if(denied)showToast(_t('אין גישה למיקרופון. אפשר לאשר אותה בהגדרות.'));`,
 R`  if(denied)micNo('denied',function(){dctToggle(s.btn);});`],
[R`  },function(){
    /* refused the microphone, or there is none. On the phone the refusal is
       remembered and no prompt comes again, so the app has to say where to
       give it back. */
    _micErr=''+_t('אין גישה למיקרופון. אפשר לאשר אותה בהגדרות של הטלפון.')+'';
    micReset();
  });`,
 R`  },function(e){
    /* refused the microphone, busy, or there is none: micNo says which, and what to do here */
    micReset();
    micNo(e,function(){micToggle(box,btn,after,mode);});
  });`],
// a recording dropped half way still hands over its last piece
[R`if(ev.data&&ev.data.size)_micChunks.push(ev.data);`, R`if(_micChunks&&ev.data&&ev.data.size)_micChunks.push(ev.data);`],
];
let s = fs.readFileSync(F, 'utf8');
for (const [a, b] of REV ? [...P].reverse().map(([x, y]) => [y, x]) : P) {
  const n = s.split(a).length - 1;
  if (n !== 1) { console.error(`expected once, found ${n}: ${a.slice(0, 90)}`); process.exit(1); }
  s = s.replace(a, () => b);
}
fs.writeFileSync(F, s);
console.log((REV ? 'reversed ' : 'applied ') + P.length);
