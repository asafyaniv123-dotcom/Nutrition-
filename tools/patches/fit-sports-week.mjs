/* The plan knows the rest of her week (Asaf, 28 Nov: "if he swims, runs and climbs, the app
 * should know how much to load"). Built on the research in reports/שילוב כוח וספורט בשבוע.md.
 *  1. Placement: a strength day is not put the day before the sport that loads the same body -
 *     legs before a run or a game (and two days before a game), pulling before climbing, shoulders
 *     before swimming - and in a split, the legs day and the pull day take the places that clash
 *     least (rules 16-19).
 *  2. Volume: weights stay, sets go. Each sport counts against the muscles it works - a hard
 *     session as one, an easy one as half - and those muscles get 80%, two thirds or half of their
 *     sets, never under two an exercise (rules 21-23). The plan says what it changed and why.
 *  3. A week with no day off says so, with one reason and two choices (rules 4, 26).
 * Run: node tools/patches/fit-sports-week.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [String.raw`function fitWeekPlace(free,R,taken){`,
   String.raw`/* ── WHAT HER OTHER TRAINING DOES TO THE PLAN (28 Nov) ──
   h: a hard session (rated 7+ by default), g: a game - jumping and sprints. z: the body it loads,
   in the plan's own three regions. From the research report: climbing is the week's pulling,
   swimming the shoulders and back, running and games the legs; Pilates, yoga and walking load
   nothing worth moving a session for. "other" is unknown, so it is hard and loads nothing named. */
var FIT_SPORT={cardio:{h:0,z:['legs']},hiit:{h:1,z:['legs']},football:{h:1,g:1,z:['legs']},basketball:{h:1,g:1,z:['legs']},   // i18n-exempt: WORKOUT_TYPES ids and region keys
  volley:{h:1,g:1,z:['legs']},tennis:{h:0,z:['legs']},padel:{h:0,z:['legs']},climb:{h:1,z:['pull']},swim:{h:0,z:['push','pull']},   // i18n-exempt: same
  row:{h:1,z:['pull','legs']},boxing:{h:1,z:['push']},martial:{h:1,z:[]},cycle:{h:0,z:['legs']},ski:{h:1,z:['legs']},   // i18n-exempt: same
  dance:{h:0,z:['legs']},surf:{h:0,z:['pull','push']},skate:{h:0,z:['legs']},iceskate:{h:0,z:['legs']},other:{h:1,z:[]}};   // i18n-exempt: same
