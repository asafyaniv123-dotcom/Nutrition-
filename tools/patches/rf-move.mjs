// node tools/patches/rf-move.mjs [--reverse] - a summary can be moved to another day (Asaf, 25 Dec: a user meant to finish
//   yesterday's summary, wrote it on today by mistake, and had no way to fix it).
//   - 'העבר ליום אחר', quiet, under the day's card (the card overlay and the closing screen);
//   - a sheet: yesterday by default, the days before it, or any past day (never a future one, never the same day);
//   - everything moves: the record (answers, mood, photo, colour, everything), the day's 'לזכור' moments, its vlog;
//   - into a day that has a summary: moments are added, nothing deleted; where both days answered the same thing, she chooses;
//   - then 'הועבר לאתמול' with 'ביטול' for 6 s, which writes every touched key back exactly as it was;
//   - starting a fresh summary today while yesterday is not summed up asks 'על אתמול או על היום?' (only after a first summary
//     exists, so a new user's first evening is not asked about a day before she arrived).
//   Days are the app's (todayStr / dayShift, rolling at 04:00). The streak, the month and the week read the records live, so
//   they follow the move without anything stored. Reverses byte for byte.
import fs from 'node:fs';
const F = 'dev/index.html', REV = process.argv.includes('--reverse');
let t = fs.readFileSync(F, 'utf8');
if (t.includes('\r\n')) throw new Error('dev/index.html is CRLF - convert to LF first');

