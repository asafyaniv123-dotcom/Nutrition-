# For the next release - what the workout pipeline put into dev (16 Dec, the bridge session)

Asaf's word (16 Dec): a list for the first session for the next release. Every item is in dev and NOT in stable.
The release itself still needs his yes in the conversation that runs `./release.sh --go` (CLAUDE.md).

## New exercises (row in data/exercises.json + demo in assets/exdemo + EX_DEMO in dev)
| id | exercise | demo from | his decision |
|---|---|---|---|
| x484 | גשר ישבן ברגל אחת · Single-Leg Glute Bridge | L-opex-puregym move 11 | gate click |
| x485 | סקוואט פיסטול · Pistol Squat | L-opex-puregym | gate click |
| x486 | פיסטול עם משקל נגדי · Counterbalance Pistol Squat | L-opex-puregym move 4 | r3 click 18:10:03Z |
| x487 | זחילת דוב · Bear Crawl | L-opex-puregym move 14 | res3 click 20:47:38Z |
| x488 | חצי טורקיש גט אפ · Half Turkish Get Up | L-opex-puregym move 3 (the repaired loop) | res3 click 20:47:38Z |
| x489 | ת׳ראסטר ביד אחת עם משקולת · Single Arm Dumbbell Thruster | L-opex-puregym move 5 (2nd repetition, seam 0.23) | chat, 16 Dec |
| x490 | גשר ישבן עם רגליים על ספסל · Glute Bridge with Feet on a Bench (equipment ספסל) | L-opex-puregym move 10 (the cmp5 bench demo) | chat, 16 Dec 22:34 |

## A demo for an exercise that had none
| x476 | לאנג׳ לסירוגין עם העברת קטלבל מתחת לרגל · Alternating Lunge with Kettlebell Pass-Under | the paid result as is, the loop built from it | x476 click 21:06:51Z |

x476 is already in `w-VCcar3MA07w` (data/workouts.json, block 9 with x167); until now the app hid that row because the exercise had
no demo. Walked: the workout builds 9 rows and its clock plan in he/en/ar.

## Replaced demos (same x, EX_DEMO 1 -> 2: the app asks for `?v=2`, so a phone that cached the old file fetches the new)
| x68 | גוד מורנינג · Good Morning | EX_GUIDE re-measured on the new frames |
| x370 | מעבר מפלאנק לפלאנק צידי · Side Plank Transition | no guide. Its steps rewritten to the FOREARM plank of the new demo, in all 11 languages (Asaf, chat 22:34; `tools/patches/x370-forearm-steps.mjs`, reversible) |
| x56 | חתירה ברצועות · TRX Row | no guide |
| x51 | חתירה במכונה · Machine Row | the m23 demo (Seated Row Machine, chest pad); EX_GUIDE re-measured on the new frames (chat 22:34) |
x68/x370/x56: cmp5 click 21:05:18Z. x186 kept. x344 (box) NOT replaced - its bench version is the new x490 (chat 22:34).

## The ball list (L-swissball, 17 Dec) - equipment כדור פיזיו on every row
Ball colour rule (Asaf, sb2): one matte pale sky-blue ball, plain (tools/sheets/equipment.json ball-large). Every loop is built from
the result's own frames (one repetition, loop-check pass) and cropped by the loop tool to 540x540, 24 fps; x500 is the produced demo
as it is (his word, sb4). Checked 17 Dec: all eleven decode in dev (tools/sheets/dev-check.mjs). Decisions in
exercise-sheets/workouts/L-swissball/w/decisions-*.json (gate, sb2, sb3, sb4, each with the chat file of the same send).

