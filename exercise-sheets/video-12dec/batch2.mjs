// node exercise-sheets/video-12dec/batch2.mjs - video batch 2 (ten exercises, 12 Dec): ONE source for spec-batch2.md and every
//   <id>/prompt-frame1.txt. No analysis-chat spec came for this batch, so the spec is written here from the contact sheets
//   (sheets/<name>_NN.jpg, source time stamped) and the full-size candidates (cand.mjs); crop-batch2.mjs cuts at these seconds.
//   Every limb is named twice - near/far AND the figure's own right/left (protocol rule 2). 0 credits.
import fs from 'node:fs';
const D = 'exercise-sheets/';
export const B = [
  { id: 'x373', name: 'Standing Torso Twists', he: 'סיבובי גו בעמידה', sheet: 'twists', p: 'teal', start: '00:01:12.48', end: '00:01:13.48',
    shot: 'one shot 1:05-1:20, straight front view', loop: 'start → end → start → end flipped (front view: the other side is a flip)',
    what: 'standing with the feet wider than the shoulders, arms straight out to the sides at shoulder height',
    endWhat: 'torso turned about 60° to the figure\'s RIGHT (the left of the picture), both arms swinging with it; the LEFT heel lifts and pivots',
    title: 'standing tall with both arms straight out to the sides, at the start of a standing torso twist',
    camera: 'a straight front view at chest height; the whole figure from the head to the soles and both hands in the frame with margin all around.',
    depth: 'both legs at the same depth; the figure\'s RIGHT arm reaches out to the LEFT of the picture, its LEFT arm to the RIGHT of the picture, both at the same depth as the shoulders; nothing crosses the midline.',
    pose: 'standing tall, the feet about one and a half shoulder-widths apart, flat on the floor, the toes turned a little out, the legs straight. Both arms straight and level, raised out to the sides at shoulder height, the palms facing down, the fingers long. The torso upright and facing the camera, the head level, looking straight at the camera.',
    support: 'both soles flat on the floor; nothing else touches anything.',
    glow: 'the two sides of the waist (the obliques, both sides equally)',
    avoid: 'arms down, arms raised above the head, bent elbows, torso turned, feet together' },
  { id: 'x375', name: 'Reverse Lunge with Overhead Reach', he: 'לאנג׳ אחורי עם הושטה מעל הראש', sheet: 'lungereach', p: 'teal', start: '00:02:06.48', end: '00:02:10.48',
    shot: 'one shot 2:06-2:15, side view, facing the right of the picture', loop: 'one-leg loop (side view, alternating: the other leg would be the far one)',
    what: 'standing tall side-on, hands on the waist', endWhat: 'deep reverse lunge, the back leg long behind on the ball of the foot, both arms straight overhead',
    title: 'standing tall side-on with both hands on the waist, at the start of a reverse lunge with an overhead reach',
    camera: 'a straight side view at waist height; the figure faces the RIGHT of the picture; the whole figure from the head to the soles in the frame with margin all around, and room on the LEFT of the picture for a long step back.',
    depth: 'the figure\'s LEFT side is NEARER the camera: its LEFT leg and LEFT arm are in front, its RIGHT leg and RIGHT arm are behind them, farther from the camera, mostly hidden by the body. The near LEFT elbow points back toward the LEFT of the picture.',
    pose: 'standing tall and upright, the feet together under the body, flat on the floor, the legs straight. Both hands rest on the sides of the waist, the elbows bent and pointing back. The chest lifted, the head level, looking ahead toward the RIGHT of the picture.',
    support: 'both soles flat on the floor; nothing else touches anything.',
    glow: 'the front of the near (LEFT) hip and the upper thigh (the hip flexor)',
    avoid: 'lunge at the start, arms raised at the start, front view, facing the camera, feet apart' },
  { id: 'x376', name: 'Wrist Mobility on All Fours', he: 'מוביליטי לשורשי כף היד', sheet: 'wrists', p: 'teal', start: '00:03:42.48', end: '00:03:43.48',
    shot: 'one shot 3:35-4:03, side view, head to the left of the picture', loop: 'start → end → start (the near hand turns over and back)',
    what: 'all fours, hands flat under the shoulders, the fingers forward', endWhat: 'the near (RIGHT) hand turned over, the back of the hand down, the fingers pointing back toward the knees',
    title: 'on all fours, hands flat on the floor, at the start of a wrist mobility drill',
    camera: 'a straight side view from low, at the height of the shoulders; the head is on the LEFT of the picture; the whole figure from the head to the toes in the frame with margin all around.',
    depth: 'the figure\'s RIGHT side is NEARER the camera: its RIGHT arm and RIGHT leg are in front; its LEFT arm and LEFT leg are behind them, farther from the camera, partly hidden. Nothing crosses.',
    pose: 'on all fours: the knees on the floor directly under the seat, the shins flat on the floor behind, the toes tucked under. Both arms straight and vertical, the hands flat on the floor directly under the shoulders, the fingers spread and pointing forward toward the LEFT of the picture. The back flat and level, the head in line with the back, looking down at the floor.',
    support: 'both hands flat, both knees and the tucked toes on the floor.',
    glow: 'the near (RIGHT) forearm and wrist',
    avoid: 'plank, knees lifted, rounded back, sagging back, hands in front of the shoulders, fists, fingers pointing sideways' },
  { id: 'x377', name: '90/90 Hip Switch', he: 'החלפת ירכיים 90/90', sheet: 'ninety', p: 'teal', start: '00:04:21.48', end: '00:04:20.48',
    shot: 'one shot 4:20-4:23, front view, low camera', loop: 'start → end → start → end flipped (front view: the other side is a flip)',
    what: 'seated, both knees up and wide apart, feet flat and wide, hands on the floor behind', endWhat: 'both knees dropped to the figure\'s RIGHT (the left of the picture) into 90/90, torso turned with them',
    title: 'seated on the floor with both knees bent up and the feet wide, at the start of a 90/90 hip switch',
    camera: 'a straight front view from low, a little above the floor; the whole figure, both feet and both hands in the frame with margin all around.',
    depth: 'both legs at the same depth, spread to the sides: the figure\'s RIGHT foot on the LEFT of the picture, its LEFT foot on the RIGHT of the picture; both hands on the floor just behind and beside the seat.',
    pose: 'seated upright on the floor. Both knees bent up to about 90 degrees and open wide, the knees pointing up and a little outward; both soles flat on the floor, far apart, wider than the shoulders. Both arms reach BACK behind the body, straight, the hands flat on the floor about a forearm\'s length BEHIND the seat, the fingers pointing back - the hands are NOT beside the thighs and NOT in front of the seat; from the front only the arms are seen going back past the sides of the torso. The torso upright, leaning back a little, the head turned slightly toward the LEFT of the picture.',
    support: 'the seat and both soles on the floor, both hands on the floor behind.',
    glow: 'the outside of both upper thighs and the seat (the hip rotators)',
    avoid: 'hands beside the thighs, hands in front of the seat, hands between the legs, legs straight, cross-legged, knees together, kneeling, standing, chair, bench' },
  { id: 'x358', name: 'Hybrid Dumbbell Squat', he: 'סקוואט היברידי עם משקולות', sheet: 'hybridsquat', p: 'amber', start: '00:05:50.48', end: '00:05:51.48',
    shot: 'one shot, straight front view', loop: 'start → end → start → end flipped (front view; "Alt." = the other side is a flip)',
    what: 'standing wide, the LEFT dumbbell racked at the left shoulder, the RIGHT dumbbell hanging by the right thigh', endWhat: 'deep sumo squat, thighs about level, the hanging dumbbell near the floor between the feet',
    title: 'standing wide with one dumbbell at the shoulder and one hanging, at the start of a hybrid dumbbell squat',
    camera: 'a straight front view at chest height; the whole figure from the head to the soles and both dumbbells in the frame with margin all around.',
    depth: 'both legs at the same depth; the figure\'s LEFT arm (on the RIGHT of the picture) is bent, its dumbbell racked on the LEFT shoulder; the figure\'s RIGHT arm (on the LEFT of the picture) hangs straight down beside the RIGHT thigh. Nothing crosses the midline.',
    pose: 'standing tall, the feet wide - about one and a half shoulder-widths - the toes turned out, the legs straight. The LEFT hand holds a dumbbell vertical at the front of the LEFT shoulder, the LEFT elbow down and in front of the ribs. The RIGHT arm fully straight, the RIGHT hand holding a dumbbell horizontal beside the outside of the RIGHT thigh. The torso upright, looking straight at the camera.',
    equipment: 'TWO hexagonal dumbbells: one racked vertical at the LEFT shoulder, one hanging horizontal in the RIGHT hand. Dark graphite hexagonal dumbbells with a thin amber edge light only, clearly different from the body.',
    support: 'both soles flat on the floor; the dumbbells touch nothing but the hands and the left shoulder.',
    glow: 'the front of both thighs and the seat',
    avoid: 'both dumbbells at the shoulders, both dumbbells hanging, squatting at the start, narrow stance, overhead press, barbell' },
  { id: 'x359', name: 'Cross-Body Romanian Deadlift', he: 'דדליפט רומני מוצלב', sheet: 'crossrdl', p: 'amber', start: '00:10:49.48', end: '00:10:48.48',
    shot: 'one shot 10:45-11:00, side view, facing the right of the picture', loop: 'one-side loop (side view, alternating: the other side is the far one)',
    what: 'standing tall side-on, a dumbbell in each hand in front of the thighs', endWhat: 'hip hinge, back flat about 20° above horizontal; one dumbbell reaches down across to the floor by the opposite foot, the other hangs by the knee',
    title: 'standing tall side-on holding a dumbbell in each hand, at the start of a cross-body Romanian deadlift',
    camera: 'a straight side view at waist height; the figure faces the RIGHT of the picture; the whole figure from the head to the soles and both dumbbells in the frame with margin all around.',
    depth: 'the figure\'s LEFT side is NEARER the camera: its LEFT leg and LEFT arm are in front; its RIGHT leg and RIGHT arm are behind them, farther from the camera. Both arms hang straight down in front of the thighs, the near LEFT dumbbell drawn over the far RIGHT one.',
    pose: 'standing tall, the feet hip-width apart under the body, flat on the floor, the knees soft. Both arms fully straight, hanging down in front of the thighs, each hand holding a dumbbell horizontal against the front of the thigh. The torso upright, the shoulders back, the head level, looking ahead toward the RIGHT of the picture.',
    equipment: 'TWO hexagonal dumbbells, one in each hand, horizontal, in front of the thighs. Dark graphite hexagonal dumbbells with a thin amber edge light only, clearly different from the body.',
    support: 'both soles flat on the floor; the dumbbells do not touch the floor.',
    glow: 'the back of both thighs and the seat',
    avoid: 'bent forward at the start, dumbbells on the floor, front view, facing the camera, barbell, wide stance' },
  { id: 'x362', name: 'Dumbbell Plank Opener', he: 'פתיחה מפלאנק עם משקולת', sheet: 'plankopener', p: 'amber', start: '00:13:41.48', end: '00:13:44.48',
    shot: 'shot A 13:40-13:48, side view from behind and a little above, head to the right of the picture', loop: '"Alt." = the other side is a flip (start → end → start → end flipped)',
    what: 'high plank, the far RIGHT hand on a dumbbell on the floor, feet wide', endWhat: 'rotated open into a side plank on the near LEFT hand, the dumbbell pressed straight up over the shoulder, the back to the camera',
    title: 'in a high plank with one hand on a dumbbell, at the start of a dumbbell plank opener',
    camera: 'a side view from low and a little behind the figure; the head is on the RIGHT of the picture, the feet on the LEFT; the whole figure, both hands and the dumbbell in the frame with margin all around.',
    depth: 'the figure\'s LEFT side is NEARER the camera: its LEFT arm and LEFT leg are in front; its RIGHT arm and RIGHT leg are behind them, farther from the camera. The far RIGHT hand holds the dumbbell on the floor just beyond the near LEFT hand.',
    pose: 'a high plank: the body one straight line from the head to the heels, the feet wide apart on the balls of the feet. Both arms straight and vertical under the shoulders. The near LEFT hand flat on the floor; the far RIGHT hand closed around the handle of a dumbbell standing on the floor under the RIGHT shoulder. The head in line with the body, looking down.',
    equipment: 'ONE hexagonal dumbbell, on the floor under the far RIGHT hand. Dark graphite hexagonal dumbbell with a thin amber edge light only, clearly different from the body.',
    support: 'the near LEFT hand flat on the floor, the far RIGHT hand on the dumbbell, both feet on the balls of the feet.',
    glow: 'the middle of the trunk (the abdominals) and the far shoulder',
    avoid: 'side plank at the start, dumbbell raised at the start, knees on the floor, seat raised high, sagging trunk, front view' },
  { id: 'x363', name: 'Bear Plank Row', he: 'חתירה בפלאנק דוב', sheet: 'bearrows', p: 'amber', start: '00:14:52.48', end: '00:14:54.48',
    shot: 'shot B 14:51-15:00, front three-quarter view from high', loop: 'start → end → start (one side; the other side is a flip)',
    what: 'bear position, knees bent under the seat just off the floor, both hands on two dumbbells', endWhat: 'the far RIGHT dumbbell rowed up to the ribs, the elbow high',
    title: 'in a bear position with both hands on two dumbbells, at the start of a bear plank row',
    camera: 'a front three-quarter view from HIGH above, looking down at about 35 degrees; the figure faces the RIGHT of the picture and turns toward the camera; the whole figure and both dumbbells in the frame with margin all around.',
    depth: 'the figure\'s LEFT side is NEARER the camera: its LEFT arm and LEFT leg are in front, on the LEFT of the picture; its RIGHT arm and RIGHT leg are farther from the camera, behind. Each hand grips its own dumbbell; the far RIGHT dumbbell is beyond the near LEFT one.',
    pose: 'a bear position: both knees bent about 90 degrees, under the seat, hovering just above the floor; the feet on the balls of the feet, hip-width apart. Both arms straight and vertical under the shoulders, each hand closed around the handle of a dumbbell lying on the floor. The back flat and level, the head in line, looking down between the hands.',
    equipment: 'TWO hexagonal dumbbells lying on the floor, one under each hand, parallel. Dark graphite hexagonal dumbbells with a thin amber edge light only, clearly different from the body.',
    support: 'both hands on the dumbbells, both feet on the balls of the feet; the knees do NOT touch the floor.',
    glow: 'the upper back and the back of the far RIGHT shoulder',
    avoid: 'knees on the floor, high plank, straight legs, rowing at the start, side view, barbell' },
  { id: 'x372', name: 'Plank Toe Touch', he: 'נגיעה בבהונות מפלאנק', sheet: 'toetouch', p: 'amber', start: '00:15:49.48', end: '00:15:50.48',
    shot: 'shot B 15:46-15:56, front three-quarter view from high', loop: '"Alt." = start → end → start → end flipped',
    what: 'high plank with the seat a little raised, hands on two dumbbells, feet wide', endWhat: 'seat high in a pike, the far RIGHT hand reaching under to the near LEFT foot',
    title: 'in a wide-footed high plank with both hands on two dumbbells, at the start of a plank toe touch',
    camera: 'a front three-quarter view from HIGH above, looking down at about 35 degrees; the figure faces the RIGHT of the picture and turns toward the camera; the whole figure and both dumbbells in the frame with margin all around.',
    depth: 'the figure\'s LEFT side is NEARER the camera: its LEFT arm and LEFT leg are in front, on the LEFT of the picture; its RIGHT arm and RIGHT leg are farther from the camera. Each hand grips its own dumbbell; the far RIGHT dumbbell is beyond the near LEFT one.',
    pose: 'a high plank with the seat raised a little above the line of the body; the legs straight, the feet wide apart - wider than the shoulders - on the balls of the feet. Both arms straight, each hand closed around the handle of a dumbbell lying on the floor under the shoulder. The head down, looking at the floor between the hands.',
    equipment: 'TWO hexagonal dumbbells lying on the floor, one under each hand, parallel. Dark graphite hexagonal dumbbells with a thin amber edge light only, clearly different from the body.',
    support: 'both hands on the dumbbells, both feet on the balls of the feet.',
    glow: 'the middle of the trunk (the abdominals)',
    avoid: 'knees on the floor, pike at the start, hand off the dumbbell at the start, feet together, side view, barbell' },
  { id: 'x361', name: 'B-Stance Glute Bridge', he: 'גשר ישבן B-stance', sheet: 'bstance', p: 'amber', start: '00:23:46.48', end: '00:23:45.48',
    shot: 'one shot 23:45-24:20, side view, low, head to the right of the picture', loop: 'one-side loop (OPP is its own side, not a flip of a side view)',
    what: 'lying on the back, knees bent, feet flat, a dumbbell held on the lower belly with both hands, seat on the floor', endWhat: 'seat lifted, one straight line from the shoulders to the knees',
    title: 'lying on the back with the knees bent and a dumbbell held on the lower belly, at the start of a B-stance glute bridge',
    camera: 'a straight side view from low, a little above the floor; the head is on the RIGHT of the picture, the feet on the LEFT; the whole figure, both feet and the dumbbell in the frame with margin all around.',
    depth: 'the figure\'s RIGHT side is NEARER the camera: its RIGHT leg and RIGHT arm are in front; its LEFT leg and LEFT arm are behind them, farther from the camera. Both hands hold the one dumbbell on the lower belly.',
    pose: 'lying on the back, the shoulders and the head on the floor. Both knees bent to about 70 degrees and pointing up; both soles flat on the floor near the seat, one foot a little ahead of the other. The seat on the floor. Both hands hold one dumbbell horizontal across the lower belly, the elbows bent beside the body.',
    equipment: 'ONE hexagonal dumbbell held across the lower belly with both hands. Dark graphite hexagonal dumbbell with a thin amber edge light only, clearly different from the body.',
    support: 'the back, the head, the seat and both soles on the floor.',
    glow: 'the seat and the back of the thighs',
    avoid: 'seat lifted at the start, legs straight, sitting up, standing, bench, barbell' },
];