const JS = `/* ── MOVING A SUMMARY TO ANOTHER DAY (25 Dec, Asaf) ──
   A user meant to finish yesterday's summary, wrote it on today, and had no way back. So a day's card carries a quiet
   'move to another day': yesterday by default, any past day possible, never a future one. Everything the summary holds
   goes with it - its record, the day's moments, its vlog. Into a day that already has a summary nothing is deleted: the
   moments are added, and where both days answered the same question she is asked which to keep. An undo for 6 s writes
   back every key exactly as it was. And the mistake is headed off: a fresh summary started today while yesterday is
   not summed up first asks which day it is about. */
var RF_MV_META={date:1,createdAt:1,updatedAt:1,done:1,lastStage:1,lastStep:1,stage:1};
/* answers that belong to another answer: they go wherever the choice for that one goes */
var RF_MV_WITH={photoCaption:'photo',dayColor:'photo',influentialPersonImpact:'influentialPerson',takeawayKind:'takeawayForTomorrow',plannedDifferently:'plannedVsActual'};
var _rfMv=null,_rfMvUndo=null;
function rfMvEmpty(v){return v==null||v===''||(Array.isArray(v)&&!v.length)||(typeof v==='object'&&!Array.isArray(v)&&!Object.keys(v).length);}
function rfMvLabel(k){
  if(k==='_vlog')return _t('ולוג');
  var Q=rfAllQs(),i;
  for(i=0;i<Q.length;i++)if(Q[i].id===k)return Q[i].t||Q[i].q||'';
  return _t('תשובה נוספת');
}
// where both days answered differently: one entry per choice (an answer and whatever belongs to it)
function rfMvClash(a,b,va,vb){
  var out=[],k,g,seen={};
  if(a&&b)for(k in a){
    if(!Object.prototype.hasOwnProperty.call(a,k)||RF_MV_META[k])continue;
    g=RF_MV_WITH[k]||k;
    if(seen[g])continue;
    seen[g]=1;
    if(rfMvDiffer(a,b,g))out.push(g);
  }
  if(va&&vb&&JSON.stringify(va)!==JSON.stringify(vb))out.push('_vlog');
  return out;
}
function rfMvDiffer(a,b,g){
  var ks=[g],k;
  for(k in RF_MV_WITH)if(RF_MV_WITH[k]===g)ks.push(k);
  var hasA=ks.some(function(x){return !rfMvEmpty(a[x]);}),hasB=ks.some(function(x){return !rfMvEmpty(b[x]);});
  return hasA&&hasB&&ks.some(function(x){return JSON.stringify(a[x])!==JSON.stringify(b[x]);});
}
function rfMvMerge(a,b,pick){
  if(!b){var c=JSON.parse(JSON.stringify(a));return c;}
  var out={},k,g;
  for(k in b)if(Object.prototype.hasOwnProperty.call(b,k))out[k]=b[k];
  for(k in a){
    if(!Object.prototype.hasOwnProperty.call(a,k)||RF_MV_META[k])continue;
    g=RF_MV_WITH[k]||k;
    if(rfMvDiffer(a,b,g)){if(pick[g]==='a')out[k]=a[k];}
    else if(rfMvEmpty(b[k]))out[k]=a[k];
  }
  /* a key only the target has follows the choice too: choosing this day's photo drops the target's caption with it */
  for(k in RF_MV_WITH)if(pick[RF_MV_WITH[k]]==='a'&&rfMvEmpty(a[k]))delete out[k];
  out.done=!!(a.done||b.done)||undefined;if(!out.done)delete out.done;
  out.createdAt=[a.createdAt,b.createdAt].filter(Boolean).sort()[0];
  out.lastStage=Math.max(a.lastStage||1,b.lastStage||1);
  var sa=a.lastStage||1,sb=b.lastStage||1;
  out.lastStep=sa>sb?a.lastStep:sb>sa?b.lastStep:Math.max(a.lastStep||0,b.lastStep||0);
  return out;
}
function rfMvLinkHTML(ds){
  if(!rfRec(ds))return '';
  return '<button class="rfmv-l" onclick="rfMvOpen(\\''+ds+'\\')">'+esc(_t('העבר ליום אחר'))+'</button>';
}
/* the days offered: today (when moving from a past day), yesterday, and the five before it; any other past day from the calendar */
function rfMvDays(from){
  var out=[],i,d;
  for(i=0;i>=-6;i--){d=dayShift(i);if(d!==from)out.push(d);}
  return out;
}
function rfMvDayName(d){
  if(d===todayStr())return _t('היום');
  if(d===dayShift(-1))return _t('אתמול');
  return dfmt(new Date(d+'T12:00:00'),{weekday:'short',day:'numeric',month:'numeric'});
}
function rfMvOpen(from){
  var y=dayShift(-1);
  _rfMv={from:from,to:from===y?todayStr():y,pick:{}};
  rfMvPaint();
}
function rfMvTo(d){
  if(!_rfMv||!d||d>todayStr()||d===_rfMv.from)return;
  _rfMv.to=d;_rfMv.pick={};rfMvPaint();
}
function rfMvPick(g,w){if(_rfMv){_rfMv.pick[g]=w;rfMvPaint();}}
function rfMvShow(k,v){
  if(k==='photo'||k==='_vlog'){
    var ph=k==='photo'?(v.photo||''):(v&&v.cover)||'';
    return ph?'<span class="rfmv-ph">'+photoImg(ph,'alt=""')+'</span>':'';
  }
  var s='';
  if(k==='mood'&&RF_MOODS)RF_MOODS.forEach(function(m){if(m.v===v)s=m.l;});
  else if(typeof v==='string')s=v;
  else if(typeof v==='number')s=nfmt(v);
  /* chips are stored as their Hebrew keys: translated here, at display */
  else if(Array.isArray(v)&&v.every(function(x){return typeof x==='string';}))s=v.map(function(x){return _t(x);}).join(', ');
  return s?'<span class="rfmv-tx">'+esc(s.length>70?s.slice(0,68)+'…':s)+'</span>':'';
}
function rfMvPaint(){
  var m=_rfMv;if(!m)return;
  var a=rfRec(m.from),b=rfRec(m.to),va=loadVlog(m.from),vb=loadVlog(m.to),cl=rfMvClash(a,b,va,vb),i,g;
  var h='<div class="rf-secs-hd"><span>'+esc(_t('לאיזה יום שייך הסיכום הזה?'))+'</span>'+
    '<button class="rf-secs-x" onclick="rfMvClose()" aria-label="'+esc(_t('סגור'))+'">&times;</button></div>'+
    '<div class="rf-secs-n">'+esc(_t('הסיכום של {d}',{d:fmtDate(m.from)}))+'</div>'+
    '<div class="rf-chips rfmv-days">';
  rfMvDays(m.from).forEach(function(d){
    h+='<button class="rf-chip'+(d===m.to?' on':'')+'" onclick="rfMvTo(\\''+d+'\\')">'+esc(rfMvDayName(d))+'</button>';
  });
  var other=rfMvDays(m.from).indexOf(m.to)<0;
  h+='<label class="rf-chip rfmv-cal'+(other?' on':'')+'">'+esc(other?fmtDate(m.to):_t('יום אחר…'))+
     '<input type="date" max="'+todayStr()+'" value="'+m.to+'" onchange="rfMvTo(this.value)"></label></div>';
  if(b){
    h+='<div class="rfmv-n">'+esc(_t('ביום הזה כבר יש סיכום. הרגעים יתווספו אליו, ושום דבר לא יימחק.'))+'</div>';
    if(cl.length)h+='<div class="rfmv-n">'+esc(_t('בשני הימים יש תשובה לאותה שאלה. מה להשאיר?'))+'</div>';
    for(i=0;i<cl.length;i++){
      g=cl[i];
      var w=m.pick[g]||'b';
      var sa=g==='_vlog'?va:a,sb=g==='_vlog'?vb:b;
      h+='<div class="rfmv-q"><div class="rfmv-qt">'+esc(rfMvLabel(g))+'</div><div class="rfmv-two">'+
        '<button class="rfmv-o'+(w==='a'?' on':'')+'" onclick="rfMvPick(\\''+g+'\\',\\'a\\')"><b>'+esc(rfMvDayName(m.from))+'</b>'+rfMvShow(g,g==='photo'?sa:g==='_vlog'?sa:sa[g])+'</button>'+
        '<button class="rfmv-o'+(w==='b'?' on':'')+'" onclick="rfMvPick(\\''+g+'\\',\\'b\\')"><b>'+esc(rfMvDayName(m.to))+'</b>'+rfMvShow(g,g==='photo'?sb:g==='_vlog'?sb:sb[g])+'</button>'+
        '</div></div>';
    }
  }
  h+='<button class="rf-next rfmv-go" onclick="rfMvGo()">'+esc(m.to===dayShift(-1)?_t('להעביר לאתמול'):m.to===todayStr()?_t('להעביר להיום'):_t('להעביר ל-{d}',{d:fmtDate(m.to)}))+'</button>';
  var ov=document.getElementById('rf-secs');
  if(!ov){
    document.body.insertAdjacentHTML('beforeend','<div class="rf-secs-ov" id="rf-secs" onclick="if(event.target===this)rfMvClose()"><div class="rf-secs rfmv"></div></div>');
    ov=document.getElementById('rf-secs');document.body.style.overflow='hidden';
  }
  ov.firstChild.innerHTML=h;
  hydratePhotos(ov);
}
function rfMvClose(){_rfMv=null;rfSecsClose();}
function rfMvKeys(d){return ['sum_'+d,RFM_PRE+d,vlogKey(d)];}
function rfMvGo(){
  var m=_rfMv;if(!m||m.to>todayStr()||m.to===m.from)return;
  var a=rfRec(m.from);if(!a){rfMvClose();return;}
  var b=rfRec(m.to),before={},k,i;
  rfMvKeys(m.from).concat(rfMvKeys(m.to)).forEach(function(x){before[x]=localStorage.getItem(x);});
  var out=rfMvMerge(a,b,m.pick);
  out.date=m.to;out.updatedAt=new Date().toISOString();
  /* the moments: both days' together, in the order they were caught */
  var mo=rfmLoad(m.to).concat(rfmLoad(m.from)).sort(function(x,y){return (x.ts||0)-(y.ts||0);});
  var va=loadVlog(m.from),vb=loadVlog(m.to),vl=vb&&(!va||m.pick._vlog!=='a')?vb:va;
  try{
    saveSummary(m.to,out);rfmSave(m.to,mo);
    if(vl)saveVlog(m.to,vl);
    for(i=0,k=rfMvKeys(m.from);i<k.length;i++)localStorage.removeItem(k[i]);
    var pl=JSON.parse(localStorage.getItem(RF_PLACE_KEY)||'null');
    if(pl&&pl.d===m.from){before[RF_PLACE_KEY]=localStorage.getItem(RF_PLACE_KEY);localStorage.removeItem(RF_PLACE_KEY);}
  }catch(e){}
  var to=m.to,from=m.from;
  rfMvClose();closeDayCard();
  if(_rfDate===from)_rfDate=to;
  clearTimeout(_rfMvUndo&&_rfMvUndo.t);
  _rfMvUndo={before:before,from:from,to:to,t:setTimeout(rfMvUndoEnd,6000)};
  undoBarHide();
  var bar=document.createElement('div');
  bar.id='undo-bar';bar.className='undo-bar';bar.setAttribute('role','status');
  bar.innerHTML='<span class="undo-t">'+esc(to===dayShift(-1)?_t('הועבר לאתמול'):to===todayStr()?_t('הועבר להיום'):_t('הועבר ל-{d}',{d:fmtDate(to)}))+'</span>'+
    '<button class="undo-b" onclick="rfMvUndo()">'+esc(_t('ביטול|פעולה'))+'</button><i class="undo-run rfmv-run"></i>';
  document.body.appendChild(bar);
  rfMvRedraw();
}
function rfMvUndoEnd(){_rfMvUndo=null;undoBarHide();}
function rfMvUndo(){
  var u=_rfMvUndo;if(!u)return;
  clearTimeout(u.t);_rfMvUndo=null;
  for(var k in u.before){try{if(u.before[k]==null)localStorage.removeItem(k);else localStorage.setItem(k,u.before[k]);}catch(e){}}
  if(_rfDate===u.to)_rfDate=u.from;
  undoBarHide();rfMvRedraw();
}
// whatever screen shows days: draw it again from the records
function rfMvRedraw(){
  try{
    if(document.body.classList.contains('mod-endofday'))renderReflect();
    else if(typeof render==='function')render();
  }catch(e){}
}
/* 'על אתמול או על היום?' - asked once per start, only while yesterday has no finished summary, today has none
   begun, and she has finished one before (a new user's first evening is not asked about a day before she came) */
function rfAskDay(){
  var y=dayShift(-1);
  if(rfRec(todayStr())||sumDone(y)||!gsFirst())return false;
  var old=document.getElementById('rf-secs');if(old)old.remove();
  document.body.insertAdjacentHTML('beforeend','<div class="rf-secs-ov" id="rf-secs" onclick="if(event.target===this)rfSecsClose()"><div class="rf-secs rfmv rfmv-ask">'+
    '<div class="rf-secs-hd"><span>'+esc(_t('על אתמול או על היום?'))+'</span>'+
    '<button class="rf-secs-x" onclick="rfSecsClose()" aria-label="'+esc(_t('סגור'))+'">&times;</button></div>'+
    '<div class="rf-secs-n">'+esc(_t('אתמול עוד לא סוכם.'))+'</div>'+
    '<div class="rfmv-two">'+
      '<button class="rf-next rfmv-a" onclick="rfSecsClose();rfPickDay(dayShift(-1))"><b>'+esc(_t('על אתמול'))+'</b><small>'+esc(fmtDate(y))+'</small></button>'+
      '<button class="rf-next rfmv-a" onclick="rfSecsClose();rfStart(todayStr(),1)"><b>'+esc(_t('על היום'))+'</b><small>'+esc(fmtDate(todayStr()))+'</small></button>'+
    '</div></div></div>');
  document.body.style.overflow='hidden';
  return true;
}
`;