| id | exercise | demo from | his decision |
|---|---|---|---|
| x491 | כפיפת ברכיים על כדור פיזיו · Stability Ball Hamstring Curl | move 7; ball recoloured locally (sb4), EX_DEMO 2 | sb2 send 08:15:41Z; sb4 10:24:49Z |
| x492 | סקוואט קיר עם כדור פיזיו · Stability Ball Wall Squat | move 13; ball recoloured locally (sb4), EX_DEMO 2 | sb2 send 08:15:41Z; sb4 10:24:49Z |
| x493 | כפיפות בטן על כדור פיזיו · Stability Ball Crunch | move 4 | sb3 send 09:46:26Z + chat 10:48 |
| x494 | שכיבת סמיכה ופייק על כדור פיזיו · Stability Ball Push-Up to Pike | move 9 | sb3 + chat 10:48 |
| x495 | פלאנק עם רגליים על כדור פיזיו · Stability Ball Feet-Elevated Plank | move 10: a still (FLUX image as it came out, his word) | sb3 + chat 10:48 |
| x496 | לחיצת חזה עם משקולות על כדור פיזיו · Stability Ball Dumbbell Chest Press (+ משקולות יד) | move 2's alternative (jTNeCpgtquk) | sb3 + chat 10:48 |
| x497 | רול אאוט על כדור פיזיו · Stability Ball Rollout | move 11's alternative (-deGqrlnCzU) | sb3 + chat 10:48 |
| x498 | פשיטת גו על כדור פיזיו · Stability Ball Back Extension | move 8's alternative (TizvV0WRALA) | sb3 + chat 10:48 |
| x499 | מעגלים בפלאנק על כדור פיזיו · Stability Ball Plank Circles (aka ערבול הסיר) | move 5 | sb4 send 10:24:49Z + chat 11:25 |
| x500 | לחיצת חזה ופרפר עם משקולות על כדור פיזיו · Stability Ball Dumbbell Press and Fly (+ משקולות יד) | move 12's alternative (sba216C-qrE): the whole 4 s result, no loop tool | sb4 + chat 11:25 |
| x501 | חוטב עצים עם כדור כוח · Medicine Ball Woodchop | L-l100-w1 move 8 | res1 + chat 18:25 |
| x502 | לאנג׳ צידי עם כדור כוח · Medicine Ball Lateral Lunge | L-l100-w1 move 12 | res1 + chat 18:25 |
| x503 | פלאנק ג׳קס עם מיני-בנד · Banded Plank Jacks | L-l100-w1 move 21 | res1 + chat 18:25 |
| x504 | הרמת רגל בשכיבה על הצד עם מיני-בנד · Propped Side-Lying Banded Leg Raise | L-l100-w1 move 20: the local loop from the repetition with her posture (2.167-3.667 s, seam 0.37), no credits; the first loop (collapsed into the shoulder) rejected | res1 'לא' 18:25, res2 yes + chat |
| x505 | משיכת שכמות במתח · Scapular Pull-Up | L-l100-w2 move 1 (pull-up bar pilot), seam 0.74 | res-b2 yes, 18 Dec |
| x506 | לחיצת חזה ב-TRX · TRX Chest Press | L-l100-w2 move 4 (TRX pilot), seam 0.21 | res-b2 yes, 18 Dec |
| x117 | demo only (existing row) | L-l100-w2 move 19, parallel-bar dip | res-b2 yes, 18 Dec |
| x11 | demo only (existing row) | L-l100-w2 move 31, dumbbell floor press, seam 1.11 | res-b2 yes, 18 Dec |
| x355 | demo only (existing row) | L-l100-w2 move 39, butt kicks, seam 0.38 | res-b2 yes, 18 Dec |

A demo for an exercise that had none: **x345** פייק על כדור פיזיו · Stability Ball Pike (move 6's alternative, 63vm11vzVX4; sb3 + chat 10:48).
x491 and x492 never reached stable, so their version 2 is simply the demo stable gets. Not in: 1 dead bug (an alternative is on
its way), 3 stir the pot (the same exercise as x499).

x501-x504 bring a new equipment word, מיני-בנד (tools/build-exercises.mjs learns it; the app already drew and translated it).

## Data that comes with them
data/exercises.json, exercises-core.json, exsteps/*.json (11 languages), and the secondary muscles of x486-x488 corrected to
their tags. Remember the standing note: after a --go, restore whatever stable exercises/workouts were held back (dev-ahead-of-stable).

## Not for the app yet - the movement pattern (for the field you are building)
`exercise-sheets/patterns.json` gives EVERY exercise one pattern (498 of 498 since the ball list, none empty; `node tools/sheets/patterns-record.mjs --check`).
The vocabulary is `PATTERNS` in tools/sheets/workout-dups.mjs - 11 words since 22:34 (Asaf added the last two):
push-h דחיפה אופקית · push-v דחיפה אנכית · pull · hinge · squat · single-leg · core · rotation · cardio · **isolation בידוד** · **mobility מוביליות**.
Where each comes from: 7 from an explicit tag, 6 combined lifts per exercise (thrusters squat; clean, snatch, devil press hinge),
342 from the family, 133 isolation (single-joint families) or mobility (every stretch). Counts: isolation 88, core 86, pull 60, hinge 56,
mobility 45, squat 42, push-h 37, cardio 22, single-leg 20, push-v 19, rotation 13.
