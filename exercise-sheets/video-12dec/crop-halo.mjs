// node exercise-sheets/video-12dec/crop-halo.mjs - the full-circle references for x365 (seated straddle halo), 12 Dec, 0 credits.
//   Asaf, 12 Dec: "if the exercise is a full circle, the reference has to be the full circle". So the circle is read off the video at
//   four stations, same camera and same window as ref-start/ref-end (1160:680:600:400): the lap (ref-start, 1181.0 s), the dumbbell at
//   the figure's LEFT ear (ref-side1, 1182.625 s), behind the head (ref-end, 1183.0 s - unchanged), at the figure's RIGHT ear
//   (ref-side2, 1183.875 s). The loop then runs lap -> left -> behind -> right -> lap with gif-seq, one credit per station.
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
const FF = process.env.FFMPEG || path.join(os.tmpdir(), 'fftool/node_modules/ffmpeg-static/ffmpeg.exe');
const SRC = path.join(os.tmpdir(), 'yt-Aip3/hd.mp4');
const D = 'exercise-sheets/x365/';
for (const [t, name] of [[1182.625, 'ref-side1'], [1183.875, 'ref-side2']]) {
  execFileSync(FF, ['-v', 'error', '-y', '-ss', String(t), '-i', SRC, '-frames:v', '1', '-vf', 'crop=1160:680:600:400,format=rgb24', D + name + '.png']);
  execFileSync(FF, ['-v', 'error', '-y', '-i', D + name + '.png', '-vf', 'scale=1024:1024:force_original_aspect_ratio=decrease:flags=lanczos,format=rgb24', D + name + '-1024.png']);
  console.log(name, t);
}
// the circle on one sheet, in order, for the review page
execFileSync(FF, ['-v', 'error', '-y', '-i', D + 'ref-start-1024.png', '-i', D + 'ref-side1-1024.png', '-i', D + 'ref-end-1024.png', '-i', D + 'ref-side2-1024.png',
  '-filter_complex', '[0][1][2][3]xstack=inputs=4:layout=0_0|w0_0|0_h0|w0_h0,format=rgb24', D + 'ref-circle.png']);
console.log('ref-circle.png');
