// ai-consent.mjs - before anything the person wrote, said or photographed goes to an AI for the first time, the app asks
// (App Store 5.1.2(i); Asaf, 27 Dec, the plan for a paid app). One seam: every model call already goes through fetch to
// SYNC_SERVER, so the question sits there and no screen has to remember it. Runs after one-plan.mjs.
// Words: tools/lang-one-plan.mjs. Check: tools/test-one-plan.mjs
import fs from 'fs';
const F='dev/index.html';
const NEW=`/* ── WHAT GOES TO AN AI, AND THE YES BEFORE IT ── (27 Dec)
   The first call to a route that reads the person's words waits here for an answer, whichever screen made it. Yes is kept
   until it is switched off in settings. After a no, something the person asks for by hand asks again; the calls the app
   makes by itself (AIC_QUIET) stay silent. A refused call answers 451, so every screen's own "could not answer" runs. */
var AIC_KEY='ai_ok',AIC_ROUTES=['coach','see','vision','plan','week','beem','act','transcribe','say','recipe','analyze','ask','estimate','parts','route','schedule','fitcmd','parse','match','cross'],
    AIC_QUIET=['week','say','match','cross'],_aicWait=null,_aicSay=null;
function aicOk(){try{return localStorage.getItem(AIC_KEY)==='1';}catch(e){return false;}}
function aicSet(v){try{localStorage.setItem(AIC_KEY,v?'1':'0');}catch(e){}if(document.getElementById('settings-view'))try{renderSettings();}catch(x){}}
function aicRoute(s){
  if(!SYNC_SERVER||s.indexOf(SYNC_SERVER+'/')!==0)return '';
  var r=s.slice(SYNC_SERVER.length+1).split(/[?#\\/]/)[0];
  return AIC_ROUTES.indexOf(r)>=0?r:'';
}
function aicAsk(){
  if(_aicWait)return _aicWait;
  _aicWait=new Promise(function(done){
    _aicSay=function(yes){
      var e=document.getElementById('aic');if(e)e.remove();
      _aicWait=null;_aicSay=null;aicSet(yes);
      if(!yes)showToast(_t('ה־AI נשאר כבוי. אפשר להדליק אותו בהגדרות.'));
      done(yes);
    };
    document.body.insertAdjacentHTML('beforeend','<div class="olp" id="aic"><div class="olp-box" role="dialog" aria-modal="true" aria-labelledby="aic-t">'+
      '<p class="olp-t" id="aic-t">'+_t('לפני שה־AI עונה')+'</p>'+
      '<p class="olp-s">'+_t('כדי לענות, נשלח ל־AI מה שכתבת, אמרת או צילמת, יחד עם הפרטים מהיומן שהתשובה צריכה.')+'</p>'+
      '<p class="olp-s">'+_t('מי שמעבד את זה: {a} ו־{b}. רק כדי לענות לך, והשרת שלנו לא שומר את התוכן.',{a:'Anthropic (Claude)',b:'Google (Gemini)'})+'</p>'+
      '<button class="olp-cta" onclick="_aicSay(true)">'+_t('זה בסדר, להמשיך')+'</button>'+
      '<button class="rf-ghost" onclick="_aicSay(false)">'+_t('לא עכשיו')+'</button>'+
      '<div class="olp-l"><button onclick="pplOpenExt(OLP_PRIVACY)">'+_t('פרטיות')+'</button></div></div></div>');
  });
  return _aicWait;
}
(function(){
  var f=window.fetch;if(!f)return;
  window.fetch=function(u,o){
    var me=this,args=arguments,r='';
    try{r=aicRoute(String((u&&u.url)||u));}catch(e){}
    if(!r||aicOk())return f.apply(me,args);
    var no=function(){return new Response('{"error":"consent"}',{status:451,headers:{'Content-Type':'application/json'}});},was=null;
    try{was=localStorage.getItem(AIC_KEY);}catch(e){}
    if(was==='0'&&AIC_QUIET.indexOf(r)>=0)return Promise.resolve(no());
    return aicAsk().then(function(yes){return yes?f.apply(me,args):no();});
  };
})();
function aicSetRow(){
  return '<button class="set-hl" onclick="aicSet(!aicOk())" aria-pressed="'+aicOk()+'"><span><b>'+_t('שליחת מידע ל־AI')+'</b><i>'+
    _t('מה שכתבת, אמרת או צילמת נשלח כדי לענות לך')+'</i></span><em>'+(aicOk()?_t('פעיל'):_t('כבוי'))+'</em></button>';
}
`;
const P=[
 ["/* the two moments it is offered: the first evening closed",NEW+"/* the two moments it is offered: the first evening closed"],
 ["  h+=olpSetRow();\n","  h+=olpSetRow()+aicSetRow();\n"],
];
let s=fs.readFileSync(F,'utf8');
for(const [o,n] of P){const c=s.split(o).length-1;if(c!==1)throw new Error('anchor x'+c+': '+o.slice(0,70));s=s.replace(o,()=>n);}
fs.writeFileSync(F,s);console.log('applied');
