// node exercise-sheets/video-12dec/pair.mjs <out.jpg> <a.png> <b.png> [...] - images side by side, each padded to 512x512, for the visual gate.
import { execFileSync } from 'node:child_process'; import os from 'node:os'; import path from 'node:path';
const FF = path.join(os.tmpdir(), 'fftool/node_modules/ffmpeg-static/ffmpeg.exe');
const [out, ...F] = process.argv.slice(2);
const n = F.length, cols = Math.min(n, 4);
const fil = F.map((_, i) => `[${i}]scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2[v${i}]`).join(';');
const lay = F.map((_, i) => `${(i % cols) * 512}_${Math.floor(i / cols) * 512}`).join('|');
execFileSync(FF, ['-v', 'error', '-y', ...F.flatMap((f) => ['-i', f]), '-filter_complex', fil + ';' + F.map((_, i) => `[v${i}]`).join('') + (n > 1 ? `xstack=inputs=${n}:layout=${lay}` : 'null'), '-q:v', '3', out]);
