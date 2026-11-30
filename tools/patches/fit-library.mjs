/* fit-library: the workout library (30 Nov; Asaf: "I want a place for a workout library, and I would
 * rather we build it now, even if we only add workouts to it later").
 * Ready workouts live in data/workouts.json - names and a line in every language, exercises by library
 * id with sets, reps and rest - so adding one later is a data edit, not a code change. The app shows
 * only rows whose exercise has a demo, works the minutes out the way it does for a planned day, and a
 * workout started from here carries each row's rest into the timer (fit-wire). Five to begin with,
 * one of them made for someone who does Pilates.
 * The way in is the "do a workout" sheet, beside "empty workout". The screen uses the shapes the
 * fitness area already has; its porcelain design is part of the next stage.
 * Run: node tools/patches/fit-library.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const JS = `/* ── THE WORKOUT LIBRARY (30 Nov) ──
   Ready workouts from data/workouts.json: a name and a line in every language, exercises by id.
   Adding one is a data edit. A row whose exercise has no demo is not shown (Asaf, 19 Nov). */
var _fwLib=null,_fwlOpen='';
function fwlLoad(cb){
  if(_fwLib){if(cb)cb();return;}
  fetch(liveBase()+'data/workouts.json').then(function(r){return r.ok?r.json():null;})
    .then(function(j){_fwLib=(j&&j.workouts)||[];if(cb)cb();}).catch(function(){_fwLib=[];if(cb)cb();});
}
function fwlText(o){var l=appLang();return (o&&(o[l]||o.en||o.he))||'';}
function fwlRows(w){
  var by={};exAll().forEach(function(e){by[e.id]=e;});
  return (w.ex||[]).filter(function(x){return by[x.id]&&exHasDemo(by[x.id]);})
    .map(function(x){return {e:by[x.id],sets:+x.sets||3,reps:+x.reps||10,rest:+x.rest||0};});
}
/* the same sum a planned day uses: each set is its rest and about 45 seconds of work */
function fwlMins(rows){var m=0;rows.forEach(function(r){m+=r.sets*((r.rest||60)+45)/60;});return Math.max(10,Math.round((m+5)/5)*5);}
function renderFitLibrary(){
  document.getElementById('hdr-title').textContent=_t('מאגר האימונים');
  var c=document.getElementById('content');
  if(!_fwLib){c.innerHTML='';fwlLoad(function(){if(_fitView==='library')renderFitness();});return;}
  if(!exAll().length){c.innerHTML='';return;}   // exLoad repaints when the library lands
  var w=_fwlOpen?_fwLib.filter(function(x){return x.id===_fwlOpen;})[0]:null,rows,i;
  var h='<div class="fwl" style="padding-bottom:24px"><div class="fwl-top"><div class="fv-h">'+esc(w?fwlText(w.t):_t('מאגר האימונים'))+'</div>'+
    '<button class="fit-back" onclick="'+(w?'_fwlOpen=\\'\\'':'_fitView=\\'home\\'')+';renderFitness();window.scrollTo(0,0)">&#8249; '+_t('חזרה')+'</button></div>';
  if(w){
    rows=fwlRows(w);
    h+='<div class="fwl-hd"><span class="fwl-d">'+esc(fwlText(w.d))+'</span>'+
       '<span class="fwl-m">'+_t('{n} תרגילים',{n:rows.length})+' &middot; '+_t('{n} דקות',{n:fwlMins(rows)})+'</span></div>';
    h+='<div class="fwl-list">';
    for(i=0;i<rows.length;i++)
      h+='<div class="fw-ex">'+fitExVid(rows[i].e.n)+'<b>'+esc(exLabel(rows[i].e.n))+'</b><span>'+_t('{n} סטים',{n:rows[i].sets})+' &times; '+_t('{n} חזר',{n:rows[i].reps})+'</span></div>';
    h+='</div><button class="gn-go" onclick="fwlStart(\\''+w.id+'\\')">'+_t('להתחיל את האימון')+'</button>';
  }else{
    for(i=0;i<_fwLib.length;i++){
      rows=fwlRows(_fwLib[i]);if(!rows.length)continue;
      h+='<button class="fwl-card" onclick="_fwlOpen=\\''+_fwLib[i].id+'\\';renderFitness();window.scrollTo(0,0)">'+
         '<span class="fwl-pics">'+rows.slice(0,3).map(function(r){return fitExVid(r.e.n);}).join('')+'</span>'+
         '<b>'+esc(fwlText(_fwLib[i].t))+'</b><span class="fwl-d">'+esc(fwlText(_fwLib[i].d))+'</span>'+
         '<span class="fwl-m">'+_t('{n} תרגילים',{n:rows.length})+' &middot; '+_t('{n} דקות',{n:fwlMins(rows)})+'</span></button>';
    }
    h+='<div class="fwl-more">'+_t('אימונים חדשים יתווספו כאן עם הזמן.')+'</div>';
  }
  c.innerHTML=h+'</div>';
}
/* a workout from the library is an ordinary workout, each row carrying its own rest */
function fwlStart(id){
  var w=(_fwLib||[]).filter(function(x){return x.id===id;})[0];if(!w)return;
  var rows=fwlRows(w);if(!rows.length)return;
  fitwReplaceAsk(function(){
    _fitWorkout={templateIdx:-1,name:fwlText(w.t),startTime:Date.now(),restAt:restLenRaw(),lib:w.id,
      exercises:rows.map(function(r){return {name:r.e.n,targetSets:r.sets,targetReps:r.reps,rest:r.rest,plan:[],sets:[],warm:[],ss:null};}),
      currentEx:0};
    _fwlOpen='';_fitView='workout';renderFitness();
  });
}

