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

## A demo for an exercise that had none
| x476 | לאנג׳ לסירוגין עם העברת קטלבל מתחת לרגל · Alternating Lunge with Kettlebell Pass-Under | the paid result as is, the loop built from it | x476 click 21:06:51Z |

x476 is already in `w-VCcar3MA07w` (data/workouts.json, block 9 with x167); until now the app hid that row because the exercise had
no demo. Walked: the workout builds 9 rows and its clock plan in he/en/ar.

## Replaced demos (same x, EX_DEMO 1 -> 2: the app asks for `?v=2`, so a phone that cached the old file fetches the new)
| x68 | גוד מורנינג · Good Morning | EX_GUIDE re-measured on the new frames |
| x370 | מעבר מפלאנק לפלאנק צידי · Side Plank Transition | no guide. Its steps say a HIGH plank; the new demo returns to a FOREARM plank - open with Asaf |
| x56 | חתירה ברצועות · TRX Row | no guide |
cmp5 click 21:05:18Z. x186 kept. x344 waits for Asaf (the new demo is on a bench, the old on a box).

## Data that comes with them
data/exercises.json, exercises-core.json, exsteps/*.json (11 languages), and the secondary muscles of x486-x488 corrected to
their tags. Remember the standing note: after a --go, restore whatever stable exercises/workouts were held back (dev-ahead-of-stable).

## Not for the app yet
exercise-sheets/patterns.json - the movement pattern of every exercise, waiting for the app's field (Asaf passes that change to you).
