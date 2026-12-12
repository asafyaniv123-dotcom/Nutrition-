// node exercise-sheets/video-12dec/batch3.mjs - video batch 3 (seven single moves, 12 Dec): ONE source for spec-batch3.md and every
//   <id>/prompt-frame1.txt and prompt-frame2.txt. Written here from the contact sheets and cand.mjs frames (no analysis-chat spec);
//   crop-batch3.mjs cuts at these seconds. Every limb is named twice - near/far AND the figure's own right/left. The ten combos of the
//   video wait for batch 4 (they need three frames); the "star plank" sheet range turned out to hold the staggered RDL combo. 0 credits.
import fs from 'node:fs';
const D = 'exercise-sheets/';
const DB1 = 'Dark graphite hexagonal dumbbell with a thin amber edge light only, clearly different from the body.';
const DB2 = 'Dark graphite hexagonal dumbbells with a thin amber edge light only, clearly different from the body.';
export const B = [
  { id: 'x364', name: 'Walking Dumbbell Push-Up', he: 'שכיבת סמיכה מהלכת עם משקולת', sheet: 'walkpushup', p: 'amber', start: '00:18:46.48', end: '00:18:45.48',
    shot: 'shot A 18:40-18:47, straight side view, head to the right of the picture', loop: 'one-side loop: high plank → push-up bottom → high plank',
    what: 'high plank, a dumbbell on the floor just behind the near hand', endWhat: 'bottom of the push-up, the chest just above the floor',
    title: 'in a high plank beside a dumbbell lying on the floor, at the start of a walking dumbbell push-up',
    camera: 'a straight side view from low, at the height of the shoulders; the head is on the RIGHT of the picture, the feet on the LEFT; the whole figure and the dumbbell in the frame with margin all around.',
    depth: 'the figure\'s RIGHT side is NEARER the camera: its RIGHT arm and RIGHT leg are in front; its LEFT arm and LEFT leg are behind them, farther from the camera, mostly hidden. The dumbbell lies on the floor just behind the near RIGHT hand, between the two hands.',
    pose: 'a high plank: the body one straight line from the head to the heels, the feet together on the balls of the feet. Both arms straight and vertical, the hands flat on the floor directly under the shoulders, the fingers pointing toward the RIGHT of the picture. The head in line with the body, looking down at the floor just ahead of the hands.',
    equipment: 'ONE hexagonal dumbbell lying on the floor, its handle across the line of the body, just behind the near RIGHT hand. ' + DB1,
    support: 'both hands flat on the floor and both feet on the balls of the feet; the dumbbell is not held.',
    glow: 'the chest and the backs of the upper arms',
    avoid: 'push-up bottom at the start, knees on the floor, seat raised, sagging trunk, hand on the dumbbell, two dumbbells, front view' },
  { id: 'x366', name: 'Renegade Row', he: 'חתירת רנגייד', sheet: 'renegade', p: 'amber', start: '00:25:39.48', end: '00:25:40.48',
    shot: 'one shot 25:37-25:50, straight side view, head to the left of the picture', loop: 'one-side loop (the other arm is the far one; "Alt." = the far side)',
    what: 'high plank on two dumbbells, feet wide', endWhat: 'the near (LEFT) dumbbell rowed up to the hip, the elbow high, the hips square',
    title: 'in a high plank with both hands on two dumbbells, at the start of a renegade row',
    camera: 'a straight side view at the height of the shoulders; the head is on the LEFT of the picture, the feet on the RIGHT; the whole figure and both dumbbells in the frame with margin all around.',
    depth: 'the figure\'s LEFT side is NEARER the camera: its LEFT arm and LEFT leg are in front; its RIGHT arm and RIGHT leg are behind them, farther from the camera. Each hand grips its own dumbbell; the far RIGHT dumbbell is just beyond the near LEFT one.',
    pose: 'a high plank: the body one straight line from the head to the heels, the legs straight, the feet apart about shoulder width on the balls of the feet. Both arms straight and vertical under the shoulders, each hand closed around the handle of a dumbbell lying on the floor. The head in line with the body, looking down.',
    equipment: 'TWO hexagonal dumbbells lying on the floor, one under each hand, parallel. ' + DB2,
    support: 'both hands on the dumbbells and both feet on the balls of the feet.',
    glow: 'the upper back and the back of the near (LEFT) shoulder',
    avoid: 'rowing at the start, knees on the floor, seat raised, sagging trunk, feet together, front view, barbell' },
  { id: 'x367', name: 'Plank Dumbbell Drag', he: 'גרירת משקולת בפלאנק', sheet: 'plankdrag', p: 'amber', start: '00:27:54.48', end: '00:27:56.48',
    shot: 'shot B 27:52-27:59, front three-quarter view from high, head to the right of the picture', loop: 'one-side loop: the near hand drags the dumbbell out and it is set back (the other side is a flip)',
    what: 'high plank, feet wide, one dumbbell on the floor under the chest on the far side', endWhat: 'the near (RIGHT) hand has dragged the dumbbell under the body out to the near side',
    title: 'in a wide-footed high plank with a dumbbell on the floor under the chest, at the start of a plank dumbbell drag',
    camera: 'a front three-quarter view from HIGH above, looking down at about 35 degrees; the head is toward the RIGHT of the picture and turned to the camera, the feet toward the upper LEFT; the whole figure and the dumbbell in the frame with margin all around.',
    depth: 'the figure\'s RIGHT side is NEARER the camera: its RIGHT arm and RIGHT leg are in front, lower in the picture; its LEFT arm and LEFT leg are farther from the camera, higher in the picture. The dumbbell lies on the floor under the chest, on the far side, just inside the far LEFT hand.',
    pose: 'a high plank: the body one straight line from the head to the heels, the legs straight, the feet wide apart - wider than the shoulders - on the balls of the feet. Both arms straight and vertical, the hands flat on the floor under the shoulders. The head in line, looking down.',
    equipment: 'EXACTLY ONE hexagonal dumbbell lying on the floor under the chest, on the far side, its handle along the line of the body. ' + DB1,
    support: 'both hands flat on the floor and both feet on the balls of the feet.',
    glow: 'the middle of the trunk (the abdominals) and the near (RIGHT) shoulder',
    avoid: 'hand on the dumbbell at the start, two dumbbells, knees on the floor, seat raised high, sagging trunk, feet together, side view' },
  { id: 'x369', name: 'Diagonal V-Up', he: 'V-אפ אלכסוני', sheet: 'vup', p: 'amber', start: '00:33:28.48', end: '00:33:31.48',
    shot: 'one shot 33:26-33:35, front view of a figure lying back, head to the left of the picture', loop: 'one-side loop (OPP is its own side in the video, later)',
    what: 'leaning back on the RIGHT hand, legs long and hovering, the LEFT arm straight up', endWhat: 'both straight legs lifted high, the LEFT hand reaching up to the feet',
    title: 'leaning back on one hand with the legs long and hovering and the other arm straight up, at the start of a diagonal V-up',
    camera: 'a front view from low, a little above the floor; the head is on the LEFT of the picture, the feet on the RIGHT; the chest turned toward the camera; the whole figure, both hands and both feet in the frame with margin all around.',
    depth: 'the chest faces the camera. The figure\'s RIGHT arm (on the LEFT of the picture) reaches back to the floor behind the shoulders; its LEFT arm rises straight up in front of the wall-side of the head. Both legs together, the LEFT leg nearer the camera on top of the RIGHT.',
    pose: 'lying back on the floor, the upper back raised about 30 degrees, leaning on the RIGHT hand: the RIGHT arm straight, reaching back and down, the hand flat on the floor behind and beside the RIGHT shoulder. The LEFT arm straight and vertical, the fingers pointing at the ceiling. Both legs straight and pressed together, long toward the RIGHT of the picture, the heels hovering just above the floor. The head lifted, looking toward the feet.',
    support: 'the seat and the RIGHT hand on the floor; the legs do not touch the floor.',
    glow: 'the middle of the trunk (the abdominals) and the LEFT side of the waist',
    avoid: 'legs raised high at the start, knees bent, lying flat, sitting upright, both hands on the floor, dumbbells, side view from the feet' },
  { id: 'x370', name: 'Side Plank Transition', he: 'מעבר פלאנק צד', sheet: 'sideplank', p: 'amber', start: '00:34:38.48', end: '00:34:40.48',
    shot: 'one shot 34:37-34:43, straight side view, head to the right of the picture', loop: 'one-side loop (the other side is a flip)',
    what: 'high plank, feet together', endWhat: 'side plank on the near (RIGHT) hand, the back to the camera, the LEFT arm straight up and the LEFT leg lifted',
    title: 'in a high plank, at the start of a side plank transition',
    camera: 'a straight side view at the height of the shoulders; the head is on the RIGHT of the picture, the feet on the LEFT; the whole figure from the head to the toes and room above for a raised arm, with margin all around.',
    depth: 'the figure\'s RIGHT side is NEARER the camera: its RIGHT arm and RIGHT leg are in front; its LEFT arm and LEFT leg are behind them, farther from the camera, mostly hidden.',
    pose: 'a high plank: the body one straight line from the head to the heels, the feet together on the balls of the feet. Both arms straight and vertical, the hands flat on the floor directly under the shoulders. The head in line, looking down.',
    support: 'both hands flat on the floor and both feet on the balls of the feet.',
    glow: 'the near (RIGHT) side of the waist (the obliques) and the near shoulder',
    avoid: 'side plank at the start, arm raised at the start, knees on the floor, seat raised, sagging trunk, dumbbells, front view' },
  { id: 'x371', name: 'Cross-Body Mountain Climber', he: 'משיכת ברך מוצלבת', sheet: 'kneedrive', p: 'amber', start: '00:35:16.48', end: '00:35:15.48',
    shot: 'one shot 35:13-35:21, straight side view, head to the right of the picture', loop: 'one-side loop (the other knee is the far one)',
    what: 'high plank, feet together', endWhat: 'the near (RIGHT) knee driven forward and across under the body toward the far (LEFT) elbow, the hips turned',
    title: 'in a high plank, at the start of a cross-body mountain climber',
    camera: 'a straight side view from low, at the height of the shoulders; the head is on the RIGHT of the picture, the feet on the LEFT; the whole figure in the frame with margin all around.',
    depth: 'the figure\'s RIGHT side is NEARER the camera: its RIGHT arm and RIGHT leg are in front; its LEFT arm and LEFT leg are behind them, farther from the camera, mostly hidden.',
    pose: 'a high plank with the seat a little raised: the legs straight, the feet together on the balls of the feet. Both arms straight and vertical, the hands flat on the floor directly under the shoulders. The head in line, looking down at the floor between the hands.',
    support: 'both hands flat on the floor and both feet on the balls of the feet.',
    glow: 'the middle of the trunk and the near (RIGHT) side of the waist',
    avoid: 'knee driven at the start, knees on the floor, sagging trunk, dumbbells, front view' },
  { id: 'x379', name: 'Couch Stretch', he: 'מתיחת ספה', sheet: 'couch', p: 'teal', start: '00:37:51.48', end: '00:37:50.48',
    shot: 'one shot 37:50-37:58, front three-quarter view, the figure faces the left of the picture, the back shin up a wall', loop: 'one-side loop (OPP is its own side)',
    what: 'low lunge, the back knee on the floor at the wall and the back shin up the wall, the torso folded forward, one hand on the floor', endWhat: 'the torso lifted upright, one hand on the front knee, the other on the waist',
    title: 'in a low kneeling lunge with the back shin raised up against a vertical surface, folded forward with one hand on the floor, at the start of a couch stretch',
    camera: 'a front three-quarter view at the height of the waist; the figure faces the LEFT of the picture and turns a little toward the camera; the whole figure, both feet and both hands in the frame with margin all around.',
    depth: 'the figure\'s LEFT side is turned toward the camera. The FRONT leg is the figure\'s RIGHT leg, its foot flat on the floor on the LEFT of the picture. The BACK leg is the figure\'s LEFT leg: its knee on the floor on the RIGHT of the picture, its shin pointing straight UP, the top of the foot resting against a plain vertical dark brown panel behind it.',
    pose: 'a low kneeling lunge: the front RIGHT foot flat on the floor, the front knee bent about 90 degrees over the ankle. The back LEFT knee on the floor at the foot of the vertical panel, the LEFT shin vertical against the panel, the toes pointing up. The torso folded forward over the front thigh: the LEFT hand flat on the floor beside the front foot, the RIGHT forearm resting on the front knee. The head down, looking at the floor.',
    equipment: 'ONE plain smooth vertical dark brown panel - a seamless part of the dark brown studio, exactly where the back shin rests; nothing else.',
    support: 'the front RIGHT sole, the back LEFT knee and the LEFT hand on the floor; the back shin against the vertical panel.',
    glow: 'the front of the back (LEFT) thigh and hip (the hip flexor and the quadriceps)',
    avoid: 'torso upright at the start, back shin on the floor, standing, both knees on the floor, couch, sofa, furniture, chair, dumbbells' },
];

