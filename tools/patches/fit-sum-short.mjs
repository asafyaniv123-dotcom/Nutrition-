/* fit-sum-short: the first screen of the summary in under two screens, what was done first and the record under it, and the stretching
 * offered at its foot and coming back to it (Asaf, 30 Dec: "too big, four screens to scroll"). The treadmill the same.
 * Pictures: L-s1-tools/app-walks/summary-days.cjs
 * Run: node tools/patches/fit-sum-short.mjs [file] [--reverse]   (after fit-sum-smart.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`.wsq>.ws-dish{margin-top:14px}
.wsm.wsq .fsq-m{margin-top:16px;padding:16px 16px 14px}
.fsq-m .ws-h{margin-bottom:8px}
`,
   `.wsq>.ws-dish{margin-top:14px}
`],
  [`.fsq-ml>span b{display:block;font-size:18px;font-weight:800;line-height:1.2}
.fsq-ml>span small{font-size:14px;font-weight:700;color:var(--nu-muted)}
.fsq-ml.lots{gap:4px}.fsq-ml.lots>span b{font-size:15px}.fsq-ml.lots>span small{font-size:12.5px}
.fsq-b{flex:none;display:flex;gap:12px;direction:ltr;filter:drop-shadow(1px 3px 4px rgba(120,105,85,.3))}
.fsq-b span{position:relative;display:block;height:168px}
`,
   `.fsq-ml>span{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:3px 6px}
.fsq-ml>span b{font-size:14.5px;font-weight:800;line-height:1.2}
.fsq-ml>span small{grid-area:1/2;font-size:12.5px;color:var(--nu-muted)}
.fsq-ml .fsa-b{grid-column:1/-1}
.fsq-b{flex:none;display:flex;gap:6px;direction:ltr;filter:drop-shadow(1px 3px 4px rgba(120,105,85,.3))}
.fsq-b span{position:relative;display:block;height:112px}
`],
  [`/* what the workout says */
.wsm.wsq .fsa-h{margin-top:14px;padding:16px}
.fsa-t{display:flex;align-items:center;gap:15px;margin-bottom:13px}
.fsa-t>div{display:flex;flex-direction:column;align-items:flex-start;gap:3px;min-width:0}
.fsa-t .ws-pr{font-size:13px;padding:3px 11px}
.fsa-t small{font-size:16px;font-weight:700;line-height:1.25}
.fsa-t b{font-size:32px;font-weight:800;line-height:1.1}
.fsa-t i{font-style:normal;font-size:15px;font-weight:700;color:var(--nu-muted)}
.fsa-v{flex:none;display:grid;place-items:center;width:78px;height:78px;border-radius:18px;overflow:hidden;box-shadow:-3px -3px 7px var(--nu-lit),3px 4px 9px var(--nu-shade)}
.fsa-v.big{width:128px;height:128px;border-radius:24px}
`,
   `/* what the workout says: the first screen, small enough to be read in a glance or two (Asaf, 30 Dec) */
.wsm.wsq.fst{padding-bottom:calc(8px + env(safe-area-inset-bottom))}
.fst .wsq-p{margin-bottom:10px}
.wsm.wsq.fst .ws-s{margin-top:11px;padding:11px 14px;border-radius:22px}
.fst .ws-h{gap:6px;margin:0 0 4px;padding:0;font-size:17px}
.fst .ws-h:after{display:none}
.fst .ws-h small{margin-inline-start:auto;font-size:12.5px;font-weight:400;color:var(--nu-muted)}
.fst .ws-h .ws-pz{--z:34px;margin:-4px 0}
.fsa-t{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 8px;margin-bottom:3px}
.fsa-t .ws-pr{font-size:12.5px;padding:2px 9px}
.fsa-t small,.fsa-t b{font-size:16px;font-weight:700}
.fsa-t b{font-weight:800}
.fsa-v{flex:none;display:grid;place-items:center;width:52px;height:52px;border-radius:14px;overflow:hidden;box-shadow:-2px -2px 5px var(--nu-lit),2px 3px 6px var(--nu-shade)}
`],
  [`.fsa-h h3{margin:0;font-size:22px;font-weight:800;line-height:1.25;text-wrap:balance}
.fsa-h>p{margin:5px 0 0;font-size:16px;line-height:1.4;color:var(--nu-muted)}
.fsa-c{margin:17px 0 8px;font-size:15px;font-weight:800}
.fsa-g{padding:12px 12px 11px;border-radius:20px;box-shadow:inset 3px 3px 7px var(--nu-shade),inset -3px -3px 7px var(--nu-lit)}
.fsa-g svg{display:block;width:100%;height:auto;overflow:visible}
`,
   `.fsa-h h3{margin:0;font-size:17px;font-weight:800;line-height:1.3;text-wrap:balance}
