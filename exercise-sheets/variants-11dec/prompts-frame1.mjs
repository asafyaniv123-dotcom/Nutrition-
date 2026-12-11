// node exercise-sheets/variants-11dec/prompts-frame1.mjs - writes <id>/prompt-frame1.txt for the first variant batch (x232 x233 x235 x334
//   x56), approved by name by Asaf on 11 Dec. One shared frame (style anchor, authority, figure, avoid), each exercise's camera, depth
//   order, pose, equipment and support read off its ref-start crop and skeleton (variants-11dec/skel.mjs). Run ref-gate on each after.
import fs from 'node:fs';
const D = 'exercise-sheets/';
const head = (what) => `<<<ce70bd4e-e33c-416c-97cd-3d9f7c02a603>>> A 3D fitness app illustration of a translucent amber mannequin, a man, ${what}.

Image 1 is ONLY a style reference: it only replaces the person with our mannequin - the translucent amber material, the transparent shorts, the mannequin head, the sneakers, the dark brown studio and glossy floor, the light. It must not change a single degree of the pose, the head angle or the camera.

Image 2 is the ONLY authority on the pose, the camera angle and the equipment. Copy Image 2 exactly. Ignore the person's skin, hair, clothes, bare feet, the white background and the faint pale logo behind the figure. Invent nothing: nothing that is not in Image 2 may appear.`;
const figure = (glow) => `FIGURE: transparent amber mid-thigh athletic shorts with one straight waistband, exactly as in the CANONICAL-x106 anchor image (Image 1). Canonical mannequin head exactly as Image 1: bald, soft sculpted planes, no human detail. A short natural neck, the head close to the shoulders. Crisp 3D sneakers, each with ONE single solid contiguous sole. Smooth, even body surface. ${glow} lit noticeably brighter from inside - a warm brighter amber light, clearly visible but soft-edged, the same amber as the body, not yellow, not white; everything else is the plain translucent amber material. Clean seamless dark brown ambient background - no walls, no columns, no structures of any kind. Dark glossy reflective floor with an amber reflection only.`;
const avoid = (extra) => `AVOID: ${extra}, three arms, extra arm, extra hand, extra leg, extra limb, mutated limbs, blocky segmented muscles, changed camera angle, mirrored image, flipped orientation, background walls, background structures, white background, female figure, female anatomy, high-cut underwear, speedo briefs, bikini lines, dark waist seams, female bottom cut, opaque human skin, fabric shorts, black shorts, dark clothing, double sole, split sole, detached sole, floating sole layer, barefoot, detailed human facial features, eyes, lips texture, ear lobes, featureless smooth sphere head, head distortion, long neck, distorted body, text, watermark, logo, lettering.`;
const BAND = 'Dark graphite with a thin amber edge light only, clearly different from the body.';

