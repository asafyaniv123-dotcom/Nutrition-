/* The exercise instructions in English.
 *
 * Keyed by the Hebrew name, which is the exercise's identity everywhere in
 * this repo - `n` in exercises.json, the key in HOWTO, the stored id in a
 * logged set. A translation file keyed by anything else would drift the first
 * time a name was reworded.
 *
 * ENGLISH IS THE PIVOT, and that is why it is first. CLAUDE.md: "Write English
 * as the original, not as a translation of the Hebrew… every other language is
 * written from the English, because a Japanese translator does not read
 * Hebrew." So these are written to stand on their own - a person under a bar
 * reading English - while saying the same things in the same order as the
 * Hebrew, because the app shows them as a numbered list and the build refuses
 * a language whose line count differs.
 *
 * WHICH ONES, AND WHY NOT BY TASTE. Taken a slice at a time, mechanically:
 * the first exercise of each of the eighteen muscle groups, then the second,
 * and so on - which is the primary movement for that group in the order the
 * data already declares. Three of the eighteen carry no Hebrew instructions at
 * all, so the first slice was fifteen and the second sixteen.
 *
 * 62 of the 96 exercises that have instructions, 404 lines of the 625 that
 * exist. `node tools/build-exercises.mjs` prints the number that has to go
 * down, so it is never a matter of anyone remembering.
 *
 * The mistakes matter more than the steps. Every site on earth has the steps;
 * what a person actually needs is to be told the thing they are doing wrong
 * while they are doing it.
 */
