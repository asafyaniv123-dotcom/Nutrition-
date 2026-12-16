# הצעה לסקיל exercise-animation (מהסשן של workout.mjs, 15.12)

לא נכתב לתוך SKILL.md, לפי בקשת אסף (15.12): הסקיל שייך לסשן הראשון. אם יאושר, הפסקה נכנסת לפני "**לכל סרטון, לפי הסדר...".

**הכלי (אסף, 15.12): `node tools/sheets/workout.mjs <קישור>` - פקודה אחת לכל סרטון, לא סקריפט חדש.** הוא מריץ את שלבים 1–3 שלמטה בחינם, ועוצר בדף שער אחד: התאמה, קטעים ושלבים. קטע שעבר את כל הבדיקות מסומן מראש ✅, ובראש הדף מופיעים רק החריגים, עם הסיבה. כל שלב שומר json ב-`workouts/<id>/w/`, והרצה חוזרת ממשיכה מהמקום שנעצרה. אחרי האישור: `--decide=gate` (החלטות מהשרת `/review`, או `--line="..."`) ← תור הפקה (`10-prod.json`): ארבע קריאות במקביל, כל אחת אחרי `estimate_video_cost`, ונרשמות עם `--job=<n>:<id>` ו-`--result=<n>:<url>` ← בדיקות ודף תוצרים ← `--decide=products` ← `workout-ship.mjs <id>`. מה שהכלי לא כותב לבד נכנס ל-`w/notes.json`: `shoes`, משפט `posture` לכל תרגיל, `hold`, ותשובות `eq` לשאלות הציוד. את `w/library.json` (שמות וצעדים ב-11 שפות) כותבים מהתנועה שלה. ציוד: `tools/sheets/equipment.json`. ציוד במצב `pilot` מפיק רק `pilot_moves` תרגילים, ואחרי אישור של אסף עובר לקטלוג עם `--promote <kind> <id>`. **כשל חדש נרשם בטבלת `FAILURES` שבראש `workout.mjs`, יחד עם הבדיקה שתופסת אותו מעכשיו, ומתוקן בכלי בין סרטונים.** הכללים שלמטה הם מה שהכלי אוכף, ועדיין חלים במלואם.

## Rules from VCcar3MA07w (Asaf, 15 Dec) - proposed for the video-edit section

1. **The sent clip is exactly the paid length** (4.0 s, or 5.0 s past an 8 s repetition), one uniform speed change. A 3.1 s clip in a
   4 s call came back with motion she never made: a second dip in the goblet squat, a press that stalled at the chest. Replaces
   "slowed to 3.1 s" in step 1. (`workout.mjs` clips.)
2. **Overhead: room above.** When the hands go above the head, the sent clip keeps at least 15% of its height free above the highest
   point of the equipment or the hands; where the crop cannot give it, a band in the wall's colour is added on top (the body gets
   smaller, nothing is cut). The model places the figure as in the clip - with 6% above the bell, the result's kettlebell left the
   frame at the top of the press. After the edit, an automatic check that the hands and the equipment stay inside every frame of
   the loop. (`ve-crop.py --headroom=0.15`, `--check --kbenv`.)
3. **A result that is another real exercise** - a different movement from the source, but a sound exercise of its own - may become
   a further exercise in the library, only with Asaf's approval and under its right name (VCcar3MA07w 1: the model's goblet squat
   became a 1½ rep goblet squat). It never replaces the original move, and it is not part of the trainer's workout.
4. **Kettlebell** (catalog since 15 Dec, VCcar3MA07w): the sentence 'A single black cast-iron kettlebell with a round body and a
   thick handle, {HOLD}.' with the hold written per move; the check: her hands beside the result's at five moments, count, shape,
   in the hand, whole at the top; and the kettlebell found in every frame of the source so the crop never cuts it.

## In-between frames in a seam only over a small gap (Asaf, 15 Dec, VCcar3MA07w 3)

