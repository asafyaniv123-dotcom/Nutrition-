/* stretch-last (Asaf, 31 Dec): the stretches are the last screen of a workout, after the questions, beside the way home; and a workout
 * opened from the diary shows the new summary on one page. Strings: tools/add-keys-stretch-ends.mjs
 * Run: node tools/patches/stretch-last.mjs [file] [--reverse]   (after stretch-ends.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`.wsm.wsq{padding-bottom:130px}
`,
   `.wsm.wsq{padding-bottom:130px}
.wsm .fsq-st{padding:18px 16px 16px;text-align:center}
.fsq-st h3{margin:0;font-size:22px;font-weight:800;line-height:1.25;text-wrap:balance}
.fsq-st p{margin:5px 0 0;font-size:15.5px;font-weight:700;color:var(--nu-muted)}
.fsq-sl{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin:15px 0 17px}
.fsq-sl .st-th{width:66px;height:66px;border-radius:17px}
.wsm .fsq-st .ws-fin{margin:0}
.wsq:has(.fsq-st) .wsq-n .ws-fin:after{display:none}
.wsq-dt{margin:-4px 4px 0;font-size:15px;font-weight:700;color:var(--nu-muted)}
`],
  [`  document.body.classList.toggle('fit-sumq',_fitView==='summary'&&!!fsqNow(_fitSummaryEntry));
`,
   `  document.body.classList.toggle('fit-sumq',_fitView==='summary'&&!!fsqNow(_fitSummaryEntry)&&!_fsq.old);
`],
  [`   that leads back into the summary. */
`,
   `   whose one button goes to the home screen: the stretches are offered last, when nothing is left to answer. */
`],
  [`    ids.map(function(id){return '<span class="st-th">'+stVidTag(stRow(id))+'</span>';}).join('')+'</div></div><div class="wtr-ctrl"><button class="wtr-b" onclick="stEndGo()">'+_t('חזרה לסיכום האימון')+'</button></div></div>');
`,
   `    ids.map(function(id){return '<span class="st-th">'+stVidTag(stRow(id))+'</span>';}).join('')+'</div></div><div class="wtr-ctrl"><button class="wtr-b" onclick="stEndGo()">'+_t('סיים')+'</button></div></div>');
`],
  [`function stEndGo(){wtDone();var el=document.getElementById('ste');if(el)el.remove();}
`,
   `function stEndGo(){var el=document.getElementById('ste');wtDone(1);_fsq.back=null;fsqHome();if(el)el.remove();}
`],
  [`  _fitSummaryEntry=log[i];_fsq.at=0;
`,
   `  _fitSummaryEntry=log[i];fsqOld(log[i]);
`],
  [`  _fitView='summary';
  renderFitness();
`,
   `  _fitView='summary';
  renderFitness();window.scrollTo(0,0);   // from far down the list, still from its top
`],
  [`   itself. Opened later from the diary it is one page, as it was. Another question is another name in the list. */
`,
   `   itself. Opened later from the diary (old) it is one page with the same parts, and what was skipped on the way out waits there.
   Another question is another name in the list. */
`],
  [`function fsqStart(e){_fsq={at:Date.now()-e.date<3*3600000?e.date:0,i:0,t:0};}
`,
   `function fsqStart(e){if(Date.now()-e.date<3*3600000)_fsq={at:e.date,i:0,t:0};else fsqOld(e);}
function fsqOld(e){_fsq={at:e.date,i:0,t:0,old:1,seen:1,cool:_fsq.cool};}
`],
  [`  if(!fitLogAt(e.date))return ['win'];   // not kept in the diary, so there is nothing to ask or add
`,
   `  if(_fsq.old||!fitLogAt(e.date))return ['win'];   // not kept in the diary, so there is nothing to ask or add
`],
  [`    '<span><b>'+esc(f(b))+'</b><small>'+_t('היום')+'</small></span></div>';
`,
   `    '<span><b>'+esc(f(b))+'</b><small>'+(appDayOf(P[n-1].d)===todayStr()?_t('היום'):esc(fsaDay(P[n-1].d)))+'</small></span></div>';
`],
  [`    (o.p&&o.p.length>2&&c?fsaLine(o.p,o.f,o.e?_t('כמה אפשר להרים פעם אחת, בהערכה'):_t('הסט הכי טוב שלך בכל פעם')):'')+'</div>';
`,
   `    (o.p&&o.p.length>2&&(c||_fsq.old)?fsaLine(o.p,o.f,o.e?_t('כמה אפשר להרים פעם אחת, בהערכה'):_t('הסט הכי טוב שלך בכל פעם')):'')+'</div>';