export const F2 = {
  x364: { at: 'at the BOTTOM of a push-up beside a dumbbell',
    cam: 'the same straight low side view, the same scale; the head still on the RIGHT of the picture. Nothing mirrored.',
    frozen: 'the background and the studio, the floor and its reflection, both hands flat on the floor exactly where they are, both feet exactly where they are, the dumbbell exactly where it lies, the scale.',
    motion: 'the whole body lowers as one straight board, as in Image 2: both elbows bend and point back along the sides, the chest just above the floor, the head in line. FULL RANGE: the chest as low as in Image 2.',
    depth: 'the RIGHT arm (nearer) stays in front of the body; the LEFT arm (farther) is hidden behind it. Nothing that is farther from the camera is drawn over anything nearer.',
    avoid: 'hands moving, seat raised, pelvis sagging to the floor, knees on the floor, elbows flared wide, hand on the dumbbell, two dumbbells' },
  x366: { at: 'at the TOP of a renegade row with its LEFT arm',
    cam: 'the same straight side view, the same scale; the head still on the LEFT of the picture. Nothing mirrored.',
    frozen: 'the background and the studio, the floor and its reflection, the figure\'s RIGHT arm (FARTHER from the camera) straight with its hand on its dumbbell on the floor, both feet, the scale.',
    motion: 'ONLY the figure\'s LEFT arm (NEARER the camera) rows, as in Image 2: the LEFT hand lifts its dumbbell off the floor, the elbow bends and drives up past the side of the torso, the dumbbell rising to beside the hip. The pelvis stays square to the floor, the body one line. EXACTLY TWO DUMBBELLS: one still on the floor under the RIGHT hand, one in the LEFT hand at the hip. FULL RANGE: the elbow as high as in Image 2.',
    depth: 'the LEFT arm (nearer) and its dumbbell are drawn in front of the torso; the RIGHT arm (farther) is behind. Nothing that is farther from the camera is drawn over anything nearer.',
    avoid: 'both arms rowing, the right arm moving, pelvis twisting open, knees on the floor, feet moving, a third dumbbell' },
  x367: { at: 'at the END of a plank dumbbell drag, the dumbbell pulled to the near side',
    cam: 'the same high front three-quarter view looking down, the same scale. Nothing mirrored.',
    frozen: 'the background and the studio, the floor and its reflection, the figure\'s LEFT hand (FARTHER from the camera) flat on the floor exactly where it is, both feet exactly where they are, the scale.',
    motion: 'the figure\'s RIGHT hand (NEARER the camera) has reached under the chest, closed on the dumbbell and dragged it across the floor out to the NEAR side, as in Image 2: the dumbbell now lies on the floor beside and a little ahead of where the RIGHT hand stood, lower in the picture, the RIGHT hand still holding its handle, the RIGHT arm straight and angled out. The floor under the chest is now empty. The body stays one line, the shoulders square. FULL RANGE: the dumbbell as far out as in Image 2. EXACTLY ONE DUMBBELL.',
    depth: 'the RIGHT arm (nearer) and the dumbbell are in front, lower in the picture; the LEFT arm (farther) stays behind. Nothing that is farther from the camera is drawn over anything nearer.',
    avoid: 'the left hand moving, two dumbbells, dumbbell lifted in the air, knees on the floor, seat raised high, pelvis twisting' },
  x369: { at: 'at the TOP of a diagonal V-up, the LEFT hand reaching to the feet',
    cam: 'the same low front view, the same scale; the head still on the LEFT of the picture. Nothing mirrored.',
    frozen: 'the background and the studio, the floor and its reflection, the seat on the floor exactly where it is, the RIGHT hand flat on the floor exactly where it is, the scale.',
    motion: 'both legs, straight and together, swing up to about 60 degrees from the floor, as in Image 2, the feet high toward the upper RIGHT of the picture; the torso curls up a little and the LEFT arm reaches straight up and forward until the LEFT hand touches the feet. The RIGHT arm stays straight, supporting on the floor. FULL RANGE: the feet and the hand as high as in Image 2.',
    depth: 'the LEFT arm crosses in front of the legs toward the feet; the RIGHT arm stays on the floor on the LEFT of the picture. Nothing that is farther from the camera is drawn over anything nearer.',
    avoid: 'knees bent, legs apart, seat lifted, lying flat, both hands on the floor, hand not touching the feet' },
  x370: { at: 'at the TOP of a side plank transition, turned open with the top arm and leg raised',
    cam: 'the same straight side view, the same scale; the head still on the RIGHT of the picture. Nothing mirrored.',
    frozen: 'the background and the studio, the floor and its reflection, the figure\'s RIGHT hand (NEARER the camera) flat on the floor exactly where it is, the scale.',
    motion: 'the figure turns open onto the RIGHT hand into a side plank, as in Image 2: the chest turns away from the camera and the BACK turns toward the camera; the LEFT arm (now on top) rises straight up, vertical above the shoulder, the fingers to the ceiling; the LEFT leg (now on top) lifts straight up off the RIGHT leg, the feet apart; the RIGHT foot rolls onto its outside edge on the floor. The body one straight line from the head to the lower foot. FULL RANGE: the arm vertical and the top leg as high as in Image 2.',
    depth: 'the back now faces the camera; the RIGHT supporting arm stays in front at the bottom; the raised LEFT arm and LEFT leg are seen above the body. Nothing that is farther from the camera is drawn over anything nearer.',
    avoid: 'chest toward the camera, knees on the floor, bent raised arm, top leg resting on the lower leg, seat sagging, supporting hand moving, three arms' },
  x371: { at: 'at the END of a cross-body mountain climber, the RIGHT knee driven across',
    cam: 'the same straight low side view, the same scale; the head still on the RIGHT of the picture. Nothing mirrored.',
    frozen: 'the background and the studio, the floor and its reflection, both hands flat on the floor exactly where they are, the LEFT foot (FARTHER from the camera) exactly where it is, the scale.',
    motion: 'the figure\'s RIGHT leg (NEARER the camera) drives forward under the body, as in Image 2: the RIGHT knee bent tight, drawn up toward the chest and across toward the LEFT elbow, the RIGHT foot off the floor under the pelvis; the pelvis turns a little and drops low. The LEFT leg stays long behind on the ball of the foot. FULL RANGE: the knee as far forward as in Image 2.',
    depth: 'the RIGHT knee (nearer) is drawn in front, under the body; the LEFT leg (farther) is behind. Nothing that is farther from the camera is drawn over anything nearer.',
    avoid: 'hands moving, both knees forward, knee on the floor, standing up, seat raised high' },
  x379: { at: 'at the END of a couch stretch, the torso lifted upright',
    cam: 'the same front three-quarter view at waist height, the same scale; the figure still faces the LEFT of the picture. Nothing mirrored.',
    frozen: 'the background and the studio, the floor and its reflection, the vertical panel, the front RIGHT foot flat on the floor, the back LEFT knee on the floor and the back LEFT shin up the panel exactly where they are, the scale.',
    motion: 'the torso rises from folded forward to upright, as in Image 2: the chest lifted over the pelvis, the RIGHT hand resting on the front RIGHT knee, the LEFT hand on the LEFT side of the waist, the head up, looking down a little. The pelvis sinks a little forward. FULL RANGE: the torso as upright as in Image 2.',
    depth: 'the LEFT side stays toward the camera; the front RIGHT leg is drawn in front of the back LEFT thigh where they meet. Nothing that is farther from the camera is drawn over anything nearer.',
    avoid: 'feet moving, back shin leaving the panel, hand still on the floor, leaning back, standing up, couch, sofa' },
};

