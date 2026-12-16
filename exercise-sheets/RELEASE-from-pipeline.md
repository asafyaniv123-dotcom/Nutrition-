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

## Data that comes with them
data/exercises.json, exercises-core.json, exsteps/*.json (11 languages), and the secondary muscles of x486-x488 corrected to
their tags. Remember the standing note: after a --go, restore whatever stable exercises/workouts were held back (dev-ahead-of-stable).

## Not for the app yet - the movement pattern (for the field you are building)
`exercise-sheets/patterns.json` gives EVERY exercise one pattern (488 of 488, none empty; `node tools/sheets/patterns-record.mjs --check`).
The vocabulary is `PATTERNS` in tools/sheets/workout-dups.mjs - 11 words since 22:34 (Asaf added the last two):
push-h דחיפה אופקית · push-v דחיפה אנכית · pull · hinge · squat · single-leg · core · rotation · cardio · **isolation בידוד** · **mobility מוביליות**.
Where each comes from: 7 from an explicit tag, 6 combined lifts per exercise (thrusters squat; clean, snatch, devil press hinge),
342 from the family, 133 isolation (single-joint families) or mobility (every stretch). Counts: isolation 88, core 86, pull 60, hinge 56,
mobility 45, squat 42, push-h 37, cardio 22, single-leg 20, push-v 19, rotation 13.