.fsa-h>p{margin:2px 0 0;font-size:14.5px;line-height:1.4;color:var(--nu-muted)}
.fsa-c{display:flex;justify-content:space-between;gap:8px;margin:9px 0 5px;font-size:13px;color:var(--nu-muted)}
.fsa-c em{font-style:normal;font-weight:800;color:#7a4e14;white-space:nowrap}
.fsa-g{direction:ltr;display:flex;align-items:center;gap:8px;padding:7px 11px;border-radius:15px;box-shadow:inset 2px 3px 6px var(--nu-shade),inset -2px -2px 6px var(--nu-lit)}
.fsa-g svg{flex:1;min-width:0;height:48px;overflow:visible}
`],
  [`.fsa-g .s{stroke:#cbbfb3;stroke-width:9}.fsa-g .w{stroke:#efe7df;stroke-width:7;transform:translate(.8px,1.6px)}
.fsa-g .a{stroke:#f0a92e;stroke-width:4;filter:drop-shadow(0 0 3px rgba(240,169,46,.6));stroke-dasharray:1;transition:stroke-dashoffset 1.5s .6s cubic-bezier(.3,.7,.2,1)}
`,
   `.fsa-g .s{stroke:#cbbfb3;stroke-width:6}.fsa-g .w{stroke:#efe7df;stroke-width:4.6;transform:translate(.6px,1.1px)}
.fsa-g .a{stroke:#f0a92e;stroke-width:2.8;filter:drop-shadow(0 0 2px rgba(240,169,46,.6));stroke-dasharray:1;transition:stroke-dashoffset 1.3s .4s cubic-bezier(.3,.7,.2,1)}
`],
  [`.fsa-g circle{fill:#f6efe8;stroke:#d9a24a;stroke-width:1.5}
.fsa-g .n{fill:#f3a21f;stroke:#fff3dc;stroke-width:2.5;filter:drop-shadow(0 0 5px rgba(240,150,30,.85))}
.fsa-e{direction:ltr;display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px}
.fsa-e span{display:flex;flex-direction:column;text-align:left}
.fsa-e :is(b,small,em){unicode-bidi:plaintext}
.fsa-e span:last-child{text-align:right}
.fsa-e b{font-size:17px;font-weight:800}
.fsa-e small{font-size:13px;color:var(--nu-muted)}
.fsa-e em{font-style:normal;font-size:14px;font-weight:800;color:#7a4e14;text-align:center}
.fsa-g p{margin:8px 0 0;font-size:13px;line-height:1.35;color:var(--nu-muted)}
.fsa-n{display:flex;gap:10px;margin:16px 0 0}
.fsa-n>div{flex:1 1 0;min-width:0;padding:12px 4px 10px;text-align:center;border-radius:20px;box-shadow:-4px -4px 10px var(--nu-lit),5px 6px 13px var(--nu-shade)}
.fsa-n b{display:block;font-size:24px;font-weight:800;line-height:1.1;font-variant-numeric:tabular-nums}
.fsa-n small{display:block;font-size:13px;font-weight:700;line-height:1.25;overflow-wrap:anywhere}
.fsa-n em{display:block;margin-top:4px;font-style:normal;font-size:13px;color:var(--nu-muted)}
.fsa-r{padding:14px 0;border-top:1px solid rgba(143,136,126,.24)}
.ws-h+.fsa-r{border-top:0;padding-top:4px}
.fsa-rt{display:flex;align-items:flex-start;gap:13px}
.fsa-rt>div{flex:1;min-width:0}
.fsa-r h4{margin:0 0 4px;padding-inline-end:26px;font-size:17px;font-weight:800;line-height:1.25}
.fsa-r p{margin:0;font-size:15px}
.fsa-w{display:flex;flex-wrap:wrap;align-items:center;gap:5px 10px;margin:0 0 5px}
.fsa-w b{font-size:18px;font-weight:800;white-space:nowrap}
.fsa-w span{display:flex;flex-wrap:wrap;gap:5px}
.fsa-w i{display:grid;place-items:center;min-width:33px;height:30px;padding:0 5px;border-radius:10px;font-style:normal;font-size:16px;font-weight:700;box-shadow:inset 2px 2px 4px var(--nu-shade),inset -2px -2px 4px var(--nu-lit)}
`,
   `.fsa-g circle{fill:#f6efe8;stroke:#d9a24a;stroke-width:1.1}
.fsa-g .n{fill:#f3a21f;stroke:#fff3dc;stroke-width:1.8;filter:drop-shadow(0 0 4px rgba(240,150,30,.85))}
.fsa-g span{flex:none;display:flex;flex-direction:column;text-align:center;line-height:1.25}
.fsa-g :is(b,small){unicode-bidi:plaintext}
.fsa-g b{font-size:14.5px;font-weight:800}
.fsa-g small{font-size:11.5px;color:var(--nu-muted)}
.fsa-n{display:flex;align-items:center;gap:4px}
.wsm .fsa-n .ws-dish{flex:none;width:76px;height:76px;margin:0}
.fsa-n .ws-mip{left:6px;top:6px;width:64px;height:64px}
.fsa-n>div:not(.ws-dish){flex:1 1 0;min-width:0;padding:0 2px;text-align:center}
.fsa-n>div+div+div{border-inline-start:1px solid rgba(143,136,126,.28)}
.fsa-n b{display:block;font-size:21px;font-weight:800;line-height:1.1;font-variant-numeric:tabular-nums}
.fsa-n small{display:block;font-size:12px;font-weight:700;line-height:1.25;overflow-wrap:anywhere}
.fsa-n em{display:block;font-style:normal;font-size:12px;line-height:1.3;color:var(--nu-muted)}
.wsm.wsq.fst .wse-c{padding-bottom:4px}
.fst .wse-c .wsh-a{width:62px;height:62px}
.fst .wsh-a .f{top:8px;height:45px}
.fst .wsh-a .c{inset:6px;width:50px;height:50px}
.fst .wsh-a .d{left:10px;top:19px;width:42px}
.fst .wsh-a .b{left:6px;top:6px;width:50px;height:50px}
.fst .wsh-a .b img{top:4px;height:111px}
.fst .wse-top{gap:12px;margin-bottom:8px}
.fst .wse-w{flex-direction:row;flex-wrap:wrap;align-items:center;gap:0 10px}
.fst .wse-w .cap{order:3;width:100%;font-size:13px}
.fst .wse-w .ws-pr{margin:0}
.fst .wse-n b{font-size:26px}
.wsq-l.fsa-ph{margin-top:12px;min-height:50px;padding:4px 16px;border-radius:18px;font-size:15.5px;position:relative;cursor:pointer}
.fsa-ph i{flex:none;width:44px;height:35px;background:center/contain no-repeat;-webkit-mask:radial-gradient(closest-side,#000 74%,transparent);mask:radial-gradient(closest-side,#000 74%,transparent)}
.fsa-ph input{position:absolute;inset:0;width:100%;height:100%;opacity:0}
.wsm.wsq.fst .ws-st{padding-block:8px}
.fst .ws-st summary b{font-size:15px;line-height:1.25;text-wrap:balance}
.fst .ws-st .ws-pz{--z:46px}
.fsa-r{padding:9px 0;border-top:1px solid rgba(143,136,126,.24)}
.fsa-r:last-child{padding-bottom:0}
.ws-h+.fsa-r{border-top:0;padding-top:2px}
.fsa-rt{display:flex;align-items:center;gap:11px}
.fsa-rt>div:not(.ws-dl){flex:1;min-width:0}
.fsa-r h4{margin:0 0 3px;font-size:15.5px;font-weight:800;line-height:1.25}
.fsa-r h4 .ws-pr{display:inline-block;margin-inline-start:4px;vertical-align:1px}
.fsa-r p{margin:0;font-size:14.5px}
:root:not([lang=he]) .fsa-r .ws-dl{font-size:12px!important}
.fsa-r .ws-dl{flex:none;max-width:84px;min-width:min-content;padding-inline-end:20px;font-size:13px;line-height:1.25;text-align:end;box-sizing:content-box}
.wsq .fsa-r.wsq-d>summary:after{inset-inline-end:2px;top:calc(50% - 7px);width:7px;height:7px}
.wsq .fsa-r.wsq-d[open]>summary:after{top:calc(50% - 2px)}
.fsa-w{display:flex;flex-wrap:wrap;align-items:center;gap:3px 7px}
.fsa-w+.fsa-w{margin-top:3px}
.fsa-w b{font-size:15.5px;font-weight:800;white-space:nowrap}
.fsa-w span{display:flex;flex-wrap:wrap;gap:4px}
.fsa-w i{display:grid;place-items:center;min-width:26px;height:24px;padding:0 3px;border-radius:8px;font-style:normal;font-size:14px;font-weight:700;box-shadow:inset 1px 2px 3px var(--nu-shade),inset -1px -1px 3px var(--nu-lit)}
`],
  [`.fsa-i>div:not(.ws-h){display:flex;align-items:center;gap:12px;padding:11px 0;border-top:1px solid rgba(143,136,126,.24)}
`,
   `.fsa-i>div:not(.ws-h){display:flex;align-items:center;gap:9px;padding:7px 0;border-top:1px solid rgba(143,136,126,.24)}
`],
  [`.fsa-i .ws-pz{margin:0}
`,
   `.fsa-i .ws-pz{--z:36px;margin:0}
`],
  [`.fsa-i b{display:block;font-size:17px;font-weight:800;line-height:1.3}
.fsa-i small{display:block;margin-top:2px;font-size:15px;line-height:1.4;color:var(--nu-muted)}
.fsa-b{display:block;height:8px;margin:5px 0 3px;border-radius:5px;overflow:hidden;box-shadow:inset 1px 2px 3px var(--nu-shade),inset -1px -1px 2px var(--nu-lit)}
`,
   `.fsa-i b{display:block;font-size:15px;font-weight:800;line-height:1.3}
.fsa-i small{display:block;font-size:13.5px;line-height:1.35;color:var(--nu-muted)}
.fsa-b{display:block;height:7px;margin:0;border-radius:5px;overflow:hidden;box-shadow:inset 1px 2px 3px var(--nu-shade),inset -1px -1px 2px var(--nu-lit)}
`],
  [`.fsa-o>div{display:grid;grid-template-columns:minmax(0,1.5fr) 1fr 1.1fr .6fr;gap:6px;align-items:center;min-height:44px;border-top:1px solid rgba(143,136,126,.24);font-size:15px}
`,
   `.fsa-o{margin-top:6px}
.fsa-o>div{display:grid;grid-template-columns:minmax(0,1.5fr) 1fr 1.1fr .6fr;gap:6px;align-items:center;min-height:32px;border-top:1px solid rgba(143,136,126,.24);font-size:14px}
`],
  [`  '{n} תרגילים השתפרו היום.':{one:'תרגיל אחד השתפר היום.',two:'שני תרגילים השתפרו היום.',other:'{n} תרגילים השתפרו היום.'},
  'ועוד {n} תרגילים שהשתפרו היום.':{one:'ועוד תרגיל אחד שהשתפר היום.',two:'ועוד שני תרגילים שהשתפרו היום.',other:'ועוד {n} תרגילים שהשתפרו היום.'},
`,
   `  '{n} תרגילים השתפרו היום.':{one:'תרגיל אחד השתפר היום.',two:'שני תרגילים השתפרו היום.',other:'{n} תרגילים השתפרו היום.'},
`],
  [`  '{n} חזרות יותר מהפעם הקודמת':{one:'חזרה אחת יותר מהפעם הקודמת',two:'שתי חזרות יותר מהפעם הקודמת',other:'{n} חזרות יותר מהפעם הקודמת'},
  '{n} חזרות פחות מהפעם הקודמת':{one:'חזרה אחת פחות מהפעם הקודמת',two:'שתי חזרות פחות מהפעם הקודמת',other:'{n} חזרות פחות מהפעם הקודמת'},
`,
   `  '{n} חזרות יותר מהפעם הקודמת':{one:'חזרה אחת יותר מהפעם הקודמת',two:'שתי חזרות יותר מהפעם הקודמת',other:'{n} חזרות יותר מהפעם הקודמת'},
`],
  [`  '{n} שניות יותר מהפעם הקודמת':{one:'שנייה אחת יותר מהפעם הקודמת',two:'שתי שניות יותר מהפעם הקודמת',other:'{n} שניות יותר מהפעם הקודמת'},
  '{n} שניות פחות מהפעם הקודמת':{one:'שנייה אחת פחות מהפעם הקודמת',two:'שתי שניות פחות מהפעם הקודמת',other:'{n} שניות פחות מהפעם הקודמת'},
`,
   `  '{n} שניות יותר מהפעם הקודמת':{one:'שנייה אחת יותר מהפעם הקודמת',two:'שתי שניות יותר מהפעם הקודמת',other:'{n} שניות יותר מהפעם הקודמת'},
`],
  [`    fitEndShow({date:Date.now(),name:wtPlanLabel(_lk),timer:_lk,duration:Math.max(1,_lm),secs:Math.round(_ls-_lp.prep),rounds:Math.min(_lp.rounds,Math.ceil((_ls-_lp.prep)/(_lp.work+_lp.rest))),work:_lp.work,rest:_lp.rest,exercises:[]});
`,
   `    fitEndShow({date:Date.now(),name:wtPlanLabel(_lk),timer:_lk,duration:Math.max(1,_lm),secs:Math.round(_ls-_lp.prep),rounds:Math.min(_lp.rounds,Math.ceil((_ls-_lp.prep)/(_lp.work+_lp.rest))),work:_lp.work,rest:_lp.rest,exercises:[]});
  if(_lk==='stretch'&&fsqCoolBack(_ls>=_lp.prep+5))return;
`],
  [`  return '<div class="ws-s fsq-m"><div class="ws-h">'+fsIcon('body')+_t('השרירים שעבדו')+'</div><div class="fsq-mr"><div class="fsq-ml'+(M.p.length>4?' lots':'')+'">'+
`,
   `  return '<div class="ws-s fsq-m"><div class="ws-h">'+fsIcon('body')+_t('השרירים שעבדו')+'<small>'+esc(_t('היעד: {n} סטים בשבוע',{n:SETS_BAND.lo}))+'</small></div><div class="fsq-mr"><div class="fsq-ml'+(M.p.length>4?' lots':'')+'">'+
`],
  [`    '</div><div class="fsq-b" aria-hidden="true">'+side(true)+side(false)+'</div></div><p class="fsq-w">'+esc(_t('הפס מתמלא ב־{n} סטים בשבוע, הכמות המומלצת לבניית שריר.',{n:SETS_BAND.lo}))+'</p></div>';
`,
   `    '</div><div class="fsq-b" aria-hidden="true">'+side(true)+side(false)+'</div></div></div>';
`],
  [`  o={x:a.x,n:exLabel(a.x.name),pr:/^[wer]$/.test(a.k),v:a.t.w>0?fmtWeight(a.t.w):fsMeasTxt(a.hold?'h':'r',fsMost(a.S)),r:a.t.w>0&&!a.hold?a.t.r:0};
`,
   `  o={x:a.x,n:exLabel(a.x.name),pr:/^[wer]$/.test(a.k),v:a.t.w>0?fmtWeight(a.t.w):fsMeasTxt(a.hold?'h':'r',fsMost(a.S))};
`],
  [`  if(tr)o.s=up?_t('{n} תרגילים השתפרו היום.',{n:up}):'';
  else if(up>1)o.s=_t('ועוד {n} תרגילים שהשתפרו היום.',{n:up-1});
`,
   `  if(tr)o.s=up?_t('{n} תרגילים השתפרו היום.',{n:up}):'';
`],
  [`  var W=300,H=96,lo=1/0,hi=0,n=P.length,i,C=[],d='',a=P[0].v,b=P[n-1].v;
`,
   `  var W=180,H=48,lo=1/0,hi=0,n=P.length,i,C=[],d='',a=P[0].v,b=P[n-1].v;
`],
  [`  for(i=0;i<n;i++){C.push([12+(W-24)*i/(n-1),82-66*(P[i].v-lo)/(hi-lo)]);d+=(i?'L':'M')+C[i][0].toFixed(1)+' '+C[i][1].toFixed(1);}
  return '<div class="fsa-g"><svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><path class="s" d="'+d+'"/><path class="w" d="'+d+'"/><path class="a" pathLength="1" d="'+d+'"/>'+
    C.map(function(c,k){return '<circle class="'+(k===n-1?'n':'')+'" cx="'+c[0].toFixed(1)+'" cy="'+c[1].toFixed(1)+'" r="'+(k===n-1?8:4)+'"/>';}).join('')+'</svg>'+
    '<div class="fsa-e"><span><b>'+esc(f(a))+'</b><small>'+esc(fsaDay(P[0].d))+'</small></span>'+(b>a*1.02?'<em>'+esc(_t('עלייה של {p}',{p:pfmt(Math.round((b/a-1)*100))}))+'</em>':'')+'<span><b>'+esc(f(b))+'</b><small>'+_t('היום')+'</small></span></div>'+
    (cap?'<p>'+cap+'</p>':'')+'</div>';
`,
   `  for(i=0;i<n;i++){C.push([8+(W-16)*i/(n-1),40-32*(P[i].v-lo)/(hi-lo)]);d+=(i?'L':'M')+C[i][0].toFixed(1)+' '+C[i][1].toFixed(1);}
  return '<div class="fsa-c">'+cap+(b>a*1.02?'<em>'+esc(_t('עלייה של {p}',{p:pfmt(Math.round((b/a-1)*100))}))+'</em>':'')+'</div>'+
    '<div class="fsa-g"><span><b>'+esc(f(a))+'</b><small>'+esc(fsaDay(P[0].d))+'</small></span><svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><path class="s" d="'+d+'"/><path class="w" d="'+d+'"/><path class="a" pathLength="1" d="'+d+'"/>'+
    C.map(function(c,k){return '<circle class="'+(k===n-1?'n':'')+'" cx="'+c[0].toFixed(1)+'" cy="'+c[1].toFixed(1)+'" r="'+(k===n-1?5:2.6)+'"/>';}).join('')+'</svg>'+
    '<span><b>'+esc(f(b))+'</b><small>'+_t('היום')+'</small></span></div>';
`],
  [`function fsaPic(nm,c){
`,
   `function fsaPic(nm){
`],
  [`  return '<span class="fsa-v'+(c||'')+'">'+(r&&EX_DEMO[exDemoId(r)]?'<video src="'+stVidSrc(r)+'" muted loop playsinline autoplay preload="metadata" aria-hidden="true"></video>':fsIcon('dumbbell'))+'</span>';
`,
   `  return '<span class="fsa-v">'+(r&&EX_DEMO[exDemoId(r)]?'<video src="'+stVidSrc(r)+'" muted loop playsinline autoplay preload="metadata" aria-hidden="true"></video>':fsIcon('dumbbell'))+'</span>';
`],
  [`  return '<div class="ws-s fsa-h">'+(o.x?'<div class="fsa-t">'+fsaPic(o.x.name,' big')+'<div>'+(o.pr?'<span class="ws-pr">'+_t('שיא חדש')+'</span>':'')+'<small>'+esc(o.n)+'</small><b>'+esc(o.v)+'</b>'+(o.r?'<i>'+esc(_t('{n} חזרות',{n:o.r}))+'</i>':'')+'</div></div>':'')+
`,
   `  return '<div class="ws-s fsa-h">'+(o.x?'<div class="fsa-t">'+(o.pr?'<span class="ws-pr">'+_t('שיא חדש')+'</span>':'')+'<small>'+esc(o.n)+'</small><b>'+esc(o.v)+'</b></div>':'')+
`],
  [`    (o.p&&o.p.length>2&&c?'<div class="fsa-c">'+(o.e?_t('הכוח שלך בתרגיל הזה'):_t('הסט הכי טוב שלך בכל פעם'))+'</div>'+fsaLine(o.p,o.f,o.e?_t('הערכה של המשקל שאפשר להרים פעם אחת, לפי מה שהרמת.'):''):'')+'</div>';
`,
   `    (o.p&&o.p.length>2&&c?fsaLine(o.p,o.f,o.e?_t('כמה אפשר להרים פעם אחת, בהערכה'):_t('הסט הכי טוב שלך בכל פעם')):'')+'</div>';
`],
  [`/* three figures, each beside what it was */
`,
   `/* Mip and three figures, each beside what it was, in one strip */
function fsaMip(){return '<div class="ws-dish" style="background-image:url('+liveBase()+'assets/fit/sum/dish.webp)"><div class="ws-mip" id="ws-mip"></div></div>';}
`],
  [`  return '<div class="fsa-n">'+W(a.s,_t('סטים',{n:a.s}),b&&b.s)+(a.v>0?W(Math.round(volDisp(a.v)),_t('נפח כולל ({u})',{u:weightUnit()}),b&&b.v>0&&Math.round(volDisp(b.v))):a.r?W(a.r,_t('חזרות',{n:a.r}),b&&b.r):a.h?W(0,_t('זמן'),0,wtFace(a.h)):'')+W(a.d,_t('דקות|סיכום אימון',{n:a.d}),b&&b.d)+'</div>';
`,
   `  return '<div class="fsa-n">'+fsaMip()+W(a.s,_t('סטים',{n:a.s}),b&&b.s)+(a.v>0?W(Math.round(volDisp(a.v)),_t('נפח כולל ({u})',{u:weightUnit()}),b&&b.v>0&&Math.round(volDisp(b.v))):a.r?W(a.r,_t('חזרות',{n:a.r}),b&&b.r):a.h?W(0,_t('זמן'),0,wtFace(a.h)):'')+W(a.d,_t('דקות|סיכום אימון',{n:a.d}),b&&b.d)+'</div>';
`],
  [`    if(w&&l.o.w>0&&l.t.w>0)return w>0?_t('{w} יותר מהפעם הקודמת',{w:fmtWeight(w)}):_t('{w} פחות מהפעם הקודמת',{w:fmtWeight(-w)});
    if(!n)return _t('כמו בפעם הקודמת');
    if(l.hold)return n>0?_t('{n} שניות יותר מהפעם הקודמת',{n:n}):_t('{n} שניות פחות מהפעם הקודמת',{n:-n});
    return n>0?_t('{n} חזרות יותר מהפעם הקודמת',{n:n}):_t('{n} חזרות פחות מהפעם הקודמת',{n:-n});
`,
   `    if(w&&l.o.w>0&&l.t.w>0)return w>0?_t('{w} יותר',{w:fmtWeight(w)}):_t('{w} פחות',{w:fmtWeight(-w)});
    if(!n)return _t('ללא שינוי');
    if(l.hold)return n>0?_t('{n} שניות יותר',{n:n}):_t('{n} שניות פחות',{n:-n});
    return n>0?_t('{n} חזרות יותר',{n:n}):_t('{n} חזרות פחות',{n:-n});
`],
  [`  return '<div class="ws-s fsa-x"><div class="ws-h">'+fsIcon('dumbbell')+_t('מה עשית')+'</div>'+(e.exercises||[]).map(function(x,i){
`,
   `  return '<div class="ws-s fsa-x"><div class="ws-h">'+fsIcon('dumbbell')+_t('מה עשית')+(fsaLifts(e).some(function(l){return l.p;})?'<small>'+_t('לעומת הפעם הקודמת')+'</small>':'')+'</div>'+(e.exercises||[]).map(function(x,i){
`],
  [`    return '<details class="fsa-r wsq-d"><summary><div class="fsa-rt">'+fsaPic(x.name)+'<div><h4>'+esc(exLabel(x.name))+'</h4>'+fsaSets(x)+
      (d?'<div class="ws-dl'+(d.n>=300?' up':'')+'">'+(/^[wer]$/.test(d.k)?'<span class="ws-pr">'+_t('שיא')+'</span> ':'')+esc(say(d))+'</div>':'')+'</div></div></summary>'+
`,
   `    return '<details class="fsa-r wsq-d"><summary><div class="fsa-rt">'+fsaPic(x.name)+'<div><h4>'+esc(exLabel(x.name))+(d&&/^[wer]$/.test(d.k)?' <span class="ws-pr">'+_t('שיא')+'</span>':'')+'</h4>'+fsaSets(x)+'</div>'+
      (d?'<div class="ws-dl'+(d.n>=300?' up':'')+'">'+esc(say(d))+'</div>':'')+'</div></summary>'+
`],
  [`  return !o?'':'<div class="ws-s fsa-h"><h3>'+esc(o.t)+'</h3>'+(o.s?'<p>'+esc(o.s)+'</p>':'')+(o.p&&o.p.length>2?'<div class="fsa-c">'+_t('המרחק שלך בכל פעם')+'</div>'+fsaLine(o.p,fmtDist,''):'')+'</div>';
`,
   `  return !o?'':'<div class="ws-s fsa-h"><h3>'+esc(o.t)+'</h3>'+(o.s?'<p>'+esc(o.s)+'</p>':'')+(o.p&&o.p.length>2?fsaLine(o.p,fmtDist,_t('המרחק שלך בכל פעם')):'')+'</div>';
`],
  [`  V.forEach(function(x){setTimeout(function(){show(x);},t);t+=x.matches('.fsq-m')?1300:750;});
`,
   `  V.forEach(function(x){setTimeout(function(){show(x);},t);t+=450;});
`],
  [`function fsPhotoHTML(e){
`,
   `function fsPhotoHTML(e){
  if(!e.photo&&fsqNow(e))return '<label class="wsq-l fsa-ph"><i style="background-image:url('+liveBase()+'assets/rf-cam.webp)" aria-hidden="true"></i>'+_t('הוסף תמונה לאימון')+'<input type="file" accept="image/*" onchange="fitAddPhoto(this)"></label>';
`],
  [`  var h='<div class="wsm'+(q?' wsq':'')+'">'+(q?fsqTop(entry,q):'');
`,
   `  var h='<div class="wsm'+(q?' wsq':'')+(q==='win'?' fst':'')+'">'+(q?fsqTop(entry,q):'');
`],
  [`  if(_fresh&&on('win'))h+='<div class="ws-dish"'+bg('dish')+'><div class="ws-mip" id="ws-mip"></div></div>';
`,
   `  if(_fresh&&!q)h+='<div class="ws-dish"'+bg('dish')+'><div class="ws-mip" id="ws-mip"></div></div>';
`],
  [`  if(q==='win')h+=fsaHeadHTML(entry)+fsaNumsHTML(entry)+fsaExHTML(entry)+fsqMusHTML(entry)+fsaFindsHTML(fsaFinds(entry))+(entry.together?'<div id="tg-sum">'+tgSummaryHTML(entry)+'</div>':'');
`,
   `  if(q==='win')h+=fsaNumsHTML(entry)+fsaExHTML(entry)+fsaHeadHTML(entry)+fsqMusHTML(entry)+fsaFindsHTML(fsaFinds(entry))+(entry.together?'<div id="tg-sum">'+tgSummaryHTML(entry)+'</div>':'');
`],
  [`  if(q==='win')h+=ph;
`,
   `  if(q==='win')h+=ph+fsCoolHTML(entry);   // while the person is still warm, not only after the questions
`],
  [`  h='<div class="wsm wse'+(k1?' wsq':'')+'">'+(k1?fsqTop(e,k1):'')+(k1==='hard'||k1==='feel'?fsqAskHTML(e,k1):'')+
    (k1==='win'?'<div class="ws-dish"'+bg('dish')+'><div class="ws-mip" id="ws-mip"></div></div>':'');
`,
   `  h='<div class="wsm wse'+(k1?' wsq':'')+(k1==='win'?' fst':'')+'">'+(k1?fsqTop(e,k1):'')+(k1==='hard'||k1==='feel'?fsqAskHTML(e,k1):'');
`],
  [`  h=h1+(k1==='win'?fsqMusHTML(e):'')+(on('win')?h0+(h?'<div class="wsh-st">'+h+'</div>':'')+'</div>':'');
`,
   `  if(k1==='win')h=h1+'<div class="fsa-n">'+fsaMip()+h+'</div>'+h0+(T&&T.q?'':'</div>');   // the road goes into the same card
  else h=h1+(on('win')?h0+(h?'<div class="wsh-st">'+h+'</div>':'')+'</div>':'');
`],
  [`  if(at>=0&&on('did'))h+=k1?fsaWayHTML(e):fsCmpHTML(e,log.slice(0,at),0);
`,
   `  if(at>=0&&!k1)h+=fsCmpHTML(e,log.slice(0,at),0);
`],
  [`    h+='<div class="ws-s">'+(k1?'<div class="ws-h">'+fsIcon('timeline')+_t('מה עשית')+'</div>':'')+trdRoute(q,{line:1,h:q.some(function(x){return x.g>3;})?100:58})+(k1?fsaRoad(e):'')+'</div>';
`,
   `    h+=(k1?'':'<div class="ws-s">')+trdRoute(q,{line:1,h:q.some(function(x){return x.g>3;})?k1?70:100:k1?40:58})+(k1?fsaRoad(e):'')+'</div>';
`],
  [`  if(k1==='win'&&at>=0)h+=fsaFindsHTML(m>0?fsaWayFinds(e):[])+fsPhotoHTML(e);
`,
   `  if(k1==='win')h+=at<0?'':fsaWayHTML(e)+fsqMusHTML(e)+fsaFindsHTML(m>0?fsaWayFinds(e):[])+fsPhotoHTML(e)+(F&&F.cool?'':fsCoolHTML(e));
`],
  [`  var ids=_exState==='ready'?stCooldown(entry.exercises||[]):[];
  if(!ids.length)return '';
`,
   `  var ids=_exState==='ready'?stCooldown((entry.exercises||[]).map(function(x){return {name:x.name,sets:(x.sets||[]).length?x.sets:x.timed||[]};})):[];
  /* after a walk, a run or a ride: the legs, three stretches that are done standing beside the machine */
  if(!ids.length&&_exState==='ready'&&fitMetres(entry)>0&&!/שחי/.test((entry.exercises[0]||{}).name))ids=['x284','x285','x288'];   // i18n-exempt: the library's own ids
  if(!ids.length||_fsq.cool===entry.date)return '';
`],
  ["    '<button class=\"ws-stb\" onclick=\"event.preventDefault();stStart(\\''+ids.join(',')+'\\')\">'+_t('להתחיל')+'</button></summary>'+stListHTML(ids)+'</details>';\n",
   "    '<button class=\"ws-stb\" onclick=\"event.preventDefault();fsqCool(\\''+ids.join(',')+'\\')\">'+_t('להתחיל')+'</button></summary>'+stListHTML(ids)+'</details>';\n}\n/* the stretching starts from the summary and comes back to it, one screen on, so the questions are not lost */\nfunction fsqCool(ids){_fsq.back=fsqNow(_fitSummaryEntry)?_fitSummaryEntry:null;stStart(ids);}\nfunction fsqCoolBack(done){\n  var e=_fsq.back;_fsq.back=null;\n  if(!e)return false;\n  _fitSummaryEntry=e;if(done){_fsq.cool=e.date;if(!_fsq.i&&fsqSteps(e).length>1)_fsq.i=1;}\n  if(currentModule!=='fitness')enterModule('fitness');\n  _fitView='summary';renderFitness();window.scrollTo(0,0);return true;\n"],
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
