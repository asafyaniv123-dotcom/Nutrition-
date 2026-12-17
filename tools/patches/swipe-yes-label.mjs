// node tools/patches/swipe-yes-label.mjs [--undo] - swipeKit(…, {yes}) names the right swipe. On a RESULTS page it is 'להכניס ל-dev'
// (Asaf, 17 Dec: "ימינה 'להכניס ל-dev', שמאלה 'לא', למעלה 'לתקן בלי קרדיטים'"); a gate page keeps 'מאושר'. Stamp and button both.
import fs from 'node:fs';
const F = 'tools/sheets/review-kit.mjs', UNDO = process.argv.includes('--undo');
const P = [
  ['<div class="sw-stamp sw-yes">מאושר</div>', '<div class="sw-stamp sw-yes">${esc(opts.yes || \'מאושר\')}</div>'],
  ['<button class="sw-b-yes" type="button" id="sw-b-yes">מאושר</button>', '<button class="sw-b-yes" type="button" id="sw-b-yes">${esc(opts.yes || \'מאושר\')}</button>'],
];
let s = fs.readFileSync(F, 'utf8');
for (const [a, b] of P) { const [f, t] = UNDO ? [b, a] : [a, b]; const n = s.split(f).length - 1; if (n !== 1) { console.error('anchor count ' + n + ': ' + f.slice(0, 60)); process.exit(1); } s = s.replace(f, () => t); }
fs.writeFileSync(F, s); console.log(UNDO ? 'undone' : 'applied');
