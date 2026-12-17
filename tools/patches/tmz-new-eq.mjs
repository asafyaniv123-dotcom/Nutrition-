// node tools/patches/tmz-new-eq.mjs [--undo]  - Asaf, 17 Dec: the L-100 list's equipment in the "equipment I have" picker (dev only).
// New: mini-band (a short closed loop, its own item, not the band), sliders, chair (on by default for anyone who has not chosen yet).
// The foam roller ('רולר') and the pilates ring already exist; the jump rope gets its library tag 'חבל קפיצה' so tagged exercises reach it.
// The three new items have no porcelain picture yet: the tile draws the app's own line icon (EQ_ICONS) instead of a broken image.
// GEN_EQUIP: gym += mini-band, foam roller, jump rope; home += chair. Every edit is an exact one-line anchor; --undo reverses byte for byte.
import fs from 'fs';
const F = 'dev/index.html', UNDO = process.argv.includes('--undo');
let s = fs.readFileSync(F, 'utf8'); const EOL = s.includes('\r\n') ? '\r\n' : '\n';
const ICONS = {
  'מיני-בנד': '<path class="f" fill-rule="evenodd" d="M7.6 8.4H16.4A3.6 3.6 0 0 1 16.4 15.6H7.6A3.6 3.6 0 0 1 7.6 8.4Z M8 10.6H16A1.4 1.4 0 0 1 16 13.4H8A1.4 1.4 0 0 1 8 10.6Z"/>',
  'סליידרים': '<ellipse class="f" cx="7.6" cy="15.2" rx="5" ry="2.4"/><ellipse class="f" cx="16.4" cy="9.4" rx="5" ry="2.4"/>',
  'כיסא': '<rect class="f" x="6" y="3.4" width="2.4" height="9.4" rx="1"/><rect class="f" x="6" y="11.4" width="11.6" height="2.4" rx="1"/><path d="M7.2 13.8V20.6"/><path d="M16.4 13.8V20.6"/>',
};
const iconLines = Object.entries(ICONS).map(([k, v]) => `  '${k}':'${v}',   // i18n-exempt: icon lookup key`).join(EOL);
const E = [
  ["  ['ankle',['משקולות קרסול']],['mball',['כדור כוח']],['trx',['רצועות TRX']],['step',['מדרגה']]];",
   "  ['ankle',['משקולות קרסול']],['mball',['כדור כוח']],['trx',['רצועות TRX']],['step',['מדרגה']],['miniband',['מיני-בנד']],['sliders',['סליידרים']],['chair',['כיסא']]];"],
  ["['pullup',['מתח']],['rope',[]],", "['pullup',['מתח']],['rope',['חבל קפיצה']],"],
  ["if(k==='mball')return _t('כדור כוח');return _t('משקולות קרסול');",
   "if(k==='mball')return _t('כדור כוח');" + EOL + "  if(k==='miniband')return _t('מיני-בנד');if(k==='sliders')return _t('סליידרים');if(k==='chair')return _t('כיסא');return _t('משקולות קרסול');"],
  ["function tmzLvLabel(k){",
   "/* a kit item with no porcelain picture yet draws its line icon in the picture's box (17 Dec) */" + EOL +
   "var TMZ_NOPIC={miniband:'מיני-בנד',sliders:'סליידרים',chair:'כיסא'};   // i18n-exempt: icon lookup keys" + EOL +
   "function tmzEqPic(k){" + EOL +
   "  var w=TMZ_NOPIC[k];" + EOL +
   "  return w?'<span class=\"tmz-ic\"><svg viewBox=\"0 0 24 24\">'+EQ_ICONS[w]+'</svg></span>':'<img src=\"'+liveBase()+'assets/fit/eq/'+k+'.webp\" alt=\"\">';" + EOL +
   "}" + EOL + "function tmzLvLabel(k){"],
  ["var min=+s.min,eq=(s.eq||['mat']).filter(", "var min=+s.min,eq=(s.eq||['mat','chair']).filter("],
  ["onclick=\"tmzEq(\\''+k+'\\')\"><img src=\"'+liveBase()+'assets/fit/eq/'+k+'.webp\" alt=\"\">'+",
   "onclick=\"tmzEq(\\''+k+'\\')\">'+tmzEqPic(k)+"],
  [".tmz-t.on i{background:#f2a93b;box-shadow:0 0 7px rgba(242,169,59,.9)}",
   ".tmz-t.on i{background:#f2a93b;box-shadow:0 0 7px rgba(242,169,59,.9)}" + EOL +
   ".tmz-ic{display:flex;align-items:center;justify-content:center;width:100%;max-width:84px;aspect-ratio:140/78}" + EOL +
   ".tmz-ic svg{height:30px;width:30px;fill:none;stroke:var(--nu-ink,#3d3832);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;overflow:visible}" + EOL +
   ".tmz-ic .f{fill:#e08a3c;fill-opacity:.22}.tmz-t.on .tmz-ic .f{fill-opacity:.85}"],
  ["'רצועות TRX','מדרגה','מזחלת','חבל קרב','כדור כוח'],", "'רצועות TRX','מדרגה','מזחלת','חבל קרב','כדור כוח','מיני-בנד','רולר','חבל קפיצה'],"],
  ["  home:['משקל גוף','מזרן','גומייה','משקולות יד','ספסל','מדרגה','כדור פיזיו'],", "  home:['משקל גוף','מזרן','גומייה','משקולות יד','ספסל','מדרגה','כדור פיזיו','כיסא'],"],
  ["var EQ_ICONS={", "var EQ_ICONS={" + EOL + iconLines],
];
for (const [a, b] of E) {
  const [from, to] = UNDO ? [b, a] : [a, b];
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor count', n, 'for', from.slice(0, 90)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(F, s); console.log(UNDO ? 'undone' : 'applied', E.length, 'edits');
