// node exercise-sheets/wave1-1dec/progress-refs.mjs - records x353-x357 in progress.json as "refs": references cropped and waiting for
//   Asaf's approval by name on wave1-1dec/review-refs.html. 0 credits; nothing generated.
import fs from 'node:fs';
const F = 'exercise-sheets/progress.json';
const P = JSON.parse(fs.readFileSync(F, 'utf8'));
const src = 'fitnessprogramer GIF (muscleandstrength.com has no page for it - searched 1 Dec)';
const E = {
  x353: { name: 'Jumping Jacks', ref: src + ', frames 0/6', row: 'A - two panels (a jump that lands; feet change place by design)' },
  x354: { name: 'High Knees', ref: src + ', frames 0/6', row: 'C - limbs that swap (one knee up, then the other)' },
  x355: { name: 'Butt Kicks', ref: src + ', frames 0/6', row: 'C - limbs that swap (one heel up, then the other)' },
  x356: { name: 'Skaters', ref: src + ', frames 0/6/12', row: 'none fits: the whole body travels sideways and the feet change place - question to Asaf' },
  x357: { name: 'Squat Jumps', ref: 'muscleandstrength.com Bodyweight Squat Jump video, frames 030/034', row: 'whole body rises - no credit before Asaf answers' },
};
for (const [id, e] of Object.entries(E)) {
  if (P[id]) throw new Error(id + ' already in progress.json');
  P[id] = { id, name: e.name, status: 'refs', date: '2026-12-01', batch: 'wave1-1dec', ref: e.ref, row: e.row, credits: 0,
    note: '1 Dec: wave 1 batch 1 of the timed workout - refs cropped, 1024 upscale, ref-motion, skeleton; library row added; waiting for approval by name on wave1-1dec/review-refs.html; nothing generated' };
}
fs.writeFileSync(F, JSON.stringify(P, null, 2) + '\n');
console.log('recorded', Object.keys(E).join(' '));
