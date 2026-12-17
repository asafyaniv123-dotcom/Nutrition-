// node tools/patches/gate-swipe-his.mjs [--undo] - a card that comes back carries his note and what was fixed (Asaf, 17 Dec: "כל מה שתוקן
// חוזר אליי ככרטיס חדש, עם ההערה שלי ו'מה תוקן'"). notes.his_note[n] = his words, verbatim, from decisions-*.json; notes.fixed[n] = what
// was done, one line. swipeKit already draws both (c.his, c.fixed); the gate page never passed them.
import fs from 'node:fs';
const F = 'tools/sheets/gate-page.mjs', UNDO = process.argv.includes('--undo');
const A = "extra: (what ? `<p><b>${esc(what)}</b></p>` : '') + (show ? `<p>${esc(show)}</p>` : '') + tagLine(it.n) };";
const B = "his: (NOTES.his_note || {})[it.n] || '', fixed: (NOTES.fixed || {})[it.n] || '',\n        " + A;
let s = fs.readFileSync(F, 'utf8'); const [f, t] = UNDO ? [B, A] : [A, B];
const n = s.split(f).length - 1; if (n !== 1) { console.error('anchor count ' + n); process.exit(1); }
fs.writeFileSync(F, s.replace(f, () => t)); console.log(UNDO ? 'undone' : 'applied');
