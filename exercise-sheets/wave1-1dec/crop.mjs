// node exercise-sheets/wave1-1dec/crop.mjs - crops the references of wave 1 batch 1 (x353-x357, 1 Dec), 0 credits.
//   x353-x356: fitnessprogramer GIFs (360x360; muscleandstrength.com has no page for these four - searched 1 Dec). Frame numbers are the
//   GIF's own, from 0; only frames with no motion ghost are used. The site's logo (top-left, never on the figure) is painted white
//   before cropping. Start and end use the SAME window, so the two crops are at one scale and one place.
//   x357: muscleandstrength.com "Bodyweight Squat Jump" video (masgrab, 250 ms), frames 030 (bottom of the squat) and 034 (peak of the jump).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const D = 'exercise-sheets/';
const LOGO = 'drawbox=x=0:y=0:w=104:h=42:color=white:t=fill,';
const J = [
  // [id, name, source, crop w:h:x:y, logo?]
  ['x353', 'ref-start', 'x353/frames/f01.png', '190:345:90:8', 1],   // GIF frame 0: feet together, arms down
  ['x353', 'ref-end', 'x353/frames/f07.png', '190:345:90:8', 1],     // GIF frame 6: feet wide, arms overhead
  ['x354', 'ref-start', 'x354/frames/f01.png', '180:350:90:5', 1],   // frame 0: near (right) knee up, the left leg standing
  ['x354', 'ref-end', 'x354/frames/f07.png', '180:350:90:5', 1],     // frame 6: far (left) knee up, the right leg standing
  ['x355', 'ref-start', 'x355/frames/f01.png', '170:350:95:5', 1],   // frame 0: right heel to the seat
  ['x355', 'ref-end', 'x355/frames/f07.png', '170:350:95:5', 1],     // frame 6: left heel to the seat
  ['x356', 'ref-start', 'x356/frames/f01.png', '360:345:0:10', 1],   // frame 0: landed on the right side
  ['x356', 'ref-mid', 'x356/frames/f07.png', '360:345:0:10', 1],     // frame 6: passing the middle, both feet wide
  ['x356', 'ref-end', 'x356/frames/f13.png', '360:345:0:10', 1],     // frame 12: landed on the left side
  ['x357', 'ref-start', 'x357/ref-mas-030.jpg', '420:580:380:40', 0], // bottom of the squat, arms forward
  ['x357', 'ref-end', 'x357/ref-mas-034.jpg', '420:580:380:40', 0],   // top of the jump, feet off the floor, arms back
];
for (const [id, name, src, crop, logo] of J) {
  execFileSync(FF, ['-v', 'error', '-y', '-i', D + src, '-vf', (logo ? LOGO : '') + 'crop=' + crop + ',format=rgb24', D + id + '/' + name + '.png']);
  console.log(id + '/' + name + '.png', crop);
}
