/* fit-ex-note: a note on an exercise, where it can be seen (27 Dec; Asaf: "with an option to add notes, which I did not see in the
 * exercises"). It was only behind the three dots. Now "+ note on this exercise" stands under the name on the set screen, and
 * under every exercise of the summary. What is written waits on the exercise for next time, and each finished workout keeps
 * the note as it read that day (exercises[].note).
 * In the summary itself: a run is one line and not three in a narrow box, and it is not given a goal of "0 reps".
 * No new strings. Walk: L-s1-tools/app-walks/summary-walk.cjs
 * Run: node tools/patches/fit-ex-note.mjs [file] [--reverse]   (after fit-setup-body.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const R = String.raw;

const PAIRS = [
  [R`.fw2-note{font-size:12px;color:var(--muted);margin:0 2px 8px;white-space:pre-wrap}`,
   R`/* the note on this exercise: always in sight, a tap writes it */
.fw2-note{display:block;width:100%;border:none;background:none;margin:-4px 0 8px;padding:4px 2px;font:inherit;font-size:14px;font-weight:700;line-height:1.35;color:var(--muted);text-align:start;unicode-bidi:plaintext;white-space:pre-wrap;overflow-wrap:anywhere;cursor:pointer}
.fw2-note.has{color:var(--ink)}
.fw2-pane .fx-note{height:92px}`],
  [R`.ws-dl{font-size:14px;color:var(--nu-muted)}`,
   R`.ws-dl{font-size:14px;color:var(--nu-muted)}
.ws-xn{display:block;width:100%;border:0;background:none;margin:2px 0 -4px;padding:6px 0;font:inherit;font-size:14.5px;font-weight:700;line-height:1.4;color:var(--nu-muted);text-align:start;unicode-bidi:plaintext;white-space:pre-wrap;overflow-wrap:anywhere;cursor:pointer}
.ws-xn.has{color:var(--nu-ink)}
.wsm textarea.ws-xt{display:block;width:100%;height:78px;border:0;resize:none;outline:none;margin:8px 0 2px;padding:10px 13px;border-radius:14px;font:inherit;font-size:16px;line-height:1.4;color:var(--nu-ink);background:var(--nu-ground);unicode-bidi:plaintext;text-align:start;box-shadow:inset 2px 3px 6px var(--nu-shade),inset -2px -2px 5px var(--nu-lit)}`],
  [R`  /* the note is read between sets, so it is shown; it is written from ⋯ */
  var _nt=exNoteGet(ex.name);if(_nt)h+='<div class="fw2-note">'+esc(_nt)+'</div>';`,
   R`  /* the note is read between sets, so it is shown, and it is written where it is read */
  var _nt=exNoteGet(ex.name);
  if(!(_fw2P==='note'&&_fw2Pi===ci))h+='<button class="fw2-note'+(_nt?' has':'')+'" onclick="fw2NoteOpen()">'+(_nt?esc(_nt):'+ '+esc(_t('הערה על התרגיל')))+'</button>';`],
  [R`     'oninput="exNoteSet(_fitWorkout.exercises[_fitWorkout.currentEx].name,this.value)">'+esc(exNoteGet(ex.name))+'</textarea>';`,
   R`     'oninput="fw2NoteIn(this.value)">'+esc(exNoteGet(ex.name))+'</textarea>';`],
  [R`function fw2PaneHTML(ex){`,
   R`function fw2NoteOpen(){
  fw2Pane('note');
  var t=document.querySelector('.fw2-pane .fx-note');if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length);}
}
/* it waits on the exercise for next time, and goes into this workout's own record */
function fw2NoteIn(v){
  var ex=_fitWorkout&&_fitWorkout.exercises[_fitWorkout.currentEx];if(!ex)return;
  exNoteSet(ex.name,v);ex.note=v.trim().slice(0,200);
}
function fw2PaneHTML(ex){`],
  [R`      return{name:ex.name,targetSets:ex.targetSets,targetReps:ex.targetReps,
             sets:ex.sets.slice(),warm:(ex.warm||[]).slice()};`,
   R`      return{name:ex.name,targetSets:ex.targetSets,targetReps:ex.targetReps,
             /* as it read on that day: the exercise's own note goes on changing */
             note:(ex.note!==undefined?ex.note:exNoteGet(ex.name))||undefined,
             sets:ex.sets.slice(),warm:(ex.warm||[]).slice()};`],
  [R`              plan:[],sets:(ex.sets||[]).slice(),warm:(ex.warm||[]).slice(),ss:null};
    }),
    currentEx:0,
    /* where it came from`,
   R`              note:ex.note||'',
              plan:[],sets:(ex.sets||[]).slice(),warm:(ex.warm||[]).slice(),ss:null};
    }),
    currentEx:0,
    /* where it came from`],
  [R`esc(d.t)+'</div>':'')+'</div>';
  });`,
   R`esc(d.t)+'</div>':'')+fsNoteHTML(ex,i)+'</div>';
  });`],
  [R`function fsNote(el){fsPut(`,
   R`/* a note on one exercise of this workout */