- Frames synthesised at a loop's seam are allowed only when the gap is small: **r up to 1.2**. Above it, the loop has failed,
  however the r check reads. A figure that warps or changes pose in the seam - "morphs" back to standing - is a loop failure
  even below 1.2: look at the join strip, not only the number.
- No artificial loop: when the result never returns to the start pose (3: it ends at the bottom of the second lunge), no bridge
  is built. Either the seam is found inside the result (the frame closest to the start pose, after every side), or the move
  gets one new attempt at a paid length long enough to finish the return (3: 5.0 s) - and if that one does not return either,
  it is reported, not re-run.
- A result with a clean repetition plus idle time (1: 1.4 s standing before the squat) is cut to the repetition for free
  (ve-loop --keep at the seam pair vc-seam finds), at her pace, before anything is paid for again.

## An alternating move: the whole side is the demo (Asaf, 15 Dec, VCcar3MA07w 3)

- When one side of an alternating move is whole and right and the other is not, the demo is the whole side; the exercise and
  the workout say "alternating". No new run because of the other side.
- The one side still has to close as a loop by the seam rule (r up to 1.2, no in-between frames that change the body). A move
  that HANDS the equipment over (a lunge with a pass-under) cannot: after one side the bell is in the other hand and the body
  has turned (3: best seam r 2.3-2.6). That is reported, not looped - and mirroring is for front views only.

## A decision is his click, on the server, after the page (Asaf, 16 Dec - a standing rule)
- A decision is taken ONLY from the review server, ONLY if it is newer than the page's publish time, and ONLY if he clicked on
  the page. Not a line copied from his message, not an older page's answer, not a page that saved its own starting marks.
- The review kit sends nothing before his first real (trusted) click and marks every save with _by.click; decisions() in
  workout-after.mjs refuses anything without it. A page with no publish time takes no decision at all.
- A message from him in chat is an instruction to carry out by hand, never something written into the tool's stage files as a
  page decision.

## Pace ranges and the kettlebell ballistic (Asaf, 16 Dec)
- Exactly one repetition in every loop, at the trainer's pace held inside a range: strength 1.5-4 s, control 2.5-4.5 s (Asaf, 16 Dec:
  "the current decision" - it replaces the 2.5-6 of 15 Dec), an alternating cycle at most 6 s.
- A kettlebell ballistic (swing, snatch, clean): 2.2-3 s a repetition, even when the trainer is faster. In equipment.json
  (kettlebell.check.pace) and in workout.mjs PACE.
- When the model makes two repetitions, the loop is its first one through the same loop tool (crop, seam, target) - never a
  plain trim. And look at the hip trace: the model can add a small drop after the repetition that is not a second one.

## A list of single-exercise videos (Asaf, 16 Dec)
- `workout.mjs --list=<file>`: each link is one exercise; every later stage is the workout's. Duplicates by motion and
  equipment are marked 'exists' with our demo beside them and not produced.
- New equipment is a pilot per kind (barbell 2, bench 1, TRX 1, battle ropes 1, cable 1, machine 1), each with a positive
  sentence and its own check questions in equipment.json. Ropes: two, continuous, fixed to one anchor. Machine: the same
  structure and parts as the source.
- An exercise with gym equipment (machine, cable, barbell, bench) carries it in its kit (q), so the workout generator never
  gives it to someone without it; workout-ship.mjs refuses a row without the tag.

## Duplicates and tags - two standing rules (Asaf, 16 Dec)
- Duplicates, before the gate page and again before every production (tools/sheets/workout-dups.mjs): by motion and equipment
  against main as it is NOW (git fetch, then git show - never the working copy), against every run on the branch that read its
  moves and has not shipped, and inside the list (two links of one exercise = one production, the second marked 'dup').
  The same exercise = the same weights and nothing she does not use, the same grip, and either the same motion with a name that
  meets (0.34) or a close motion with a strong name (0.6). Measured on VCcar3MA07w against its own demos in main: 5 of 8 found;
  the 3 missed carry a name that does not meet ('UNEVEN LUNGE' / 'Offset Split Squat'). The demo motion cache is keyed by the
  file's content - it was keyed by id, and five replaced demos were answered from the old files.