export const EN = {

'לחיצת חזה במוט': {
  s: ['Lie back on the bench with your eyes under the bar and your feet flat and stable on the floor.',
      'Grip a little wider than your shoulders, wrists stacked straight over your elbows.',
      'Lower the bar to mid-chest as you breathe in, elbows about 45 degrees from your body.',
      'Drive up and breathe out through the hard part.'],
  m: ['Elbows flared to 90 degrees — that loads the shoulder joint.',
      'Bouncing the bar off your chest instead of pausing quietly.',
      'Hips lifting off the bench to help you press more.'] },

'מתח': {
  s: ['Grip slightly wider than your shoulders, palms facing away.',
      'Start from straight arms with your shoulders pulled down and back.',
      'Pull until your chin clears the bar, elbows driving towards your ribs.',
      'Lower slowly and under control to a full hang.'],
  m: ['Swinging your body to build momentum.',
      'Dropping instead of lowering — that throws away the useful half.',
      'A short range that never reaches straight arms at the bottom.'] },

'חתירה במוט': {
  s: ['Feet about hip width, knees slightly bent.',
      'Hinge forward to roughly 45 degrees, back flat.',
      'Pull the bar to your lower stomach, shoulder blades drawing together.',
      'Lower under control until your arms are straight.'],
  m: ['A rounded back — the main risk in this movement.',
      'Standing up as you pull, to move more weight.',
      'Pulling too high, to the chest instead of the stomach.'] },

'משיכת כתפיים במשקולות': {
  s: ['Dumbbells at your sides, arms straight.',
      'Pull your shoulders straight up towards your ears.',
      'Pause for a moment at the top.',
      'Lower slowly until you feel the stretch.'],
  m: ['Rolling the shoulders in a circle — pointless, and it loads the joint.',
      'Bending the elbows, which turns it into a row.',
      'A short range with far too much weight.'] },

'הרמת גב': {
  s: ['Set yourself in the bench with your hips on the pad.',
      'Back flat, hands on your chest or behind your head.',
      'Lower to about 45 degrees and rise back to a straight line.',
      'Do not go past the line of your body at the top.'],
  m: ['Over-extending at the top, which crunches the lower back.',
      'Dropping fast and stopping sharply.',
      'Adding weight behind your head before the movement is clean.'] },

'כפיפת מרפק במוט': {
  s: ['Bar in front of your thighs, underhand grip about shoulder width.',
      'Elbows tucked against your ribs and kept there.',
      'Curl until the bar reaches chest height.',
      'Lower slowly to almost straight.'],
  m: ['Rocking your torso back to get the bar up.',
      'Elbows drifting forward at the end of the movement.',
      'Dropping the bar, which gives away the useful half.'] },

'פשיטת מרפק בפולי': {
  s: ['Stand facing the cable, elbows tucked against your ribs.',
      'Push down until your elbow is fully straight.',
      'Pause a moment at the bottom without forcing the joint locked.',
      'Return to about 90 degrees under control.'],
  m: ['Elbows travelling backwards — that turns it into a row.',
      'Leaning forward to push with your bodyweight.',
      'A short range that never straightens.'] },

'כפיפת שורש כף יד': {
  s: ['Sit with your forearms on your thighs, palms facing up.',
      'Let your wrists hang just past your knees.',
      'Lower the bar until you feel the stretch, then curl it up.',
      'Move slowly — the range is small.'],
  m: ['Moving the whole forearm instead of only the wrist.',
      'Heavy weight on a small muscle — that is how elbows get hurt.'] },

'סקוואט': {
  s: ['Bar across your upper back, feet about shoulder width, toes turned out a little.',
      'Breathe in, brace your stomach, and break at the hip and the knee together.',
      'Descend until your thigh is at least parallel, knees tracking over your toes.',
      'Drive up through the middle of your foot.'],
  m: ['Knees collapsing inwards on the way up.',
      'Heels lifting off the floor — usually a stiff ankle.',
      'The lower back rounding at the bottom, from going deeper than your hips allow.'] },

'דדליפט רומני': {
  s: ['Start standing with the bar at your thighs, knees softly bent and kept there.',
      'Push your hips back and lower the bar down the line of your legs.',
      'Go down until you feel the stretch in your hamstrings — usually mid-shin.',
      'Return by driving your hips forward.'],
  m: ['Bending the knees on the way down — that is an ordinary deadlift.',
      'Going by how low you can reach instead of by the stretch.',
      'A back that rounds at the bottom.'] },

'הרחקת ירך במכונה': {
  s: ['Sit with the pads on the outside of your thighs.',
      'Press your knees outwards against the resistance.',
      'Pause a moment at full opening.',
      'Close slowly — do not let the weight close you.'],
  m: ['Leaning far back to move more weight.',
      'Letting it snap shut with no braking.'] },

'הרמת עקבים בעמידה': {
  s: ['A dumbbell in each hand, the balls of your feet on the step, heels in the air.',
      'Lower until your calf is fully stretched.',
      'Rise as high as you can onto your toes.',
      'Pause a moment at the top.'],
  m: ['Short bounces with no range.',
      'Knees bending and hiding the movement.',
      'No pause at the top — the calf barely works.'] },

'כפיפות בטן': {
  s: ['Lie with your knees bent, hands beside your head without pulling.',
      'Curl your chest towards your hips, shoulder blades leaving the floor.',
      'Pause a moment at the top.',
      'Lower slowly without settling all the way down.'],
  m: ['Pulling on your neck with your hands.',
      'Lifting the whole back off the floor — that is a hip flexor movement.',
      'Going fast and without control.'] },

'פלאנק צידי': {
  s: ['Lie on your side with your elbow under your shoulder.',
      'Lift your hips into a straight line from ankle to head.',
      'Hips forward, not rotated.',
      'Hold, then change sides.'],
  m: ['Hips dropping backwards or sagging down.',
      'The shoulder collapsing onto the elbow.'] },

'ריצה': {
  s: ['Start with five minutes of walking or easy running.',
      'Eyes ahead, shoulders loose.',
      'Land underneath your body rather than in front of it.',
      'Finish by walking, not by stopping dead.'],
  m: ['Adding distance too quickly — that is how overuse injuries happen.',
      'Over-striding, landing on the heel out in front of you.'] },

/* ── the second movement of each group ─────────────────────────────── */

'לחיצת חזה במשקולות': {
  s: ['Sit on the bench with the dumbbells on your thighs, then lie back as you bring them up.',
      'Start with the dumbbells over your chest, palms facing forward.',
      'Lower them to the sides of your chest until your elbow is just below shoulder height.',
      'Press up on a slight inward arc, without clashing the dumbbells together.'],
  m: ['Going too deep — that is what makes the front of the shoulder ache.',
      'Finishing the press by banging the dumbbells together, which loses the tension.',
      'Too wide a path, which turns it into a fly.'] },

'לחיצת כתפיים במוט': {
  s: ['Bar on your upper chest, grip a little wider than your shoulders.',
      'Brace your stomach and your glutes — no leaning back.',
      'Press overhead, moving your head slightly forward as the bar passes.',
      'Finish with the bar locked out over the middle of your foot.'],
  m: ['Arching your back to press — that is a standing bench press.',
      'Pressing forward instead of up.',
      'Elbows flaring out to the sides.'] },

'מתח אחיזה תחתונה': {
  s: ['Grip about shoulder width, palms facing you.',
      'Start from straight arms with your shoulders down.',
      'Pull until your chin clears the bar.',
      'Lower under control to a full hang.'],
  m: ['Kicking your legs for momentum.',
      'A partial range that stops halfway.',
      'Elbows flaring out instead of staying close.'] },

'חתירה במשקולת יד': {
  s: ['One knee and one hand on the bench, back flat and parallel to the floor.',
      'Dumbbell in your free hand, arm hanging straight down.',
      'Pull the dumbbell to the side of your stomach, elbow close in.',
      'Lower under control to a full stretch.'],
  m: ['Twisting your torso to lift more.',
      'Pulling out and away rather than in to your side.',
      'A rounded back, usually from a bench that is too low.'] },

'משיכת כתפיים במוט': {
  s: ['Bar in front of you, grip about shoulder width.',
      'Pull your shoulders straight up.',
      'Pause a moment and lower slowly.',
      'Do not roll them and do not bend your elbows.'],
  m: ['Using your legs to give it a bounce.',
      'A short range that never reaches the stretch at the bottom.'] },

'גוד מורנינג': {
  s: ['Bar across your upper back, feet about hip width, knees soft.',
      'Push your hips back and let your torso come forward.',
      'Go down to parallel, or as far as the stretch in your hamstrings allows.',
      'Return by driving your hips forward.'],
  m: ['A rounded back — this movement does not forgive one.',
      'Heavy weight before you own the movement.',
      'Bending the knees, which hides the mobility you do not have.'] },

'כפיפת מרפק במשקולות': {
  s: ['Dumbbells at your sides, elbows tucked against your ribs.',
      'Curl the elbow without moving your upper arm.',
      'Pause at the top without bringing the dumbbell to your shoulder.',
      'Lower slowly to almost straight.'],
  m: ['Elbows drifting forward — then the shoulder takes the work.',
      'Rocking your body to give it momentum.',
      'A partial range that never straightens at the bottom.'] },

'פשיטת מרפק בחבל': {
  s: ['High cable with a rope, elbows tucked against your ribs.',
      'Push down and spread the rope apart at the end.',
      'Pause a moment at full extension.',
      'Return to about 90 degrees under control.'],
  m: ['Elbows travelling backwards.',
      'Leaning forward to push with your bodyweight.'] },

'אחיזת חוואי': {
  s: ['A heavy kettlebell in each hand, at your sides.',
      'Chest open, shoulders back and down.',
      'Walk a set distance or for a set time. No room to walk? March in place, lifting a knee with each step.',
      'Put them down under control rather than dropping them.'],
  m: ['Shoulders rounding forward under the load.',
      'Walking fast and losing the posture.'] },

'סקוואט קדמי': {
  s: ['Bar on the front of your shoulders, elbows high.',
      'More upright than a back squat.',
      'Descend straight down, elbows staying up.',
      'Drive up without letting the elbows drop.'],
  m: ['Elbows dropping — the bar rolls forward.',
      'Trying to hold the bar in your hands instead of on your shoulders.'] },

'כפיפת ברך בשכיבה': {
  s: ['Lie face down with the pad just above your ankles.',
      'Keep your hips pressed into the bench.',
      'Curl up close to your backside and pause a moment.',
      'Lower slowly to almost straight.'],
  m: ['Hips lifting off the bench — a sign the weight is too heavy.',
      'Letting it drop on the way down.'] },

'היפ ת׳ראסט': {
  s: ['Upper back on the bench, bar padded across the crease of your hips.',
      'Feet close to your backside, shins vertical at the top.',
      'Drive your hips up to a straight line from knee to shoulder.',
      'Squeeze your glutes for a second at the top and lower under control.'],
  m: ['Arching the lower back instead of extending the hip — that is what aches afterwards.',
      'Chin lifting; look forward instead.',
      'A partial range that never reaches the straight line.'] },

'הרמת עקבים בישיבה': {
  s: ['Sit on a bench with a dumbbell resting on your thighs near the knees, the balls of your feet on the step.',
      'Lower until your calf is fully stretched.',
      'Rise as high as you can.',
      'Pause a moment at the top.'],
  m: ['Short bounces with no range.',
      'No pause at the top.'] },

'כפיפות בטן בפולי': {
  s: ['Kneel facing a high cable, rope beside your head.',
      'Curl your chest down towards your knees.',
      'The work is in your stomach, not your arms.',
      'Return slowly against the weight.'],
  m: ['Pulling with your arms instead of curling your torso.',
      'Bending at the hip rather than through the stomach.'] },

'טוויסט רוסי': {
  s: ['Sit with your knees bent and your torso leaning back about 45 degrees.',
      'Back flat, not rounded.',
      'Rotate your torso from side to side.',
      'The rotation comes from your torso, not your arms.'],
  m: ['A rounded back, which loads the lower spine.',
      'Swinging your arms while the torso never turns.'] },

'הליכון': {
  s: ['Start with a few minutes of walking.',
      'A slight incline of 1–2% is closer to running outdoors.',
      'Do not hang on to the handrails.',
      'Finish by slowing down gradually.'],
  m: ['Holding the rails, which lowers the effort and distorts your posture.',
      'Jumping straight to a high speed with no warm-up.'] },

/* ── the third movement of each group ──────────────────────────────── */

'לחיצת חזה בשיפוע חיובי': {
  s: ['Set the bench to 30 to 45 degrees.',
      'Grip as you would on the flat press, bar over your upper chest.',
      'Lower to your collarbone, elbows not fully flared.',
      'Press back up over the same point.'],
  m: ['An incline of more than 45 degrees — the movement becomes a shoulder press.',
      'Lowering to mid-chest instead of the upper chest.'] },

'לחיצת כתפיים במשקולות': {
  s: ['Sit against the backrest with the dumbbells at ear height.',
      'Brace your stomach, elbows slightly forward rather than in line with your body.',
      'Press up to almost straight.',
      'Lower under control back to ear height.'],
  m: ['Arching the lower back to press.',
      'Clashing the dumbbells together at the top.',
      'Going too low, which stretches the shoulder.'] },

'מתח בסיוע גומייה': {
  s: ['Loop a band over the bar and put a knee or a foot in it.',
      'Same grip and same movement as an ordinary pull up.',
      'Pick a band that lets you do six to eight clean reps.',
      'Move to a thinner band once that gets easy.'],
  m: ['A band so strong it does the work for you.',
      'Giving up the slow lower because there is help.'] },

'חתירה בפולי בישיבה': {
  s: ['Feet on the platform, knees slightly bent.',
      'Back flat, hands on the handle, arms straight.',
      'Pull to your lower stomach, shoulder blades drawing together.',
      'Return forward under control without rounding your back.'],
  m: ['Leaning far back, which hands the work to the lower back.',
      'A back that rounds at the end of the return.',
      'Pulling fast and stopping sharply.'] },

'כפיפת פטיש': {
  s: ['Dumbbells at your sides, palms facing your body.',
      'Keep that grip through the whole movement.',
      'Curl the elbow to chest height.',
      'Lower slowly to straight.'],
  m: ['Rotating the wrist on the way up — that is an ordinary curl.',
      'Elbows drifting forward.'] },

'סקאל קראשר': {
  s: ['Lie on the bench with the bar over your chest, arms straight.',
      'Lower the bar towards your forehead by bending the elbow only.',
      'The upper arm stays vertical.',
      'Press back up.'],
  m: ['Letting the upper arm travel back — that turns it into a pullover.',
      'Lowering to your forehead with a weight you cannot control.',
      'Elbows flaring out to the sides.'] },

'סקוואט גובלט': {
  s: ['Hold a dumbbell upright against your chest with both hands.',
      'Feet about shoulder width, toes turned out a little.',
      'Descend straight down, elbows between your knees.',
      'Drive up through the middle of your foot.'],
  m: ['The dumbbell drifting away from your body and pulling you forward.',
      'A partial descent because the weight is too heavy.'] },

'כפיפת ברך בישיבה': {
  s: ['Set the pad above your ankles and the backrest against your thigh.',
      'Keep your back against the rest.',
      'Curl all the way and pause a moment.',
      'Return slowly.'],
  m: ['Leaning forward to help.',
      'A partial range with far too much weight.'] },

'גשר ישבן': {
  s: ['Lie on your back, knees bent, feet close to your backside.',
      'Drive through your heels and lift your hips.',
      'Pause at the top in a straight line from knee to shoulder.',
      'Lower under control without settling all the way down.'],
  m: ['Arching the lower back instead of extending the hip.',
      'Feet too far away — then the hamstrings take it.'] },

'הרמת רגליים בתלייה': {
  s: ['Hang from the bar with your shoulders active rather than slack.',
      'Raise your legs straight, or with the knees bent.',
      'Curl your hips up slightly at the end — that is where the stomach works.',
      'Lower slowly without swinging.'],
  m: ['Swinging your body, which turns it into momentum.',
      'Lifting from the hip alone, with no curl of the pelvis.'] },

'אופני כושר': {
  s: ['Set the saddle height: your knee almost straight at the bottom of the stroke.',
      'Back flat, shoulders loose.',
      'Push through the full circle, not only downwards.',
      'Start and finish on a low resistance.'],
  m: ['A saddle set too low — that is what makes knees ache.',
      'Rocking your hips side to side on a high resistance.'] },

/* ── the fourth movement of each group ─────────────────────────────── */

'לחיצת חזה בשיפוע חיובי במשקולות': {
  s: ['Bench at 30 degrees, dumbbells on your thighs, lie back as you bring them up.',
      'Start over your upper chest, palms facing forward.',
      'Lower to the sides of your chest until your elbow is just below shoulder height.',
      'Press up on a slight inward arc.'],
  m: ['Too steep an incline — the shoulder takes the work.',
      'Going too deep on an incline, which stretches the front of the shoulder.',
      'Clashing the dumbbells at the top and losing the tension.'] },

'לחיצת כתפיים במכונה': {
  s: ['Set the seat so the handles are at shoulder height.',
      'Back against the rest.',
      'Press up to almost straight.',
      'Return under control.'],
  m: ['A seat set too low, forcing an awkward angle.',
      'Snapping the elbows locked at the top.'] },

'פולי עליון': {
  s: ['Set the thigh pad so you cannot lift off the seat.',
      'Grip slightly wider than your shoulders.',
      'Pull the bar to your upper chest, elbows driving down and back.',
      'Return under control to almost straight arms.'],
  m: ['Pulling behind your neck — a shoulder risk with nothing to show for it.',
      'Leaning far back, which turns it into a row.',
      'Pulling with your hands instead of leading with your elbows.'] },

'חתירה במכונה': {
  s: ['Set the seat so the handles are at lower-chest height.',
      'Chest stays against the pad throughout.',
      'Pull the handles back, elbows close to your sides.',
      'Return under control until you feel the stretch in your back.'],
  m: ['Chest coming off the pad to move more weight.',
      'Pulling too high, which turns it into a reverse fly.'] },

'כפיפה בסקוט': {
  s: ['Set the pad so your armpit rests on it.',
      'Upper arms flat along the pad.',
      'Curl to chest height without lifting your elbows.',
      'Lower to almost straight — not a hard lockout.'],
  m: ['Snapping straight at the bottom, which loads the elbow joint.',
      'Elbows lifting off the pad.',
      'A weight so heavy it stops you lowering all the way.'] },

'פשיטת מרפק מעל הראש': {
  s: ['One dumbbell in both hands, overhead.',
      'Elbows close to your head and pointing up.',
      'Lower behind your head by bending the elbow.',
      'Extend back to straight.'],
  m: ['Elbows flaring out, which loses the stretch.',
      'Arching the lower back as you press up.'] },

'סקוואט משקל גוף': {
  s: ['Feet about shoulder width, arms forward for balance.',
      'Break at the hip and the knee together.',
      'Descend at least to parallel.',
      'Rise through the middle of your foot.'],
  m: ['Knees collapsing inwards.',
      'Heels lifting off the floor.',
      'A half descent out of habit.'] },

'דדליפט סומו': {
  s: ['Wide stance, toes out, hands inside your legs.',
      'Flat back, chest open, hips lower than an ordinary deadlift.',
      'Push the floor apart and stand, the bar close to your legs.',
      'Finish with your hips and glutes locked out.'],
  m: ['Knees collapsing inwards on the way up.',
      'A rounded back from trying to sit lower than you can.',
      'The bar drifting away from your shins.'] },

'הרמת רגליים בשכיבה': {
  s: ['Lie down, hands at your sides or under your hips.',
      'Keep your lower back pressed into the floor.',
      'Raise to 90 degrees and lower slowly.',
      'Stop before your back leaves the floor.'],
  m: ['The lower back arching — that is the signal to stop.',
      'Dropping your legs all the way down.'] },

'אליפטיקל': {
  s: ['Stand tall, whole foot on the plate.',
      'Use the handles too, not only your legs.',
      'Hold a steady rhythm.',
      'Add resistance before you add speed.'],
  m: ['Leaning your whole weight on the handles.',
      'A fast rhythm on no resistance — it looks like effort and is not.'] },

/* ── the fifth movement of each group ──────────────────────────────── */

'לחיצת חזה בשיפוע שלילי': {
  s: ['Hook your feet into the decline bench and lie back.',
      'Grip as you would on the flat press, bar over your lower chest.',
      'Lower to the bottom of your chest under control.',
      'Press back up over the same point.'],
  m: ['Sitting up quickly at the end of the set — head-down makes you dizzy.',
      'Lowering to mid-chest instead of the lower chest.',
      'Training alone with a heavy weight and no spotter.'] },

'לחיצת ארנולד': {
  s: ['Start with the dumbbells in front of your chest, palms facing you.',
      'Rotate your hands outwards as you press up.',
      'Finish with palms forward and arms straight.',
      'Return along the same path, rotating back.'],
  m: ['Rotating after the press instead of during it.',
      'A weight so heavy it stops the rotation being clean.'] },

'פולי עליון אחיזה צרה': {
  s: ['A triangle handle, or a grip about shoulder width.',
      'Pull to your upper chest, elbows close to your body.',
      'Pause a moment as the handle reaches your chest.',
      'Return to almost straight arms.'],
  m: ['Leaning far back, which turns it into a row.',
      'Pulling with your hands instead of your elbows.'] },

'חתירת T': {
  s: ['Stand over the bar, torso hinged forward, back flat.',
      'Take the handles and pull towards your stomach.',
      'Shoulder blades draw together at the end of the pull.',
      'Lower under control until your arms are straight.'],
  m: ['Standing up as you pull.',
      'A rounded back — dangerous with heavy weight.',
      'A short range because the weight is too much.'] },

'כפיפת מרפק בפולי': {
  s: ['Low cable, straight bar or rope.',
      'Elbows tucked against your ribs.',
      'Curl to chest height, tension constant throughout.',
      'Return slowly against the cable.'],
  m: ['Leaning back to help.',
      'Elbows drifting backwards at the end.'] },

'לחיצת חזה אחיזה צרה': {
  s: ['Grip about shoulder width — no narrower.',
      'Elbows close to your body throughout.',
      'Lower to your lower chest.',
      'Press up, thinking about straightening the elbow.'],
  m: ['Too narrow a grip, which hurts the wrist.',
      'Elbows flaring, which turns it back into a bench press.'] },

'לחיצת רגליים': {
  s: ['Feet in the middle of the platform, about hip width.',
      'Release the catch and lower to about 90 degrees at the knee.',
      'Lower back stays against the pad the whole way.',
      'Press without forcing your knees locked.'],
  m: ['Going so low your hips lift off the pad — that loads the lower back directly.',
      'Snapping the knees locked at the top.',
      'A short range with far too much weight.'] },

'סווינג קטלבל': {
  s: ['Feet about shoulder width, kettlebell on the floor in front of you.',
      'Hinge your hips back and take hold — back flat.',
      'Send it between your legs, then snap your hips through.',
      'It rises to chest height on the swing, not by lifting with your arms.'],
  m: ['Squatting instead of hinging at the hip — the main mistake.',
      'Lifting with the shoulders rather than the hips.',
      'A rounded back at the bottom of the swing.'] },

'פלאנק': {
  s: ['Elbows under your shoulders, forearms on the floor.',
      'Body in a straight line from head to heels.',
      'Brace your stomach and glutes, and breathe normally.',
      'Hold for a set time rather than to collapse.'],
  m: ['Hips dropping — the signal that the set is over.',
      'Hips high, which turns it into a rest.',
      'Holding your breath.'] },

'מכונת חתירה': {
  s: ['Legs first: drive with the legs, then lean the torso, then pull with the arms.',
      'Return in reverse: arms, torso, legs.',
      'Back flat the whole way.',
      'Breathe in on the return and out on the pull.'],
  m: ['Pulling with the arms before the legs have driven — the order is everything.',
      'A rounded back on the pull.',
      'A fast rhythm with a short range.'] },





'שכיבות סמיכה': {
  s: ['Hands a little wider than your shoulders, body in one straight line from head to heels.',
      'Brace your abs and your glutes — the body is a single plank.',
      'Lower until your chest almost touches, elbows back rather than out to the sides.',
      'Press up without snapping the elbow locked.'],
  m: ['Hips sagging or riding up — the sign that the brace has gone.',
      'Half range, stopping halfway down.',
      'The neck craning forward to "reach" the floor.'] },

'מקבילים': {
  s: ['Take the bars with your arms straight, shoulders down rather than up by your ears.',
      'Lean the torso forward a little to put the work on the chest.',
      'Lower until the elbow is at about 90 degrees.',
      'Press back up without locking out hard.'],
  m: ['Going too deep — the shoulder moves into a range it cannot protect.',
      'Shoulders creeping up towards the ears at the bottom.',
      'Staying bolt upright when the chest is what you are after.'] },

'דדליפט': {
  s: ['Bar over the middle of your foot, feet about hip width.',
      'Grip outside your legs, flat back, chest open, shoulders a little in front of the bar.',
      'Push the floor away with your legs and stand — the bar stays against your shins.',
      'Finish with hips and glutes locked, without leaning back.'],
  m: ['A rounded lower back — end the set there.',
      'Hips rising before the chest, which turns it into a good morning.',
      'The bar drifting away from you and loading the back.'] },

'לאנג׳': {
  s: ['Step forward a comfortable distance, torso tall.',
      'Lower until both knees are at about 90 degrees.',
      'The back knee comes close to the floor without touching.',
      'Drive back through the front heel.'],
  m: ['The front knee travelling well past the toes.',
      'The torso tipping forward and loading the back.',
      'Too short a step, which turns it into a one-legged squat.'] },

'הרחקת כתף': {
  s: ['Dumbbells at your sides, elbow slightly bent and kept that way.',
      'Raise out to the sides, to shoulder height and no further.',
      'Lead with the elbow, not with the hand.',
      'Lower slowly — the useful part is the way down.'],
  m: ['Too much weight, which drags the traps into the work.',
      'Raising above shoulder height.',
      'Swinging from the body instead of moving the shoulder alone.'] },

'לחיצת חזה במכונה': {
  s: ['Set the seat height so the handles sit at mid-chest.',
      'Back and shoulders flat against the pad.',
      'Press forward to almost straight.',
      'Return under control until you feel a light stretch across the chest.'],
  m: ['A seat set too low or too high — the press then runs on a diagonal.',
      'Shoulders lifting off the pad.',
      'Letting it snap back with no braking.'] },

'פרפר במשקולות': {
  s: ['Lie on a flat bench, dumbbells above your chest, elbows slightly bent and fixed there.',
      'Open out to the sides in a wide arc until the chest stretches.',
      'Stop when the elbow is at about shoulder height.',
      'Close along the same arc, without bending the elbow any further.'],
  m: ['Bending the elbow on the way — that turns it into a press.',
      'Going too deep, which loads the shoulder joint.',
      'A weight heavy enough to force you to give up the arc.'] },

'פרפר בפולי': {
  s: ['Set the pulleys high, take a handle in each hand and step forward.',
      'Torso leaning a little forward, elbows slightly bent.',
      'Bring your hands together in front of your chest along an arc.',
      'Return under control until the chest stretches.'],
  m: ['Straightening the elbow, which turns it into a triceps pushdown.',
      'The torso rocking back and forth to give it momentum.',
      'A short range that never reaches the stretch.'] },

'פרפר במכונה': {
  s: ['Set the seat so the handles sit at chest height.',
      'Back against the pad, elbows slightly bent.',
      'Close until the handles almost touch.',
      'Open under control to the stretch, without letting go all at once.'],
  m: ['Opening too far back, past the line of the body.',
      'Shoulders rolling forward as you close.'] },

'שכיבות סמיכה בשיפוע': {
  s: ['Hands on a bench or a step, body in one straight line.',
      'The higher your hands, the easier it is.',
      'Lower your chest to the surface, elbows back.',
      'Press back up without breaking the line.'],
  m: ['Hips sagging because the abs are not braced.',
      'Hands too wide, which loads the shoulder.'] },

'פולאובר': {
  s: ['Lie across the bench or along it, one dumbbell in both hands above your chest.',
      'Lower it back over your head in an arc, elbows slightly bent.',
      'Go down until the chest and lats stretch.',
      'Bring it back over your chest along the same arc.'],
  m: ['Going past the stretch — that is load on the shoulder.',
      'Letting the hips drop to reach lower.',
      'A heavy weight in an exercise that is entirely about range.'] },

'פייס פול': {
  s: ['Pulley at face height, rope in both hands.',
      'Pull the rope towards your forehead, elbows high.',
      'Turn your palms outwards at the end of the pull.',
      'Return under control.'],
  m: ['Pulling to the chest instead of to the face.',
      'A heavy weight, which destroys the external rotation.',
      'Low elbows, which turn it into a row.'] },

'הרחקת כתף בפולי': {
  s: ['Stand beside the low pulley, handle in the far hand.',
      'Raise out to the side to shoulder height, elbow slightly bent.',
      'Pause for a moment at the top.',
      'Lower slowly against the cable.'],
  m: ['Leaning away to get higher.',
      'Raising above shoulder height.'] },

'הרמה קדמית': {
  s: ['Dumbbells in front of your thighs, palms facing you.',
      'Raise forward to shoulder height, elbow nearly straight.',
      'Pause for a moment.',
      'Lower slowly.'],
  m: ['Swinging from the lower back.',
      'Raising above shoulder height, which passes the load to the traps.',
      'Both arms at once with a weight that drags the torso backwards.'] },

'פרפר הפוך': {
  s: ['Hinge the torso forward to almost parallel, back flat.',
      'Dumbbells hanging, elbows slightly bent.',
      'Open out to the sides to shoulder height.',
      'Lower under control.'],
  m: ['Pulling with the shoulder blades, which turns it into a row.',
      'The torso rising as you go.',
      'A heavy weight that prevents a clean opening.'] },

'פרפר הפוך במכונה': {
  s: ['Sit facing the machine, chest against the pad.',
      'Take the handles, elbows slightly bent.',
      'Open out to the sides as far as the line of your body.',
      'Return under control.'],
  m: ['Opening past the line of the body.',
      'The chest coming away from the pad.'] },

'חתירה אנכית': {
  s: ['Bar in front of your thighs, hands about shoulder width.',
      'Pull straight up along your body, elbows leading.',
      'Stop when the bar reaches chest height.',
      'Lower under control.'],
  m: ['Too narrow a grip, which rotates the shoulder inwards — that is the pain.',
      'Pulling above chest height.'] },

'קלין אנד פרס': {
  s: ['Barbell on the floor over your midfoot, hands about shoulder width, back flat.',
      'Pull it to your shoulders in one movement and catch it on the front of them, elbows forward.',
      'Press overhead until your arms are straight.',
      'Lower to your shoulders and then to the floor, under control.'],
  m: ['The bar landing on your wrists instead of your shoulders — the sign of an untidy clean.',
      'Pressing with the back instead of the shoulder.'] },

'כפיפת ריכוז': {
  s: ['Sit down, elbow resting against the inside of your thigh.',
      'Dumbbell hanging from a straight arm.',
      'Curl to shoulder height without moving the elbow.',
      'Lower slowly to straight.'],
  m: ['Lifting the elbow off the thigh to help.',
      'A heavy weight in an exercise whose whole point is isolation.'] },

'כפיפת מרפק בשיפוע': {
  s: ['Sit on a bench set to 45–60 degrees, arms hanging behind the line of your body.',
      'Curl without moving your upper arm.',
      'Pause for a moment at the top.',
      'Lower all the way to straight — the stretch is the whole idea.'],
  m: ['Letting the elbow drift forward, which cancels the stretch.',
      'A partial range that never straightens at the bottom.'] },

'מקבילים לטרייספס': {
  s: ['Stay as upright as you can — that is what moves the load to the triceps.',
      'Lower to 90 degrees at the elbow.',
      'Elbows back and close in, not out to the sides.',
      'Press back up without locking out.'],
  m: ['Leaning forward, which hands it to the chest.',
      'Going too deep.'] },

'בעיטת טרייספס': {
  s: ['Torso hinged forward, upper arm parallel to the floor and held there.',
      'Elbow at 90 degrees to start.',
      'Extend the elbow back until the arm is straight.',
      'Return slowly to 90.'],
  m: ['Swinging the whole arm instead of extending the elbow.',
      'A heavy weight that stops you straightening fully — which is the exercise.'] },

'האק סקוואט': {
  s: ['Back and shoulders against the pad, feet in the middle of the platform.',
      'Release the catch and lower to 90 degrees at the knee.',
      'Knees tracking in the direction of your toes.',
      'Drive up without snapping into the lock.'],
  m: ['Feet too low on the platform — that is load on the knee.',
      'Hips lifting off the pad at the bottom.'] },

'פשיטת ברך': {
  s: ['Set the pad so it sits just above your ankle.',
      'Back against the seat.',
      'Extend the knee to straight and pause for a moment.',
      'Lower slowly against the weight.'],
  m: ['Kicking out sharply and locking at the end.',
      'Hips lifting off the seat.',
      'Letting it drop back freely.'] },

'לאנג׳ בהליכה': {
  s: ['Step forward and lower until both knees are at 90 degrees.',
      'Drive through the front heel and move into the next step.',
      'Torso tall throughout.',
      'Keep walking in a straight line.'],
  m: ['Short steps, which turn it into a squat.',
      'The torso tipping forward under a heavy weight.',
      'Losing your balance from looking down.'] },

'סקוואט בולגרי': {
  s: ['Back foot up on a bench behind you.',
      'Front foot far enough forward that the knee does not travel far past the toes.',
      'Lower straight down to 90 degrees at the front knee.',
      'Drive through the front heel.'],
  m: ['The front foot too close to the bench — that is the knee pain.',
      'Leaning forward, which hands it entirely to the glute.',
      'Losing balance from an unsteady back foot.'] },

'עליות מדרגה': {
  s: ['Pick a height where your thigh comes to about parallel.',
      'Rise by pushing only through the foot that is on the step.',
      'Do not push off with the lower leg.',
      'Come down slowly on the same leg.'],
  m: ['Hopping off the lower leg — then the working leg is not working.',
      'Dropping down instead of lowering under control.'] },

'גלגל בטן': {
  s: ['Kneel on a mat, wheel under your shoulders.',
      'Brace your abs and glutes — the hips do not drop.',
      'Roll forward as far as you can control.',
      'Pull back with your abs, not with your arms.'],
  m: ['The lower back arching as you roll out — the sign that you went too far.',
      'Pulling with the shoulders instead of the abs.'] },

'טיפוס הרים': {
  s: ['Push-up position, body in one straight line.',
      'Bring one knee to your chest and swap.',
      'The hips stay low and steady.',
      'Keep the rhythm even.'],
  m: ['Hips rising as the speed goes up.',
      'Hands drifting out from under the shoulders.'] },

'ווקאום': {
  s: ['Breathe all the air out.',
      'Draw your stomach in towards your spine.',
      'Hold for 10–20 seconds and breathe normally through your nose.',
      'Release slowly.'],
  m: ['Holding your breath instead of breathing normally.',
      'Squeezing the stomach outwards instead of inwards.'] },

'טורקיש גט אפ': {
  s: ['Lie down, kettlebell in a straight arm above your chest.',
      'Move through elbow, hand, bridge and then to kneeling.',
      'Eyes on the kettlebell the whole way.',
      'Return through the same stages in reverse.'],
  m: ['The arm bending — stop immediately.',
      'Rushing between the stages instead of settling into each one.',
      'A heavy weight before the movement is solid with none.'] },

'קפיצה בחבל': {
  s: ['Elbows in against your body, the turn comes from the wrist.',
      'Low jumps, on the balls of your feet.',
      'Soft knees on landing.',
      'Start with short sets.'],
  m: ['High jumps, which tire you fast and load the shin.',
      'Turning with the whole arm instead of the wrist.'] },

'ברפי': {
  s: ['From a squat, plant your hands and shoot your legs back.',
      'One push-up (or skip it).',
      'Bring your legs back to the squat.',
      'Jump up with your hands overhead.'],
  m: ['Hips sagging during the push-up.',
      'Landing on locked legs.',
      'A rhythm that falls apart after five reps — fewer and cleaner is better.'] },

'סטפר': {
  s: ['Stand tall, do not hang on the handles.',
      'Step through the whole foot rather than just the toes.',
      'Keep the pace even.',
      'Start slow and build.'],
  m: ['Leaning on the rail, which takes away half the effort.',
      'Small fast steps instead of a full range.'] },

'לחיצת חזה על הרצפה': {
  s: ['Lie on the floor under the bar, knees bent or legs straight, whichever is comfortable.',
      'Take the same grip you would for a bench press, bar over your chest.',
      'Lower until the back of your upper arm touches the floor, and stop there.',
      'Press up out of the pause, without bouncing your elbow off the floor.'],
  m: ['Bouncing the elbow off the floor instead of pausing — that loads the elbow joint.',
      'Elbows flared out to 90 degrees — that loads the shoulder joint.',
      'Lifting your hips off the floor to press more.'] },

'לחיצת לנדמיין': {
  s: ['Set one end of a bar into a corner or a landmine sleeve and hold the free end in one hand.',
      'Stand in a short split stance with the bar at your shoulder and your elbow close to your body.',
      'Press forward and up along the diagonal until your arm is straight.',
      'Come back under control until the bar rests at your shoulder again.'],
  m: ['Leaning back to help the press — that loads the lower back.',
      'The elbow drifting outwards instead of staying under your hand.',
      'Turning your hips into the press instead of keeping them facing forward.'] },

'חתירה במוט אחיזה תחתונה': {
  s: ['Take an underhand grip on the bar, palms facing forward, hands about shoulder width.',
      'Soften your knees and hinge forward with a flat back.',
      'Row the bar to your lower stomach, elbows travelling back close to your body.',
      'Lower it under control until your arms are straight.'],
  m: ['A rounded back — the main risk in any barbell row.',
      'Letting the wrist bend back under load — that loads the wrist joint.',
      'Standing up as you pull, in order to move more weight.'] },

'חתירת פנדליי': {
  s: ['Start with the bar on the floor, feet hip width, hinged over until your back is close to parallel.',
      'Grip a little wider than your shoulders, back flat, eyes down.',
      'Pull the bar from the floor to your stomach in one sharp effort, without moving your back.',
      'Put the bar back on the floor and let it settle before the next rep.'],
  m: ['Your torso rising on every rep — that is a regular row.',
      'A rounded lower back the moment the bar leaves the floor.',
      'Chaining reps without the bar stopping, which uses momentum instead of your back.'] },

'חתירת לנדמיין': {
  s: ['Set one end of a bar into a corner and load the other end.',
      'Stand over or beside the bar and hinge forward with a flat back.',
      'Row the end of the bar towards your ribs, elbow close to your body.',
      'Lower it under control until your arm is straight.'],
  m: ['Twisting your torso on every pull instead of keeping it still.',
      'Pulling with the arm alone, with no movement at the shoulder blade.',
      'A rounded back at the bottom of the movement.'] },

'ראק פול': {
  s: ['Set the bar on the safety pins, somewhere between your knee and mid-thigh.',
      'Feet hip width, bar against your shins, hands outside your legs.',
      'Set your back flat and your chest open, then lock your hips and glutes to stand it up.',
      'Lower it under control until the bar rests on the pins again.'],
  m: ['A rounded lower back — the range is short here but the load is heavy.',
      'Leaning back at the lockout, which loads the lower back.',
      'Dropping the bar onto the pins instead of lowering it.'] },

'פוש פרס': {
  s: ['Hold the bar on your upper chest, elbows slightly forward, feet hip width.',
      'Dip at the knees — a short, vertical dip, without leaning forward.',
      'Drive your legs and press the bar overhead in one movement.',
      'Bring the bar back to your chest under control and take it on soft knees.'],
  m: ['Dipping too deep, which turns it into a thruster.',
      'Leaning back to get the bar past your head — that loads the lower back.',
      'Catching the bar on locked legs, so the impact goes through the knee joint.'] },

'פשיטת שורש כף יד': {
  s: ['Sit and rest your forearms on your thighs or a bench, palms facing down.',
      'Let your wrists hang past the edge, bar held overhand.',
      'Raise the back of your hands as far as they will go.',
      'Lower slowly until the forearm is fully stretched.'],
  m: ['Moving the elbow to help — the forearm is meant to stay still.',
      'Too much weight, which cuts the movement down to a few degrees.',
      'Letting it drop instead of lowering it.'] },

'סקוואט עם עצירה': {
  s: ['Bar across your upper traps, feet about shoulder width, toes turned out a little.',
      'Squat down under control, knees tracking over your toes.',
      'Hold the bottom for two or three seconds without letting the tension go.',
      'Stand up out of the pause itself, with no bounce.'],
  m: ['Relaxing at the bottom — the back rounds and the chest drops.',
      'Shifting onto your toes during the pause, so the heel lifts.',
      'Standing up hips-first, ahead of your chest.'] },

'דדליפט רגל ישרה': {
  s: ['Stand with the bar against your thighs, feet hip width, knees almost straight.',
      'Push your hips back and let the bar travel down along your legs.',
      'Go down until you feel the stretch in your hamstrings, without rounding your back.',
      'Come up by driving your hips forward, until you are standing tall.'],
  m: ['Rounding the lower back once the stretch runs out — that is where the rep ends.',
      'Bending the knees on the way down, which turns it into a regular deadlift.',
      'Letting the bar drift away from your legs — that loads the lower back.'] },

'סיבוב לנדמיין': {
  s: ['Set one end of a bar into a corner and hold the free end with both hands.',
      'Feet about shoulder width, arms straight, bar at chest height.',
      'Sweep the bar down to one side, turning through your waist and hips together.',
      'Bring it back to the middle under control, then go to the other side.'],
  m: ['Turning from the lower back alone while the hips stay locked — that loads the spine.',
      'Bending the arms and pulling, instead of turning through your body.',
      'Swinging it fast, which gives up control at the ends.'] },

'ת׳ראסטר': {
  s: ['Bar on your upper chest, elbows forward, feet about shoulder width.',
      'Squat down to full depth while keeping your elbows high.',
      'Stand up and carry straight on into the overhead press — one continuous movement.',
      'Bring the bar back to your chest and go straight into the next squat.'],
  m: ['Pausing between standing up and pressing, which wastes the drive from your legs.',
      'Elbows dropping at the bottom, so the bar rolls forward.',
      'Leaning back to press instead of moving your head out of the way — that loads the lower back.'] },

'לאנג׳ במשקל גוף': {
  s: ['Stand tall, feet hip-width, hands on your hips.',
      'Step forward a comfortable distance and lower your hips straight down.',
      'Go down until both knees are near 90 degrees, torso tall.',
      'Drive back up through the front heel.'],
  m: ['Too short a step, which loads the front knee instead of the hip.',
      'The torso tipping forward and loading the lower back.',
      'Letting the back knee bang into the floor instead of stopping above it.'] },
'לאנג׳ בסמית׳': {
  s: ['Set the bar height so it rests on your traps without stooping to it.',
      'One foot forward, one back, hips under the bar.',
      'Lower your hips straight down until the knees are near 90 degrees.',
      'Drive through the front heel; the bar travels on its rails.'],
  m: ['A front foot too close in, forcing the knee forward — pressure on the knee joint.',
      'Leaning on the bar instead of holding a tall torso under it.',
      'Swapping legs mid-set without racking the bar.'] },
'לאנג׳ במוט': {
  s: ['Rack the bar on your traps as for a squat, elbows under it.',
      'Step forward a comfortable distance and lock the torso tall.',
      'Lower your hips straight down until the knees are near 90 degrees.',
      'Drive back through the front heel, and only then step.'],
  m: ['Stepping and descending in one motion, which loses balance with a loaded back.',
      'A torso tipping forward — with a bar that loads the lower back directly.',
      'Starting at squat weight; one leg carries less than two.'] },
'כפיפת מרפק בגומייה': {
  s: ['Stand on the middle of the band, feet hip-width, an end in each hand.',
      'Elbows pinned to your ribs, palms facing forward.',
      'Bend the elbows until the band is fully stretched.',
      'Return slowly; the resistance is greatest at the very end.'],
  m: ['Letting the band pull your hands back instead of controlling the way down.',
      'Elbows drifting forward, which hands the work to the shoulder.',
      'Standing too close to the anchor, so there is no resistance at the start.'] },
'משיכת כתפיים בגומייה': {
  s: ['Stand on the middle of the band, an end in each hand, arms straight at your sides.',
      'Shoulders relaxed down, eyes forward.',
      'Lift the shoulders straight up toward your ears.',
      'Lower slowly to the end of the range before the next rep.'],
  m: ['Rolling the shoulders in a circle — the movement is up and down only.',
      'Bending the elbows, which turns it into a row rather than a shrug.',
      'Craning the neck forward to help.'] },
'הרחקת ירך בשכיבה על הצד': {
  s: ['Lie on your side, body in one straight line, head supported on your hand.',
      'Bend the bottom leg slightly for balance.',
      'Raise the top leg straight up, foot neutral.',
      'Lower slowly without resting the leg between reps.'],
  m: ['Rolling the hips back, which hands the work to the hip flexors.',
      'Lifting too high and bending sideways at the waist.',
      'Turning the foot up, which takes the muscle out of the movement.'] },
'הרחקת ירך בגומייה': {
  s: ['Put a band above your knees, feet hip-width.',
      'Bend the knees slightly and keep the torso tall.',
      'Push the knees out against the band to the end of the range.',
      'Close slowly — do not let the band snap you back.'],
  m: ['Letting the knees fall inward between reps.',
      'Compensating with the torso instead of opening from the hip.',
      'A band so stiff it shortens the range to a couple of centimetres.'] },
'לחיצת חזה בשיפוע שלילי במשקולות': {
  s: ['Set the bench to a decline and hook your feet under the pads.',
      'Lie back with the dumbbells over your lower chest, palms facing forward.',
      'Lower them to the sides of your lower chest until your elbow is just below shoulder height.',
      'Press back up over the same point, without clashing the dumbbells together.'],
  m: ['Lifting your head off the bench to look — that loads the neck.',
      'Lowering to mid-chest instead of to the lower chest.',
      'Standing up fast at the end of the set with your head still low, which makes you dizzy.'] },

'לחיצת חזה על הרצפה במשקולות': {
  s: ['Lie on the floor with the dumbbells on your thighs and roll them to your chest as you lie back.',
      'Knees bent or legs straight, dumbbells over your chest.',
      'Lower until the back of your upper arm touches the floor, and stop there.',
      'Press up out of the pause, without bouncing the elbow.'],
  m: ['Bouncing the elbow off the floor — that loads the elbow joint.',
      'Elbows flared out to the sides instead of about 45 degrees from your body.',
      'Lifting your hips off the floor to press more.'] },

'פרפר בשיפוע במשקולות': {
  s: ['Set the bench to a modest incline and lie back with the dumbbells over your chest.',
      'Palms facing each other, elbows softly bent and held at that angle.',
      'Open your arms out to the sides in a wide arc until you feel the stretch across your chest.',
      'Close along the same arc until the dumbbells are back over your chest.'],
  m: ['Bending and straightening the elbow as you go — that is a press, not a fly.',
      'Opening too far, below the level of the bench — that loads the shoulder joint.',
      'Too much weight, which shrinks the arc down to a small movement.'] },

'חתירה בשתי משקולות': {
  s: ['A dumbbell in each hand, feet hip width, knees softly bent.',
      'Hinge forward with a flat back until your torso is close to parallel with the floor.',
      'Row both dumbbells to your ribs, elbows travelling back close to your body.',
      'Lower them under control until your arms are straight.'],
  m: ['A rounded back — the main risk in any bent-over row.',
      'Standing up as you pull, in order to move more weight.',
      'Pulling with the arms alone, with no movement at the shoulder blades.'] },

'חתירת סיל': {
  s: ['Lie face down on a raised bench with the dumbbells hanging beneath you.',
      'Arms straight down, chest resting on the bench.',
      'Row the dumbbells to your ribs without lifting your chest off the bench.',
      'Lower them under control until your arms are straight.'],
  m: ['Lifting your chest off the bench to help — that is the one thing this exercise exists to prevent.',
      'Kicking with your legs for momentum.',
      'A partial range that never reaches full extension at the bottom.'] },

'הרמת Y': {
  s: ['Stand facing a low cable, a handle in each hand, back straight and stomach braced.',
      'Arms hanging straight down, thumbs pointing up.',
      'Raise your arms forward and up on a diagonal until they form a Y above your head.',
      'Lower them slowly along the same path.'],
  m: ['Too much weight — the lower traps are small, and the movement turns into a pull.',
      'Shoulders rising towards your ears at the top.',
      'Leaning your torso back to get the arms higher.'] },

'לחיצת כתפיים בישיבה': {
  s: ['Sit on a bench with a back rest, dumbbells at shoulder height, palms facing forward.',
      'Back against the rest, stomach braced.',
      'Press up until your arms are almost straight, without clashing the dumbbells.',
      'Lower under control until your elbow is level with your shoulder.'],
  m: ['A big arch in the lower back, which turns it into an incline press.',
      'Elbows drifting back behind the line of your body — that loads the shoulder joint.',
      'Snapping the elbow straight at the top.'] },

'כפיפת זוטמן': {
  s: ['A dumbbell in each hand, arms at your sides, palms facing forward.',
      'Curl up with your elbows tucked against your ribs.',
      'At the top, turn your palms over to face down.',
      'Lower slowly in that reversed grip, and turn back at the bottom.'],
  m: ['Dropping fast through the reversed grip — that lowering is the whole exercise.',
      'Swinging the elbow forward to help on the way up.',
      'Choosing the weight for the way up rather than for the way down.'] },

'סקאל קראשר במשקולות': {
  s: ['Lie on a bench with a dumbbell in each hand over your chest, palms facing each other.',
      'Bring your arms back to a slight angle and keep your elbows fixed there.',
      'Bend at the elbow only and lower the dumbbells to the sides of your head.',
      'Straighten the elbow again without moving your upper arm.'],
  m: ['Elbows flaring out to the sides — that loads the elbow joint.',
      'Moving the upper arm, which turns it into a press.',
      'Lowering onto your head instead of past its sides.'] },

'לאנג׳ לאחור': {
  s: ['Stand tall with a dumbbell in each hand at your sides.',
      'Step back with one leg and lower your hips straight down.',
      'Go down until your back knee is close to the floor and your front knee is over your foot.',
      'Drive through your front heel to stand back up.'],
  m: ['The front knee travelling inwards — that loads the knee joint.',
      'Landing on the back knee instead of lowering onto it.',
      'Leaning your torso forward, which shifts the load to the lower back.'] },

'דדליפט רומני במשקולות': {
  s: ['Stand with a dumbbell in each hand in front of your thighs, feet hip width.',
      'Soften your knees and keep them at that angle throughout.',
      'Push your hips back and lower the dumbbells along your legs until you feel the hamstring stretch.',
      'Come up by driving your hips forward, until you are standing tall.'],
  m: ['Rounding the lower back once the stretch runs out — that is where the rep ends.',
      'Bending the knees further on the way down, which turns it into a squat.',
      'Letting the dumbbells drift away from your legs — that loads the lower back.'] },

'דדליפט על רגל אחת': {
  s: ['Stand on one leg with a dumbbell in the opposite hand.',
      'Soften the knee of the standing leg and keep your hips level.',
      'Hinge forward from the hips and let your free leg rise behind you, in line with your back.',
      'Come up by driving your hips forward, without touching the floor with the free leg.'],
  m: ['The hip of the free leg opening out to the side — it should stay facing the floor.',
      'Rounding the lower back instead of hinging from the hips.',
      'Adding weight before the balance is steady.'] },

'סקוואט סומו': {
  s: ['Stand with your feet wider than your shoulders, toes turned out.',
      'Hold a single dumbbell with both hands in front of you.',
      'Lower straight down with your knees tracking over your toes.',
      'Drive up through your heels until your hips are straight.'],
  m: ['Knees travelling inwards — that loads the knee joint.',
      'Leaning your torso forward instead of going straight down.',
      'Toes and knees pointing in different directions.'] },

'הרמת עקבים ברגל אחת': {
  s: ['Stand on one foot, the ball of it on the step and the heel in the air.',
      'Hold something steady with one hand for balance.',
      'Rise up onto the ball of your foot and hold the top for a moment.',
      'Lower slowly until the heel is stretched below the level of the step.'],
  m: ['Fast bouncing, which uses the tendon rather than the muscle.',
      'Bending the knee as you go, to help.',
      'A short range that never drops below the step.'] },

'כפיפה צידית': {
  s: ['Stand tall with a dumbbell in one hand and the other hand on your waist.',
      'Feet hip width, hips still.',
      'Lean your torso towards the dumbbell without turning it.',
      'Come back to upright by squeezing the opposite side.'],
  m: ['Turning your torso as you lean — that loads the spine.',
      'A dumbbell in both hands, which cancels the resistance on one side.',
      'Leaning forward instead of leaning sideways.'] },

'נשיאת מזוודה': {
  s: ['Pick a single dumbbell up from the floor on one side, with a flat back.',
      'Stand tall, shoulders level, the other hand free.',
      'Walk in a straight line with normal steps, without leaning away to the other side.',
      'Set the dumbbell down under control and swap sides.'],
  m: ['Leaning away to balance — that cancels the work the obliques are there to do.',
      'The shoulder on the loaded side dropping.',
      'Dropping the dumbbell at the end instead of setting it down.'] },
'פרפר בפולי מלמטה למעלה': {
  s: ['Set both pulleys low and take a handle in each hand.',
      'Step forward into a split stance, arms down and out, elbows softly bent and fixed there.',
      'Bring your hands up and in until they meet at upper-chest height.',
      'Let them back along the same arc under control, until you feel the stretch across your chest.'],
  m: ['Bending and straightening the elbow as you go — that is a press, not a fly.',
      'Standing up and leaning back to finish the movement — that loads the lower back.',
      'Letting it snap back, which gives up the useful half.'] },

'פרפר בפולי מלמעלה למטה': {
  s: ['Set both pulleys high and take a handle in each hand.',
      'Step forward into a split stance and lean your torso slightly forward.',
      'Bring your hands down and in until they meet in front of your stomach.',
      'Let them back up and out under control until you feel the stretch.'],
  m: ['Bending the elbow as you go, which turns it into a triceps extension.',
      'Pulling with your back instead of closing with your chest.',
      'Elbows opening behind the line of your body at the end of the rep — that loads the shoulder joint.'] },

'פולי עליון אחיזה רחבה': {
  s: ['Set the thigh pad so you are not lifted off the seat.',
      'Take a grip clearly wider than your shoulders, palms facing forward.',
      'Pull the bar to your upper chest with your elbows travelling straight down.',
      'Come back up under control until your shoulder blades open again.'],
  m: ['A grip so wide that the elbow cannot get below shoulder height.',
      'Pulling behind your neck — a shoulder risk with nothing to show for it.',
      'Leaning far back, which turns it into a row.'] },

'פולי עליון אחיזה תחתונה': {
  s: ['Set the thigh pad and take the bar with an underhand grip about shoulder width.',
      'Sit tall, chest open, arms straight overhead.',
      'Pull the bar to your upper chest, elbows travelling down close to your ribs.',
      'Come back up under control until your arms are almost straight.'],
  m: ['Curling with the elbow — this is a back exercise, not a biceps one.',
      'Leaning back to finish the pull.',
      'Letting the wrist bend back under load — that loads the wrist joint.'] },

'פולי עליון ביד אחת': {
  s: ['Attach a single handle to the high pulley and sit or kneel beneath it.',
      'Hold it in one hand, arm straight overhead, the other hand on your thigh.',
      'Pull the handle towards the ribs on that side, elbow travelling down and back.',
      'Come back up under control until the shoulder blade opens.'],
  m: ['Twisting your torso on every pull instead of keeping it still.',
      'Pulling with the arm alone, with no movement at the shoulder blade.',
      'Leaning your body sideways to add range.'] },

'משיכת פולי בזרוע ישרה': {
  s: ['Stand facing a high pulley and take the bar or rope with straight arms.',
      'Step back, lean your torso slightly forward, stomach braced.',
      'Sweep your hands down in an arc to your thighs without bending your elbow.',
      'Let them back up under control until your arms are in front of your face.'],
  m: ['Bending the elbow as you go — that is a triceps extension.',
      'Standing up and rising on every rep to add force.',
      'Too much weight, which makes a straight arm impossible.'] },

'חתירה בפולי ביד אחת': {
  s: ['Sit facing a low pulley with a single handle, feet on the platform.',
      'Hold it in one hand, arm straight, back upright.',
      'Row the handle to your ribs, elbow travelling back close to your body.',
      'Let it out under control until your arm is straight and the shoulder blade stretches.'],
  m: ['Turning your body back with the pull — that loads the lower back.',
      'Leaning far back instead of pulling with the arm and the shoulder blade.',
      'Pulling too high, to your chest instead of your ribs.'] },

'חתירה בפולי אחיזה רחבה': {
  s: ['Sit facing a low pulley with a long bar, feet on the platform.',
      'Grip wider than your shoulders, palms facing down, back upright.',
      'Row the bar to your lower chest with your elbows out at shoulder height.',
      'Let it out under control until your arms are straight.'],
  m: ['Pulling to your stomach instead of your chest — that is the regular row.',
      'Shoulders rising towards your ears at the end of the pull.',
      'Rocking your torso back and forth to build momentum.'] },

'משיכת כתפיים בפולי': {
  s: ['Stand facing a low pulley and hold a bar or two handles with straight arms.',
      'Step back until the cable is taut, shoulders relaxed and low.',
      'Lift your shoulders straight up towards your ears and hold for a moment.',
      'Lower slowly until your shoulders are all the way down again.'],
  m: ['Rolling the shoulders in a circle — that loads the shoulder joint and adds nothing.',
      'Bending the elbow, which turns it into a pull.',
      'A short range that never returns to a full hang at the bottom.'] },

'הרחקת כתף בהטיה': {
  s: ['Stand beside the pulley post and hold something solid with the near hand.',
      'Lean your body away from it, with a low-pulley handle in the far hand.',
      'Raise that arm out to the side up to shoulder height, elbow softly bent.',
      'Lower slowly until your hand crosses in front of your body.'],
  m: ['Raising above shoulder height — the traps take the work.',
      'Swinging your body to start the movement.',
      'Turning the palm down at the top — that loads the shoulder joint.'] },

'הרמה קדמית בפולי': {
  s: ['Stand with your back to a low pulley, the handle between your legs or at your side.',
      'Arm straight down, stomach braced, feet hip width.',
      'Raise that arm forward to shoulder height.',
      'Lower slowly until the handle returns to your side.'],
  m: ['Leaning your torso back to lift — that loads the lower back.',
      'Raising above shoulder height, which hands the work to the traps.',
      'Bending the elbow, which shortens the arm and the difficulty.'] },

'פרפר הפוך בפולי': {
  s: ['Set two pulleys at chest height and cross the cables — the right one into your left hand and the other way round.',
      'Stand in the middle, arms straight out in front, elbows softly bent.',
      'Open your arms out to the sides and back, to the line of your shoulders.',
      'Let them back under control until your hands cross again.'],
  m: ['Bending the elbow and pulling, which turns it into a row.',
      'Shoulders rising towards your ears as you open.',
      'Standing up and leaning back to open wider.'] },

'חתירה אנכית בפולי': {
  s: ['Stand facing a low pulley and take the bar with a shoulder-width grip.',
      'Arms straight down, bar close to your body.',
      'Pull the bar up along your body to chest height, elbows leading.',
      'Lower it under control until your arms are straight.'],
  m: ['Pulling above shoulder height — that loads the shoulder joint.',
      'Letting the wrists bend under the bar — that loads the wrist joint.',
      'Rocking your body back to help the pull.'] },
'כפיפת פטיש בחבל': {
  s: ['Attach a rope to a low pulley and hold both ends, palms facing each other.',
      'Stand tall with your elbows against your ribs.',
      'Curl up to the top without turning your palms.',
      'Lower slowly until your arms are straight.'],
  m: ['Swinging the elbow forward, which turns it into a pull.',
      'Rocking your body back on the way up.',
      'A partial range that never returns to straight at the bottom.'] },

'כפיפת מרפק בפולי מאחור': {
  s: ['Attach a single handle at shoulder height and turn your back to the pulley.',
      'Step forward until your arm is stretched behind the line of your body.',
      'Bend the elbow and pull the handle forward and up, without moving your upper arm.',
      'Lower slowly until your arm is back behind you, under stretch.'],
  m: ['Bringing the upper arm forward, which cancels the stretch the exercise is built around.',
      'Leaning your torso forward on the way up.',
      'Too much weight, which drags the shoulder back instead of staying at the elbow — that loads the shoulder joint.'] },

'פשיטת מרפק בפולי ביד אחת': {
  s: ['Attach a single handle to a high pulley and take it in one hand.',
      'Stand tall with your elbow against your ribs, bent to a right angle.',
      'Straighten the elbow downwards until your arm is fully extended.',
      'Let it back up slowly until your forearm returns to where it started.'],
  m: ['Moving the elbow back and forth — the upper arm should stay put.',
      'Leaning your body forward to push with your bodyweight.',
      'Snapping the elbow straight at the bottom.'] },

'פשיטת מרפק בפולי אחיזה תחתונה': {
  s: ['Attach a straight bar to a high pulley and hold it underhand, palms facing up.',
      'Stand tall with your elbows against your ribs.',
      'Straighten your elbows downwards until your arms are fully extended, without turning your palms.',
      'Let it back up slowly until your forearms are back where they started.'],
  m: ['Letting the wrists bend under load — that loads the wrist joint.',
      'Elbows drifting forward, which turns it into a pull.',
      'Too much weight for this grip, so the hands give out before the muscle does.'] },

'פשיטת מרפק מעל הראש בחבל': {
  s: ['Attach a rope to a low pulley, take both ends and turn your back to it.',
      'Bring your hands overhead with your elbows bent and the rope behind your head.',
      'Straighten your elbows up and forward until your arms are fully extended.',
      'Bend back slowly until you feel the stretch behind your head.'],
  m: ['Elbows flaring out to the sides — that loads the elbow joint.',
      'Arching your lower back to finish the extension.',
      'Letting the upper arm drop, which turns it into a pull.'] },

'בעיטת טרייספס בפולי': {
  s: ['Attach a single handle to a low pulley and hinge forward with a flat back.',
      'Bring your upper arm in line with your back, elbow bent.',
      'Straighten the elbow back until your arm is fully extended, and hold for a moment.',
      'Bend back slowly without letting the upper arm drop.'],
  m: ['The upper arm falling on every rep — the whole exercise depends on it not moving.',
      'Turning the shoulder back to add to the extension.',
      'Too much weight, which forces you to swing.'] },

'משיכה בין הרגליים': {
  s: ['Attach a rope to a low pulley, turn your back to it and pass the rope between your legs.',
      'Step forward until the cable is taut, feet about shoulder width.',
      'Push your hips back with a flat back until you feel the hamstring stretch.',
      'Drive your hips forward to standing and squeeze your glutes.'],
  m: ['Squatting instead of hinging at the hips — the knees take the work.',
      'Pulling with your arms instead of letting your hips make the movement.',
      'Leaning back at the top — that loads the lower back.'] },

'בעיטת ישבן בפולי': {
  s: ['Attach an ankle strap to a low pulley and stand facing it.',
      'Hold the frame, soften the standing knee, stomach braced.',
      'Kick the free leg back until it is in line with your back.',
      'Bring it back slowly until the leg is under your body again.'],
  m: ['Arching the lower back to get the leg higher — that loads the lower back.',
      'Turning your hips out instead of keeping them facing forward.',
      'Bending the knee, which turns it into a leg curl.'] },

'קירוב ירך בפולי': {
  s: ['Attach an ankle strap to a low pulley and stand side-on to it.',
      'The leg nearest the pulley is the working one; hold the frame for balance.',
      'Pull that leg in, across the front of the other one.',
      'Let it back out slowly until you feel the stretch in the groin.'],
  m: ['Turning your hips to add range.',
      'Leaning your body to the other side to balance.',
      'Letting it snap back out — that is where the load is.'] },

'הרחקת ירך בפולי': {
  s: ['Attach an ankle strap to a low pulley and stand side-on to it.',
      'The leg furthest from the pulley is the working one; hold the frame for balance.',
      'Raise that leg out to the side without bending the knee.',
      'Bring it back slowly until your legs almost touch.'],
  m: ['Leaning your torso to the other side to get the leg higher.',
      'Turning your hips so the leg rises forward instead of out to the side.',
      'Too much weight, which turns it into a movement of the whole hip.'] },

'לחיצת פאלוף': {
  s: ['Attach a handle at chest height and stand side-on to the pulley.',
      'Hold it in both hands against your breastbone, feet about shoulder width.',
      'Push your hands straight out until your arms are extended, without letting your body turn.',
      'Bring them back to your chest slowly, still resisting the turn.'],
  m: ['Letting your torso turn towards the pulley — that is the one thing this exercise exists to prevent.',
      'Leaning sideways instead of standing upright.',
      'Holding your breath instead of breathing through it.'] },

'חיתוך עצים בפולי': {
  s: ['Set the pulley high and stand side-on to it, handle in both hands.',
      'Feet wider than your shoulders, arms straight.',
      'Pull the handle diagonally down and across, turning through your waist and hips together.',
      'Let it back up along the same path under control.'],
  m: ['Turning from the lower back alone while the hips stay locked — that loads the spine.',
      'Bending your elbows and pulling with your arms instead of turning through your body.',
      'Letting it snap back up, which gives up control at the top.'] },
'לחיצת חזה בשיפוע במכונה': {
  s: ['Set the seat height so the handles sit at upper-chest level.',
      'Sit with your back against the pad and your feet flat on the floor.',
      'Press forward and up until your arms are almost straight.',
      'Come back under control until your elbow is just behind the line of your body.'],
  m: ['A seat set too low, which turns it into an overhead press — that loads the shoulder joint.',
      'Lifting your back off the pad to press more.',
      'Snapping the elbow straight at the end.'] },

'מתח במכונת סיוע': {
  s: ['Choose an assistance weight — the higher it is, the easier the rep.',
      'Take the bar a little wider than your shoulders and kneel or stand on the pad.',
      'Pull until your chin passes the bar, elbows driving down to your ribs.',
      'Lower slowly until your arms are fully straight.'],
  m: ['Bouncing off the pad to start the pull.',
      'Dropping on the way down — that is where most of the benefit is.',
      'So much assistance that the set ends before your back has worked.'] },

'משיכת גב במכונה': {
  s: ['Set the thigh pad so you are not lifted off the seat.',
      'Take the bar wider than your shoulders, sit tall, chest open.',
      'Pull the bar to your upper chest, elbows travelling down and back.',
      'Come back up under control until your shoulder blades open.'],
  m: ['Leaning far back, which turns it into a row.',
      'Pulling with your hands instead of leading with your elbows.',
      'Shoulders rising towards your ears at the top.'] },

'חתירה בתמיכת חזה': {
  s: ['Set the pad so your chest rests against it and the handles are within reach.',
      'Feet planted, chest against the pad for the whole set.',
      'Row the handles to your ribs with your elbows travelling back.',
      'Let them out under control until your arms are straight and your shoulder blades stretch.'],
  m: ['Lifting your chest off the pad to pull more — that is the one thing this exercise exists to prevent.',
      'Pulling with the arms alone, with no movement at the shoulder blades.',
      'Shoulders rising towards your ears at the end of the pull.'] },

'חתירה גבוהה במכונה': {
  s: ['Set the seat so the handles are at shoulder height or a little above.',
      'Chest against the pad, overhand grip on the handles.',
      'Pull the handles down and back with your elbows at shoulder height.',
      'Let them out under control until your arms are straight.'],
  m: ['Pulling to your stomach instead of your upper chest — that is the low row.',
      'Tucking your elbows in, which hands the work to the lats.',
      'Rising off the seat to pull more.'] },

'משיכת כתפיים במכונה': {
  s: ['Stand in the Smith machine and hold the bar in front of your thighs, about shoulder width.',
      'Unhook the bar and stand tall, arms straight and shoulders relaxed and low.',
      'Lift your shoulders straight up towards your ears and hold for a moment.',
      'Lower slowly until they hang completely.'],
  m: ['Rolling the shoulders in a circle — that loads the shoulder joint and adds nothing.',
      'Bending the elbow, which turns it into a pull.',
      'A short range that never returns to a full hang.'] },

'הרמת גב 45 מעלות': {
  s: ['Set the pad so it sits just below your hip bone.',
      'Cross your arms on your chest, body in a straight line from head to heels.',
      'Bend at the hips until you feel the hamstring stretch, without rounding your back.',
      'Come up to the straight line and stop — not past it.'],
  m: ['Rising past the straight line — that loads the lower back.',
      'A pad set too high, which blocks the hips from moving.',
      'Rounding your back on the way down instead of hinging at the hips.'] },

'הרחקת כתף במכונה': {
  s: ['Set the seat so your shoulder joint lines up with the machine pivot.',
      'Sit tall with your forearms or elbows against the pads.',
      'Raise your arms out to the sides up to shoulder height.',
      'Lower slowly until the pads are almost back against your body.'],
  m: ['Raising above shoulder height — the traps take the work.',
      'Rising off the seat to help.',
      'Letting it drop on the way down, which gives up the useful half.'] },

'כפיפת מרפק במכונה': {
  s: ['Set the seat so your elbows rest on the pad in line with the machine pivot.',
      'Take the handles with your arms almost straight.',
      'Curl up to the top without lifting your elbows off the pad.',
      'Lower slowly until your arms are almost straight again.'],
  m: ['Elbows lifting off the pad on the way up.',
      'Rising off the seat to help.',
      'A partial range that never returns to straight at the bottom.'] },

'פשיטת מרפק במכונה': {
  s: ['Set the seat so your elbows line up with the machine pivot.',
      'Sit tall with your back against the pad and take the handles.',
      'Straighten your elbows until your arms are fully extended.',
      'Let them back slowly until the elbow returns to where it started.'],
  m: ['Leaning your body forward to push with your bodyweight.',
      'Elbows drifting off the pad, which turns it into a pull.',
      'Snapping the elbow straight at the end.'] },

'לחיצת רגליים ברגל אחת': {
  s: ['Sit in the leg press and place one foot in the middle of the platform.',
      'Keep the other leg out of the way, back and hips against the pad.',
      'Release the catches and lower until your knee is at about a right angle.',
      'Press back through the whole foot, without locking the knee.'],
  m: ['Your hips lifting off the pad at the bottom — that loads the lower back.',
      'The knee travelling inwards — that loads the knee joint.',
      'Pushing with the toes only, so the heel lifts off the platform.'] },

'סקוואט מטוטלת': {
  s: ['Stand in the machine with your shoulders under the pads and your feet on the platform.',
      'Feet about shoulder width, back against the pad.',
      'Release the catches and lower under control, knees tracking over your toes.',
      'Drive up through the whole foot until your hips are straight.'],
  m: ['Your heels lifting off the platform at the bottom.',
      'Knees travelling inwards — that loads the knee joint.',
      'Your back coming away from the pad at the bottom.'] },
'סקוואט בחגורה': {
  s: ['Fasten the belt around your hips and attach it to the load.',
      'Stand on the platforms about shoulder width and hold the handles.',
      'Squat down under control, knees tracking over your toes.',
      'Drive up through the whole foot until your hips are straight.'],
  m: ['Pulling with your arms instead of letting your legs do the work.',
      'A belt sitting on your waist rather than your hips — that loads the lower back.',
      'Knees travelling inwards — that loads the knee joint.'] },

'כפיפת ברך בעמידה': {
  s: ['Set the machine so the pad sits above the Achilles tendon, not on your calf.',
      'Stand tall with your hip against the support and hold the handles.',
      'Curl your knee until your heel comes towards your backside.',
      'Lower slowly until your leg is almost straight.'],
  m: ['Tipping your hips forward to help — that loads the lower back.',
      'A pad sitting high on the calf, which shortens the range.',
      'Letting it drop on the way down, which gives up the useful half.'] },

'הרמת ירך אחורית': {
  s: ['Tuck your feet under the pads and kneel with your knees on the pad.',
      'Body in a straight line from knee to head, hands on your chest.',
      'Lower forward slowly, resisting with your hamstrings.',
      'Pull yourself back up by squeezing the hamstrings, without jerking.'],
  m: ['Rounding your back, or bending at the hips, instead of holding the straight line.',
      'Going down too fast, which turns it into a fall.',
      'Pushing off the floor with your hands on every rep, which hides what the hamstrings can actually do.'] },

'היפ ת׳ראסט במכונה': {
  s: ['Sit in the machine with your back on the pad and the top pad across your hip bones.',
      'Feet on the platform about hip width, knees at a right angle at the top.',
      'Drive your hips up to a straight line from knee to shoulder and squeeze your glutes.',
      'Lower under control, stopping just before the weight settles.'],
  m: ['Arching your lower back at the top instead of squeezing the glutes — that loads the lower back.',
      'A pad sitting on your ribs rather than your hips.',
      'Feet too far out, which hands the work to the hamstrings.'] },

'בעיטת ישבן במכונה': {
  s: ['Set the machine so the pad sits above the knee of the working leg.',
      'Lean forward onto the pads, stomach braced.',
      'Push the leg back until it is in line with your back.',
      'Bring it back slowly until the leg is under your body again.'],
  m: ['Arching the lower back to get the leg higher — that loads the lower back.',
      'Turning your hips out instead of keeping them facing forward.',
      'Swinging it fast, which skips the squeeze.'] },

'קירוב ירך במכונה': {
  s: ['Sit in the machine and rest your thighs against the inner pads.',
      'Set the starting width to a comfortable stretch, not a maximum one.',
      'Bring your legs together until the pads almost touch.',
      'Open slowly back to the stretch, without letting the weight throw you.'],
  m: ['Starting too wide — that loads the groin.',
      'Leaning back and lifting your hips off the seat to close.',
      'Letting it snap open — that is where the risk is.'] },

'הרמת עקבים בלחיצת רגליים': {
  s: ['Sit in the leg press and place the balls of your feet on the edge of the platform.',
      'Legs almost straight but not locked, catches released.',
      'Push the platform away with the balls of your feet as far as it goes, and hold for a moment.',
      'Lower slowly until your calves are fully stretched.'],
  m: ['Bending the knee as you go, which turns it into a short leg press.',
      'A short range that never reaches the stretch at the bottom.',
      'Feet placed too high on the platform, so they slip.'] },

'כפיפות בטן במכונה': {
  s: ['Set the seat so the machine pivot is level with your hip joint.',
      'Hold the handles or pads, back against the rest.',
      'Curl your torso forward from the chest, not from the waist.',
      'Come back slowly to a light stretch, without letting the weight pull you.'],
  m: ['Pulling with your arms instead of contracting your stomach.',
      'Craning your neck forward to reach — that loads the neck.',
      'A short range that never reaches the squeeze at the end.'] },
'שכיבות סמיכה בשיפוע שלילי': {
  s: ['Put your feet on a bench or step and your hands on the floor a little wider than your shoulders.',
      'Body in a straight line from head to heels, stomach and glutes braced.',
      'Lower until your chest nearly touches the floor, elbows back rather than out to the sides.',
      'Press up without snapping the elbow straight.'],
  m: ['Hips dropping — a sign the stomach is not braced, and it loads the lower back.',
      'Feet set too high, which turns it into a shoulder exercise.',
      'Craning your neck forward to reach the floor.'] },

'שכיבות סמיכה רחבות': {
  s: ['Hands on the floor clearly wider than your shoulders, fingers pointing forward.',
      'Body in a straight line from head to heels, stomach braced.',
      'Lower until your chest nearly touches, elbows at about 45 degrees rather than 90.',
      'Press back up along the same path.'],
  m: ['A stance so wide that the elbow opens to 90 degrees — that loads the shoulder joint.',
      'A partial range, going only halfway down.',
      'Hips rising to shorten the movement.'] },

'חתירה הפוכה': {
  s: ['Set a bar at about waist height and lie underneath it, hands a little wider than your shoulders.',
      'Body in a straight line from head to heels, heels on the floor.',
      'Pull your chest to the bar, elbows back and shoulder blades drawing together.',
      'Lower slowly until your arms are straight.'],
  m: ['Hips dropping on the way up — a sign the stomach is not braced.',
      'A pull that stops before your chest reaches the bar.',
      'Leading with your neck instead of getting your chest there.'] },

'לחיצת כתפיים בעמידת ידיים': {
  s: ['Put your hands on the floor a little wider than your shoulders, about a stride from the wall.',
      'Kick up into a handstand with your heels resting against the wall.',
      'Lower slowly until your head lightly touches the floor, elbows forward rather than out to the sides.',
      'Press back up until your arms are straight.'],
  m: ['Elbows flaring out to the sides — that loads the shoulder joint.',
      'A big arch in the lower back to help the press — that loads the lower back.',
      'Dropping fast onto your head instead of lowering under control.'] },

'שכיבות סמיכה יהלום': {
  s: ['Hands under your chest with your thumbs and index fingers touching to make a triangle.',
      'Body in a straight line from head to heels, stomach braced.',
      'Lower until your chest touches your hands, elbows close to your ribs.',
      'Press up until your arms are almost straight.'],
  m: ['Elbows flaring out, which hands the work to the chest.',
      'The wrists under pressure at this angle — that loads the wrist joint.',
      'Hips rising to shorten the movement.'] },

'סקוואט סיסי': {
  s: ['Stand tall, holding something solid with one hand if you need it.',
      'Rise onto the balls of your feet and let your knees travel forward.',
      'Lean back with your body in a straight line from knee to head, and lower slowly.',
      'Come up by squeezing your quads, without bending at the hips.'],
  m: ['Bending at the hips instead of holding the straight line from knee to head.',
      'Going down fast — the knee is in an unforgiving range here.',
      'Going deeper than the knee is ready for.'] },

'ישיבת קיר': {
  s: ['Lean your back against a wall and walk your feet forward.',
      'Slide down until your knees are at a right angle, knees above your ankles.',
      'Keep your whole back against the wall, hands free.',
      'Hold the position and breathe normally for the time.'],
  m: ['Knees out past your toes — that loads the knee joint.',
      'Resting your hands on your thighs, which takes some of the load away.',
      'Holding your breath instead of breathing normally.'] },

'כפיפה נורדית': {
  s: ['Kneel on a mat and hook your ankles under something solid, or have someone hold them.',
      'Body in a straight line from knee to head, hands ready in front of your chest.',
      'Lower forward as slowly as you can control, resisting with your hamstrings.',
      'Catch yourself with your hands and push lightly to return, or pull back up by squeezing.'],
  m: ['Bending at the hips instead of holding the straight line from knee to head.',
      'Free-falling the moment control runs out — stop before that point.',
      'Starting at full range before you have the strength to control it.'] },

'היפ ת׳ראסט ברגל אחת': {
  s: ['Sit on the floor with your upper back resting against a bench or a padded box, a band around both thighs just above the knees.',
      'One foot on the floor with the knee at a right angle, the other leg lifted.',
      'Drive your hips up to a straight line from knee to shoulder, squeeze your glutes and press the working knee out against the band.',
      'Lower under control, stopping before your hips touch the floor.'],
  m: ['The hips dropping on the side of the lifted leg — they should stay level.',
      'Arching your lower back at the top instead of squeezing the glutes — that loads the lower back.',
      'The foot too far out, which hands the work to the hamstrings.',
      'The working knee caving in towards the band.'] },

'סקוואט קוזאק': {
  s: ['Stand with your feet much wider than your shoulders, toes turned out a little.',
      'Shift your weight onto one leg and lower down over it.',
      'Go as deep as the groin of the straight leg allows, keeping that leg straight and its heel down.',
      'Drive through the bent heel and come back to the middle.'],
  m: ['The heel of the bent leg lifting — that shortens the range and pushes the knee forward.',
      'Rounding your back to get lower.',
      'Forcing depth before the groin allows it — that loads the adductors.'] },

'הרמת קדמת השוק': {
  s: ['Lean your back against a wall and walk your heels forward, a little way out from it.',
      'Legs straight, heels on the floor.',
      'Raise the fronts of your feet as far as they will go and hold for a moment.',
      'Lower slowly until your toes touch the floor.'],
  m: ['Bending the knee to help the lift.',
      'The heel coming off the floor as you go.',
      'A short range that never reaches the top.'] },
'סופרמן': {
  s: ['Lie face down on a mat, arms straight out in front and legs straight behind.',
      'Forehead close to the mat, eyes down.',
      'Lift your arms, chest and legs off the mat together, and hold for a moment.',
      'Lower everything slowly until it lightly touches the mat.'],
  m: ['Lifting your head and looking forward — that loads the neck.',
      'Lifting as high as possible instead of squeezing under control — that loads the lower back.',
      'Holding your breath instead of breathing normally.'] },

'בירד דוג': {
  s: ['Get on all fours, hands under your shoulders and knees under your hips.',
      'Brace your stomach so your back stays flat and still.',
      'Reach one arm forward and the opposite leg back, to a line with your back.',
      'Bring them back under control and change sides.'],
  m: ['Your hips turning to the side as the leg rises — they should stay level with the floor.',
      'Arching the lower back to get the leg higher.',
      'Moving fast, which turns it into a rock rather than control.'] },

'כפיפות בטן הפוכות': {
  s: ['Lie on your back on a mat, hands at your sides or under your hips.',
      'Lift your legs until your knees are at a right angle above your hips.',
      'Roll your hips off the mat and bring your knees towards your chest.',
      'Lower your hips slowly until they touch the mat again.'],
  m: ['Swinging your legs for momentum instead of rolling your hips.',
      'Pushing off the floor with your hands to lift your hips.',
      'Arching your lower back on the way down — that loads the lower back.'] },

'סיטאפ': {
  s: ['Lie on your back on a mat, knees bent and feet flat on the floor.',
      'Hands on your chest, or beside your head without pulling.',
      'Come up to sitting, rolling your back up one vertebra at a time.',
      'Lower slowly in the same order until your back is back on the mat.'],
  m: ['Pulling your head with your hands — that loads the neck.',
      'Throwing your arms for momentum instead of rolling your back up.',
      'Your feet lifting off the floor, which gives away that momentum is doing the work.'] },

'הולו הולד': {
  s: ['Lie on your back on a mat and press your lower back into it.',
      'Lift your head, shoulders and legs a little off the mat, arms overhead.',
      'Lower your legs only as far as your lower back stays pressed down.',
      'Hold the position and breathe normally for the time.'],
  m: ['The lower back coming off the mat — lower the legs less.',
      'Tucking your chin hard into your chest — that loads the neck.',
      'Holding your breath instead of breathing normally.'] },

'דד באג': {
  s: ['Lie on your back on a mat, arms straight above your chest and knees at a right angle above your hips.',
      'Press your lower back into the mat and keep it there.',
      'Lower one arm overhead and the opposite leg towards the floor.',
      'Bring them back to the middle under control and change sides.'],
  m: ['The lower back coming off the mat — a smaller range is better.',
      'Lowering the arm and leg on the same side instead of opposite ones.',
      'Moving fast, which skips the control.'] },

'וי אפ': {
  s: ['Lie on your back on a mat, arms straight overhead and legs straight.',
      'Brace your stomach and lift your arms and legs at the same time.',
      'Bring your hands to your feet so your body makes a V.',
      'Lower everything slowly until it lightly touches the mat.'],
  m: ['Bending your knees to reach — that is a crunch.',
      'Swinging your arms for momentum.',
      'Dropping back onto the mat instead of lowering under control.'] },

'בעיטות רפרוף': {
  s: ['Lie on your back on a mat with your hands under your hips.',
      'Lift both legs a little off the mat, legs straight.',
      'Kick up and down alternately in small movements.',
      'Keep your lower back pressed into the mat the whole time.'],
  m: ['The lower back coming off the mat — raise your legs higher.',
      'Big fast kicks instead of small controlled ones.',
      'Lifting your head to watch your feet — that loads the neck.'] },

'כפיפות אופניים': {
  s: ['Lie on your back on a mat, hands beside your head without pulling.',
      'Lift your shoulders a little and bring one knee towards your chest.',
      'Turn your torso so the opposite elbow comes towards that knee.',
      'Change sides under control, without putting your shoulders down.'],
  m: ['Pulling your head with your hands — that loads the neck.',
      'Turning from the elbows instead of from the torso.',
      'Going fast, which turns it into a rock.'] },

'סיטאפ בשיפוע שלילי': {
  s: ['Hook your feet under the pads of a decline bench.',
      'Hands on your chest, rolling your back off the bench one vertebra at a time.',
      'Come up to sitting without pulling on your head.',
      'Lower slowly until your back is back on the bench.'],
  m: ['Dropping backwards instead of lowering under control — that loads the lower back.',
      'Pulling your head with your hands — that loads the neck.',
      'Too steep a decline before you have the strength to control the way down.'] },

'הרמת ברכיים בתלייה': {
  s: ['Hang from a pull-up bar with straight arms, shoulders pulled down away from your ears.',
      'Brace your stomach to stop yourself swinging.',
      'Raise your knees towards your chest, rolling your hips up a little.',
      'Lower slowly until your legs are straight, without losing control.'],
  m: ['Swinging your body for momentum — the stomach stops working.',
      'Raising the knees without rolling the hips, which turns it into a hip flexor exercise.',
      'Shoulders rising towards your ears in the hang.'] },

'רגליים למוט': {
  s: ['Hang from a pull-up bar with straight arms, shoulders pulled down.',
      'Brace your stomach and bring your legs slightly forward to stop the swing.',
      'Raise your straight legs until your toes touch the bar.',
      'Lower slowly back to a full hang, under control.'],
  m: ['A big swing doing most of the work instead of your stomach.',
      'Bending your knees to reach — that is a knee raise.',
      'Dropping on the way down — that loads the shoulder joint at the bottom.'] },

'פלאנק עם משקל': {
  s: ['Rest on your forearms and toes, elbows under your shoulders.',
      'Have someone set a plate on your upper back, between your shoulder blades.',
      'Body in a straight line from head to heels, stomach and glutes braced.',
      'Hold and breathe normally for the time.'],
  m: ['Hips dropping — that loads the lower back, and it is the moment to stop.',
      'Hips rising to make it easier, which takes the load off the stomach.',
      'A plate sitting on your waist rather than between your shoulder blades.'] },
'לחיצת חזה בסמית׳': {
  s: ['Set a bench under the bar so the bar tracks over the middle of your chest.',
      'Lie down, grip a little wider than your shoulders, and turn the bar to unhook it.',
      'Lower to mid-chest, elbows about 45 degrees from your body.',
      'Press up, and hook the bar back at the end of the set.'],
  m: ['A bench that is not centred, so the bar comes down on your neck or your stomach.',
      'Elbows flared to 90 degrees — that loads the shoulder joint.',
      'Bouncing the bar off your chest — the fixed track does not forgive that.'] },

'לחיצת כתפיים בסמית׳': {
  s: ['Set a bench or stand under the bar so it sits in front of your upper chest.',
      'Grip a little wider than your shoulders and unhook the bar.',
      'Press up until your arms are almost straight.',
      'Lower under control to about chin height.'],
  m: ['Standing too far from the track, which forces an arch in the lower back.',
      'Lowering behind your neck — that loads the shoulder joint.',
      'Snapping the elbow straight at the top.'] },

'סקוואט בסמית׳': {
  s: ['Set the bar across your upper traps and unhook it.',
      'Feet slightly forward of the bar, about shoulder width.',
      'Lower under control until your thighs are parallel, or as far as is comfortable.',
      'Drive up through the whole foot until your hips are straight.'],
  m: ['Feet directly under the bar, which pushes the knee forward — that loads the knee joint.',
      'Leaning on the track instead of holding yourself up.',
      'Heels lifting off the floor at the bottom.'] },

'הרמת עקבים בסמית׳': {
  s: ['Put a step or a plate under the bar and set the bar across your upper traps.',
      'Stand with the balls of your feet on the edge, heels hanging.',
      'Rise up as far as you can and hold the top for a moment.',
      'Lower slowly until your calves are fully stretched below the step.'],
  m: ['Fast bouncing, which uses the tendon rather than the muscle.',
      'Bending the knees as you go, to help.',
      'A short range that never drops below the step.'] },

'כפיפת מרפק במוט EZ': {
  s: ['Take an EZ bar underhand on the inner bends, about shoulder width.',
      'Stand tall with your elbows against your ribs.',
      'Curl up to the top without moving your upper arm.',
      'Lower slowly until your arms are almost straight.'],
  m: ['Rocking your body back to lift — that loads the lower back.',
      'Elbows travelling forward at the end of the curl.',
      'A partial range that never returns to straight at the bottom.'] },

'כפיפת עכביש': {
  s: ['Set a bench to an incline and lie face down on it.',
      'Arms hanging straight down holding the bar, chest against the bench.',
      'Curl up to the top without moving your upper arm.',
      'Lower slowly until your arms are fully straight.'],
  m: ['Lifting your chest off the bench to add momentum.',
      'Arms swinging back instead of hanging straight down.',
      'A partial range — here the full stretch at the bottom is the whole point.'] },

'כפיפת מרפק הפוכה': {
  s: ['Take a straight bar overhand, palms facing down.',
      'Stand tall with your elbows against your ribs.',
      'Curl up to the top without bending your wrist.',
      'Lower slowly until your arms are almost straight.'],
  m: ['Bending the wrist up to help — that loads the wrist joint.',
      'Too much weight for this grip, so the hands give out first.',
      'Rocking your body back to lift.'] },

'מתח אחיזה רחבה': {
  s: ['Take the bar clearly wider than your shoulders, palms facing forward.',
      'Start from straight arms, shoulders pulled down and back.',
      'Pull until your chin passes the bar, elbows travelling down and out.',
      'Lower slowly and under control until your arms are straight.'],
  m: ['A grip so wide that the range shrinks to half.',
      'Swinging your body for momentum.',
      'Dropping on the way down — that loads the shoulder joint at the bottom.'] },

'מתח אחיזה ניטרלית': {
  s: ['Take two parallel handles with your palms facing each other.',
      'Start from straight arms, shoulders pulled down.',
      'Pull until your upper chest comes towards the handles, elbows driving to your ribs.',
      'Lower slowly until your arms are straight.'],
  m: ['Swinging your body for momentum.',
      'A partial range that never reaches full extension at the bottom.',
      'Shoulders rising towards your ears at the bottom.'] },

'מתח במשקל': {
  s: ['Wear a dipping belt with a plate, or hold a dumbbell between your feet.',
      'Take the bar a little wider than your shoulders, arms straight.',
      'Pull until your chin passes the bar, without letting the weight swing.',
      'Lower slowly until your arms are straight.'],
  m: ['Adding weight before you have a full range without it.',
      'Letting the weight swing, which pulls you off the line.',
      'Dropping on the way down with the load — that loads the shoulder joint.'] },

'תלייה על המוט': {
  s: ['Take the bar about shoulder width, palms facing forward.',
      'Lift your feet off the floor and let yourself hang.',
      'Keep your shoulders active — pulled down a little rather than up at your ears.',
      'Hold and breathe normally for the time.'],
  m: ['Shoulders going completely slack up to your ears — that loads the shoulder joint.',
      'Swinging instead of hanging still.',
      'Carrying on past the point where the grip is already slipping.'] },

'מקבילים במשקל': {
  s: ['Wear a dipping belt with a plate, or hold a dumbbell between your feet.',
      'Take the bars with straight arms, shoulders pulled down.',
      'Lower until your elbow is at about a right angle, and no deeper.',
      'Press back up until your arms are almost straight.'],
  m: ['Adding weight before you have full control without it.',
      'Going too deep under load — that loads the shoulder joint.',
      'Shoulders rising towards your ears at the bottom.'] },

'לחיצת פלטה': {
  s: ['Press both palms against the two faces of a plate, at chest height.',
      'Squeeze your palms together for the whole set.',
      'Push the plate straight out in front of you until your arms are straight.',
      'Bring it back to your chest slowly, without stopping the squeeze.'],
  m: ['Stopping the squeeze between your palms — then there is no resistance at all.',
      'Raising it above shoulder height instead of pushing straight out.',
      'A plate too heavy to hold, which slips out of your hands.'] },

'הרמת גב במשקל': {
  s: ['Set the pad so it sits just below your hip bone.',
      'Hold a plate against your chest, body in a straight line from head to heels.',
      'Bend at the hips until you feel the hamstring stretch, without rounding your back.',
      'Come up to the straight line and stop — not past it.'],
  m: ['Adding weight before the unloaded version has a full, clean range.',
      'Rising past the straight line under load — that loads the lower back.',
      'Holding the plate behind your neck, which adds leverage against your back.'] },

'הרמה קדמית בפלטה': {
  s: ['Hold a plate with both hands at three and nine o\'clock, arms straight down.',
      'Stand tall, stomach braced, feet hip width.',
      'Raise the plate forward to about eye height.',
      'Lower slowly until it is back in front of your thighs.'],
  m: ['Leaning your torso back to lift — that loads the lower back.',
      'Bending your elbows, which shortens the arm and the difficulty.',
      'Swinging the plate up instead of raising it under control.'] },

'גלגלת אמות': {
  s: ['Hold the roller with both hands, arms straight out in front at shoulder height.',
      'The weight hangs on the rope down to the floor.',
      'Turn the handle hand over hand to wind the rope up and raise the weight.',
      'Wind the other way to lower it slowly.'],
  m: ['Letting your arms drop from shoulder height as they tire.',
      'Dropping the weight instead of winding it back down — that is half the work.',
      'Too much weight, which forces your arms down straight away.'] },
'חתירה ברצועות': {
  s: ['Set the straps and take the handles with straight arms.',
      'Walk your feet forward and lean back until your body is in a straight line, heels down.',
      'Pull your chest towards the handles, elbows back and shoulder blades drawing together.',
      'Lower slowly until your arms are straight.'],
  m: ['Hips dropping on the way up — a sign the stomach is not braced.',
      'Pulling with the arms alone, with no movement at the shoulder blades.',
      'Standing too upright, which takes almost all the resistance away.'] },

'דדליפט במוט טרפז': {
  s: ['Stand in the middle of the bar, feet hip width.',
      'Take both handles, set your back flat and your chest open.',
      'Push the floor away with your legs and stand up.',
      'Lower under control until the bar touches the floor.'],
  m: ['A rounded lower back — stop the set.',
      'Your hips rising before your chest, which turns it into a hinge.',
      'Leaning back at the lockout — that loads the lower back.'] },

'פתיחת גומייה': {
  s: ['Hold a band with both hands about shoulder width, arms straight in front of your chest.',
      'Stand tall with your shoulders down.',
      'Open your arms out to the sides until the band touches your chest.',
      'Bring them back slowly to where you started.'],
  m: ['Bending your elbows and pulling, which turns it into a row.',
      'Shoulders rising towards your ears as you open.',
      'A band too strong for you, which forces momentum instead of control.'] },

'סיבוב חיצוני של הכתף': {
  s: ['Anchor a band at elbow height and stand side-on to it.',
      'Elbow against your ribs and bent to a right angle, forearm across your stomach.',
      'Turn your forearm out away from your body without moving your elbow.',
      'Bring it back slowly across your stomach.'],
  m: ['The elbow drifting away from your ribs — the shoulder stops doing the work.',
      'A band that is too strong — this exercise is meant for a light load.',
      'Turning your whole body instead of just the forearm.'] },

'מקבילים על ספסל': {
  s: ['Sit on the edge of a bench with your hands beside your hips, gripping the edge.',
      'Slide your hips forward off the bench, legs bent or straight.',
      'Lower until your elbow is at about a right angle, elbows back rather than out.',
      'Press back up until your arms are almost straight.'],
  m: ['Going too deep — that loads the shoulder joint at this angle.',
      'Elbows flaring out to the sides.',
      'Hips drifting away from the bench, which shifts the load to the front of the shoulder.'] },

'סקוואט לקופסה': {
  s: ['Set a box or step behind you at a height that gives the depth you want.',
      'Bar across your upper traps, feet about shoulder width.',
      'Push your hips back and lower until you sit lightly on the box.',
      'Stand up off the box through the whole foot, without rocking.'],
  m: ['Dropping onto the box instead of sitting down under control — that loads the spine.',
      'Relaxing completely on the box and then rocking up out of it.',
      'Knees travelling inwards as you stand — that loads the knee joint.'] },

'ירידות מדרגה': {
  s: ['Stand on a step with one foot, the other hanging off the side.',
      'Stomach braced, hands free or at your sides.',
      'Lower slowly until the heel of the hanging leg lightly touches the floor.',
      'Come back up by driving through the heel of the standing leg.'],
  m: ['Landing on the hanging leg to help — it is only meant to touch.',
      'The knee travelling inwards on the way down — that loads the knee joint.',
      'Too high a step before you can control the way down.'] },

'הליכה צידית בגומייה': {
  s: ['Put a band around your shins or above your knees.',
      'Soften your knees and hips, feet about hip width.',
      'Step sideways in small steps, keeping tension in the band.',
      'Walk several steps each way without losing the bend.'],
  m: ['Standing up as you go, which takes the work away from the glutes.',
      'Dragging the trailing leg instead of stepping with it.',
      'Knees travelling inwards, which cancels the tension in the band.'] },

'צדפה': {
  s: ['Lie on your side with a band above your knees, knees bent and feet together.',
      'Hips square to the floor, head resting on your lower arm.',
      'Open your top knee upwards without letting your hips move.',
      'Close slowly until your knees touch.'],
  m: ['Rolling your hips back to open wider — then the glutes are not working.',
      'Your feet coming apart, which gives away that the hips turned.',
      'Moving fast, which skips the squeeze.'] },

'פלאנק קופנהגן': {
  s: ['Lie on your side and rest your top leg on a bench, ankle or knee on the pad.',
      'Prop yourself on your forearm, elbow under your shoulder.',
      'Lift your hips to a straight line from head to bottom leg.',
      'Hold and breathe normally, then lower slowly.'],
  m: ['Hips dropping — that loads the adductors, and it is the moment to stop.',
      'Starting with the ankle on the bench before the knee version holds — that is the long lever.',
      'Turning your torso forward instead of staying on your side.'] },

'הליכה בשיפוע': {
  s: ['Set the treadmill to an incline and a speed you can walk at without holding on.',
      'Stand tall, eyes forward, arms swinging freely.',
      'Walk at a normal stride — an effort you could still speak short sentences at.',
      'Bring the incline and speed down gradually at the end rather than stopping dead.'],
  m: ['Holding the rail, which takes a large part of the effort away.',
      'An incline so steep that the stride becomes a climb on your toes.',
      'Leaning forward onto the console instead of standing tall.'] },

'אופני התנגדות': {
  s: ['Set the seat height so your knee is almost straight at the bottom of the pedal stroke.',
      'Hold the handles, back straight, stomach braced.',
      'Push and pull with your legs and arms together — the resistance rises with your effort.',
      'Slow down gradually at the end rather than stopping dead.'],
  m: ['A seat too low, which closes the knee to a sharp angle — that loads the knee joint.',
      'Working with the legs only, which leaves half the machine out of it.',
      'Starting at full effort — the resistance here builds very fast.'] },

'סקי ארג': {
  s: ['Stand facing the machine and take both handles above head height.',
      'Feet about hip width, knees softly bent.',
      'Pull down through your stomach and hips, finishing with your hands behind your thighs.',
      'Come back up under control to the starting position.'],
  m: ['Pulling with your arms alone — the power here comes from your stomach and hips.',
      'Rounding your back at the end of the pull — that loads the lower back.',
      'Hands stopping at chest height instead of carrying on behind your thighs.'] },

'קפיצה לקופסה': {
  s: ['Pick a box you are sure you can land on, and stand about a stride from it.',
      'Feet hip width, knees softly bent and arms back.',
      'Jump and land on the box with both feet, knees soft.',
      'Step down off the box rather than jumping down.'],
  m: ['Jumping down off the box — that landing loads the knee joint over and over.',
      'Too high a box, which makes you tuck your knees to your chest instead of jumping.',
      'Landing with locked legs instead of soft knees.'] },

'דחיפת מזחלת': {
  s: ['Load the sled and take the uprights high or low, whichever is available.',
      'Arms straight, body leaning forward in a line from head to heels.',
      'Push in short, frequent steps, driving the floor backwards.',
      'Slow down and stop at a distance you decided in advance, not when your legs give out.'],
  m: ['A rounded back under load — that loads the lower back.',
      'Steps too long, which lose the momentum between one and the next.',
      'Arms bending and the body standing up, which takes the drive away from your legs.'] },

'לחיצה צמודה בשיפוע במשקולות': {
  s: ['Bench at 30 degrees, a dumbbell in each hand; lie back with them over your upper chest.',
      'Press the dumbbells together, palms facing each other, and keep squeezing them into each other all the way through.',
      'Lower them together until they nearly touch your upper chest, elbows close to your body.',
      'Press straight up until your arms are nearly straight, without letting them come apart.'],
  m: ['Letting the dumbbells drift apart mid-rep — squeezing them together is the whole point.',
      'Elbows flaring out to the sides, which turns it into an ordinary press.',
      'Too steep an incline — the shoulder takes the work.'] },

'לחיצת חזה בשיפוע בסמית׳': {
  s: ['Set a bench at about 30 degrees under the bar, so the bar comes down to your upper chest.',
      'Grip a little wider than your shoulders and unhook the bar by turning your wrists.',
      'Lower it under control to your upper chest, elbows a little below shoulder line.',
      'Press up until your arms are nearly straight, and hook the bar at the end of the set.'],
  m: ['A bench placed so the bar lands on your neck or stomach — the bar runs on a fixed track, so the bench decides where it lands.',
      'Too steep an incline — the shoulder takes the work.',
      'Elbows flared all the way out to the sides, which loads the shoulder.'] },

'כפיפות בטן עם משקולת': {
  s: ['Lie on your back, knees bent and feet flat on the floor.',
      'Hold one dumbbell in both hands and reach it straight up above your chest, arms straight.',
      'Curl your shoulders off the floor and push the dumbbell toward the ceiling, keeping your arms in line.',
      'Lower slowly until your shoulder blades touch the floor, then start the next rep.'],
  m: ['Pulling your head forward with your neck instead of curling up from your stomach.',
      'Letting your arms drift toward your knees — the dumbbell travels straight up to the ceiling.',
      'Dropping back to the floor instead of lowering under control.'] },

'גשר ישבן עם משקולת': {
  s: ['Lie on your back, knees bent and feet flat on the floor at hip width.',
      'Rest one dumbbell across your hips and hold it in place with both hands.',
      'Drive through your heels and lift your hips until your shoulders, hips and knees are in a line, squeezing your glutes at the top.',
      'Lower slowly until your hips almost touch the floor, then start the next rep.'],
  m: ['Arching your lower back at the top instead of squeezing your glutes.',
      'Pushing through your toes instead of your heels.',
      'Dropping down fast and letting the dumbbell bounce on your hips.'] },

'היפ ת׳ראסט ברגל אחת עם משקולת': {
  s: ['Sit on the floor with your upper back against the edge of a bench and a dumbbell on the hip of your working leg.',
      'Keep one foot flat on the floor and hold the other leg straight in the air.',
      'Drive through the heel on the floor and lift your hips until your shoulders, hip and knee are in a line.',
      'Lower under control until your glutes almost touch the floor, and finish all reps before switching legs.'],
  m: ['Letting your hips twist toward the raised leg.',
      'Arching your lower back at the top.',
      'Kicking the raised leg to help you up.'] },

'שכיבות סמיכה על הברכיים': {
  s: ['Kneel on a mat and place your hands on the floor a little wider than your shoulders, wrists under your shoulders.',
      'Lift your lower legs, cross your ankles, and set your body in a straight line from head to knees.',
      'Bend your elbows and lower your whole body as one piece until your chest nearly touches the floor.',
      'Press the floor away and straighten your arms again, keeping your hands and knees where they are.'],
  m: ['Leaving your hips high so only your shoulders drop.',
      'Flaring your elbows out to the sides at a right angle to your body.',
      'Letting your lower back sag into an arch.'] },

'שכיבות סמיכה מול הקיר': {
  s: ['Stand about a step away from a wall and place your hands on it at shoulder height and shoulder width.',
      'Straighten your arms and hold your body in a straight line from head to heels.',
      'Bend your elbows, keeping them close to your body, and lean your whole body toward the wall as one piece until your chest nearly touches it.',
      'Push the wall away and straighten your arms again, without moving your hands or feet.'],
  m: ['Letting your hips drift back instead of keeping your body straight.',
      'Flaring your elbows out to the sides.',
      'Reaching toward the wall with your head before your chest.'] },

'שכיבות סמיכה פייק': {
  s: ['Start in a push-up position and walk your feet toward your hands until your hips are high and your body forms an upside-down V.',
      'Keep your hands shoulder-width apart, your legs straight or nearly straight, and your head between your arms.',
      'Bend your elbows and lower the top of your head toward the floor, slightly in front of your hands.',
      'Press the floor away and straighten your arms again, keeping your hips high.'],
  m: ['Letting your hips drop, which turns it into an ordinary push-up.',
      'Flaring your elbows out to the sides.',
      'Lowering your head straight between your hands instead of slightly in front of them.'] },

'פשיטת מרפק מעל הראש בפולי תחתון': {
  s: ['Attach a rope to the low pulley and stand with your back to the machine, the cable running up behind you.',
      'Hold the rope ends behind your head, elbows bent and pointing up, close to your head.',
      'Straighten your elbows and raise the rope above your head until your arms are straight.',
      'Lower it slowly back behind your head without letting your elbows drift forward or flare out.'],
  m: ['Letting your elbows flare out instead of staying beside your head.',
      'Arching your lower back to push the weight.',
      'Moving at the shoulder instead of only at the elbow.'] },

'כפיפת מרפק בפולי על ספסל משופע': {
  s: ['Set an incline bench facing the low pulley and lie back on it, the cable coming from the direction of your feet.',
      'Hold the handle with both hands, arms straight, elbows close to your body.',
      'Bend your elbows and curl the handle up to your shoulders without moving your elbows.',
      'Lower it slowly until your arms are straight again.'],
  m: ['Letting your elbows drift forward instead of staying at your sides.',
      'Lifting your back off the bench to pull.',
      'Dropping fast and stopping short of straight arms.'] },

'כפיפת ברך בשכיבה עם משקולת': {
  s: ['Lie face down on a flat bench with your knees at its end and your lower legs past it.',
      'Hold one dumbbell between your feet, legs straight, and grip the bench with your hands.',
      'Bend your knees and lift the dumbbell until your shins are vertical, without lifting your hips.',
      'Lower it slowly until your legs are straight again.'],
  m: ['Lifting your hips off the bench to help.',
      'A loose grip on the dumbbell between your feet.',
      'Dropping fast and losing control.'] },

'קירוב ברכיים לחזה בשכיבה': {
  s: ['Lie on your back, arms straight at your sides and palms on the floor.',
      'Lift both legs slightly off the floor, straight and together.',
      'Pull your knees in to your chest together, keeping your legs side by side.',
      'Straighten your legs back out slowly without resting them on the floor.'],
  m: ['Letting your lower back arch off the floor when your legs are straight.',
      'Pushing hard with your hands instead of working your abs.',
      'Letting your feet touch down between reps.'] },

'הרמת רגל בפלאנק צידי על הברכיים': {
  s: ['Lie on your side propped on your hand, arm straight under your shoulder, knees bent and stacked on the floor.',
      'Lift your torso into a straight line from knees to head, top hand on your waist.',
      'Raise your top leg, still bent at the knee, without rotating your body.',
      'Lower it slowly back onto the bottom leg, then switch sides.'],
  m: ['Letting your torso sag toward the floor as the leg rises.',
      'Rolling back to lift the leg higher.',
      'Sinking into the shoulder over the supporting hand.'] },

'חתירה במוט בתמיכת חזה': {
  s: ['Lie face down on a high incline bench, chest on the pad, legs straight back with your feet on the floor.',
      'Take the bar under the bench with an overhand grip a little wider than your shoulders, arms straight.',
      'Pull the bar up to the underside of the bench, elbows back, and squeeze your shoulder blades together.',
      'Lower it slowly until your arms are straight.'],
  m: ['Lifting your chest off the pad to pull higher.',
      'Swinging the weight up instead of pulling with your back.',
      'Shrugging your shoulders toward your ears.'] },

'חתירה רחבה במשקולות בתמיכת חזה': {
  s: ['Lie face down on a low incline bench, chest on the pad, feet on the floor.',
      'Hold a dumbbell in each hand, arms hanging straight down, palms facing back.',
      'Pull the dumbbells up and out, elbows wide at shoulder height, and squeeze your shoulder blades together.',
      'Lower slowly until your arms are straight.'],
  m: ['Tucking your elbows in, which turns it into a regular row.',
      'Lifting your chest off the pad.',
      'Going so heavy that the range gets short.'] },

'כפיפת ברך בעמידה בפולי': {
  s: ['Attach an ankle strap to the low cable of a cable tower and fasten it around one ankle.',
      'Stand facing the tower, hold the frame with both hands and shift your weight onto the other leg.',
      'Bend the knee and pull your heel back and up toward your seat, keeping the thigh still.',
      'Lower slowly until the leg is straight, then switch legs.'],
  m: ['Swinging the thigh forward instead of bending the knee.',
      'Arching your lower back as you pull.',
      'Letting the cable snap back on the way down.'] },

'גלגל בטן בעמידה': {
  s: ['Stand with straight legs, feet shoulder-width apart, and place the ab wheel on the floor in front of your feet.',
      'Hold the handles with straight arms, back flat and abs braced.',
      'Roll forward slowly until your body is stretched almost level with the floor.',
      'Pull the wheel back to your feet with your abs, without rounding your back.'],
  m: ['Letting your lower back sag toward the floor at full stretch.',
      'Rolling further out than your abs can hold.',
      'Pulling back with your arms instead of your abs.'] },

'פייס פול בכריעה': {
  s: ['Attach a rope to the high pulley of a cable tower and kneel on one knee facing it, the other leg bent in front.',
      'Hold both ends of the rope with your arms straight toward the pulley and your torso upright.',
      'Pull the rope toward your face, elbows high and flaring out, squeezing your shoulder blades together.',
      'Slowly return your arms forward until they are straight.'],
  m: ['Leaning back to move the weight.',
      'Letting your elbows drop below shoulder height.',
      'Pulling to your chest instead of your face.'] },

'הרמה קדמית בפולי במוט': {
  s: ['Attach a bar to the low pulley and stand with your back to the tower, the cable running between your legs.',
      'Hold the bar with an overhand grip in front of your thighs, arms straight and torso upright.',
      'Raise the bar forward with nearly straight arms to shoulder height.',
      'Lower it slowly back in front of your thighs.'],
  m: ['Swinging your back to lift the bar.',
      'Raising well above shoulder height.',
      'Bending your elbows and turning it into a curl.'] },

'מתיחת חזה בכריעה': {
  s: ['Kneel on both knees facing a box or a sturdy bench, knees under your thighs.',
      'Rest your forearms and hands on the top, arms reaching straight forward.',
      'Let your chest and shoulders sink toward the floor, head between your arms, until you feel a stretch across your chest and shoulders.',
      'Hold the position and breathe slowly, then come back up.'],
  m: ['Arching your lower back instead of letting the chest drop.',
      'Sitting back toward your heels.',
      'Pushing into sharp shoulder pain instead of a gentle stretch.'] },

"פיתול עמוד שדרה בישיבה": {
  s: ["Sit on the floor with one leg straight and the other bent, its foot crossed over the straight knee.","Place one hand on the floor behind you and sit tall.","Slowly turn your torso toward the bent knee, looking over your shoulder.","Hold and breathe, then switch sides."],
  m: ["Slumping back instead of sitting tall.","Forcing the turn from the neck alone.","Holding your breath as you turn."] },

"מתיחת פרפר בישיבה": {
  s: ["Sit on the floor and press the soles of your feet together, knees open to the sides.","Hold your feet with both hands and sit tall.","Let your knees sink slowly toward the floor.","Hold and breathe deeply."],
  m: ["Pushing the knees down by force.","Rounding your back forward.","Bouncing instead of holding still."] },

"מתיחת קוברה": {
  s: ["Lie on your stomach with your hands on the floor under your shoulders.","Press through your hands and lift your chest, elbows slightly bent.","Keep your thighs and feet on the floor.","Hold and breathe, then lower slowly."],
  m: ["Shrugging your shoulders up to your ears.","Lifting your thighs off the floor.","Arching so far that your lower back hurts."] },

"כלב מביט מטה": {
  s: ["Start on your hands and knees, hands under your shoulders.","Lift your seat up and back until your body forms an upside-down V.","Press your heels toward the floor, head between your arms.","Hold and breathe, then lower to your knees."],
  m: ["Rounding your back instead of keeping it long.","Forcing your knees locked.","Leaning too much weight onto your hands."] },

"לאנג׳ עמוק": {
  s: ["Step one foot forward and lower your back knee to the floor.","Keep your front knee over your ankle and your torso upright.","Shift forward and down until you feel a stretch at the front of the back thigh.","Hold and breathe, then switch legs."],
  m: ["Letting the front knee travel far past the toes.","Arching your lower back.","Letting your torso fall forward."] },

"חצי שפגט": {
  s: ["Kneel on one knee and straighten the other leg in front of you, heel on the floor.","Place your hands on the floor on either side of the front leg.","Fold your torso forward over the straight leg, back long.","Hold and breathe, then switch legs."],
  m: ["Rounding your back instead of folding from the top of the thigh.","Bending the front knee.","Forcing your body down."] },

"לאנג׳ סהר": {
  s: ["Kneel into a deep lunge with the back knee on the floor.","Raise both arms straight overhead.","Shift forward and reach your arms up and slightly back.","Hold and breathe, then switch legs."],
  m: ["Arching your lower back too far.","Shrugging your shoulders to your ears.","Letting the front knee cave inward."] },

"מתיחת לטאה": {
  s: ["Step one foot forward to the outside of your hand.","Place both hands or forearms on the floor inside the front foot.","Keep the back leg long and let your body sink low.","Hold and breathe, then switch legs."],
  m: ["Forcing the front knee open.","Rounding your back.","Resting on a sore back knee without padding."] },

"מתיחת סקוואט עמוק": {
  s: ["Stand with your feet a little wider than your shoulders, toes turned slightly out.","Lower slowly into as deep a squat as is comfortable.","Bring your palms together in front of your chest and press your knees out with your elbows.","Hold and breathe, then stand up slowly."],
  m: ["Letting your heels lift off the floor.","Rounding your back.","Letting your knees cave inward."] },

"תנוחת גמל": {
  s: ["Kneel on both knees with your thighs upright.","Place your hands on your lower back.","Open your chest and lean back slowly, and if it is comfortable reach your hands to your heels.","Hold and breathe, then come back up slowly."],
  m: ["Throwing your head back.","Sitting back toward your heels.","Dropping into the backbend too fast."] },

"תנוחת יונה": {
  s: ["Bring one knee forward to the floor with its shin angled in front of you.","Stretch the other leg straight back.","Keep your torso upright or fold it forward over the front leg.","Hold and breathe, then switch legs."],
  m: ["Tipping to one side instead of staying square.","Feeling pain in the front knee.","Holding your breath."] },

"תנוחת ילד": {
  s: ["Kneel on the floor and sit back on your heels.","Fold your torso forward until your forehead is near the floor.","Stretch your arms forward along the floor.","Relax and breathe deeply."],
  m: ["Lifting your seat off your heels.","Tensing your shoulders.","Shallow breathing instead of deep."] },

"מתיחת צוואר הצידה": {
  s: ["Stand or sit tall with your shoulders relaxed.","Slowly tilt your head to the side, ear toward the shoulder.","Rest your hand gently on your head to deepen it a little.","Hold and breathe, then switch sides."],
  m: ["Pulling your head with your hand.","Lifting the shoulder toward the ear.","Turning the head instead of tilting it."] },

"מתיחת כתף לרוחב החזה": {
  s: ["Stand tall and bring one arm straight across your chest.","Hold it above the elbow with your other hand.","Gently draw it toward your chest until you feel the stretch in the shoulder.","Hold and breathe, then switch sides."],
  m: ["Letting the shoulder rise toward the ear.","Twisting your torso instead of staying square.","Pulling on the elbow joint itself."] },

"מתיחת יד אחורית מעל הראש": {
  s: ["Raise one arm overhead and bend the elbow so the hand drops between your shoulder blades.","Hold the elbow with your other hand.","Gently draw it toward your head.","Hold and breathe, then switch sides."],
  m: ["Pushing your head forward.","Arching your lower back.","Pulling too hard on the elbow."] },

"מתיחת אגן בכריעה": {
  s: ["Kneel on one knee with the other foot flat on the floor in front.","Rest your hands on the front knee and keep your torso upright.","Squeeze your glutes and shift forward a little until you feel a stretch at the front of the back thigh.","Hold and breathe, then switch legs."],
  m: ["Arching your lower back.","Leaning your torso forward.","Letting the front knee travel far past the toes."] },

"מתיחת ארבע ראשי בעמידה": {
  s: ["Stand on one leg, holding something steady for balance if you need to.","Bend the other knee and hold the ankle behind you.","Draw the heel toward your seat, knees close together.","Hold and breathe, then switch legs."],
  m: ["Letting the knee drift out to the side.","Arching your lower back.","Leaning your torso forward."] },

"כפיפה לפנים בעמידה": {
  s: ["Stand with your feet hip-width apart and your knees soft.","Fold your torso forward and down from the top of the thighs.","Let your head and arms hang toward the floor.","Hold and breathe, then roll up slowly."],
  m: ["Forcing your knees locked.","Bouncing to reach further.","Standing up so fast you feel dizzy."] },

"מתיחת שוק קדמית בישיבה": {
  s: ["Sit on the floor with one leg straight in front of you.","Rest the ankle of the other leg on the thigh of the straight leg.","Hold the top of the foot and gently draw it into a point until you feel the stretch along the front of the shin.","Hold and breathe, then switch legs."],
  m: ["Pulling the toes too hard.","Slumping instead of sitting tall.","Pressing on the knee of the resting leg."] },

"מתיחת שוק קדמית בישיבה על העקבים": {
  s: ["Kneel on the floor with the tops of your feet flat on the floor.","Sit back slowly onto your heels.","Rest your hands on your thighs and sit tall.","Hold and breathe, lifting your knees a little to deepen it if you need to."],
  m: ["Dropping onto your heels too fast.","Curling the toes under.","Rounding your back."] },

"מתיחת שוקיים כנגד קיר": {
  s: ["Stand facing a wall with your hands on it at shoulder height.","Step one foot back, knee straight and heel on the floor.","Bend the front knee and lean toward the wall until you feel the stretch in the back calf.","Hold and breathe, then switch legs."],
  m: ["Letting the back heel lift.","Turning the back foot out.","Arching your lower back."] },

"מתיחת שוקיים על מדרגה": {
  s: ["Stand on the edge of a step with the balls of your feet on it.","Hold something steady for balance.","Let your heels lower slowly below the edge of the step.","Hold and breathe, then come back up."],
  m: ["Bouncing instead of lowering calmly.","Forcing your knees locked.","Standing on the tips of the toes only."] },

"מתיחת שוקיים עם כף רגל מוגבהת": {
  s: ["Rest the ball of one foot on a block or low step, heel on the floor.","Keep that knee straight.","Lean your body slightly forward until you feel the stretch in the calf.","Hold and breathe, then switch legs."],
  m: ["Letting the knee bend.","Using a block that is too high.","Leaning to one side."] },

"מתיחת סולאוס בברך כפופה": {
  s: ["Stand in a short split stance with one foot slightly behind.","Bend both knees, keeping the back heel on the floor.","Sink down until you feel the stretch low in the back calf.","Hold and breathe, then switch legs."],
  m: ["Letting the back heel lift.","Taking too long a stance.","Leaning the torso forward."] },

"מתיחת ירך אחורית עם רגל על ספסל": {
  s: ["Stand facing a low box or bench and rest one heel on it.","Keep both knees straight.","Fold your torso forward over the raised leg, back long.","Hold and breathe, then switch legs."],
  m: ["Rounding your back.","Using a surface that is too high.","Forcing the standing knee locked."] },

"מתיחת ירך אחורית בשכיבה עם רצועה": {
  s: ["Lie on your back with one leg straight on the floor.","Loop a strap around the other foot.","Raise that leg straight up and gently pull on the strap.","Hold and breathe, then switch legs."],
  m: ["Letting the raised knee bend.","Lifting your shoulders off the floor.","Pulling too hard on the strap."] },

"מתיחת ארבע ראשי בהישענות לאחור": {
  s: ["Kneel and sit back on your heels.","Place your hands on the floor behind you.","Lean back slowly onto your hands until you feel the stretch along the front of the thighs.","Hold and breathe, then come back slowly."],
  m: ["Letting the knees splay apart.","Leaning back too fast.","Pushing into knee pain."] },

"מתיחת יונה מלכותית": {
  s: ["Start in pigeon pose: one knee forward, the other leg long behind.","Bend the back knee and bring the foot up.","Hold the foot with your hand and gently draw it toward your back.","Hold and breathe, then switch sides."],
  m: ["Arching the lower back too far.","Tipping to one side.","Pulling too hard on the foot."] },

"מתיחת צד בישיבה": {
  s: ["Sit on the floor with one leg straight out to the side and the other bent in.","Raise the far arm overhead.","Lean your torso toward the straight leg, the other hand resting on that leg.","Hold and breathe, then switch sides."],
  m: ["Twisting forward instead of leaning sideways.","Shrugging the shoulder to the ear.","Lifting your seat off the floor."] },

"כפיפה לפנים בישיבה": {
  s: ["Sit on the floor with both legs straight in front of you.","Sit tall and lengthen your back.","Fold forward from the top of the thighs and reach toward your feet.","Hold and breathe deeply."],
  m: ["Rounding your back instead of folding forward.","Bending the knees.","Bouncing to reach further."] },

"כפיפה לפנים בפיסוק רחב": {
  s: ["Stand with your feet wide apart, toes pointing forward.","Rest your hands on your thighs and lengthen your back.","Fold forward and down, placing your hands on the floor.","Hold and breathe, then rise slowly."],
  m: ["Turning the feet out.","Forcing the knees locked.","Standing up so fast you feel dizzy."] },

"חיבוק ברכיים לחזה": {
  s: ["Lie on your back.","Draw both knees toward your chest.","Hug them with your arms and gently pull.","Hold and breathe, letting your lower back relax."],
  m: ["Lifting your head and shoulders.","Pulling too hard.","Holding your breath."] },

"פיתול עמוד שדרה בשכיבה": {
  s: ["Lie on your back with your arms open to the sides.","Bend one knee and bring it across your body to the other side.","Keep both shoulders on the floor and turn your head the other way.","Hold and breathe, then switch sides."],
  m: ["Letting a shoulder lift off the floor.","Forcing the knee down.","Twisting quickly."] },

'גוד מורנינג בישיבה': {
  s: ['Sit on the end of a flat bench, feet wide, a bar resting on your upper back.',
      'Hold the bar, back flat and chest open.',
      'Hinge your torso forward from the hips, back flat, until it is nearly parallel to your thighs.',
      'Return to sitting upright using your lower back and glutes.'],
  m: ['Rounding your back on the way down.',
      'Going too deep before your back is ready.',
      'Moving too fast.'] },

'חתירה בפולי תחתון בהטיה': {
  s: ['Stand facing a low pulley with a straight bar, knees slightly bent, torso leaning forward with a flat back.',
      'Hold the bar with your arms straight toward the pulley.',
      'Row the bar to your stomach, elbows driving back close to your body.',
      'Return slowly until your arms are straight, without changing your torso angle.'],
  m: ['Standing up a little more on every rep.',
      'Rounding your back.',
      'Pulling with your arms instead of your back.'] },

'חתירה ביד אחת בגומייה בישיבה': {
  s: ['Sit on the floor with your legs straight in front of you and the band anchored ahead of you at foot height.',
      'Hold the handle in one hand, arm straight forward, back tall.',
      'Row the handle to the side of your waist, elbow close to your body and moving back.',
      'Return slowly until your arm is straight, then switch arms.'],
  m: ['Leaning back to pull instead of working your back.',
      'Rounding your back forward on the way back out.',
      'Letting your elbow flare out to the side instead of moving back.'] },

'חתירה במשקולות בשכיבה על ספסל משופע': {
  s: ['Set a bench to a low incline and lie on it face down, your chest against the top end.',
      'Hold a dumbbell in each hand with your arms hanging straight down.',
      'Row the dumbbells up to the sides of your body, elbows driving back.',
      'Lower slowly until your arms are straight.'],
  m: ['Lifting your chest off the bench to help the pull.',
      'Shrugging your shoulders up instead of pulling with your back.',
      'Dropping the weights without control.'] },

'ירידות אגן בפלאנק צידי': {
  s: ['Lie on your side propped on your hand, arm straight under your shoulder, legs straight and stacked.',
      'Rest your top hand on your hip and lift your hips into a straight line from ankles to head.',
      'Lower your hips slowly toward the floor without touching it.',
      'Lift them back into the straight line with your obliques, then switch sides.'],
  m: ['Letting your shoulder sink over the supporting hand.',
      'Rotating forward or back instead of moving straight up and down.',
      'Resting your hips on the floor between reps.'] },

'קירוב ברכיים לחזה בישיבה על ספסל': {
  s: ['Sit on the end of a flat bench and hold it with your hands beside your hips.',
      'Lean your torso back and extend your legs forward and down, feet off the floor.',
      'Pull your knees in to your chest and bring your torso up a little to meet them.',
      'Extend your legs again slowly without touching the floor.'],
  m: ['Touching the floor between reps.',
      'Swinging from the legs instead of contracting your abs.',
      'Shrugging your shoulders up toward your ears.'] },

'כפיפה צידית על ספסל 45°': {
  s: ['Lock your feet at the bottom of a 45 degree bench and rest your hips on the pad, body in a straight line.',
      'Put your hands behind your head, elbows out.',
      'Bend your torso to the side from the waist, without twisting forward or back.',
      'Return slowly to a straight line, and switch sides on the next set.'],
  m: ['Twisting the torso instead of bending cleanly to the side.',
      'Pulling on your head with your hands.',
      'Letting your hips move on the pad instead of staying still.'] },

'נגיעה בבהונות עם פלטה': {
  s: ['Lie on your back and raise your legs straight up, soles toward the ceiling.',
      'Hold a weight plate in both hands, arms straight above your chest.',
      'Crunch your abs to lift your shoulder blades off the floor and reach the plate toward your feet.',
      'Lower your shoulder blades back to the floor slowly.'],
  m: ['Pulling with your neck instead of your abs.',
      'Letting your legs drop forward instead of staying vertical.',
      'Swinging instead of moving under control.'] },

'היפ ת׳ראסט בסמית׳': {
  s: ['Set a low bench crosswise inside the Smith machine and sit on the floor with your shoulder blades against its edge.',
      'Set the bar so it runs across your upper thighs, with a pad on it.',
      'Feet flat on the floor about shoulder width apart, drive the bar up until your body is straight from shoulders to knees.',
      'Hold for a moment at the top, then lower slowly to just above the floor.'],
  m: ['Arching your lower back at the top instead of finishing with your glutes.',
      'Feet too close or too far, so your shins are not vertical at the top.',
      'Letting your shoulder blades slide along the bench instead of staying on its edge.'] },

'פרנץ׳ פרס בשכיבה במוט': {
  s: ['Lie on a flat bench, feet on the floor, holding a barbell with a narrow grip over your chest, arms straight.',
      'Tilt your arms slightly back toward your head and hold them there.',
      'Bend only at the elbows and lower the bar behind your head, down to the level of the bench.',
      'Straighten your elbows until your arms are straight again.'],
  m: ['Letting your elbows flare out to the sides.',
      'Moving from the shoulders instead of only the elbows.',
      'Stopping short instead of lowering the bar behind your head.'] },

'פשיטת מרפק מעל הראש במוט EZ בישיבה': {
  s: ['Sit upright at the end of a flat bench, feet flat on the floor.',
      'Hold an EZ bar with a narrow grip on the inner bends and press it overhead, arms straight.',
      'Bend your elbows and lower the bar behind your head, elbows pointing up and close to your head.',
      'Straighten your elbows back to full extension overhead.'],
  m: ['Letting your elbows flare out to the sides.',
      'Arching your lower back while the bar is overhead.',
      'Stopping short instead of lowering the bar behind your head.'] },

'שכיבות סמיכה על כדור כוח': {
  s: ['Put a medicine ball on the floor and place both hands on it, close together, under your chest.',
      'Step your feet back until your body is straight from head to heels, on your toes.',
      'Bend your elbows and lower your chest toward the ball, keeping your body straight.',
      'Push back up until your arms are straight.'],
  m: ['Letting your hips sag or pike instead of holding a straight line.',
      'Letting your hands slide off the sides of the ball.',
      'Going only part of the way down.'] },

'חבלי קרב': {
  s: ['Take an end in each hand, feet about shoulder width, knees softly bent.',
      'Step back until the ropes are nearly taut, stomach braced.',
      'Swing your arms alternately up and down in continuous waves.',
      'Slow down gradually at the end of the set rather than dropping the ropes.'],
  m: ['Standing up and losing the bend in your knees as you tire.',
      'Moving from the shoulders alone — the waves here start at your hips.',
      'Holding your breath instead of breathing normally.'] },
'סיבוב פנימי של הכתף בפולי': {
  s: ['Stand side-on to the cable tower with the handle at elbow height, holding it in the hand nearer the tower.',
      'Tuck your elbow against your side, bent to 90 degrees, forearm pointing out toward the tower.',
      'Rotate your forearm inward across your stomach, keeping the elbow pinned to your side.',
      'Let it return slowly, then switch sides.'],
  m: ['Letting the elbow drift away from your body as you rotate.',
      'Turning your whole body instead of rotating at the shoulder.',
      'Using a weight so heavy that it snaps your arm back.'] },
'קירוב ירך בפלאנק קופנהגן': {
  s: ['Lie on your side propped on your forearm, elbow under your shoulder, and rest your top leg on a bench.',
      'Lift your body into a straight line from head to feet, the bottom leg hanging below the bench.',
      'Raise the bottom leg until it meets the bench, without rotating your body.',
      'Lower it slowly, and switch sides after the set.'],
  m: ['Letting your middle sag toward the floor as the leg rises.',
      'Rolling your body forward or back.',
      'Sinking into the shoulder over the supporting elbow.'] },
'פרפר בגומייה מלמעלה למטה': {
  s: ['Anchor a band above head height behind you and hold one end in each hand.',
      'Step forward until the band is taut, arms open and slightly bent, chest up.',
      'Sweep your hands down and together in front of your lower chest.',
      'Let your arms open back up slowly against the pull of the band.'],
  m: ['Bending and straightening the elbows, which turns it into a press.',
      'Letting the band snap your arms back open.',
      'Rounding your shoulders forward as the hands meet.'] },
'סיבוב חיצוני של הכתף בשכיבה על הצד': {
  s: ['Lie on your side with a light dumbbell in your top hand and a folded towel between that elbow and your ribs.',
      'Bend the elbow to 90 degrees, forearm resting across your stomach.',
      'Rotate your forearm up toward the ceiling, keeping the elbow against your side.',
      'Lower it slowly back across your stomach, then switch sides.'],
  m: ['Lifting the elbow off your side to raise the weight higher.',
      'Rolling your body backward to help the arm up.',
      'Choosing a dumbbell too heavy to lower slowly.'] },
'סיבוב חיצוני של הכתף בפולי': {
  s: ['Stand side-on to the cable tower with the handle at elbow height, holding it in the hand farther from the tower.',
      'Tuck your elbow against your side, bent to 90 degrees, forearm across your stomach.',
      'Rotate your forearm outward, away from the tower, keeping the elbow pinned to your side.',
      'Let it return slowly across your stomach, then switch sides.'],
  m: ['Letting the elbow drift away from your body as you rotate.',
      'Turning your whole body instead of rotating at the shoulder.',
      'Using a weight so heavy that it snaps your arm back.'] },
'חתירת לנדמיין ביד אחת בתמיכת ספסל': {
  s: ['Set one end of a bar into a corner, load the other end, and place a flat bench beside it.',
      'Rest your free hand and the same-side knee on the bench, back flat, and grip the bar just below the plates.',
      'Row the end of the bar toward your ribs, elbow close to your body.',
      'Lower it under control until your arm is straight, then switch sides.'],
  m: ['Twisting your torso to heave the weight up.',
      'Rounding your back at the bottom.',
      'Pulling with the arm alone, without moving the shoulder blade.'] },
'משיכה בין הרגליים בכריעה': {
  s: ['Attach a rope to a low pulley and kneel with your back to it, knees hip-width apart.',
      'Hold the rope between your thighs with both hands, arms straight.',
      'Sit your hips back toward your heels with a flat back.',
      'Drive your hips forward until you are upright from knees to head, squeezing your glutes.'],
  m: ['Pulling the rope with your arms instead of moving from the hips.',
      'Leaning back past upright at the top.',
      'Rounding your back as you sit back.'] },
'פשיטת ירך ברצועות TRX': {
  s: ['Anchor suspension straps high in front of you and hold the handles with your arms straight overhead.',
      'Stand with feet hip-width apart, knees soft, and push your hips back until your torso leans forward, hanging from the straps.',
      'Drive your hips forward to stand fully upright, arms still overhead, squeezing your glutes.',
      'Hinge back slowly with a flat back.'],
  m: ['Pulling with your arms instead of moving from the hips.',
      'Rounding your back as you lean forward.',
      'Leaning back past upright at the top.'] },
'החזקת הרמת גב בשכיבה': {
  s: ['Lie face down on a mat, legs straight and hands lightly behind your head.',
      'Squeeze your glutes and keep your eyes on the mat.',
      'Lift your chest just off the mat, legs staying down.',
      'Hold, breathing steadily, then lower slowly.'],
  m: ['Craning your neck to look forward.',
      'Lifting as high as possible instead of holding a controlled height.',
      'Holding your breath.'] },
'הרמת גב הפוכה ברגל אחת בגומייה': {
  s: ['Loop a band around a low bar or rack post and around one ankle.',
      'Lie face down on a bench with your hips at its end, holding the bench for support.',
      'Lift the banded leg straight behind you until it lines up with your body.',
      'Lower it slowly against the band, then switch legs after the set.'],
  m: ['Swinging the leg up with momentum.',
      'Arching your lower back to lift the leg higher.',
      'Twisting your hips to the side.'] },
'הרמת גב ברגל אחת במתקן GHD': {
  s: ['Set yourself on a glute ham developer with your hips on the pad and one foot hooked under the ankle roller.',
      'Lift the other leg off the footplate and keep it straight behind you.',
      'Lower your upper body with a flat back until you feel the hamstring stretch.',
      'Rise back to a straight line, then switch legs after the set.'],
  m: ['Rounding your back on the way down.',
      'Twisting your hips toward the free leg.',
      'Arching past a straight line at the top.'] },
'הרמת גב 45 מעלות בגומייה': {
  s: ['Run a band under the footplate of a 45 degree bench and across your upper back, holding the ends at your shoulders.',
      'Set the pad just below your hip bone, body straight from head to heels.',
      'Bend at the hips until you feel the hamstring stretch, without rounding your back.',
      'Rise against the band to the straight line, and stop there.'],
  m: ['Letting the band pull you down fast.',
      'Arching past a straight line at the top.',
      'Rounding your back at the bottom.'] },
'הרמת גב על הרצפה עם מגבת': {
  s: ['Lie face down on a mat holding a towel taut between your hands, arms straight out in front.',
      'Lift your chest and arms off the mat, legs staying down.',
      'Pull the towel down behind your head toward your shoulders, keeping it taut.',
      'Push it back out in front, then lower your chest to the mat.'],
  m: ['Letting the towel go slack.',
      'Craning your neck to look forward.',
      'Kicking your legs up to help the lift.'] },
'הרמת גב הפוכה על ספסל משופע': {
  s: ['Lie face down on an incline bench, head toward the top, and hold its sides.',
      'Let your legs hang straight off the low end.',
      'Lift your legs together until they line up with your body, squeezing your glutes.',
      'Lower them slowly without letting them drop.'],
  m: ['Swinging the legs up with momentum.',
      'Bending the knees.',
      'Arching your lower back past the line of your body.'] },
'הרמת גב הפוכה עם משקולת על ספסל': {
  s: ['Lie face down on a high flat bench with your hips at its end, holding the bench.',
      'Grip a light dumbbell between your feet, legs hanging down.',
      'Lift your legs until they line up with your body, squeezing your glutes.',
      'Lower them slowly without letting the dumbbell slip.'],
  m: ['Swinging the legs up with momentum.',
      'Arching your lower back past the line of your body.',
      'A dumbbell too heavy to hold securely between your feet.'] },
'הרמת גב עם סיבוב במתקן GHD': {
  s: ['Set yourself on a glute ham developer with your hips on the pad and your feet under the ankle rollers.',
      'Cross your arms on your chest and lower your upper body with a flat back.',
      'Rise to a straight line, turning your chest to one side as you come up.',
      'Lower again, and turn to the other side on the next rep.'],
  m: ['Twisting at the bottom instead of on the way up.',
      'Rounding your back as you lower.',
      'Arching past a straight line at the top.'] },
'הרמת גב 45 מעלות עם סיבוב': {
  s: ['Set the pad of a 45 degree bench just below your hip bone and cross your arms on your chest.',
      'Bend at the hips with a flat back until you feel the hamstring stretch.',
      'Rise to the straight line, turning your chest to one side at the top.',
      'Lower with your chest facing down again, and alternate sides.'],
  m: ['Twisting before your back has come up.',
      'Rounding your back at the bottom.',
      'Arching past a straight line at the top.'] },
'דדליפט רומני בגומייה': {
  s: ['Stand on a long band with both feet, hip-width apart, holding it in both hands.',
      'Soften your knees and push your hips back with a flat back until your hands are near your shins.',
      'Drive your hips forward to stand fully upright, hips locked out.',
      'Lower slowly against the pull of the band.'],
  m: ['Rounding your back to reach lower.',
      'Bending the knees deeply, which turns it into a squat.',
      'Letting the band pull you down fast.'] },
'הרמת גב בשכיבה על הרצפה': {
  s: ['Lie face down on a mat, legs straight and hands lightly behind your head.',
      'Keep your eyes on the mat and your legs pressed down.',
      'Lift your chest off the mat as far as is comfortable.',
      'Lower slowly until your chest touches the mat.'],
  m: ['Pulling on your head with your hands.',
      'Jerking up instead of lifting smoothly.',
      'Lifting your legs to get higher.'] },
'הרמת גב הפוכה בגומייה': {
  s: ['Anchor a band low beneath the end of a high bench and loop it around both ankles.',
      'Lie face down with your hips at the end of the bench, holding it for support.',
      'Lift both legs together until they line up with your body, squeezing your glutes.',
      'Lower them slowly against the band.'],
  m: ['Swinging the legs up with momentum.',
      'Arching your lower back past the line of your body.',
      'Letting the band yank your legs back down.'] },
'סקוואט ברגל אחת לקופסה נמוכה': {
  s: ['Sit on a low box, well below knee height, one foot flat in front of it and the other leg held straight out.',
      'Reach your arms forward and bring your chest over the standing knee.',
      'Stand up on one leg until your hip and knee are straight, without the free foot touching the floor.',
      'Sit back down onto the low box slowly and under control.'],
  m: ['Dropping onto the box instead of sitting down under control.',
      'The standing knee collapsing inward.',
      'Pushing off the floor with the free foot.'] },
'סקוואט גובלט לקופסה': {
  s: ['Set a box behind you and hold a dumbbell or kettlebell upright against your chest.',
      'Feet about shoulder width, toes turned out a little.',
      'Push your hips back and lower until you sit lightly on the box, elbows between your knees.',
      'Stand up off the box through the whole foot, without rocking.'],
  m: ['Dropping onto the box and relaxing.',
      'The weight drifting away from your chest.',
      'Rocking back to get momentum off the box.'] },
'סקוואט פיסטול בקפיצה לקופסה': {
  s: ['Stand on one leg facing a low box, the other leg held straight out in front.',
      'Lower into a one-leg squat as deep as you can control.',
      'Drive up explosively and jump onto the box, landing softly on the same leg.',
      'Step down, reset, and switch legs after the set.'],
  m: ['Landing with a stiff knee.',
      'The knee collapsing inward on take-off or landing.',
      'A box too high to land on with control.'] },
'סקוואט פיסטול לקופסה': {
  s: ['Stand on one leg in front of a knee-height box, the other leg held straight out in front.',
      'Reach your arms forward for balance.',
      'Sit your hips back and lower on one leg until you touch the box.',
      'Stand back up on the same leg without rocking, then switch legs after the set.'],
  m: ['Falling onto the box at the bottom.',
      'The heel of the standing foot lifting.',
      'The free leg dropping to the floor.'] },
'הרמת רגליים ישרות בתלייה עם סיבוב': {
  s: ['Hang from a pull-up bar with straight arms, shoulders pulled down away from your ears.',
      'Keep your legs straight and together and brace your stomach.',
      'Raise your legs up and to one side, rolling your hips until your feet reach the bar.',
      'Lower slowly to the middle, and raise to the other side on the next rep.'],
  m: ['Swinging your body for momentum.',
      'Bending the knees to get the feet higher.',
      'Dropping the legs instead of lowering them.'] },
'הרמת ברכיים בתלייה עם משקולת': {
  s: ['Hang from a pull-up bar with a light dumbbell gripped between your feet.',
      'Brace your stomach to stop yourself swinging.',
      'Raise your knees toward your chest, rolling your hips up at the top.',
      'Lower slowly until your legs are straight, keeping hold of the dumbbell.'],
  m: ['Swinging your body for momentum.',
      'Raising the knees without rolling the hips.',
      'A dumbbell too heavy to grip securely between your feet.'] },
'דדליפט סומו בחגורת משקל': {
  s: ['Put on a dip belt with a weight hanging from its chain, and stand on two boxes, feet wide and toes out.',
      'Keep your chest up, hands free or on your hips.',
      'Push your hips back and bend your knees until the weight nears the floor.',
      'Drive through your heels to stand tall, squeezing your glutes.'],
  m: ['Letting the knees cave inward.',
      'Rounding your back at the bottom.',
      'Letting the weight swing between your legs.'] },
'דדליפט סומו בעמידה על הגבהה': {
  s: ['Stand on a low platform with the bar over your midfoot, feet wide and toes out.',
      'Grip the bar inside your legs, back flat and hips low.',
      'Push the floor apart and stand, keeping the bar close to your legs.',
      'Lock out with your hips, then lower the bar back to the floor under control.'],
  m: ['Rounding your back to reach the lower start.',
      'Hips shooting up before the bar leaves the floor.',
      'Knees caving inward.'] },
'דדליפט סומו עם שרשראות': {
  s: ['Hang a chain from each end of the bar so that part of it rests on the floor.',
      'Wide stance, toes out, hands inside your legs, back flat.',
      'Push the floor apart and stand, driving harder as the chains lift and the load grows.',
      'Lock out with your hips, then lower until the chains pile up on the floor again.'],
  m: ['Slowing down near the top as the chains get heavier.',
      'Rounding your back off the floor.',
      'Chains so short that none rests on the floor at the bottom.'] },
'דדליפט סומו מבלוקים': {
  s: ['Rest the plates on blocks so the bar starts a little above its usual height.',
      'Wide stance, toes out, hands inside your legs, back flat.',
      'Push the floor apart and stand, keeping the bar close to your legs.',
      'Lock out with your hips, then lower the bar back onto the blocks under control.'],
  m: ['Bouncing the bar off the blocks.',
      'Starting too upright, which moves the pull into your back.',
      'Knees caving inward.'] },
'דדליפט סומו עם עצירה': {
  s: ['Wide stance, toes out, hands inside your legs, back flat.',
      'Push the floor apart and lift the bar to just below your knees.',
      'Pause there for a moment, back flat and bar close.',
      'Finish the lift to lockout, then lower under control.'],
  m: ['Letting the hips rise during the pause.',
      'The bar drifting away from your legs.',
      'Pausing so briefly that it is not a pause.'] },
'דדליפט סומו בשני קטלבלים': {
  s: ['Stand with feet wide and toes out, a kettlebell on the floor inside each foot.',
      'Push your hips back with a flat back and grip a handle in each hand.',
      'Push the floor apart and stand tall, arms straight.',
      'Lower the kettlebells to the floor under control.'],
  m: ['Rounding your back to reach the handles.',
      'Knees caving inward.',
      'Lifting with your arms instead of your legs.'] },
'דדליפט סומו עם משיכה גבוהה בקטלבל': {
  s: ['Stand with feet wide and toes out, a kettlebell on the floor between your feet.',
      'Push your hips back with a flat back and grip the handle with both hands.',
      'Stand up explosively and pull the kettlebell to chest height, elbows high and wide.',
      'Lower it along the same path back to the floor.'],
  m: ['Pulling with the arms before the hips have driven.',
      'Rounding your back at the bottom.',
      'Elbows dropping below the hands at the top.'] },
'דדליפט סומו בקטלבל': {
  s: ['Stand with feet wide and toes out, a kettlebell on the floor between your feet.',
      'Push your hips back with a flat back and grip the handle with both hands.',
      'Push the floor apart and stand tall, squeezing your glutes.',
      'Lower the kettlebell to the floor under control.'],
  m: ['Rounding your back to reach the handle.',
      'Knees caving inward.',
      'Leaning back at the top.'] },
'דדליפט סומו עם גומייה': {
  s: ['Loop a band over each end of the bar and anchor it under the platform or a heavy dumbbell.',
      'Wide stance, toes out, hands inside your legs, back flat.',
      'Push the floor apart and stand, driving harder as the band stretches near the top.',
      'Lock out with your hips, then lower the bar under control.'],
  m: ['Letting the band pull you out of position on the way down.',
      'Slowing down as the band tightens near the top.',
      'Knees caving inward.'] },
'דדליפט סומו בסמית׳': {
  s: ['Set the Smith bar at its lowest safe height and stand with feet wide and toes out, the bar over your midfoot.',
      'Grip the bar inside your legs, back flat and hips low, and unhook it.',
      'Push the floor apart and stand, squeezing your glutes at the top.',
      'Lower the bar under control to just above the stops.'],
  m: ['Standing too far from the bar, which rounds your back.',
      'Knees caving inward.',
      'Letting the bar crash onto the safety stops.'] },
'דדליפט סומו עם משיכה גבוהה': {
  s: ['Wide stance, toes out, a narrow grip on the bar between your legs, back flat.',
      'Stand up explosively, driving through your heels.',
      'As your hips straighten, pull the bar up to your chin, elbows high and wide.',
      'Lower the bar to your hips, then back to the floor under control.'],
  m: ['Pulling with the arms before the hips have driven.',
      'Rounding your back at the bottom.',
      'Elbows dropping below the hands at the top.'] },
'דדליפט סומו במשקולת': {
  s: ['Stand with feet wide and toes out, a dumbbell standing on its end between your feet.',
      'Push your hips back with a flat back and grip the top end with both hands.',
      'Push the floor apart and stand tall, arms straight.',
      'Lower the dumbbell to the floor under control.'],
  m: ['Rounding your back to reach the dumbbell.',
      'Knees caving inward.',
      'Squatting straight down instead of pushing the hips back.'] },
'דדליפט רומני בעמידת סומו': {
  s: ['Stand tall holding the bar, feet wide and toes out, hands inside your legs.',
      'Soften your knees a little and keep them there.',
      'Push your hips back with a flat back, sliding the bar down your thighs until you feel the hamstring stretch.',
      'Drive your hips forward to stand tall again.'],
  m: ['Bending the knees more as you lower, which turns it into a squat.',
      'Rounding your back to reach lower.',
      'The bar drifting away from your legs.'] },
'המתיחה הגדולה בעולם': {
  s: ['Step one foot far forward into a low lunge, back leg straight and back heel off the floor.',
      'Place both hands on the floor on the inside of your front foot.',
      'Turn your chest toward the front leg and reach the arm on that side straight up to the ceiling, eyes following the hand.',
      'Bring the hand back to the floor, hold for a breath or two, and repeat on the other side.'],
  m: ['Letting the front knee cave in or drift past the toes.',
      'Letting the hips sag to the floor and losing the lunge.',
      'Turning only the arm, without opening the chest.'] },
'קירוב ירך בשכיבה על הצד': {
  s: ['Lie on your side propped up on your forearm, the bottom leg straight in line with your body.',
      'Cross the top leg over and set its foot flat on the floor in front of the bottom knee.',
      'Lift the straight bottom leg as high off the floor as you can without rolling your hips.',
      'Pause at the top and lower it slowly, without resting it on the floor between reps.'],
  m: ['Rolling the hips back to lift the leg higher.',
      'Bending the knee of the working leg.',
      'Swinging the leg up instead of lifting it under control.'] },
'חיבוק ברך לחזה בעמידה': {
  s: ['Stand tall, feet hip-width apart, arms at your sides.',
      'Lift one knee forward and up.',
      'Wrap both hands around the shin just below the knee and pull the knee to your chest, keeping your back upright.',
      'Hold for a second or two, lower the leg, and switch sides.'],
  m: ['Rounding the back down to the knee instead of bringing the knee to the chest.',
      'Bending the standing leg.',
      'Losing balance by looking down at the floor.'] },
'חתול-פרה': {
  s: ['Get on all fours, hands under your shoulders and knees under your hips.',
      'Round your back up toward the ceiling, tucking your chin and your pelvis under.',
      'Let your belly sink gently, lift your head to look ahead and tilt your seat up.',
      'Move slowly between the two positions with your breath.'],
  m: ['Overarching the lower back.',
      'Throwing the head back.',
      'Rushing the movement instead of breathing through it.'] },
'גשר ישבן עם רגליים מוגבהות': {
  s: ['Lie on your back facing a box, sofa or sturdy chair, heels on its edge and knees bent.',
      'Rest your arms on the floor at your sides or on your hips.',
      'Drive through your heels and lift your hips until your knees, hips and shoulders form a straight line.',
      'Pause at the top, then lower slowly until your hips almost touch the floor.'],
  m: ['Arching the lower back instead of extending at the hip.',
      'A surface that slides or wobbles under your heels.',
      'Pushing through the toes instead of the heels.'] },
  'פייק על כדור פיזיו': {
  s: ['Get into a straight-arm plank with your hands under your shoulders and your shins on a stability ball.',
      'Brace your core so your body forms one straight line from head to heels.',
      'Keeping your legs straight, lift your hips towards the ceiling and roll the ball in towards your hands until your body forms an upside-down V.',
      'Lower your hips slowly back to the plank, rolling the ball out again.'],
  m: ['Bending the knees instead of keeping the legs straight.',
      'Letting the shoulders drift back behind the hands.',
      'Sagging in the lower back as you return to the plank.'] },
  'ירידת מדרגה בקידה': {
  s: ['Stand on one leg on a low box, holding one dumbbell upright against your chest.',
      'Bend the standing knee and lower the free leg behind you and across, past the box, as in a curtsy.',
      'Lightly tap the floor with your toes without shifting your weight onto them.',
      'Drive through the heel of the standing foot to stand up again.'],
  m: ['Letting the standing knee cave in.',
      'Dropping onto the free foot instead of lowering under control.',
      'Leaning the torso far forward.'] },
  'דדליפט רומני ברגל אחת עם רגל בהרחקה': {
  s: ['Stand on one leg beside a high bench and rest the other foot on it, out to the side with the leg straight.',
      'Hold a dumbbell in one hand, the arm long in front of your thigh.',
      'Hinge at the hip with a flat back and lower the dumbbell along the standing leg until you feel a stretch in the back of the thigh.',
      'Drive your hips forward to stand tall again, without lifting the foot off the bench.'],
  m: ['Rounding the back to reach lower.',
      'Bending the standing knee into a squat.',
      'Leaning on the leg on the bench instead of working the standing leg.'] },
  'פלאנק דוב מרחף': {
  s: ['Get on all fours: hands under your shoulders, knees under your hips, toes tucked under.',
      'Brace your core and lift your knees just off the mat.',
      'Hold with a flat back and steady breathing, the knees hovering.',
      'To finish, lower your knees gently to the mat.'],
  m: ['Lifting the hips high instead of keeping the back flat.',
      'Holding your breath.',
      'Letting the knees drift forward or back.'] },
  'החזקת סקוואט מפוסק על טריז': {
  s: ['Stand in a split stance with the toes of your front foot up on a wedge and the heel on the floor.',
      'Lower your back knee until it hovers just above the floor, the front knee travelling forward over the toes.',
      'Hold the bottom position with your torso upright and your weight on the front foot.',
      'Breathe steadily, then drive up through the front foot and switch sides.'],
  m: ['Letting the front heel lift off the floor.',
      'Resting the back knee on the floor instead of holding.',
      'Leaning the torso forward to make the hold easier.'] },
  'קפיצה מהברכיים לסקוואט': {
  s: ['Kneel on a mat with your shins flat on it, hips sitting back towards your heels and arms behind you.',
      'Swing your arms forward hard and drive your hips up to pop both feet under you.',
      'Land in a deep squat with your feet flat and your knees over your toes.',
      'Explode straight up into a jump, land softly, and kneel back down for the next rep.'],
  m: ['Landing on your toes instead of flat feet.',
      'Knees caving in on the landing.',
      'Jumping before the squat is stable.'] },
  'קפיצה מהברכיים לסקוואט עם מוט': {
  s: ['Kneel on a mat with a barbell across your upper back, shins flat on the mat and hips sitting back towards your heels.',
      'Hold the bar firmly and drive your hips up hard to pop both feet under you.',
      'Land in a deep squat with your feet flat and your chest up.',
      'Drive up into a jump, land softly into a squat, and kneel back down with control.'],
  m: ['A load you cannot land with control.',
      'The bar bouncing on your neck as you land.',
      'Knees caving in on the landing.'] },
  'קפיצות פיסוק': {
  s: ['Stand tall with your feet together and your arms by your sides.',
      'Jump your feet out wide as you swing your arms out to the sides and up over your head.',
      'Jump your feet back together as your arms come back down to your sides.',
      'Keep a steady rhythm and land softly on the balls of your feet.'],
  m: ['Landing on straight, locked knees.',
      'Arms stopping at shoulder height instead of going all the way up.',
      'Landing heavily on your heels.'] },
  'ברכיים גבוהות': {
  s: ['Stand tall with your feet hip-width apart and your hands held out in front of you at waist height.',
      'Drive one knee up to hip height, towards your hand, as you push off the floor with the other foot.',
      'Switch legs quickly, as if running in place, landing on the balls of your feet.',
      'Keep your chest up and your core tight the whole time.'],
  m: ['Knees that stop well below hip height.',
      'Leaning back to get the knees higher.',
      'Landing heavily on flat feet.'] },
  'בעיטות עקב לישבן': {
  s: ['Stand tall with your feet hip-width apart and your elbows bent at your sides.',
      'Jog in place, kicking one heel up behind you towards your seat.',
      'Switch legs quickly, landing softly on the balls of your feet.',
      'Swing your arms as you would when running, and keep your knees pointing down.'],
  m: ['The knee drifting forward instead of staying under your body.',
      'Leaning the upper body forward.',
      'Landing heavily on your heels.'] },
  'קפיצות מחליק': {
  s: ['Stand on your right leg with the knee slightly bent and your left foot just off the floor behind it.',
      'Push off to the left and leap sideways, landing softly on your left foot.',
      'Let your right leg sweep behind your left one and swing your arms across your body, like a speed skater.',
      'Push straight back to the right and keep going from side to side.'],
  m: ['Landing on a straight, locked knee.',
      'The landing knee caving inwards.',
      'Small hops instead of a real push sideways.'] },
  'סקוואט קפיצה': {
  s: ['Stand with your feet shoulder-width apart.',
      'Squat down until your thighs are about level with the floor, arms reaching forward.',
      'Swing your arms down and back and jump straight up as high as you can.',
      'Land softly back into the squat and go straight into the next jump.'],
  m: ['Landing on straight, locked knees.',
      'Knees caving inwards in the squat or on the landing.',
      'A shallow squat that turns into a small hop.'] },
  'סקוואט היברידי במשקולות': {
  s: ['Stand with your feet a little wider than hip-width, one dumbbell held at your shoulder and the other hanging at your side.',
      'Sit down into a squat with your chest up and the elbow of the racked arm pointing forward.',
      'Drive through your whole foot to stand back up.',
      'Swap sides: the racked dumbbell comes down to hang and the hanging one goes up to the shoulder, then keep going.'],
  m: ['Leaning toward the hanging dumbbell.',
      'Knees caving in on the way up.',
      'The racked elbow dropping so the weight pulls your upper body forward.'] },
  'דדליפט רומני בהצלבה': {
  s: ['Stand with your feet hip-width apart, a dumbbell in each hand and your knees slightly bent.',
      'Push your hips back and lower with a flat back, letting one hand travel diagonally toward the opposite foot.',
      'Stop when you feel the stretch in your hamstrings, then squeeze your glutes to stand back up.',
      'Cross with the other hand on the next rep and keep alternating.'],
  m: ['Rounding the back to reach farther.',
      'Twisting the whole torso instead of a small reach of the arm.',
      'Bending the knees so much that it turns into a squat.'] },
  'חתירה בהטיה עם תמיכה על משקולת': {
  s: ['Stand in a long staggered stance, one foot forward, and rest the opposite hand on top of a dumbbell standing upright on the floor under your shoulder.',
      'Hinge forward with a flat back, the dumbbell hanging under your shoulder.',
      'Pull the dumbbell to your hip with your elbow close to your body, squeezing your shoulder blade.',
      'Lower slowly until the arm is straight. Switch sides after the set.'],
  m: ['Twisting the torso to lift the dumbbell.',
      'Shrugging the shoulder up instead of driving the elbow back.',
      'Rounding the back in the hinge.'] },
  'גשר ישבן בעמידה מדורגת': {
  s: ['Lie on your back with a dumbbell on your hips. One foot is flat on the floor; the other is a little farther forward, on its heel with the toes up.',
      'Keep most of your weight on the flat foot and drive through its heel.',
      'Lift your hips until your shoulders, hips and knees are in a line, squeezing your glutes at the top.',
      'Lower slowly, and switch legs after the set.'],
  m: ['Pushing evenly through both feet, so the front leg does half the work.',
      'Letting the hips tilt to one side.',
      'Arching the lower back at the top.'] },
  'פתיחת פלאנק עם משקולת': {
  s: ['Start in a high plank with your hands on the dumbbells under your shoulders and your feet slightly apart.',
      'Turn your whole body to the side and open one arm with its dumbbell toward the ceiling, until both arms make a straight line.',
      'Pause, look at the top hand, and come back to the plank under control.',
      'Open to the other side and keep alternating.'],
  m: ['The hips sagging as you open.',
      'Swinging the dumbbell up instead of lifting it under control.',
      'The supporting hand not under the shoulder.'] },
  'חתירה בתנוחת דוב': {
  s: ['Get on all fours with your hands on the dumbbells under your shoulders and your knees under your hips.',
      'Lift your knees a few centimetres off the floor, back flat and core tight.',
      'Row one dumbbell to your hip without rotating your hips, then lower it under control.',
      'Switch hands and keep alternating, knees hovering the whole time.'],
  m: ['The hips rotating toward the rowing arm.',
      'The knees touching down between reps.',
      'The seat rising high above the line of the back.'] },
  'שכיבות סמיכה עם הליכה מעל משקולת': {
  s: ['Start in a high plank with a dumbbell on the floor next to one hand.',
      'Do one push-up, lowering your chest close to the floor with your body in a straight line.',
      'Walk your hands sideways over the dumbbell until it is on your other side.',
      'Do a push-up there, and keep walking back and forth over the dumbbell.'],
  m: ['The hips sagging or rising as you walk sideways.',
      'The elbows flaring out wide in the push-up.',
      'Steps so small that a hand lands on the dumbbell.'] },
  'הילה במשקולת בישיבה מפוסקת': {
  s: ['Sit on the floor with your legs straight and spread wide, back tall.',
      'Hold one dumbbell with both hands in front of your chest.',
      'Circle the dumbbell around your head, close to it: to one side, behind your neck, to the other side and back to your chest.',
      'Change direction each circle, without leaning back.'],
  m: ['The back rounding or leaning back.',
      'Circling far from the head, so the weight pulls your torso.',
      'The shoulders creeping up to the ears.'] },
  'חתירת רנגייד': {
  s: ['Start in a high plank with your hands on the dumbbells under your shoulders and your feet wide for balance.',
      'Shift your weight onto one hand and row the other dumbbell to your hip.',
      'Lower it under control back to the floor.',
      'Row with the other hand and keep alternating, without rotating your hips.'],
  m: ['The hips rotating toward the rowing arm.',
      'The feet close together, which throws off your balance.',
      'The hips sagging through the set.'] },
  'גרירת משקולת בפלאנק': {
  s: ['Start in a high plank with your feet apart and a dumbbell on the floor just behind and beside one hand.',
      'Reach under your body with the other hand, grab the dumbbell and drag it across the floor to its side.',
      'Put the hand back under your shoulder.',
      'Drag it back with the other hand and keep alternating.'],
  m: ['The hips rotating or lifting while one hand is off the floor.',
      'Lifting the dumbbell instead of dragging it along the floor.',
      'The feet close together, which makes it harder to stay stable.'] },
  'בעיטות בשולחן הפוך': {
  s: ['Sit on the floor with your knees bent, feet flat and hands behind you, fingers pointing toward your body.',
      'Lift your hips until your torso and thighs make a flat line, like a table.',
      'Kick one straight leg up without letting the hips drop.',
      'Lower the leg and keep alternating legs.'],
  m: ['The hips sagging as you kick.',
      'The shoulders creeping up to the ears.',
      'Swinging the leg instead of lifting it under control.'] },
  'V-Up אלכסוני': {
  s: ['Sit on the floor and lean back on one forearm or hand, legs straight and just off the floor.',
      'Lift your legs and at the same time reach the opposite hand diagonally toward your feet.',
      'Lower under control until the legs almost touch the floor.',
      'Do the whole set on one side, then switch.'],
  m: ['A rounded back collapsing onto the supporting arm.',
      'The legs resting on the floor between reps.',
      'Pulling with the neck instead of the abs.'] },
  'מעבר מפלאנק לפלאנק צידי': {
  s: ['Start in a forearm plank, elbows under your shoulders and your body in a straight line.',
      'Press the floor away onto one straight arm, turn onto your side on that hand and the sides of your feet, and open your top arm to the ceiling.',
      'Lower back under control into the forearm plank.',
      'Do the same to the other side, and keep alternating.'],
  m: ['The hips sagging in the side plank.',
      'The supporting hand far from the line of the shoulder.',
      'Turning so fast that the body loses its line.'] },
  'כיווץ ברך אלכסוני בפלאנק': {
  s: ['Start in a high plank, hands under your shoulders and your body in a straight line.',
      'Drive one knee diagonally toward the opposite elbow.',
      'Return the foot to where it started.',
      'Switch legs and keep alternating at a steady pace.'],
  m: ['The seat rising high as the knee comes in.',
      'The shoulders shifting back behind the hands.',
      'The knee coming straight forward instead of across.'] },
  'נגיעה בכף הרגל מפלאנק': {
  s: ['Start in a high plank, hands under your shoulders and feet hip-width apart.',
      'Lift your hips up into an upside-down V.',
      'Reach one hand back to the opposite foot and touch it.',
      'Return to the plank and keep alternating hands.'],
  m: ['Bending the knees a lot as the hips lift.',
      'Landing back in a plank with sagging hips.',
      'Jumping the feet in instead of lifting the hips.'] },
  'סיבובי גו בעמידה': {
  s: ['Stand with your feet a little wider than hip-width and your arms loose.',
      'Turn your upper body to one side and let your arms swing with it.',
      'Turn to the other side, letting the back foot pivot a little on its toes.',
      'Keep going side to side at an easy pace, making the turn a little bigger each time.'],
  m: ['Locking the knees straight.',
      'Forcing the turn at the end of the range.',
      'Holding your breath.'] },
  'הטיה לצד בעמידה': {
  s: ['Stand with your feet hip-width apart.',
      'Raise one arm overhead while the other hand slides down the outside of your thigh.',
      'Bend your torso toward the lower hand until you feel the stretch along your side.',
      'Come back up tall and bend to the other side, alternating.'],
  m: ['Bending forward instead of straight to the side.',
      'Letting the hips drift out to the side.',
      'Shrugging the top shoulder up to the ear.'] },
  'לאנג׳ אחורי עם הושטת ידיים': {
  s: ['Stand tall with your feet hip-width apart.',
      'Step one foot back and sink into a deep lunge as you reach both arms overhead.',
      'Feel the stretch at the front of the back leg’s hip.',
      'Return to standing and switch legs each rep.'],
  m: ['The front knee caving in.',
      'Arching the lower back with the arms up.',
      'Stepping back too short.'] },
  'מוביליטי לשורש כף היד על ארבע': {
  s: ['Get on all fours with your hands under your shoulders and your knees under your hips.',
      'Rock your body slowly forward and back over your hands, keeping them flat.',
      'Turn your hands so the fingers point out to the sides, then back toward your knees, and rock again in each position.',
      'Turn the hands over, backs on the floor, and rock gently.'],
  m: ['Pushing hard into a position that hurts.',
      'The palms lifting off the floor.',
      'Moving fast instead of rocking slowly.'] },
  'מעבר 90/90 לירכיים': {
  s: ['Sit on the floor with both knees bent to 90 degrees, the front leg in front of you and the back leg out to the side.',
      'Sit tall, using your hands behind you if you need them.',
      'Rotate both knees together to the other side until the legs have swapped.',
      'Pause on each side and keep switching.'],
  m: ['A rounded back slumping backward.',
      'Forcing the knees down to the floor.',
      'Rushing the switch without breathing.'] },
  'חיבוק ברך לחזה בשכיבה': {
  s: ['Lie on your back with your legs straight.',
      'Pull one knee to your chest and hug it with both hands just below the knee.',
      'Hold for a few breaths, keeping your lower back and head on the floor.',
      'Let go and switch legs, alternating.'],
  m: ['Lifting the head and shoulders off the floor.',
      'Pulling on the shin, which presses on the knee.',
      'The straight leg lifting off the floor.'] },
  'מתיחת ספה': {
  s: ['Kneel with your back to a wall, the back knee close to it and that shin resting upright against the wall.',
      'Step the other foot forward so the front knee is bent at 90 degrees, the foot flat on the floor.',
      'Squeeze your glutes and slowly bring your torso upright until you feel the stretch along the front of the back thigh.',
      'Hold for a few breaths, then switch sides.'],
  m: ['Arching the lower back instead of tucking the pelvis under.',
      'Resting your weight on the kneecap instead of just above it.',
      'Forcing the torso upright before the hip is ready.'] },
  'הולו הולד עם משקולת ומשיכת ברכיים': {
  s: ['Lie on your back holding one dumbbell in both hands, arms straight above your chest.',
      'Press your lower back into the mat and lift your head, shoulders and both straight legs slightly off the floor.',
      'Drive one knee toward your chest while the other leg stays straight and hovering.',
      'Extend it again and drive the other knee in, alternating without lowering your shoulders.'],
  m: ['Your lower back lifting off the mat as the leg straightens.',
      'Arms drifting back past your head and pulling your shoulders down to the mat.',
      'Resting your feet on the mat between reps.'] },
  'לאנג׳ צידי עם חתירה גבוהה': {
  s: ['Stand tall holding one dumbbell in one hand at your side.',
      'Take a wide step to the side, bend that knee and push your hips back, lowering the dumbbell toward the foot of the bent leg.',
      'Push off the bent leg back to standing and, in the same motion, pull the dumbbell into a high row: elbow out to the side, up to shoulder height.',
      'Lower the dumbbell under control. Finish all your reps on one side, then switch hand and side.'],
  m: ['The knee caving in or shooting far past the toes.',
      'Rounding your back as the dumbbell reaches for the floor.',
      'Shrugging the shoulder up to the ear instead of leading with the elbow.'] },
  'דיפ בפלאנק הפוך עם משיכת ברך': {
  s: ['Sit on the mat with your legs straight in front of you and your palms on the floor just behind your hips.',
      'Press through your hands and heels and lift your hips into a reverse plank, your body in a straight line from shoulders to heels.',
      'Drive one knee toward your chest, then return that leg straight to the floor.',
      'Bend your elbows and lower your hips to just above the floor, press back up, and drive the other knee.'],
  m: ['Hips sagging in the reverse plank.',
      'Shoulders creeping up to the ears on the way down.',
      'Sitting on the floor between reps instead of stopping just above it.'] },
  'לחיצת חזה על הרצפה בגשר ישבן': {
  s: ['Lie on your back with a dumbbell in each hand, knees bent and feet flat on the floor.',
      'Drive through your heels and lift your hips into a bridge, a straight line from shoulders to knees, and hold it for the whole set.',
      'Press the dumbbells up over your chest until your elbows are straight.',
      'Lower them until the backs of your upper arms touch the floor, then press again without dropping your hips.'],
  m: ['Hips sinking while you press.',
      'Bouncing your elbows off the floor.',
      'Elbows flared straight out to the sides.'] },
  'לחיצה צמודה בגשר ישבן': {
  s: ['Lie on your back, knees bent and feet flat on the floor, with a dumbbell in each hand.',
      'Lift your hips into a bridge, a straight line from shoulders to knees, and hold it for the whole set.',
      'Hold the dumbbells together over your chest, palms facing each other, and press them up until your elbows are straight.',
      'Lower them together to your chest, elbows close to your body, and press again.'],
  m: ['The dumbbells drifting apart on the way up.',
      'Elbows flaring out to the sides.',
      'Hips sinking while you press.'] },
  'כפיפת בטן עם משקולת וקימה לעמידה': {
  s: ['Lie on your back, knees bent and feet flat, holding one dumbbell in both hands with straight arms over your chest.',
      'Sit up, keeping the dumbbell up toward the ceiling.',
      'Bring the dumbbell to your chest, draw your feet in close to your hips, and roll forward up to standing.',
      'Lower under control into a squat and down to sitting, roll slowly back to lying, and repeat.'],
  m: ['Pulling on your neck to come up instead of using your abs.',
      'Dropping hard onto your back on the way down.',
      'Swinging up without getting your weight over your feet.'] },
  'דביל פרס שקט': {
  s: ['Stand with a dumbbell in each hand. Hinge down and set them on the floor under your shoulders.',
      'Step back one foot at a time into a plank, then lower your chest to the floor.',
      'Push back up to the plank and step your feet in one at a time, to just behind the dumbbells.',
      'With a flat back and your hips pushed back, swing the dumbbells between your legs and up overhead in one movement, locking out your elbows.'],
  m: ['Jumping back or in instead of stepping.',
      'Rounding your back as you lift the dumbbells off the floor.',
      'Pulling with your arms instead of driving with your hips.'] },
  'לחיצת כתפיים בעמידה על רגל אחת': {
  s: ['Stand tall holding one dumbbell horizontally in both hands at upper-chest height.',
      'Lift one knee to hip height and balance on the other leg.',
      'Press the dumbbell overhead until your elbows are straight, keeping the knee up.',
      'Lower it under control to your chest. After the set, switch legs.'],
  m: ['Arching your lower back as the dumbbell goes up.',
      'The lifted knee dropping a little more with every rep.',
      'The hip dropping toward the side of the lifted leg.'] },
  'דדליפט רומני בעמידה מדורגת עם קלין ולחיצה': {
  s: ['Stand with a dumbbell in each hand. Set one foot slightly back on its toes, with most of your weight on the front leg.',
      'Push your hips back and lower the dumbbells along the front leg with a flat back until you feel the stretch in the hamstring, then stand back up.',
      'Clean: pull the dumbbells up to your shoulders in one short, sharp movement, elbows under them.',
      'Press the dumbbells overhead, then lower them to your shoulders and down to your sides. After the set, switch legs.'],
  m: ['Rounding your back on the way down.',
      'Shifting your weight onto the back leg.',
      'Arching your lower back in the press.'] },
  'לחיצת כתפיים בעמידה במשקולות': {
  s: ['Stand tall, feet hip-width apart, a dumbbell in each hand at shoulder height.',
      'Press both dumbbells up until your arms are straight overhead.',
      'Lower them slowly back to shoulder height.'],
  m: ['Arching your lower back as the dumbbells go up.',
      'Letting your elbows flare back instead of keeping them slightly in front of you.',
      'Dropping back to the shoulders too fast.'] },
  'חתירה אנכית והרחקה לצד': {
  s: ['Stand tall with a dumbbell in each hand, arms down in front of your thighs.',
      'Pull the dumbbells up close to your body to chest height, elbows leading and staying above your hands.',
      'Open your arms out to the sides until they are straight at shoulder height, then lower them slowly to your sides.',
      'For the second half, reverse it: raise to the sides to shoulder height, bend your elbows to bring the dumbbells in to your chest, and lower straight down in front of you.'],
  m: ['Shrugging your shoulders up to your ears in the row.',
      'Raising the dumbbells above shoulder height as you open out.',
      'Swinging from your back instead of working from the shoulders.'] },
  'הרחקה לצד והרמה קדמית': {
  s: ['Stand tall with a dumbbell in each hand, arms at your sides and elbows slightly bent.',
      'Raise both arms out to the sides to shoulder height, then lower them slowly.',
      'Raise both arms to the front to shoulder height, then lower them slowly. That is one rep.'],
  m: ['Lifting above shoulder height.',
      'Swinging with your body instead of lifting under control.',
      'Locking your elbows straight.'] },
  'חתירה ברכינה לסירוגין במשקולות': {
  s: ['Hold a dumbbell in each hand, bend your knees slightly and hinge forward from the hips with a flat back.',
      'Pull one dumbbell up to your hip, elbow close to your body, while the other arm stays down.',
      'Lower it slowly and pull the other one. Each side in turn.'],
  m: ['Rounding your back in the hinge.',
      'Twisting your torso to lift the dumbbell.',
      'Standing up a little more with every rep.'] },
  'סווינג במשקולת יד': {
  s: ['Stand with your feet a little wider than your shoulders, holding one dumbbell in both hands.',
      'Push your hips back with a flat back and swing the dumbbell between your legs.',
      'Drive your hips forward hard and stand tall, so the dumbbell rises on straight arms to shoulder height.',
      'Let it fall back between your legs and push your hips back again.'],
  m: ['Lifting with your arms instead of driving with your hips.',
      'Rounding your back at the bottom.',
      'Bending your knees deep, like a squat.'] },
  'כפיפת מרפק הפוכה לסירוגין במשקולות': {
  s: ['Stand tall with a dumbbell in each hand, arms at your sides and the backs of your hands facing forward.',
      'Bend one elbow and curl the dumbbell up to your shoulder without turning your hand.',
      'Lower it slowly and curl the other one. Each side in turn.'],
  m: ['Your elbow drifting forward instead of staying by your side.',
      'Your wrist bending back.',
      'Swinging from your back.'] },
  'לחיצת חזה עם סיבוב על הרצפה': {
  s: ['Lie on your back with your knees bent and feet flat, a dumbbell in each hand beside your chest, palms facing each other.',
      'Press the dumbbells up, turning your hands on the way so they face your feet at the top.',
      'Lower them slowly, turning back, until your elbows touch the floor.'],
  m: ['Letting your elbows bang down on the floor.',
      'Turning only at the top instead of all the way up.',
      'Arching your lower back.'] },
  'פרפר על הרצפה במשקולות': {
  s: ['Lie on your back with your knees bent, a dumbbell in each hand on straight arms above your chest, palms facing each other.',
      'Open your arms out to the sides in a wide arc, elbows slightly bent, until your upper arms touch the floor.',
      'Bring them back together along the same arc above your chest.'],
  m: ['Bending your elbows so far that it turns into a press.',
      'Letting the dumbbells crash onto the floor.',
      'Locking your elbows straight.'] },
  'לחיצת חזה באחיזה הפוכה על הרצפה': {
  s: ['Lie on your back with your knees bent, a dumbbell in each hand above your chest, palms facing you.',
      'Lower the dumbbells to your chest, elbows tucked in, until your elbows touch the floor.',
      'Press them back up until your arms are straight.'],
  m: ['Letting your elbows flare out to the sides.',
      'Letting your wrists bend back.',
      'Letting the dumbbells drift apart as you press.'] },
  'בעיטת טרייספס בשתי ידיים ברכינה': {
  s: ['Hold a dumbbell in each hand, bend your knees slightly and lean forward with a flat back.',
      'Tuck your upper arms in against your body, parallel to the floor, elbows bent.',
      'Straighten both arms back until they are fully extended, then return slowly.'],
  m: ['Letting your elbows drop during the move.',
      'Swinging instead of extending under control.',
      'Rounding your back in the lean.'] },
  'פשיטת מרפק מעל הראש בכריעה': {
  s: ['Kneel on both knees with your back upright, holding one dumbbell in both hands overhead.',
      'Bend your elbows and lower the dumbbell slowly behind your head, elbows pointing forward.',
      'Straighten your arms to bring the dumbbell back overhead.'],
  m: ['Letting your elbows flare out to the sides.',
      'Arching your lower back.',
      'Dropping fast so it pulls on your shoulders.'] },
  'גלגול לאחור בעיקול C בישיבה': {
  s: ['Sit on the mat with your knees bent and feet flat on the floor, holding lightly behind your thighs.',
      'Inhale to lengthen your spine and look slightly up.',
      'Exhale and round your spine back into a C-curve, tucking your pelvis under, then roll back up to sitting tall.'],
  m: ['Falling straight back instead of rounding through the spine.',
      'Pulling hard with your arms to come back up.',
      'Shrugging your shoulders up toward your ears.'] },
  'הרמת ידיים ופתיחה בעיקול C': {
  s: ['Sit with your legs straight and together on the mat, round back into a C-curve and reach your arms forward.',
      'Inhale and reach both arms up overhead, then lower them back to shoulder height.',
      'Exhale and open your arms wide to the sides, then close them in front of you, keeping the C-curve the whole time.'],
  m: ['Sitting up out of the C-curve as your arms move.',
      'Arching your back when your arms reach overhead.',
      'Letting your shoulders lift toward your ears.'] },
  'סיבוב גו בעיקול C עם אגרופים': {
  s: ['Sit in a C-curve with your legs straight and together on the mat, fists pressed together in front of your chest and elbows wide.',
      'Exhale and twist your torso to one side, keeping your hips still, then inhale back to centre.',
      'Exhale and twist to the other side; after the slow rounds, repeat the twists at a faster pace.'],
  m: ['Turning only your arms instead of rotating your ribcage.',
      'Letting your fists drift apart or your elbows drop.',
      'Rocking your hips or lifting your legs off the mat as you twist.'] },
  'בירד דוג עם כיפוף ברך ונגיעה בכף הרגל': {
  s: ['Start on your hands and knees, then reach one arm forward and the opposite leg back in one straight line.',
      'Sweep the arm back along your body as you bend the opposite knee, and tap those toes with your hand if you can.',
      'Extend the arm and leg long again into the straight line; finish the reps, then switch sides.'],
  m: ['Arching your lower back as the leg extends.',
      'Turning your hips open to reach the foot.',
      'Rushing the tap and losing balance on the supporting hand and knee.'] },
  'פלאנק על ברך אחת עם משיכת ברך ושכיבת סמיכה לטרייספס': {
  s: ['Start in a plank on your hands with one knee down on the mat and the other leg long behind you.',
      'Exhale, press through your shoulders and draw the free knee in toward your chest, then lift that leg long behind you.',
      'Inhale and bend your elbows close to your waist for a triceps push-up, then exhale and press up; finish the rounds, then switch legs.'],
  m: ['Sinking between your shoulder blades instead of pressing the floor away.',
      'Letting your elbows flare out in the push-up.',
      'Arching your lower back as the leg lifts.'] },
  'סקוואט פלייה': {
  s: ['Stand with your feet wide, about a mat width apart, toes turned out.',
      'Bend your knees and sit your hips low into a deep plie squat, reaching your arms forward.',
      'Exhale and press up through your heels to standing.'],
  m: ['Letting your knees cave in instead of tracking over your toes.',
      'Leaning your torso forward instead of sinking straight down.',
      'Lifting your heels off the floor.'] },
  'הרמת רגל לצד בעמידה ומשיכת ברך למרפק': {
  s: ['Stand on one slightly bent leg, hands behind your head with elbows wide, and extend the other leg out to the side with the toes on the floor.',
      'Exhale and lift the extended leg out to the side, then lower it back to a light tap.',
      'Pull the same knee up and across to the opposite elbow, then extend it back out; finish the rounds, then switch sides.'],
  m: ['Leaning your torso away as the leg lifts.',
      'Pulling on your head with your hands.',
      'Locking the standing knee straight.'] },
  'לאנג׳ נמוך להטיה קדימה עם הרמת רגל אחורית': {
  s: ['Start upright in a low lunge, back knee close to the floor and arms reaching up.',
      'Shift your weight forward onto the front leg, hinge your torso forward, lift the back leg long and sweep your arms behind you.',
      'Come back down into the low lunge; finish the reps, then switch sides.'],
  m: ['Rounding your back as you hinge forward.',
      'Bending the lifted back leg instead of keeping it long.',
      'Letting the front knee cave inward.'] },
  'כפיפת בטן בשולחן עם נגיעות בהונות לסירוגין': {
  s: ['Lie on your back, hands behind your head, and bring your legs into tabletop with the knees bent at ninety degrees above your hips.',
      'Exhale and curl your head and shoulders up, and hold them there.',
      'Lower one foot to tap the toes on the mat and bring it back, then the other foot; keep alternating.'],
  m: ['Dropping your head and shoulders between taps.',
      'Arching your lower back as the foot lowers.',
      'Pulling on your neck with your hands.'] },
  'כפיפת בטן עם פתיחת יד ורגל': {
  s: ['Lie on your back with your head and shoulders curled up, hugging both knees in to your chest.',
      'Inhale and extend one arm overhead and the same-side leg long at a low angle, then exhale and hug the knee back in; repeat on the other side.',
      'Then extend both arms overhead and both legs long together, and exhale to hug both knees back in.'],
  m: ['Letting your head and shoulders drop as your limbs extend.',
      'Lowering your legs so far that your lower back arches off the mat.',
      'Rushing the hug instead of drawing the knee in with control.'] },
  'מתיחת שתי רגליים בפילאטיס': {
  s: ['Lie on your back with your head and shoulders curled up, hugging both knees in to your chest.',
      'Inhale and extend both arms overhead and both legs long at a low angle, holding the curl.',
      'Exhale and hug both knees back in to your chest.'],
  m: ['Letting your head drop back as your arms go overhead.',
      'Taking your legs so low that your lower back lifts off the mat.',
      'Losing the curl between reps.'] },
  'גשר ישבן עם הנפת ידיים מעל הראש': {
  s: ['Lie on your back with your knees bent and feet flat, and lift your hips high into a bridge.',
      'Hold your hips up and raise both arms straight to the ceiling.',
      'Sweep your arms over your head to the floor behind you and back to the ceiling, without letting your hips drop.'],
  m: ['Letting your hips sink while your arms move.',
      'Flaring your ribs and arching your lower back as the arms go overhead.',
      'Pressing into your neck instead of resting on your shoulder blades.'] },
  'גשר ישבן עם הרמת עקב לסירוגין': {
  s: ['Lie on your back with your knees bent and feet flat, lift your hips high into a bridge, and raise both arms straight to the ceiling.',
      'Lift one heel off the floor onto the ball of that foot, then lower it.',
      'Lift the other heel and lower it. Each side in turn, hips staying high.'],
  m: ['Your hips tipping towards the lifted heel.',
      'Your hips slowly sinking through the set.',
      'Your arms drifting down instead of pointing at the ceiling.'] },
  'גשר ישבן על כריות כפות הרגליים': {
  s: ['Lie on your back with your knees bent, lift your hips into a bridge and raise both arms straight to the ceiling.',
      'Lift both heels and press through the balls of your feet.',
      'Lower your hips towards the floor as you breathe in, and lift them again as you breathe out, keeping your heels up.'],
  m: ['Your heels dropping as your hips go down.',
      'Your knees falling out to the sides.',
      'Resting your hips on the floor between reps.'] },
  'כפיפת בטן עם סיבוב מרפק לברך ובעיטה': {
  s: ['Lie on your back with your hands behind your head, head and shoulders lifted, one knee bent with that foot on the floor.',
      'Breathe out and twist to bring the opposite elbow to the other knee as it bends in, then breathe in back through the centre.',
      'Breathe out and kick that same leg straight up, then breathe in back to the centre. After several rounds, switch sides.'],
  m: ['Pulling your head with your hands.',
      'Turning only the elbow instead of the torso.',
      'Dropping your shoulders to the mat between reps.'] },
  'מתיחת רגל ישרה עם שתי משיכות': {
  s: ['Lie on your back with your head and shoulders lifted, one leg straight up towards your face and the other straight and low above the floor.',
      'Hold the top leg with both hands and pull it towards your face twice, on two breaths out.',
      'Breathe in and switch legs like scissors, then pull the other leg in twice.'],
  m: ['Your head and shoulders sinking back to the mat.',
      'The low leg dropping to the floor.',
      'Bending your knees instead of keeping the legs straight.'] },
  'רול אפ פילאטיס': {
  s: ['Lie on your back with your legs straight and together and your arms reaching overhead.',
      'Breathe in, bring your arms over your chest and roll up one vertebra at a time to sitting, then breathe out and fold forward, reaching for your toes.',
      'Roll slowly back down one vertebra at a time until your arms are overhead again.'],
  m: ['Jerking up with your arms instead of rolling under control.',
      'Your legs lifting off the floor on the way up.',
      'Dropping back to the mat instead of lowering one vertebra at a time.'] },
  'ירידות אגן בשולחן הפוך': {
  s: ['Sit on the floor with your knees bent, feet flat and hands on the floor behind you, and lift your hips into a reverse tabletop.',
      'Keeping your arms straight, breathe out and lower your hips towards the mat.',
      'Breathe in and press your hips back up until your torso and thighs are level.'],
  m: ['Bending your elbows instead of keeping your arms straight.',
      'Your shoulders creeping up to your ears.',
      'Stopping short of a level line at the top.'] },
  'קירוב ירך בשכיבה על הצד עם כפיפה ופשיטה של כף הרגל': {
  s: ['Lie on your side propped on your elbow, top knee bent with that foot on the floor in front of you.',
      'Lift the bottom leg straight off the floor and hold it up.',
      'Flex and point the bottom foot in turn without lowering the leg, then switch sides.'],
  m: ['Letting the leg drop to the floor between reps.',
      'Your hips rolling back.',
      'Sinking into the shoulder of your supporting elbow.'] },
  'סיבובי רגל עליונה בשכיבה על הצד': {
  s: ['Lie on your side propped on your forearm, top hand behind your head.',
      'Lift the top leg straight and take it slightly back, in line with your hip.',
      'Draw small circles in the air with your foot, then reverse direction after a few seconds. Then switch sides.'],
  m: ['Circles so big they rock your hips.',
      'The leg drifting forward in front of your body.',
      'Your hips rolling back.'] },
  'כפיפת ברך למרפק בשכיבה על הצד': {
  s: ['Lie on your side propped on your forearm, top hand behind your head and top leg straight and lifted.',
      'Pull your top knee in towards your chest as you bring your top elbow down to meet it.',
      'Extend your leg and torso back out without lowering the leg, then switch sides after the set.'],
  m: ['Pulling your head with your hand.',
      'Resting the leg on the bottom leg between reps.',
      'Your hips rolling back.'] },
  'בעיטה קדימה ואחורה בשכיבה על הצד': {
  s: ['Lie on your side propped on your forearm, top hand behind your head, and lift your top leg straight to hip height.',
      'Kick the leg forward with your foot flexed.',
      'Point your toes and sweep the leg back, keeping it at hip height. Switch sides after the set.'],
  m: ['Your torso rocking forward and back with the leg.',
      'The leg dropping below hip height.',
      'Arching your lower back as the leg goes behind you.'] },
  'כפיפת ברך בשכיבה על הצד עם חזה למזרן': {
  s: ['Lie on your side and turn your chest down towards the mat, both hands on the mat in front of you.',
      'Lift your top leg straight behind you and flex your foot.',
      'Bend your knee to bring your heel towards your seat, then straighten the leg again without lowering it. Finish one side, then switch.'],
  m: ['Letting the top leg drop to the mat between reps.',
      'Arching your lower back to lift the leg higher.',
      'Letting your chest roll back open towards the ceiling.'] },
  'מתיחת בת ים בישיבה': {
  s: ['Sit on the mat with both knees bent and folded to one side, one hand on the mat beside you.',
      'Inhale and reach your other arm up overhead towards the ceiling.',
      'Exhale and bend sideways over the hand on the mat, bringing your elbow down towards it, then rise back up. Finish one side, then switch.'],
  m: ['Collapsing forward instead of bending to the side.',
      'Hunching your shoulder up to your ear.',
      'Letting the opposite hip lift off the mat.'] },
  'הרמת חזה בשכיבה על הבטן בזרועות קקטוס': {
  s: ['Lie face down with your legs straight and together on the mat.',
      'Bend your arms into a cactus shape, elbows in line with your shoulders.',
      'Inhale and lift your chest and arms off the mat, then exhale and come back down.'],
  m: ['Throwing your head back instead of keeping it in line with your spine.',
      'Letting your legs lift or drift apart.',
      'Letting your elbows drop below shoulder level.'] },
  'משיכת מרפקים למותניים בהרמת חזה על הבטן': {
  s: ['Lie face down with your legs straight on the mat and lift your chest off the mat. Keep it lifted for the whole set.',
      'Exhale and pull your elbows down in by your waist.',
      'Inhale and reach your arms forward beside your ears, without lowering your chest.'],
  m: ['Dropping your chest to the mat on every rep.',
      'Shrugging your shoulders up to your ears.',
      'Crunching into your lower back instead of lengthening through your spine.'] },
  'הרמת חזה ורגליים על הבטן עם פתיחת רגליים': {
  s: ['Lie face down and lift your chest and both straight legs off the mat, arms reaching forward.',
      'Exhale and pull your elbows down by your waist as you open your legs wide.',
      'Inhale and reach your arms forward as you close your legs, without lowering your chest or legs.'],
  m: ['Bending your knees as the legs open.',
      'Letting your chest or legs land on the mat between reps.',
      'Crunching your neck and throwing your head back.'] },
  'כניסה מפלאנק לשולחן מרחף ויציאה חזרה': {
  s: ['Start in a high plank on your hands and feet, legs straight.',
      'Exhale and step one knee and then the other in under your hips, so they hover just above the mat.',
      'Step one foot and then the other back out to plank. Change the leading leg each round.'],
  m: ['Letting your knees touch the mat instead of hovering.',
      'Letting your hips pop up or sag as you move.',
      'Shifting your shoulders back behind your hands.'] },
  'פלאנק ממרפקים לכפות ידיים': {
  s: ['Start in a high plank on straight arms and straight legs.',
      'Lower down onto your right forearm, then your left.',
      'Press back up onto your right hand, then your left. After a few reps, change the leading side.'],
  m: ['Rocking your hips from side to side on every switch.',
      'Piking your hips up to make it easier.',
      'Placing your hands far from shoulder line.'] },
  'הרמת אגן בשולחן הפוך': {
  s: ['Sit on the mat with your knees bent and feet flat, hands behind you under your shoulders, fingertips pointing forward.',
      'Lift your hips up towards the ceiling until your body is straight from knees to shoulders, opening the front of your hips.',
      'Hold for a moment, breathing, then lower your hips slowly back to the mat.'],
  m: ['Shrugging your shoulders up to your ears.',
      'Stopping before the hips reach a straight line.',
      'Dropping your head back.'] },
  'החזקת סירה בישיבה': {
  s: ['Sit on the mat with your knees bent, lean back slightly with a long spine and reach your arms forward.',
      'Lift your knees so your shins are parallel to the floor, balancing on your sit bones.',
      'Hold for 20 seconds, taking a few deep breaths.'],
  m: ['Rounding your back and collapsing backwards.',
      'Holding your breath.',
      'Hunching your shoulders up to your ears.'] },
  'מתיחת צד בשכיבה על הצד עם הרמת חזה': {
  s: ['Lie on your side with your legs straight, one on top of the other.',
      'Place both hands on the mat in front of your chest and press to lift your chest off the mat.',
      'Hold for 20–30 seconds, feeling the stretch along the side of your waist. Switch sides.'],
  m: ['Shrugging your shoulders up to your ears.',
      'Rolling your hips forward or back.',
      'Holding your breath.'] },
  'מתיחת ישבן בישיבה בתנוחת ארבע': {
  s: ['Sit on the mat with your knees bent and feet flat, leaning back on your hands.',
      'Cross your right foot over your left thigh, open your right knee out and flex the foot.',
      'Bring your chest slightly forward with a long back and hold for 15 seconds. Switch sides.'],
  m: ['Letting the foot go floppy instead of flexed.',
      'Rounding your back instead of leaning in with a long spine.',
      'Forcing the knee down with your hand.'] },
  'כפיפת בטן מהרצפה עם ידיים מאחורי הראש': {
  s: ['Lie on your back with your knees bent and feet flat on the floor, hands behind your head and elbows wide.',
      'Exhale and curl your head and shoulders up off the floor into a crunch.',
      'Lower slowly until your shoulders touch the floor, and start the next rep from there.'],
  m: ['Pulling your head forward with your hands.',
      'Letting your elbows close in beside your face.',
      'Dropping back to the floor instead of lowering with control.'] },
  'החזקת כפיפת בטן עם הורדת ברכיים כפופות': {
  s: ['Lie on your back with your hands behind your head, lift your head and shoulders off the floor and draw both bent knees in to your chest.',
      'Lower both feet together toward the floor, keeping the knees bent, and stop just before they touch.',
      'Draw your knees back in to your chest, keeping your shoulders up the whole time.'],
  m: ['Resting your shoulders on the floor between reps.',
      'Arching your lower back as the legs lower.',
      'Touching the floor and resting at the bottom.'] },
  'בייסיקל עם רגל ישרה נמוכה': {
  s: ['Lie on your back with your hands behind your head, and lift your head and shoulders off the floor.',
      'Stretch one leg out straight just above the floor, draw the other knee in to your chest and twist the opposite elbow across to meet it.',
      'Switch legs in a pedalling motion so the other knee meets the other elbow.'],
  m: ['Moving only your elbow instead of turning your ribcage.',
      'Letting the straight leg rise high instead of staying low.',
      'Switching so fast that you lose control.'] },
  'כפיפת בטן עם הושטה לבהונות': {
  s: ['Lie on your back with both legs straight and together, pointing up at the ceiling.',
      'Reach both straight arms up along your legs.',
      'Lift your head and shoulders off the floor as your hands reach toward your feet, then lower back to the floor.'],
  m: ['Letting your legs fall back toward your face.',
      'Swinging your body instead of lifting from your stomach.',
      'Bending your knees to reach.'] },
  'החזקת כפיפת בטן עם הרמת שתי רגליים ישרות': {
  s: ['Lie on your back with your hands behind your head, and hold your head and shoulders lifted off the floor.',
      'Keep both legs straight and together, held low just above the floor.',
      'Raise both legs together until they point at the ceiling, then lower them together to just above the floor.'],
  m: ['Arching your lower back when the legs are low.',
      'Resting your shoulders on the floor.',
      'Swinging the legs up instead of lifting with control.'] },
  'מתיחה וקיפול ברכיים לחזה בשכיבה': {
  s: ['Lie on your back with both legs straight and together just above the floor, and both arms straight overhead just above the floor.',
      'Bend both knees in to your chest as you lift your head and shoulders and bring your arms forward to hug your knees.',
      'Stretch your legs back out low and reach your arms back overhead.'],
  m: ['Resting your legs and arms on the floor between reps.',
      'Arching your lower back as the legs stretch out.',
      'Pulling with your neck instead of lifting from your stomach.'] },
  'כפיפת בטן אלכסונית עם ברכיים לצד': {
  s: ['Lie on your back, bend your knees and drop them together to one side so both legs rest on the floor.',
      'Put your hands behind your head with your elbows wide, keeping your upper back facing the ceiling.',
      'Lift your head and shoulders in a small crunch, then lower back down; finish the side, then switch.'],
  m: ['Letting your knees lift off the floor as you crunch.',
      'Pulling your head with your hands.',
      'Lifting so high that your shoulders turn away from the ceiling.'] },
  'קיפול ברכיים לחזה בישיבה': {
  s: ['Sit on the floor and lean back on both hands behind your hips, both legs straight and together just above the floor.',
      'Bend both knees in toward your chest as your chest leans forward to meet them.',
      'Straighten both legs back out just above the floor without setting them down.'],
  m: ['Resting your feet on the floor between reps.',
      'Sinking into your shoulders over your hands.',
      'Collapsing back with a rounded back.'] },
  'קיפול ברכיים אלכסוני בישיבה': {
  s: ['Sit on the floor and lean back on both hands behind your hips, both legs straight and together just above the floor and angled out to one side.',
      'Bend both knees in diagonally toward your chest.',
      'Straighten your legs back out to the side just above the floor; finish the side, then switch.'],
  m: ['Bringing the legs back to the middle instead of out to the side.',
      'Resting your feet on the floor between reps.',
      'Sinking into your shoulders over your hands.'] },
  'סכין מתקפלת': {
  s: ['Lie on your back with both arms straight overhead and both legs straight and together just above the floor.',
      'Raise your straight legs to point at the ceiling while you lift your head, shoulders and straight arms so your hands reach your feet.',
      'Lower your legs and reach your arms back overhead, just above the floor.'],
  m: ['Bending your knees on the way up.',
      'Landing on the floor between reps.',
      'Arching your lower back as the legs lower.'] },
  'כפיפת כוכב': {
  s: ['Lie on your back in a star: legs straight and spread wide, arms straight and spread wide overhead, all just above the floor.',
      'Raise one straight leg toward the ceiling while you lift the opposite straight arm and your shoulders so the hand reaches that foot.',
      'Lower back into the star, then do the same with the other leg and the other arm.'],
  m: ['Resting a leg or an arm on the floor in the star.',
      'Bending the knee so the hand can reach.',
      'Letting the other leg rise with the first.'] },
  'מכוכב לסכין מתקפלת': {
  s: ['Lie on your back with your straight legs and straight arms meeting above your hips, your hands reaching your feet.',
      'Lower your legs and open them wide while your arms open wide overhead, into a star just above the floor.',
      'Close your legs and raise them as your arms reach up to meet them again.'],
  m: ['Resting your arms or legs on the floor in the star.',
      'Bending your knees as you fold.',
      'Arching your lower back when the legs are wide and low.'] },
  'ריצה במקום': {
  s: ['Stand tall with your feet hip-width apart and your elbows bent at your sides.',
      'Run on the spot: lift one knee in front of you while the opposite arm swings forward.',
      'Switch legs at a steady pace, landing lightly on the balls of your feet under your hips.'],
  m: ['Landing heavily on your heels.',
      'Leaning your upper body back.',
      'Holding your arms still at your sides.'] },
  'גוד מורנינג וסקוואט': {
  s: ['Stand tall with your feet shoulder-width apart and your hands together in front of your chest.',
      'Push your hips back and tip your straight back forward until your chest is low, knees softly bent, then return to standing.',
      'Sink straight down into a deep squat, knees forward over your toes and arms reaching forward, then rise back to standing.'],
  m: ['Rounding your back as you tip forward.',
      'Lifting your heels in the squat.',
      'Letting your knees cave in.'] },
  'ת׳ראסטר בגומייה': {
  s: ['Stand on the middle of a long band with your feet shoulder-width apart, one side of it in each hand and your arms straight overhead.',
      'Lower your hands to the front of your shoulders and sit into a squat, knees forward over your toes.',
      'Drive up to standing and, in the same movement, press both arms straight overhead.'],
  m: ['Pausing between the squat and the press instead of moving in one go.',
      'Arching your lower back with your arms overhead.',
      'Squatting too shallow.'] },
  'גשר ישבן בגומייה': {
  s: ['Lie on your back with your knees bent and feet flat near your hips, a long band looped under your feet and across your hip bones.',
      'Hold the band down on your hips with both hands.',
      'Lift your hips until your body is a straight line from knees to shoulders, then lower slowly back to the floor.'],
  m: ['Arching your lower back at the top.',
      'Pushing through your toes instead of your heels.',
      'Letting your knees fall open or closed.'] },
  'בעיטה לאחור בגומייה על אמות וברכיים': {
  s: ['Get onto your forearms and knees with a flat back and your knees under your hips, a band around both feet.',
      'Push one leg back and up until it is straight and in line with your back, the sole of the foot facing behind you.',
      'Bend it and bring it back beside the other knee. Do all your reps on one side, then switch.'],
  m: ['Arching your lower back as the leg rises.',
      'Turning your hips toward the working leg.',
      'Swinging the leg instead of pushing with control.'] },
  'פרפר הפוך בגומייה בהטיה': {
  s: ['Stand on a long band and hold one side of it in each hand.',
      'Push your hips back and tip your straight back forward, knees softly bent, arms hanging straight in front of your shins.',
      'Raise your straight arms out to the sides to shoulder height in a wide T, then lower them slowly.'],
  m: ['Bending your elbows, which turns it into a row.',
      'Lifting your torso on every rep.',
      'Shrugging your shoulders toward your ears.'] },
  'גוד מורנינג בגומייה': {
  s: ['Stand on a long band with your feet hip-width apart and hold it with both hands at the front of your shoulders.',
      'Push your hips back and tip your straight back forward until your torso is nearly level with the floor, knees softly bent.',
      'Drive your hips forward back to standing tall.'],
  m: ['Rounding your back on the way down.',
      'Bending your knees into a squat instead of hinging at the hips.',
      'Letting your hands drift away from your shoulders.'] },
  'סקוואט מפוסק בגומייה': {
  s: ['Stand in a long split stance, front foot on the band and back heel raised, holding both ends of the band at the sides of your hips.',
      'Bend both knees until your back knee is close to the floor and your front thigh is level with it.',
      'Straighten both legs back up without moving your feet. Do all your reps on one side, then switch.'],
  m: ['Letting your front knee cave in.',
      'Leaning your upper body forward.',
      'Using too short a stance, which loads the knee.'] },
  'חוטב עצים בגומייה': {
  s: ['Stand with your feet wide, one end of the band under one foot, and hold it with both hands together high above the opposite shoulder, arms straight.',
      'Pull the band diagonally down and across your body to the opposite hip, turning your torso with it.',
      'Raise it back along the same diagonal. Do all your reps on one side, then switch.'],
  m: ['Moving only your arms without turning your torso.',
      'Bending your elbows.',
      'Letting the band snap back instead of rising with control.'] },
  'קפיצה לרוחק והליכה לפלאנק': {
  s: ['Stand tall and jump forward with both feet, landing softly with your knees bent.',
      'Place your hands on the floor and walk them forward into a high plank on your hands and feet.',
      'Walk your hands back to your feet and rise to standing tall.'],
  m: ['Landing with straight knees.',
      'Letting your hips sag in the plank.',
      'Walking too fast to keep your body in control.'] },
  'חתירה ברכינה לסירוגין בגומייה': {
  s: ['Stand on the middle of a long band and hold one side of it in each hand.',
      'Push your hips back and tip your straight back forward, knees softly bent and arms hanging straight down.',
      'Pull one elbow back past your ribs and lower it slowly, then the other elbow. Keep your torso still.'],
  m: ['Twisting your torso toward the pulling arm.',
      'Rounding your back.',
      'Shrugging the shoulder instead of driving the elbow back.'] },
  'הרמה קדמית ביד אחת בגומייה': {
  s: ['Stand tall on a long band with your feet hip-width apart, holding it in one hand in front of your thigh. Rest the other hand on your hip.',
      'Raise your straight arm forward and up to shoulder height.',
      'Lower it slowly back to the front of your thigh. Do all your reps with one arm, then switch.'],
  m: ['Swinging with your back instead of lifting from the shoulder.',
      'Bending your elbow.',
      'Dropping the arm instead of lowering it with control.'] },
  'פלאנק על BOSU עם נדנוד מצד לצד': {
  s: ['Turn the BOSU flat side up and hold a high plank with your hands gripping both edges of the platform, arms straight and your body in one line from head to heels.',
      'Tip the platform to one side with your whole body, then come back through the middle.',
      'Tip it to the other side and return to the middle with control.'],
  m: ['Letting your hips sag or pike.',
      'Bending your elbows instead of tipping with the whole body.',
      'Rocking too fast to control the platform.'] },
  'פלאנק על BOSU, החזקת ברך לאף': {
  s: ['Hold a high plank with your hands on the edges of the upturned BOSU platform.',
      'Draw one knee toward your nose, round your upper back slightly and hold for about 5 seconds.',
      'Step the leg back and hold with the other leg.'],
  m: ['Lifting your hips too high.',
      'Letting your shoulders drift back behind your hands.',
      'Holding your breath during the hold.'] },
  'פלאנק על BOSU, החזקת ברך למרפק הנגדי': {
  s: ['Hold a high plank with your hands on the edges of the upturned BOSU platform.',
      'Draw one knee diagonally toward the opposite elbow and hold for about 5 seconds.',
      'Step the leg back and hold with the other leg.'],
  m: ['Twisting your hips instead of drawing the knee across.',
      'Letting your hips sag.',
      'Holding your breath during the hold.'] },
  'שכיבת סמיכה לטרייספס על הברכיים על BOSU': {
  s: ['Get into a push-up on your knees, shins lifted, with your hands on the edges of the upturned BOSU platform and your body in one line from knees to head.',
      'Bend your elbows straight back, close to your ribs, and lower your chest toward the platform.',
      'Straighten your arms and push back up.'],
  m: ['Letting your elbows flare out.',
      'Leaving your hips behind as your chest lowers.',
      'Moving through too short a range.'] },
  'כפיפת בטן מעל BOSU עם צעדה': {
  s: ['Lie back over the BOSU dome with the middle of your back on top, hands behind your head, elbows wide and feet on the floor.',
      'Curl your upper body up into a crunch and hold it there.',
      'Lift one leg forward and straight, lower it, then the other leg.'],
  m: ['Dropping your upper body with each step.',
      'Pulling on your head with your hands.',
      'Arching your lower back.'] },
  'כפיפת בטן מעל BOSU עם צעדה וסיבוב לברך': {
  s: ['Lie back over the BOSU dome with your hands behind your head, elbows wide and feet on the floor.',
      'Curl up and turn toward one knee as it draws into your chest while the other leg straightens forward, then lower back over the dome.',
      'Curl up and turn toward the other knee, then lower.'],
  m: ['Turning only your elbow instead of your torso.',
      'Pulling on your head with your hands.',
      'Dropping back over the dome instead of lowering with control.'] },
  'כפיפת בטן מעל BOSU עם סיבוב לברך אחת': {
  s: ['Lie back over the BOSU dome with your hands behind your head, one leg straight up to the ceiling and the other knee bent and drawn in to your chest.',
      'Curl up and turn toward the bent knee.',
      'Lower back over the dome. Do all your reps on one side, then switch.'],
  m: ['Letting the straight leg drop during the set.',
      'Pulling on your head with your hands.',
      'Turning only your elbow.'] },
  'סיבוב "מסביב לעולם" מעל BOSU': {
  s: ['Lie back over the BOSU dome with your hands behind your head, elbows wide and feet on the floor.',
      'Draw one full circle with your upper body: rise on one side, come up to a crunch with your chin to your chest, and lower down the other side.',
      'After a few circles, switch direction.'],
  m: ['Making the circle so small it becomes a plain crunch.',
      'Letting your feet lift off the floor.',
      'Pulling on your head with your hands.'] },
  'מספריים בשכיבה על הצד על BOSU': {
  s: ['Lie on your side with your hip on the BOSU dome, the bottom arm straight with the hand on the floor and the top hand behind your head. Both legs are straight and lifted off the floor.',
      'Scissor your legs: the top one forward and the bottom one back.',
      'Switch: the top one back and the bottom one forward, without lowering them. Do one side, then switch.'],
  m: ['Letting your legs land on the floor.',
      'Rolling your torso forward or back.',
      'Bending your knees.'] },
  'הרמת שתי רגליים בשכיבה על הצד על BOSU': {
  s: ['Lie on your side with your hip on the BOSU dome, the bottom arm straight with the hand on the floor and the top hand behind your head. Both legs are straight and pressed together.',
      'Lift both legs together toward the ceiling.',
      'Lower them slowly without touching the floor. Do one side, then switch.'],
  m: ['Letting your legs come apart.',
      'Swinging instead of lifting with control.',
      'Touching the floor between reps.'] },
  'הרמת רגל לאחור באלכסון על BOSU': {
  s: ['Lie on your side over the BOSU dome with your chest turned toward the floor, the bottom hand on the floor and the top hand pressing on the dome. The bottom leg is long on the floor.',
      'Extend the top leg straight behind you and lift it high toward the ceiling.',
      'Lower it back toward the floor. Do one side, then switch.'],
  m: ['Bending the knee of the lifting leg.',
      'Rolling your hips back.',
      'Swinging instead of lifting with control.'] },
  'גשר עם רגליים על BOSU, ירידה לחצי ועלייה': {
  s: ['Lie on your back with your head away from the BOSU, arms long by your sides, knees bent and feet on the BOSU dome.',
      'Lift your hips high into a bridge.',
      'Lower them halfway toward the floor and lift again.'],
  m: ['Arching your lower back at the top.',
      'Letting your feet slide on the dome.',
      'Touching the floor between reps.'] },
  'גשר על העקבים על BOSU, ירידה לחצי ועלייה': {
  s: ['Lie on your back with your head away from the BOSU, arms long by your sides and knees bent. Flex your feet so only your heels rest on the dome, toes up.',
      'Lift your hips high into a bridge.',
      'Lower them halfway toward the floor and lift again.'],
  m: ['Letting your feet flatten onto the dome.',
      'Arching your lower back at the top.',
      'Touching the floor between reps.'] },
  'גשר על רגל אחת על BOSU, רגל לתקרה': {
  s: ['Lie on your back with your head away from the BOSU, arms long by your sides, one foot on the dome and the other leg straight up to the ceiling.',
      'Lift your hips high into a bridge, keeping the straight leg up.',
      'Lower your hips partway and lift again. Do one side, then switch.'],
  m: ['Letting your hips tilt to one side.',
      'Letting the straight leg drop.',
      'Pushing with your back instead of your glutes.'] },
  'הרמת רגל עליונה בשכיבה על הצד על BOSU': {
  s: ['Lie on your side with your bottom hip on the BOSU dome, the bottom arm straight with the hand on the floor in front of the dome and the top hand on the dome. Bend the bottom knee on the floor and keep the top leg straight with your toes pointed.',
      'Lift the straight top leg high toward the ceiling.',
      'Lower it with control to hip height. Do all your reps on one side, then switch.'],
  m: ['Bending the knee of the lifting leg.',
      'Rolling your hips back.',
      'Dropping the leg instead of lowering it with control.'] },
  'כפיפת בטן מהארכה לאחור על BOSU': {
  s: ['Lie back over the BOSU dome with the middle of your back on top, hands behind your head, elbows wide, knees bent and feet flat on the floor.',
      'Arch back over the dome, letting your head lower toward the floor.',
      'Curl up into a crunch with your chin to your chest, then lower back through lying over the dome.'],
  m: ['Pulling on your head with your hands.',
      'Dropping back over the dome instead of lowering with control.',
      'Letting your feet lift off the floor.'] },
  'מעגלי רגל עליונה בשכיבה על הצד על BOSU': {
  s: ['Lie on your side with your hip on the BOSU dome, the bottom arm straight with the hand on the floor in front of the dome and the top hand on the dome. The bottom leg is long on the floor.',
      'Lift the top leg, straight with your toes pointed, a little above hip height.',
      'Draw small circles in the air with it. After a few circles switch direction, then switch sides.'],
  m: ['Making the circles so big your hips move.',
      'Bending the knee of the top leg.',
      'Rolling your torso forward or back.'] },
  'סקוואט גובלט בקטלבל': {
  s: ['Hold one kettlebell in both hands by the sides of the handle, close against your chest.',
      'Feet a little wider than your shoulders, toes turned out slightly.',
      'Sit down into a deep squat, chest up and elbows between your knees.',
      'Push through your whole foot and stand all the way up.'],
  m: ['Heels lifting off the floor at the bottom.',
      'Knees caving inward on the way up.'] },
  'לאנג׳ לסירוגין עם העברת קטלבל מתחת לרגל': {
  s: ['Stand tall with one kettlebell in one hand.',
      'Step forward into a lunge and lower until your back knee almost touches the floor.',
      'At the bottom, pass the kettlebell under your front thigh to the other hand.',
      'Push back up to standing and switch legs - it alternates, one side and then the other.'],
  m: ['Folding your chest forward to reach the kettlebell.',
      'The front knee falling inward.'] },
  'ספליט סקוואט עם קטלבל ביד אחת': {
  s: ['Take a split stance: one foot forward, one foot back.',
      'Hold one kettlebell in the hand on the side of your front leg, the free arm forward for balance.',
      'Lower straight down until your back knee almost touches the floor.',
      'Rise without moving your feet. The other side is a set of its own.'],
  m: ['Leaning your torso toward the kettlebell.',
      'A stance too narrow, as if on a tightrope.'] },
  'דדליפט רומני בקטלבל': {
  s: ['Stand holding one kettlebell in both hands in front of your thighs, knees slightly bent.',
      'Push your hips back and lower the kettlebell along your legs, back flat.',
      'Go down until you feel a stretch in the back of your thighs.',
      'Drive your hips forward and return to standing.'],
  m: ['A rounded back at the bottom.',
      'Bending the knees deeply, which turns it into a squat.'] },
  'חתירה ביד אחת בקטלבל עם תמיכה': {
  s: ['Brace one hand on a bench, a box or your knee, back flat and nearly parallel to the floor.',
      'The other hand holds a kettlebell, hanging straight down.',
      'Pull the kettlebell up to the side of your ribs, elbow close to your body.',
      'Lower it slowly until your arm is straight. The other arm is a set of its own.'],
  m: ['Twisting your torso to lift the kettlebell.',
      'Shrugging your shoulder toward your ear instead of pulling with your back.'] },
  'לחיצת כתפיים בקטלבל בשתי ידיים': {
  s: ['Stand tall and hold one kettlebell in both hands in front of your chest.',
      'Brace your stomach and glutes.',
      'Press the kettlebell overhead until your arms are straight.',
      'Lower it under control back to your chest.'],
  m: ['Arching your lower back as you press.',
      'Pressing forward instead of straight up.'] },
  'חתירה אנכית בקטלבל': {
  s: ['Stand tall holding one kettlebell by the handle in both hands, in front of your thighs.',
      'Pull the kettlebell straight up, close to your body.',
      'Lead with your elbows and raise them to shoulder height.',
      'Lower it slowly back to your thighs.'],
  m: ['Elbows rising above shoulder height.',
      'Swinging with your back instead of working with your shoulders.'] },
  'פשיטת מרפקים בשכיבה עם קטלבל': {
  s: ['Lie on your back, knees bent and feet on the floor.',
      'Hold one kettlebell in both hands, arms straight above your chest.',
      'Bend only at the elbows and lower the kettlebell slowly toward your head.',
      'Straighten your elbows again until your arms are straight.'],
  m: ['Elbows flaring out to the sides.',
      'Moving at the shoulders instead of bending only at the elbows.'] },
  'גובלט סקוואט חזרה וחצי': {
  s: ['Hold one kettlebell with both hands by the sides of the handle, close against your chest under your chin.',
      'Feet a little wider than your shoulders, toes turned out slightly.',
      'Sit down into a deep squat, elbows between your knees.',
      'Rise only halfway and pause for a moment.',
      'Sink back down to the bottom.',
      'Stand all the way up - that is one rep.'],
  m: ['Rising too far in the middle, so the half becomes a full rep.',
      'The kettlebell drifting away from your chest and pulling you forward.'] },
  'גשר ישבן ברגל אחת': {
  s: ['Lie on your back with your knees bent, feet flat on the floor and arms by your sides.',
      'Lift one leg straight up toward the ceiling.',
      'Push through the heel of the foot on the floor and lift your hips until your knee, hips and shoulders form a straight line.',
      'Lower with control until your hips almost touch the floor, and do all your reps before switching legs.'],
  m: ['Hips dropping toward the side of the raised leg.',
      'Pushing through the toes instead of the heel.'] },
  'סקוואט פיסטול': {
  s: ['Stand on one leg with the other leg straight and slightly forward, arms reaching out in front of you.',
      'Sit back and down on the standing leg as the free leg rises straight out in front.',
      'Lower until your hip is below your knee, heel on the floor.',
      'Push through your whole foot and stand all the way up.'],
  m: ['The knee caving inward.',
      'The heel lifting off the floor at the bottom.'] },
  'פיסטול עם משקל נגדי': {
  s: ['Hold a kettlebell in both hands in front of your chest and stand on one leg, the other leg straight and slightly forward.',
      'Push the kettlebell out in front and sit back and down on the standing leg as the free leg rises straight out in front.',
      'Lower until your hip is below your knee; the kettlebell out in front keeps you balanced.',
      'Push through your whole foot and stand all the way up, bringing the kettlebell back to your chest.'],
  m: ['The knee caving inward.',
      'The heel lifting off the floor at the bottom.'] },
  'זחילת דוב': {
  s: ['Get on your hands and feet with your knees bent and lifted just off the floor, your back flat.',
      'Step forward with one hand and the opposite foot together.',
      'Then step with the other hand and its opposite foot.',
      'Keep your knees low and your hips steady, without rocking from side to side.'],
  m: ['Hips rising high or rocking.',
      'Knees touching the floor.'] },
  'חצי טורקיש גט אפ': {
  s: ['Sit on the floor with one hand planted behind you and the kettlebell pressed straight up over your shoulder in the other hand.',
      'Push through the planted hand and the heel of your bent leg and lift your hips high, the other leg straight.',
      'Keep the kettlebell arm locked and vertical, your eyes on the kettlebell.',
      'Lower your hips under control back to sitting.'],
  m: ['The kettlebell arm bending or drifting.',
      'The hips sagging at the top instead of lifting high.'] },
  'ת׳ראסטר ביד אחת עם משקולת': {
  s: ['Stand with your feet shoulder-width apart, one dumbbell at your shoulder and the other arm reaching straight forward.',
      'Squat down until your thighs are level with the floor, keeping the dumbbell at your shoulder.',
      'Drive up through your feet and, in the same motion, press the dumbbell straight overhead.',
      'Lower the dumbbell back to your shoulder as the next squat begins.'],
  m: ['Pressing before your legs have finished driving.',
      'Arching your lower back with the dumbbell overhead.'] },
  'גשר ישבן עם רגליים על ספסל': {
  s: ['Lie on your back facing a bench and place your feet on its edge, knees bent.',
      'Rest your arms on the floor at your sides.',
      'Drive through your heels and lift your hips until your knees, hips and shoulders form a straight line.',
      'Pause at the top, then lower slowly until your hips almost touch the floor.'],
  m: ['Arching the lower back instead of extending at the hip.',
      'Pushing through the toes instead of the heels.'] },
  'כפיפת ברכיים על כדור פיזיו': {
  s: ['Lie on your back with your arms on the floor by your sides and your heels on a stability ball.',
      'Lift your hips so your body forms a straight line from your shoulders to your heels.',
      'Bend your knees and roll the ball in toward your glutes without lowering your hips.',
      'Straighten your legs with control and roll the ball back out.'],
  m: ['Hips sagging toward the floor during the curl.',
      'Pulling with your lower back instead of your hamstrings.'] },
  'סקוואט קיר עם כדור פיזיו': {
  s: ['Stand with a stability ball between your upper back and the wall, feet wide and turned slightly out.',
      'Reach your arms forward at shoulder height.',
      'Bend your knees into a deep squat as the ball rolls along your back.',
      'Do a few small bounces at the bottom, then straighten your legs back up.'],
  m: ['Knees caving inward.',
      'Heels lifting off the floor.'] },
  'כפיפות בטן על כדור פיזיו': {
  s: ['Sit on a stability ball and walk your feet forward until your lower back rests on the ball, feet flat and hip-width apart.',
      'Place your hands behind your head.',
      'Tighten your abs and lift your shoulders off the ball without pulling on your neck.',
      'Lower back slowly until your back stretches over the ball.'],
  m: ['Pulling your head forward with your hands.',
      'Unsteady feet that let the ball roll.'] },
  'שכיבת סמיכה ופייק על כדור פיזיו': {
  s: ['Start in a high plank with your hands under your shoulders and your shins on a stability ball.',
      'Bend your elbows and lower your chest toward the floor, keeping your body in a straight line.',
      'Press back up until your arms are straight.',
      'Lift your hips and roll the ball toward your hands into an upside-down V, then return to the plank.'],
  m: ['Hips sagging during the push-up.',
      'Bending your knees in the pike instead of lifting your hips.'] },
  'פלאנק עם רגליים על כדור פיזיו': {
  s: ['Get onto your hands with your hands under your shoulders and rest your shins on a stability ball.',
      'Straighten your body into one line from your shoulders to your heels.',
      'Brace your abs and glutes so the ball stays still.',
      'Hold the position and breathe normally.'],
  m: ['Hips sagging or piking up.',
      'Shoulders drifting back behind your hands.'] },
  'לחיצת חזה עם משקולות על כדור פיזיו': {
  s: ['Sit on a stability ball with a dumbbell in each hand and walk your feet forward until your upper back and head rest on the ball.',
      'Lift your hips so your body is straight from your knees to your shoulders, feet flat on the floor.',
      'Press the dumbbells up over your chest until your arms are almost straight.',
      'Lower them slowly to chest level while your hips stay up.'],
  m: ['Hips dropping during the press.',
      'Elbows flaring straight out to the sides.'] },
  'רול אאוט על כדור פיזיו': {
  s: ['Kneel in front of a stability ball and place your hands on it.',
      'Brace your abs and straighten your body from your knees to your head.',
      'Roll the ball forward until your forearms are on it and your body stretches out in a straight line.',
      'Pull the ball back with your abs to the starting point.'],
  m: ['Lower back sagging into an arch.',
      'Rolling out farther than you can control.'] },
  'פשיטת גו על כדור פיזיו': {
  s: ['Lie face down over a stability ball with your legs straight behind you and your toes on the floor.',
      'Place your hands behind your head.',
      'Lift your chest off the ball until your body forms a straight line.',
      'Lower slowly back over the ball.'],
  m: ['Over-arching your lower back at the top.',
      'Swinging up fast instead of rising with control.'] },
  'מעגלים בפלאנק על כדור פיזיו': {
  s: ['Place your forearms on a stability ball and walk your feet back into a plank on your toes.',
      'Straighten your body into one line from your shoulders to your heels.',
      'Move the ball in a small circle with your forearms without moving your hips.',
      'Complete a few circles, then switch direction.'],
  m: ['Hips swaying side to side with the ball.',
      'Circles too big for your body to hold.'] },
  'לחיצת חזה ופרפר עם משקולות על כדור פיזיו': {
  s: ['Sit on a stability ball with a dumbbell in each hand and walk your feet forward until your upper back and head rest on the ball, hips up.',
      'Press the dumbbells up over your chest, then lower them back to chest level.',
      'From straight arms over your chest, open them out to the sides in a wide arc, elbows slightly bent.',
      'Bring your arms back together over your chest. That is one rep.'],
  m: ['Hips dropping during the press or the fly.',
      'Opening too low in the fly, which strains your shoulders.'] },
  'חוטב עצים עם כדור כוח': {
  s: ['Stand with your feet wider than your hips and hold a medicine ball in both hands.',
      'Bend your knees and turn to bring the ball down outside one knee.',
      'Stand up and swing the ball diagonally across your body to above the opposite shoulder, arms straight, pivoting on your back foot.',
      'Chop the ball back down to outside the same knee. That is one rep.'],
  m: ['Lifting with your arms and lower back instead of turning through your trunk and hips.',
      'Keeping your back foot planted, which twists your knee.'] },
  'לאנג׳ צידי עם כדור כוח': {
  s: ['Stand with your feet together, holding a medicine ball at your chest.',
      'Take a big step out to the side and sit your hips back over that foot, bending that knee while the other leg stays straight.',
      'Keep your chest up and the ball close in front of you as you lower.',
      'Push off the bent leg back to standing with your feet together. That is one rep.'],
  m: ['The bent knee caving inward or drifting past your toes.',
      'Rounding your back and letting your chest drop toward the floor.'] },
  'פלאנק ג׳קס עם מיני-בנד': {
  s: ['Put a mini band around both legs just above your knees and get into a plank on your forearms, feet together.',
      'Brace your abs so your body makes one straight line from head to heels.',
      'Jump your feet out wide against the band, keeping your hips still.',
      'Jump your feet back together. That is one rep.'],
  m: ['Hips bouncing up and down or piking up with each jump.',
      'Letting your lower back sag toward the floor.'] },
  'הרמת רגל בשכיבה על הצד עם מיני-בנד': {
  s: ['Lie on your side with a mini band just above your knees, and push up onto your lower hand: arm straight under your shoulder, chest lifted.',
      'Bend your bottom knee on the mat and keep your top leg straight.',
      'Lift the straight top leg high against the band.',
      'Lower it with control, chest still lifted. That is one rep.'],
  m: ['Sinking into your shoulder instead of pushing up through a straight arm.',
      'Rolling your hips back as the leg lifts.'] },
  'משיכת שכמות במתח': {
  s: ['Hang from the bar with your hands shoulder-width apart, arms straight and body relaxed.',
      'Pull your shoulder blades down and back so your body rises a few centimetres while your arms stay straight.',
      'Hold briefly at the top.',
      'Lower back into a full hang with control. That is one rep.'],
  m: ['Bending your elbows, which turns it into a regular pull-up.',
      'Swinging your body to get up.'] },
  'לחיצת חזה ב-TRX': {
  s: ['Hold the TRX handles and stand facing away from the anchor, arms straight out in front at chest height.',
      'Lean forward so your body forms one straight line from your heels to your head.',
      'Bend your elbows and lower your chest between your hands, body still straight.',
      'Press back up to straight arms. That is one rep.'],
  m: ['Letting your hips sag or pike instead of keeping one straight line.',
      'Starting with slack straps.'] },
  'בעיטת חמור עם גומייה': {
  s: ['Get on your hands and knees, hands under your shoulders and knees under your hips. Loop the band around the working foot and pin one end under each hand.',
      'Push the leg back and up until it is straight and level with your back.',
      'Pause at the top and squeeze your glutes.',
      'Bring the knee back under your hip with control. That is one rep. Finish the set, then switch legs.'],
  m: ['Arching your lower back as the leg rises above back level.',
      'Rotating your hips open toward the working side.'] },
  'סקוואט ב-TRX': {
  s: ['Stand facing the anchor with one handle in each hand, arms straight out in front and the straps taut.',
      'Sit back and down into a deep squat, letting the straps help you keep your balance.',
      'Drive through your heels back up to standing tall. That is one rep.'],
  m: ['Pulling with your arms instead of working with your legs.',
      'Letting your knees cave inward on the way down.'] },
  'סקוואט קדמי בפולי': {
  s: ['Stand facing the cable column with the pulley at floor level, a short bar held in both hands in front of your shoulders.',
      'Squat down until your thighs are level with the floor, chest up and elbows in front of you.',
      'Push through your feet back up to standing tall. That is one repetition.'],
  m: ['Letting the chest fall forward so the cable pulls you toward the column.',
      'Letting the knees cave inward on the way down.'] },
  'סקוואט קדמי בסמית׳': {
  s: ['Stand under the bar with it resting on the front of your shoulders and your arms crossed over it.',
      'Lower straight down until your thighs are level with the floor, back upright and elbows high.',
      'Drive through your heels back up to standing tall. That is one repetition.'],
  m: ['Letting the elbows drop so the bar rolls off the shoulders.',
      'Feet set directly under the bar, so the knees travel far forward.'] },
  'פשיטת גב במכונה, בישיבה': {
  s: ['Sit in the machine with your feet on the platform and your upper back against the pad.',
      'Push the pad back with your back until your body is straight.',
      'Return slowly forward to the start. That is one repetition.'],
  m: ['Swinging the pad back instead of moving slowly and under control.',
      'Arching the lower back past the straight line.'] },
  'דדליפט מזוודה עם מוט': {
  s: ['Stand beside the barbell so it runs along your side, and grip it in the middle with one hand.',
      'Bend your hips and knees, back flat and shoulders level.',
      'Push through your feet and stand up tall without leaning to the side.',
      'Lower the bar back to the floor under control. Finish one side, then switch.'],
  m: ['Letting your body lean toward the weight.',
      'Rounding your back as you lift.'] },
  'כפיפת בטן הפוכה בפולי': {
  s: ['Attach ankle straps to a low pulley and lie on your back with your feet toward the machine.',
      'Rest your arms on the floor by your sides, knees bent and the cable taut.',
      'Pull your knees toward your chest and roll your hips off the floor.',
      'Return slowly until your hips are down and the cable is still taut.'],
  m: ['Yanking with your legs without rolling your hips.',
      'Letting the cable snap you back.'] },
  'חתירה אנכית בסמית׳': {
  s: ['Stand tall close to the bar with it at thigh height and your hands close together.',
      'Pull the bar straight up, leading with your elbows out to the sides.',
      'Stop when the bar reaches your upper chest.',
      'Lower slowly until your arms are straight.'],
  m: ['Rocking your body back to help the pull.',
      'Letting your wrists bend under the bar.'] },
  'כפיפת ברכיים ב-TRX': {
  s: ['Lie on your back with your heels in the straps and your arms on the floor by your sides.',
      'Lift your hips off the floor until your body is in a straight line.',
      'Bend your knees and pull your heels toward your glutes as your hips rise.',
      'Straighten your legs slowly, keeping your hips off the floor.'],
  m: ['Letting your hips drop to the floor between repetitions.',
      'Straightening your legs fast, without control.'] },
  'סקוואט על רגל אחת ב-TRX': {
  s: ['Stand facing the anchor, holding the handles in front of your chest with the straps taut.',
      'Shift your weight onto one leg and bend the other leg behind you.',
      'Lower until your back knee is close to the floor.',
      'Push through your front foot and stand up. Finish one side, then switch.'],
  m: ['Pulling hard with your arms instead of working the leg.',
      'Letting your front knee cave inward.'] },
  'דדליפט רומני בפולי': {
  s: ['Stand facing a low pulley, hold the handle in both hands and step back until the cable is taut.',
      'Bend your knees slightly and push your hips back with a flat back.',
      'Lower until you feel a stretch in your hamstrings.',
      'Drive your hips forward and return to standing tall.'],
  m: ['Bending the knees like a squat instead of pushing your hips back.',
      'Rounding your back as the cable pulls you forward.'] },
  'בעיטה לאחור בעמידה עם מיני-בנד': {
  s: ['Loop the mini band around your ankles and stand tall with your feet close together.',
      'Shift your weight onto one leg and brace your stomach.',
      'Kick the other leg straight back and squeeze your glutes.',
      'Bring the leg back slowly, keeping tension in the band. Finish one side, then switch.'],
  m: ['Leaning forward to get the leg higher.',
      'Arching your lower back instead of working the glutes.'] },
  'הרמת גב הפוכה במכונה': {
  s: ['Lie face down on the pad with your hips at the edge, your ankles in the strap, and hold the handles.',
      'Let your legs hang toward the floor and brace your stomach.',
      'Raise your legs behind you until they line up with your body, squeezing your glutes.',
      'Lower slowly without letting the weight pull you.'],
  m: ['Swinging the weight with momentum instead of using your glutes.',
      'Lifting past the line of your body, which arches the lower back.'] },
  'סקוואט בולגרי עם מוט': {
  s: ['Rest the bar on your upper traps and stand one step in front of a bench, facing away from it.',
      'Place your back foot on the bench and brace your stomach.',
      'Lower straight down until your back knee is close to the floor.',
      'Push through your front foot and stand up. Finish one side, then switch.'],
  m: ['Pushing off the back foot instead of the front.',
      'Letting your front knee cave inward.'] },
  'כפיפה צידית בפולי': {
  s: ['Stand side-on to a low pulley, hold the handle in the near hand and put your other hand behind your head.',
      'Bend slowly toward the machine until you feel a stretch along your far side.',
      'Squeeze your obliques and bend to the other side, against the cable.',
      'Return slowly, keeping your hips still. Finish one side, then switch.'],
  m: ['Pulling the handle with your arm instead of bending your torso.',
      'Shifting your hips sideways or twisting your body.'] },
  'הרמת ברכיים לצד בתלייה': {
  s: ['Hang from a pull-up bar with straight arms, legs together and stomach braced.',
      'Bend your knees and raise them diagonally to one side, letting your hips turn with them.',
      'Pause for a moment at the top and squeeze your stomach.',
      'Lower slowly to a straight hang, then raise to the other side.'],
  m: ['Swinging your body instead of lifting with your stomach.',
      'Letting your legs drop between sides.'] },
  'הרמת ידיים לצורת Y ב-TRX': {
  s: ['Stand facing the anchor with a handle in each hand, arms straight in front of you, and lean back with your body in a straight line.',
      'Raise your straight arms up and out into a Y as your body comes up to standing.',
      'Pause for a moment at the top and squeeze your shoulder blades together.',
      'Lean back again slowly, keeping your arms straight.'],
  m: ['Bending your elbows, which turns it into a row.',
      'Letting your hips sag or your back arch.'] },
  'לאנג׳ עם רגל אחורית ב-TRX': {
  s: ['Stand facing away from the anchor, one foot on the floor and the other in the strap behind you, hands on your hips.',
      'Bend your front knee and lower straight down as your back leg moves back with the strap.',
      'Stop when your back knee is close to the floor.',
      'Push through your front foot and stand back up. Finish one side, then switch.'],
  m: ['Pushing off the foot in the strap instead of the front one.',
      'Letting your front knee cave inward.'] },
  'לאנג׳ לאחור עם מוט': {
  s: ['Rest the bar on your upper traps and stand tall, feet hip-width apart.',
      'Step back with one leg and lower straight down until your back knee is close to the floor.',
      'Push through your front foot and return to standing.',
      'Repeat with the other leg and keep alternating.'],
  m: ['Leaning forward, which loads the lower back.',
      'Stepping back too short, which pushes your front knee far forward.'] },
  'כפיפת ברך בשכיבה על הבטן עם גומייה': {
  s: ['Fix a band to a low, stable point, lie face down with your head away from it, and loop the band around one ankle.',
      'Bend your knee and bring your heel toward your glutes, against the band.',
      'Squeeze your hamstring for a moment.',
      'Lower your leg slowly, keeping tension on the band. Finish one side, then switch.'],
  m: ['Lifting your hips off the floor to bring the heel further.',
      'Coming back fast and letting the band pull your leg.'] },
  'כפיפה צידית עם מוט': {
  s: ['Rest the bar on your upper traps and hold it on both sides. Stand tall, feet slightly wider than your shoulders.',
      'Bend your torso slowly to one side without twisting it.',
      'Squeeze the obliques on the opposite side and come back to standing tall.',
      'Bend to the other side and keep alternating.'],
  m: ['Leaning forward or twisting, which loads the lower back.',
      'Dropping fast and letting the bar pull you down.'] }
};
