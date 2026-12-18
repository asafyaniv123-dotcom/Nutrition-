// node exercise-sheets/workouts/L-s1-gym2/covers.mjs - covers by hand, in source fractions, for writing the scan did not read (18 Dec ~07:45).
//   5: the big "CABLE CRUNCH" title, bottom-left on the mat - the scan read nothing there; her feet are above it (sent frame 2.2 s).
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8')); N.cover = N.cover || {};
const HAND = { 5: [[0.30, 0.835, 0.535, 0.91]] };
for (const [n, bs] of Object.entries(HAND)) { N.cover[n] = N.cover[n] || []; for (const b of bs) if (!N.cover[n].some((x) => x.join() === b.join())) N.cover[n].push(b); }
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('covers', JSON.stringify(N.cover));
