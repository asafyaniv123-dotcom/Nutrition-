/* fit-sum-light: each screen of the summary shows one thing at a glance, the detail opens on a tap, and there is a place for "let’s talk about the workout" (Asaf, 29 Dec).
 * Walks: L-s1-tools/app-walks/summary-walk.cjs, start-end-walk.cjs
 * Run: node tools/patches/fit-sum-light.mjs [file] [--reverse]   (after fit-sum-steps.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`var FS_ICONS={slope:`,
   `var FS_ICONS={camera:'<path d="M3 8.5h4l1.5-2.5h7L17 8.5h4V19H3z"/><circle cx="12" cy="13.3" r="3.3"/>',slope:`],
  [`/* the short summary: everything asked and the way out on one screen */`,
   `/* one thing at a glance; what is folded opens on a tap */
.wsq details>summary{position:relative;list-style:none;cursor:pointer}
.wsq details>summary::-webkit-details-marker{display:none}
.wsq-d>summary:after{content:"";position:absolute;inset-inline-end:5px;top:9px;width:9px;height:9px;border:solid var(--nu-muted);border-width:0 2px 2px 0;transform:rotate(45deg)}
.wsq-d[open]>summary:after{top:13px;transform:rotate(225deg)}
.wsq details.ws-r{padding:0}
.wsq details.ws-r>summary{display:flex;align-items:center;gap:10px;min-height:58px;padding-inline-end:30px}
.wsq details.ws-r>summary:after{top:20px}
.wsq details.ws-r[open]>summary:after{top:25px}
.wsq details.ws-r>summary b{flex:1;font-size:17px}
.wsq details.ws-r[open]{padding-bottom:12px}
.wsq .ws-rn em{font-size:14.5px;font-weight:700;margin:0}
.wsq .ws-lg,.wsq .ws-why{display:none}
.wsq .ws-s:has(details.ws-r[open]) .ws-lg{display:flex}
.wsq .ws-go{min-height:62px}
.wsq-l{margin-top:16px;border-radius:22px;box-shadow:-5px -5px 12px var(--nu-lit),5px 7px 15px var(--nu-shade)}
.wsq-l>summary,label.wsq-l{display:flex;align-items:center;gap:14px;min-height:64px;padding:8px 20px;font-size:17px;font-weight:700}
label.wsq-l{position:relative;cursor:pointer}
label.wsq-l input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
.wsq-l.wsq-d>summary:after{inset-inline-end:23px;top:24px}
.wsq-l.wsq-d[open]>summary:after{top:29px}
.wsq-l .wsq-b{padding:2px 14px 16px}
.wsq .ws-st{margin-top:16px;border-radius:22px;padding:11px 14px 11px 20px}
[dir=rtl] .wsq .ws-st{padding:11px 20px 11px 14px}
.wsm button.wsq-talk{display:flex;align-items:center;gap:16px;width:100%;margin-top:4px;padding:12px 16px;border-radius:26px;text-align:start;font-size:20px;font-weight:800;line-height:1.25;box-shadow:-5px -5px 12px var(--nu-lit),6px 8px 18px var(--nu-shade)}
.wsq-talk .ws-dish{flex:none;margin:0;width:84px;height:84px}
.wsq-talk .ws-mip{left:6px;top:6px;width:72px;height:72px}
/* the short summary: everything asked and the way out on one screen */`],
  [`  return ['win','hard','feel'].concat(!fsEasy(e)||e.follow||fsCmpHTML(e,loadWorkoutLog().filter(function(x){return x.date<e.date;}),0)?['did']:[],['next']);
}`,
   "  return ['win','hard','feel'].concat(!fsEasy(e)||e.follow||fsCmpHTML(e,loadWorkoutLog().filter(function(x){return x.date<e.date;}),0)?['did']:[],!fsEasy(e)&&fsgHTML(e)?['next']:[],['end']);\n}\n/* the bars say it; the sentence under them is for a tap */\nfunction fsqCmp(h){return h.replace('<div class=\"ws-s\">','<details class=\"ws-s wsq-d\"><summary>').replace('<div class=\"ws-up\">','</summary><div class=\"ws-up\">').replace(/<\\/div>$/,'</details>');}\nfunction fsqNote(e){\n  return '<details class=\"wsq-l wsq-d\"'+(e.note?' open':'')+'><summary id=\"ws-nh\">'+fsIcon('quote')+_t('הערה על האימון')+'</summary><div class=\"wsq-b\"><textarea class=\"ws-no\" id=\"ws-no\" maxlength=\"600\" aria-labelledby=\"ws-nh\" placeholder=\"'+esc(_t('מה היה טוב, ומה לשנות בפעם הבאה?'))+'\" oninput=\"fsNote(this)\">'+esc(e.note||'')+'</textarea></div></details>';\n}\n/* the way into a talk with Mip about this workout: drawn only once there is a talk to open */\nfunction fsqTalk(){\n  return typeof fitTalk!=='function'?'':'<button class=\"wsq-talk\" onclick=\"fitTalk(_fitSummaryEntry)\"><span class=\"ws-dish\" style=\"background-image:url('+liveBase()+'assets/fit/sum/dish.webp)\"><span class=\"ws-mip\" id=\"ws-mip\"></span></span><span>'+_t('נדבר על האימון')+'</span></button>';\n}"],
  [`  L.push([nfmt(ne),_t('תרגילים|סיכום אימון',{n:ne})],[nfmt(ns),_t('סטים',{n:ns})]);
  if(vol>0)`,
   `  L.push([nfmt(ne),_t('תרגילים|סיכום אימון',{n:ne})],[nfmt(ns),_t('סטים',{n:ns})]);
  if(fsqNow(e)&&loadWorkoutLog().some(function(x){return x.name===e.name&&x.date<e.date;}));   // the comparison opens on it, two screens on
  else if(vol>0)`],
  [`<div class="wsh-w"><small>'+
    dfmt(new Date(e.date),{weekday:'long',day:'numeric',month:'long'})+'</small>'.replace(/$/,fsqNow(e)?'</small><small>'+esc(e.name)+'</small>':'')+(p.t`,
   `<div class="wsh-w">'+
    (fsqNow(e)?'':'<small>'+dfmt(new Date(e.date),{weekday:'long',day:'numeric',month:'long'})+'</small>')+(p.t`],
  [`'<div class="wse-w"><small>'+(fresh?esc(e.name):dfmt(new Date(e.date),{weekday:'long',day:'numeric',month:'long'}))+'</small>`,
   `'<div class="wse-w">'+(k1&&m>0?'':'<small>'+(fresh?esc(e.name):dfmt(new Date(e.date),{weekday:'long',day:'numeric',month:'long'}))+'</small>')+'`],
  [`  if(on('did')){
  /* against last time */`,
   `  if(on('did')){
  var hq=h;h='';
  /* against last time */`],
  [`  /* what was done: every set, its effort, and what changed */`,
   `  h=hq+(q?fsqCmp(h):h);
  /* what was done: every set, its effort, and what changed */`],
  [`    h+='<div class="ws-r"><div class="ws-rn"><b>'+esc(exLabel(ex.name))+'</b>'+(d&&d.pr?'<span class="ws-pr">'+_t('שיא')+'</span>':'')+(v>0?'<em>'+fsVolTxt(v)+'</em>':'')+'</div><div class="ws-z">';`,
   `    var hd='<b>'+esc(exLabel(ex.name))+'</b>'+(d&&d.pr?'<span class="ws-pr">'+_t('שיא')+'</span>':''),vt=v>0?'<em>'+fsVolTxt(v)+'</em>':'',sn=(ex.sets||[]).length||ex.timed.length;
    h+=(q?'<details class="ws-r wsq-d"><summary class="ws-rn">'+hd+'<em>'+esc(_t('{n} סטים',{n:sn}))+'</em></summary>'+(vt?'<div class="ws-rn">'+vt+'</div>':''):'<div class="ws-r"><div class="ws-rn">'+hd+vt+'</div>')+'<div class="ws-z">';`],
  [`esc(d.t)+'</div>':'')+fsNoteHTML(ex,i)+'</div>';`,
   `esc(d.t)+'</div>':'')+fsNoteHTML(ex,i)+(q?'</details>':'</div>');`],
  [`  if(on('next')){
  h+='<div class="ws-s"><div class="ws-h" id="ws-nh">'`,
   `  if(on('end')){
  if(q)h+=fsqTalk()+fsqNote(entry)+(entry.photo?ph:'<label class="wsq-l">'+fsIcon('camera')+'<input type="file" accept="image/*" onchange="fitAddPhoto(this)" aria-label="'+_t('הוסף תמונה לאימון')+'">'+_t('הוסף תמונה לאימון')+'</label>');
  else h+='<div class="ws-s"><div class="ws-h" id="ws-nh">'`],
  [`  if(q)h+=ph;
`,
   `  /* the photo of the last screen is in its row above */
`],
  [`  if(_fresh&&on('win'))beemMount(document.getElementById('ws-mip'),{play:'counted'});`,
   `  if(_fresh&&(on('win')||q==='end'&&document.getElementById('ws-mip')))beemMount(document.getElementById('ws-mip'),{play:'counted'});`],
  [`  if(at>=0&&on('did'))h+=fsCmpHTML(e,log.slice(0,at),0);
`,
   `  if(k1==='end'&&at>=0)h+=fsqTalk();
  if(at>=0&&on('did'))h+=(k1?fsqCmp:String)(fsCmpHTML(e,log.slice(0,at),0));
`],
  [`||k1==='next'&&fsqSteps`,
   `||k1==='end'&&fsqSteps`],
  [`  if(F&&on('next')){`,
   `  if(F&&on('end')){`],
  [`  if(at>=0&&on('next'))h+='<div class="ws-s"><div class="ws-h" id="ws-nh">'`,
   `  if(at>=0&&on('end'))h+=(k1?fsqNote(e):'<div class="ws-s"><div class="ws-h" id="ws-nh">'`],
  [`  if(fresh&&on('win'))beemMount(`,
   `  if(fresh&&(on('win')||k1==='end'&&document.getElementById('ws-mip')))beemMount(`],
  [`+esc(e.note||'')+'</textarea></div>'+
    '<div class="ws-act">`,
   `+esc(e.note||'')+'</textarea></div>')+
    '<div class="ws-act">`],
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