const AMBER_STYLE = 'Image 1 is ONLY a style reference: it only replaces the person with our mannequin - the translucent amber material, the transparent shorts, the mannequin head, the sneakers, the dark brown studio and glossy floor, the light. It must not change a single degree of the pose, the head angle or the camera.';
const TEAL_STYLE = 'Image 1 is ONLY a style reference: it only replaces the person with our mannequin - the translucent soft teal-cyan material, the shorts, the mannequin head, the sneakers, the dark brown studio and glossy floor, the light. It must not change a single degree of the pose, the head angle or the camera.';
const AUTH = (eq) => `Image 2 is the ONLY authority on the pose, the camera angle${eq ? ' and the equipment' : ''}. Copy Image 2 exactly. Ignore the person's skin, hair, sports top and leggings, the grey wall, the plant, the exercise mat and anything lying on the floor that the pose does not use. The person in Image 2 is a woman - draw the same mannequin man as Image 1, in exactly her pose. Invent nothing: nothing that is not in Image 2 may appear - no exercise mat, no yoga mat, no bench, no wall, no text, no logo${eq ? '' : ', no dumbbells, no equipment of any kind'}. The figure is directly on the plain glossy studio floor.`;
const AV_COMMON = 'exercise mat, yoga mat, wall, plant, three arms, extra arm, extra hand, extra leg, extra limb, mutated limbs, blocky segmented muscles, changed camera angle, mirrored image, flipped orientation, far limb drawn over the near limb, background walls, background structures, white background, female figure, female anatomy, high-cut underwear, speedo briefs, bikini lines, dark waist seams, female bottom cut, opaque human skin, fabric shorts, leggings, sports bra, double sole, split sole, detached sole, floating sole layer, barefoot, detailed human facial features, eyes, lips texture, ear lobes, featureless smooth sphere head, head distortion, long neck, distorted body, text, watermark, logo, lettering';

