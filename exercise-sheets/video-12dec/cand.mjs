// node exercise-sheets/video-12dec/cand.mjs <out.jpg> <sec> <sec> ... - candidate frames at exact source seconds (decimal), 4 across,
//   each 640 wide with its time stamped, to choose a spec's seconds at more than sheet size. 0 credits.
import { execFileSync } from 'node:child_process';
import os from 'node:os'; import path from 'node:path'; import fs from 'node:fs';
const FF = path.join(os.tmpdir(), 'fftool/node_modules/ffmpeg-static/ffmpeg.exe');
const SRC = path.join(os.tmpdir(), 'yt-Aip3/hd.mp4');
const [out, ...T] = process.argv.slice(2);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cand-'));
const files = T.map((t, i) => { const f = path.join(tmp, i + '.png');
  execFileSync(FF, ['-v', 'error', '-y', '-ss', t, '-i', SRC, '-frames:v', '1', '-vf', `scale=640:-1,drawtext=fontfile='C\\:/Windows/Fonts/arial.ttf':text='${t}':x=10:y=10:fontsize=36:fontcolor=yellow:box=1:boxcolor=black@0.6`, f]); return f; });
while (files.length % 4) files.push(files[files.length - 1]);
const inp = files.flatMap((f) => ['-i', f]);
const lay = files.map((_, i) => `${(i % 4) * 640}_${Math.floor(i / 4) * 360}`).join('|');
execFileSync(FF, ['-v', 'error', '-y', ...inp, '-filter_complex', `xstack=inputs=${files.length}:layout=${lay}`, '-q:v', '3', out]);
console.log(out);
