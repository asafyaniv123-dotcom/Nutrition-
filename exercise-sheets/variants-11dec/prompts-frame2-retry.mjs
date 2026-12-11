// node exercise-sheets/variants-11dec/prompts-frame2-retry.mjs - the three frame-2 retries Asaf approved on 12 Dec (4.5 credits):
//   x235 masked again (nano_banana_3) with a numeric knee target - the first mask kept the feet at 0 px but opened the knees ~34% of the ref;
//   x334 the same mask on flux_3_1_image (nano_banana_3 refused a mask that frees almost the whole picture, twice);
//   x56 a plain edit (gpt_image_2_6, as its first frame 2) - its failure was the elbow range (57%), which no mask fixes.
import fs from 'node:fs';
const D = 'exercise-sheets/';
const put = (id, name, txt) => { fs.writeFileSync(D + id + '/' + name, txt); console.log(id, name, txt.length); };
let p = fs.readFileSync(D + 'x235/prompt-frame2-mask.txt', 'utf8');
p = p.replace('each knee moves outward by about 4% of the figure\'s height, so each knee now sits clearly outside the line of its ankle (in Image 1 it is above it).',
  'each knee moves outward by about 9% of the figure\'s height - far more than a small step: the gap between the two knees becomes about TWICE as wide as in Image 1 and the stretched band between them about twice as long, and each knee sits clearly outside the line of its ankle and outside the width of the shorts (in Image 1 it is above the ankle).');
if (!p.includes('TWICE as wide')) throw new Error('x235 anchor missed');
put('x235', 'prompt-frame2-mask2.txt', p);
put('x334', 'prompt-frame2-flux.txt', fs.readFileSync(D + 'x334/prompt-frame2-mask.txt', 'utf8'));
let q = fs.readFileSync(D + 'x56/prompt-frame2.txt', 'utf8');
q = q.replace('\n\nCAMERA', '\n\nTHE ELBOWS: they finish LOW and far back - each elbow drops to the height of the lower ribs and points down and back past the back of the torso, exactly as in Image 2; the upper arms run down along the sides of the body, not out at chest height. The hands with the handles finish beside the lower chest, close to the ribs.\n\nCAMERA');
if (!q.includes('THE ELBOWS:')) throw new Error('x56 anchor missed');
put('x56', 'prompt-frame2-retry.txt', q);
