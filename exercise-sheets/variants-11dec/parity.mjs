// node exercise-sheets/variants-11dec/parity.mjs - stage A pose-parity for the first variant batch (11 Dec). Every point was read off a
//   32 px grid: OURS on start-raw.png shown at 1024x1024 (x2 = the 2048 frame), the REFERENCE on ref-start-1024.png at its own size.
//   Both sets are in the picture's own (1024-scale) pixels, which is all pose-parity.mjs needs, since it divides by each one's scale.
//   Knees in x232/x233 re-read on a 2x crop of the legs (the 1024 view had put them 40-50 px low); x56 hands = the near fist, read on a 4x crop.
//   "near" = the leg/arm on the image's left. Writes <id>/parity/ours.json + ref.json, runs the tool, and prints PASS/FAIL per id.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
const D = 'exercise-sheets/';
const S = {
  x232: {
    ours: { scale: 817, anchor: [485, 378], points: { 'hand-near': [420, 462], 'hand-far': [595, 462], 'knee-near': [450, 622], 'knee-far': [510, 608], 'ankle-near': [415, 815], 'ankle-far': [510, 800] },
      lines: { 'band-near': [408, 490, 395, 850], 'band-far': [588, 490, 580, 815] } },
    ref: { scale: 940, anchor: [240, 440], points: { 'hand-near': [170, 515], 'hand-far': [355, 505], 'knee-near': [190, 700], 'knee-far': [300, 690], 'ankle-near': [155, 920], 'ankle-far': [300, 890] },
      lines: { 'band-near': [160, 530, 140, 945], 'band-far': [365, 520, 335, 925] },
      order: [['hand-near', 'hand-far', 'x'], ['ankle-near', 'ankle-far', 'x'], ['ankle-far', 'ankle-near', 'y']] },
  },
  x233: {
    ours: { scale: 808, anchor: [480, 372], points: { 'hand-near': [402, 475], 'hand-far': [572, 478], 'knee-near': [430, 615], 'knee-far': [510, 600], 'ankle-near': [420, 810], 'ankle-far': [510, 795] },
      lines: { 'band-near': [405, 520, 408, 855], 'band-far': [572, 505, 560, 810] } },
    ref: { scale: 973, anchor: [160, 440], points: { 'hand-near': [75, 525], 'hand-far': [270, 510], 'knee-near': [115, 705], 'knee-far': [215, 695], 'ankle-near': [110, 945], 'ankle-far': [200, 920] },
      lines: { 'band-near': [45, 535, 95, 975], 'band-far': [290, 515, 235, 945] },
      order: [['hand-near', 'hand-far', 'x'], ['ankle-near', 'ankle-far', 'x'], ['ankle-far', 'ankle-near', 'y']] },
  },
  x235: { // ours read on the 512-wide crop starting at x=256 of the 1024 view - shifted back here
    ours: { scale: 805, anchor: [256 + 256, 410], points: { hands: [512, 262], 'knee-R': [256 + 165, 635], 'knee-L': [256 + 340, 635], 'ankle-R': [256 + 150, 800], 'ankle-L': [256 + 350, 800] },
      lines: { band: [256 + 140, 590, 256 + 368, 590] } },
    ref: { scale: 960, anchor: [205, 480], points: { hands: [232, 300], 'knee-R': [125, 700], 'knee-L': [300, 690], 'ankle-R': [115, 920], 'ankle-L': [290, 900] },
      lines: { band: [100, 662, 328, 655] },
      order: [['knee-R', 'knee-L', 'x'], ['ankle-R', 'ankle-L', 'x'], ['hands', 'knee-R', 'y']] },
  },
  x334: {
    ours: { scale: 690, anchor: [560, 460], points: { head: [370, 240], hands: [455, 700], 'knee-near': [295, 550], 'knee-far': [690, 690], 'ankle-near': [360, 760], 'ankle-far': [695, 790] },
      lines: { shin_far: [690, 690, 695, 790] } },
    ref: { scale: 670, anchor: [300, 600], points: { head: [110, 400], hands: [190, 840], 'knee-near': [60, 690], 'knee-far': [375, 800], 'ankle-near': [110, 890], 'ankle-far': [370, 975] },
      lines: { shin_far: [375, 800, 370, 975] },
      order: [['knee-near', 'knee-far', 'x'], ['ankle-near', 'ankle-far', 'x'], ['ankle-near', 'ankle-far', 'y'], ['head', 'hands', 'x']] },
  },
  x56: { // a leaning body: scale = head top to sole along the body
    ours: { scale: 671, anchor: [360, 545], points: { hands: [530, 330], shoulder: [300, 390], knee: [420, 760], ankle: [490, 870] },
      lines: { strap: [550, 300, 880, 40], body: [490, 870, 300, 390] } },
    ref: { scale: 772, anchor: [235, 605], points: { hands: [368, 333], shoulder: [150, 420], knee: [310, 820], ankle: [375, 960] },
      lines: { strap: [390, 300, 700, 40], body: [375, 960, 150, 420] },
      order: [['shoulder', 'hands', 'x'], ['shoulder', 'ankle', 'x']] },
  },
};
const res = {};
for (const [id, { ours, ref }] of Object.entries(S)) {
  fs.mkdirSync(D + id + '/parity', { recursive: true });
  fs.writeFileSync(D + id + '/parity/ours.json', JSON.stringify(ours, null, 1));
  fs.writeFileSync(D + id + '/parity/ref.json', JSON.stringify(ref, null, 1));
  const r = spawnSync('node', ['tools/sheets/pose-parity.mjs', D + id + '/parity/ours.json', D + id + '/parity/ref.json'], { encoding: 'utf8' });
  fs.writeFileSync(D + id + '/parity/result.txt', r.stdout);
  res[id] = r.status === 0 ? 'PASS' : 'FAIL';
  console.log('== ' + id + '\n' + r.stdout);
}
fs.writeFileSync(D + 'variants-11dec/parity.json', JSON.stringify(res, null, 1));
