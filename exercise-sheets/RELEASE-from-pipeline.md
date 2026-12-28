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

## Gym batches (18 Dec) - only the body is amber; equipment grey/black or its catalog colour
Every row below plays 540x540 in dev (dev-check). Decisions in exercise-sheets/workouts/<run>/w/decisions-*.json.

| id | exercise | demo from | his decision |
|---|---|---|---|
| x507 | בעיטת חמור עם גומייה · Banded Donkey Kick (new row) | L-l100-w1 move 17, the lilac band recoloured locally | res-b6 + chat, 18 Dec |
| x132 | demo only · סקוואט בסמית׳ · Smith Machine Squat | res-b6 | res-b6 yes, 18 Dec |
| x258 | demo only · חתירה בפולי תחתון בהטיה · Cable Bent Over Row | res-b6 | res-b6 yes, 18 Dec |
| x328 | demo only · דדליפט סומו בעמידה על הגבהה · Deficit Sumo Deadlift | res-b6 | res-b6 yes, 18 Dec |
| x314 | demo only · הרמת גב הפוכה על ספסל משופע · Incline Reverse Hyperextension | res-b6 | res-b6 yes, 18 Dec |
| x347 | demo only · דדליפט רומני ברגל אחת עם רגל בהרחקה · Single Leg Abducted RDL | res-b6 | res-b6 yes, 18 Dec |
| x138 | demo only · סקוואט מטוטלת · Pendulum Squat | res-b6 | res-b6 yes, 18 Dec |
| x357 | demo only · סקוואט קפיצה · Squat Jumps | res-b6 | res-b6 yes, 18 Dec |
| x508 | סקוואט ב-TRX · TRX Squat (new row) | L-l100-w2 move 5, the re-produced loop (TRX pilot passed) | fix-b3 + chat, 18 Dec |
| x180 | demo only · הרמת עקבים בסמית׳ · Smith Machine Calf Raise | L-s1-gym1d move 2 - the ORIGINAL loop, not the recoloured one (his note) | fix-b3 + chat, 18 Dec |
| x160 | demo only · היפ ת׳ראסט במכונה · Machine Hip Thrust | L-s1-gym1 move 20 (batch7) | res-b7 send 18:34:45Z |
| x116 | demo only · לחיצת חזה אחיזה צרה · Close Grip Bench Press | L-l100-w2 move 33 (batch7) | res-b7 send 18:34:45Z |
| x509 | סקוואט קדמי בפולי · Cable Front Squat (new row, פולי, squat) | L-s1-gym2 move 2 (batch7) | res-b7 send 18:34:45Z |
| x510 | סקוואט קדמי בסמית׳ · Smith Machine Front Squat (new row, סמית׳, squat) | L-s1-gym2 move 7 (batch7) | res-b7 send 18:34:45Z |
| x511 | פשיטת גב במכונה, בישיבה · Seated Back Extension Machine (new row, מכונה, hinge) | L-s1-gym2b move 5 (batch7) | res-b7 send 18:34:45Z |
| x512 | דדליפט מזוודה עם מוט · Barbell Suitcase Deadlift (new row, מוט, hinge) | L-s1-gym3:4 (batch8) | res-b8 line, 27 Dec 14:14Z |
| x513 | כפיפת בטן הפוכה בפולי · Cable Reverse Crunch (new row, פולי, core) | L-s1-gym3:6 (batch8) | res-b8 line, 27 Dec 14:14Z |
| x514 | חתירה אנכית בסמית׳ · Smith Machine Upright Row (new row, סמית׳, pull) | L-s1-gym3:10 (batch8) | res-b8 line, 27 Dec 14:14Z |
| x515 | כפיפת ברכיים ב-TRX · TRX Hamstring Curl (new row, רצועות TRX, isolation) | L-l100-w2:10 (batch8) | res-b8 line, 27 Dec 14:14Z |
| x516 | סקוואט על רגל אחת ב-TRX · TRX Single Leg Squat (new row, רצועות TRX, single-leg) | L-l100-w2:13 (batch8) | res-b8 line, 27 Dec 14:14Z |
| x517 | דדליפט רומני בפולי · Cable Romanian Deadlift (new row, פולי, hinge) | L-s1-gym1:12 (batch7, the top cable erased locally) | fix-b7 line, 27 Dec 14:14Z |
| x337 | demo only · דדליפט סומו עם משיכה גבוהה · Sumo Deadlift High Pull | L-s2-alt1:2 (batch9) | res-b9 line, 27 Dec 19:29Z |
| x518 | בעיטה לאחור בעמידה עם מיני-בנד · Standing Mini Band Kickback (new row, מיני-בנד, isolation) | L-s2-alt1:3 (batch9) | res-b9 line, 27 Dec 19:29Z |
| x191 | demo only · רגליים למוט · Toes to Bar | L-s2-alt2:1 (batch9) | res-b9 line, 27 Dec 19:29Z |
| x146 | demo only · ירידות מדרגה · Step Downs | L-s2-alt1:9 (batch9) | res-b9 line, 27 Dec 19:29Z |
| x133 | demo only · סקוואט לקופסה · Box Squat | L-s2-alt1:10 (batch9) | res-b9 line, 27 Dec 19:29Z |
| x519 | הרמת גב הפוכה במכונה · Reverse Hyper Machine (new row, מכונה, hinge) | L-s2-alt1:13 (batch9) | res-b9 line, 27 Dec 19:29Z |
| x520 | סקוואט בולגרי עם מוט · Barbell Bulgarian Split Squat (new row, מוט + ספסל, single-leg) | L-s2-alt3:3 (batch9) | res-b9 line, 27 Dec 19:29Z |
| x521 | כפיפה צידית בפולי · Cable Side Bend (new row, פולי, core) | L-s2-alt3:5 (batch9) | res-b9 line, 27 Dec 19:29Z |
| x339 | demo only · דדליפט רומני בעמידת סומו · Sumo Romanian Deadlift | L-s2-alt5:1 (batch9, loop repaired or re-made) | fix-b9 line, 27 Dec 20:03Z |
| x3 | demo only · לחיצת חזה בשיפוע חיובי · Incline Bench Press | L-s2-alt4:1 (batch9, loop repaired or re-made) | fix-b9 line, 27 Dec 20:03Z |
| x522 | הרמת ברכיים לצד בתלייה · Hanging Oblique Knee Raise (new row, מתח, core) | L-s2-alt1:7 (batch9, loop repaired or re-made) | fix-b9 line, 27 Dec 20:03Z |
| x523 | הרמת ידיים לצורת Y ב-TRX · TRX Y Fly (new row, רצועות TRX, pull) | L-l100-w2:6 (batch10) | res-b10 line, 28 Dec 09:04Z |
| x524 | לאנג׳ עם רגל אחורית ב-TRX · TRX Suspended Lunge (new row, רצועות TRX, single-leg) | L-l100-w2:11 (batch10) | res-b10 line, 28 Dec 09:04Z |
| x525 | לאנג׳ לאחור עם מוט · Barbell Reverse Lunge (new row, מוט, single-leg) | L-s1-fix3:2 (batch10) | res-b10 line, 28 Dec 09:04Z |
| x526 | כפיפת ברך בשכיבה על הבטן עם גומייה · Band Prone Single-Leg Hamstring Curl (new row, גומייה, isolation) | L-l100-w1:22 (batch10) | res-b10 line, 28 Dec 09:04Z |