export const F2 = {
 "x373": {
  "at": "at the END of a standing torso twist, turned to its RIGHT",
  "cam": "the same straight front view at chest height, the same scale. Nothing mirrored: the figure turns toward the LEFT of the picture, as in Image 2.",
  "frozen": "the background and the studio, the floor and its reflection, the figure's RIGHT foot (on the LEFT of the picture) flat on the floor exactly where it is, the pelvis height and the scale.",
  "motion": "the torso and the shoulders turn about 60 degrees to the figure's RIGHT (toward the LEFT of the picture), as in Image 2; both arms swing with the shoulders: the figure's LEFT arm comes across in front of the chest, straight, pointing toward the LEFT of the picture at shoulder height; the figure's RIGHT arm swings back on the far side, the elbow bent. The head turns with the shoulders. The LEFT foot (on the RIGHT of the picture) pivots on its ball, the LEFT heel lifted. FULL RANGE: the shoulders turned as far as in Image 2.",
  "depth": "the LEFT arm (now nearer, crossing in front of the chest) is drawn over the torso; the RIGHT arm (farther, behind the turned shoulders) is partly hidden by the torso. Nothing that is farther from the camera is drawn over anything nearer.",
  "avoid": "turning to the other side, arms above the head, both feet moving, stepping, torso bending sideways"
 },
 "x375": {
  "at": "at the BOTTOM of a reverse lunge with both arms reaching straight overhead",
  "cam": "the same straight side view at waist height, the same scale; the figure still faces the RIGHT of the picture. Nothing mirrored.",
  "frozen": "the background and the studio, the floor and its reflection, the figure's RIGHT foot (FARTHER from the camera, the front foot) flat on the floor exactly where it is, the scale.",
  "motion": "the figure's LEFT leg (NEARER the camera) steps far back toward the LEFT of the picture into a deep reverse lunge, as in Image 2: the LEFT knee low, just above the floor, the LEFT leg long behind on the ball of the foot; the RIGHT knee (farther, front) bent about 90 degrees over the RIGHT foot. Both arms rise straight overhead, the hands together above the head, the arms beside the ears. The torso upright, the chest lifted. FULL RANGE: the back knee as low and the arms as high as in Image 2.",
  "depth": "the LEFT leg (nearer) is drawn in front of the RIGHT leg where they cross; the LEFT arm (nearer) in front of the RIGHT arm overhead. Nothing that is farther from the camera is drawn over anything nearer.",
  "avoid": "forward lunge, front foot moving, knee on the floor, arms forward, arms bent, torso leaning forward"
 },
 "x376": {
  "at": "at the END of a wrist mobility drill on all fours, the near hand turned around",
  "cam": "the same straight side view from low, the same scale; the head still on the LEFT of the picture. Nothing mirrored.",
  "frozen": "the background and the studio, the floor and its reflection, both knees, both shins and both feet, the seat, the figure's LEFT hand (FARTHER from the camera) flat on the floor exactly where it is, the scale.",
  "motion": "ONLY the figure's RIGHT hand (NEARER the camera) turns around on the floor, as in Image 2: its fingers now point BACK toward the knees (toward the RIGHT of the picture), the palm still flat on the floor under the RIGHT shoulder; the RIGHT elbow straight; the shoulders shift a little back over the seat. FULL RANGE: the fingers pointing straight back, as in Image 2.",
  "depth": "the RIGHT arm (nearer) stays in front of the LEFT arm (farther). Nothing that is farther from the camera is drawn over anything nearer.",
  "avoid": "both hands turning, hand lifted off the floor, fist, knees moving, back rounding, plank"
 },
 "x377": {
  "at": "at the END of a 90/90 hip switch, both knees dropped to its RIGHT",
  "cam": "the same straight front view from low, the same scale. Nothing mirrored: the knees drop toward the LEFT of the picture, as in Image 2.",
  "frozen": "the background and the studio, the floor and its reflection, the seat on the floor exactly where it is, the scale.",
  "motion": "both knees drop toward the figure's RIGHT (the LEFT of the picture) into 90/90, as in Image 2: the RIGHT leg lies on the floor in front, bent 90 degrees, its knee pointing to the lower LEFT of the picture; the LEFT leg lies on the floor behind, bent 90 degrees, its foot out on the RIGHT of the picture. The torso stays upright and turns toward the RIGHT of the picture, the LEFT hand reaching down toward the LEFT foot. FULL RANGE: both knees fully down on the floor, as in Image 2.",
  "depth": "the RIGHT leg (front) is drawn in front of the LEFT leg where they meet. Nothing that is farther from the camera is drawn over anything nearer.",
  "avoid": "knees up, legs straight, cross-legged, kneeling, standing, seat lifted"
 },
 "x358": {
  "at": "at the BOTTOM of a hybrid dumbbell squat",
  "cam": "the same straight front view at chest height, the same scale. Nothing mirrored.",
  "frozen": "the background and the studio, the floor and its reflection, both sneakers flat on the floor exactly where they are, both dumbbells (only carried down with the hands), the scale.",
  "motion": "the figure squats straight down into a deep sumo squat, as in Image 2: the thighs about level with the floor, the knees pushed out over the toes, the torso upright. The LEFT dumbbell (on the RIGHT of the picture) stays racked vertical at the LEFT shoulder. The RIGHT arm (on the LEFT of the picture) stays fully straight, hanging down between the knees, its dumbbell just above the floor. FULL RANGE: the thighs as low as in Image 2.",
  "depth": "both legs at the same depth; the hanging RIGHT arm and its dumbbell are in front of the seat, between the knees. Nothing that is farther from the camera is drawn over anything nearer.",
  "avoid": "feet moving, half squat, both dumbbells at the shoulders, leaning forward, knees caving in"
 },
 "x359": {
  "at": "at the BOTTOM of a cross-body Romanian deadlift",
  "cam": "the same straight side view at waist height, the same scale; the figure still faces the RIGHT of the picture. Nothing mirrored.",
  "frozen": "the background and the studio, the floor and its reflection, both sneakers flat on the floor exactly where they are, the scale.",
  "motion": "the figure hinges forward at the hip joint, as in Image 2: the seat moves back, the back flat at about 20 degrees above horizontal, the knees soft. The figure's RIGHT arm (FARTHER from the camera) reaches straight down across the body, its dumbbell just above the floor in front of the toes. The figure's LEFT arm (NEARER the camera) stays straight, its dumbbell beside the knees, a little behind the legs. The head in line with the back. FULL RANGE: the torso as low as in Image 2.",
  "depth": "the LEFT arm (nearer) and its dumbbell are drawn in front of the legs; the RIGHT arm (farther) is partly hidden behind the torso and the near leg. Nothing that is farther from the camera is drawn over anything nearer.",
  "avoid": "rounded back, squatting, knees bent deep, feet moving, standing tall, dumbbells touching the floor"
 },
 "x362": {
  "at": "at the TOP of a dumbbell plank opener, rotated open into a side plank with the dumbbell pressed up",
  "cam": "the same low side view from a little behind, the same scale; the head still on the RIGHT of the picture. Nothing mirrored.",
  "frozen": "the background and the studio, the floor and its reflection, the figure's LEFT hand (NEARER the camera) flat on the floor exactly where it is, both sneakers where they are, the scale.",
  "motion": "the figure rotates open onto the LEFT hand into a side plank, as in Image 2: the chest turns away from the camera and the BACK turns toward the camera; the figure's RIGHT arm (FARTHER from the camera) lifts the dumbbell off the floor and presses it straight up above the RIGHT shoulder, the arm vertical. The feet roll onto their sides, staggered. The body one straight line from the head to the feet. FULL RANGE: the RIGHT arm fully vertical, as in Image 2.",
  "depth": "the back now faces the camera; the RIGHT arm rises on the far side and is seen above the torso; the LEFT supporting arm stays in front. Nothing that is farther from the camera is drawn over anything nearer.",
  "avoid": "chest toward the camera, knees on the floor, dumbbell still on the floor, bent raised arm, seat sagging, three arms"
 },
 "x363": {
  "at": "at the TOP of a bear plank row with its RIGHT arm",
  "cam": "the same high front three-quarter view looking down, the same scale. Nothing mirrored.",
  "frozen": "the background and the studio, the floor and its reflection, the figure's LEFT arm (NEARER the camera) straight with its hand on its dumbbell, both knees hovering, both feet, the pelvis, the flat back, the head, the scale.",
  "motion": "ONLY the figure's RIGHT arm (FARTHER from the camera, its hand on the dumbbell on the RIGHT of the picture) rows, as in Image 2: the RIGHT hand lifts THAT dumbbell - the one on the RIGHT of the picture - off the floor; the RIGHT elbow bends and drives up past the far side of the torso, the dumbbell rising to beside the lower ribs. The figure's LEFT hand (NEARER the camera) stays closed on its own dumbbell on the floor on the LEFT of the picture, exactly as in Image 1. EXACTLY TWO DUMBBELLS in the picture: one still on the floor under the LEFT hand, one in the RIGHT hand at the ribs - the floor under the RIGHT shoulder is now empty. The shoulders stay square, the knees stay hovering. FULL RANGE: the elbow as high as in Image 2.",
  "depth": "the RIGHT arm (farther) and its dumbbell rise on the far side of the torso: the torso partly covers them. Nothing that is farther from the camera is drawn over anything nearer.",
  "avoid": "the left arm moving, knees on the floor, torso twisting, seat rising, both arms rowing, a third dumbbell"
 },
 "x372": {
  "at": "at the END of a plank toe touch, one hand reaching to the opposite foot",
  "cam": "the same high front three-quarter view looking down, the same scale. Nothing mirrored.",
  "frozen": "the background and the studio, the floor and its reflection, the figure's LEFT hand (NEARER the camera) on its dumbbell, both sneakers where they are, the scale.",
  "motion": "the seat rises high into a pike, as in Image 2, and the figure's RIGHT hand (FARTHER from the camera), still holding its dumbbell, reaches under the body back toward the LEFT (nearer) ankle; the head drops between the arms. FULL RANGE: the hand at the LEFT ankle and the seat as high as in Image 2.",
  "depth": "the RIGHT arm (farther) reaches under the body, partly hidden by the LEFT arm and the LEFT leg; nothing that is farther from the camera is drawn over anything nearer.",
  "avoid": "both hands off the floor, knees on the floor, feet moving, touching the wrong foot, a third dumbbell"
 },
 "x361": {
  "at": "at the TOP of a B-stance glute bridge",
  "cam": "the same straight low side view, the same scale; the head still on the RIGHT of the picture. Nothing mirrored.",
  "frozen": "the background and the studio, the floor and its reflection, the head and the shoulders on the floor, both sneakers flat on the floor exactly where they are, the scale.",
  "motion": "the seat lifts off the floor, as in Image 2, until the body is one straight line from the shoulders to the knees; the knees bent about 90 degrees over the feet. Both hands keep the one dumbbell across the lower belly, carried up with it. FULL RANGE: the seat as high as in Image 2.",
  "depth": "the RIGHT leg (nearer) stays in front of the LEFT leg (farther). Nothing that is farther from the camera is drawn over anything nearer.",
  "avoid": "feet moving, shoulders lifting, seat on the floor, arched lower back, dumbbell moving off the belly"
 }
};

