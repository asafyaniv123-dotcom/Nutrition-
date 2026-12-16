// import { reviewKit } from 'tools/sheets/review-kit.mjs' - the decision buttons of every review page (Asaf, 15 Dec: matching,
//   raw clips and products alike). kit = reviewKit(pageKey, videoId); put kit.css in <style>, kit.box(id, label) beside each item,
//   kit.bar + kit.js at the end of <body>. kit.box(id, label, reason) starts REJECTED with that reason as its note - an item he
//   already turned down (Asaf, 15 Dec, the vJCex3OdKtE decision page); his own click still wins.
//   Each item: one big approve/reject toggle, APPROVED by default; rejecting opens quick tags and a short note. A fixed bar at the
//   bottom counts both and copies one line: "<video> אושרו: הכול חוץ מ-14 (כיוון), f3 (לולאה: קופצת)". Choices live in
//   localStorage (inside try/catch: a private tab or a full quota must not break the page). Phone first: nothing wider than the
//   screen, so the page only scrolls up and down.
export const TAGS = ['רגליים', 'ידיים', 'כיוון', 'ציוד', 'לולאה', 'פנים', 'קצב', 'אחר'];
//   Optional third argument (15 Dec, the fast workout tool): {post, init}. post = a same-origin path on the review server
//   (/review/d/<video>/<page>): every change is saved there a moment later, and a 'send' button sends the whole set - so a page he
//   approves untouched still reaches the server. init = the starting state per item ({no:true, note}), used until he touches it:
//   the gate pre-marks its exceptions as rejected with the reason. version = when this build of the page was made: the saved
//   choices are kept per version (VCcar3MA07w, 15 Dec: the rebuilt products page opened with the PILOT page's choices - its
//   note on 1 - and, since saved choices replaced init wholesale, without the new page's marks on 15 and 19).
export function reviewKit(pageKey, videoId, opts = {}) {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const css = `
html,body{overflow-x:hidden;max-width:100%}*{box-sizing:border-box}img,video{max-width:100%;height:auto}
body{padding-bottom:96px!important}
.rk{margin:10px 0 4px;padding:10px;border-radius:12px;background:#1b1b1b;border:1px solid #333}
.rk-t{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.rk-b{font:700 20px system-ui;min-width:148px;min-height:56px;border:0;border-radius:14px;cursor:pointer;color:#fff;background:#2a7a4a}
.rk.no .rk-b{background:#9a2f2f}
.rk-l{font-size:14px;color:#ccc}
.rk-x{display:none;margin-top:10px}.rk.no .rk-x{display:block}
.rk-tags{display:flex;flex-wrap:wrap;gap:8px}
.rk-tag{font:600 15px system-ui;padding:9px 14px;border-radius:20px;border:1px solid #666;background:#222;color:#ddd;cursor:pointer}
.rk-tag.on{background:#c9a227;border-color:#c9a227;color:#111}
.rk-n{width:100%;margin-top:8px;font:16px system-ui;padding:10px;border-radius:10px;border:1px solid #555;background:#111;color:#eee}
.rk-bar{position:fixed;left:0;right:0;bottom:0;z-index:50;display:flex;gap:10px;align-items:center;justify-content:space-between;
  padding:10px 14px calc(10px + env(safe-area-inset-bottom));background:#0d0d0d;border-top:1px solid #444;font:600 15px system-ui;flex-wrap:wrap}
.rk-msg{flex-basis:100%;font:700 16px/1.4 system-ui;padding:10px 12px;border-radius:10px;background:#1f4d33;color:#fff}.rk-msg.bad{background:#6b2222}
.rk-c{color:#ddd}.rk-c b{color:#6c6}.rk-c i{font-style:normal;color:#e77}
.rk-copy{font:700 16px system-ui;padding:12px 16px;border-radius:12px;border:0;background:#c9a227;color:#111;cursor:pointer}`;
  const box = (id, label, pre) => `<div class="rk" id="rkb-${esc(id)}" data-rk="${esc(id)}"${pre != null ? ` data-pre="${esc(pre)}"` : ''}><div class="rk-t"><button class="rk-b" type="button">✅ מאושר</button>` +
    `<span class="rk-l">${esc(label)}</span></div><div class="rk-x"><div class="rk-tags">` +
    TAGS.map((t) => `<button class="rk-tag" type="button" data-t="${esc(t)}">${esc(t)}</button>`).join('') +
    `</div><input class="rk-n" type="text" maxlength="500" placeholder="הערה קצרה"></div></div>`;
  // kit.choice(id, {yes, no, cost, noFirst}) - the decision in WORDS (Asaf, 16 Dec, the gate page: "instead of ✅/❌, a button in words
  //   on every card"): two buttons, the chosen one lit. yes = 'להפיק (כ-8 קרדיטים)', no = 'לא להפיק' or 'לא להפיק, יש כבר הדגמה (x478)';
  //   noFirst puts the 'no' on top (an existing exercise). Stored like a box: {no:true} = not produced. cost feeds the live sum.
  //   o.fix = a third button between them (Asaf, 16 Dec, the rule for every RESULTS page: 'להכניס ל-dev' / 'התנועה מאושרת, לתקן את
  //   הלולאה בלי קרדיטים' / 'לא להכניס'). Stored {no:true, fix:true}: not in dev yet, the movement approved, the loop repaired
  //   locally. 'לא להכניס' never starts a production - a results page carries no credit button at all.
  const choice = (id, o) => { const no = `<button class="rc-b rc-no" type="button">${esc(o.no)}</button>`, yes = `<button class="rc-b rc-yes" type="button">${esc(o.yes)}</button>`,
      fix = o.fix ? `<button class="rc-b rc-fix" type="button">${esc(o.fix)}</button>` : '',
      alt = o.alt ? `<button class="rc-b rc-alt" type="button">${esc(o.alt)}</button>` : '';   // o.alt = a second 'into dev' (Asaf, 16 Dec, fix3: 'להכניס את המתוקנת' / 'להכניס את החדשה'), stored {alt:true}
    return `<div class="rk rc" id="rkb-${esc(id)}" data-rk="${esc(id)}" data-cost="${+o.cost || 0}"><div class="rc-t">${o.noFirst ? no + fix + alt + yes : yes + alt + fix + no}</div>` +
      `<span class="rk-l">${esc(o.label || id)}</span><input class="rk-n" type="text" maxlength="500" placeholder="הערה (לא חובה)"></div>`; };
  //   o.label = the item's name, hidden: review-save.mjs takes each item's name from its rk-l, as on a box (without it, a choice
  //   page read 'no review boxes', and a mixed page would have filed a choice under the NEXT box's name)
  const css2 = `
.rk-copy2{background:#333;color:#eee;font-size:14px;padding:10px 12px}
.rc-t{display:flex;flex-direction:column;gap:8px}.rc-b{font:700 18px system-ui;min-height:54px;border-radius:14px;cursor:pointer;color:#ddd;background:#222;border:2px solid #555;text-align:center;padding:8px 12px}
.rk.rc:not(.no):not(.alt) .rc-yes,.rk.rc.alt:not(.no) .rc-alt{background:#2a7a4a;border-color:#2a7a4a;color:#fff}.rk.rc.no:not(.fix):not(.pend) .rc-no{background:#3a3a3a;border-color:#bbb;color:#fff}.rk.rc.fix .rc-fix{background:#7a5a1a;border-color:#c9a227;color:#fff}
.rk.rc .rk-n{display:block}.rk.rc .rk-l{display:none}.rk-sum b{color:#fc6;font-size:18px}`;
  const bar = opts.words
    ? `<div class="rk-bar"><div id="rk-msg" class="rk-msg" dir="rtl" role="status" hidden></div><span class="rk-c rk-sum">${opts.sum || 'יופקו <b id="rk-y">0</b> תרגילים · כ-<b id="rk-cr">0</b> קרדיטים'}</span>` +
      (opts.post ? `<button class="rk-copy" type="button" id="rk-send">שלח</button>` : '') +
      `<button class="rk-copy rk-copy2" type="button" id="rk-copy">העתק החלטות</button><i id="rk-n" hidden></i></div>`
    : `<div class="rk-bar"><div id="rk-msg" class="rk-msg" dir="rtl" role="status" hidden></div><span class="rk-c">מאושרים <b id="rk-y">0</b> · נפסלים <i id="rk-n">0</i></span>` +
    (opts.post ? `<button class="rk-copy" type="button" id="rk-send">שלח</button>` : '') +
    `<button class="rk-copy" type="button" id="rk-copy">העתק החלטות</button></div>`;
  const js = `<script>(function(){
var KEY='review:${esc(pageKey)}${opts.version ? '@' + esc(opts.version) : ''}',VID=${JSON.stringify(videoId)},POST=${JSON.stringify(opts.post || '')},S=null;
try{S=JSON.parse(localStorage.getItem(KEY)||'null');}catch(e){S=null;}
S=Object.assign(${JSON.stringify(opts.init || {})},S||{});   /* the page's own marks for every item he has not touched */
var WY=${JSON.stringify((opts.lineWords || ['להפיק', 'לא להפיק'])[0])},WN=${JSON.stringify((opts.lineWords || ['להפיק', 'לא להפיק'])[1])},WF=${JSON.stringify((opts.lineWords || [])[2] || 'לתקן את הלולאה בלי קרדיטים')};
var SAVED=${JSON.stringify(opts.saved || 'נשמר. Claude Code יקרא את ההחלטות ויתחיל להפיק לפי מה שסימנת.')};
function msg(t,bad){var m=document.getElementById('rk-msg');if(!m)return;m.textContent=t;m.classList.toggle('bad',!!bad);m.hidden=false;}
var tm=null,BY=null;function send(btn){if(!POST||!BY)return;var b=btn||document.getElementById('rk-send');   /* nothing leaves the page before his first real click */
  fetch(POST,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({line:line(),decisions:Object.assign({},S,{_by:BY})})})
  .then(function(r){if(b)b.textContent=r.ok?'נשלח ✓':'לא נשלח ('+r.status+')';if(btn)msg(r.ok?SAVED:'לא נשמר בשרת ('+r.status+'). לחץ "העתק החלטות" והדבק לי בצ׳אט.',!r.ok);})
  ['catch'](function(){if(b)b.textContent='אין חיבור';if(btn)msg('לא נשמר: אין חיבור. לחץ "העתק החלטות" והדבק לי בצ׳אט.',true);});}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}if(POST){clearTimeout(tm);tm=setTimeout(function(){send();},900);}}
function him(e){if(e&&e.isTrusted)BY={click:true,at:new Date().toISOString()};}   /* a script's click is not his */
var boxes=[].slice.call(document.querySelectorAll('[data-rk]'));
boxes.forEach(function(b){if(b.dataset.pre!=null&&!S[b.dataset.rk])S[b.dataset.rk]={no:true,note:b.dataset.pre};});
function paint(){var y=0,n=0,cr=0;boxes.forEach(function(b){var s=S[b.dataset.rk]||{};var no=!!s.no;b.classList.toggle('no',no);
  b.classList.toggle('fix',!!s.fix);b.classList.toggle('alt',!!s.alt&&!s.no);b.classList.toggle('pend',!!s.pending);   /* init {no:true,pending:true}: nothing lit until he picks (x476, 16 Dec: neither answer may be the page's) */
var tb=b.querySelector('.rk-b');if(tb)tb.textContent=no?'❌ נפסל':'✅ מאושר';if(!no)cr+=+(b.dataset.cost||0);
  [].forEach.call(b.querySelectorAll('.rk-tag'),function(t){t.classList.toggle('on',(s.tags||[]).indexOf(t.dataset.t)>=0);});
  var inp=b.querySelector('.rk-n');if(document.activeElement!==inp)inp.value=s.note||'';
  if(no)n++;else if(!(${opts.costApart ? 1 : 0}&&+(b.dataset.cost||0)))y++;});
  document.getElementById('rk-y').textContent=y;document.getElementById('rk-n').textContent=n;var ce=document.getElementById('rk-cr');if(ce)ce.textContent=cr;}
boxes.forEach(function(b){var id=b.dataset.rk;
  var tb=b.querySelector('.rk-b');if(tb)tb.addEventListener('click',function(e){him(e);var s=S[id]||{};s.no=!s.no;S[id]=s;save();paint();});
  [['.rc-yes',false,false],['.rc-no',true,false],['.rc-fix',true,true],['.rc-alt',false,false,true]].forEach(function(p){var x=b.querySelector(p[0]);if(x)x.addEventListener('click',function(e){him(e);var s=S[id]||{};s.no=p[1];if(p[2])s.fix=true;else delete s.fix;if(p[3])s.alt=true;else delete s.alt;delete s.pending;S[id]=s;save();paint();});});
  [].forEach.call(b.querySelectorAll('.rk-tag'),function(t){t.addEventListener('click',function(e){him(e);var s=S[id]||{};s.tags=s.tags||[];
    var i=s.tags.indexOf(t.dataset.t);if(i>=0)s.tags.splice(i,1);else s.tags.push(t.dataset.t);S[id]=s;save();paint();});});
  b.querySelector('.rk-n').addEventListener('input',function(e){him(e);var s=S[id]||{};s.note=e.target.value.trim();S[id]=s;save();paint();});});
function line(){if(document.getElementById('rk-cr')){var y=[],n=[],f=[];boxes.forEach(function(b){var s=S[b.dataset.rk]||{};
  if(s.pending)return;(s.fix?f:s.no?n:y).push(b.dataset.rk+(s.alt?' [החדשה]':'')+(s.note?' ('+s.note+')':''));});return VID+' '+WY+': '+(y.join(', ')||'כלום')+(f.length?' · '+WF+': '+f.join(', '):'')+' · '+WN+': '+(n.join(', ')||'כלום');}
  var bad=boxes.filter(function(b){return (S[b.dataset.rk]||{}).no;}).map(function(b){var s=S[b.dataset.rk]||{};
  var w=(s.tags||[]).join(', ')+(s.note?((s.tags||[]).length?': ':'')+s.note:'');return b.dataset.rk+(w?' ('+w+')':'');});
  return VID+' אושרו: '+(bad.length?(bad.length===boxes.length?'אף אחד: ':'הכול חוץ מ-')+bad.join(', '):'הכול');}
var cpb=document.getElementById('rk-copy');if(cpb)cpb.addEventListener('click',function(){var t=line(),btn=this;
  function done(){btn.textContent='הועתק ✓';setTimeout(function(){btn.textContent='העתק החלטות';},1600);}
  function fall(){var a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();
    try{document.execCommand('copy');done();}catch(e){prompt('העתק:',t);}document.body.removeChild(a);}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,fall);else fall();});
if(POST)document.getElementById('rk-send').addEventListener('click',function(e){him(e);this.textContent='שולח...';send(this);});
paint();})();</script>`;
  return { css: opts.words ? css + css2 : css, box, choice, bar, js };
}
