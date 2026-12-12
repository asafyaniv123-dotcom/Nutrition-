// node exercise-sheets/video-12dec/prompts-frame1-r3.mjs - the third frame-1 prompts for x360, x368, x365 (12 Dec, the protocol's 6.4:
//   one more credit each). Built from each prompt-frame1-r2.txt with the protocol's rule 2 (every limb named twice: near/far AND the
//   figure's anatomical right/left) and the second try's measured misses written as targets:
//   x360 - r2 too stretched sideways (back ankle 0.13, support hand 0.12 of the height): a shorter stance, the support hand in front of the front toes.
//   x368 - r2 seat too high, table flat (knees 0.10, wrists 0.11): the seat a little below the knees, shoulders clearly higher, feet nearer the seat.
//   x365 - r2 the dumbbell at the knees and the torso tall (hands 0.10, head 0.15): the dumbbell above the waist in front of the navel.
//   Writes <id>/prompt-frame1-r3.txt; run ref-gate on each before sending.
import fs from 'node:fs';
const D = 'exercise-sheets/';
const R = {
  x360: [
    [/DEPTH ORDER - read from Image 2:[\s\S]*?Nothing crosses behind the body\./,
      'DEPTH ORDER - read from Image 2: the figure\'s LEFT leg (NEARER the camera) is forward, its foot on the RIGHT of the picture right beside the upright dumbbell; the figure\'s RIGHT leg (FARTHER from the camera) reaches back toward the LEFT of the picture, behind. The figure\'s LEFT arm (NEARER the camera, on the RIGHT of the picture) goes straight down to the top of the upright dumbbell. The figure\'s RIGHT arm (FARTHER from the camera) hangs straight down between the two legs, holding the second dumbbell low, next to the front (left) foot. Nothing crosses behind the body.'],
    [/POSE - exactly as Image 2 \(the bottom of the row\):[\s\S]*?looking down at the floor\./,
      'POSE - exactly as Image 2 (the bottom of the row): a staggered stance that is COMPACT, not stretched sideways - the back (RIGHT, farther) foot only about one and a half foot-lengths behind the front (LEFT, nearer) heel, both feet close together across the picture. The front (LEFT, nearer) knee bent a little, about 160 degrees; the back (RIGHT, farther) leg straight, its foot on the ball of the foot with the heel lifted; the front (LEFT) foot flat on the floor. The torso bent forward, about 25 degrees above horizontal, the back flat. The LEFT arm (nearer) straight and vertical, the LEFT hand directly under the LEFT shoulder, just in front of the front (LEFT) toes, its palm pressing down on the top end of the upright dumbbell - the hand is NOT out to the side and NOT far forward. The RIGHT arm (farther) fully straight, hanging vertically, the RIGHT hand closed around the handle of the second dumbbell a little above the floor, beside the inside of the front (LEFT) foot. The head in line with the back, looking down at the floor.'],
    [/AVOID: /, 'AVOID: long lunge, back foot far behind, feet far apart, wide stance, support hand out to the side, support hand far in front, '],
  ],
  x368: [
    [/DEPTH ORDER - read from Image 2:[\s\S]*?Nothing crosses the midline\./,
      'DEPTH ORDER - read from Image 2: the figure\'s RIGHT side is toward the camera: the RIGHT arm (NEARER the camera) and the RIGHT leg (NEARER the camera) in front; the LEFT arm (FARTHER from the camera) and the LEFT leg (FARTHER from the camera) directly behind them, parallel and almost hidden. Nothing crosses the midline.'],
    [/POSE - exactly as Image 2 \(the start\):[\s\S]*?NOT looking at the ceiling\./,
      'POSE - exactly as Image 2 (the start): a reverse tabletop - both hands, the RIGHT (nearer) and the LEFT (farther), flat on the floor under the shoulders, the fingers pointing toward the feet, both arms straight and vertical. The shoulders are clearly HIGHER than the seat: the torso slopes down from the shoulders to the seat at about 20 degrees, and the seat is lifted but sits a little BELOW the height of the knees - a hand\'s width lower, not level with them. Both knees, the RIGHT (nearer) and the LEFT (farther), bent to about 90 degrees; both feet flat on the floor, a little nearer the seat, the shins leaning slightly forward over the toes. The head upright, in line with the torso, looking FORWARD toward the knees and slightly up - NOT tipped back, NOT looking at the ceiling.'],
    [/AVOID: /, 'AVOID: flat table, seat level with the knees, seat higher than the shoulders, feet far from the seat, '],
  ],
  x365: [
    [/DEPTH ORDER - read from Image 2:[\s\S]*?both hands on its two heads\./,
      'DEPTH ORDER - read from Image 2: the figure\'s RIGHT leg (on the LEFT of the picture) and LEFT leg (on the RIGHT of the picture) at the same depth, spread wide; the RIGHT arm (on the LEFT of the picture) and the LEFT arm (on the RIGHT of the picture) in front of the torso; the dumbbell lies across in front of the belly ABOVE THE WAIST, nearest the camera, the RIGHT hand on its left-of-picture head and the LEFT hand on its right-of-picture head.'],
    [/Both elbows bent and close to the sides of the ribs, both hands holding the one dumbbell horizontally in front of the lower belly\./,
      'Both elbows, the RIGHT and the LEFT, bent sharply and close to the sides of the ribs, the forearms rising from the elbows, both hands holding the one dumbbell horizontally in front of the navel and the lower ribs - ABOVE the waistband, well above the lap, NOT down between the thighs, NOT at the knees.'],
    [/CAMERA - exactly as Image 2:[\s\S]*?most of the picture width\./,
      'CAMERA - exactly as Image 2: a front view at the height of the seated chest or a little above it, close; the spread legs come forward toward the camera, so both feet sit LOWER in the picture than the seat, at the bottom corners of the frame. The whole figure, both feet and the dumbbell in the frame with margin all around; the figure fills most of the picture width. The seated torso looks short and compact from this height, the head not far above the shoulders of the frame\'s upper third.'],
    [/AVOID: /, 'AVOID: dumbbell in the lap, dumbbell at the knees, dumbbell below the waist, arms hanging straight down, tall stretched torso, '],
  ],
};
for (const [id, reps] of Object.entries(R)) {
  let t = fs.readFileSync(D + id + '/prompt-frame1-r2.txt', 'utf8');
  for (const [re, s] of reps) { if (!re.test(t)) throw new Error(id + ': anchor missing ' + re); t = t.replace(re, s); }
  fs.writeFileSync(D + id + '/prompt-frame1-r3.txt', t);
  console.log(id, t.length);
}