const AMBER_STYLE = 'Image 1 is ONLY a style reference: it only replaces the person with our mannequin - the translucent amber material, the transparent shorts, the mannequin head, the sneakers, the dark brown studio and glossy floor, the light. It must not change a single degree of the pose, the head angle or the camera.';
const TEAL_STYLE = 'Image 1 is ONLY a style reference: it only replaces the person with our mannequin - the translucent soft teal-cyan material, the shorts, the mannequin head, the sneakers, the dark brown studio and glossy floor, the light. It must not change a single degree of the pose, the head angle or the camera.';
const AUTH = (eq) => `Image 2 is the ONLY authority on the pose, the camera angle${eq ? ' and the equipment' : ''}. Copy Image 2 exactly. Ignore the person's skin, hair, sports top and leggings, the grey wall, the plant, the exercise mat and anything lying on the floor that the pose does not use. The person in Image 2 is a woman - draw the same mannequin man as Image 1, in exactly her pose. Invent nothing: nothing that is not in Image 2 may appear - no exercise mat, no yoga mat, no bench, no wall, no text, no logo${eq ? '' : ', no dumbbells, no equipment of any kind'}. The figure is directly on the plain glossy studio floor.`;
const AV_COMMON = 'exercise mat, yoga mat, wall, plant, three arms, extra arm, extra hand, extra leg, extra limb, mutated limbs, blocky segmented muscles, changed camera angle, mirrored image, flipped orientation, far limb drawn over the near limb, background walls, background structures, white background, female figure, female anatomy, high-cut underwear, speedo briefs, bikini lines, dark waist seams, female bottom cut, opaque human skin, fabric shorts, leggings, sports bra, double sole, split sole, detached sole, floating sole layer, barefoot, detailed human facial features, eyes, lips texture, ear lobes, featureless smooth sphere head, head distortion, long neck, distorted body, text, watermark, logo, lettering';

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
  for (const e of B) { fs.writeFileSync(D + e.id + '/prompt-frame1.txt', frame1(e)); fs.writeFileSync(D + e.id + '/prompt-frame2.txt', frame2(e)); }
  const md = ['# דף מפרט: סרטון Aip3tSCO96c, אצווה 2 (10 תרגילים)', '',
    '> לא הגיע דף מפרט מצ\'אט הניתוח לאצווה הזו, וההוראה היא לא לעצור בין אצוות - לכן Claude Code כתב אותו מהגיליונות (`sheets/`, החותמת = זמן המקור)',
    '> ומפריימים מלאים (`cand.mjs`). נחתך בדיוק בשניות האלה (`crop-batch2.mjs`). מקור אחד לדף הזה ולפרומפטים: `batch2.mjs`.', '',
    '| # | תרגיל | שוט | התחלה | סוף | לולאה |', '|---|---|---|---|---|---|',
    ...B.map((e, i) => `| ${i + 1} | ${e.he} (${e.id}) | ${e.shot} | **${e.start}** ${e.what} | **${e.end}** ${e.endWhat} | ${e.loop} |`), ''];
  fs.writeFileSync(D + 'video-12dec/spec-batch2.md', md.join('\n'));
  console.log('10 prompts + spec-batch2.md');
}
