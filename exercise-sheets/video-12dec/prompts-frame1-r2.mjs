// node exercise-sheets/video-12dec/prompts-frame1-r2.mjs - frame 1, second try, for all five, against the references re-cut at the
//   seconds of spec-batch1.md (crop-spec.mjs, 12 Dec). Each takes prompt-frame1.txt and changes only what the new reference and the
//   spec say differently, writing <id>/prompt-frame1-r2.txt. Asaf's authority: up to 2 credits a frame including one retry.
//   x374: the new start (1:42) stands wider, toes out, arms loose and a little away (frame 1 v1 missed parity by 0.001 on a wrist).
//   x365: shot C - the camera is higher and closer, the feet come toward it and sit LOWER in the picture than the seat (v1: 0.13 off).
//   x360: shot B - a high front diagonal; the stance stays LONG (the spec: "long staggered stance", back leg straight on the toes).
//   x368: shot C - a high table, the torso sloping only 15-20 degrees, the seat almost at knee height, the head looking forward.
//   x378: 39:12 for the legs, body and camera (legs straight and a little apart, camera a little above the mat); arms by the sides.
import fs from 'node:fs';
const D = 'exercise-sheets/';
const R = {
  x374: [
    [/standing tall, the feet a little wider than the shorts, flat on the floor, the toes pointing forward, the legs straight\. Both arms straight and relaxed, hanging down beside the body, the hands a hand's width away from the thighs\./,
      'standing tall, the feet clearly wider than the shoulders, flat on the floor, the toes turned slightly outward, the legs straight. Both arms loose and relaxed, hanging down and angled a little away from the body, the hands about a forearm\'s length away from the thighs, the fingers relaxed.'],
    [/AVOID: /, 'AVOID: feet together, narrow stance, arms pressed to the body, '],
  ],
  x365: [
    [/CAMERA - exactly as Image 2: [^\n]*/, 'CAMERA - exactly as Image 2: a front view from a little ABOVE the seated chest, looking down slightly, close; the spread legs come forward toward the camera, so both feet sit LOWER in the picture than the seat, at the bottom corners of the frame. The whole figure, both feet and the dumbbell in the frame with margin all around; the figure fills most of the picture width.'],
    [/Both legs fully straight and spread wide in a straddle, about 120 degrees apart, the heels on the floor, the toes pointing up\./, 'Both legs fully straight and spread very wide in a straddle, about 120 degrees apart, running forward and outward toward the lower corners of the picture, the heels on the floor, the toes pointing up and slightly out.'],
    [/AVOID: /, 'AVOID: camera at floor height, feet level with the seat, legs straight out to the sides in one horizontal line, '],
  ],
  x360: [
    [/CAMERA - exactly as Image 2: [^\n]*/, 'CAMERA - exactly as Image 2: a front three-quarter view from HIGH above and close, looking DOWN at the figure at about 35 degrees; the figure faces the camera at about 45 degrees, its chest and face turned toward the camera, bent forward toward the RIGHT of the picture. The whole figure, both feet and both dumbbells in the frame with margin all around.'],
    [/both feet flat on the floor\. The torso bent forward almost level with the floor, about 20 degrees above horizontal/, 'the front foot flat on the floor, the back foot on the ball of the foot, its heel lifted. The torso bent forward, about 25 degrees above horizontal'],
    [/The left arm straight, its palm pressing down/, 'The left arm straight and vertical, the hand directly under the left shoulder in front of the front foot, its palm pressing down'],
    [/SUPPORT: both soles flat on the floor;/, 'SUPPORT: the front sole flat on the floor, the back foot on its ball;'],
    [/AVOID: /, 'AVOID: side view, camera at waist height, arm reaching forward to the dumbbell, '],
  ],
  x368: [
    [/The torso and the thighs in one straight line, nearly level, the chest facing up\./, 'A HIGH table: the seat lifted almost to the height of the knees; the torso slopes gently down from the shoulders to the seat, only about 15 to 20 degrees, the chest facing up.'],
    [/The head in line with the torso, looking up and slightly forward\./, 'The head upright, in line with the torso, looking FORWARD toward the knees and slightly up - NOT tipped back, NOT looking at the ceiling.'],
    [/AVOID: /, 'AVOID: head tipped back, looking at the ceiling, seat sagging low, '],
  ],
  x378: [
    [/CAMERA - exactly as Image 2: [^\n]*/, 'CAMERA - exactly as Image 2: a side view from a little ABOVE floor height, looking down a little, the head on the LEFT of the picture and the feet on the RIGHT; the whole figure in the frame with margin all around, the figure filling most of the picture width.'],
    [/Both legs fully straight and together on the floor, the toes pointing up\./, 'Both legs fully straight on the floor, a little apart (about the width of the body), the feet falling slightly outward: the far foot slightly higher in the picture than the near foot. Normal adult proportions: from the waist to the heels the legs are as long as from the waist to the top of the head.'],
    [/AVOID: /, 'AVOID: short legs, long torso, legs pressed together, camera at floor level, '],
  ],
};
for (const [id, subs] of Object.entries(R)) {
  let t = fs.readFileSync(D + id + '/prompt-frame1.txt', 'utf8');
  for (const [re, s] of subs) { if (!re.test(t)) throw new Error(id + ': anchor not found ' + re); t = t.replace(re, s); }
  fs.writeFileSync(D + id + '/prompt-frame1-r2.txt', t);
  console.log(id);
}
