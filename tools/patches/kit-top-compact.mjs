// node tools/patches/kit-top-compact.mjs [--undo] - Asaf, 18 Dec (iPhone, res-b6): the swipe page's top row was split in two columns,
//   the long sentence crushed into a narrow one beside 'העתק החלטה', broken after every word, half the screen tall, and her clip pushed
//   off screen - worst after a note, when 'נשמר ✓' joined the same row. Now:
//   1. the top row is one short line: 'כרטיס 2 מתוך 8 · נשמר ✓', never wrapping; no sentence there (the buttons say it).
//   2. 'העתק החלטה' is a normal button in the bottom bar, beside 'חזרה'.
//   3. both clips stay in view: the card's clip row is sticky at the card's top, the text scrolls under it.
//   4. closing the note sheet ('הבא' / 'ביטול') blurs the box and scrolls the page back, so nothing stays shifted after the keyboard.
//   5. the box/word kit: the copy button is small again, and an opened page takes the SERVER's copy of his marks (a rebuilt page has a
//      new version, so this phone's saved marks would be lost - his marks must survive a rebuild).
//   Every anchor must occur exactly once; --undo reverses, byte for byte.
import fs from 'node:fs';
const UNDO = process.argv.includes('--undo'), F = 'tools/sheets/review-kit.mjs';
const E = [
  ['display:flex;justify-content:space-between;align-items:center;gap:8px;font:700 15px system-ui}',
    'display:flex;justify-content:flex-start;align-items:center;gap:6px;font:700 15px system-ui;white-space:nowrap;overflow:hidden}'],
  ['.sw-b-back{background:#333;grid-column:1/-1;', '.sw-b-back{background:#333;grid-column:auto;'],
  ['.sw-cp{flex:none;font:800 17px system-ui;min-height:46px;padding:10px 18px;box-shadow:0 0 0 2px #fff3;border:0;border-radius:12px;background:#f0c14b;color:#111;cursor:pointer}',
    `.sw-cp{background:#f0c14b!important;color:#111!important;min-height:44px!important;font-size:15px!important}
.sw-st:not(:empty)::before{content:'· '}
.sw-card .sw-row{position:sticky;top:-10px;z-index:2;background:#1b1b1b;padding-top:10px;margin-top:-10px}`],
  ['<span class="sw-st" id="sw-st"></span><span class="sw-t">${esc(opts.title || \'\')}</span><button class="sw-cp" type="button" id="sw-cp">העתק החלטה</button></div>',
    '<span class="sw-st" id="sw-st"></span></div>'],
  ['<button class="sw-b-back" type="button" id="sw-b-back">חזרה</button></div>',
    '<button class="sw-b-back" type="button" id="sw-b-back">חזרה</button><button class="sw-cp" type="button" id="sw-cp">העתק החלטה</button></div>'],
  ["function closeSheet(){sheet.classList.remove('on');",
    "function calm(){try{note.blur();}catch(e){}window.scrollTo(0,0);}   /* after the keyboard: nothing stays shifted */\nfunction closeSheet(){sheet.classList.remove('on');calm();"],
  ["sheet.classList.remove('on');decide(s,mode==='fix'?'up':'l');", "sheet.classList.remove('on');calm();decide(s,mode==='fix'?'up':'l');"],
  ['body{padding-bottom:170px!important}', 'body{padding-bottom:110px!important}'],
  ['.rk-cp{flex-basis:100%;order:-1;min-height:54px;font:800 19px system-ui;background:#f0c14b}', '.rk-cp{background:#f0c14b;font:800 15px system-ui;padding:10px 14px}'],
  ["paint();})();</script>`;",
    "paint();\n/* his marks live on the server: a rebuilt page (new version) opens with them, unless he already clicked here */\nif(POST)fetch(POST,{credentials:'same-origin'}).then(function(r){return r.ok?r.json():null;}).then(function(d){if(!d||!d.decisions||BY)return;\n  Object.keys(d.decisions).forEach(function(k){if(k[0]!=='_')S[k]=d.decisions[k];});try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}paint();})['catch'](function(){});\n})();</script>`;"],
];
let s = fs.readFileSync(F, 'utf8');
for (const [a, b] of UNDO ? E.slice().reverse() : E) {
  const [from, to] = UNDO ? [b, a] : [a, b], n = s.split(from).length - 1;
  if (n !== 1) { console.error(`anchor found ${n} times: ${from.slice(0, 120)}`); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(F, s);
console.log((UNDO ? 'undone ' : 'applied ') + E.length + ' edits');
