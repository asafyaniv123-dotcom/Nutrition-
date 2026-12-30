/* fit-talk: "let's talk about the workout" (Asaf, 29 Dec): the pressed card rises to the top and the questions unroll under it;
 * did I do it right, it hurt here, rest, next workout, progress and food are answered by the app, what is written goes to Mip (/talk). Sources: tools/patches/fit-talk/.
 * Test: node tools/test-fit-talk.mjs, node tools/test-talk-route.mjs
 * Run: node tools/patches/fit-talk.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const src = (n) => fs.readFileSync(new URL('./fit-talk/' + n, import.meta.url), 'utf8');

const PAIRS = [
  [`/* the short summary: everything asked and the way out on one screen */`, src('talk.css') + `/* the short summary: everything asked and the way out on one screen */`],
  [`/* the way into a talk with Mip about this workout: drawn only once there is a talk to open */`, src('talk.js') + `/* the way into a talk with Mip about this workout: drawn only once there is a talk to open */`],
  [`  else if(_fitView==='summary')renderFitSummary();\n`, `  else if(_fitView==='summary')renderFitSummary();\n  else if(_fitView==='talk')renderFitTalk();\n`],
  [`  document.body.classList.toggle('fit-sumv',_fitView==='summary');`, `  document.body.classList.toggle('fit-talk',_fitView==='talk');\n  document.body.classList.toggle('fit-sumv',_fitView==='summary'||_fitView==='talk');`],
  [`'act','transcribe','say','recipe'`, `'act','talk','transcribe','say','recipe'`],
  [`    if(!G[m]){G[m]={n:0,f:H,w:0};K.push(m);}`, `    if(!G[m]){G[m]={n:0,f:H,w:0,x:0};K.push(m);}`],
  [`s.reps<(x.targetReps||10);}))G[m].f=true;`, `s.reps<(x.targetReps||10);}))G[m].f=G[m].x=true;`],
  [`return [{muscle:_t('רגליים'),hours:H?24:0,text:say(H?24:0)}];`, `return [{m:'רגליים',muscle:_t('רגליים'),hours:H?24:0,text:say(H?24:0)}];   // i18n-exempt: the key beside its word`],
  [`return {muscle:_t(m),hours:h,text:say(h)};}`, `return {m:m,muscle:_t(m),hours:h,text:say(h),n:G[m].n,fail:G[m].x,hard:H};}`],
  [`function fsqRestHTML(e){
  var L=fitRestAdvice(e),t='';
  if(!L.length)return '';
  if(e.tread&&!e.tread.plan||fsEasy(e)&&!e.tread&&!e.follow&&fitMetres(e)>0)t=+e.hard>=4?_t('לחזור על אותו אימון, בלי להוסיף.'):+e.hard&&+e.hard<=2?_t('להוסיף 5 דקות.'):_t('אותו אימון. אם זה קל, להוסיף 5 דקות.');
`, `/* the next walk or run, in words */
function fsqNextText(e){
  if(!(e.tread&&!e.tread.plan||fsEasy(e)&&!e.tread&&!e.follow&&fitMetres(e)>0))return '';
  return +e.hard>=4?_t('לחזור על אותו אימון, בלי להוסיף.'):+e.hard&&+e.hard<=2?_t('להוסיף 5 דקות.'):_t('אותו אימון. אם זה קל, להוסיף 5 דקות.');
}
function fsqRestHTML(e){
  var L=fitRestAdvice(e),t='';
  if(!L.length)return '';
  t=fsqNextText(e);
`],
  [`  '{n} ימי מנוחה':{one:'יום מנוחה',`, `  'היו {n} סטים':{one:'היה סט אחד',two:'היו שני סטים',other:'היו {n} סטים'},
  'היו {n} סטים, וחלקם עד הסוף':{one:'היה סט אחד, עד הסוף',two:'היו שני סטים, וחלקם עד הסוף',other:'היו {n} סטים, וחלקם עד הסוף'},
  'היו {n} סטים, והאימון היה קשה':{one:'היה סט אחד, והאימון היה קשה',two:'היו שני סטים, והאימון היה קשה',other:'היו {n} סטים, והאימון היה קשה'},
  'התחזקת ב־{n} תרגילים':{one:'התחזקת בתרגיל אחד',two:'התחזקת בשני תרגילים',other:'התחזקת ב־{n} תרגילים'},
  '{n} סטים של {r}':{one:'סט אחד של {r}',two:'שני סטים של {r}',other:'{n} סטים של {r}'},
  'נשארו לך היום {n} גרם חלבון.':{one:'נשאר לך היום גרם אחד של חלבון.',other:'נשארו לך היום {n} גרם חלבון.'},
  '{n} ימי מנוחה':{one:'יום מנוחה',`],
  [`  if(_exHowOn){try{exHowPaint();}catch(e){}}
}`, `  if(_exHowOn){try{exHowPaint();}catch(e){}}
  if(_fitView==='talk'&&/^tech\\//.test(_ftk.at)){try{renderFitness();}catch(e){}}
}`],
  [`var TRY_ROUTES={
`, `var TRY_ROUTES={
  /* the last screen of the last strength workout. The sample data has none, so it gets two, the last a minute ago */
  talk:     function(){enterModule('fitness');exLoad(function(){setTimeout(function(){
    var L=loadWorkoutLog(),i=L.length-1,e;
    if(window.__TRY__.sample&&!L.some(function(w){return fsVol(w);})){
      [[19*864e5,[55,20,20]],[12*864e5,[57.5,20,22.5]],[5*864e5,[60,20,22.5]],[6e4,[62.5,20,22.5]]].forEach(function(o){L.push({date:Date.now()-o[0],name:_t('חזה'),duration:51,hard:3,feel:4,exercises:['x1','x6','x2'].map(function(id,k){   // i18n-exempt: a muscle key
        return {name:exAll().find(function(x){return x.id===id;}).n,targetReps:10,targetSets:3,sets:[10,k?10:9,k===1?10:9].map(function(r){return {weight:o[1][k],reps:r,rpe:null};})};})});});
      saveWorkoutLog(L);i=L.length-1;
      if(!loadTemplates().length)saveTemplates([{name:L[i].name,exercises:L[i].exercises.map(function(x){return {name:x.name,plan:x.sets.map(function(s){return {w:s.weight,r:s.reps};})};})}]);}
    while(i>0&&!fsVol(L[i]))i--;e=L[i];if(!e)return;
    _fitSummaryEntry=e;_fsq={at:e.date,i:0,t:0};_fsq.i=fsqSteps(e).length-1;_fitView='summary';renderFitness();window.scrollTo(0,0);},500);});},
`],
];

let s = fs.readFileSync(file, 'utf8');
for (const [from, to] of rev ? PAIRS.map(([a, b]) => [b, a]).reverse() : PAIRS) {
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor found ' + n + ' times:\n' + from.slice(0, 200)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + PAIRS.length + ' pairs to ' + file);
