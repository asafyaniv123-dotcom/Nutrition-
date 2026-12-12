// node exercise-sheets/video-12dec/contact-sheets.mjs - one frame a second, 4x3 tiles, real video time stamped on each frame (-ss before -i
//   with -copyts), for five ranges of the follow-along video (12 Dec, Asaf's spec for the separate analysis chat). 0 credits.
//   Writes video-12dec/sheets/NAME_NN.jpg. The stamp is drawn BEFORE fps, so it is the source time of the frame in the tile (12 Dec: drawn
//   after fps it was the output slot - the tile stamped 1:42 held the frame of 1:42.48). Ranges: node contact-sheets.mjs [name start end ...].
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const SRC = process.env.TEMP + '/yt-Aip3/hd.mp4';
const OUT = 'exercise-sheets/video-12dec/sheets/';
const A = process.argv.slice(2);
const R = A.length ? Array.from({ length: A.length / 3 }, (_, i) => A.slice(i * 3, i * 3 + 3)) : [['row', '00:11:10', '00:12:30'], ['halo', '00:19:10', '00:20:30'], ['kicks', '00:32:25', '00:33:30'], ['sidebend', '00:01:16', '00:02:06'], ['kneehug', '00:38:00', '00:39:20']];
const font = "fontfile='C\\:/Windows/Fonts/arial.ttf':";
for (const [name, a, b] of R) {
  const vf = `drawtext=${font}text='%{pts\\:hms}':x=24:y=24:fontsize=104:fontcolor=yellow:box=1:boxcolor=black@0.6,fps=1,scale=480:-1,tile=4x3`;
  execFileSync(FF, ['-v', 'error', '-y', '-ss', a, '-to', b, '-copyts', '-i', SRC, '-vf', vf, '-q:v', '3', OUT + name + '_%02d.jpg']);
  console.log(name, fs.readdirSync(OUT).filter((f) => f.startsWith(name + '_')).length, 'sheets');
}