// the couch stretch needs ONE vertical surface for the back shin, which the shared wording forbids ("no wall", "no structures") -
//   a prompt that asks for a panel and bans it in the same breath; for x379 those words are rewritten to allow exactly that panel.
const PANEL = (e, t) => e.id !== 'x379' ? t : t.replace(', no wall, no text', ', no text').replace('no walls, no structures.', 'no other walls or structures - only the one plain vertical panel behind the back shin.')
  .replace('wall, plant, ', 'plant, ').replace('exercise mat, wall, ', 'exercise mat, ').replace('background walls, background structures, ', 'room walls, furniture, ').replace(', exercise mat, wall, background walls, background structures,', ', exercise mat, room walls, furniture,');
export function frame1(e) {
  const teal = e.p === 'teal';
  const mat = teal ? 'translucent soft teal-cyan' : 'translucent amber';
  const L = [`<<<ce70bd4e-e33c-416c-97cd-3d9f7c02a603>>> A 3D fitness app illustration of a ${mat} mannequin, a man, ${e.title}.`, '', teal ? TEAL_STYLE : AMBER_STYLE, '', AUTH(!!e.equipment), ''];
  if (teal) L.push('VISUAL LOCK: translucent soft teal-cyan figure exactly as Image 1 - no opaque human skin. Head exactly as Image 1: a bald teal-cyan mannequin head with soft, subtle sculpted face contours - jawline, brow ridge, nose and cheek planes - no detailed eyes or pupils, no lips, no detailed ears. The shorts: translucent soft teal-cyan mid-thigh athletic shorts with one straight waistband, the same geometry as Image 1 - the reference\'s black shorts are NOT copied. Crisp 3D sneakers, each with ONE single solid contiguous sole. Clean seamless DARK BROWN studio background and dark brown glossy reflective floor, exactly as Image 1 - only the figure is teal; no walls, no structures.', '');
  L.push(`CAMERA - exactly as Image 2: ${e.camera}`, '', `DEPTH ORDER - read from Image 2: ${e.depth}`, '', `POSE - exactly as Image 2 (the start): ${e.pose} THE FIGURE HAS EXACTLY TWO ARMS AND TWO LEGS.`, '');
  if (e.equipment) L.push(`EQUIPMENT - exactly as Image 2: ${e.equipment}`, '');
  L.push(`SUPPORT: ${e.support}`, '');
  if (teal) L.push(`FIGURE: the whole body is one uniform calm translucent soft teal-cyan; ONLY ${e.glow} has a brighter soft aqua internal highlight - nothing else is brighter. Canonical mannequin head exactly as Image 1. A short natural neck. Smooth, even body surface.`, '',
    `AVOID: amber body, orange tint, golden glow, black shorts, dark shorts, brief underwear, teal background, blue background, ${e.avoid}, ${AV_COMMON}.`);
  else L.push(`FIGURE: transparent amber mid-thigh athletic shorts with one straight waistband, exactly as in the CANONICAL-x106 anchor image (Image 1). Canonical mannequin head exactly as Image 1: bald, soft sculpted planes, no human detail. A short natural neck, the head close to the shoulders. Crisp 3D sneakers, each with ONE single solid contiguous sole. Smooth, even body surface. ${e.glow[0].toUpperCase() + e.glow.slice(1)} lit noticeably brighter from inside - a warm brighter amber light, clearly visible but soft-edged, the same amber as the body, not yellow, not white; everything else is the plain translucent amber material. Clean seamless dark brown ambient background - no walls, no columns, no structures of any kind. Dark glossy reflective floor with an amber reflection only.`, '',
    `AVOID: ${e.avoid}, black shorts, dark clothing, ${AV_COMMON}.`);
  return L.join('\n') + '\n';
}

