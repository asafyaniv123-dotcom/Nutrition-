// node exercise-sheets/video-12dec/crop.mjs - crops the references of the video batch 1 (x360 x365 x368 x374 x378, 12 Dec), 0 credits.
//   Source: the follow-along video Asaf sent (youtu.be/Aip3tSCO96c), 1920x1080, frames saved to <id>/frames/s.png and e.png with
//   ffmpeg -ss <seconds>. Start and end come from ONE camera angle and use the SAME window, so the two crops share scale and place.
//   The video's own overlay (progress bar, captions) is painted out where it falls inside a window - it is never on the figure.
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
const FF = process.env.FFMPEG || path.join(os.tmpdir(), 'fftool/node_modules/ffmpeg-static/ffmpeg.exe');
const D = 'exercise-sheets/';
const J = [
  // [id, crop w:h:x:y, paint (in source px, before the crop), seconds start/end]
  ['x360', '760:960:420:0', 'drawbox=x=420:y=50:w=110:h=100:color=0x7d7f80:t=fill,', '717.0 / 714.5'],  // three-quarter front; arm hanging / dumbbell at the hip
  ['x365', '1160:680:600:400', '', '1181.0 / 1183.0'],                                                 // front; dumbbell at the lap / behind the head
  ['x368', '800:860:560:200', '', '1988.25 / 1989.5'],                                                 // side; tabletop / one leg kicked up
  ['x374', '700:1000:700:40', '', '2173.5 / 2175.75'],                                                 // front; standing / bent to the side, arm overhead
  ['x378', '1260:440:540:640', '', '2351.0 / 2328.5'],                                                 // side; lying flat / near knee hugged
];
for (const [id, crop, paint] of J) {
  for (const [f, name] of [['s', 'ref-start'], ['e', 'ref-end']]) {
    execFileSync(FF, ['-v', 'error', '-y', '-i', D + id + '/frames/' + f + '.png', '-vf', paint + 'crop=' + crop + ',format=rgb24', D + id + '/' + name + '.png']);
  }
  execFileSync('node', ['tools/sheets/ref-upscale.mjs', id], { stdio: 'inherit' });
  execFileSync('node', ['tools/sheets/ref-motion.mjs', id], { stdio: 'inherit' });
  console.log(id, crop);
}