const P = {
  x232: [head('standing on the middle of a resistance band, at the start of a band biceps curl'),
    `CAMERA - exactly as Image 2: a front three-quarter view at chest height, the figure turned slightly to the RIGHT of the picture; the whole figure from the head to the soles, and the band, in the frame with margin all around.`,
    `DEPTH ORDER - read from Image 2: the figure's right arm and right leg (on the LEFT of the picture) are nearest the camera; the left arm and left leg are slightly behind. The two band strands run past the outside of each thigh, never in front of the body; nothing crosses the midline.`,
    `POSE - exactly as Image 2 (the bottom of the curl): standing tall, the feet about hip-width apart and flat on the floor, the legs straight. Both arms hang straight down beside the thighs, the elbows touching the sides of the ribs and fully straight, the palms facing forward, one handle in each hand just in front of the thighs. The torso upright, the head level, looking straight ahead. THE FIGURE HAS EXACTLY TWO ARMS AND TWO LEGS.`,
    `EQUIPMENT - exactly as Image 2: one long resistance band passes flat under BOTH soles; from under each foot one strand rises in a single straight line to the handle in the hand on that side. Two small handles, the fingers closed around them. ${BAND}`,
    `SUPPORT: both soles flat on the band and the floor; nothing else touches anything.`,
    figure('The front of both upper arms (biceps)'),
    avoid('dumbbells, barbell, rack, cable machine, band anchored to a post, bent elbows at the start, band crossing the body')],
  x233: [head('standing on the middle of a resistance band, at the start of a band shrug'),
    `CAMERA - exactly as Image 2: a front three-quarter view at chest height, the figure turned slightly to the RIGHT of the picture; the whole figure from the head to the soles, and the band, in the frame with margin all around.`,
    `DEPTH ORDER - read from Image 2: the figure's right arm and right leg (on the LEFT of the picture) are nearest the camera; the left arm and left leg slightly behind. Each band strand runs straight down along the outside of its own leg; nothing crosses the midline.`,
    `POSE - exactly as Image 2 (the bottom of the shrug): standing tall, the feet about hip-width apart and flat on the floor, the legs straight. Both arms hang straight down at the sides, the elbows straight, a handle in each hand beside the thighs, the palms facing the body. The shoulders relaxed and LOW, the neck long between them. The torso upright, the head level, looking straight ahead. THE FIGURE HAS EXACTLY TWO ARMS AND TWO LEGS.`,
    `EQUIPMENT - exactly as Image 2: one long resistance band passes flat under BOTH soles; from under each foot one strand rises in a single straight line to the handle in the hand on that side. Two small handles, the fingers closed around them. ${BAND}`,
    `SUPPORT: both soles flat on the band and the floor; nothing else touches anything.`,
    figure('The upper trapezius on both sides of the neck'),
    avoid('dumbbells, barbell, shoulders raised at the start, bent elbows, band crossing the body')],
  x235: [head('standing in a shallow half squat with a loop band around both thighs, at the start of a banded hip abduction'),
    `CAMERA - exactly as Image 2: a straight front view at waist height; the whole figure from the head to the soles in the frame with margin all around.`,
    `DEPTH ORDER - read from Image 2: both legs at the same depth, side by side; the knees in line with the ankles, neither knee crosses toward the other. The two fists meet in front of the middle of the chest; the forearms cross in front of the chest, the elbows out to the sides.`,
    `POSE - exactly as Image 2 (the start): a shallow half squat - the knees bent a little, about 150 degrees, the thighs sloping, the feet flat on the floor about hip-width apart, the toes pointing forward. The knees directly above the feet. The torso upright, the head level, looking straight at the camera. Both hands closed in loose fists, pressed together in front of the chest. THE FIGURE HAS EXACTLY TWO ARMS AND TWO LEGS.`,
    `EQUIPMENT - exactly as Image 2: one flat loop band around both thighs just ABOVE the knees, below the hem of the shorts, slightly taut. ${BAND}`,
    `SUPPORT: both soles flat on the floor; nothing else touches anything.`,
    figure('The outer side of both thighs and the upper outer seat (hip abductors, gluteus medius)'),
    avoid('knees pushed out at the start, knees caving in, band around the ankles, band on the shorts, deep squat, bench, chair')],
  x334: [head('in a wide sumo stance, crouched with both hands on a kettlebell on the floor, at the start of a kettlebell sumo deadlift'),
    `CAMERA - exactly as Image 2: a front three-quarter view at waist height, the figure facing toward the LEFT of the picture; the whole figure, the feet and the kettlebell in the frame with margin all around.`,
    `DEPTH ORDER - read from Image 2: the figure's left leg and left arm (on the RIGHT of the picture) are nearest the camera; the right leg is further away, its knee out to the left of the picture. Both arms hang straight down between the knees to the one kettlebell; the near arm in front of the far one.`,
    `POSE - exactly as Image 2 (the bottom of the lift): a wide stance, the feet much wider than the shoulders, the toes turned out, both feet flat on the floor. The knees bent and pushed out over the toes, the thighs nearly level. The back flat and tilted forward, the chest up. Both arms straight down between the knees, both hands together on the kettlebell's handle. The head raised, looking ahead toward the LEFT of the picture. THE FIGURE HAS EXACTLY TWO ARMS AND TWO LEGS.`,
    `EQUIPMENT - exactly as Image 2: ONE kettlebell standing on the floor between the feet, under the chest, its handle held by both hands. ${BAND}`,
    `SUPPORT: both soles flat on the floor; the kettlebell on the floor; nothing else touches anything.`,
    figure('The seat (gluteus maximus)'),
    avoid('two kettlebells, dumbbell, barbell, rounded back, knees caving in, kettlebell lifted off the floor, standing upright')],
  x56: [head('holding the handles of TRX suspension straps and leaning back, at the start of a TRX row'),
    `CAMERA - exactly as Image 2: a straight side view at waist height, the figure facing the RIGHT of the picture; the straps run up and out of the top RIGHT corner. The whole figure from the head to the heels, the handles and the straps in the frame with margin all around.`,
    `DEPTH ORDER - read from Image 2: the figure's left side is toward the camera; the left arm and left leg are in front, the right arm and right leg directly behind them, parallel, almost hidden. The two straps run side by side from the handles up to one anchor point.`,
    `POSE - exactly as Image 2 (the start): the body one straight rigid line from the heels to the head, leaning BACK about 25 degrees from vertical. The heels on the floor, the toes lifted a little. Both arms fully straight, reaching forward and up toward the handles, the palms facing each other (neutral grip). The head in line with the torso. The person in Image 2 is a woman - draw the same mannequin man as Image 1, in exactly her pose. THE FIGURE HAS EXACTLY TWO ARMS AND TWO LEGS.`,
    `EQUIPMENT - exactly as Image 2: two suspension straps from one anchor above and to the right, each a straight taut line to its handle; the fingers closed around both handles. ${BAND}`,
    `SUPPORT: both heels on the floor; the hands on the handles; nothing else touches anything.`,
    figure('The middle of the upper back between the shoulder blades (rhomboids, middle trapezius)'),
    avoid('rings, bar, underhand grip, bent elbows at the start, sagging torso, bent at the waist, slack straps, ponytail, bra, sports top')],
};
for (const [id, parts] of Object.entries(P)) { fs.writeFileSync(D + id + '/prompt-frame1.txt', parts.join('\n\n') + '\n'); console.log(id); }
