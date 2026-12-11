// node exercise-sheets/variants-11dec/masks-frame2.mjs - frame 2 by MASKED edit (Asaf, 12 Dec: "יש לך אישור לנסות מסכה על 4 הכישלונות").
//   The four frame-2 failures of batch 1 drifted where nothing should move (x233 got shorter, x235's shins shrank, x334 got smaller) or
//   stopped short (x56's elbows). A masked edit may change only the white part of the mask; the black part is copied back from frame 1
//   afterwards (composite), so it cannot drift by a pixel. Writes per exercise, 2048 px:
//     <id>/mask-edit.png    white = may change, black = frame 1 kept (sent to the model)
//     <id>/mask-base.png    the image the model edits = frame 1 (x334: frame 1 scaled 0.86 about its feet, so a standing figure fits -
//                           the x335 precedent rescales frame 1 too; the new edges are smeared backdrop and lie inside the white part)
//     <id>/mask-preview.jpg the white part tinted red over the base, to look at before any credit
//     <id>/prompt-frame2-mask.txt  the frame-2 prompt that passed ref-gate, plus the MASK paragraph and the exercise's fix
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const D = 'exercise-sheets/';
const ff = (...a) => execFileSync(FF, ['-v', 'error', '-y', ...a]);
// boxes are [x0,y0,x1,y1] in 2048 px of the base image
const EX = {
  x233: { white: [[620, 270, 1320, 1160], [760, 1160, 860, 1590], [1100, 1160, 1200, 1590]],
    fix: 'The figure does not get shorter: the sneakers, the legs and the shorts are in the black part of the mask and stay exactly as Image 1; only the shoulders, the arms, the handles and the band strands move.' },
  x235: { white: [[520, 760, 1520, 1575]],
    fix: 'Both sneakers are in the black part of the mask and stay exactly on the same spots: the knees open outward and the shins become longer and slanted to reach the same sneakers - the feet do not rise. The upper body and the clasped hands stay exactly as Image 1.' },
  x334: { scale: 0.86, about: [1000, 1720], black: [[500, 1480, 800, 1630], [1260, 1540, 1470, 1730]],
    fix: 'Both sneakers are in the black part of the mask and stay exactly as Image 1, so the figure keeps exactly the scale of Image 1: standing up it is TALLER in the picture than when bent, its head ending a small margin below the top edge. The kettlebell rises with the straight arms and hangs between the thighs.' },
  x56: { black: [[930, 1700, 1180, 1820]],
    fix: 'The heels are in the black part of the mask and stay exactly as Image 1; the body pivots around them as one straight plank. The elbows drop and pull back LOW beside the lower ribs, exactly as in Image 2 - not out at chest height - and the hands finish beside the lower chest.' },
};
const rectExpr = (bs) => bs.map(([a, b, c, d]) => `between(X,${a},${c})*between(Y,${b},${d})`).join('+');
for (const [id, e] of Object.entries(EX)) {
  const dir = D + id + '/';
  let base = dir + 'start.png', boxes = e.white || e.black;
  if (e.scale) {
    const s = e.scale, W = Math.round(2048 * s), ox = Math.round(e.about[0] * (1 - s)), oy = Math.round(e.about[1] * (1 - s));
    ff('-i', base, '-vf', `scale=${W}:${W}:flags=lanczos,pad=2048:2048:${ox}:${oy},fillborders=left=${ox}:right=${2048 - W - ox}:top=${oy}:bottom=${2048 - W - oy}:mode=smear`, dir + 'mask-base.png');
    boxes = boxes.map(([a, b, c, d]) => [ox + a * s, oy + b * s, ox + c * s, oy + d * s].map(Math.round));
    base = dir + 'mask-base.png';
  } else fs.copyFileSync(base, dir + 'mask-base.png');
  const v = e.white ? `255*gt(${rectExpr(boxes)},0)` : `255*(1-gt(${rectExpr(boxes)},0))`;
  ff('-f', 'lavfi', '-i', 'color=black:s=2048x2048', '-frames:v', '1', '-vf', `format=gray,geq=lum='${v}'`, dir + 'mask-edit.png');
  ff('-i', dir + 'mask-base.png', '-i', dir + 'mask-edit.png', '-filter_complex',
    '[1]format=gray,scale=1024:1024,colorchannelmixer=rr=0.5:gg=0:bb=0[m];[0]scale=1024:1024[b];[b][m]blend=all_mode=addition', '-q:v', '3', dir + 'mask-preview.jpg');
  const p = fs.readFileSync(dir + 'prompt-frame2.txt', 'utf8').replace(/^<<<[^>]+>>>\s*/, '')
    .replace('\n\nCAMERA', `\n\nMASK: Image 1 comes with a mask. Only the WHITE part of the mask may change; everything in the BLACK part stays exactly as Image 1, pixel for pixel, and whatever is drawn in the white part joins it seamlessly. ${e.fix}\n\nCAMERA`);
  fs.writeFileSync(dir + 'prompt-frame2-mask.txt', p);
  e.boxes = boxes;
  console.log(id, e.white ? 'white' : 'black', JSON.stringify(boxes));
}