Not in from batch7 (his 'לא'): L-s1-gym1:12 (erase the top cable - local, after the flight), L-s1-gym2:8 and :22 (movement not full).

## Seam-fixed loops (16 Dec, 5a7517c - found unlisted on 18 Dec; EX_DEMO 1 -> 2)
x392, x393, x395, x407, x423, x426, x454, x462 from their loop-v3, and x192 (plank) as one still image - a hold. His seam-fix page:
'approved: all except x391'.

## Data that comes with them
data/exercises.json, exercises-core.json, exsteps/*.json (11 languages), and the secondary muscles of x486-x488 corrected to
their tags. Remember the standing note: after a --go, restore whatever stable exercises/workouts were held back (dev-ahead-of-stable).

## Not for the app yet - the movement pattern (for the field you are building)
`exercise-sheets/patterns.json` gives EVERY exercise one pattern (509 of 509 since batch7, none empty; `node tools/sheets/patterns-record.mjs --check`).
The vocabulary is `PATTERNS` in tools/sheets/workout-dups.mjs - 11 words since 22:34 (Asaf added the last two):
push-h דחיפה אופקית · push-v דחיפה אנכית · pull · hinge · squat · single-leg · core · rotation · cardio · **isolation בידוד** · **mobility מוביליות**.
Where each comes from: 7 from an explicit tag, 6 combined lifts per exercise (thrusters squat; clean, snatch, devil press hinge),
342 from the family, 133 isolation (single-joint families) or mobility (every stretch). Counts: isolation 88, core 86, pull 60, hinge 56,
mobility 45, squat 42, push-h 37, cardio 22, single-leg 20, push-v 19, rotation 13.
