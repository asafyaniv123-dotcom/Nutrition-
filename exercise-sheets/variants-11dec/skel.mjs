// node exercise-sheets/variants-11dec/skel.mjs - stage A step 4 for the first variant batch (x232 x233 x235 x334 x56), 0 credits: a
//   skeleton on both poses of each reference. Joints were read off grid sheets of the 1024 crops shown at half size, the start on the
//   left and the end offset by 520 px, so every point is written as READ (display px) and converted here (x2, minus the offset).
//   L = the figure's left (cyan), R = its right (pink), + nearer the camera, - farther. Writes <id>/skel-start.png, skel-end.png and
//   the angles into <id>/skel.txt.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const F = 0.5, D = 'exercise-sheets/';
const pt = (s, off) => s.split(' ').map((p) => p.split(',').map(Number)).map(([x, y]) => Math.round((x - off) / F) + ',' + Math.round(y / F)).join(' ');
const nm = (k) => { const [s, j] = k.split(':'); if (s === 'torso') return 'torso'; if (s === 'strap') return 'strap'; return s[0] + '_' + (/hip/.test(j) ? 'leg' : 'arm') + (s[1] || ''); };
const ch = (off, o) => Object.entries(o).map(([k, v]) => nm(k) + ':' + pt(v, off));
const P = {
  x232: { // front three-quarter, turned to the image's right: the figure's right side (image left) is nearer
    start: ch(0, { 'R+:shoulder elbow wrist': '68,105 70,185 80,255', 'L-:shoulder elbow wrist': '150,100 160,180 178,250',
      'R+:hip knee ankle': '95,240 100,340 80,470', 'L-:hip knee ankle': '140,240 150,330 160,450', 'torso:hip shoulder': '118,238 110,100' }),
    end: ch(520, { 'R+:shoulder elbow wrist': '600,105 590,170 625,115', 'L-:shoulder elbow wrist': '670,100 680,170 705,115',
      'R+:hip knee ankle': '612,245 620,340 598,470', 'L-:hip knee ankle': '655,245 670,335 690,455', 'torso:hip shoulder': '635,240 630,100' }),
  },
  x233: { // front three-quarter, turned slightly to the image's right
    start: ch(0, { 'R+:shoulder elbow wrist': '30,95 28,180 42,265', 'L-:shoulder elbow wrist': '120,95 128,180 138,260',
      'R+:hip knee ankle': '60,235 65,350 60,465', 'L-:hip knee ankle': '105,235 110,345 110,460', 'torso:hip shoulder': '82,235 75,95' }),
    end: ch(520, { 'R+:shoulder elbow wrist': '555,80 548,170 560,248', 'L-:shoulder elbow wrist': '640,80 650,165 660,240',
      'R+:hip knee ankle': '580,235 585,345 580,470', 'L-:hip knee ankle': '625,235 630,345 635,465', 'torso:hip shoulder': '602,235 600,82' }),
  },
  x235: { // straight front view; both sides at one depth
    start: ch(0, { 'R:hip knee ankle': '65,255 65,340 60,455', 'L:hip knee ankle': '135,255 145,340 150,455',
      'R:shoulder elbow wrist': '55,105 40,185 100,160', 'L:shoulder elbow wrist': '150,105 180,185 125,160', 'torso:hip shoulder': '100,250 100,100' }),
    end: ch(520, { 'R:hip knee ankle': '575,255 558,335 575,465', 'L:hip knee ankle': '655,255 685,335 665,460',
      'R:shoulder elbow wrist': '565,105 550,185 610,160', 'L:shoulder elbow wrist': '665,105 690,185 635,160', 'torso:hip shoulder': '615,250 615,100' }),
  },
  x334: { // START: front three-quarter, facing the image's left (the figure's left side nearer); END: straight front view
    start: ch(0, { 'L+:hip knee ankle': '150,320 190,335 185,490', 'R-:hip knee ankle': '90,320 35,345 55,455',
      'R-:shoulder elbow wrist': '70,225 70,330 85,410', 'L+:shoulder elbow wrist': '135,230 110,330 100,410', 'torso:hip shoulder': '120,320 95,225' }),
    end: ch(520, { 'R:hip knee ankle': '610,245 600,340 575,450', 'L:hip knee ankle': '670,245 690,345 705,480',
      'R:shoulder elbow wrist': '605,100 600,180 625,255', 'L:shoulder elbow wrist': '690,100 690,175 640,255', 'torso:hip shoulder': '640,245 645,95' }),
  },
  x56: { // side view, facing the image's right: the figure's left side is toward the camera
    start: ch(0, { 'L+:shoulder elbow wrist': '75,210 130,185 175,165', 'L+:hip knee ankle': '115,320 150,400 195,490',
      'torso:hip shoulder': '115,320 70,210', 'strap:handle anchor': '180,160 350,0' }),
    end: ch(520, { 'L+:shoulder elbow wrist': '620,190 600,240 650,190', 'L+:hip knee ankle': '640,300 650,400 680,485',
      'torso:hip shoulder': '640,300 625,185', 'strap:handle anchor': '665,185 820,45' }),
  },
};
for (const [id, poses] of Object.entries(P)) {
  let txt = '';
  for (const [pose, chains] of Object.entries(poses)) {
    const out = execFileSync('node', ['tools/sheets/skeleton.mjs', D + id + '/ref-' + pose + '-1024.png', D + id + '/skel-' + pose + '.png', ...chains], { encoding: 'utf8' });
    txt += '== ' + pose + '\n' + out;
  }
  fs.writeFileSync(D + id + '/skel.txt', txt);
  console.log(id + '\n' + txt);
}
