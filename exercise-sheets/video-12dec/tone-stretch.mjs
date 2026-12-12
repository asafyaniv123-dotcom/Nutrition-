// node exercise-sheets/video-12dec/tone-stretch.mjs <raw.png> <out.png> - the stretch (teal) tone for the video batch 1 (12 Dec), free.
//   color-sync PROFILE=stretch alone left x374 rough +1.77 and hue -1.3 against CANONICAL-STRETCH-x267 (FAIL); a 2px blur takes the
//   grain down and a small hue turn brings the hue back. Tries the steps in order, keeps the first that tone-check PASSES, writes
//   <out>, and prints the winning step and the tone line. Exits 1 if none passes (the frame is then shown "לא לאישור").
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const [RAW, OUT] = process.argv.slice(2);
if (!OUT) { console.log('usage: tone-stretch.mjs <raw.png> <out.png>'); process.exit(2); }
const FF = process.env.FFMPEG || (process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe');
const ANCHOR = 'exercise-sheets/character/CANONICAL-STRETCH-x267.png';
const tmp = process.env.TEMP + '/tone-stretch-' + process.pid;
fs.mkdirSync(tmp + '-in', { recursive: true });
fs.copyFileSync(RAW, tmp + '-in/a.png'); fs.copyFileSync(RAW, tmp + '-in/b.png'); // color-sync syncs a set of two or more
execFileSync('node', ['tools/sheets/color-sync.mjs', tmp, tmp + '-in/a.png', tmp + '-in/b.png'], { encoding: 'utf8', env: { ...process.env, PROFILE: 'stretch' } });
const synced = tmp + '/a.png';
// the grid, smallest change first: no blur before a 2px blur (grain), then the hue turn, then a touch of saturation
// (tone-check: hue within 1, saturation within 0.02, roughness at most 1.15 x the anchor's)
const STEPS = [''];
for (const blur of [0, 2]) for (const h of [0, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5]) for (const s of [1, 0.96, 1.03]) {
  const parts = [blur ? 'gblur=sigma=' + blur : '', h || s !== 1 ? 'hue=h=' + h + ':s=' + s : ''].filter(Boolean);
  if (parts.length) STEPS.push(parts.join(','));
}
for (const vf of STEPS) {
  const cand = tmp + '/cand.png';
  if (vf) execFileSync(FF, ['-v', 'error', '-y', '-i', synced, '-vf', vf + ',format=rgb24', cand]); else fs.copyFileSync(synced, cand);
  const line = execFileSync('node', ['tools/sheets/tone-check.mjs', ANCHOR, cand], { encoding: 'utf8' }).trim().split('\n').pop();
  if (/PASS/.test(line)) { fs.copyFileSync(cand, OUT); console.log('PASS', vf || '(color-sync only)', '|', line); process.exit(0); }
  console.log('try', vf || '(color-sync only)', '|', line);
}
console.log('FAIL: no step passes'); process.exit(1);
