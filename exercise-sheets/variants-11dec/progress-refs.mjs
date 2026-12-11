// node exercise-sheets/variants-11dec/progress-refs.mjs - records the first variant batch (x232 x233 x235 x334 x56, 11 Dec) in
//   progress.json as "refs": references cropped, waiting for Asaf's approval by name on variants-11dec/review-refs.html. 0 credits.
import fs from 'node:fs';
const F = 'exercise-sheets/progress.json';
const P = JSON.parse(fs.readFileSync(F, 'utf8'));
const E = {
  x232: { name: 'Resistance Band Curl', ref: 'fitnessprogramer GIF Band Biceps Curl, frames 0/6 (liftmanual anchors the band to a rack - against the library)', row: 'only the arms move, the body stands in place' },
  x233: { name: 'Resistance Band Shrug', ref: 'liftmanual band-shrug', row: 'A - small motion (~3% of the height)' },
  x235: { name: 'Banded Hip Abduction', ref: 'liftmanual resistance-band-standing-hip-abduction', row: 'A - the knees move, the rest stands' },
  x334: { name: 'Kettlebell Sumo Deadlift', ref: 'liftmanual kettlebell-sumo-deadlift (start three-quarter, end front - the camera turns)', row: 'whole body rises - no credit before Asaf answers (precedent x335, x58)' },
  x56: { name: 'TRX Row', ref: 'liftmanual suspender-row (neutral grip)', row: 'the body moves, the heels stay - whole body pivots on the heels: question to Asaf' },
};
for (const [id, e] of Object.entries(E)) {
  if (P[id]) throw new Error(id + ' already in progress.json');
  P[id] = { id, name: e.name, status: 'refs', date: '2026-12-11', batch: 'variants-11dec', ref: e.ref, row: e.row, credits: 0,
    note: '11 Dec: first batch of the 51 variants (skill step B.1) - refs cropped, 1024 upscale, ref-motion, skeleton; waiting for approval by name on variants-11dec/review-refs.html; nothing generated' };
}
fs.writeFileSync(F, JSON.stringify(P, null, 2) + '\n');
console.log('recorded', Object.keys(E).join(' '));
