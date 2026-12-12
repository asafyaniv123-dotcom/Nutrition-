// node exercise-sheets/video-12dec/gates-frame1.mjs [ids...] - the frame-1 gates for the video batch 1 (12 Dec), after the generation:
//   1. tone: tools/sheets/tone-fit.mjs start-raw.png -> start.png against the profile's anchor (amber EARLY-stand.jpg; stretch, st:1:
//      CANONICAL-STRETCH-x267.png), free.
//   2. skeleton on ours: MediaPipe (pose-extract.mjs) on start-1024.png, drawn by skeleton.mjs into skel-ours.png with the same L/R +/-
//      marking as the reference's skel-start.png. Limb count = the chains MediaPipe found on our figure; the drawing is LOOKED AT too.
//   3. pose-parity: knees, ankles and wrists from the waist centre, divided by the figure's long side (height standing, length lying),
//      ours against the reference's pose-start.json (skel.mjs) - tools/sheets/pose-parity.mjs, tol 0.08. Writes <id>/parity/.
//   Prints one line per id and writes video-12dec/gates-frame1.json.
import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
const D = 'exercise-sheets/';
const IDS = process.argv.slice(2).length ? process.argv.slice(2) : ['x360', 'x365', 'x368', 'x374', 'x378'];
const STRETCH = new Set(['x374', 'x378']);
const FF = process.env.FFMPEG || (process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe');
const LM = { 'wrist-L': 15, 'wrist-R': 16, 'knee-L': 25, 'knee-R': 26, 'ankle-L': 27, 'ankle-R': 28 };
const LIMB = { L_arm: [11, 13, 15], R_arm: [12, 14, 16], L_leg: [23, 25, 27], R_leg: [24, 26, 28] };
const gfile = D + 'video-12dec/gates-frame1.json';
const res = fs.existsSync(gfile) ? JSON.parse(fs.readFileSync(gfile, 'utf8')) : {};
const parityJson = (P) => {
  const xs = P.slice(0, 33).map((p) => p.x), ys = P.slice(0, 33).map((p) => p.y);
  const scale = Math.round(Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)));
  const anchor = [Math.round((P[23].x + P[24].x) / 2), Math.round((P[23].y + P[24].y) / 2)];
  const points = Object.fromEntries(Object.entries(LM).map(([k, i]) => [k, [Math.round(P[i].x), Math.round(P[i].y)]]));
  return { scale, anchor, points };
};
for (const id of IDS) {
  const r = (res[id] = {});
  // 1. tone
  const approved = STRETCH.has(id) ? D + 'character/CANONICAL-STRETCH-x267.png' : D + 'character/EARLY-stand.jpg';
  if (process.env.NOTONE) r.tone = "kept (NOTONE: start.png already toned and checked)";
  else if (STRETCH.has(id)) {
    // tone-fit's search grid is built around amber and never converges on teal (12 Dec: ran for minutes on x374) - the stretch
    // profile is pulled to the anchor's measured target by color-sync with PROFILE=stretch (SKILL: two colour profiles), then checked
    const tmp = process.env.TEMP + '/v12-sync-' + id;
    fs.mkdirSync(tmp + '-in', { recursive: true }); fs.copyFileSync(D + id + '/start-raw.png', tmp + '-in/dup.png'); // the tool syncs a set of two or more
    execFileSync('node', ['tools/sheets/color-sync.mjs', tmp, D + id + '/start-raw.png', tmp + '-in/dup.png'], { encoding: 'utf8', env: { ...process.env, PROFILE: 'stretch' } });
    fs.copyFileSync(tmp + '/start-raw.png', D + id + '/start.png');
    r.tone = 'color-sync stretch | ' + execFileSync('node', ['tools/sheets/tone-check.mjs', approved, D + id + '/start.png'], { encoding: 'utf8' }).trim().split('\n').pop();
  } else {
    const tone = spawnSync('node', ['tools/sheets/tone-fit.mjs', D + id + '/start-raw.png', D + id + '/start.png', approved], { encoding: 'utf8' });
    r.tone = (tone.stdout || '').trim().split('\n').slice(-2).join(' | ');
  }
  if (!fs.existsSync(D + id + '/start.png')) fs.copyFileSync(D + id + '/start-raw.png', D + id + '/start.png');
  execFileSync(FF, ['-v', 'error', '-y', '-i', D + id + '/start.png', '-vf', 'scale=1024:1024:flags=lanczos,format=rgb24', D + id + '/start-1024.png']);
  // 2. skeleton on ours
  execFileSync('node', ['tools/sheets/pose-extract.mjs', D + id + '/start-1024.png', D + id + '/pose-ours.json'], { stdio: 'ignore' });
  const P = JSON.parse(fs.readFileSync(D + id + '/pose-ours.json', 'utf8')).landmarks;
  if (!P || P.length < 29) { r.limbs = 'no figure found by MediaPipe'; r.parity = 'FAIL (no landmarks)'; console.log(id, r); continue; }
  const xy = (i) => Math.round(P[i].x) + ',' + Math.round(P[i].y), z = (a) => a.reduce((s, i) => s + P[i].z, 0) / a.length;
  const chains = [];
  for (const k of ['arm', 'leg']) {
    const l = LIMB['L_' + k], rr = LIMB['R_' + k];
    chains.push('L_' + k + (z(l) < z(rr) ? '+' : '-') + ':' + l.map(xy).join(' '), 'R_' + k + (z(rr) < z(l) ? '+' : '-') + ':' + rr.map(xy).join(' '));
  }
  execFileSync('node', ['tools/sheets/skeleton.mjs', D + id + '/start-1024.png', D + id + '/skel-ours.png', ...chains], { encoding: 'utf8' });
  const vis = Object.values(LIMB).filter((a) => a.every((i) => P[i].visibility > 0.3)).length;
  r.limbs = vis + ' of 4 limbs traced (visibility > 0.3)';
  // 3. pose-parity
  const R = JSON.parse(fs.readFileSync(D + id + '/pose-start.json', 'utf8')).landmarks;
  fs.mkdirSync(D + id + '/parity', { recursive: true });
  const po = parityJson(P), pr = parityJson(R);
  // x378: the arms depart from the reference on purpose (beside the body, not behind the head - Asaf's yes, 12 Dec): wrists not compared
  if (id === 'x378') for (const j of [po, pr]) { delete j.points['wrist-L']; delete j.points['wrist-R']; }
  fs.writeFileSync(D + id + '/parity/ours.json', JSON.stringify(po, null, 1));
  fs.writeFileSync(D + id + '/parity/ref.json', JSON.stringify(pr, null, 1));
  const pp = spawnSync('node', ['tools/sheets/pose-parity.mjs', D + id + '/parity/ours.json', D + id + '/parity/ref.json'], { encoding: 'utf8' });
  fs.writeFileSync(D + id + '/parity/result.txt', pp.stdout);
  r.parity = pp.status === 0 ? 'PASS' : 'FAIL';
  r.parityDetail = pp.stdout.trim().split('\n').filter((l) => /FAIL|PASS|miss|off/i.test(l)).slice(0, 8).join(' | ');
  console.log(id, JSON.stringify(r));
}
fs.writeFileSync(gfile, JSON.stringify(res, null, 1) + '\n');