var FIT_ZONE={legs:['ארבע ראשי','ירך אחורית','ישבן','שוקיים'],pull:['גב','יד קדמית'],push:['כתפיים']};   // i18n-exempt: library muscle keys
/* how much a strength day on d clashes with the days after it: the next day most, a game two days on too */
function fitWeekPen(wk){
  var pen=[],d,s,a,b;
  for(d=0;d<7;d++){pen.push(0);
    a=wk[(d+1)%7];b=wk[(d+2)%7];
    s=a&&FIT_SPORT[a.type];
    if(s){if(s.z.indexOf('legs')>=0)pen[d]+=s.g?40:s.h?30:15;if(s.z.indexOf('pull')>=0)pen[d]+=s.h?20:10;if(s.z.indexOf('push')>=0)pen[d]+=10;}
    s=b&&FIT_SPORT[b.type];if(s&&s.g)pen[d]+=20;}
  return pen;
}
/* which of the plan's days goes where: the rotation whose legs and pulling clash least with tomorrow */
function fitWeekRot(wk,days,p){
  if(!p||days.length<2)return 0;
  var sp=PROG_SPLITS[p.splitType]||{days:[]},zs={},best=0,bs=1e9,r,i,si,c,dn,s,t;
  sp.days.forEach(function(x){zs[x[0]]=Object.keys(FIT_ZONE).filter(function(z){return x[1].some(function(m){return FIT_ZONE[z].indexOf(m)>=0;});});});
  for(r=0;r<days.length;r++){c=0;si=0;
    for(i=0;i<7;i++)if(wk[i]&&wk[i].type==='strength'&&!wk[i].pday){dn=days[(r+si++)%days.length];
      t=wk[(i+1)%7];s=t&&FIT_SPORT[t.type];
      if(s)(zs[dn]||[]).forEach(function(z){if(s.z.indexOf(z)>=0)c+=(s.g||s.h)?2:1;});}
    if(c<bs){bs=c;best=r;}}
  return best;
}
/* her other training, counted against the muscles it works: a hard session one, an easy one half */
function fitSportLoad(me){
  me=me||fitMe();if(!(me.other||[]).filter(function(x){return x!=='none';}).length)return {};   // i18n-exempt: a stored key
  var wk=fitWeekFor(null,me,(_fitW&&_fitW.hand)||me.hand),k={},by={},i,s;
  for(i=0;i<7;i++){s=wk[i]&&FIT_SPORT[wk[i].type];if(!s)continue;
    s.z.forEach(function(z){k[z]=(k[z]||0)+(s.h?1:0.5);(by[z]=by[z]||[]);if(by[z].indexOf(wk[i].type)<0)by[z].push(wk[i].type);});}
  var out={};for(var z in k)if(k.hasOwnProperty(z))out[z]={n:k[z],f:k[z]>=2.5?0.5:k[z]>=1.5?0.67:0.8,by:by[z]};
  return out;
}
/* weights stay, sets go: the factor each muscle's sets are multiplied by */
function fitSportCut(me){
  var L=fitSportLoad(me),c={},z;
  for(z in L)if(L.hasOwnProperty(z))FIT_ZONE[z].forEach(function(m){c[m]=L[z].f;});
  return c;
}
/* said back on the plan: what changed, and which of her sports it was for */
function fitSportHTML(me){
  var L=fitSportLoad(me),h='';
  ['legs','pull','push'].forEach(function(z){if(!L[z])return;var n={names:ppnList(L[z].by.map(wtLabel))};   // i18n-exempt: region keys
    h+='<li>'+esc(z==='legs'?_t('{names}: פחות סטים לרגליים',n)   // i18n-exempt: a region key
      :z==='pull'?_t('{names}: פחות סטים לגב וליד קדמית',n):_t('{names}: פחות סטים לכתפיים',n))+'</li>';});   // i18n-exempt: a region key
  if(!h)return '';
  return '<div class="fsp"><div class="fsp-t">'+_t('מה התאמתי לספורט שלך')+'</div><ul>'+h+'</ul>'+
    '<div class="fsp-n">'+_t('אותם משקלים, פחות סטים, וימי הכוח רחוקים ככל האפשר מהספורט שעובד על אותם שרירים. כך נשאר כוח גם לספורט.')+'</div></div>';
}
/* no day off in the week: one reason, two choices, and the choice is hers */
function fitRestHTML(wk){
  if(!wk||(_fitW&&_fitW.restOk)||wk.some(function(e){return !e||e.type==='rest';}))return '';
  var S=fitStrengthDays();
  return '<div class="fsp fsp-w"><div class="fsp-n">'+_t('אין בשבוע הזה יום מנוחה. ההמלצה הכי עקבית בתחום: יום מנוחה מלא אחד בשבוע.')+'</div><div class="fsp-b">'+
    (S>2?'<button onclick="fitWFewer()">'+_t('אימון כוח אחד פחות')+'</button>':'<button onclick="fitWAnswers()">'+_t('לשנות את התשובות')+'</button>')+
    '<button onclick="_fitW.restOk=1;renderFitness()">'+_t('להשאיר ככה')+'</button></div></div>';
}
function fitWFewer(){var me=fitMe();me.days=Math.max(1,(+me.days||3)-1);try{localStorage.setItem(FIT_ME_KEY,JSON.stringify(me));}catch(e){}
  if(_fitW){_fitW.plan=null;_fitW.week=null;_fitW.hand={};}renderFitness();}
