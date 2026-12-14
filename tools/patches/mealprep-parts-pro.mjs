/* mealprep-parts-pro (14 Dec; Asaf: "if I wrote chicken with rice it should know I need chicken and rice;
 * shakshuka means eggs and more - when there is no recipe, Olimei understands it and builds the shopping
 * list. And the whole of meal prep is Pro only").
 * - The shopping list asks /parts once for every dish written in her own words that it has never seen, and
 *   keeps the answer by the dish's name (o.aip). Each answer is per serving, multiplied by how many times the
 *   dish is planned and merged by name: one line for the eggs of the shakshuka and of the omelette. Pantry
 *   staples go to their own group, uncounted. A dish whose ingredients she wrote herself keeps them; a dish
 *   Olimei could not read stays under "what you wrote", with the parts button as before.
 * - Meal prep opens only with Olimei Pro, where the paywall is asked at all (the iPhone app, paywall on,
 *   store wired - the same three conditions as the rest of the subscription). The web is never asked.
 * Run: node tools/patches/mealprep-parts-pro.mjs [file] [--reverse]   (file defaults to dev/index.html)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const PAIRS = [
  [`function olpLocked(){return _olp.on&&!!olpStore()&&olpTrialOver()&&olpLevel()==='none';}`,
   `function olpLocked(){return _olp.on&&!!olpStore()&&olpTrialOver()&&olpLevel()==='none';}
/* a Pro feature (meal prep, 14 Dec): asked only where the paywall is asked at all */
function olpNeedsPro(){return _olp.on&&!!olpStore()&&olpLevel()!=='pro';}`],
  [`  var own=[],G2=[],parts=o.parts||{};
  xo.forEach(function(k){var lk=k.toLowerCase(),d={k:lk,t:k};
    if(parts[lk]&&parts[lk].length)`,
   `  var own=[],G2=[],parts=o.parts||{},aip=o.aip||{},A={},ao=[],S={},so=[];
  xo.forEach(function(k){var lk=k.toLowerCase(),d={k:lk,t:k},ai=aip[lk];
    if(!(parts[lk]&&parts[lk].length)&&ai&&ai.length){ai.forEach(function(p){var key=String(p.t).toLowerCase()+'|'+(p.s?'':p.u||'');
      if(p.s){if(!S[key]){S[key]={k:'s:'+key,t:p.t,q:''};so.push(key);}return;}
      if(!A[key]){A[key]={t:p.t,u:p.u||'',q:0};ao.push(key);}A[key].q+=(+p.q||0)*xc[k];});}
    else if(parts[lk]&&parts[lk].length)`],
  [`  if(own.length)G.push({h:_t('מה שכתבת'),it:own});
  G=G.concat(G2);`,
   `  if(ao.length)G.push({h:_t('בשביל המנות שתכננת'),it:ao.map(function(key){var a=A[key];
    return {k:'a:'+key,t:a.t,q:a.q?nfmt(mpwBuy(a.q))+(a.u?' '+a.u:''):''};})});
  if(own.length)G.push({h:_t('מה שכתבת'),it:own});
  if(so.length)G.push({h:_t('כדאי לבדוק שיש בבית'),it:so.map(function(key){return S[key];})});
  G=G.concat(G2);`],
  [`  if(n)h+='<div class="mpw-hint">'+_t('החלקה על פריט מסמנת שיש אותו בבית')+'</div>';`,
   `  if(n)h+='<div class="mpw-hint">'+_t('החלקה על פריט מסמנת שיש אותו בבית')+'</div>';
  if(_mpwAipBusy)h+='<div class="mpw-hint">'+_t('אולימיי מפרקת את המנות למצרכים…')+'</div>';`],
  [`function mpwShopRender(){
`,
   `function mpwShopRender(){
  mpwAiParts();   // first, so the list that is drawn already says it is being asked
`],
  [`/* a dish in her own words, broken into what it needs - kept by the dish's name */
var _mpwDishes=[],_mpwParts=null;`,
   `/* a dish in her own words, broken into what it needs - kept by the dish's name */
var _mpwDishes=[],_mpwParts=null;
/* ...and by Olimei, for every dish she did not break down herself: asked once per name, kept in o.aip.
   A dish the answer leaves out is kept as [] - asked once, never in a loop. */
var _mpwAipBusy=false,_mpwAipFail=0;
function mpwAiParts(){
  if(_mpwAipBusy||!SYNC_SERVER||Date.now()-_mpwAipFail<60000)return;
  var o=mpwLoad(),aip=o.aip||{},parts=o.parts||{},days=mpwDays(),ask=[],seen={},known={},i,k,x,it,lk;
  for(i=0;i<days.length;i++){x=o.days[days[i]]||{};
    for(k in x){it=x[k];if(!it||!it.t||it.src!=='x')continue;
      lk=String(it.t).trim().toLowerCase();
      if(!lk||seen[lk]||aip[lk]||(parts[lk]&&parts[lk].length))continue;
      seen[lk]=1;ask.push(String(it.t).trim());}}
  if(!ask.length)return;
  ask=ask.slice(0,40);
  for(k in aip)(aip[k]||[]).forEach(function(p){if(p&&p.t)known[p.t]=1;});
  _mpwAipBusy=true;
  var again=function(){if(curTab==='week'&&_mpwView==='shop')mpwShopRender();};
  fetch(SYNC_SERVER+'/parts'+meterQ(),{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({dishes:ask,known:Object.keys(known).slice(0,120),lang:appLang()})})
  .then(function(r){return r.json();}).then(function(j){
    _mpwAipBusy=false;
    if(!j||!j.ok||!j.parts){_mpwAipFail=Date.now();again();return;}
    var o2=mpwLoad();o2.aip=o2.aip||{};
    ask.forEach(function(a){var v=j.parts[a.replace(/\\s+/g,' ').slice(0,80)];
      o2.aip[a.toLowerCase()]=Array.isArray(v)?v.filter(function(p){return p&&p.t;}).map(function(p){
        return {t:String(p.t).slice(0,60),q:+p.q||0,u:String(p.u||'').slice(0,16),s:!!p.s};}):[];});
    mpwSave(o2);again();
  },function(){_mpwAipBusy=false;_mpwAipFail=Date.now();again();});
}`],
  [`function renderWeekPlan(){
  if(_mpwView==='values'&&mpwTracks())return mpwValuesRender();`,
   `/* meal prep is Olimei Pro: where the paywall is asked, the door leads to it */
function mpwProRender(){
  document.getElementById('content').innerHTML='<div class="mpw"><div class="mpw-h1">'+_t('האוכל של השבוע')+'</div>'+
    '<div class="mpw-h2">'+_t('התכנון של השבוע ורשימת הקניות הם חלק מ־{name}.',{name:'Olimei Pro'})+'</div>'+
    '<button class="mpw-done" onclick="olpOpen(\\'pro\\')">'+_t('להמשיך עם {name}',{name:'Olimei Pro'})+'</button>'+
    '<button class="mpw-link" onclick="mpwExit()">'+_t('חזרה')+'</button></div>';
}
function renderWeekPlan(){
  if(olpNeedsPro())return mpwProRender();
  if(_mpwView==='values'&&mpwTracks())return mpwValuesRender();`],
];
let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of PAIRS) {
  const [from, to] = rev ? [b, a] : [a, b];
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor count ' + n + ': ' + from.slice(0, 80)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + PAIRS.length + ' pairs to ' + file);
