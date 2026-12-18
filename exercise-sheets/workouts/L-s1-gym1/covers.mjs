// node exercise-sheets/workouts/L-s1-gym1/covers.mjs - the covers I added by hand after cover-from-scan.mjs (which covers only what
//   does not overlap the body's box over the WHOLE range). Each was drawn on four frames of the sent clip and the body never comes
//   into it (18 Dec ~04:00; 1's box grown after the re-scan still read POG): 1 ROGUE on the rack base beside the bench, 13 the sign on the wall right of him, 20 the caption under
//   her feet. Source fractions, as cover-from-scan computed them. Not covered, on the body or touching it: 9 (OPEX on the shirt; the
//   caption reaches the back foot), 13 (the caption reaches the front foot), 14 (the caption runs under the knee), 18 (the singlet
//   print), 20 (the numbers on the machine's moving plates), 4 (TITAN on the machine's base, where his head comes down).
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8')); N.cover = N.cover || {};
const HAND = { 1: [[0.5151, 0.6472, 0.5628, 0.6975], [0.500, 0.630, 0.578, 0.712]], 13: [[0.6774, 0.3153, 0.7332, 0.4105]], 20: [[0.0708, 0.805, 0.3863, 0.897]] };
for (const [n, bs] of Object.entries(HAND)) { const have = (N.cover[n] || []).map(String); N.cover[n] = [...(N.cover[n] || []), ...bs.filter((b) => !have.includes(String(b)))]; }
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('covers:', Object.entries(N.cover).map(([n, b]) => n + ':' + b.length).join(' '));