function fitWeekPlace(free,R,taken,pen){`],
  [String.raw`    sc=adj*100-gap*10+(set[6]?1:0);`,
   String.raw`    sc=adj*100-gap*10+(set[6]?1:0);
    if(pen)for(i=0;i<pos.length;i++)sc+=pen[pos[i]]||0;`],
  [String.raw`  var put=days.length?fitWeekPlace(free,Math.min(free.length,Math.max(0,S-taken.length)),taken):[];`,
   String.raw`  var pen=fitWeekPen(wk),put=days.length?fitWeekPlace(free,Math.min(free.length,Math.max(0,S-taken.length)),taken,pen):[];`],
  [String.raw`    fitWeekPlace(oDays,Math.min(more,oDays.length),st).forEach(`,
   String.raw`    fitWeekPlace(oDays,Math.min(more,oDays.length),st,pen).forEach(`],
  [String.raw`  var si=0;for(i=0;i<7;i++)if(wk[i]&&wk[i].type==='strength'&&!wk[i].pday&&days.length)wk[i].pday=days[si++%days.length];`,
   String.raw`  var si=0,rot=fitWeekRot(wk,days,p);for(i=0;i<7;i++)if(wk[i]&&wk[i].type==='strength'&&!wk[i].pday&&days.length)wk[i].pday=days[(rot+si++)%days.length];`],
  [String.raw`    for(j=0;j<ms.length;j++)sets[ms[j]]=per;`,
   String.raw`    /* her other sports already work some of these muscles: fewer sets for them, never under two */
    for(j=0;j<ms.length;j++)sets[ms[j]]=Math.max(2,Math.round(per*((opt.cut&&opt.cut[ms[j]])||1)));`],
  [String.raw`  var p=genProgram({avoid:(_fitW&&_fitW.avoid)||[],days:fitStrengthDays(me),`,
   String.raw`  var p=genProgram({cut:fitSportCut(me),avoid:(_fitW&&_fitW.avoid)||[],days:fitStrengthDays(me),`],
  [String.raw`  if(!p){var me=fitMe();p=genProgram({days:fitStrengthDays(me),`,
   String.raw`  if(!p){var me=fitMe();p=genProgram({cut:fitSportCut(me),days:fitStrengthDays(me),`],
  [String.raw`  var p=genProgram({days:fitStrengthDays(me0),`,
   String.raw`  var p=genProgram({cut:fitSportCut(me0),days:fitStrengthDays(me0),`],
  [String.raw`  var me=fitMe(),out=me.out||[];if(out.indexOf('mass')<0)return false;   // i18n-exempt: a stored key`,
   String.raw`  var me=fitMe(),out=me.out||[];if(out.indexOf('mass')<0)return false;   // i18n-exempt: a stored key
  /* sets cut on purpose for her sport are not "too thin": the sport is doing the rest */
  if(Object.keys(fitSportLoad(me)).length)return false;`],
  [String.raw`    h+=fitWRows();`,
   String.raw`    h+=fitWRows();
    h+=fitSportHTML(me)+fitRestHTML(_fitW.week);`],
  [String.raw`  h+=fitWeekRowHTML(_fitW.week||fitWeekFor(P),1);`,
   String.raw`  h+=fitWeekRowHTML(_fitW.week||fitWeekFor(P),1);
  h+=fitSportHTML(me)+fitRestHTML(_fitW.week);`],
  [String.raw`    h+='<div class="gn-c"><div class="fw-sum-t">'+_t('השבוע שלך')+'</div>'+fitWeekRowHTML(_fitW.week,1)+'</div>';`,
   String.raw`    h+='<div class="gn-c"><div class="fw-sum-t">'+_t('השבוע שלך')+'</div>'+fitWeekRowHTML(_fitW.week,1)+fitRestHTML(_fitW.week)+'</div>';`],
  [String.raw`.fw2-top{`,
   String.raw`.fsp{margin-top:14px;padding:12px 14px;border-radius:16px;background:var(--nu-ground);box-shadow:inset 2px 3px 6px var(--nu-shade-soft),inset -2px -2px 5px var(--nu-lit);font-size:12.5px;line-height:1.5;color:var(--ink)}
.fsp-t{font-size:12px;font-weight:800;color:var(--muted);margin-bottom:4px}
.fsp ul{margin:0;padding-inline-start:18px}
.fsp li{margin:3px 0}
.fsp-n{color:var(--muted);margin-top:6px}
.fsp-w .fsp-n{color:var(--ink);margin-top:0}
.fsp-b{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
.fsp-b button{flex:1;min-width:0;border:none;border-radius:12px;padding:10px;font:inherit;font-size:12.5px;font-weight:800;background:var(--card);color:var(--ink);cursor:pointer;box-shadow:-3px -3px 7px var(--nu-lit),4px 5px 10px var(--nu-shade-soft)}
.fw2-top{`],
];

let s = fs.readFileSync(file, 'utf8');
const list = rev ? PAIRS.map(([a, b]) => [b, a]).reverse() : PAIRS;
for (const [from, to] of list) {
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor found ' + n + ' times:\n' + from.slice(0, 200)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + list.length + ' pairs to ' + file);
