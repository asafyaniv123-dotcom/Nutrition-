// node exercise-sheets/variants-11dec/rom.mjs - rom-check (Active-ROM Delta Gate) for frame 2 of the first variant batch (12 Dec), for the
//   frames that passed contact-check (x232, x56). Points read off 32 px grids: OURS on start-raw/end-raw shown at 1024, the REFERENCE on
//   ref-start-1024 / ref-end-1024 at their own size. x56's reference panels are not aligned with each other (the ankle sits 65 px further
//   left in ref-end), so ref-end points are moved +65 x onto the start panel's ankle before comparing travel. Writes <id>/rom/*.json + result.txt.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
const D = 'exercise-sheets/';
const S = {
  x232: {
    ours: { scale: 817, points: { 'hand-near': [[420, 462], [430, 190]], 'hand-far': [[595, 462], [590, 198]] },
      ends: { 'hand-near': { anchor: [[405, 215], [405, 215]], joint: [[420, 462], [430, 190]] } } },
    ref: { scale: 940, points: { 'hand-near': [[160, 510], [210, 230]], 'hand-far': [[356, 500], [370, 230]] },
      ends: { 'hand-near': { anchor: [[136, 210], [160, 210]], joint: [[160, 510], [210, 230]] } } },
  },
  x56: {
    ours: { scale: 671, points: { hands: [[530, 330], [500, 360]], elbow: [[410, 360], [355, 405]], shoulder: [[300, 390], [405, 300]] },
      ends: { elbow: { anchor: [[490, 870], [490, 870]], joint: [[410, 360], [355, 405]] } } },
    ref: { scale: 772, points: { hands: [[368, 333], [365, 395]], elbow: [[260, 370], [210, 505]], shoulder: [[150, 420], [260, 385]] },
      ends: { elbow: { anchor: [[375, 960], [375, 965]], joint: [[260, 370], [210, 505]] } } },
  },
};
for (const [id, { ours, ref }] of Object.entries(S)) {
  fs.mkdirSync(D + id + '/rom', { recursive: true });
  fs.writeFileSync(D + id + '/rom/ours.json', JSON.stringify(ours));
  fs.writeFileSync(D + id + '/rom/ref.json', JSON.stringify(ref));
  const r = spawnSync('node', ['tools/sheets/rom-check.mjs', D + id + '/rom/ours.json', D + id + '/rom/ref.json'], { encoding: 'utf8' });
  fs.writeFileSync(D + id + '/rom/result.txt', r.stdout + r.stderr);
  console.log('== ' + id + '\n' + r.stdout + r.stderr);
}
