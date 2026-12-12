// node exercise-sheets/video-12dec/skel.mjs - stage A step 4 for the video batch 1 (x360 x365 x368 x374 x378, 12 Dec), 0 credits.
//   The joints come from MediaPipe (tools/sheets/pose-extract.mjs) on each 1024 crop - these are photos of a real person, which is
//   what it was built for - and its z decides which limb is nearer the camera (+ thick, - thin), the question a hand-read grid
//   cannot answer. Then tools/sheets/skeleton.mjs draws them (cyan = the figure's left, pink = its right) and prints the angles
//   into <id>/skel.txt. Every drawn skeleton is LOOKED AT on the review page; a joint the model misplaced is reported there.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const D = 'exercise-sheets/';
const IDS = process.argv.slice(2).length ? process.argv.slice(2) : ['x360', 'x365', 'x368', 'x374', 'x378'];
// MediaPipe indices: 11/12 shoulders, 13/14 elbows, 15/16 wrists, 23/24 hips, 25/26 knees, 27/28 ankles (odd = the person's left)
const LIMB = { L_arm: [11, 13, 15], R_arm: [12, 14, 16], L_leg: [23, 25, 27], R_leg: [24, 26, 28] };
for (const id of IDS) {
  let txt = '';
  for (const pose of ['start', 'end']) {
    const img = D + id + '/ref-' + pose + '-1024.png', js = D + id + '/pose-' + pose + '.json';
    execFileSync('node', ['tools/sheets/pose-extract.mjs', img, js], { stdio: 'ignore' });
    const P = JSON.parse(fs.readFileSync(js, 'utf8')).landmarks;
    if (!P || P.length < 29) throw new Error(id + ' ' + pose + ': no person found');
    const xy = (i) => Math.round(P[i].x) + ',' + Math.round(P[i].y);
    const z = (ids) => ids.reduce((s, i) => s + P[i].z, 0) / ids.length;
    const chains = [];
    for (const kind of ['arm', 'leg']) {
      const l = LIMB['L_' + kind], r = LIMB['R_' + kind], lz = z(l), rz = z(r);
      chains.push('L_' + kind + (lz < rz ? '+' : '-') + ':' + l.map(xy).join(' '));
      chains.push('R_' + kind + (rz < lz ? '+' : '-') + ':' + r.map(xy).join(' '));
    }
    const mid = (a, b) => Math.round((P[a].x + P[b].x) / 2) + ',' + Math.round((P[a].y + P[b].y) / 2);
    chains.push('torso:' + mid(23, 24) + ' ' + mid(11, 12));
    const out = execFileSync('node', ['tools/sheets/skeleton.mjs', img, D + id + '/skel-' + pose + '.png', ...chains], { encoding: 'utf8' });
    txt += '== ' + pose + '\n' + out;
  }
  fs.writeFileSync(D + id + '/skel.txt', txt);
  console.log(id + '\n' + txt);
}
