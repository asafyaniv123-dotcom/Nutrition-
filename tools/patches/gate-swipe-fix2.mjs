// node tools/patches/gate-swipe-fix2.mjs [--undo] - two faults Asaf found on the wave-1 swipe page (17 Dec, 15:28):
// 1. cards 7, 13, 14 were black: no range was found, and the fallback clip began 12 s into a video only 12 s long - a 261-byte mp4.
//    The fallback now starts inside the move (at most 12 s in, at least 6 s before its end) and lasts at most the move; and the
//    swipe page never shows a video under 20 KB: it says in words that no clip was made, so a black screen cannot pass for a card.
// 2. 'יש כבר הדגמה' was written where the existing demo uses OTHER equipment (7 = x142 dumbbells, 9 = x198 no ball, 13 = x168 long
//    band): by his rule every variant is its own exercise with its own demo, so the card now says that, with the demo beside it.
import fs from 'node:fs';
const F = 'tools/sheets/gate-page.mjs', UNDO = process.argv.includes('--undo');
const P = [
  ['const hs = hb ? hb.start : m.start + 12, hl = hb ? Math.max(1, hb.end - hb.start) : 5, f = path.join(WK, `her-${it.n}.mp4`);',
   'const hs = hb ? hb.start : m.start + Math.max(0, Math.min(12, m.end - m.start - 6)), hl = hb ? Math.max(1, hb.end - hb.start) : Math.min(5, m.end - m.start), f = path.join(WK, `her-${it.n}.mp4`);'],
  ['const vid = (f, nm) => `<video data-src="${put(f, nm)}" loop muted playsinline autoplay></video>`;',
   'const vid = (f, nm) => (!f || !fs.existsSync(f) || fs.statSync(f).size < 20000) ? `<p class="sw-miss"><b>הסרטון לא נוצר (${nm})</b> - תקלה שלי, לא בתרגיל</p>` : `<video data-src="${put(f, nm)}" loop muted playsinline autoplay></video>`;'],
  ["const what = it.status === 'exists' ? `יש כבר הדגמה: ${it.ref}` :",
   "const what = it.status === 'exists' ? (it.dup && it.dup.kit_same === false ? `דומה ל-${it.ref} (${it.dup.en || ''}), אבל עם ציוד אחר: לפי הכלל שלך זה תרגיל נפרד עם הדגמה משלו. ההדגמה הקיימת לידו, להשוואה` : `יש כבר הדגמה: ${it.ref}`) :"],
];
let s = fs.readFileSync(F, 'utf8');
for (const [a, b] of P) { const [f, t] = UNDO ? [b, a] : [a, b]; const n = s.split(f).length - 1; if (n !== 1) { console.error('anchor count ' + n + ': ' + f.slice(0, 70)); process.exit(1); } s = s.replace(f, () => t); }
fs.writeFileSync(F, s); console.log(UNDO ? 'undone' : 'applied');
