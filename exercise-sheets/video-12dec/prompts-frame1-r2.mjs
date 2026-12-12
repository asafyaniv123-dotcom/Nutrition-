// node exercise-sheets/video-12dec/prompts-frame1-r2.mjs - frame 1, second try, for the three that failed pose-parity (12 Dec,
//   video-12dec/parity-hand.json). SKILL ג.0א: a failed start frame is generated again (one credit), never patched and built on.
//   Each takes prompt-frame1.txt and changes only the sentence the measurement blamed, writing <id>/prompt-frame1-r2.txt.
import fs from 'node:fs';
const D = 'exercise-sheets/';
const R = {
  x360: [
    [/CAMERA - exactly as Image 2: [^\n]*/, 'CAMERA - exactly as Image 2: a front three-quarter view from HIGH above, looking DOWN at the figure at about 35 degrees; the figure faces the camera at about 45 degrees, its chest and face turned toward the camera, bent forward toward the RIGHT of the picture. The figure fills a frame about as tall as it is wide; the whole figure, both feet and both dumbbells in the frame with margin all around.'],
    [/POSE - exactly as Image 2 \(the bottom of the row\): a long, wide staggered stance/, 'POSE - exactly as Image 2 (the bottom of the row): a staggered stance - the back foot about one thigh-length behind and to the side of the front foot, NOT a long lunge'],
    [/The left arm straight, its palm pressing down/, 'The left arm straight and vertical, the hand directly under the left shoulder, its palm pressing down'],
    [/AVOID: /, 'AVOID: side view, camera at waist height, long lunge stance, arm reaching forward to the dumbbell, '],
  ],
  x368: [
    [/The torso and the thighs in one straight line, nearly level, the chest facing up\./, 'The torso slopes DOWN from the shoulders to the seat at about 35 degrees, the seat clearly LOWER than the knees, the chest facing up and forward; the thighs rise from the seat to the knees.'],
    [/The head in line with the torso, looking up and slightly forward\./, 'The head upright on the neck, the chin level, looking straight FORWARD toward the knees - NOT tipped back, NOT looking at the ceiling.'],
    [/AVOID: /, 'AVOID: head tipped back, looking at the ceiling, level flat torso, seat as high as the knees, '],
  ],
  x378: [
    [/CAMERA - exactly as Image 2: [^\n]*/, 'CAMERA - exactly as Image 2: a side view from slightly ABOVE floor height, looking down a little, the head on the LEFT of the picture and the feet on the RIGHT; the whole figure in the frame with margin all around, the figure filling most of the picture width.'],
    [/Both legs fully straight and together on the floor, the toes pointing up\./, 'Both legs fully straight on the floor, a little apart: the far foot slightly higher in the picture than the near foot, the toes pointing up. Normal adult proportions: from the waist to the heels the legs are as long as from the waist to the top of the head.'],
    [/AVOID: /, 'AVOID: short legs, long torso, legs pressed together, camera at floor level, '],
  ],
};
for (const [id, subs] of Object.entries(R)) {
  let t = fs.readFileSync(D + id + '/prompt-frame1.txt', 'utf8');
  for (const [re, s] of subs) { if (!re.test(t)) throw new Error(id + ': anchor not found ' + re); t = t.replace(re, s); }
  fs.writeFileSync(D + id + '/prompt-frame1-r2.txt', t);
  console.log(id);
}