function fsNoteHTML(ex,i){
  return '<button class="ws-xn'+(ex.note?' has':'')+'" onclick="fsNoteOpen(this,'+i+')">'+(ex.note?esc(ex.note):'+ '+esc(_t('הערה על התרגיל')))+'</button>';
}
function fsNoteOpen(b,i){
  var e=_fitSummaryEntry,ex=e&&e.exercises[i];if(!ex)return;
  var t=document.createElement('textarea');t.className='ws-xt';t.maxLength=200;t.value=ex.note||'';
  t.setAttribute('aria-label',_t('הערה על התרגיל'));t.placeholder=_t('מושב 4, רגליים על הקו השלישי…');
  t.oninput=function(){fsNoteIn(i,t.value);};
  t.onblur=function(){t.outerHTML=fsNoteHTML(ex,i);};
  b.replaceWith(t);t.focus();
}
function fsNoteIn(i,v){
  var e=_fitSummaryEntry,ex=e&&e.exercises[i],l=loadWorkoutLog(),k,j,later=false;if(!ex)return;
  v=v.trim().slice(0,200);
  if(v)ex.note=v;else delete ex.note;
  for(k=l.length-1;k>=0;k--){
    if(l[k].date===e.date&&l[k].name===e.name){if(v)l[k].exercises[i].note=v;else delete l[k].exercises[i].note;}
    else if(l[k].date>e.date)for(j=0;j<(l[k].exercises||[]).length;j++)if(l[k].exercises[j].name===ex.name)later=true;
  }
  saveWorkoutLog(l);
  /* the last time this exercise was done: the note is what waits for her next time, too */
  if(!later)exNoteSet(ex.name,v);
}
function fsNote(el){fsPut(`],
  [R`.ws-z small{`,
   R`.ws-z bdi{min-width:0;max-width:100%;hyphens:auto;-webkit-hyphens:auto;overflow-wrap:anywhere}
.ws-z .w{grid-column:1/-1;justify-content:flex-start;padding-inline:14px}
.ws-z small{`],
  [R`h+='<span>'+esc(cardioRowHTML(s))+'</span>';return;}`,
   R`h+='<span class="w">'+esc(cardioRowHTML(s))+'</span>';return;}`],
  [R`    if(!(ex.sets||[]).length||!last||last.date!==entry.date)return;   // done again since: no longer the next one`,
   R`    if(!(ex.sets||[]).length||!last||last.date!==entry.date)return;   // done again since: no longer the next one
    if(ex.sets.every(function(s){return !(s.reps>0);}))return;        // minutes and distance: no weight or reps to aim at`],
  [R`dfmt(new Date(entry.date),{weekday:'long',day:'numeric',month:'long'})+'</small><b>'+(fitHi(entry)||'')+'</b></div></div>`,
   R`dfmt(new Date(entry.date),{weekday:'long',day:'numeric',month:'long'})+'</small>'+(function(t){return t?'<b>'+t+'</b>':'';})(fitHi(entry))+'</div></div>`],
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