- An existing exercise is never produced without his click: its box is 'produce anyway', off by default; the page opens with
  'X exercises already exist'. notes.produce_all no longer overrides it.
- Tags, required before insertion (workout-ship.mjs refuses without them): pattern (push-h, push-v, pull, squat, hinge, single-leg,
  core, rotation, cardio), primary muscles (from the library's list), secondary muscles, equipment - library.json tags.<id>. The
  gate page shows a proposal per move (pattern from the name or the motion, muscles from the closest library exercise).
  Where the app keeps them for the generator is not decided yet: the build has no field for a pattern.

## Three words, on every page (Asaf, 16 Dec - a standing rule)
- 'להפיק' = made in Higgsfield with our figure, for credits. 'הדגמה' = the video of our figure. 'קטע' = the trainer's video.
  A page uses these three words and no others for them; the gate page opens with one sentence: nothing has been produced yet, the
  videos here are the trainers' clips, what he marks 'להפיק' is made in Higgsfield with our figure, for credits.
- Every card has a button in words, never ✅/❌: a new exercise 'להפיק (כ-N קרדיטים)' / 'לא להפיק'; an existing one
  'לא להפיק, יש כבר הדגמה (xNNN)' beside our demo, with 'להפיק בכל זאת (כ-N קרדיטים)' under it. A live sum at the bottom:
  how many will be produced and how many credits, from what he has marked (tools/sheets/review-kit.mjs, words mode).
- A problem is said in plain words with a recommendation ('the name is written on her body in the clip and the model may copy
  it - recommendation: cover it and send'), never r, edge or similar. tools/sheets/gate-page.mjs holds the sentences.

## Writing on the body, and the products page (Asaf, 16 Dec)
- Writing printed on her clothes is not covered: no removal tool. The test he set - one clip, the largest writing, as it is, with
  the positive sentence 'The figure's glowing body surface is plain and smooth.' (never 'no text') - came back clean (3, OCR at 7
  points), so the model redraws the body as our figure. notes.as_is[n] runs a clip that way.
- The products page is in words: a recommendation per card, every problem in a sentence, her clip beside our demo, the equipment
  answers, and the buttons 'להכניס ל-dev' / 'לא להכניס'. A loop that does not close is shown without bridge frames and marked;
  a small jump seen by eye is marked and does not block (notes.eye[n].seam), a visible one does (seam_block).

## A clip for production = 2-3 repetitions; the loop = the most closed one (Asaf, 16 Dec - a standing rule)
- The clip sent holds 2-3 repetitions in a row, not one: three when they fit at no more than 1.3x, else two (notes.reps[n]
  decides for one move). The same paid length; one uniform speed change when needed. The prompt says the movement repeats
  in a steady rhythm - never 'one complete repetition', which would contradict the video it is sent with.
- After production, tools/sheets/best-rep.py ranks the result's repetitions by how close their two ends are; the best three
  each become a DIRECT loop (ve-loop.py --direct: never in-between frames) at her pace, and the smallest gap is kept.
- A loop that did not close (gap over 1.2, or by eye the body does not return) is marked 'לולאה לא נסגרה' and is NOT on the
  products page as a candidate - no button, so it can never be approved by silence.
- The gap is the result's own (best-rep, 24 fps), not the finished loop's: slowing and the floor glow inflate the latter.
- A rejection is not a go to spend credits: the local repair first (written into SKILL.md, step ז, rejection 3-4, 16 Dec).
- Strength pace: 2-4 s a repetition, 2-3 preferred; a faster one plays at 2.5.
- Writing on equipment that stays put (a logo on a bench, a wall, a box): covered before sending (notes.cover[n] = boxes).
  Writing on the body: never covered - the model redraws the body.
- Measured on round 2 (16 Dec): 2.6x was too fast for the half Turkish get-up (3): the model made one repetition and lay
  down, and kept the screen caption. A long repetition (over ~4 s) at 2-3 repetitions needs a 5 s paid length or a
  shorter span - ask before spending on one.
