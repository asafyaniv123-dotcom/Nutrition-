// ai-cap.mjs - what the app says when the money guard (push-server/src/budget.js) refuses, and the trial's allowance said
// before it starts (Asaf, 27 Dec: a free week must not be able to ruin him). Runs after ai-consent.mjs.
//   node tools/patches/ai-cap.mjs [--reverse]     Words: tools/lang-ai-cap.mjs     Check: tools/test-one-plan.mjs
import fs from 'fs';
const F='dev/index.html',back=process.argv.includes('--reverse');
const NEW=`/* ── THE AI RAN OUT ── (27 Dec) a refusal of the money guard is a 429 with cap: 'trial' or 'month'. Every screen already
   has its line for a 429; aiLim gives it the true one, because a purse does not come back tomorrow. */
var _aiCap='',AI_TRY_N=20;
function aiLim(s){
  return _aiCap==='trial'?_t('נגמר ה־AI של שבוע הניסיון. כל השאר ממשיך לעבוד, וה־AI חוזר כשהמנוי מתחיל.')
    :_aiCap==='month'?_t('נגמר ה־AI של החודש. כל השאר ממשיך לעבוד.'):s;
}
(function(){
  var f=window.fetch;if(!f)return;
  window.fetch=function(u){
    var p=f.apply(this,arguments);
    try{if(!aicRoute(String((u&&u.url)||u)))return p;}catch(e){return p;}
    return p.then(function(r){
      if(r.status!==429)return r;
      return r.clone().json().then(function(j){_aiCap=(j&&j.cap)||'';return r;},function(){return r;});
    });
  };
})();
`;
const A="/* the two moments it is offered: the first evening closed";
const FINE="_t('{n} הימים הראשונים חינם, והחיוב מתחיל רק אחריהם.',{n:fr})+' '";
const RE=/_t\('הגעת ל(?:מגבלה של היום|מכסה היומית של [א-ת]+)\.'\)/g;
/* a food search asks a model only to put the word in Latin letters: not before the yes to the AI */
const VIA="body:JSON.stringify({q:term,country:tag,via:1})",VIA2="body:JSON.stringify({q:term,country:tag,via:aicOk()?1:0})";
let s=fs.readFileSync(F,'utf8');
const one=(o,n)=>{const c=s.split(o).length-1;if(c!==1)throw new Error('anchor x'+c+': '+o.slice(0,70));s=s.replace(o,()=>n);};
if(back){
  one(VIA2,VIA);
  one(NEW,'');s=s.replace(/aiLim\((_t\('הגעת ל[^']+'\))\)/g,'$1');
  one(FINE+"+_t('בשבוע הזה ה־AI מוגבל לכ־{n} פעולות, וכל השאר פתוח.',{n:AI_TRY_N})+' '",FINE);
}else{
  one(VIA,VIA2);
  one(FINE,FINE+"+_t('בשבוע הזה ה־AI מוגבל לכ־{n} פעולות, וכל השאר פתוח.',{n:AI_TRY_N})+' '");
  const n=(s.match(RE)||[]).length;if(n!==15)throw new Error('limit lines: '+n);
  s=s.replace(RE,(m)=>'aiLim('+m+')');
  one(A,NEW+A);
}
fs.writeFileSync(F,s);console.log(back?'reversed':'applied');
