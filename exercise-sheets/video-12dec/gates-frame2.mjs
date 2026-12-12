// node exercise-sheets/video-12dec/gates-frame2.mjs <id> <start.png> <end.png> <joints> [anchor=hip] - the frame-2 limb count and
//   Active-ROM gate for the video batch 1 (12 Dec), free. <joints> = the ACTIVE MediaPipe joints, comma separated by name
//   (wrist-L, wrist-R, elbow-L, elbow-R, knee-L, knee-R, ankle-L, ankle-R). MediaPipe (pose-extract.mjs) reads our two frames
//   and the reference's ref-start-1024 / ref-end-1024 (these crops are photos of a person, what it was built for); each joint
//   becomes "points" (start -> end, travel and direction) and "ends" (where it lands from the frozen hip centre) in rom-check.mjs,
//   scale = the figure's long side. The limb count is the four chains drawn by skeleton.mjs on our end frame (skel-end-ours.png),
//   which is LOOKED AT as well. contact-check runs separately, with boxes for the exercise. Writes <id>/rom/ and prints the result.
import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
const [id, S, E, J, A = 'hip'] = process.argv.slice(2);
if (!J) { console.log('usage: gates-frame2.mjs <id> <start.png> <end.png> <joints> [anchor=hip|shoulder]'); process.exit(2); }
const D = 'exercise-sheets/' + id + '/', OUT = D + 'rom/';
fs.mkdirSync(OUT, { recursive: true });
const FF = process.env.FFMPEG || (process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe');
const IDX = { 'wrist-L': 15, 'wrist-R': 16, 'elbow-L': 13, 'elbow-R': 14, 'knee-L': 25, 'knee-R': 26, 'ankle-L': 27, 'ankle-R': 28 };
const LIMB = { L_arm: [11, 13, 15], R_arm: [12, 14, 16], L_leg: [23, 25, 27], R_leg: [24, 26, 28] };
const pose = (img, name) => {
  const small = OUT + name + '-1024.png';
  execFileSync(FF, ['-v', 'error', '-y', '-i', img, '-vf', 'scale=1024:-1:flags=lanczos,format=rgb24', small]);
  execFileSync('node', ['tools/sheets/pose-extract.mjs', small, OUT + name + '.json'], { stdio: 'ignore' });
  const P = JSON.parse(fs.readFileSync(OUT + name + '.json', 'utf8')).landmarks;
  if (!P || P.length < 29) throw new Error(name + ': MediaPipe found no figure');
  return { P, img: small };
};
const ours = [pose(S, 'ours-start'), pose(E, 'ours-end')];
const ref = [pose(D + 'ref-start-1024.png', 'ref-start'), pose(D + 'ref-end-1024.png', 'ref-end')];
const pt = (P, i) => [Math.round(P[i].x), Math.round(P[i].y)];
const anc = (P) => (A === 'shoulder' ? [11, 12] : [23, 24]).reduce((s, i) => [s[0] + P[i].x / 2, s[1] + P[i].y / 2], [0, 0]).map(Math.round);
const scale = (P) => { const xs = P.slice(0, 33).map((p) => p.x), ys = P.slice(0, 33).map((p) => p.y); return Math.round(Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys))); };
const build = ([s, e]) => {
  const j = { scale: scale(s.P), points: {}, ends: {} };
  for (const k of J.split(',')) {
    j.points[k] = [pt(s.P, IDX[k]), pt(e.P, IDX[k])];
    j.ends[k] = { anchor: [anc(s.P), anc(e.P)], joint: [pt(s.P, IDX[k]), pt(e.P, IDX[k])] };
  }
  return j;
};
fs.writeFileSync(OUT + 'ours.json', JSON.stringify(build(ours), null, 1));
fs.writeFileSync(OUT + 'ref.json', JSON.stringify(build(ref), null, 1));
const rc = spawnSync('node', ['tools/sheets/rom-check.mjs', OUT + 'ours.json', OUT + 'ref.json'], { encoding: 'utf8' });
// limb count on our end frame
const P = ours[1].P, xy = (i) => Math.round(P[i].x) + ',' + Math.round(P[i].y);
const chains = Object.entries(LIMB).map(([k, a]) => k + ':' + a.map(xy).join(' '));
execFileSync('node', ['tools/sheets/skeleton.mjs', ours[1].img, D + 'skel-end-ours.png', ...chains], { encoding: 'utf8' });
const vis = Object.values(LIMB).filter((a) => a.every((i) => P[i].visibility > 0.3)).length;
const txt = rc.stdout + '\nlimbs: ' + vis + ' of 4 traced on the end frame (visibility > 0.3) - skel-end-ours.png\n';
fs.writeFileSync(OUT + 'result.txt', txt);
console.log(txt.trim());
process.exit(rc.status || (vis < 4 ? 1 : 0));