export function frame2(e) {
  const teal = e.p === 'teal', f = F2[e.id];
  const mat = teal ? 'translucent soft teal-cyan' : 'translucent amber';
  const L = [`<<<ce70bd4e-e33c-416c-97cd-3d9f7c02a603>>> A 3D fitness app illustration of a ${mat} mannequin, a man, ${f.at}. EDIT Image 1 directly.`, '',
    `Image 1 is the approved first frame and the base of this picture: the studio, the floor and its reflection, the light, the camera, the scale, the figure${e.equipment ? ' and the equipment' : ''} all come from it.`, '',
    'Image 2 is the ONLY authority on the END pose and the FULL RANGE. Move the active parts until they match Image 2 exactly. Ignore the person\'s skin, hair, sports top and leggings, the grey wall, the plant and the exercise mat - take only the pose. Invent nothing: nothing that is not in Image 1 or in Image 2 may appear.', '',
    teal ? 'Image 3 is ONLY a style reference: the translucent soft teal-cyan material, the teal-cyan mid-thigh athletic shorts with one straight waistband, the mannequin head, the sneakers. It must not change a single degree of anything.'
      : 'Image 3 is ONLY a style reference: the translucent amber material, the transparent amber shorts, the mannequin head, the sneakers. It must not change a single degree of anything.', '',
    teal ? 'VISUAL LOCK: the shorts: translucent soft teal-cyan mid-thigh athletic shorts with one straight waistband, the same geometry as Image 1 - the reference\'s black shorts are NOT copied. The background stays the clean seamless dark brown studio of Image 1.'
      : 'FIGURE: transparent amber mid-thigh athletic shorts with one straight waistband, exactly as in the CANONICAL-x106 anchor image (Image 3), the same geometry as Image 1.', '',
    `CAMERA - exactly as Image 1: ${f.cam}`, '', `FROZEN - identical to Image 1, same pixels: ${f.frozen}`, '', `THE MOTION: ${f.motion}`, '', `DEPTH ORDER - ${f.depth}`, '',
    'THE FIGURE HAS EXACTLY TWO ARMS AND TWO LEGS. No other arm or hand anywhere.', '',
    teal ? `ONLY ${e.glow} has the brighter soft aqua internal highlight, as in Image 1; everything else unchanged from Image 1.`
      : `${e.glow[0].toUpperCase() + e.glow.slice(1)} lit noticeably brighter from inside - a warm brighter amber light, the same amber as the body; everything else unchanged from Image 1.`, '',
    `AVOID: ${f.avoid}, partial range of motion, zoom, camera moved, changed camera angle, mirrored image, flipped orientation, motion lines, arrows, ${teal ? 'amber body, orange tint, teal background, blue background, ' : ''}three arms, extra arm, extra hand, extra leg, extra limb, mutated limbs, far limb drawn over the near limb, blocky segmented muscles, exercise mat, wall, background walls, background structures, white background, female figure, female anatomy, high-cut underwear, speedo briefs, bikini lines, dark waist seams, opaque human skin, fabric shorts, black shorts, leggings, sports bra, double sole, split sole, detached sole, barefoot, detailed human facial features, eyes, lips texture, head distortion, long neck, distorted body, text, watermark, logo, lettering.`];
  return L.join('\n') + '\n';
}

