/* stretch-ends (Asaf, 31 Dec): the stretches after a workout are shown before they start and end on a screen that leads back to the
 * summary; any other clock that runs out goes on by itself instead of standing on 0:00. Strings: tools/add-keys-stretch-ends.mjs
 * Run: node tools/patches/stretch-ends.mjs [file] [--reverse]   (after both-sides.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`.gts .st-th{background:#140f0c}
`,
   ".gts .st-th{background:#140f0c}\n.sts .st-li{padding:9px 0;gap:13px}\n.sts .st-th{width:64px;height:64px;border-radius:16px}\n.sts .st-x b{font-size:17px;white-space:normal;line-height:1.2}\n.sts .st-x span{font-size:14px}\n.sts .sts-x{flex:none;width:44px;height:44px;border:0;background:none;font:inherit;font-size:22px;line-height:1;color:var(--nu-muted);cursor:pointer}\n.sts .gt-nm{text-wrap:balance;font-size:min(6.6vw,27px)}\n.sts .gt-of{font-size:16px;margin-top:6px}\n.sts .wtr-b{font-size:18px}\n.ste{display:flex;flex-direction:column}\n.ste-m{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:0}\n.ste-p{width:min(46vw,190px);aspect-ratio:1;margin-bottom:22px}\n.ste-l{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:26px}\n.ste-l .st-th{position:relative;overflow:visible;width:58px;height:58px;background:none}\n.ste-l .st-th video{border-radius:16px}\n.ste-l .st-th::after{content:'\\2713';position:absolute;bottom:-6px;inset-inline-end:-6px;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:800;color:#fff;background:#3f7d50}\n"],
  [`  h+='<button class="cf-no" id="wt-sv-x">'+esc(after?_t('לא עכשיו'):_t('ביטול'))+'</button></div></div>';
  ov.innerHTML=h;document.body.appendChild(ov);
`,
   `  h+='<button class="cf-no" id="wt-sv-x">'+esc(after?_t('לא עכשיו'):_t('ביטול'))+'</button></div></div>';
  ov.innerHTML=h;document.body.appendChild(ov);
  var shut=function(){wtSheetClose();if(after&&_wtPlan===plan&&_wtFull)wtDone();};
`],
  [`    wtSheetClose();
`,
   `    shut();
`],
  [`  document.getElementById('wt-sv-new').onclick=function(){go(false);};
  document.getElementById('wt-sv-x').onclick=wtSheetClose;
  ov.onclick=function(ev){if(ev.target===ov)wtSheetClose();};
`,
   `  document.getElementById('wt-sv-new').onclick=function(){go(false);};
  document.getElementById('wt-sv-x').onclick=shut;
  ov.onclick=function(ev){if(ev.target===ov)shut();};
`],
  [`    wtPlanStart('stretch',ST_HOLD,ST_GAP,1,ST_PREP,p.names,p.sides);
  });
}
`,
   "    wtPlanStart('stretch',ST_HOLD,ST_GAP,1,ST_PREP,p.names,p.sides);\n  });\n}\n/* ── BEFORE AND AFTER THE STRETCHES OF A WORKOUT (31 Dec) ──\n   Asaf pressed \"start\" in the summary and the clock ran at once; and after the last one the ring stood on 0:00 with nowhere to go.\n   Now what was fitted to the workout is shown first, each can be taken out, and one tap starts it; the end is a screen of its own\n   that leads back into the summary. */\nvar _stp=null;\nfunction stPrev(list){exLoad(function(){_stp={ids:String(list||'').split(',')};stPrevPaint();});}\nfunction stPrevClose(){_stp=null;_fsq.back=null;var el=document.getElementById('sts');if(el)el.remove();}\nfunction stPrevDrop(id){if(_stp&&_stp.ids.length>1){_stp.ids=_stp.ids.filter(function(x){return x!==id;});stPrevPaint();}}\nfunction stPrevGo(){var l=_stp&&_stp.ids.join(','),el=document.getElementById('sts');if(!l)return;_stp=null;stStart(l);if(el)setTimeout(function(){el.remove();},60);}\nfunction stVidTag(e){return EX_DEMO[exDemoId(e)]?'<video src=\"'+stVidSrc(e)+'\" muted loop playsinline autoplay preload=\"metadata\" aria-hidden=\"true\"></video>':'';}\nfunction stPrevPaint(){\n  var el=document.getElementById('sts'),h,p=_stp;if(!p)return;\n  if(!el){document.body.insertAdjacentHTML('beforeend','<div id=\"sts\" class=\"wtr gts sts\"></div>');el=document.getElementById('sts');}\n  h='<div class=\"wtr-top\"><button class=\"wtr-min\" onclick=\"stPrevClose()\">&#8249; '+_t('חזרה')+'</button></div>'+\n    '<div class=\"gt-hd\"><div class=\"gt-nm\">'+_t('שחרור ומתיחות לשרירים שעבדו היום')+'</div><div class=\"gt-of\">'+esc(stSumText(p.ids))+'</div></div><div class=\"gts-l\"><div class=\"st-list\">';\n  p.ids.forEach(function(id){\n    var e=stRow(id);if(!e||!exHasDemo(e))return;\n    h+='<div class=\"st-li\"><span class=\"st-th\">'+stVidTag(e)+'</span><span class=\"st-x\"><b>'+esc(exTitle(e))+'</b><span>'+esc(_t(e.m[0])+' · '+stHoldText(e))+'</span></span>'+\n      (p.ids.length>1?'<button class=\"sts-x\" onclick=\"stPrevDrop(\\''+id+'\\')\" aria-label=\"'+esc(_t('הסר'))+'\">&times;</button>':'')+'</div>';\n  });\n  el.innerHTML=h+'</div></div><div class=\"wtr-ctrl\"><button class=\"wtr-b\" onclick=\"stPrevGo()\">'+_t('להתחיל')+'</button></div>';\n}\nfunction stEnd(p){\n  if(document.getElementById('ste'))return;\n  var ids=[];\n  p.names.forEach(function(n){var e=exByName(n);if(e&&ids.indexOf(e.id)<0)ids.push(e.id);});\n  document.body.insertAdjacentHTML('beforeend','<div id=\"ste\" class=\"wtr sts ste\"><div class=\"ste-m\"><div class=\"ste-p\" id=\"ste-p\"></div><div class=\"gt-hd\"><div class=\"gt-nm\">'+_t('סיימת את המתיחות')+'</div><div class=\"gt-of\">'+esc(stSumText(ids))+'</div></div><div class=\"ste-l\">'+\n    ids.map(function(id){return '<span class=\"st-th\">'+stVidTag(stRow(id))+'</span>';}).join('')+'</div></div><div class=\"wtr-ctrl\"><button class=\"wtr-b\" onclick=\"stEndGo()\">'+_t('חזרה לסיכום האימון')+'</button></div></div>');\n  beemMount(document.getElementById('ste-p'),{play:'counted'});\n}\nfunction stEndGo(){wtDone();var el=document.getElementById('ste');if(el)el.remove();}\n/* a clock that ran to its end closes by itself, onto the summary - none stands on 0:00 and waits. Small in the corner, it waits to be opened */\nfunction wtEndSoon(p){\n  setTimeout(function(){\n    if(_wtPlan!==p||!_wtFull||_wtPhase!=='done')return;\n    if(p.kind==='stretch'&&_fsq.back)stEnd(p);else if(!document.getElementById('wt-sv-ov'))wtDone();\n  },1400);\n}\n"],
  [`  var w={},order=[],all=exShown(),out=[],used={},i,j,e,m,n;
`,
   `  var w={},order=[],all=exShown(),out=[],used={},i,j,e,m,n,shin=0;
`],
  [`    if(!e||e.st)continue;
`,
   `    if(!e||e.st)continue;
    if(e.id==='x181')shin=1;
`],
  [`      var x=all[k];
`,
   `      var x=all[k];
      if((x.id==='x286'||x.id==='x287')&&!shin)continue;   // the front of the shin: only after an exercise for it, not after calf raises
`],
  ["    '<button class=\"tm-start\" onclick=\"stStart(\\''+ids.join(',')+'\\')\">'+_t('להתחיל')+'</button></div>';\n",
   "    '<button class=\"tm-start\" onclick=\"fsqCool(\\''+ids.join(',')+'\\')\">'+_t('להתחיל')+'</button></div>';\n"],
  [`  if(_lk&&_wtFrom){_ls=((_wtPaused||Date.now())-_wtFrom)/1000,_lt=_lp.prep+_lp.rounds*(_lp.work+_lp.rest);_lm=Math.round(Math.min(_ls,_lt)/60);}
`,
   `  if(_lk&&_wtFrom){_lt=_lp.prep+wtIntervals(_lp)*(_lp.work+_lp.rest),_ls=Math.min(_lt,((_wtPaused||Date.now())-_wtFrom)/1000);_lm=Math.round(Math.min(_ls,_lt)/60);}
`],
  [`function wtOpenFull(){_wtFull=true;wtPaint();}
`,
   `function wtOpenFull(){_wtFull=true;wtPaint();if(_wtMode==='plan'&&_wtPlan&&_wtPhase==='done')wtEndSoon(_wtPlan);}
`],
  [`      if(_wtPlan&&_wtPlan.kind==='follow')gtFinish(true);
`,
   `      if(_wtPlan&&_wtPlan.kind==='follow')gtFinish(true);else wtEndSoon(_wtPlan);
`],
  ["      h+='<details class=\"ws-s ws-st\"><summary>'+fsIcon('stretch')+'<b>'+_t('שחרור ומתיחות לשרירים שעבדו היום')+'<small>'+esc(stSumText(ids))+'</small></b><button class=\"ws-stb\" onclick=\"event.preventDefault();stStart(\\''+ids.join(',')+'\\')\">'+_t('להתחיל')+'</button></summary>'+stListHTML(ids)+'</details>';\n",
   "      h+='<details class=\"ws-s ws-st\"><summary>'+fsIcon('stretch')+'<b>'+_t('שחרור ומתיחות לשרירים שעבדו היום')+'<small>'+esc(stSumText(ids))+'</small></b><button class=\"ws-stb\" onclick=\"event.preventDefault();fsqCool(\\''+ids.join(',')+'\\')\">'+_t('להתחיל')+'</button></summary>'+stListHTML(ids)+'</details>';\n"],
  [`function fsqCool(ids){_fsq.back=fsqNow(_fitSummaryEntry)?_fitSummaryEntry:null;stStart(ids);}
`,
   `function fsqCool(ids){_fsq.back=fsqNow(_fitSummaryEntry)?_fitSummaryEntry:null;stPrev(ids);}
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
