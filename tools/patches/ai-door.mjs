/* ai-door: the yes to the AI is given once, on one screen at the start of the app, and no area asks again (Asaf, 2 Jan: an approval in
 * nutrition, then in fitness, then in the closet is a burden). Somebody already here who never answered gets the same screen once. After a
 * no, no window: a thin bar with "turn on". The rest of the first run is untouched (28 Dec).
 * Keys: node tools/add-keys-ai-door.mjs. Test: node tools/test-ai-door.mjs
 * Run: node tools/patches/ai-door.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const R = String.raw;
const PAIRS = [
  // the screen
  [R`.dr2.at-acct .dr-body{padding-top:296px}
`, R`.dr2.at-acct .dr-body{padding-top:296px}
.dr2.at-ai .dr-beem{left:calc(50% - 69px);top:34px;transform:scale(.6)}
.dr2.at-ai .dr-body{padding-top:180px}
.dr-ai{display:flex;flex-direction:column;gap:26px;text-align:start;margin:2px 2px 0}
.dr-ai>div{display:flex;align-items:center;gap:12px}
.dr-ai .ws-pz{--z:62px;margin:-6px 0;background-color:#ece3d4;background-blend-mode:multiply;filter:brightness(1.14)}
.dr-ai b{display:block;font-size:17px;font-weight:800;line-height:1.3}
.dr-ai small{display:block;font-size:15px;font-weight:600;line-height:1.45;color:var(--nu-muted);margin-top:2px;text-wrap:pretty}
.dr-ai-l{font-size:13px;line-height:1.5;color:var(--nu-muted);text-align:center;margin:14px 0 12px;flex:0 0 auto}
.dr-ai-l a{color:inherit;text-decoration:underline;text-underline-offset:2px}
@media (max-height:720px){.dr2.at-ai .dr-beem{top:14px;left:calc(50% - 46px);transform:scale(.4)}.dr2.at-ai .dr-body{padding-top:88px}.dr2.at-ai .dr-q2{font-size:25px}.dr2.at-ai .dr-w2{margin-bottom:14px}.dr-ai{gap:9px}.dr-ai .ws-pz{--z:48px}.dr-ai small{font-size:14px;line-height:1.35}.dr-ai-l{margin:8px 0}}
#aic-s{z-index:9999;background:#f6f4ef;color:#4a453f;font-size:15px;box-shadow:0 10px 26px rgba(74,69,63,.22)}#aic-s .undo-b{font:inherit;font-weight:800;color:#4a453f}#aic-s .undo-t{white-space:normal}#aic-s .undo-run{animation-duration:7s;background:#e8c162}
`],
  // its place: after the language and the sign-in, before anything is asked
  [R`bkaLive()&&!bkaSess()?['acct']:[],['name']);`, R`bkaLive()&&!bkaSess()?['acct']:[],aicNew()?['ai']:[],['name']);`],
  [R`  if(step==='acct')return bkaAcctHTML();
`, R`  if(step==='acct')return bkaAcctHTML();
  if(step==='ai')return aicDoorHTML();
`],
  [R`step==='why'||step==='hi'||step==='acct')doorBeem('smile');`, R`step==='why'||step==='hi'||step==='acct'||step==='ai')doorBeem('smile');`],
  // already here: once, after the sign-in when that is due too
  [R`      else if(bkaLive()&&!bkaSess())bkaGate();
`, R`      else if(bkaLive()&&!bkaSess())bkaGate();
      else if(aicNew())aicGate();
`],
  [R`function bkaGateClose(){
  _dr.gate=0;`, R`function bkaGateClose(){
  if(aicNew())return aicGate();
  _dr.gate=0;`],
  // no second window
  [R`After a no, something the person asks for by hand asks again; the calls the app
   makes by itself (AIC_QUIET) stay silent. A refused call`, R`It is given once, on the door's own screen (aicDoorHTML, 2 Jan), and
   no area asks again. After a no there is no window: something asked for by hand shows a thin bar with "turn on", and the
   calls the app makes by itself (AIC_QUIET) stay silent. The window is left for a screen opened around the door. A refused call`],
  [R`function aicAsk(){
  if(_aicWait)return _aicWait;
`, R`function aicNew(){try{return !!SYNC_SERVER&&localStorage.getItem(AIC_KEY)===null;}catch(e){return false;}}
function aicDoorHTML(){
  function row(ic,t,s){return '<div><i class="ws-pz" style="'+rfPzStyle(ic)+'"></i><span><b>'+t+'</b><small>'+s+'</small></span></div>';}
  return '<div class="dr-body"><div class="dr-q2">'+_t('הפרטיות שלך, באישור אחד')+'</div>'+
    '<div class="dr-w2">'+_t('פעם אחת לתזונה, לכושר, לארון ולכל השאר.')+'</div><div class="dr-ai">'+
    row('hands',_t('היומן האישי שלך'),bkaLive()?_t('נשמר בטלפון, והגיבוי שלו מוצפן.'):_t('נשמר בטלפון שלך.'))+
    row('bubble',_t('מה נשלח ל־AI'),_t('מה שכתבת, אמרת או צילמת, והפרטים מהיומן שהתשובה צריכה.'))+
    row('spark',_t('מי מקבל את זה'),_t('{a} ו־{b}, רק כדי לענות לך. השרת שלנו לא שומר את התוכן.',{a:'Anthropic (Claude)',b:'Google (Gemini)'}))+'</div></div>'+
    '<div class="dr-ai-l">'+_t('אפשר לשנות בכל רגע בהגדרות.')+' <a href="'+OLP_PRIVACY+'" onclick="pplOpenExt(this.href);return false">'+_t('מדיניות הפרטיות')+'</a></div>'+
    '<button class="dr-btn" onclick="aicDoor(1)">'+_t('מקובל עליי, להמשיך')+'</button>'+
    '<button class="dr-later" onclick="aicDoor(0)">'+_t('להמשיך בלי AI')+'</button>';
}
function aicDoor(yes){
  aicSet(!!yes);
  if(_dr.gate===2){_dr.gate=0;document.getElementById('door').remove();document.body.classList.remove('mod-door');}   // whatever was opened under it stays
  else if(_dr.gate)bkaGateClose();
  else doorNext();
}
/* somebody already here: the one screen, by itself */
function aicGate(){
  if(!document.getElementById('door')){doorOpen();_dr.gate=2;}
  _doorSteps=['ai'];_doorStep=0;doorPaint();
}
/* it was a no: a thin bar, and the same request goes on if it is turned on */
function aicBar(){
  _aicWait=new Promise(function(done){
    var t=setTimeout(function(){_aicSay(false);},7000);
    _aicSay=function(yes){
      var e=document.getElementById('aic-s');if(e)e.remove();
      clearTimeout(t);_aicWait=null;_aicSay=null;if(yes)aicSet(true);
      done(yes);
    };
    document.body.insertAdjacentHTML('beforeend','<div class="undo-bar" id="aic-s" role="status"><span class="undo-t">'+_t('ה־AI כבוי')+'</span>'+
      '<button class="undo-b" onclick="_aicSay(true)">'+_t('להדליק')+'</button><i class="undo-run"></i></div>');
  });
  return _aicWait;
}
function aicAsk(){
  if(_aicWait)return _aicWait;
  if(!aicNew())return aicBar();
`],
];
let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of rev ? [...PAIRS].reverse().map(([a, b]) => [b, a]) : PAIRS) {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(n + ' x ' + a.slice(0, 90));
  s = s.replace(a, () => b);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + PAIRS.length + ' pairs to ' + file);