const CSS = `/* moving a summary to another day (rfMvOpen) and 'yesterday or today?' (rfAskDay) */
.rfmv-l{display:block;margin:14px auto 0;padding:10px 14px;min-height:44px;background:none;border:none;font-family:inherit;font-size:13px;font-weight:700;color:var(--nu-muted,#6d675e);cursor:pointer;text-decoration:underline;text-decoration-color:rgba(109,103,94,.35);text-underline-offset:3px}
.rfmv .rf-chips{gap:8px}
.rfmv .rf-chip{padding:9px 13px;font-size:13.5px}
.rfmv-cal{position:relative;overflow:hidden}
.rfmv-cal input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer}
.rfmv-n{font-size:13px;color:var(--nu-muted,#6d675e);line-height:1.55;margin:16px 0 0}
.rfmv-q{margin-top:14px}
.rfmv-qt{font-size:13.5px;font-weight:800;color:var(--nu-ink,#4a4540);margin-bottom:8px}
.rfmv-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.rfmv-o{display:flex;flex-direction:column;gap:6px;align-items:stretch;text-align:start;padding:10px 12px;min-height:54px;border-radius:16px;border:1.5px solid transparent;background:var(--nu-ground,#e9e7e3);box-shadow:-3px -3px 8px var(--nu-lit,rgba(255,255,255,.95)),3px 4px 9px var(--nu-shade,rgba(176,168,156,.44));font-family:inherit;cursor:pointer;color:var(--nu-ink,#4a4540)}
.rfmv-o b{font-size:12.5px}
.rfmv-o.on{box-shadow:inset 3px 4px 8px var(--nu-shade,rgba(176,168,156,.44)),inset -3px -3px 7px var(--nu-lit,rgba(255,255,255,.95)),0 0 0 2px rgba(240,169,46,.45)}
.rfmv-tx{font-size:12.5px;line-height:1.45;color:var(--nu-muted,#6d675e);unicode-bidi:plaintext;overflow-wrap:anywhere}
.rfmv-ph img{display:block;width:100%;height:64px;object-fit:cover;border-radius:10px}
.rfmv-go{margin-top:22px}
.rfmv-a{display:flex;flex-direction:column;gap:2px;align-items:center;margin-top:12px}
.rfmv-a small{font-size:11.5px;font-weight:600;opacity:.85}
.rfmv-run{animation-duration:6s}
/* dev's corner badge sat over the undo bar's button (both at the bottom inline-end) - the bar wins while it is up */
body:has(#undo-bar) #dev-badge{display:none!important}
`;

