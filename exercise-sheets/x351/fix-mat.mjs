// node exercise-sheets/x351/fix-mat.mjs - free fix (no credit): frame 2 drew the right end of the mat 14 px longer than frame 1 (contact-check
//   mat-right FAIL). Nothing of the figure or its reflection reaches x >= 1400 in either frame, so that strip of frame 1 is pasted over
//   frame 2 with a 40 px soft seam. Run after tone-fit has written end.png; overwrites end.png.
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const d = 'exercise-sheets/x351/', X = 1400, Y = 1640, W = 2048 - X, H = 2048 - Y, S = 40;
execFileSync(FF, ['-v', 'error', '-y', '-i', d + 'end.png', '-i', d + 'start.png', '-filter_complex',
  `[1]crop=${W}:${H}:${X}:${Y},format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='255*min(1,min(X,Y)/${S})'[p];[0][p]overlay=${X}:${Y}`,
  d + 'end-fixed.png']);
execFileSync('cmd', ['/c', 'move', '/y', d.replace(/\//g, '\\') + 'end-fixed.png', d.replace(/\//g, '\\') + 'end.png']);
console.log('x351 end.png: mat strip from frame 1 pasted at', X, Y);
