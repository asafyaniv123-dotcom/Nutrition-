// node exercise-sheets/workouts/L-s1-gym4/covers.mjs - covers by hand, in source fractions (18 Dec).
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8')); N.cover = N.cover || {};
const HAND = { 2: [[0.574, 0.48, 0.606, 0.59]] }; // 2: the drawn arrow beside the hip (the scan read it as "ZVIN"); measured on the source at 16.11 s - the hand ends at 0.570
for (const [n, bs] of Object.entries(HAND)) { N.cover[n] = N.cover[n] || []; for (const b of bs) if (!N.cover[n].some((x) => x.join() === b.join())) N.cover[n].push(b); }
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('covers', JSON.stringify(N.cover));