`],
  [`  if(_fsq.i<0||_fsq.i>=n){_fsq.at=0;fitEndGo();return;}
`,
   `  if(_fsq.i>=n){fsqHome();return;}
  if(_fsq.i<0){_fsq.at=0;fitEndGo();return;}
`],
  [`  renderFitness();window.scrollTo(0,0);
}
`,
   `  renderFitness();window.scrollTo(0,0);
}
/* a kept workout has two dishes on one page: the top one, and the way into the talk */
function fsqMips(){document.querySelectorAll('#content .ws-mip').forEach(function(m){beemMount(m);});}
function fsqHome(){_fsq.at=0;_fitView='home';goHome();window.scrollTo(0,0);}
`],
  [`  var S=fsqSteps(e),nm=greetName();
`,
   `  var S=fsqSteps(e),nm=greetName();
  if(_fsq.old){
    fitUp('history');document.getElementById('hdr-title').textContent=e.timer?wtPlanLabel(e.timer):e.name;
    return '<div class="wsq-dt">'+esc(dfmt(new Date(e.date),{weekday:'long',day:'numeric',month:'long'}))+'</div>';
  }
`],
  [`function fsqNav(e,q){
`,
   `function fsqNav(e,q){
  if(_fsq.old)return '';
`],
  [`  return '<div class="wsq-n"><button class="'+(ask?'wsq-skip':'ws-fin')+'" onclick="fsqGo(1)">'+(ask?_t('דלג'):end?_t('סיימתי'):_t('המשך'))+'</button></div>';
`,
   `  return '<div class="wsq-n"><button class="'+(ask?'wsq-skip':'ws-fin')+'" onclick="fsqGo(1)">'+(ask?_t('דלג'):end?_t('למסך הבית'):_t('המשך'))+'</button></div>';
`],
  [`  var q=fsqNow(entry),on=function(k){return !q||q===k||k==='did'&&q==='win';};
`,
   `  var q=fsqNow(entry),old=q&&_fsq.old,on=function(k){return !q||q===k||k==='did'&&q==='win'||old&&(k==='next'||k==='end');};
`],
  [`  if(q==='win')h+=ph+fsCoolHTML(entry);   // while the person is still warm, not only after the questions
  if(on('next'))h+='<div id="ws-goals">'+fsgHTML(entry)+'</div>'+(q?fsqRestHTML(entry):'');
`,
   `  if(q==='win')h+=ph+(old?fseQHTML(entry):'');
  if(on('next'))h+='<div id="ws-goals">'+fsgHTML(entry)+'</div>'+(q&&(!old||_fresh)?fsqRestHTML(entry):'');
`],
  [`  if(q)h+=fsqNote(entry);
`,
   `  if(q)h+=(_fresh?fsCoolHTML(entry):'')+(!old||_fresh?fsqTalk():'')+fsqNote(entry);
`],
  [`  if(_fresh)h+=fsCoolHTML(entry);   // its words say "today"
`,
   `  if(_fresh&&!q)h+=fsCoolHTML(entry);   // its words say "today"
`],
  [`       '<span>'+_t('מידע כללי ולא ייעוץ רפואי.')+'</span></div>';
  if(q)h+=fsqTalk();   // last, so that it has somewhere to rise from
`,
   `       '<span>'+_t('מידע כללי ולא ייעוץ רפואי.')+'</span></div>';
`],
  [`  if(_fresh&&(on('win')||q==='end'&&document.getElementById('ws-mip')))beemMount(document.getElementById('ws-mip'),{play:'counted'});
`,
   `  if(old)fsqMips();else if(_fresh&&(on('win')||q==='end'&&document.getElementById('ws-mip')))beemMount(document.getElementById('ws-mip'),{play:'counted'});
`],
  [`  var k1=fsqNow(e),on=function(k){return !k1||k1===k||k==='did'&&k1==='win';};
`,
   `  var k1=fsqNow(e),old=k1&&_fsq.old,on=function(k){return !k1||k1===k||k==='did'&&k1==='win'||old&&k==='end';};
`],
  [`    '<div class="wse-w">'+(k1&&m>0?'':'<small>'+(fresh?esc(e.name):dfmt(new Date(e.date),{weekday:'long',day:'numeric',month:'long'}))+'</small>')+'<div class="wse-n">'+(open?rb(-1,'&minus;'):'')+(ed?'<button class="wse-ed" aria-expanded="'+!!open+'" aria-label="'+esc(_t('לתקן את המרחק'))+'" onclick="fseDistOpen()">':'')+'<b>'+
`,
   `    '<div class="wse-w">'+(k1&&m>0||old?'':'<small>'+(fresh?esc(e.name):dfmt(new Date(e.date),{weekday:'long',day:'numeric',month:'long'}))+'</small>')+'<div class="wse-n">'+(open?rb(-1,'&minus;'):'')+(ed?'<button class="wse-ed" aria-expanded="'+!!open+'" aria-label="'+esc(_t('לתקן את המרחק'))+'" onclick="fseDistOpen()">':'')+'<b>'+
`],
  [`  if(k1==='win')h+=at<0?'':fsaWayHTML(e)+fsqMusHTML(e)+fsaFindsHTML(m>0?fsaWayFinds(e):[])+fsPhotoHTML(e)+(F&&F.cool?'':fsCoolHTML(e));
`,
   `  if(k1==='win')h+=at<0?'':fsaWayHTML(e)+fsqMusHTML(e)+fsaFindsHTML(m>0?fsaWayFinds(e):[])+fsPhotoHTML(e)+(old?fseQHTML(e):'');
`],
  [`  if(F&&on('end')){
`,
   `  if(F&&!k1){
`],
  [`  if(at>=0&&on('end'))h+=(k1?fsqNote(e)+fsqTalk():'<div class="ws-s"><div class="ws-h" id="ws-nh">'+fsIcon('quote')+_t('הערה על האימון')+'</div><textarea class="ws-no" id="ws-no" maxlength="600" aria-labelledby="ws-nh" placeholder="'+esc(_t('מה היה טוב, ומה לשנות בפעם הבאה?'))+'" oninput="fsNote(this)">'+esc(e.note||'')+'</textarea></div>')+
`,
   `  if(at>=0&&on('end'))h+=(k1?(fresh&&!(F&&F.cool)?fsCoolHTML(e):'')+(!old||fresh?fsqTalk():'')+fsqNote(e):'<div class="ws-s"><div class="ws-h" id="ws-nh">'+fsIcon('quote')+_t('הערה על האימון')+'</div><textarea class="ws-no" id="ws-no" maxlength="600" aria-labelledby="ws-nh" placeholder="'+esc(_t('מה היה טוב, ומה לשנות בפעם הבאה?'))+'" oninput="fsNote(this)">'+esc(e.note||'')+'</textarea></div>')+
`],
  [`  if(fresh&&(on('win')||k1==='end'&&document.getElementById('ws-mip')))beemMount(document.getElementById('ws-mip'),{play:'counted'});
`,
   `  if(old)fsqMips();else if(fresh&&(on('win')||k1==='end'&&document.getElementById('ws-mip')))beemMount(document.getElementById('ws-mip'),{play:'counted'});
`],
  [`  if(!ids.length||_fsq.cool===entry.date)return '';
`,
   "  if(!ids.length||_fsq.cool===entry.date)return '';\n  /* on the last screen it is the main thing: what is waiting, seen at a glance, and one button */\n  if(fsqNow(entry))return '<div class=\"ws-s fsq-st\"><h3>'+_t('שחרור ומתיחות לשרירים שעבדו היום')+'</h3><p>'+esc(stSumText(ids))+'</p><div class=\"fsq-sl\">'+ids.map(function(id){return '<span class=\"st-th\">'+stVidTag(stRow(id))+'</span>';}).join('')+'</div>'+\n    '<button class=\"ws-fin\" onclick=\"fsqCool(\\''+ids.join(',')+'\\')\">'+_t('למתיחות')+'</button></div>';\n"],
  [`    h+='<div class="wh-n">'+esc(entry.timer?wtPlanLabel(entry.timer):entry.type?wtLabel(entry.type):entry.name)+(entry.follow?' <span class="wh-gt">'+esc(_t('אימון על זמן'))+'</span>':'')+'</div>';
`,
   `    h+='<div class="wh-n">'+esc(entry.timer?wtPlanLabel(entry.timer):entry.type?wtLabel(entry.type):entry.name)+(entry.follow&&entry.name!==_t('אימון על זמן')?' <span class="wh-gt">'+esc(_t('אימון על זמן'))+'</span>':'')+'</div>';
`],
];

let s = fs.readFileSync(file, 'utf8');
const list = rev ? PAIRS.map(([a, b]) => [b, a]).reverse() : PAIRS;
for (const [from, to] of list) {
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor found ' + n + ' times:\n' + from.slice(0, 300)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + list.length + ' pairs to ' + file);
