// node tools/sheets/pace.mjs <edit.mp4> <outdir> [factors=1.3,1.6,2] - slow a video-edit result back to a natural pace
//   (Asaf, 13 Dec: the speed-up only saves credits). Each factor f stretches time by f (setpts=f*PTS) and fills the
//   missing frames by motion interpolation (minterpolate, mci, 30 fps). Writes <outdir>/pace-<f>.mp4, 540 px tall, no audio.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const [, , inp, out, fs_ = '1.3,1.6,2'] = process.argv;
if (!inp || !out) { console.error('usage: pace.mjs <edit.mp4> <outdir> [factors]'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
for (const f of fs_.split(',')) {
  const o = `${out}/pace-${f}.mp4`;
  execFileSync(FF, ['-v', 'error', '-y', '-i', inp, '-an', '-vf',
    `scale=-2:540,setpts=${f}*PTS,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1`,
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-movflags', '+faststart', o]);
  console.log(o);
}
