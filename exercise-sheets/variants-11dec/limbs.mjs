// node exercise-sheets/variants-11dec/limbs.mjs - stage A limb count for the first variant batch (11 Dec): one skeleton chain per arm and
//   per leg traced on OUR frame 1 (start-1024.png = start-raw.png at 1024 px, the grid the points were read on; at 2048 the dot filter is too long for Windows). Writes <id>/skel-ours.png.
//   The count is the number of chains that could be traced end to end on a real limb: it must be exactly 2 arms and 2 legs.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const D = 'exercise-sheets/';
const c = (name, s) => name + ':' + s.split(' ').map((p) => p.split(',').map((n) => +n).join(',')).join(' ');
const L = {
  x232: [c('R_arm+', '405,215 405,345 420,455'), c('L_arm-', '540,230 560,350 590,455'), c('R_leg+', '450,440 450,622 415,815'), c('L_leg-', '520,440 510,608 510,800')],
  x233: [c('R_arm+', '400,215 395,340 400,470'), c('L_arm-', '535,230 555,350 572,470'), c('R_leg+', '445,440 430,615 420,810'), c('L_leg-', '515,440 510,600 510,795')],
  x235: [c('R_arm', '406,230 356,345 500,265'), c('L_arm', '616,230 656,345 520,265'), c('R_leg', '456,470 421,635 406,800'), c('L_leg', '566,470 596,635 606,800')],
  x334: [c('L_arm+', '360,360 400,520 440,690'), c('R_arm-', '500,370 495,520 470,700'), c('L_leg+', '470,500 295,550 360,760'), c('R_leg-', '620,520 690,690 695,790')],
  x56: [c('L_arm+', '300,390 410,360 530,330'), c('R_arm-', '310,395 400,365 490,325'), c('L_leg+', '380,590 420,760 490,870'), c('R_leg-', '372,592 410,762 478,872')],
};
const out = {};
for (const [id, chains] of Object.entries(L)) {
  execFileSync('node', ['tools/sheets/skeleton.mjs', D + id + '/start-1024.png', D + id + '/skel-ours.png', ...chains], { encoding: 'utf8' });
  const arms = chains.filter((k) => /_arm/.test(k)).length, legs = chains.filter((k) => /_leg/.test(k)).length;
  out[id] = { arms, legs };
  console.log(id, 'arms', arms, 'legs', legs);
}
fs.writeFileSync(D + 'variants-11dec/limbs.json', JSON.stringify(out, null, 1));
