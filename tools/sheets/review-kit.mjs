// import { reviewKit } from 'tools/sheets/review-kit.mjs' - the decision buttons of every review page (Asaf, 15 Dec: matching,
//   raw clips and products alike). kit = reviewKit(pageKey, videoId); put kit.css in <style>, kit.box(id, label) beside each item,
//   kit.bar + kit.js at the end of <body>. kit.box(id, label, reason) starts REJECTED with that reason as its note - an item he
//   already turned down (Asaf, 15 Dec, the vJCex3OdKtE decision page); his own click still wins.
//   Each item: one big approve/reject toggle, APPROVED by default; rejecting opens quick tags and a short note. A fixed bar at the
//   bottom counts both and copies one line: "<video> אושרו: הכול חוץ מ-14 (כיוון), f3 (לולאה: קופצת)". Choices live in
//   localStorage (inside try/catch: a private tab or a full quota must not break the page). Phone first: nothing wider than the
//   screen, so the page only scrolls up and down.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
// posters(html, dir) - every <video> gets its first frame as a poster, embedded in the page (28 Dec: an iPhone in Low Power Mode
//   refuses play() before a touch, and the first card stayed black). dir = the folder that holds the page's videos. A video that
//   is not there stays without a poster and is named in the console. Running it twice changes nothing.
export function posters(html, dir) {
  const made = {};
  const one = (nm) => { if (nm in made) return made[nm]; const f = path.join(dir, decodeURIComponent(nm)); if (!fs.existsSync(f)) { console.warn('no poster, missing: ' + nm); return made[nm] = ''; }
    const j = execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-i', f, '-frames:v', '1', '-vf', 'scale=480:-2', '-q:v', '5', '-f', 'image2pipe', '-c:v', 'mjpeg', '-'], { maxBuffer: 1 << 24 });
    if (!j.length) { console.warn('no poster, no frame: ' + nm); return made[nm] = ''; }
    return made[nm] = 'data:image/jpeg;base64,' + j.toString('base64'); };
  return html.replace(/<video\b(?![^>]*\sposter=)([^>]*?\s(?:data-)?src="([^"?#]+)[^"]*"[^>]*)>/g, (m, at, src) => { if (/^(https?:|data:|blob:)/.test(src)) return m; const p = one(src); return p ? `<video poster="${p}"${at}>` : m; });
}
// PLAY_ON_TOUCH - the other half, for pages without cards: any touch or click plays every paused autoplay video in view.
export const PLAY_ON_TOUCH = `<script>(function(){function go(){[].forEach.call(document.querySelectorAll('video[autoplay]'),function(v){if(!v.paused||!v.currentSrc)return;
var r=v.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight)return;var p=v.play();if(p&&p['catch'])p['catch'](function(){});});}
['touchstart','touchend','click'].forEach(function(t){addEventListener(t,go,{capture:true,passive:true});});})();</script>`;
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
body{padding-bottom:110px!important}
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
.rk-copy{font:700 16px system-ui;padding:12px 16px;border-radius:12px;border:0;background:#c9a227;color:#111;cursor:pointer}
.rk-cp{background:#f0c14b;font:800 15px system-ui;padding:10px 14px}`;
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
    return `<div class="rk rc" id="rkb-${esc(id)}" data-rk="${esc(id)}" data-cost="${+o.cost || 0}"${o.yesTag ? ` data-ty="${esc(o.yesTag)}"` : ''}${o.altTag ? ` data-ta="${esc(o.altTag)}"` : ''}><div class="rc-t">${o.noFirst ? no + fix + alt + yes : yes + alt + fix + no}</div>` +
      `<span class="rk-l">${esc(o.label || id)}</span><input class="rk-n" type="text" maxlength="500" placeholder="הערה (לא חובה)"></div>`; };
  //   o.yesTag / o.altTag = what the copied line writes after the item for each answer (Asaf, 25 Dec: 'גרסה א' / 'גרסה ב' on one
  //   choice; without them an alt reads ' [החדשה]', as it always has)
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
      `<button class="rk-copy rk-cp" type="button" id="rk-copy">העתק החלטה</button><i id="rk-n" hidden></i></div>`
    : `<div class="rk-bar"><div id="rk-msg" class="rk-msg" dir="rtl" role="status" hidden></div><span class="rk-c">מאושרים <b id="rk-y">0</b> · נפסלים <i id="rk-n">0</i></span>` +
    (opts.post ? `<button class="rk-copy" type="button" id="rk-send">שלח</button>` : '') +
    `<button class="rk-copy rk-cp" type="button" id="rk-copy">העתק החלטה</button></div>`;
  const js = (opts.void ? voidBlock(opts.void) : '') + `<script>(function(){
var KEY='review:${esc(pageKey)}${opts.version ? '@' + esc(opts.version) : ''}',VID=${JSON.stringify(videoId)},POST=${JSON.stringify(opts.post || '')},S=null;
try{S=JSON.parse(localStorage.getItem(KEY)||'null');}catch(e){S=null;}
S=Object.assign(${JSON.stringify(opts.init || {})},S||{});
var NAME=${JSON.stringify(opts.name || '')}||(VID+'/'+(location.pathname.split('/').pop()||'').replace(/\.html$/,''));   /* the line he pastes names its page */   /* the page's own marks for every item he has not touched */
var WY=${JSON.stringify((opts.lineWords || ['להפיק', 'לא להפיק'])[0])},WN=${JSON.stringify((opts.lineWords || ['להפיק', 'לא להפיק'])[1])},WF=${JSON.stringify((opts.lineWords || [])[2] || 'לתקן את הלולאה בלי קרדיטים')};
var SAVED=${JSON.stringify(opts.saved || 'נשמר. Claude Code יקרא את ההחלטות ויתחיל להפיק לפי מה שסימנת.')};
function msg(t,bad){var m=document.getElementById('rk-msg');if(!m)return;m.textContent=t;m.classList.toggle('bad',!!bad);m.hidden=false;}
var tm=null,BY=null;function send(btn){if(!POST||!BY||window.RK_VOID)return;var b=btn||document.getElementById('rk-send');   /* nothing leaves the page before his first real click */
  fetch(POST,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({line:line(),decisions:Object.assign({},S,{_by:BY})})})
  .then(function(r){if(b)b.textContent=r.ok?'נשלח ✓':'לא נשלח ('+r.status+')';if(btn)msg(r.ok?SAVED:'לא נשמר בשרת ('+r.status+'). לחץ "העתק החלטה" והדבק לי בצ׳אט.',!r.ok);})
  ['catch'](function(){if(b)b.textContent='אין חיבור';if(btn)msg('לא נשמר: אין חיבור. לחץ "העתק החלטה" והדבק לי בצ׳אט.',true);});}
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
  if(s.pending)return;(s.fix?f:s.no?n:y).push(b.dataset.rk+(s.alt?(b.dataset.ta||' [החדשה]'):(b.dataset.ty||''))+(s.note?' ('+s.note+')':''));});return NAME+': '+WY+': '+(y.join(', ')||'כלום')+(f.length?' · '+WF+': '+f.join(', '):'')+' · '+WN+': '+(n.join(', ')||'כלום');}
  var ok=[],bad=[];boxes.forEach(function(b){var s=S[b.dataset.rk]||{};var w=(s.tags||[]).join(', ')+(s.note?((s.tags||[]).length?': ':'')+s.note:'');
  (s.no?bad:ok).push(b.dataset.rk+(w?' ('+w+')':''));});   /* every number and every note in full, approved ones too (18 Dec) */
  return NAME+': אושרו: '+(ok.join(', ')||'אף אחד')+' · נפסלו: '+(bad.join(', ')||'אף אחד');}
var cpb=document.getElementById('rk-copy');if(cpb)cpb.addEventListener('click',function(){var t=line(),btn=this;
  function done(){btn.textContent='הועתק ✓';setTimeout(function(){btn.textContent='העתק החלטה';},1600);}
  function fall(){var a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();
    try{document.execCommand('copy');done();}catch(e){prompt('העתק:',t);}document.body.removeChild(a);}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,fall);else fall();});
if(POST)document.getElementById('rk-send').addEventListener('click',function(e){him(e);this.textContent='שולח...';send(this);});
paint();
/* his marks live on the server: a rebuilt page (new version) opens with them, unless he already clicked here */
if(POST)fetch(POST,{credentials:'same-origin'}).then(function(r){return r.ok?r.json():null;}).then(function(d){if(!d||!d.decisions||BY)return;
  Object.keys(d.decisions).forEach(function(k){if(k[0]!=='_')S[k]=d.decisions[k];});try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}paint();})['catch'](function(){});
})();</script>`;
  return { css: opts.words ? css + css2 : css, box, choice, bar, js };
}

// swipeKit(pageKey, videoId, {post, cards, fix, title, version}) - THE SWIPE MODE (Asaf, 17 Dec, both sessions): one card at a time, the
//   width of the screen, decided by a swipe. cards: [{id, media (html: the looping video), name, link, kit, cost, checked, his, fixed}].
//   Right = approved: saved at once, next card. Left = no: a small sheet of quick reasons (any number) and a free text, 'הבא' saves.
//   Up (fix:true, results pages only) = 'the movement is approved, repair without credits', with the same sheet. Fixed buttons at the
//   bottom do the same three, and 'חזרה' undoes the last one. Every decision is POSTed to the server the moment it is made (no 'send'),
//   in the shape the readers already know: {no:true, tags, note} / {no:true, fix:true, ...} / {} for approved - so review-notes.mjs and
//   pool-add.mjs read it unchanged. Reopened mid-way, the page takes the server's copy (else this phone's) and opens on the first card
//   not decided. The end: how many approved and how many not, and 'העתק החלטות' as a backup. A swipe never produces anything.
export const SWIPE_REASONS = ['כיתוב', 'לולאה לא נסגרת', 'גוף או ציוד חתוך', 'ציוד שגוי', 'מהיר מדי', 'תנועה לא מלאה', 'יש כבר הדגמה'];
export function swipeKit(pageKey, videoId, opts = {}) {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cards = opts.cards || [], FIX = !!opts.fix;
  const css = `
html,body{margin:0;overflow:hidden;height:100%;max-width:100%;background:#111;color:#eee;font:16px/1.45 system-ui,-apple-system,sans-serif;overscroll-behavior:none}
*{box-sizing:border-box}
.sw-top{position:fixed;top:0;left:0;right:0;z-index:20;padding:calc(8px + env(safe-area-inset-top)) 14px 8px;background:#0d0d0d;border-bottom:1px solid #333;display:flex;justify-content:flex-start;align-items:center;gap:6px;font:700 15px system-ui;white-space:nowrap;overflow:hidden}
.sw-top .sw-t{color:#aaa;font:600 12px/1.35 system-ui;flex:1;text-align:left}
.sw-deck{position:fixed;left:0;right:0;top:calc(44px + env(safe-area-inset-top));bottom:calc(150px + env(safe-area-inset-bottom));overflow:hidden;touch-action:pan-y}
.sw-card{position:absolute;inset:8px 10px;border-radius:18px;background:#1b1b1b;border:1px solid #333;overflow-y:auto;overflow-x:hidden;padding:10px;display:none;will-change:transform}
.sw-card.cur{display:block}.sw-card.anim{transition:transform .22s ease,opacity .22s ease}
.sw-card video,.sw-card img{display:block;width:100%;max-height:52vh;object-fit:contain;border-radius:12px;background:#000}
.sw-row{display:flex;gap:6px}.sw-row>*{flex:1;min-width:0}
.sw-card h3{margin:10px 0 4px;font-size:19px}.sw-card p{margin:4px 0;color:#ccc;font-size:15px}.sw-card a{color:#8cf}
.sw-his{background:#2a2410;border-radius:10px;padding:6px 8px;color:#f0d890!important}.sw-fixed{background:#132a1c;border-radius:10px;padding:6px 8px;color:#bfe8c8!important}
.sw-stamp{position:absolute;top:18px;padding:6px 14px;border-radius:10px;font:800 22px system-ui;opacity:0;pointer-events:none;z-index:3}
.sw-yes{left:18px;border:3px solid #3c3;color:#3c3}.sw-no{right:18px;border:3px solid #e55;color:#e55}.sw-fx{left:50%;transform:translateX(-50%);border:3px solid #fc6;color:#fc6}
.sw-bar{position:fixed;left:0;right:0;bottom:0;z-index:20;background:#0d0d0d;border-top:1px solid #333;padding:8px 10px calc(8px + env(safe-area-inset-bottom));display:grid;grid-template-columns:1fr 1fr;gap:8px}
.sw-bar button,.sw-sheet button,.sw-end button{font:700 17px system-ui;min-height:52px;border-radius:14px;border:0;cursor:pointer;color:#fff}
.sw-b-yes{background:#2a7a4a}.sw-b-no{background:#7a2a2a}.sw-b-fix{background:#7a5a1a;grid-column:1/-1}.sw-b-back{background:#333;grid-column:auto;min-height:44px!important;font-size:15px!important}
.sw-sheet{position:fixed;left:0;right:0;bottom:0;z-index:40;background:#1d1d1d;border-top:2px solid #555;border-radius:18px 18px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom));display:none}
.sw-sheet.on{display:block}.sw-sheet h4{margin:0 0 10px;font-size:17px}
.sw-tags{display:flex;flex-wrap:wrap;gap:8px}.sw-tag{font:600 15px system-ui!important;min-height:40px!important;padding:8px 14px;border-radius:20px!important;border:1px solid #666!important;background:#222!important;color:#ddd!important}
.sw-tag.on{background:#c9a227!important;border-color:#c9a227!important;color:#111!important}
.sw-note{width:100%;margin:10px 0;font:16px system-ui;padding:10px;border-radius:10px;border:1px solid #555;background:#111;color:#eee}
.sw-next{width:100%;background:#2a5a9a}.sw-cancel{width:100%;background:#333;margin-top:8px;min-height:44px!important}
.sw-end{position:fixed;inset:calc(44px + env(safe-area-inset-top)) 0 0 0;overflow-y:auto;padding:16px;display:none}.sw-end.on{display:block}
.sw-end li{margin:4px 0}.sw-copy{background:#c9a227!important;color:#111!important;width:100%;margin-top:12px}
.sw-st{font:600 13px system-ui;color:#9c9}.sw-st.bad{color:#e77}
.sw-cp{background:#f0c14b!important;color:#111!important;min-height:44px!important;font-size:15px!important}
.sw-st:not(:empty)::before{content:'· '}
.sw-card .sw-row{position:sticky;top:-10px;z-index:2;background:#1b1b1b;padding-top:10px;margin-top:-10px}`;
  const card = (c, i) => `<div class="sw-card" data-i="${i}" data-id="${esc(c.id)}"><div class="sw-stamp sw-yes">${esc(opts.yes || 'מאושר')}</div><div class="sw-stamp sw-no">לא</div>${FIX ? '<div class="sw-stamp sw-fx">לתקן</div>' : ''}
${c.media || ''}<h3><span dir="auto">${esc(c.name)}</span></h3>
<p>${c.link ? `<a href="${esc(c.link)}" target="_blank" rel="noopener">ביוטיוב</a> · ` : ''}${c.kit ? 'ציוד: ' + esc(c.kit) : ''}${c.cost ? ` · בהפקה: כ-${esc(c.cost)} קרדיטים` : ''}</p>
${c.checked ? `<p>${esc(c.checked)}</p>` : ''}${c.his ? `<p class="sw-his">ההערה שלך: ${esc(c.his)}</p>` : ''}${c.fixed ? `<p class="sw-fixed">מה תוקן: ${esc(c.fixed)}</p>` : ''}${c.extra || ''}</div>`;
  let html = `<div class="sw-top"><span id="sw-pos">כרטיס 1 מתוך ${cards.length}</span><span class="sw-st" id="sw-st"></span></div>
<div class="sw-deck" id="sw-deck">${cards.map(card).join('\n')}</div>
<div class="sw-bar" id="sw-bar">${FIX ? '<button class="sw-b-fix" type="button" id="sw-b-fix">התנועה מאושרת, לתקן בלי קרדיטים</button>' : ''}<button class="sw-b-yes" type="button" id="sw-b-yes">${esc(opts.yes || 'מאושר')}</button><button class="sw-b-no" type="button" id="sw-b-no">לא</button><button class="sw-b-back" type="button" id="sw-b-back">חזרה</button><button class="sw-cp" type="button" id="sw-cp">העתק החלטה</button></div>
<div class="sw-sheet" id="sw-sheet"><h4 id="sw-sh-t">למה לא?</h4><div class="sw-tags">${SWIPE_REASONS.map((r) => `<button class="sw-tag" type="button" data-t="${esc(r)}">${esc(r)}</button>`).join('')}</div>
<input class="sw-note" id="sw-note" type="text" maxlength="500" placeholder="מילים שלך (לא חובה)"><button class="sw-next" type="button" id="sw-next">הבא</button><button class="sw-cancel" type="button" id="sw-cancel">ביטול</button></div>
<div class="sw-end" id="sw-end"></div>`;
  if (opts.dir) html = posters(html, opts.dir);   // the folder of the page's videos: each opens on its own first frame, never on black
  const js = (opts.void ? voidBlock(opts.void) : '') + `<script>(function(){
var KEY='swipe:${esc(pageKey)}${opts.version ? '@' + esc(opts.version) : ''}',VID=${JSON.stringify(videoId)},POST=${JSON.stringify(opts.post || '')},FIX=${FIX ? 1 : 0};
var NAME=${JSON.stringify(opts.name || '')}||(VID+'/'+(location.pathname.split('/').pop()||'').replace(/\.html$/,''));
var cards=[].slice.call(document.querySelectorAll('.sw-card')),N=cards.length,S={},STACK=[],cur=0,mode=null,BY=null;
try{var L=JSON.parse(localStorage.getItem(KEY)||'null');if(L){S=L.S||{};STACK=L.STACK||[];}}catch(e){}
function st(t,bad){var e=document.getElementById('sw-st');e.textContent=t;e.classList.toggle('bad',!!bad);}
function line(){var y=[],n=[],f=[];cards.forEach(function(c){var id=c.dataset.id,s=S[id];if(!s)return;var w=(s.tags||[]).join(', ')+(s.note?((s.tags||[]).length?': ':'')+s.note:'');
  (s.fix?f:s.no?n:y).push(id+(w?' ('+w+')':''));});return NAME+': מאושר: '+(y.join(', ')||'כלום')+(FIX?' · לתקן בלי קרדיטים: '+(f.join(', ')||'כלום'):'')+' · לא: '+(n.join(', ')||'כלום');}
function keep(){try{localStorage.setItem(KEY,JSON.stringify({S:S,STACK:STACK}));}catch(e){}}
var q=0;function send(){keep();if(!POST||window.RK_VOID)return;var my=++q;st('שומר...');
  fetch(POST,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({line:line(),decisions:Object.assign({},S,{_by:BY,_swipe:{stack:STACK}})})})
  .then(function(r){if(my===q)st(r.ok?'נשמר ✓':'לא נשמר ('+r.status+')',!r.ok);})['catch'](function(){if(my===q)st('לא נשמר: אין חיבור',true);});}
function firstOpen(){for(var i=0;i<N;i++)if(!S[cards[i].dataset.id])return i;return N;}
function start1(v){try{var p=v.play();if(p&&p['catch'])p['catch'](function(){});}catch(e){}}
/* a phone in Low Power Mode refuses play() before a touch: the first touch or click anywhere plays the card on screen */
function kick(){if(cur<N)[].forEach.call(cards[cur].querySelectorAll('video'),function(v){if(v.paused){if(!v.src&&v.dataset.src)v.src=v.dataset.src;start1(v);}});}
['touchstart','touchend','click'].forEach(function(t){addEventListener(t,kick,{capture:true,passive:true});});
function play(i){cards.forEach(function(c,j){[].forEach.call(c.querySelectorAll('video'),function(v){if(j===i){if(!v.src&&v.dataset.src)v.src=v.dataset.src;start1(v);}else{try{v.pause();}catch(e){}}
  if(j===i+1&&!v.src&&v.dataset.src){v.preload='auto';v.src=v.dataset.src;}});});}
function show(i){cur=i;cards.forEach(function(c,j){c.classList.toggle('cur',j===i);c.style.transform='';c.style.opacity='';[].forEach.call(c.querySelectorAll('.sw-stamp'),function(s){s.style.opacity=0;});});
  var end=document.getElementById('sw-end'),bar=document.getElementById('sw-bar');
  if(i>=N){end.classList.add('on');paintEnd();document.getElementById('sw-pos').textContent='סוף: '+N+' מתוך '+N;}else{end.classList.remove('on');document.getElementById('sw-pos').textContent='כרטיס '+(i+1)+' מתוך '+N;}
  bar.style.display=i>=N&&!STACK.length?'none':'';play(i);}
function paintEnd(){var y=0,n=0,f=0,li=[];cards.forEach(function(c){var s=S[c.dataset.id];if(!s)return;if(s.fix)f++;else if(s.no)n++;else y++;});
  var e=document.getElementById('sw-end');e.innerHTML='<h2>סיכום</h2><p>אושרו: <b>'+y+'</b> · לא: <b>'+n+'</b>'+(FIX?' · לתקן בלי קרדיטים: <b>'+f+'</b>':'')+'</p><p>כל החלטה כבר נשמרה בשרת. אין מה לשלוח.</p><button class="sw-copy" type="button" id="sw-copy">העתק החלטה</button><p style="color:#888;font-size:13px" id="sw-line"></p>';
  document.getElementById('sw-line').textContent=line();
  document.getElementById('sw-copy').onclick=function(){var t=line(),b=this;function done(){b.textContent='הועתק ✓';}
    function fall(){var a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy');done();}catch(x){prompt('העתק:',t);}document.body.removeChild(a);}
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,fall);else fall();};}
function him(e){if(e&&e.isTrusted!==false)BY={click:true,at:new Date().toISOString()};}
function decide(s,dir){if(cur>=N)return;var c=cards[cur],id=c.dataset.id;S[id]=s;STACK.push(id);send();
  c.classList.add('anim');c.style.transform=dir==='up'?'translateY(-120%)':'translateX('+(dir==='r'?'':'-')+'130%) rotate('+(dir==='r'?'':'-')+'12deg)';c.style.opacity=0;
  setTimeout(function(){c.classList.remove('anim');show(firstOpen());},230);}
var sheet=document.getElementById('sw-sheet'),note=document.getElementById('sw-note'),tags=[].slice.call(document.querySelectorAll('.sw-tag'));
function openSheet(m){if(cur>=N)return;mode=m;var s=S[cards[cur].dataset.id]||{};tags.forEach(function(t){t.classList.toggle('on',(s.tags||[]).indexOf(t.dataset.t)>=0);});note.value=s.note||'';
  document.getElementById('sw-sh-t').textContent=m==='fix'?'התנועה מאושרת - מה לתקן?':'למה לא?';sheet.classList.add('on');}
function calm(){try{note.blur();}catch(e){}window.scrollTo(0,0);}   /* after the keyboard: nothing stays shifted */
function closeSheet(){sheet.classList.remove('on');calm();var c=cards[cur];if(c){c.classList.add('anim');c.style.transform='';c.style.opacity='';setTimeout(function(){c.classList.remove('anim');},230);[].forEach.call(c.querySelectorAll('.sw-stamp'),function(s){s.style.opacity=0;});}}
tags.forEach(function(t){t.addEventListener('click',function(){t.classList.toggle('on');});});
document.getElementById('sw-next').addEventListener('click',function(e){him(e);var s={no:true,tags:tags.filter(function(t){return t.classList.contains('on');}).map(function(t){return t.dataset.t;})};
  if(mode==='fix')s.fix=true;var w=note.value.trim();if(w)s.note=w;if(!s.tags.length)delete s.tags;sheet.classList.remove('on');calm();decide(s,mode==='fix'?'up':'l');});
document.getElementById('sw-cancel').addEventListener('click',closeSheet);
document.getElementById('sw-cp').addEventListener('click',function(){var t=line(),b=this;function done(){b.textContent='הועתק ✓';setTimeout(function(){b.textContent='העתק החלטה';},1600);}
  function fall(){var a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy');done();}catch(x){prompt('העתק:',t);}document.body.removeChild(a);}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,fall);else fall();});
document.getElementById('sw-b-yes').addEventListener('click',function(e){him(e);decide({},'r');});
document.getElementById('sw-b-no').addEventListener('click',function(e){him(e);openSheet('no');});
if(FIX)document.getElementById('sw-b-fix').addEventListener('click',function(e){him(e);openSheet('fix');});
document.getElementById('sw-b-back').addEventListener('click',function(e){him(e);if(!STACK.length)return;var id=STACK.pop();delete S[id];send();
  var i=cards.findIndex(function(c){return c.dataset.id===id;});show(i<0?firstOpen():i);});
/* the buttons sit where the swipe goes (the page is RTL, so the first is on the right): מאושר right, לא left */
/* the swipe itself: the card follows the finger; past a third of the width it decides; up (results pages) asks what to repair */
var deck=document.getElementById('sw-deck'),x0=0,y0=0,dx=0,dy=0,on=false,axis=null;
function topFit(){var h=document.querySelector('.sw-top').offsetHeight+'px';deck.style.top=h;document.getElementById('sw-end').style.top=h;}topFit();addEventListener('resize',topFit);
deck.addEventListener('touchstart',function(e){if(cur>=N||sheet.classList.contains('on'))return;var t=e.touches[0];x0=t.clientX;y0=t.clientY;dx=dy=0;on=true;axis=null;},{passive:true});
deck.addEventListener('touchmove',function(e){if(!on)return;var t=e.touches[0];dx=t.clientX-x0;dy=t.clientY-y0;
  if(!axis&&(Math.abs(dx)>12||Math.abs(dy)>12))axis=Math.abs(dx)>Math.abs(dy)?'x':(FIX&&dy<0?'y':'s');
  if(axis==='x'||axis==='y'){if(e.cancelable)e.preventDefault();var c=cards[cur];c.style.transform=axis==='x'?'translateX('+dx+'px) rotate('+(dx/20)+'deg)':'translateY('+Math.min(0,dy)+'px)';
    c.querySelector('.sw-yes').style.opacity=axis==='x'&&dx>0?Math.min(1,dx/120):0;c.querySelector('.sw-no').style.opacity=axis==='x'&&dx<0?Math.min(1,-dx/120):0;
    var fx=c.querySelector('.sw-fx');if(fx)fx.style.opacity=axis==='y'?Math.min(1,-dy/120):0;}},{passive:false});
deck.addEventListener('touchend',function(e){if(!on)return;on=false;var W=deck.clientWidth/3;
  if(axis==='x'&&dx>W){him(e);decide({},'r');}else if(axis==='x'&&dx<-W){him(e);openSheet('no');}else if(axis==='y'&&dy<-deck.clientHeight/4){him(e);openSheet('fix');}
  else if(axis==='x'||axis==='y')closeSheet();});
/* reopened: the server's copy is the truth (another phone, a cleared tab); else this phone's */
function start(){show(firstOpen());}
if(POST)fetch(POST,{credentials:'same-origin'}).then(function(r){return r.ok?r.json():null;}).then(function(d){if(d&&d.decisions){S={};Object.keys(d.decisions).forEach(function(k){if(k[0]!=='_')S[k]=d.decisions[k];});
  STACK=(d.decisions._swipe&&d.decisions._swipe.stack)||STACK.filter(function(id){return S[id];});keep();}start();})['catch'](start);else start();
})();</script>`;
  return { css, html, js };
}

// voidBlock({to, why}) - a page that was voided or replaced (Asaf, 18 Dec): a big red bar at the top, 'הדף הזה בוטל, לא ללחוץ', a link
//   to the current page, every button and box disabled, every tap outside the bar swallowed before the page's own handlers (a swipe
//   deck listens for touches, not buttons), and window.RK_VOID stops the kit from posting. Links still open; the page still scrolls.
export function voidBlock(v) {
  const to = typeof v === 'string' ? v : (v && v.to) || '', why = (v && v.why) || '';
  const e = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  return `<style>.rk-void{position:fixed;top:0;left:0;right:0;z-index:2147483000;background:#b00020;color:#fff;direction:rtl;text-align:center;
padding:calc(14px + env(safe-area-inset-top)) 16px 14px;font:800 24px/1.3 system-ui;box-shadow:0 4px 18px rgba(0,0,0,.6)}
.rk-void p{margin:6px 0 0;font:600 15px/1.4 system-ui}.rk-void a{display:inline-block;margin-top:10px;padding:10px 18px;border-radius:12px;background:#fff;
color:#b00020;font:800 18px system-ui;text-decoration:none}body{padding-top:170px!important}</style>
<div class="rk-void" role="alert">הדף הזה בוטל, לא ללחוץ${why ? `<p>${e(why)}</p>` : ''}${to ? `<div><a href="${e(to)}">לדף הנוכחי</a></div>` : ''}</div>
<script>(function(){window.RK_VOID=1;function off(){[].forEach.call(document.querySelectorAll('button,input,textarea,select'),function(b){if(!(b.closest&&b.closest('.rk-void')))b.disabled=true;});}
off();document.addEventListener('DOMContentLoaded',off);setTimeout(off,0);setTimeout(off,1500);
['click','pointerdown','pointerup','mousedown','mouseup','touchstart','touchend','keydown','input','change','submit'].forEach(function(t){document.addEventListener(t,function(e){var x=e.target;
if(x&&x.closest&&(x.closest('.rk-void')||(t==='click'&&x.closest('a'))))return;e.stopImmediatePropagation();if(t==='click'||t==='submit'||t==='keydown')e.preventDefault();},true);});})();</script>`;
}
