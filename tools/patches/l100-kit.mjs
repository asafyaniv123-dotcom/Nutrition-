// node tools/patches/l100-kit.mjs [--reverse] - L-100 (Asaf, 17 Dec): the mini-band is its own equipment in the library, "מיני-בנד"
//   ("זה ציוד חדש בקטלוג: מיני-בנד, לא גומייה"), so a band-mini move is tagged and matched as one. Reverses byte for byte.
import fs from 'node:fs';
const F = 'tools/sheets/workout-dups.mjs', rev = process.argv.includes('--reverse');
const P = [["'band-mini': ['גומייה']", "'band-mini': ['מיני-בנד']"], ["'כדור כוח', 'גומייה',", "'כדור כוח', 'גומייה', 'מיני-בנד',"]];
let s = fs.readFileSync(F, 'utf8'); const orig = s;
for (const [a0, b0] of P) { const [a, b] = rev ? [b0, a0] : [a0, b0]; const k = s.split(a).length - 1; if (k !== 1) throw new Error('anchor ' + k + ': ' + a); s = s.replace(a, () => b); }
fs.writeFileSync(F, s); console.log(rev ? 'reversed' : 'applied', F);
if (!rev) { let t = s; for (const [a0, b0] of [...P].reverse()) t = t.replace(b0, () => a0); if (t !== orig) { fs.writeFileSync(F, orig); throw new Error('no byte-for-byte reverse'); } console.log('reverses byte for byte'); }
