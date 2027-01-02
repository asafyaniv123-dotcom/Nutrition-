/* ai-door: the yes to the AI is given once, on one screen at the start of the app, and no area asks again (Asaf, 2 Jan: an approval in
 * nutrition, then in fitness, then in the closet is a burden). Somebody already here gets the same screen once. After a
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
.dr2.at-ai .dr-beem{left:16px;top:16px;transform:scale(.36)}
[dir=ltr] .dr2.at-ai .dr-beem{left:calc(100% - 99px)}
.prv-h{flex:none;min-height:76px;padding-inline-end:88px;display:flex;flex-direction:column;justify-content:center}
.prv-h b{font-size:25px;font-weight:800;line-height:1.2;letter-spacing:-.3px}.prv-h span{font-size:14px;line-height:1.4;color:var(--nu-muted);margin-top:3px}
.prv{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;margin:10px -8px 0;padding:4px 8px 26px;text-align:start;
  -webkit-mask:linear-gradient(transparent,#000 14px,#000 calc(100% - 34px),transparent);mask:linear-gradient(transparent,#000 14px,#000 calc(100% - 34px),transparent)}
.prv h3{display:flex;align-items:center;gap:6px;margin:20px 0 4px;font-size:16px;font-weight:800;line-height:1.3}.prv h3:first-child{margin-top:8px}
.prv .ws-pz{--z:44px;margin:-6px 0;margin-inline-start:-8px;background-color:#ece3d4;background-blend-mode:multiply;filter:brightness(1.14)}
.prv p{margin:0 0 8px;font-size:14px;font-weight:500;line-height:1.55;text-wrap:pretty}
.prv a{color:inherit;font-weight:700;text-decoration:underline;text-underline-offset:2px}
.prv-k{flex:none;font-size:13px;font-weight:600;line-height:1.45;color:var(--nu-muted);text-align:center;margin:8px 0 10px}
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
`, R`/* THE WHOLE PRIVACY TEXT, AND ONE YES (2 Jan): what goes to the AI first, then everything else, in one scroll; the answer stays at the
   bottom. PRV_KEY holds the version of the text that was answered. The page on the site (site/privacy) must say the same. */
