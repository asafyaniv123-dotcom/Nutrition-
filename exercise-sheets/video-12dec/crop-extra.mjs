// node exercise-sheets/video-12dec/crop-extra.mjs - references for the frames a beginner was missing (Asaf, 12 Dec, rule 2), 0 credits.
//   Same crop window as each exercise's own references, so every new frame is cut from the shot its neighbours came from.
//   x364 is redone from shot B (angled): the hands' sideways walk over the dumbbell happens in depth and is invisible from the side.
//   x358's swap is cut at 353.5, both dumbbells passing at the shoulders, the one moment a beginner can read as a swap.
//   Writes <id>/<name>.png + -1024, and video-12dec/extra-refs.jpg.
import { execFileSync } from 'node:child_process';
import os from 'node:os'; import path from 'node:path'; import fs from 'node:fs';
const FF = path.join(os.tmpdir(), 'fftool/node_modules/ffmpeg-static/ffmpeg.exe');
const SRC = path.join(os.tmpdir(), 'yt-Aip3/hd.mp4');
const D = 'exercise-sheets/';
const B = '1200:800:300:280', BP = 'delogo=x=40:y=960:w=360:h=80,', BW = 'delogo=x=40:y=960:w=420:h=80,delogo=x=455:y=978:w=62:h=34,';  // BW: the walking push-up caption is longer, and its near hand lands right after it
const J = [
  ['x358', '760:960:660:100', '', { 'ref-swap': 353.5 }],
  ['x362', '1100:720:580:330', '', { 'ref-row': 821.0 }],
  ['x364/b', B, BW, { 'ref-1': 1132.0, 'ref-2': 1131.0, 'ref-3': 1133.0, 'ref-4': 1134.5 }],
  ['x367', B, BP, { 'ref-f2': 1675.5, 'ref-f4': 1677.0, 'ref-f5': 1678.5, 'ref-f6': 1680.0 }],
];
const grid = [];
for (const [id, crop, paint, T] of J) {
  fs.mkdirSync(D + id, { recursive: true });
  for (const [name, v] of Object.entries(T)) {
    const [t, post] = Array.isArray(v) ? v : [v, ''];
    const f = D + id + '/' + name + '.png';
    execFileSync(FF, ['-v', 'error', '-y', '-ss', String(t), '-i', SRC, '-frames:v', '1', '-vf', paint + 'crop=' + crop + ',' + post + 'format=rgb24', f]);
    execFileSync(FF, ['-v', 'error', '-y', '-i', f, '-vf', 'scale=1024:1024:force_original_aspect_ratio=decrease:flags=lanczos,format=rgb24', D + id + '/' + name + '-1024.png']);
    grid.push([D + id + '/' + name + '-1024.png', id.replace('/', '') + ' ' + name]);
  }
}
const fil = grid.map(([, l], i) => `[${i}]scale=400:400:force_original_aspect_ratio=decrease,pad=400:400:(ow-iw)/2:(oh-ih)/2,drawtext=fontfile='C\\:/Windows/Fonts/arial.ttf':text='${l}':x=6:y=6:fontsize=28:fontcolor=yellow:box=1:boxcolor=black@0.6[v${i}]`).join(';');
const lay = grid.map((_, i) => `${(i % 4) * 400}_${Math.floor(i / 4) * 400}`).join('|');
execFileSync(FF, ['-v', 'error', '-y', ...grid.flatMap(([f]) => ['-i', f]), '-filter_complex', fil + ';' + grid.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=${grid.length}:layout=${lay}`, '-q:v', '3', D + 'video-12dec/extra-refs.jpg']);
console.log('extra-refs.jpg', grid.length);