if (import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  for (const e of B) { fs.writeFileSync(D + e.id + '/prompt-frame1.txt', PANEL(e, frame1(e))); fs.writeFileSync(D + e.id + '/prompt-frame2.txt', PANEL(e, frame2(e))); }
  const md = ['# דף מפרט: סרטון Aip3tSCO96c, אצווה 3 (7 תרגילים)', '',
    '> לא הגיע דף מפרט מצ\'אט הניתוח לאצווה הזו, וההוראה היא לא לעצור בין אצוות - לכן Claude Code כתב אותו מהגיליונות (`sheets/`, החותמת = זמן המקור)',
    '> ומפריימים מלאים (`cand.mjs`). נחתך בדיוק בשניות האלה (`crop-batch3.mjs`). מקור אחד לדף הזה ולפרומפטים: `batch3.mjs`.', '',
    '| # | תרגיל | שוט | התחלה | סוף | לולאה |', '|---|---|---|---|---|---|',
    ...B.map((e, i) => `| ${i + 1} | ${e.he} (${e.id}) | ${e.shot} | **${e.start}** ${e.what} | **${e.end}** ${e.endWhat} | ${e.loop} |`), ''];
  fs.writeFileSync(D + 'video-12dec/spec-batch3.md', md.join('\n'));
  console.log(B.length + ' x2 prompts + spec-batch3.md');
}
