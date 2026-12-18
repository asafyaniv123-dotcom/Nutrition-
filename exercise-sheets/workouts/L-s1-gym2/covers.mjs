// node exercise-sheets/workouts/L-s1-gym2/covers.mjs - covers by hand, in source fractions, for writing the scan did not read (18 Dec ~07:45).
//   5: the big "CABLE CRUNCH" title, bottom-left on the mat - the scan read nothing there; her feet are above it (sent frame 2.2 s).
//   5 (18 Dec ~08:30): the Concept2 name on the rower and the wall display's digits, measured on the sent frame at 2.5 s with the crop of
//     08-clips ([972,546,696,414] of 1920x1080): cover-from-scan's boxes for them landed ~0.1 to the right (the crop had changed since the
//     scan it read), so they are placed by hand. Her head passes below the rower's name (sent y 315+ against the name's 285).
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8')); N.cover = N.cover || {};
const HAND = { 5: [[0.30, 0.835, 0.535, 0.91], [0.668, 0.45, 0.722, 0.585], [0.40, 0.37, 0.445, 0.415]] };
for (const [n, bs] of Object.entries(HAND)) { N.cover[n] = N.cover[n] || []; for (const b of bs) if (!N.cover[n].some((x) => x.join() === b.join())) N.cover[n].push(b); }
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('covers', JSON.stringify(N.cover));