/* ── WORKOUTS I LIKED ──
   Asaf: a place to keep`;

const PAIRS = [
  [`/* ── WORKOUTS I LIKED ──
   Asaf: a place to keep`, JS],
  [`  else if(_fitView==='videos')renderFitVideos();`,
   `  else if(_fitView==='videos')renderFitVideos();
  else if(_fitView==='library')renderFitLibrary();`],
  [`  h+='<button onclick="fitSheetClose();startEmptyWorkout()"><b>'+esc(_t('אימון ריק'))+'</b><span>'+esc(_t('מוסיפים תרגילים תוך כדי'))+'</span></button>';`,
   `  h+='<button onclick="fitSheetClose();startEmptyWorkout()"><b>'+esc(_t('אימון ריק'))+'</b><span>'+esc(_t('מוסיפים תרגילים תוך כדי'))+'</span></button>';
  /* THE LIBRARY (30 Nov): ready workouts, every exercise with its demo */
  h+='<button onclick="fitSheetClose();_fwlOpen=\\'\\';_fitView=\\'library\\';renderFitness()"><b>'+esc(_t('מאגר האימונים'))+'</b><span>'+esc(_t('אימונים מוכנים, עם הדגמה לכל תרגיל'))+'</span></button>';`],
  [`.fw-ex span{font-size:13px;color:var(--nu-muted,#6d675e);flex:none}
`,
   `.fw-ex span{font-size:13px;color:var(--nu-muted,#6d675e);flex:none}
/* THE WORKOUT LIBRARY (30 Nov) */
.fwl-top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px}
.fwl-card{display:flex;flex-direction:column;align-items:flex-start;gap:3px;width:100%;border:0;font:inherit;text-align:start;cursor:pointer;
  border-radius:20px;padding:14px 16px;margin:0 0 14px;background:var(--nu-ground,#eae6e1);
  box-shadow:-4px -4px 10px var(--nu-lit,rgba(255,255,255,.95)),5px 6px 14px var(--nu-shade-soft,rgba(168,160,148,.3))}
.fwl-pics{display:flex;gap:8px;margin-bottom:8px}
.fwl-card b{font-size:17px;font-weight:800;color:var(--nu-ink,#4a453f)}
.fwl-d{font-size:14px;color:var(--nu-muted,#6d675e)}
.fwl-m{font-size:13px;font-weight:700;color:var(--nu-muted,#6d675e);margin-top:3px}
.fwl-hd{display:flex;flex-direction:column;gap:2px;margin:0 2px 12px}
.fwl-list{border-radius:20px;padding:6px 14px;margin-bottom:16px;
  box-shadow:inset 2px 3px 6px var(--nu-shade-soft,rgba(168,160,148,.3)),inset -2px -2px 5px var(--nu-lit,rgba(255,255,255,.95))}
.fwl-more{text-align:center;font-size:13px;color:var(--nu-muted,#6d675e);margin-top:6px}
`],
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
