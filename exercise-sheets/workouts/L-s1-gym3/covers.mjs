// node exercise-sheets/workouts/L-s1-gym3/covers.mjs - covers by hand, in source fractions (18 Dec).
//   15: the INNOVATE wall sign behind her - cover-from-scan refused the whole word because its left end (NN) is beside her raised
//     arms; only the part right of her body box (x 0.659) is covered, the rest stays and the self-check decides.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8')); N.cover = N.cover || {};
const HAND = { 15: [[0.668, 0.115, 1, 0.375]] };
for (const [n, bs] of Object.entries(HAND)) { N.cover[n] = N.cover[n] || []; for (const b of bs) if (!N.cover[n].some((x) => x.join() === b.join())) N.cover[n].push(b); }
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('covers', JSON.stringify(N.cover));
