// node exercise-sheets/video-12dec/prompts-frame1.mjs - writes <id>/prompt-frame1.txt for the video batch 1 (x360 x365 x368 x374 x378),
//   refs approved by Asaf on 12 Dec ("הכל מאושר להתחלה לעבודה"). Image 1 = the profile's anchor (amber: CANONICAL-x106; stretch, st:1 -
//   x374 and x378: CANONICAL-STRETCH-x267), Image 2 = ref-start-1024.png. The reference is a woman filmed against a grey wall on a mat:
//   no wall, no plant, no mat, no second dumbbell beyond what the pose uses. x378 starts with the arms beside the body (his yes to the
//   proposal on review-refs.html), not behind the head as in the video - the one place the prompt departs from Image 2, said in words.
//   Run ref-gate on each after.
import fs from 'node:fs';
const D = 'exercise-sheets/';
const IGNORE = "Ignore the person's skin, hair, sports top and leggings, the grey wall, the plant, the exercise mat and anything lying on the floor that the pose does not use. The person in Image 2 is a woman - draw the same mannequin man as Image 1, in exactly her pose.";
const amberHead = (what) => `<<<ce70bd4e-e33c-416c-97cd-3d9f7c02a603>>> A 3D fitness app illustration of a translucent amber mannequin, a man, ${what}.

Image 1 is ONLY a style reference: it only replaces the person with our mannequin - the translucent amber material, the transparent shorts, the mannequin head, the sneakers, the dark brown studio and glossy floor, the light. It must not change a single degree of the pose, the head angle or the camera.

Image 2 is the ONLY authority on the pose, the camera angle and the equipment. Copy Image 2 exactly. ${IGNORE} Invent nothing: nothing that is not in Image 2 may appear - no exercise mat, no yoga mat, no bench, no wall. The figure is directly on the plain glossy studio floor.`;
const amberFigure = (glow) => `FIGURE: transparent amber mid-thigh athletic shorts with one straight waistband, exactly as in the CANONICAL-x106 anchor image (Image 1). Canonical mannequin head exactly as Image 1: bald, soft sculpted planes, no human detail. A short natural neck, the head close to the shoulders. Crisp 3D sneakers, each with ONE single solid contiguous sole. Smooth, even body surface. ${glow} lit noticeably brighter from inside - a warm brighter amber light, clearly visible but soft-edged, the same amber as the body, not yellow, not white; everything else is the plain translucent amber material. Clean seamless dark brown ambient background - no walls, no columns, no structures of any kind. Dark glossy reflective floor with an amber reflection only.`;
const amberAvoid = (extra) => `AVOID: ${extra}, exercise mat, yoga mat, wall, plant, three arms, extra arm, extra hand, extra leg, extra limb, mutated limbs, blocky segmented muscles, changed camera angle, mirrored image, flipped orientation, background walls, background structures, white background, female figure, female anatomy, high-cut underwear, speedo briefs, bikini lines, dark waist seams, female bottom cut, opaque human skin, fabric shorts, black shorts, dark clothing, leggings, sports bra, double sole, split sole, detached sole, floating sole layer, barefoot, detailed human facial features, eyes, lips texture, ear lobes, featureless smooth sphere head, head distortion, long neck, distorted body, text, watermark, logo, lettering.`;
const tealHead = (what) => `<<<ce70bd4e-e33c-416c-97cd-3d9f7c02a603>>> A 3D fitness app illustration of a translucent soft teal-cyan mannequin, a man, ${what}.

Image 1 is ONLY a style reference: it only replaces the person with our mannequin - the translucent soft teal-cyan material, the shorts, the mannequin head, the sneakers, the dark brown studio and glossy floor, the light. It must not change a single degree of the pose, the head angle or the camera.

Image 2 is the ONLY authority on the pose and the camera angle. Copy Image 2 exactly. ${IGNORE} Invent nothing: nothing that is not in Image 2 may appear - no exercise mat, no yoga mat, no blocks, no dumbbells, no equipment of any kind, no wall, no text, no logo. The figure is directly on the plain glossy studio floor.

VISUAL LOCK: translucent soft teal-cyan figure exactly as Image 1 - no opaque human skin. Head exactly as Image 1: a bald teal-cyan mannequin head with soft, subtle sculpted face contours - jawline, brow ridge, nose and cheek planes - no detailed eyes or pupils, no lips, no detailed ears. The shorts: translucent soft teal-cyan mid-thigh athletic shorts with one straight waistband, the same geometry as Image 1 - the reference's black shorts are NOT copied. Crisp 3D sneakers, each with ONE single solid contiguous sole. Clean seamless DARK BROWN studio background and dark brown glossy reflective floor, exactly as Image 1 - only the figure is teal; no walls, no structures.`;
const tealFigure = (glow) => `FIGURE: the whole body is one uniform calm translucent soft teal-cyan; ONLY ${glow} has a brighter soft aqua internal highlight - nothing else is brighter. Canonical mannequin head exactly as Image 1. A short natural neck. Smooth, even body surface.`;
const tealAvoid = (extra) => `AVOID: amber body, orange tint, golden glow, black shorts, dark shorts, brief underwear, high-cut underwear, speedo briefs, bikini lines, teal background, blue background, ${extra}, exercise mat, yoga mat, dumbbells, wall, plant, three arms, extra arm, extra hand, extra limb, mutated limbs, blocky segmented muscles, grid-like abs, changed camera angle, mirrored image, female figure, female anatomy, dark waist seams, female bottom cut, opaque human skin, fabric shorts, leggings, sports bra, double sole, split sole, detached sole, barefoot, detailed human facial features, eyes, mouth texture, lips texture, ear lobes, featureless smooth sphere head, head distortion, long neck, distorted body, background walls, background structures, white background, text, numbers, watermark, logo.`;
const DB = 'Dark graphite hexagonal dumbbells with a thin amber edge light only, clearly different from the body.';

