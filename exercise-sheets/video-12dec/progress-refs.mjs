// node exercise-sheets/video-12dec/progress-refs.mjs - records x360 x365 x368 x374 x378 in progress.json as "refs": references cropped
//   from the follow-along video Asaf sent (youtu.be/Aip3tSCO96c) and waiting for his approval by name on video-12dec/review-refs.html.
//   0 credits; nothing generated.
import fs from 'node:fs';
const F = 'exercise-sheets/progress.json';
const P = JSON.parse(fs.readFileSync(F, 'utf8'));
const src = (a, b) => 'youtu.be/Aip3tSCO96c 1080p, one camera, start ' + a + ' s / end ' + b + ' s';
const E = {
  x360: { name: 'Supported Bent-Over Dumbbell Row', ref: src(717.0, 714.5), row: 'only the arm moves, body stands - two panels, the end panel is the end if it passes check 4' },
  x365: { name: 'Seated Straddle Dumbbell Halo', ref: src(1181.0, 1183.0), row: 'only the arms move, body seated - two panels; up-and-down instead of a full circle (question to Asaf)' },
  x368: { name: 'Reverse Tabletop Kicks', ref: src(1988.25, 1989.5), row: 'A - two panels (one leg kicks into the air); B lines if the leg falls short of vertical' },
  x374: { name: 'Standing Side Bend', ref: src(2173.5, 2175.75), row: 'A - two panels; one side only (question to Asaf)' },
  x378: { name: 'Lying Knee Hug', ref: src(2351.0, 2328.5) + ' (start from the next move, same camera)', row: 'B - lines on our frame (knee to chest); arms at the start: question to Asaf' },
};
for (const [id, e] of Object.entries(E)) {
  if (P[id]) throw new Error(id + ' already in progress.json');
  P[id] = { id, name: e.name, status: 'refs', date: '2026-12-12', batch: 'video-12dec', ref: e.ref, row: e.row, credits: 0,
    note: '12 Dec: video batch 1 - refs cropped from the video, 1024 upscale, ref-motion, MediaPipe skeleton; waiting for approval by name on video-12dec/review-refs.html; nothing generated' };
}
fs.writeFileSync(F, JSON.stringify(P, null, 2) + '\n');
console.log('recorded', Object.keys(E).join(' '));
