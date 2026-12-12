// node exercise-sheets/video-12dec/crop-spec.mjs - the references of video batch 1 re-cut at the seconds of spec-batch1.md (the analysis
//   chat's spec, 12 Dec), 0 credits. Replaces crop.mjs + crop-halo.mjs, whose seconds were mine.
//   Each spec second is a contact-sheet tile label; the tile labelled N is the source frame at N+0.48 s (spec-frames.mjs), so every
//   cut is N+0.48 - except halo station 2, see below. Start and end of an exercise come from ONE shot and share ONE window.
//   Video overlay (progress bar, captions) inside a window is painted out; it is never on the figure.
//   x365 halo, four stations from shot C: lap 20:02, left ear 20:03, behind the head, right ear going down 20:05, back to the lap 20:06.
//   Station 2 is cut at 20:04.00, not 20:04.48: the spec describes it as "behind the head, both elbows up", which is the frame at
//   20:04.00; the tile frame (20:04.48) is already on its way to the right ear (spec rule 3: the words decide). Station 3 likewise is
//   cut at 20:04.96, the mirror of station 1 ("her right side", dumbbell upright by the right ear and shoulder): the tile frame
//   20:05.48 is already back in front of the chest, on the way to the lap.
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
const FF = path.join(os.tmpdir(), 'fftool/node_modules/ffmpeg-static/ffmpeg.exe');
const SRC = path.join(os.tmpdir(), 'yt-Aip3/hd.mp4');
const D = 'exercise-sheets/';
const L = 0.48;
const J = [
  // [id, crop w:h:x:y, paint (source px), { name: seconds }]
  ['x374', '760:1000:640:40', '', { 'ref-start': 102 + L, 'ref-end': 105 + L }],                                   // front, one shot
  ['x360', '800:960:380:0', 'drawbox=x=380:y=50:w=160:h=110:color=0x7d7f80:t=fill,', { 'ref-start': 715 + L, 'ref-end': 714 + L }], // shot B, high front diagonal
  ['x365', '1160:680:600:400', '', { 'ref-start': 1202 + L, 'ref-s1': 1203 + L, 'ref-end': 1204.0, 'ref-s3': 1204.96, 'ref-back': 1206 + L }], // shot C
  ['x368', '860:900:520:160', '', { 'ref-start': 1988 + L, 'ref-end': 1989 + L }],                                // shot C, high table
  ['x378', '1260:440:540:640', 'drawbox=x=540:y=960:w=80:h=50:color=0x6b6e6f:t=fill,', { 'ref-start': 2352 + L, 'ref-end': 2329 + L }], // one shot, side
];
for (const [id, crop, paint, T] of J) {
  for (const [name, t] of Object.entries(T)) {
    execFileSync(FF, ['-v', 'error', '-y', '-ss', String(t), '-i', SRC, '-frames:v', '1', '-vf', paint + 'crop=' + crop + ',format=rgb24', D + id + '/' + name + '.png']);
    execFileSync(FF, ['-v', 'error', '-y', '-i', D + id + '/' + name + '.png', '-vf', 'scale=1024:1024:force_original_aspect_ratio=decrease:flags=lanczos,format=rgb24', D + id + '/' + name + '-1024.png']);
    console.log(id, name, t.toFixed(2));
  }
  execFileSync('node', ['tools/sheets/ref-motion.mjs', id], { stdio: 'inherit' });
}
// the halo circle on one sheet, in order: lap, left ear, behind the head, right ear
execFileSync(FF, ['-v', 'error', '-y', '-i', D + 'x365/ref-start-1024.png', '-i', D + 'x365/ref-s1-1024.png', '-i', D + 'x365/ref-end-1024.png', '-i', D + 'x365/ref-s3-1024.png',
  '-filter_complex', '[0][1][2][3]xstack=inputs=4:layout=0_0|w0_0|0_h0|w0_h0,format=rgb24', D + 'x365/ref-circle.png']);
