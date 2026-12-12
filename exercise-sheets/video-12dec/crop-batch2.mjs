// node exercise-sheets/video-12dec/crop-batch2.mjs - references of video batch 2 (ten exercises) cut at the seconds of spec-batch2.md,
//   0 credits. The sheets now stamp SOURCE time, so a second here is cut as written (no +0.48). One shot per exercise, one crop window.
//   Writes <id>/ref-start.png, ref-end.png and their -1024 copies, then a review grid video-12dec/b2-refs.jpg.
import { execFileSync } from 'node:child_process';
import os from 'node:os'; import path from 'node:path';
const FF = path.join(os.tmpdir(), 'fftool/node_modules/ffmpeg-static/ffmpeg.exe');
const SRC = path.join(os.tmpdir(), 'yt-Aip3/hd.mp4');
const D = 'exercise-sheets/';
export const J = [
  // [id, crop w:h:x:y, { paint?: source-px drawbox over the video caption, name: seconds }]
  ['x373', '900:1040:600:20', { 'ref-start': 72.48, 'ref-end': 73.48 }],     // twists, front
  ['x375', '900:1000:540:60', { 'ref-start': 126.48, 'ref-end': 130.48 }],   // lunge reach, side
  ['x376', '1000:560:560:480', { 'ref-start': 222.48, 'ref-end': 223.48 }],  // wrists, side
  ['x377', '1140:700:520:360', { 'ref-start': 261.48, 'ref-end': 260.48 }],   // 90/90, front
  ['x358', '760:960:660:100', { 'ref-start': 350.48, 'ref-end': 351.48 }],   // hybrid squat, front
  ['x359', '800:900:640:160', { 'ref-start': 649.48, 'ref-end': 648.48 }],   // cross RDL, side
  ['x362', '1100:720:580:330', { 'ref-start': 821.48, 'ref-end': 824.48 }],  // plank opener, shot A
  ['x363', '1020:900:340:140', { 'ref-start': 892.48, 'ref-end': 894.48 }],  // bear rows, shot B
  ['x372', '1100:880:240:150', { paint: 'drawbox=x=240:y=975:w=250:h=60:color=0x8f9192:t=fill,',  'ref-start': 949.48, 'ref-end': 950.48 }],  // toe touches, shot B
  ['x361', '1100:500:600:560', { 'ref-start': 1426.48, 'ref-end': 1425.48 }],// B-stance bridge, side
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
execFileSync(FF, ['-v', 'error', '-y', ...inp, '-filter_complex', fil + ';' + grid.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=${grid.length}:layout=${lay}`, '-q:v', '3', D + 'video-12dec/b2-refs.jpg']);
console.log('b2-refs.jpg', grid.length);
