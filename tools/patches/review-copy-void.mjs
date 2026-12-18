// node tools/patches/review-copy-void.mjs [--undo] - Asaf, 18 Dec, every review page of both sessions:
//   1. a prominent 'העתק החלטה' button on every page (box pages, word pages, swipe pages, batch pages). A card page copies ONE line:
//      the page's name, the approved numbers, the rejected numbers, and every note in full. A batch page copies
//      'L-…/batchN: להפיק את המנה, X קטעים, כ-Y קרדיטים'. The line he pastes in chat counts as his click.
//   2. a voided or replaced page: a big red bar 'הדף הזה בוטל, לא ללחוץ' with a link to the current page, every button
//      disabled, nothing reaches the server (voidBlock in review-kit.mjs; kit opt {void:{to,why}}; tools/sheets/void-page.mjs
//      puts it on a page already on the server).
//   Every edit asserts its anchor occurs exactly once; --undo applies the reverse and must return the original byte for byte.
import fs from 'node:fs';
const UNDO = process.argv.includes('--undo');
const KIT = 'tools/sheets/review-kit.mjs', BATCH = 'tools/sheets/batch-page.mjs';

const VOID_FN = `
// voidBlock({to, why}) - a page that was voided or replaced (Asaf, 18 Dec): a big red bar at the top, 'הדף הזה בוטל, לא ללחוץ', a link
//   to the current page, every button and box disabled, every tap outside the bar swallowed before the page's own handlers (a swipe
//   deck listens for touches, not buttons), and window.RK_VOID stops the kit from posting. Links still open; the page still scrolls.
export function voidBlock(v) {
  const to = typeof v === 'string' ? v : (v && v.to) || '', why = (v && v.why) || '';
  const e = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  return \`<style>.rk-void{position:fixed;top:0;left:0;right:0;z-index:2147483000;background:#b00020;color:#fff;direction:rtl;text-align:center;
padding:calc(14px + env(safe-area-inset-top)) 16px 14px;font:800 24px/1.3 system-ui;box-shadow:0 4px 18px rgba(0,0,0,.6)}
.rk-void p{margin:6px 0 0;font:600 15px/1.4 system-ui}.rk-void a{display:inline-block;margin-top:10px;padding:10px 18px;border-radius:12px;background:#fff;
color:#b00020;font:800 18px system-ui;text-decoration:none}body{padding-top:170px!important}</style>
<div class="rk-void" role="alert">הדף הזה בוטל, לא ללחוץ\${why ? \`<p>\${e(why)}</p>\` : ''}\${to ? \`<div><a href="\${e(to)}">לדף הנוכחי</a></div>\` : ''}</div>
<script>(function(){window.RK_VOID=1;function off(){[].forEach.call(document.querySelectorAll('button,input,textarea,select'),function(b){if(!(b.closest&&b.closest('.rk-void')))b.disabled=true;});}
off();document.addEventListener('DOMContentLoaded',off);setTimeout(off,0);setTimeout(off,1500);
['click','pointerdown','pointerup','mousedown','mouseup','touchstart','touchend','keydown','input','change','submit'].forEach(function(t){document.addEventListener(t,function(e){var x=e.target;
if(x&&x.closest&&(x.closest('.rk-void')||(t==='click'&&x.closest('a'))))return;e.stopImmediatePropagation();if(t==='click'||t==='submit'||t==='keydown')e.preventDefault();},true);});})();</script>\`;
}
`;

