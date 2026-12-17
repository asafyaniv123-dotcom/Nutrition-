// node tools/patches/wait-before-dups.mjs [--reverse] - workout-after.mjs prod stage: a move held in notes.wait is not sent to the
//   duplicate check either. 17 Dec: L-swissball's 7 and 13 were produced and shipped (x491, x492); to produce 5 alone the others
//   wait, but the duplicate check ran on every approved move first and refused the whole queue on 7 ('exists now as x491').
import fs from 'node:fs';
const F = 'tools/sheets/workout-after.mjs', rev = process.argv.includes('--reverse');
const A = "items: match.items.filter((i) => dec.produce.includes(i.n) && i.status !== 'exists'),";
const B = "items: match.items.filter((i) => dec.produce.includes(i.n) && i.status !== 'exists' && !(notes.wait || {})[i.n]),";
let s = fs.readFileSync(F, 'utf8'); const [from, to] = rev ? [B, A] : [A, B];
if (s.split(from).length !== 2) throw new Error('anchor not found exactly once - ' + (rev ? 'not applied?' : 'already applied?'));
fs.writeFileSync(F, s.replace(from, to)); console.log(rev ? 'reversed' : 'applied');