var PRV_KEY='privacy_ok',PRV_V='1';
function aicNew(){try{return !!SYNC_SERVER&&localStorage.getItem(PRV_KEY)!==PRV_V;}catch(e){return false;}}
function aicDoorHTML(){
  function h(ic,t){return '<h3><i class="ws-pz" style="'+rfPzStyle(ic)+'"></i>'+t+'</h3>';}
  function p(t){return '<p>'+t+'</p>';}
  function co(n){return '<b>'+n+'</b>';}
  return '<div class="prv-h"><b>'+_t('פרטיות והסכמה')+'</b><span>'+_t('אישור אחד, לכל האפליקציה.')+'</span></div><div class="prv" tabindex="0">'+[
    h('spark',_t('מה נשלח ל־AI, ולמי')),
    p(_t('כדי לענות לך, נשלח ל־AI מה שכתבת, אמרת או צילמת, והפרטים מהאפליקציה שהתשובה צריכה.')),
    p(_t('המידע מגיע אל {a} ואל {b}, דרך השרת שלנו. השרת שלנו לא שומר את התוכן.',{a:co('Anthropic (Claude)'),b:co('Google (Gemini)')})),
    p(_t('לפי התנאים שלהן, שתי החברות לא מאמנות על התוכן הזה מודלים. הן יכולות לשמור אותו לזמן מוגבל, למשל כדי למנוע שימוש לרעה.')),
    p(_t('זה כולל: מה שכתבת או אמרת על אוכל, תמונות של אוכל ותוויות, בקשות במסך הבית ובתכנון, הקלטות קול, האימונים והשיחה עליהם, תמונות של בגדים בארון, סיכום השבוע והתשובות של מיפ. חלק מזה נשלח מעצמו, למשל כדי להכין את סיכום השבוע.')),
    p(_t('מצב בריאותי, כמו סוכרת או הריון, נשלח רק אם הדלקת את האפשרות "שהמאמן ידע". ריצות, מרחקים וצעדים מ־Apple Health נשלחים רק אם חיברת אותו, כדי שמיפ יוכל לדבר איתך עליהם.')),
    h('hands',_t('מה נשמר בטלפון')),
    p(_t('היומן, הארוחות, האימונים, הבגדים, האנשים, התוכניות, התמונות, הסרטונים, פרטי הבריאות, ההגדרות והשם שלך נשמרים בטלפון.')),
    h('cloud',_t('התחברות וגיבוי')),
    p(_t('כשמתחברים עם Apple או Google, נשמר אצלנו רק קוד שנוצר מהחשבון, בלי כתובת המייל.')),
    p(_t('הגיבוי מוצפן עוד בטלפון, ונשמר מוצפן אצל Cloudflare. המפתח שלו שמור בשרת שלנו, כדי שהכול יחזור בטלפון חדש. טכנית אנחנו יכולים לפתוח אותו, ואנחנו לא עושים את זה. אפשר למחוק את הגיבוי בהגדרות.')),
    h('steps','Apple Health'),
    p(_t('אם מחברים אותו, האפליקציה קוראת ממנו ריצות, הליכות, רכיבות, שחייה וצעדים. היא לא כותבת בו דבר, והמידע לא משמש לפרסום. אפשר להפסיק בכל רגע באפליקציית Health.')),
    h('bubble',_t('עוד דברים שיוצאים מהטלפון')),
    p(_t('חיפוש אוכל וברקוד: נשלחים ל־Open Food Facts.')),
    p(_t('תיקון של אוכל שנרשם לא נכון: נשמר 90 יום, כדי לשפר את הזיהוי.')),
    p(_t('נתוני שימוש: כמה פעמים נפתחה האפליקציה, באילו אזורים ובאיזו שפה, וכמה שימוש היה ב־AI. בלי שום תוכן, תחת מספר אקראי, ל־120 יום. דיווח על תקלה נשמר 60 יום.')),
    p(_t('תזכורת בדפדפן: השעה, אזור הזמן והכתובת לשליחה, עד שמכבים אותה. אימון משותף: התוכנית והשם שבחרת להציג, ליום אחד.')),
    p(_t('יומן Google, אם מחברים אותו: האירועים עוברים ישירות בין הטלפון ל־Google. חיפוש שיר נשלח ל־Apple, ותצוגה של סרטון מגיעה מ־YouTube.')),
    p(_t('כתובת הרשת שלך (IP) משמשת רק להגבלת עומס, ונמחקת אחרי יומיים.')),
    h('heart',_t('מה אנחנו לא עושים')),
    p(_t('אין פרסומות ואין מעקב לפרסום. אנחנו לא מוכרים את המידע שלך ולא מעבירים אותו לשיווק.')),
    h('star',_t('הבחירה שלך')),
    p(_t('אפשר לכבות את השליחה ל־AI בכל רגע בהגדרות, וכל השאר ממשיך לעבוד. מחיקת האפליקציה מוחקת את מה ששמור בטלפון, ואת הגיבוי מוחקים לפני כן בהגדרות.')),
    p(_t('האפליקציה לא מיועדת לילדים מתחת לגיל 13. אם משהו חשוב כאן ישתנה, נודיע על זה באפליקציה. שאלות ובקשות: {mail}',{mail:'<a href="mailto:hello@olimei.app" dir="ltr">hello@olimei.app</a>'})),
    p('<a href="'+OLP_PRIVACY+'" onclick="pplOpenExt(this.href);return false">'+_t('מדיניות הפרטיות באתר')+'</a>')].join('')+'</div>'+
    '<div class="prv-k">'+_t('האישור כולל את מדיניות הפרטיות ואת השליחה ל־AI.')+'</div>'+
    '<button class="dr-btn" onclick="aicDoor(1)">'+_t('קראתי ומקובל עליי')+'</button>'+
    '<button class="dr-later" onclick="aicDoor(0)">'+_t('לאשר בלי לשלוח ל־AI')+'</button>';
}
function aicDoor(yes){
  try{localStorage.setItem(PRV_KEY,PRV_V);}catch(e){}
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
  if(localStorage.getItem(AIC_KEY)!==null)return aicBar();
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
