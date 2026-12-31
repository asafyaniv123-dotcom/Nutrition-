/* fit-talk-nofood: "what to eat now?" leaves the talk about a workout (Asaf, 31 Dec: it is cut off from the workout and helps with nothing).
 * Keys: node tools/add-keys-fit-talk-nofood.mjs. Test: node tools/test-fit-talk.mjs
 * Run: node tools/patches/fit-talk-nofood.mjs [file] [--reverse]   (the reverse reads the removed lines from this file)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const R = String.raw;
const PAIRS = [
  [R`  {k:'prog',t:function(){return _t('איך התקדמתי?');},h:ftkProg},
  {k:'food',t:function(){return _t('מה כדאי לאכול עכשיו?');},h:ftkFood}
`, R`  {k:'prog',t:function(){return _t('איך התקדמתי?');},h:ftkProg}
`],
  [R`/* 20 to 40 g of protein in the meal after: the ISSN's position on protein and exercise (2017). Not said to somebody
   whose kidneys ask for less protein. The foods' figures are the food table's. */
function ftkFood(e){
  if(Date.now()-e.date>6*36e5||typeof hlHas==='function'&&hlHas('ckd'))return '';
  var p=targetsAreGuessed()?0:coachLeft(todayStr()).p,g=function(n){return _t('{n} גרם',{n:n});};
  return '<div class="wtk-big" data-fall><b>'+_t('{a} עד {b} גרם חלבון',{a:20,b:40})+'</b><span>'+_t('בארוחה הקרובה')+'</span></div><div class="wtk-l" data-fall>'+
    ftkRow('',_t('קופסת טונה'),'',g(25))+ftkRow('',_t('גביע קוטג׳, 250 גרם'),'',g(27))+ftkRow('',_t('חזה עוף, 120 גרם'),'',g(37))+'</div>'+
    (p>0?'<p class="wtk-n" data-fall>'+esc(_t('נשארו לך היום {n} גרם חלבון.',{n:p}))+'</p>':'')+
    '<div class="wtk-act wtk-w" data-fall><button class="y" onclick="ftkMeal()">'+_t('לרשום ארוחה')+'</button></div>';
}
function ftkMeal(){enterModule('nutrition');setTimeout(function(){var i=document.getElementById('co-in');if(i){i.scrollIntoView({block:'center'});i.focus();}},420);}
/* ── how am I doing ──`, R`/* ── how am I doing ──`],
  [R`  'נשארו לך היום {n} גרם חלבון.':{one:'נשאר לך היום גרם אחד של חלבון.',other:'נשארו לך היום {n} גרם חלבון.'},
  'הבנתי {n} דברים':{one:'הבנתי דבר אחד',two:'הבנתי שני דברים',other:'הבנתי {n} דברים'},`, R`  'הבנתי {n} דברים':{one:'הבנתי דבר אחד',two:'הבנתי שני דברים',other:'הבנתי {n} דברים'},`]
];
let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of rev ? [...PAIRS].reverse().map(([a, b]) => [b, a]) : PAIRS) {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(n + ' x ' + a.slice(0, 90));
  s = s.replace(a, () => b);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + PAIRS.length + ' pairs to ' + file);