const P = {
  x360: [amberHead('in a wide staggered stance, bent forward with one hand braced on an upright dumbbell, at the start of a supported one-arm dumbbell row'),
    `CAMERA - exactly as Image 2: a front three-quarter view from slightly above, the figure bent forward toward the RIGHT of the picture; the whole figure, both feet and both dumbbells in the frame with margin all around.`,
    `DEPTH ORDER - read from Image 2: the figure's left leg is forward and nearest the camera, its foot on the RIGHT of the picture next to the upright dumbbell; the right leg reaches far back to the LEFT of the picture, behind. The figure's left arm (on the RIGHT of the picture) goes straight down to the top of the upright dumbbell. The right arm hangs straight down in front of the body between the two legs, holding the second dumbbell low, next to the front foot. Nothing crosses behind the body.`,
    `POSE - exactly as Image 2 (the bottom of the row): a long, wide staggered stance - the front (left) knee bent a little, about 160 degrees, the back (right) leg long and straight, both feet flat on the floor. The torso bent forward almost level with the floor, about 20 degrees above horizontal, the back flat. The left arm straight, its palm pressing down on the top end of the upright dumbbell. The right arm fully straight, hanging vertically, the hand closed around the handle of the second dumbbell a little above the floor. The head in line with the back, looking down at the floor. THE FIGURE HAS EXACTLY TWO ARMS AND TWO LEGS.`,
    `EQUIPMENT - exactly as Image 2: TWO hexagonal dumbbells. One stands upright on one of its ends on the floor, under the left shoulder, and the left hand rests on its upper end. The other is in the right hand, horizontal, just above the floor. ${DB}`,
    `SUPPORT: both soles flat on the floor; the left hand on the upright dumbbell; the right dumbbell does not touch the floor.`,
    amberFigure('The middle of the upper back between the shoulder blades and the back of the right shoulder'),
    amberAvoid('hand on the knee, hand on the thigh, bench, barbell, bent elbow at the start, rounded back, torso upright, feet together')],
  x365: [amberHead('sitting upright on the floor with the legs spread wide, holding one dumbbell, at the start of a seated dumbbell halo'),
    `CAMERA - exactly as Image 2: a straight front view at the height of the seated chest; the whole figure, both feet and the dumbbell in the frame with margin all around.`,
    `DEPTH ORDER - read from Image 2: both legs at the same depth, spread wide to the left and right of the picture; the arms in front of the torso, the forearms angled down toward the belly; the dumbbell lies across in front of the lower belly, nearest the camera, both hands on its two heads.`,
    `POSE - exactly as Image 2 (the start): sitting tall on the floor, the torso vertical and unsupported. Both legs fully straight and spread wide in a straddle, about 120 degrees apart, the heels on the floor, the toes pointing up. Both elbows bent and close to the sides of the ribs, both hands holding the one dumbbell horizontally in front of the lower belly. The head level, looking straight at the camera. THE FIGURE HAS EXACTLY TWO ARMS AND TWO LEGS.`,
    `EQUIPMENT - exactly as Image 2: ONE hexagonal dumbbell held across, one head in each hand. ${DB}`,
    `SUPPORT: the seat and both heels on the floor; nothing else touches anything.`,
    amberFigure('Both shoulders (deltoids)'),
    amberAvoid('two dumbbells, kettlebell, leaning back, leaning against a wall, bent knees, cross-legged, dumbbell overhead at the start')],
  x368: [amberHead('in a reverse tabletop on the floor, at the start of reverse tabletop kicks'),
    `CAMERA - exactly as Image 2: a straight side view at the height of the raised torso, the head on the LEFT of the picture and the feet on the RIGHT; the whole figure from the hands to the feet in the frame with margin all around.`,
    `DEPTH ORDER - read from Image 2: the figure's right side is toward the camera; the right arm and right leg in front, the left arm and left leg directly behind them, parallel and almost hidden. Nothing crosses the midline.`,
    `POSE - exactly as Image 2 (the start): a reverse tabletop - both hands flat on the floor under the shoulders, the fingers pointing toward the feet, both arms straight and vertical. The torso and the thighs in one straight line, nearly level, the chest facing up. Both knees bent to about 90 degrees, the shins vertical, both feet flat on the floor directly under the knees. The head in line with the torso, looking up and slightly forward. THE FIGURE HAS EXACTLY TWO ARMS AND TWO LEGS.`,
    `EQUIPMENT: none.`,
    `SUPPORT: both palms and both soles flat on the floor; nothing else touches anything.`,
    amberFigure('The seat and the back of both thighs (gluteus, hamstrings)'),
    amberAvoid('sitting on the floor, sagging torso, bent elbows, one leg raised at the start, dumbbells, bench')],
  x374: [tealHead('standing tall, at the start of a standing side bend'),
    `CAMERA - exactly as Image 2: a straight front view at chest height; the whole figure from the head to the soles in the frame with margin all around.`,
    `DEPTH ORDER - read from Image 2: both legs and both arms at the same depth; the arms hang at the sides, a little away from the thighs; nothing crosses the midline.`,
    `POSE - exactly as Image 2 (the start): standing tall, the feet a little wider than the shorts, flat on the floor, the toes pointing forward, the legs straight. Both arms straight and relaxed, hanging down beside the body, the hands a hand's width away from the thighs. The torso upright and level, the head level, looking straight at the camera. THE FIGURE HAS EXACTLY TWO ARMS AND TWO LEGS.`,
    `SUPPORT: both soles flat on the floor; nothing else touches anything.`,
    tealFigure('the two sides of the waist (the obliques, both sides equally)'),
    tealAvoid('bright chest highlight, bright back highlight, bright shoulders, bright feet, arms raised at the start, bent torso, hands on the waist')],
  x378: [tealHead('lying flat on the back, at the start of a lying knee hug'),
    `CAMERA - exactly as Image 2: a straight side view at floor height, the head on the LEFT of the picture and the feet on the RIGHT; the whole figure in the frame with margin all around.`,
    `DEPTH ORDER - read from Image 2: the figure's right side is toward the camera; the two legs lie side by side, the near leg in front; the near arm lies along the near side of the body.`,
    `POSE - Image 2 for the body, with ONE change (the arms): lying flat on the back on the floor, the whole back and the back of the head on the floor. Both legs fully straight and together on the floor, the toes pointing up. BOTH ARMS lie straight on the floor along the sides of the body, the palms down beside the thighs - NOT behind the head as in Image 2. The head resting on the floor, the face up. THE FIGURE HAS EXACTLY TWO ARMS AND TWO LEGS.`,
    `SUPPORT: the whole back, the back of the head, both arms and both heels on the floor.`,
    tealFigure('the seat and the lower back (gluteus, lower back)'),
    tealAvoid('bright chest highlight, bright shoulders, bright feet, bright thighs, hands behind the head, arms overhead, knee raised at the start, head raised, sitting up')],
};
for (const [id, parts] of Object.entries(P)) { fs.writeFileSync(D + id + '/prompt-frame1.txt', parts.join('\n\n') + '\n'); console.log(id); }