const edits = [
  // the code, after the moments' delete
  ["/* the summed-up day's photo as a polaroid, its date written under it (18 Dec, IMG_6430) */\n",
   JS + "/* the summed-up day's photo as a polaroid, its date written under it (18 Dec, IMG_6430) */\n"],
  // the styles, after the sheet's own
  [".rf-secs-x{background:none;border:none;font-size:22px;line-height:1;color:var(--muted-soft);cursor:pointer;font-family:inherit;padding:0 4px}\n",
   ".rf-secs-x{background:none;border:none;font-size:22px;line-height:1;color:var(--muted-soft);cursor:pointer;font-family:inherit;padding:0 4px}\n" + CSS],
  // starting today's summary asks first when yesterday is open
  ["function rfStart(d){if(olpBlocks('write'))return;rfmKeep();",
   "function rfStart(d,asked){if(olpBlocks('write'))return;if(!asked&&(!d||d===todayStr())&&rfAskDay())return;rfmKeep();"],
  // the link: under the card in its overlay, and under the card on the closing screen
  ["    '<button class=\"summary-close\" onclick=\"closeDayCard()\">&times;</button>'+card+'</div>';\n",
   "    '<button class=\"summary-close\" onclick=\"closeDayCard()\">&times;</button>'+card+rfMvLinkHTML(dateStr)+'</div>';\n"],
  ["  h+=dayCardHTML(_rfDate);\n",
   "  h+=dayCardHTML(_rfDate)+rfMvLinkHTML(_rfDate);\n"],
  // and on סיום יום's own screen, begun or finished - begun is exactly the moment the mistake is noticed
  ["    h+='<button onclick=\"rfStart()\" class=\"rf-ghost\">'+_t('התחל מחדש')+'</button>';\n",
   "    h+='<button onclick=\"rfStart()\" class=\"rf-ghost\">'+_t('התחל מחדש')+'</button>'+rfMvLinkHTML(today);\n"],
  ["    h+='<button onclick=\"rfResume()\" class=\"rf-ghost\" style=\"margin-top:8px\">'+_t('פתח שוב')+'</button>';\n",
   "    h+='<button onclick=\"rfResume()\" class=\"rf-ghost\" style=\"margin-top:8px\">'+_t('פתח שוב')+'</button>'+rfMvLinkHTML(today);\n"],
];
for (const [x, y] of edits) {
  const [from, to] = REV ? [y, x] : [x, y];
  const n = t.split(from).length - 1;
  if (n !== 1) throw new Error((REV ? 'reverse' : 'apply') + ': anchor found ' + n + 'x: ' + from.slice(0, 80));
  t = t.replace(from, () => to);
}
fs.writeFileSync(F, t); console.log(REV ? 'reversed' : 'applied');
