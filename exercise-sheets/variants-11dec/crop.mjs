// node exercise-sheets/variants-11dec/crop.mjs - crops the references of the first variant batch (11 Dec, 0 credits): x232 x233 x235 x334 x56.
//   x232: fitnessprogramer GIF "Band Biceps Curl" (360x360), frames 0 (arms down) and 6 (top of the curl) - the only frames with no
//   motion ghost; the logo (top-left, off the figure) is painted white first. The rest: liftmanual.com pictures (1200x630, start on the
//   left, end on the right). Start and end of each use ONE window size, so both crops are at one scale. Writes <id>/ref-start.png,
//   ref-end.png; run ref-upscale.mjs and ref-motion.mjs after.
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const D = 'exercise-sheets/';
const LOGO = 'drawbox=x=0:y=0:w=110:h=42:color=white:t=fill,';
const J = [
  // [id, name, source, crop w:h:x:y, logo?]
  ['x232', 'ref-start', 'x232/frames/f01.png', '170:345:95:10', 1], // band under both feet, arms straight down, palms forward
  ['x232', 'ref-end', 'x232/frames/f07.png', '170:345:95:10', 1],   // both elbows fully bent, hands at the shoulders
  ['x233', 'ref-start', 'x233/ref-source.jpg', '205:615:400:8', 0],  // liftmanual band-shrug: shoulders down
  ['x233', 'ref-end', 'x233/ref-source.jpg', '205:615:605:8', 0],    // shoulders up to the ears
  ['x235', 'ref-start', 'x235/ref-source.jpg', '240:600:228:20', 0], // liftmanual resistance-band-standing-hip-abduction: half squat, knees in line
  ['x235', 'ref-end', 'x235/ref-source.jpg', '240:600:722:20', 0],   // knees pushed out against the band
  ['x334', 'ref-start', 'x334/ref-source.jpg', '260:580:228:25', 0], // liftmanual kettlebell-sumo-deadlift: bottom, three-quarter view
  ['x334', 'ref-end', 'x334/ref-source.jpg', '260:580:708:25', 0],   // standing tall - FRONT view (the camera turns between the two)
  ['x56', 'ref-start', 'x56/ref-source.jpg', '470:630:118:0', 0],    // liftmanual suspender-row: leaning back, arms straight
  ['x56', 'ref-end', 'x56/ref-source.jpg', '470:630:650:0', 0],      // chest up to the handles, body upright
];
for (const [id, name, src, crop, logo] of J) {
  execFileSync(FF, ['-v', 'error', '-y', '-i', D + src, '-vf', (logo ? LOGO : '') + 'crop=' + crop + ',format=rgb24', D + id + '/' + name + '.png']);
  console.log(id + '/' + name + '.png', crop);
}
