// node exercise-sheets/video-12dec/spec-frames.mjs [outdir] - full 1920x1080 frames at EXACTLY the seconds of spec-batch1.md (the analysis
//   chat's spec, 12 Dec), plus a labelled overview sheet per exercise. Frame = first frame at or after the second (accurate seek), plus LAG.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const SRC = process.env.TEMP + '/yt-Aip3/hd.mp4';
const OUT = process.argv[2] || process.env.TEMP + '/spec1/';
export const SPEC = {
  x374: { start: '00:01:42', end: '00:01:45', extra: { backup: '00:01:40' } },
  x360: { start: '00:11:55', end: '00:11:54' },
  x365: { start: '00:20:02', end: '00:20:06', extra: { s1: '00:20:03', s2: '00:20:04', s3: '00:20:05' } },
  x368: { start: '00:33:08', end: '00:33:09' },
  x378: { start: '00:39:12', end: '00:38:49' },
};
// The sheets' stamp is the fps filter's OUTPUT time: the tile stamped N is the source frame at N+0.48 s (checked 12 Dec by stamping
//   the source pts before fps - 1:42 neutral stance is 1:42.480; at 1:42.000 she is already mid-bend). The spec's seconds are tile
//   labels, so the frame he means is N+0.48.
const LAG = 0.48;
const sec = (h) => h.split(':').reduce((a, b) => a * 60 + +b, 0);
fs.mkdirSync(OUT, { recursive: true });
for (const [id, s] of Object.entries(SPEC)) for (const [k, t] of Object.entries({ start: s.start, end: s.end, ...(s.extra || {}) })) {
  execFileSync(FF, ['-v', 'error', '-y', '-ss', String(sec(t) + LAG), '-i', SRC, '-frames:v', '1', OUT + id + '-' + k + '.png']);
  console.log(id, k, t);
}
