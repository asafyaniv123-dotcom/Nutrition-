// node exercise-sheets/incoming-28nov/prompts-r2.mjs - frame 1, round 2 (Asaf, 28 Nov: regenerate x346 x161 x347 x348 x352 by the fixes on
//   review-frame1.html, and x350 for the first time). Same template and fixed wording as prompts.mjs; each entry carries the correction that
//   pose-parity named, read again off the reference crop. Writes <id>/prompt-frame1-r2.txt (round 1 stays as prompt-frame1.txt).
import fs from 'node:fs';
const EL = '<<<ce70bd4e-e33c-416c-97cd-3d9f7c02a603>>>';
const AVOID_BASE = 'extra arm, extra hand, extra leg, extra limb, three arms, three legs, mutated limbs, blocky segmented muscles, changed camera angle, mirrored image, flipped orientation, background walls, background structures, gym machines in the background, female anatomy, high-cut underwear, speedo briefs, bikini lines, dark waist seams, female bottom cut, opaque human skin, fabric shorts, black shorts, dark clothing, double sole, split sole, detached sole, floating sole layer, barefoot, socks without shoes, detailed human facial features, eyes, lips texture, ear lobes, featureless smooth sphere head, head distortion, long neck, distorted body, partial figure cut by the frame, text, watermark, logo, lettering, caption box';
const X = {
  x346: {
    what: 'a man standing on one leg on a low box holding one dumbbell upright at his chest, seen from above',
    ignore: "the person's skin, hair, clothes, socks, the rowing machine, the foam roller and the gym behind. The person's head is above the top edge of Image 2 - draw the figure's whole head, upright, above the shoulders where it belongs",
    only: 'one low dark box and one dumbbell, nothing else',
    camera: "a HIGH camera at about head height, in front of the figure and a little to the figure's right (the picture's left), looking DOWN at about 35 degrees, as in Image 2: the box top is seen from above as a wide parallelogram, the legs look short and the shoulders large. The box in the LOWER LEFT part of the picture, the figure standing on it, the whole figure from the top of the head to the box and the floor in the frame with margin all around. NOT a straight front view, NOT at knee height",
    depth: "the figure's left leg (on the RIGHT of the picture) is the standing leg on the box; the right leg (on the LEFT of the picture) hangs free BESIDE the box's left side edge, close to the box, its foot at about the height of the box top, just outside the box's left front corner. The dumbbell is held in front of the chest, both hands around its upper head.",
    name: 'the start of a curtsy step down',
    pose: "standing tall on the left leg on the box top, the left knee almost straight, the left foot flat on the box near its right side, toes pointing forward. The right leg hangs straight down beside the box, the knee only slightly bent, the right foot level with the box top and just beside its left edge, toes pointing down - close to the box, not out in front of it and not lower than the box top. The torso upright. Both elbows bent and close to the ribs, both hands cupping the top head of ONE dumbbell held vertically against the middle of the chest, the dumbbell's top at the chin. The head upright, looking forward and slightly down.",
    equip: 'one low dark box about knee high, square; one dark dumbbell held vertically at the chest.',
    support: 'only the left shoe, flat on the box top; nothing else touches anything.',
    glow: 'the front of the standing (left) thigh',
    glow2: 'the seat of the standing leg a little brighter',
    avoid: 'camera at knee height, straight front view, low camera, long legs, free foot far from the box, free foot below the box top, both feet on the box, right foot on the box, right foot on the floor, two dumbbells, dumbbell held horizontally, bent standing knee, head missing, head cut off, tilted torso',
  },
  x347: {
    what: 'a man standing on one leg with the other leg straight out to the side, its foot resting on a high bench, a dumbbell in one hand',
    ignore: "the person's skin, hair, clothes, socks, the low plyo box in front, the bag, the cardio machines and the windows",
    only: 'one high dark bench and one dumbbell, nothing else',
    camera: "a front three-quarter view at about knee height, the figure facing the camera turned slightly to the picture's right; the figure at the LEFT of the picture, the bench at the RIGHT; the whole figure, the raised leg, the raised foot and the bench in the frame with margin all around",
    depth: "the figure's right leg (on the LEFT of the picture) is the standing leg; the left leg (on the RIGHT of the picture) is raised straight out to the side toward the bench. The right hand is on the chest; the left hand hangs straight down in front of the body holding the dumbbell beside the standing right knee.",
    name: 'the start of a single-leg abducted contralateral dumbbell Romanian deadlift',
    pose: 'standing tall on the straight right leg, the right foot flat on the floor, toes forward. The left leg straight and raised out to the side, LEVEL with the floor, exactly at waist height and no higher - the left ankle at the same height as the waist, the leg a horizontal line from the waist to the bench. Its foot rests on its inner edge on the near end of the bench top. The torso upright. The right hand resting flat on the middle of the chest, the elbow down at the side. The left arm straight down, the hand holding ONE dumbbell, the dumbbell hanging just in front of the right knee. The head upright, looking straight at the camera.',
    equip: "one high dark bench, its top EXACTLY at the figure's waist height, to the right of the figure, its near end about one leg-length from the waist; one dark dumbbell in the left hand.",
    support: 'the right shoe on the floor; the left shoe on the bench top; nothing else touches anything.',
    glow: 'the back of the standing (right) thigh',
    glow2: 'the seat of the standing leg a little brighter',
    avoid: 'raised foot higher than the waist, raised leg slanting upward, bench higher than the waist, raised leg bent, raised foot on the floor, both feet on the floor, dumbbell in the right hand, two dumbbells, low box, torso bent forward at the start, standing leg bent',
  },
  x161: {
    what: 'a man sitting on the floor with his upper back against a padded box, a band around both thighs above the knees',
    ignore: "the person's skin, hair, clothes, socks, the earbud, the watch, the curtain, the weight plates and the racks",
    only: 'one padded dark box, one flat elastic band around both thighs and the floor, nothing else',
    camera: "a side view from the figure's left side at about knee height, slightly from the front; the box and the head at the LEFT of the picture, the feet at the RIGHT; the whole figure, the box and both feet in the frame with margin all around",
    depth: "the figure's left side is nearest the camera. The left leg is the working leg: knee bent HIGH, foot flat on the floor right under the knee. The right leg lies straight along the floor further from the camera, its shoe at the far right of the picture. The left arm is raised, its elbow on the top of the box and its fist at the side of the face; the right arm is behind the torso.",
    name: 'the start of a single-leg hip thrust',
    pose: 'sitting on the floor, the seat ON the floor close to the box, the upper back and the back of the shoulders leaning against the top edge of the box, the torso reclined well back, about 35 degrees from the floor - leaning back, NOT sitting up. The head is at about the height of the box top, just in front of it, tilted slightly back. The left knee bent sharply to about 60 degrees and raised high, the left knee the highest point of the legs, at about the height of the shoulders; the left shin vertical, the left foot flat on the floor DIRECTLY UNDER the knee, close to the seat. The right leg straight on the floor, extended forward and a little out, its heel on the floor, toes up. The left elbow raised and resting on the top of the box, the left fist beside the face at the cheek. One flat elastic band around both thighs just above the knees, stretched between them.',
    equip: 'one padded dark box about knee-high behind the upper back; one flat elastic band around both thighs just above the knees.',
    support: 'the seat on the floor; the upper back on the top edge of the box; the left elbow on the box top; the left shoe flat on the floor; the right heel on the floor; nothing else touches anything.',
    glow: 'the seat (gluteus maximus) of the working left leg',
    glow2: 'the back of the left thigh a little brighter',
    avoid: 'upright torso, sitting up straight, foot forward of the knee, low knee, seat lifted at the start, both knees bent, both feet planted, band on the ankles, band on the shins, band below the knees, no band, two bands, lying flat, bench instead of the box',
  },
  x348: {
    what: 'a figure on all fours with the knees hovering just above the mat',
    ignore: "the person's skin, hair, clothes, socks, the wooden wall panel and the column",
    only: 'one thin dark mat, nothing else',
    camera: "a straight side view from the figure's left side at about knee height; the head at the LEFT of the picture, the feet at the RIGHT; the whole figure and the mat in the frame with margin all around",
    depth: "the figure's left arm and left leg are nearest the camera; the right arm is directly behind the left arm, the right leg directly behind the left leg, parallel. Nothing crosses the midline.",
    name: 'a bear plank hover, held',
    pose: 'both hands flat on the mat directly under the shoulders, arms straight and vertical. The THIGHS EXACTLY VERTICAL: each knee directly below the waist, not behind it; the knees bent to 90 degrees and HOVERING a few centimetres above the mat - not touching it. The shins level with the mat, pointing straight back, the toes of both shoes tucked under and resting on the mat behind the knees. The back flat from the shoulders to the waist, the waist a little higher than the shoulders. The head in line with the spine, looking down at the mat just in front of the hands.',
    equip: 'one thin dark mat under the hands and feet.',
    support: 'both hands and the toes of both shoes on the mat; the knees do NOT touch the mat; nothing else touches anything.',
    glow: 'the abdominal wall',
    glow2: 'the front of the shoulders and the front of the thighs a little brighter',
    avoid: 'knees behind the waist, thighs slanting back, knees on the mat, kneeling, knees touching the floor, raised seat, rounded back, sagging back, arms bent, hands forward of the shoulders, feet flat, head up looking forward',
  },
  x352: {
    what: 'a man kneeling on a mat, sitting back on his heels, a barbell across his upper back, ready to jump',
    ignore: "the person's skin, hair, glasses, clothes and bare feet, the door and the wall",
    only: 'one thin dark mat on the floor and one bare barbell with a dark foam pad in the middle, nothing else',
    camera: "a front view at mat height, turned very slightly to the picture's right, the figure facing the camera; the kneeling figure in the LOWER part of the picture with a LARGE empty space above the head (room for a jump to come); the whole figure, the mat and the whole bar in the frame with margin all around",
    depth: 'both knees side by side on the mat, a little apart, facing the camera; both shins flat on the mat behind the knees. The bar lies across the back of the shoulders BEHIND the neck, its middle covered by a dark foam pad; both hands grip the bar CLOSE, each hand just outside its shoulder, elbows bent sharply and pointing down, the forearms short and steep.',
    name: 'the start of a weighted knee jump',
    pose: "kneeling on both knees on the mat, sitting back so the seat rests on the heels, the shins flat on the mat, the tops of the shoes resting on the mat, the soles facing up. The torso upright. A bare barbell (no plates) rests across the upper back behind the neck on a dark foam pad; both hands grip it narrow, just outside the shoulders, the hands HIGH at the level of the ears, the elbows bent sharply and pointing down. The bar slightly tilted down to the picture's right. The head upright, shifted a little toward the picture's right of the body's centre line and tilted very slightly to that side, looking straight forward.",
    equip: 'one bare barbell, no plates, a dark foam pad around its middle, across the upper back; one thin dark mat on the floor.',
    support: 'both knees, both shins and the tops of both shoes on the mat, the seat on the heels; the bar on the upper back; nothing else touches anything.',
    glow: 'the seat (gluteus maximus)',
    glow2: 'the front of both thighs a little brighter',
    avoid: 'wide grip, hands far out on the bar, hands below the shoulders, weight plates, dumbbells, bar in front of the neck, bar on the chest, standing, squatting, one knee up, toes tucked under, seat off the heels, door',
  },
  x350: {
    what: 'a man in a split-stance lunge hold, the toes of his front foot raised on a wedge, the back knee hovering just above the floor',
    ignore: "the person's skin, hair, clothes, socks, the bracelet, the 12-inch box, the red padded column, the gym machines and the yellow floor lines. Ignore the caption word in the middle of Image 2",
    only: 'one small dark slanted wedge under the front forefoot and the floor, nothing else',
    camera: "a front three-quarter view from in front of the figure and a little to the figure's right (the picture's left), at about waist height looking slightly down; the front foot and the wedge at the bottom LEFT of the picture, the back foot at the RIGHT behind; the whole figure from the head to both feet and the whole wedge in the frame with margin all around",
    depth: "the figure's right leg (on the LEFT of the picture) is the front leg, nearest the camera; the left leg (on the RIGHT of the picture) is the back leg, behind. The right arm hangs in front of the right thigh; the left hand hangs beside the left thigh.",
    name: 'a wedge split squat, held at the bottom',
    pose: 'a deep split stance held still. The front (right) foot: the ball and the toes up on the slope of a wedge, the heel down on the floor, toes pointing forward. The front knee bent to about 80 degrees and pushed FORWARD well past the toes, the front shin leaning forward. The back (left) knee bent to about 90 degrees and hovering just above the floor - not touching it - the back shin level with the floor, the back shoe on its toes, heel up. The torso upright, leaning very slightly forward, the shoulders over the front knee. The right hand hanging just in front of the front knee, fingers loose; the left arm hanging at the side, the hand by the back thigh. The head bent forward, looking down at the front foot.',
    equip: 'one small dark wedge (a slant board shaped like a low triangular prism) on the floor under the front forefoot, its high edge at the toes, no taller than a hand.',
    support: 'the front heel on the floor and the front toes on the wedge; the toes of the back shoe on the floor; the back knee does NOT touch the floor; nothing else touches anything.',
    glow: 'the front of the front (right) thigh',
    glow2: 'the seat of the front leg a little brighter',
    avoid: 'back knee on the floor, kneeling, standing up, front heel lifted, wedge under the heel, wedge under the back foot, front knee behind the toes, torso bent far forward, box, column, dumbbells, word, caption',
  },
};
const cap = (s) => s[0].toUpperCase() + s.slice(1);
for (const [id, e] of Object.entries(X)) {
  const p = `${EL} A 3D fitness app illustration of a translucent amber mannequin, ${e.what}.

Image 1 is ONLY a style reference: it only replaces the person with our mannequin - the translucent amber material, the transparent shorts, the mannequin head, the sneakers, the dark brown studio and glossy floor, the light. It must not change a single degree of the pose, the head angle or the camera. Use Image 1 strictly for body proportions, amber translucent material, transparent shorts, and clean studio. Use Image 2 ONLY for posture and gear grip.

Image 2 is the ONLY authority on the pose, the camera angle and the equipment. Copy Image 2 exactly. Ignore ${e.ignore}. Invent nothing: nothing that is not in Image 2 may appear - ${e.only}. Ignore the caption box with lettering in Image 2.

CAMERA - exactly as Image 2: ${e.camera}. 100% static camera, the same orientation as Image 2, nothing mirrored.

DEPTH ORDER - read from Image 2: ${e.depth}

POSE - exactly as Image 2 (${e.name}): ${cap(e.pose)} THE FIGURE HAS EXACTLY TWO ARMS AND TWO LEGS.

EQUIPMENT - exactly as Image 2: ${e.equip} Dark graphite with a thin amber edge light only, clearly different from the body.

SUPPORT: ${e.support}

FIGURE: VISUAL LOCK: translucent amber figure exactly as Image 1 - no opaque human skin. transparent amber mid-thigh athletic shorts with one straight waistband, exactly as in the CANONICAL-x106 anchor image (Image 1). Canonical mannequin head exactly as Image 1: bald, soft sculpted planes, no human detail. A short natural neck, the head close to the shoulders. Crisp 3D sneakers, each with ONE single solid contiguous sole. Smooth, even body surface. Clean seamless dark brown ambient background, dark glossy reflective floor with an amber reflection only. ${cap(e.glow)} lit noticeably brighter from inside - a warm brighter amber light, clearly visible but soft-edged, the same amber as the body, not yellow, not white; ${e.glow2}; everything else is the plain translucent amber material.

AVOID: ${e.avoid}, ${AVOID_BASE}.
`;
  fs.writeFileSync(`exercise-sheets/${id}/prompt-frame1-r2.txt`, p);
}
console.log(Object.keys(X).join(' '));