const EDITS = [
  [KIT, `body{padding-bottom:96px!important}`, `body{padding-bottom:170px!important}`],
  [KIT, `.rk-copy{font:700 16px system-ui;padding:12px 16px;border-radius:12px;border:0;background:#c9a227;color:#111;cursor:pointer}\`;`,
    `.rk-copy{font:700 16px system-ui;padding:12px 16px;border-radius:12px;border:0;background:#c9a227;color:#111;cursor:pointer}
.rk-cp{flex-basis:100%;order:-1;min-height:54px;font:800 19px system-ui;background:#f0c14b}\`;`],
  [KIT, `\`<button class="rk-copy rk-copy2" type="button" id="rk-copy">העתק החלטות</button><i id="rk-n" hidden></i></div>\``,
    `\`<button class="rk-copy rk-cp" type="button" id="rk-copy">העתק החלטה</button><i id="rk-n" hidden></i></div>\``],
  [KIT, `\`<button class="rk-copy" type="button" id="rk-copy">העתק החלטות</button></div>\`;`,
    `\`<button class="rk-copy rk-cp" type="button" id="rk-copy">העתק החלטה</button></div>\`;`],
  [KIT, "  const js = `<script>(function(){\nvar KEY='review:", "  const js = (opts.void ? voidBlock(opts.void) : '') + `<script>(function(){\nvar KEY='review:"],
  [KIT, "S=Object.assign(${JSON.stringify(opts.init || {})},S||{});",
    "S=Object.assign(${JSON.stringify(opts.init || {})},S||{});\nvar NAME=${JSON.stringify(opts.name || '')}||(VID+'/'+(location.pathname.split('/').pop()||'').replace(/\\.html$/,''));   /* the line he pastes names its page */"],
  [KIT, "function send(btn){if(!POST||!BY)return;", "function send(btn){if(!POST||!BY||window.RK_VOID)return;"],
  [KIT, `לחץ "העתק החלטות" והדבק לי בצ׳אט.',!r.ok);`, `לחץ "העתק החלטה" והדבק לי בצ׳אט.',!r.ok);`],
  [KIT, `msg('לא נשמר: אין חיבור. לחץ "העתק החלטות" והדבק לי בצ׳אט.',true);`, `msg('לא נשמר: אין חיבור. לחץ "העתק החלטה" והדבק לי בצ׳אט.',true);`],
  [KIT, "return VID+' '+WY+': '+(y.join(', ')||'כלום')", "return NAME+': '+WY+': '+(y.join(', ')||'כלום')"],
  [KIT, `  var bad=boxes.filter(function(b){return (S[b.dataset.rk]||{}).no;}).map(function(b){var s=S[b.dataset.rk]||{};
  var w=(s.tags||[]).join(', ')+(s.note?((s.tags||[]).length?': ':'')+s.note:'');return b.dataset.rk+(w?' ('+w+')':'');});
  return VID+' אושרו: '+(bad.length?(bad.length===boxes.length?'אף אחד: ':'הכול חוץ מ-')+bad.join(', '):'הכול');}`,
    `  var ok=[],bad=[];boxes.forEach(function(b){var s=S[b.dataset.rk]||{};var w=(s.tags||[]).join(', ')+(s.note?((s.tags||[]).length?': ':'')+s.note:'');
  (s.no?bad:ok).push(b.dataset.rk+(w?' ('+w+')':''));});   /* every number and every note in full, approved ones too (18 Dec) */
  return NAME+': אושרו: '+(ok.join(', ')||'אף אחד')+' · נפסלו: '+(bad.join(', ')||'אף אחד');}`],
  [KIT, "setTimeout(function(){btn.textContent='העתק החלטות';},1600);", "setTimeout(function(){btn.textContent='העתק החלטה';},1600);"],
  // the swipe kit
  [KIT, `.sw-st{font:600 13px system-ui;color:#9c9}.sw-st.bad{color:#e77}\`;`,
    `.sw-st{font:600 13px system-ui;color:#9c9}.sw-st.bad{color:#e77}
.sw-cp{flex:none;font:800 17px system-ui;min-height:46px;padding:10px 18px;box-shadow:0 0 0 2px #fff3;border:0;border-radius:12px;background:#f0c14b;color:#111;cursor:pointer}\`;`],
  [KIT, `<span class="sw-t">\${esc(opts.title || '')}</span></div>`,
    `<span class="sw-t">\${esc(opts.title || '')}</span><button class="sw-cp" type="button" id="sw-cp">העתק החלטה</button></div>`],
  [KIT, "  const js = `<script>(function(){\nvar KEY='swipe:", "  const js = (opts.void ? voidBlock(opts.void) : '') + `<script>(function(){\nvar KEY='swipe:"],
  [KIT, "var cards=[].slice.call(document.querySelectorAll('.sw-card')),N=cards.length",
    "var NAME=${JSON.stringify(opts.name || '')}||(VID+'/'+(location.pathname.split('/').pop()||'').replace(/\\.html$/,''));\nvar cards=[].slice.call(document.querySelectorAll('.sw-card')),N=cards.length"],
  [KIT, "return VID+' מאושר: '+(y.join(', ')||'כלום')", "return NAME+': מאושר: '+(y.join(', ')||'כלום')"],
  [KIT, "var q=0;function send(){keep();if(!POST)return;", "var q=0;function send(){keep();if(!POST||window.RK_VOID)return;"],
  [KIT, `<button class="sw-copy" type="button" id="sw-copy">העתק החלטות</button>`, `<button class="sw-copy" type="button" id="sw-copy">העתק החלטה</button>`],
  [KIT, "document.getElementById('sw-cancel').addEventListener('click',closeSheet);",
    "document.getElementById('sw-cancel').addEventListener('click',closeSheet);\ndocument.getElementById('sw-cp').addEventListener('click',function(){var t=line(),b=this;function done(){b.textContent='הועתק ✓';setTimeout(function(){b.textContent='העתק החלטה';},1600);}\n  function fall(){var a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy');done();}catch(x){prompt('העתק:',t);}document.body.removeChild(a);}\n  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,fall);else fall();});"],
  [KIT, "\n  return { css, html, js };\n}\n", "\n  return { css, html, js };\n}\n" + VOID_FN],
  // the batch page
  [BATCH, "import { execFileSync } from 'node:child_process';", "import { execFileSync } from 'node:child_process';\nimport { voidBlock } from './review-kit.mjs';"],
  [BATCH, "body{font:15px/1.45 system-ui;background:#111;color:#eee;margin:0;padding:12px 12px 110px;", "body{font:15px/1.45 system-ui;background:#111;color:#eee;margin:0;padding:12px 12px 180px;"],
  [BATCH, ".go{width:100%;min-height:56px;", ".cp{width:100%;min-height:50px;margin-bottom:8px;border:0;border-radius:14px;background:#f0c14b;color:#111;font:800 18px system-ui}\n.go{width:100%;min-height:56px;"],
  [BATCH, `<div class="bar"><button class="go" id="go" type="button">`, `<div class="bar"><button class="cp" id="cp" type="button">העתק החלטה</button><button class="go" id="go" type="button">`],
  [BATCH, "<script>(function(){var POST=${JSON.stringify('/review/d/' + RUN + '/' + PAGE)},",
    "<script>(function(){var LINE=${JSON.stringify(`${RUN}/${PAGE}: להפיק את המנה, ${items.length} קטעים, כ-${sum} קרדיטים`)};var POST=${JSON.stringify('/review/d/' + RUN + '/' + PAGE)},"],
  [BATCH, "b.addEventListener('click',function(e){if(!e.isTrusted||b.disabled)return;", "b.addEventListener('click',function(e){if(!e.isTrusted||b.disabled||window.RK_VOID)return;"],
  [BATCH, "body:JSON.stringify({line:'להפיק את המנה: '+NS.join(', '),decisions:D})", "body:JSON.stringify({line:LINE+' ('+NS.join(', ')+')',decisions:D})"],
  [BATCH, "st.textContent='לא נשמר - לנסות שוב';st.className='st bad';});});})();</script></html>`;",
    "st.textContent='לא נשמר - לנסות שוב';st.className='st bad';});});\ndocument.getElementById('cp').addEventListener('click',function(){var c=this;function done(){c.textContent='הועתק ✓';setTimeout(function(){c.textContent='העתק החלטה';},1600);}\n  function fall(){var a=document.createElement('textarea');a.value=LINE;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy');done();}catch(x){prompt('העתק:',LINE);}document.body.removeChild(a);}\n  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(LINE).then(done,fall);else fall();});})();</script>${opt.void ? voidBlock({ to: opt.void, why: opt.voidwhy }) : ''}</html>`;"],
];

const files = {};
for (const [f, a, b] of (UNDO ? EDITS.slice().reverse() : EDITS)) {
  const s = files[f] ?? (files[f] = fs.readFileSync(f, 'utf8'));
  const [from, to] = UNDO ? [b, a] : [a, b];
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error(`${f}: anchor found ${n} times:\n${from.slice(0, 160)}`); process.exit(1); }
  files[f] = s.replace(from, () => to);
}
for (const [f, s] of Object.entries(files)) fs.writeFileSync(f, s);
console.log((UNDO ? 'undone: ' : 'applied: ') + EDITS.length + ' edits in ' + Object.keys(files).join(', '));
