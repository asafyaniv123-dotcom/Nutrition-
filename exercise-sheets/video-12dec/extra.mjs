// node exercise-sheets/video-12dec/extra.mjs [--stage] - the frames a beginner was missing in batches 2-3 (Asaf, 12 Dec, rule 2), one source
//   for their spec and prompts. Every frame is an EDIT of the frame before it in the loop, so each lives in its own folder holding
//   start.png (that previous frame), ref-end.png (its moment in the video, crop-extra.mjs) and prompt-frame2.txt - the shape ref-gate.mjs
//   already checks. x364 is redone from the angled shot B (b/), whose own frame 1 is b/start.png from ref-1.
//   --stage copies start.png / ref-end into each folder whose previous frame exists; without it, it only writes prompts + spec.
import fs from 'node:fs';
const D = 'exercise-sheets/';
const K = '<<<ce70bd4e-e33c-416c-97cd-3d9f7c02a603>>>';
const AV = 'partial range of motion, zoom, camera moved, changed camera angle, mirrored image, flipped orientation, motion lines, arrows, three arms, extra arm, extra hand, extra leg, extra limb, mutated limbs, far limb drawn over the near limb, blocky segmented muscles, exercise mat, wall, background walls, background structures, white background, female figure, female anatomy, high-cut underwear, speedo briefs, bikini lines, dark waist seams, opaque human skin, fabric shorts, black shorts, leggings, sports bra, double sole, split sole, detached sole, barefoot, detailed human facial features, eyes, lips texture, head distortion, long neck, distorted body, text, watermark, logo, lettering.';
const edit = (f) => `${K} A 3D fitness app illustration of a translucent amber mannequin, a man, ${f.title}. EDIT Image 1 directly.

Image 1 is the approved previous frame and the base of this picture: the studio, the floor and its reflection, the light, the camera, the scale, the figure and the equipment all come from it.

Image 2 is the ONLY authority on this step's END pose and the FULL RANGE of the step. Move the active parts until they match Image 2 exactly. Ignore the person's skin, hair, sports top and leggings, the grey wall, the plant, the exercise mat and any white caption mark - take only the pose. Invent nothing: nothing that is not in Image 1 or in Image 2 may appear.

Image 3 is ONLY a style reference: the translucent amber material, the transparent amber shorts, the mannequin head, the sneakers. It must not change a single degree of anything.

FIGURE: transparent amber mid-thigh athletic shorts with one straight waistband, exactly as in the CANONICAL-x106 anchor image (Image 3), the same geometry as Image 1.

CAMERA - exactly as Image 1: ${f.cam}, the same scale. Nothing mirrored.

FROZEN - identical to Image 1, same pixels: the background and the studio, the floor and its reflection, ${f.frozen}, the scale.

THE MOTION: ${f.motion}

DEPTH ORDER - ${f.depth} Nothing that is farther from the camera is drawn over anything nearer.

THE FIGURE HAS EXACTLY TWO ARMS AND TWO LEGS. No other arm or hand anywhere.

${f.light} - a warm brighter amber light, the same amber as the body; everything else unchanged from Image 1.

AVOID: ${f.avoid}, ${AV}`;
const SIDE = 'the same straight side view from low, a little from behind, the head on the RIGHT of the picture';
const HIGH = 'the same front three-quarter view from HIGH above, looking down, the head toward the RIGHT of the picture';
const ONE = 'EXACTLY ONE DUMBBELL.';
export const F = [
  { dir: 'x358/f-swap', prev: 'x358/start.png', ref: 'x358/ref-swap', job: 'x358.f1', what: 'the swap: both dumbbells at the shoulders for a moment',
    title: 'standing, at the moment the two dumbbells swap places in a hybrid dumbbell squat',
    cam: 'the same straight front view at chest height', frozen: 'both sneakers flat on the floor exactly where they are, the legs straight, the LEFT dumbbell (on the RIGHT of the picture) racked at the LEFT shoulder',
    motion: 'the figure stands tall and curls the hanging dumbbell up: the RIGHT arm (on the LEFT of the picture) bends at the elbow and brings its dumbbell up to the front of the RIGHT shoulder, held vertical, as in Image 2. For this one moment BOTH dumbbells are racked vertical at the shoulders, both elbows bent and pointing down in front of the ribs. The legs stay straight, the torso upright. EXACTLY TWO DUMBBELLS, one in each hand.',
    depth: 'both arms at the same depth, the forearms in front of the chest.', light: 'The front of both shoulders and both upper arms lit noticeably brighter from inside',
    avoid: 'squatting, knees bent, dumbbells overhead, dumbbells crossed, one dumbbell hanging, three dumbbells, feet moving' },
  { dir: 'x362/f-row', prev: 'x362/start.png', ref: 'x362/ref-row', job: 'x362.f1', what: 'the row: the dumbbell pulled up to the ribs before the body opens',
    title: 'in a high plank rowing a dumbbell up to the ribs, the middle of a plank opener',
    cam: 'the same low side view from a little behind, the head on the RIGHT of the picture', frozen: "the figure's LEFT hand (NEARER the camera) flat on the floor exactly where it is, both sneakers where they are, the body square to the floor",
    motion: "the figure's RIGHT hand (FARTHER from the camera) rows the dumbbell up off the floor, as in Image 2: the RIGHT elbow bends and draws up past the ribs toward the ceiling, the dumbbell now hangs just under the lower chest, a hand's width off the floor. The chest still faces the floor and the shoulders stay square - the body has NOT turned open yet. The body one straight line from the head to the heels. " + ONE,
    depth: "the LEFT arm (nearer) is in front; the rowing RIGHT arm and the dumbbell are behind it, under the chest.", light: 'The upper back and the back of the far (RIGHT) shoulder lit noticeably brighter from inside',
    avoid: 'body turned open, side plank, arm pressed overhead, dumbbell on the floor, knees on the floor, seat raised, two dumbbells' },
  { dir: 'x364/b/f2', prev: 'x364/b/start.png', ref: 'x364/b/ref-2', job: 'x364b.f1', what: 'the push-up bottom, the near hand on the dumbbell',
    title: 'at the BOTTOM of a walking dumbbell push-up, one hand on a dumbbell',
    cam: HIGH, frozen: 'both hands exactly where they are - the RIGHT hand on the dumbbell, the LEFT hand flat on the floor - both sneakers exactly where they are, the dumbbell',
    motion: 'the figure lowers into the bottom of a push-up, as in Image 2: both elbows bend back, the chest comes down to just above the floor, the body stays one straight line from the head to the heels. FULL RANGE: the chest as low as in Image 2. ' + ONE,
    depth: "the figure's RIGHT arm and the dumbbell (nearer) are in front, lower in the picture; the LEFT arm (farther) is behind.", light: 'The chest and the backs of the upper arms lit noticeably brighter from inside',
    avoid: 'hands moving, knees on the floor, seat raised, sagging trunk, half push-up, two dumbbells' },
  { dir: 'x364/b/f3', prev: 'x364/b/start.png', ref: 'x364/b/ref-3', job: 'x364b.f1', what: 'the walk, step 1: the near hand steps off the dumbbell and out to the side',
    title: 'in a high plank, walking the hands sideways over a dumbbell in a walking dumbbell push-up',
    cam: HIGH, frozen: "the figure's LEFT hand (FARTHER from the camera) flat on the floor exactly where it is, both sneakers exactly where they are, the dumbbell lying exactly where it is",
    motion: "the figure's RIGHT hand (NEARER the camera) lets go of the dumbbell and steps out sideways to the near side, as in Image 2: it is now flat on the floor beyond the dumbbell, lower and further LEFT in the picture, so the dumbbell lies on the floor BETWEEN the two hands. Both arms straight, the hands wide apart, wider than the shoulders. The body stays a straight high plank. " + ONE,
    depth: "the RIGHT arm (nearer) is in front, lower in the picture; the dumbbell lies between the hands; the LEFT arm (farther) is behind.", light: 'The chest and the backs of the upper arms lit noticeably brighter from inside',
    avoid: 'hand on the dumbbell, push-up bottom, the left hand moving, knees on the floor, seat raised, two dumbbells, dumbbell moved' },
  { dir: 'x364/b/f4', prev: 'x364/b/f3/end.png', ref: 'x364/b/ref-4', job: 'x364b.f3', what: 'the walk, step 2: the far hand steps onto the dumbbell',
    title: 'in a high plank, the other hand now on the dumbbell, in a walking dumbbell push-up',
    cam: HIGH, frozen: "the figure's RIGHT hand (NEARER the camera) flat on the floor exactly where it is, both sneakers exactly where they are, the dumbbell lying exactly where it is",
    motion: "the figure's LEFT hand (FARTHER from the camera) steps across onto the dumbbell, as in Image 2: it now grips the dumbbell's handle. The DUMBBELL DOES NOT MOVE: it stays on the floor at exactly the same spot and the same pixels as in Image 1 - the LEFT hand travels to it, and the whole body shifts over toward the near side so the dumbbell ends up under the LEFT shoulder. The hands are back to shoulder width. Both arms straight, the body a straight high plank. " + ONE,
    depth: "the RIGHT arm (nearer) is in front, lower in the picture; the LEFT arm and the dumbbell it holds are farther, higher in the picture.", light: 'The chest and the backs of the upper arms lit noticeably brighter from inside',
    avoid: 'the right hand moving, push-up bottom, both hands on the dumbbell, knees on the floor, seat raised, two dumbbells, dumbbell moved, dumbbell slid across the floor, dumbbell repositioned' },
  { dir: 'x367/f2', prev: 'x367/start.png', ref: 'x367/ref-f2', job: 'x367.f1', what: 'the near hand reaches under the body and takes the dumbbell',
    title: 'in a wide plank, one hand reaching under the chest to grip a dumbbell, in a plank dumbbell drag',
    cam: HIGH, frozen: "the figure's LEFT hand (FARTHER from the camera) flat on the floor exactly where it is, both feet exactly where they are, the dumbbell lying exactly where it is",
    motion: "the figure's RIGHT hand (NEARER the camera) leaves the floor and reaches UNDER the chest across to the far side, as in Image 2, and closes on the dumbbell's handle; the RIGHT arm straight, angled in under the body. The dumbbell has not moved yet. The body stays one line, the shoulders square. " + ONE,
    depth: "the reaching RIGHT arm passes under the chest, in front of the trunk's underside; the LEFT arm (farther) stays behind.", light: 'The middle of the trunk (the abdominals) and the near (RIGHT) shoulder lit noticeably brighter from inside',
    avoid: 'dumbbell moved, dumbbell lifted in the air, the left hand moving, knees on the floor, seat raised high, pelvis twisting, two dumbbells' },
  { dir: 'x367/f4', prev: 'x367/end.png', ref: 'x367/ref-f4', job: 'x367.f2', what: 'the near hand lets go and returns to the plank, the dumbbell left out on the near side',
    title: 'back in a wide plank, a dumbbell left on the floor out on the near side, in a plank dumbbell drag',
    cam: HIGH, frozen: "the figure's LEFT hand (FARTHER from the camera) flat on the floor exactly where it is, both feet exactly where they are, the dumbbell lying exactly where it is",
    motion: "the figure's RIGHT hand (NEARER the camera) lets go of the dumbbell and returns to the floor flat under the RIGHT shoulder, as in Image 2: both arms straight and vertical, a plain high plank. The dumbbell stays lying alone on the floor out beside the near side. " + ONE,
    depth: "the RIGHT arm (nearer) is in front; the dumbbell lies out on the near side, lower in the picture; the LEFT arm (farther) is behind.", light: 'The middle of the trunk (the abdominals) and the near (RIGHT) shoulder lit noticeably brighter from inside',
    avoid: 'hand on the dumbbell, dumbbell moved, the left hand moving, knees on the floor, seat raised high, two dumbbells' },
  { dir: 'x367/f5', prev: 'x367/f4/end.png', ref: 'x367/ref-f5', job: 'x367.f4', what: 'the far hand reaches under the body to the dumbbell',
    title: 'in a wide plank, the other hand reaching under the chest to the dumbbell on the near side, in a plank dumbbell drag',
    cam: HIGH, frozen: "the figure's RIGHT hand (NEARER the camera) flat on the floor exactly where it is, both feet exactly where they are, the dumbbell lying exactly where it is",
    motion: "the figure's LEFT hand (FARTHER from the camera) leaves the floor and reaches UNDER the chest across to the near side, as in Image 2, and closes on the dumbbell's handle; the LEFT arm straight, angled in under the body. The dumbbell has not moved yet. The body stays one line, the shoulders square. " + ONE,
    depth: "the RIGHT arm (nearer) is in front; the reaching LEFT arm passes under the chest, behind the RIGHT arm.", light: 'The middle of the trunk (the abdominals) and the far (LEFT) shoulder lit noticeably brighter from inside',
    avoid: 'dumbbell moved, dumbbell lifted in the air, the right hand moving, knees on the floor, seat raised high, pelvis twisting, two dumbbells' },
  { dir: 'x367/f6', prev: 'x367/f5/end.png', ref: 'x367/ref-f6', job: 'x367.f5', what: 'the far hand drags it back across to the far side',
    title: 'in a wide plank, dragging a dumbbell back across the floor to the far side, in a plank dumbbell drag',
    cam: HIGH, frozen: "the figure's RIGHT hand (NEARER the camera) flat on the floor exactly where it is, both feet exactly where they are",
    motion: "the figure's LEFT hand (FARTHER from the camera) drags the dumbbell back across the floor under the chest to the FAR side, as in Image 2: the dumbbell now lies on the floor just inside the far side, where it lay in the plank before, the LEFT hand still holding its handle. The floor under the near side is empty. The body stays one line, the shoulders square. " + ONE,
    depth: "the RIGHT arm (nearer) is in front; the LEFT arm and the dumbbell are farther, higher in the picture.", light: 'The middle of the trunk (the abdominals) and the far (LEFT) shoulder lit noticeably brighter from inside',
    avoid: 'dumbbell lifted in the air, the right hand moving, knees on the floor, seat raised high, pelvis twisting, two dumbbells' },
];
// x364/b frame 1 is a new frame 1 (shot B), and x377's one frame is a teal edit; both written by hand below.
const F1 = `${K} A 3D fitness app illustration of a translucent amber mannequin, a man, in a high plank with one hand on a dumbbell lying on the floor, at the start of a walking dumbbell push-up.

Image 1 is ONLY a style reference: it only replaces the person with our mannequin - the translucent amber material, the transparent shorts, the mannequin head, the sneakers, the dark brown studio and glossy floor, the light. It must not change a single degree of the pose, the head angle or the camera.

Image 2 is the ONLY authority on the pose, the camera angle and the equipment. Copy Image 2 exactly. Ignore the person's skin, hair, sports top and leggings, the grey wall, the plant, the exercise mat, any white caption mark and anything lying on the floor that the pose does not use. The person in Image 2 is a woman - draw the same mannequin man as Image 1, in exactly her pose. Invent nothing: nothing that is not in Image 2 may appear - no exercise mat, no yoga mat, no bench, no wall, no text, no logo. The figure is directly on the plain glossy studio floor.

CAMERA - exactly as Image 2: a front three-quarter view from HIGH above, looking down at about 35 degrees; the head toward the RIGHT of the picture, the feet toward the upper LEFT; the whole figure and the dumbbell in the frame with margin all around.

DEPTH ORDER - read from Image 2: the figure's RIGHT side is NEARER the camera: its RIGHT arm and RIGHT leg are in front, lower in the picture; its LEFT arm and LEFT leg are farther from the camera, higher in the picture. The dumbbell lies on the floor under the near RIGHT shoulder, lowest in the picture.

POSE - exactly as Image 2 (the start): a high plank: the body one straight line from the head to the heels, the feet about hip-width apart on the balls of the feet. Both arms straight and vertical. The RIGHT hand grips the handle of the dumbbell lying on the floor under the RIGHT shoulder; the LEFT hand is flat on the floor under the LEFT shoulder. The head in line, looking down. THE FIGURE HAS EXACTLY TWO ARMS AND TWO LEGS.

EQUIPMENT - exactly as Image 2: EXACTLY ONE hexagonal dumbbell lying on the floor under the near RIGHT hand, its handle across the line of the body. Dark graphite hexagonal dumbbell with a thin amber edge light only, clearly different from the body.

SUPPORT: the RIGHT hand on the dumbbell, the LEFT hand flat on the floor, both feet on the balls of the feet.

FIGURE: transparent amber mid-thigh athletic shorts with one straight waistband, exactly as in the CANONICAL-x106 anchor image (Image 1). Canonical mannequin head exactly as Image 1: bald, soft sculpted planes, no human detail. A short natural neck, the head close to the shoulders. Crisp 3D sneakers, each with ONE single solid contiguous sole. Smooth, even body surface. The chest and the backs of the upper arms lit noticeably brighter from inside - a warm brighter amber light, clearly visible but soft-edged, the same amber as the body, not yellow, not white; everything else is the plain translucent amber material. Clean seamless dark brown ambient background - no walls, no columns, no structures of any kind. Dark glossy reflective floor with an amber reflection only.

AVOID: push-up bottom at the start, both hands on the floor, dumbbell held in the air, two dumbbells, knees on the floor, seat raised, sagging trunk, side view, black shorts, dark clothing, exercise mat, yoga mat, wall, plant, three arms, extra arm, extra hand, extra leg, extra limb, mutated limbs, blocky segmented muscles, changed camera angle, mirrored image, flipped orientation, far limb drawn over the near limb, background walls, background structures, white background, female figure, female anatomy, high-cut underwear, speedo briefs, bikini lines, dark waist seams, female bottom cut, opaque human skin, fabric shorts, leggings, sports bra, double sole, split sole, detached sole, floating sole layer, barefoot, detailed human facial features, eyes, lips texture, ear lobes, featureless smooth sphere head, head distortion, long neck, distorted body, text, watermark, logo, lettering.`;
const P377 = `${K} A 3D fitness app illustration of a translucent soft teal-cyan mannequin, a man, seated on the floor in the 90/90 position, both knees dropped to one side, the PEAK of a 90/90 hip switch. EDIT Image 1 directly.

Image 1 is the previous frame and the base of this picture: the studio, the floor and its reflection, the light, the camera, the scale, the figure all come from it.

Image 2 is the ONLY authority on the END pose and the FULL RANGE of the LEGS and the TORSO. Move them until they match Image 2 exactly. Ignore the person's skin, hair, sports top and leggings, the grey wall, the plant, the exercise mat and the dumbbells - take only the pose. Invent nothing: nothing that is not in Image 1 or in Image 2 may appear. The ARMS do NOT follow Image 2 - they are written below.

Image 3 is ONLY a style reference: the translucent soft teal-cyan material, the shorts, the mannequin head, the sneakers. It must not change a single degree of anything.

VISUAL LOCK: translucent soft teal-cyan figure exactly as Image 1 - no opaque human skin. The shorts: translucent soft teal-cyan mid-thigh athletic shorts with one straight waistband, the same geometry as Image 1 - the reference's black shorts are NOT copied. Crisp 3D sneakers, each with ONE single solid contiguous sole. Clean seamless DARK BROWN studio background and dark brown glossy reflective floor, exactly as Image 1 - only the figure is teal; no walls, no structures.

CAMERA - exactly as Image 1: the same straight front view from low, the same scale. Nothing mirrored.

FROZEN - identical to Image 1, same pixels: the background and the studio, the floor and its reflection, the seat on the floor where it is, the scale.

THE MOTION: both knees drop together to the RIGHT of the picture, as in Image 2, into the 90/90 position: the figure's RIGHT leg (on the LEFT of the picture) lies in front with its outer side on the floor, the knee bent at 90 degrees, the shin across in front of the body; the figure's LEFT leg (on the RIGHT of the picture) lies to the side with its inner knee on the floor, the knee bent at 90 degrees, the shin and foot out to the RIGHT, the sole toward the camera. The torso stays upright and turns a little toward the RIGHT of the picture, over the front leg.

THE ARMS - not from Image 2: BOTH palms flat on the floor about 30 centimetres BEHIND the seat, the fingers pointing BACK, away from the camera; both arms straight, reaching back past the sides of the torso. The hands are NOT beside the thighs, NOT in front of the seat, NOT on the knees.

DEPTH ORDER - the front leg's shin is nearest, in front of the seat; the side leg is out to the RIGHT of the picture; both arms go back behind the body, mostly hidden behind the torso. Nothing that is farther from the camera is drawn over anything nearer.

THE FIGURE HAS EXACTLY TWO ARMS AND TWO LEGS. No other arm or hand anywhere.

FIGURE: the whole body is one uniform calm translucent soft teal-cyan; ONLY the outside of both upper thighs and the seat (the hip rotators) has a brighter soft aqua internal highlight - nothing else is brighter.

AVOID: amber body, orange tint, golden glow, black shorts, dark shorts, brief underwear, teal background, blue background, hands beside the thighs, hands in front of the seat, hand on the knee, hand reaching forward, knees up, legs straight, cross-legged, kneeling, standing, exercise mat, yoga mat, wall, plant, dumbbells, three arms, extra arm, extra hand, extra leg, extra limb, mutated limbs, blocky segmented muscles, zoom, camera moved, changed camera angle, mirrored image, flipped orientation, far limb drawn over the near limb, background walls, background structures, white background, female figure, female anatomy, high-cut underwear, speedo briefs, bikini lines, dark waist seams, female bottom cut, opaque human skin, fabric shorts, leggings, sports bra, double sole, split sole, detached sole, barefoot, detailed human facial features, eyes, lips texture, head distortion, long neck, distorted body, text, watermark, logo, lettering.`;
const W = (p, t) => { fs.mkdirSync(p.replace(/\/[^/]+$/, ''), { recursive: true }); fs.writeFileSync(p, t); };
if (process.argv[1].replace(/\\/g, '/').endsWith('/extra.mjs')) main();
function main() {
for (const f of F) W(D + f.dir + '/prompt-frame2.txt', edit(f));
W(D + 'x364/b/prompt-frame1.txt', F1);
W(D + 'x377/peak/prompt-frame2.txt', P377);
if (process.argv.includes('--stage')) {
  const cp = (a, b) => { if (fs.existsSync(D + a)) fs.copyFileSync(D + a, D + b); };
  cp('x364/b/ref-1.png', 'x364/b/ref-start.png'); cp('x364/b/ref-1-1024.png', 'x364/b/ref-start-1024.png');
  for (const f of [...F, { dir: 'x377/peak', prev: 'x377/v2/start.png', ref: 'x377/ref-end' }]) {
    cp(f.prev, f.dir + '/start.png'); cp(f.ref + '.png', f.dir + '/ref-end.png'); cp(f.ref + '-1024.png', f.dir + '/ref-end-1024.png');
  }
}
// the spec: what each new frame shows and the loop order
const LOOP = { x358: 'start, end, start, swap, start-mirrored, end-mirrored, start-mirrored, swap-mirrored (front view: the other side is the mirror, 0 credits)',
  x362: '1 plank, 2 row, 3 opened, 2 row (the way down is the way up)', x364: 'b: 1 hand on dumbbell, 2 bottom, 1, 3 near hand steps out, 4 far hand on dumbbell, 3 (shot B, redone: the walk is in depth)',
  x367: '1 plank, 2 near hand takes it, 3 dragged to the near side (the approved end), 4 hand back, 5 far hand takes it, 6 dragged back, then 1 - Asaf\'s own description, six steps',
  x377: 'one frame: the 90/90 peak, hands behind (rule 1: teal mobility)' };
fs.writeFileSync(D + 'video-12dec/spec-extra.md', '# The missing frames (12 Dec, rule 2) - source: extra.mjs\n\n' + F.map((f) => `- **${f.dir}** - ${f.what}. Edit of \`${f.prev}\`, pose from \`${f.ref}\`.`).join('\n')
  + '\n- **x364/b** frame 1 - new frame 1 from shot B (ref-1, 1132.0 s).\n- **x377/peak** - edit of `x377/v2/start.png` into the peak, the hands written in the prompt (Asaf: both palms ~30 cm behind the pelvis, fingers back).\n\n## Loops\n\n'
  + Object.entries(LOOP).map(([k, v]) => `- ${k}: ${v}`).join('\n') + '\n');
console.log('prompts', F.length + 2);
}
