// node exercise-sheets/wave1-1dec/skel.mjs - stage A step 4: a skeleton on both poses of each reference (x353-x357), 0 credits.
//   Joints were read off grid sheets of the 1024 crops shown at 1400 px for two crops side by side (factor 0.68359), so every point
//   below is written as it was READ (display px, the end crop offset by 700) and converted here. L = the figure's left (cyan),
//   R = its right (pink), + nearer the camera, - farther. Writes <id>/skel-start.png, skel-end.png (and skel-mid.png for x356) and
//   prints the angles into <id>/skel.txt.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const F = 0.68359, D = 'exercise-sheets/';
const pt = (s, off) => s.split(' ').map((p) => p.split(',').map(Number)).map(([x, y]) => Math.round((x - off) / F) + ',' + Math.round(y / F)).join(' ');
// 'R+:hip knee ankle' -> chain 'R_leg+' (skeleton.mjs colours by the first letter and draws by the last character)
const nm = (k) => { const [s, j] = k.split(':'); if (s === 'torso') return 'torso'; return s[0] + '_' + (/hip/.test(j) ? 'leg' : 'arm') + (s[1] || ''); };
const ch = (off, o) => Object.entries(o).map(([k, v]) => nm(k) + ':' + pt(v, off));
const P = {
  x353: { // front view, both shoulders and both legs equal in depth
    start: ch(0, { 'R:shoulder elbow wrist': '122,250 108,350 100,430', 'L:shoulder elbow wrist': '240,250 255,350 265,430',
      'R:hip knee ankle': '155,400 160,530 160,650', 'L:hip knee ankle': '205,400 205,530 205,650', 'torso:hip shoulder': '180,400 180,250' }),
    end: ch(700, { 'R:shoulder elbow wrist': '835,210 820,135 840,60', 'L:shoulder elbow wrist': '930,210 945,135 920,60',
      'R:hip knee ankle': '855,405 790,530 735,660', 'L:hip knee ankle': '905,405 965,530 1025,660', 'torso:hip shoulder': '880,405 880,210' }),
  },
  x354: { // side view from the figure's right, facing right
    start: ch(0, { 'R+:hip knee ankle': '110,320 240,285 205,470', 'L-:hip knee ankle': '110,330 135,470 140,640',
      'R+:shoulder elbow wrist': '125,140 120,240 240,255', 'torso:hip shoulder': '110,325 125,140' }),
    end: ch(700, { 'L-:hip knee ankle': '820,320 965,285 930,450', 'R+:hip knee ankle': '815,330 825,480 830,640',
      'R+:shoulder elbow wrist': '825,140 820,240 940,255', 'torso:hip shoulder': '815,325 825,140' }),
  },
  x355: { // front three-quarter, facing right: the right side is nearer
    start: ch(0, { 'R+:hip knee ankle': '150,330 190,470 95,380', 'L-:hip knee ankle': '215,330 205,490 205,640',
      'R+:shoulder elbow wrist': '110,150 90,250 100,330', 'L-:shoulder elbow wrist': '215,150 250,250 265,175', 'torso:hip shoulder': '180,330 165,150' }),
    end: ch(700, { 'R+:hip knee ankle': '850,330 860,490 870,640', 'L-:hip knee ankle': '920,330 930,480 800,380',
      'R+:shoulder elbow wrist': '830,150 830,240 945,175', 'L-:shoulder elbow wrist': '900,150 935,270 960,335', 'torso:hip shoulder': '880,330 870,150' }),
  },
  x357: { // front three-quarter from the figure's right, facing right
    start: ch(0, { 'R+:hip knee ankle': '150,520 275,520 195,630', 'L-:hip knee ankle': '165,515 290,505 240,610',
      'R+:shoulder elbow wrist': '270,440 330,470 380,465', 'torso:hip shoulder': '150,520 270,440' }),
    end: ch(700, { 'R+:hip knee ankle': '905,330 900,450 900,555', 'L-:hip knee ankle': '920,330 945,445 935,540',
      'R+:shoulder elbow wrist': '885,150 810,195 760,230', 'torso:hip shoulder': '905,330 900,150' }),
  },
  x356: { // front view from above; landing on the LEFT leg on the image's right, the right leg swept behind it
    start: ch(0, { 'L+:hip knee ankle': '560,400 590,500 620,590', 'R-:hip knee ankle': '530,410 570,455 650,480',
      'R:shoulder elbow wrist': '440,320 480,420 575,315', 'L:shoulder elbow wrist': '540,230 575,220 600,260', 'torso:hip shoulder': '545,405 490,275' }),
    mid: ch(700, { 'R:hip knee ankle': '1030,320 990,370 1020,540', 'L:hip knee ankle': '1100,330 1200,440 1320,595',
      'R:shoulder elbow wrist': '1000,160 965,230 1040,280', 'L:shoulder elbow wrist': '1180,160 1225,240 1120,285', 'torso:hip shoulder': '1080,330 1090,160' }),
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
