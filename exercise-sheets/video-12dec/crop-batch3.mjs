// node exercise-sheets/video-12dec/crop-batch3.mjs - references of video batch 3 (seven single moves) cut at the seconds of spec-batch3.md,
//   0 credits. The sheets now stamp SOURCE time, so a second here is cut as written (no +0.48). One shot per exercise, one crop window.
//   Writes <id>/ref-start.png, ref-end.png and their -1024 copies, then a review grid video-12dec/b3-refs.jpg.
import { execFileSync } from 'node:child_process';
import os from 'node:os'; import path from 'node:path';
const FF = path.join(os.tmpdir(), 'fftool/node_modules/ffmpeg-static/ffmpeg.exe');
const SRC = path.join(os.tmpdir(), 'yt-Aip3/hd.mp4');
const D = 'exercise-sheets/';
export const J = [
  // [id, crop w:h:x:y, { paint?: source-px drawbox over the video caption, name: seconds }]
  ['x364', '1240:680:540:400', { 'ref-start': 1126.48, 'ref-end': 1125.48 }],  // walking push-up, side, head right
  ['x366', '1100:620:460:440', { 'ref-start': 1539.48, 'ref-end': 1540.48 }],  // renegade row, side, head left
  ['x367', '1200:800:300:280', { paint: 'delogo=x=40:y=960:w=360:h=80,', 'ref-start': 1674.48, 'ref-end': 1676.48 }],  // plank drag, shot B (angled)
  ['x369', '1180:700:440:380', { paint: 'delogo=x=60:y=262:w=482:h=376,', 'ref-start': 2008.48, 'ref-end': 2011.48 }],  // diagonal V-up, side
  ['x370', '1100:960:440:100', { paint: 'delogo=x=40:y=960:w=580:h=80,delogo=x=40:y=104:w=490:h=40,', 'ref-start': 2078.48, 'ref-end': 2080.48 }],  // side plank transition, side
  ['x371', '1080:600:540:470', { 'ref-start': 2116.48, 'ref-end': 2115.48 }],  // twisted knee drive, side
  ['x379', '800:860:260:0', { 'ref-start': 2271.48, 'ref-end': 2270.48 }],  // couch stretch, angled
];
const grid = [];
for (const [id, crop, T] of J) {
  const paint = T.paint || ''; delete T.paint;
  for (const [name, t] of Object.entries(T)) {
    const f = D + id + '/' + name + '.png';
    execFileSync(FF, ['-v', 'error', '-y', '-ss', String(t), '-i', SRC, '-frames:v', '1', '-vf', paint + 'crop=' + crop + ',format=rgb24', f]);
    execFileSync(FF, ['-v', 'error', '-y', '-i', f, '-vf', 'scale=1024:1024:force_original_aspect_ratio=decrease:flags=lanczos,format=rgb24', D + id + '/' + name + '-1024.png']);
    grid.push(D + id + '/' + name + '-1024.png');
  }
}
const inp = grid.flatMap((f) => ['-i', f]);
const fil = grid.map((_, i) => `[${i}]scale=400:400:force_original_aspect_ratio=decrease,pad=400:400:(ow-iw)/2:(oh-ih)/2,drawtext=fontfile='C\\:/Windows/Fonts/arial.ttf':text='${grid[i].split('/')[1]} ${i % 2 ? 'end' : 'start'}':x=6:y=6:fontsize=28:fontcolor=yellow:box=1:boxcolor=black@0.6[v${i}]`).join(';');
const lay = grid.map((_, i) => `${(i % 4) * 400}_${Math.floor(i / 4) * 400}`).join('|');
execFileSync(FF, ['-v', 'error', '-y', ...inp, '-filter_complex', fil + ';' + grid.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=${grid.length}:layout=${lay}`, '-q:v', '3', D + 'video-12dec/b3-refs.jpg']);
console.log('b3-refs.jpg', grid.length);
