// node exercise-sheets/variants-11dec/prompts-frame2.mjs - writes <id>/prompt-frame2.txt for the first variant batch (12 Dec, after Asaf
//   approved all five frame 1s by name, x334 and x56 included: "הכל מאושר אין צורך בניסיון נוסף"). Frame 2 is a direct EDIT of the approved
//   frame 1 (Image 1 = <id>/start.png), Image 2 = <id>/ref-end-1024.png, the ONLY authority on the END pose and the full range, Image 3 = the
//   CANONICAL-x106 anchor, style only. FROZEN = contact points and what the working muscle does not move; the active parts are free, with
//   numbers. x334 and x56 are built like x335 (Asaf, 11 Dec): x334 keeps frame 1's camera (Image 2's front camera is ignored), x56 pivots
//   on the heels. x233 goes to the top of the reference's range. Run ref-gate on every file before any credit.
import fs from 'node:fs';
const D = 'exercise-sheets/';
const HEAD = (what) => `<<<ce70bd4e-e33c-416c-97cd-3d9f7c02a603>>> A 3D fitness app illustration of a translucent amber mannequin, a man, at the END of ${what}. EDIT Image 1 directly.

Image 1 is the approved first frame and the base of this picture: the studio, the floor and its reflection, the light, the camera, the scale and the figure all come from it.

Image 2 is the ONLY authority on the END pose and the FULL RANGE. Move the active parts until they match Image 2 exactly. Ignore the person's skin, hair, clothes, bare feet, the white background and the faint pale logo behind the figure - take only the pose. Invent nothing: nothing that is not in Image 1 or in Image 2 may appear.

Image 3 is ONLY a style reference: the translucent amber material, the transparent amber mid-thigh athletic shorts with one straight waistband, the mannequin head, the sneakers. It must not change a single degree of anything.`;
const FIG = (glow) => `THE FIGURE HAS EXACTLY TWO ARMS AND TWO LEGS. No other arm or hand anywhere.

FIGURE: transparent amber mid-thigh athletic shorts with one straight waistband, exactly as in the CANONICAL-x106 anchor image (Image 3), unchanged from Image 1. Canonical mannequin head exactly as Image 3, unchanged from Image 1. Crisp 3D sneakers, each with ONE single solid contiguous sole. Smooth, even body surface. ${glow} - a warm brighter amber light, clearly visible but soft-edged, the same amber as the body, not yellow, not white; everything else is the plain translucent amber material.`;
const AV = 'zoom, camera moved, changed camera angle, mirrored image, flipped orientation, partial range of motion, sliding foot, foot position shift on X-axis, sneakers lifted off the floor, motion lines, arrows, three arms, extra arm, extra hand, extra leg, extra limb, mutated limbs, blocky segmented muscles, background walls, background structures, white background, female figure, female anatomy, high-cut underwear, speedo briefs, bikini lines, dark waist seams, female bottom cut, opaque human skin, fabric shorts, black shorts, dark clothing, double sole, split sole, detached sole, floating sole layer, barefoot, detailed human facial features, eyes, lips texture, featureless smooth sphere head, head distortion, long neck, distorted body, text, watermark, logo, lettering';
const P = {
  x232: `${HEAD('a band biceps curl')}

CAMERA - exactly as Image 1: the same front three-quarter view, the figure turned slightly to the RIGHT of the picture, the same scale. Nothing mirrored.

FROZEN - identical to Image 1, same pixels: the background and the studio, the floor and its reflection, both sneakers and the band under them, both legs, the shorts, the torso, the head and the neck - they do not move by a single pixel.

THE ONLY MOTION: both forearms swing up around the elbows until the elbows are fully bent, as in Image 2: each hand at the height of the front of its shoulder, the handles just in front of the shoulders, the palms facing back toward the shoulders. The upper arms stay where they are in Image 1, hanging straight down with the elbows against the sides of the ribs - the elbows do not move forward or out. FULL RANGE: the hands come all the way up to shoulder height, nothing short of it.

EQUIPMENT: the same band still passes flat under both soles exactly where it is in Image 1; from under each foot one strand rises in a single straight, now longer, line to the handle at that shoulder - in front of the thigh and the shorts, never through the hand, the arm or the body. Dark graphite with a thin amber edge light only.

${FIG('The front of both upper arms (biceps) lit noticeably brighter from inside')}

AVOID: elbows moving forward, elbows away from the ribs, upper arms lifted, shrugged shoulders, leaning back, torso swing, half curl, hands below the shoulders, band strand passing through the arm, band strand bent around the body, band anchored to a post, dumbbells, barbell, ${AV}.`,

  x233: `${HEAD('a band shrug')}

CAMERA - exactly as Image 1: the same front three-quarter view, the figure turned slightly to the RIGHT of the picture, the same scale. Nothing mirrored.

FROZEN - identical to Image 1, same pixels: the background and the studio, the floor and its reflection, both sneakers and the band under them, both legs, the shorts and the waist - they do not move by a single pixel. The head stays at exactly the same height and angle as in Image 1, not raised and not pushed forward.

THE ONLY MOTION: both shoulders rise straight up toward the ears to the TOP of the range shown in Image 2 - the tops of the shoulders about 4% of the figure's height higher than in Image 1, so the neck looks clearly shorter between the shoulders. The arms stay perfectly straight (the elbows do not bend) and rise together with the shoulders by the same distance, so the handles come up by the same amount beside the thighs. FULL RANGE: the shoulders as high as in Image 2, nothing short of it - the rise must be clearly visible.

EQUIPMENT: the same band still passes flat under both soles exactly where it is in Image 1; from under each foot one strand rises in a single straight line to the handle in the hand on that side, slightly longer than in Image 1. Dark graphite with a thin amber edge light only.

${FIG('The upper trapezius on both sides of the neck lit noticeably brighter from inside')}

AVOID: bent elbows, arm curl, head moving up, chin pushed forward, rolling shoulders, torso lean, knees bending, rising onto the toes, shoulders at the same height as Image 1, band strand passing through the body, dumbbells, barbell, ${AV}.`,

  x235: `${HEAD('a banded standing knee abduction in a half squat')}

CAMERA - exactly as Image 1: the same straight front view at waist height, the same scale. Nothing mirrored.

FROZEN - identical to Image 1, same pixels: the background and the studio, the floor and its reflection, both sneakers, the torso, the shorts' waistband, both arms with the fists together in front of the chest, the head and the neck. The figure stays at exactly the same height - this is not a squat; the waist does not go down or up.

THE ONLY MOTION: both knees push straight OUT to the sides against the band, as in Image 2: each knee moves outward by about 4% of the figure's height, so each knee now sits clearly outside the line of its ankle (in Image 1 it is above it). The thighs turn out from the top of the legs; the shins tilt so the feet stay exactly where they are. FULL RANGE: the knees as far apart as in Image 2, nothing short of it, nothing past it.

EQUIPMENT: the same closed loop band around both thighs just above the knees and below the hems of the shorts, now stretched wider, a straight band between the knees. Dark graphite with a thin amber edge light only.

${FIG('The outer sides of the upper thighs and the sides of the seat (gluteus medius) lit noticeably brighter from inside')}

AVOID: feet moving, feet turning out, deeper squat, standing up, torso lean, hands moving, arms opening, knees caving in, band above the shorts, band at the ankles, ${AV}.`,

  x334: `${HEAD('a kettlebell sumo deadlift - standing tall')}

CAMERA - exactly as Image 1: the same front three-quarter view, the figure facing the LEFT of the picture, the same scale. Image 2 is drawn from straight in front - IGNORE its camera and take ONLY the pose from it. Nothing mirrored.

FROZEN - identical to Image 1, same pixels: the background and the studio, the floor and its reflection, both sneakers on exactly the same spots, in the same wide stance with the toes turned out - they do not move by a single pixel.

THE ONLY MOTION: the whole body rises from the deep sumo position to standing tall, as in Image 2: the knees and the waist extend fully, the legs nearly straight and still wide apart, the torso fully upright and vertical, the chest up, the head slightly raised as in Image 2. Both arms hang straight down in front of the body, both hands still on the kettlebell handle, and the kettlebell now hangs between the legs at the height of the upper thighs, below the shorts. The figure keeps the same scale and the same soles; standing, it reaches near the top of the picture with a small margin above the head. FULL RANGE: fully upright, nothing short of it, no leaning back past vertical.

EQUIPMENT: the same single kettlebell from Image 1, the same size, dark graphite with a thin amber edge light only, now off the floor and hanging from both hands between the thighs.

${FIG('The seat (gluteus maximus) lit noticeably brighter from inside, the front of the thighs a little brighter')}

AVOID: feet moving, narrower stance, kettlebell still on the floor, kettlebell in one hand, two kettlebells, bent elbows, arm curl, half standing, leaning back, rounded back, straight front camera, camera turned to the front, figure cut off at the top, ${AV}.`,

  x56: `${HEAD('a suspension trainer row')}

CAMERA - exactly as Image 1: the same side view, the figure facing the RIGHT of the picture, the same scale. Nothing mirrored.

FROZEN - identical to Image 1, same pixels: the background and the studio, the floor and its reflection, both sneakers with the heels on exactly the same spots on the floor - they do not move by a single pixel. The strap anchor stays at the same point above the top-right edge of the picture.

THE ONLY MOTION: the whole body rotates forward as ONE rigid straight plank around the fixed heels, as in Image 2: from leaning back about 25 degrees to nearly upright, about 7 degrees back from vertical - the body still one straight line from the heels to the head, no bend at the waist. The elbows bend fully and pull back past the torso, the hands with the handles come in beside the lower chest, the shoulder blades squeezed together, the head in line with the body. FULL RANGE: the hands all the way in to the chest and the body nearly upright, as in Image 2, nothing short of it.

EQUIPMENT: the same two straps from the same anchor point at the top right, each one straight and taut from the anchor to its handle, the same length as in Image 1 - the handles are nearer the anchor only because the body came forward. Dark graphite with a thin amber edge light only.

${FIG('The middle of the upper back between the shoulder blades and the back of the shoulders lit noticeably brighter from inside')}

AVOID: heels moving, feet sliding, toes moving, bending at the waist, sagging waist, body still leaning far back, arms still straight, hands far from the chest, slack straps, strap passing through the body, second anchor, ${AV}.`,
};
for (const [id, t] of Object.entries(P)) { fs.writeFileSync(D + id + '/prompt-frame2.txt', t + '\n'); console.log(id, t.length); }
