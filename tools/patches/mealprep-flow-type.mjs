/* mealprep-flow-type: Asaf on the phone, 13 Dec (IMG_6272-6273). On top of mealprep-flow-fixes.mjs.
 * 1 "במקום העוד סוג, תכתוב: לדוגמה: יוגורט עם גרנולה" - the meal's question is answered by typing, right
 *   there: a field whose placeholder is an example for that meal, Enter or "+" adds it, the field stays for
 *   the next kind. A name that is a saved recipe or product is linked to it (its values, its ingredients).
 *   Text left in the field when "הבא" is pressed is added, not lost.
 * 2 "המוצרים שם מרגישים לא קשורים ... לא צריך להעמיס" - so the steps no longer open the meal sheet at all.
 * 3 "אפשרות לכמה חטיפים" - the snack question asks how many a day (1-3); the kinds rotate over them, as
 *   snack, snack2, snack3, each logged in יומי as a snack.
 * Run: node tools/patches/mealprep-flow-type.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const JS = String.raw`/* a kind, typed: linked to a saved recipe or product when it is one by name */
function mpwExample(s){return s==='breakfast'?_t('לדוגמה: יוגורט עם גרנולה'):s==='lunch'?_t('לדוגמה: עוף עם אורז'):
  s==='dinner'?_t('לדוגמה: סלט וחביתה'):_t('לדוגמה: תפוח');}
function mpwWizType(s,quiet){
  var el=document.getElementById('mpw-wi'),v=el?el.value.trim().slice(0,120):'';if(!v)return;
  var lv=v.toLowerCase(),it=null;
  loadRecipes().forEach(function(r){if(!it&&r&&r.title&&String(r.title).trim().toLowerCase()===lv)it={t:r.title,src:'r',id:r.id};});
  if(!it)myProdLoad().forEach(function(p){if(!it&&p&&p.name&&String(p.name).trim().toLowerCase()===lv)it={t:p.name,src:'p',id:p.id};});
  it=it||{t:v,src:'x'};
  var o=mpwLoad();if(!o.wiz)return;var L=o.wiz.opts[s]=o.wiz.opts[s]||[];
  if(!L.some(function(y){return mpwSame(it,y);}))L.push(it);mpwSave(o);
  if(quiet)return;
  renderWeekPlan();var x=document.getElementById('mpw-wi');if(x)x.focus();
}
`;

const CSS = String.raw`/* the meal's question answered by typing (13 Dec, after the phone) */
html body.mod-nutrition .mpw-wi{margin:0 0 16px}
html body.mod-nutrition .mpw-wi button{font-size:20px;padding:11px 18px}
`;

const PAIRS = [
  ["    h+='<button class=\"mpw-more\" onclick=\"mpwWizAdd(\\''+s+'\\')\"><i>+</i>'+_t('עוד סוג')+'</button>';\n",
   "    h+='<div class=\"mpw-write mpw-wi\"><input id=\"mpw-wi\" type=\"text\" enterkeyhint=\"done\" placeholder=\"'+esc(mpwExample(s))+'\"'+\n" +
   "       ' onkeydown=\"if(event.key===\\'Enter\\')mpwWizType(\\''+s+'\\')\"><button onclick=\"mpwWizType(\\''+s+'\\')\" aria-label=\"'+esc(_t('להוסיף'))+'\">+</button></div>';\n"],
  ["    h+=head(mpwAskTitle(s),_t('אחת או כמה. הן יתחלפו לאורך הימים.'));\n",
   "    h+=head(mpwAskTitle(s),_t('אחת או כמה. הן יתחלפו לאורך הימים.'));\n" +
   "    if(s==='snack'){h+='<div class=\"mpw-lab\">'+_t('כמה חטיפים ביום?')+'</div><div class=\"mpw-chips\">';\n" +
   "      [1,2,3].forEach(function(n){h+='<button class=\"mpw-chip'+((w.nsnack||1)===n?' on':'')+'\" onclick=\"mpwWizSet(function(w){w.nsnack='+n+'})\">'+nfmt(n)+'</button>';});\n" +
   "      h+='</div>';}\n"],
  ["function mpwWizNext(){\n  var o=mpwLoad(),w=o.wiz;if(!w)return;\n",
   "function mpwWizNext(){\n" +
   "  var pe=document.getElementById('mpw-wi'),o0;   // a kind still in the field is added, not lost\n" +
   "  if(pe&&pe.value.trim()&&(o0=mpwLoad()).wiz&&o0.wiz.step==='meal')mpwWizType(mpwWizMeals(o0.wiz)[o0.wiz.q],1);\n" +
   "  var o=mpwLoad(),w=o.wiz;if(!w)return;\n"],
  ["  if(L.track!=null)w.track=L.track;\n",
   "  if(L.track!=null)w.track=L.track;\n  if(L.nsnack)w.nsnack=L.nsnack;\n"],
  ["track:w.track,opts:w.opts,at:w.at,mins:w.mins,ahead:w.ahead};\n",
   "track:w.track,opts:w.opts,at:w.at,mins:w.mins,ahead:w.ahead,nsnack:w.nsnack||1};\n"],
  ["      o.days[d][s]=it;}\n    o.prep[s]=w.ahead[s]===1?1:0;\n",
   "      o.days[d][s]=it;\n" +
   "      /* more than one snack a day: the kinds go on rotating over them */\n" +
   "      if(s==='snack')for(var c=2;c<=(w.nsnack||1);c++){var e=JSON.parse(JSON.stringify(list[n%list.length]));n++;delete e.left;e.prep=it.prep;o.days[d]['snack'+c]=e;}}\n" +
   "    o.prep[s]=w.ahead[s]===1?1:0;\n"],
  ["var MPW_KEY='meal_plan',MPW_SLOTS=['breakfast','lunch','snack','dinner'];",
   "var MPW_KEY='meal_plan',MPW_SLOTS=['breakfast','lunch','snack','snack2','snack3','dinner'];"],
  ["k==='snack'?_t('חטיף'):_t('ערב|ארוחה');}",
   "k.indexOf('snack')===0?_t('חטיף'):_t('ערב|ארוחה');}"],
  ["  function rows(x){return MPW_ORDER.filter(function(k){",
   "  function rows(x){return MPW_ORDER.concat(['snack2','snack3']).filter(function(k){"],
  ["kind:slot,time:fmtTime(),at:Date.now()});",
   "kind:slot.replace(/\\d$/,''),time:fmtTime(),at:Date.now()});"],
  ["  _coachKind=slot;el.value=_t('אכלתי {x}',{x:it.t});coachSend();",
   "  _coachKind=slot.replace(/\\d$/,'');el.value=_t('אכלתי {x}',{x:it.t});coachSend();"],
  ["/* the kinds she gave, alternating over the days she chose. A recipe that\n",
   JS + "/* the kinds she gave, alternating over the days she chose. A recipe that\n"],
  ["html body.mod-nutrition .mpw-pel{", CSS + "html body.mod-nutrition .mpw-pel{"],
];

let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of PAIRS) {
  const from = rev ? b : a, to = rev ? a : b;
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor count', n, JSON.stringify(from.slice(0, 90))); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log(rev ? 'reversed' : 'applied', PAIRS.length);
