/* Builds data/exercises.json - the exercise list the workout screen picks from.
 *
 *   node tools/build-exercises.mjs
 *
 * Why this is written rather than fetched. tools/fetch-exercises.mjs pulls
 * wger's open database, which is the right thing to reach for: free, CC-BY-SA,
 * commercial use allowed, and every exercise carries the muscle it works and
 * the equipment it needs - the structure Hevy organises its library by and
 * that we had no way to do at all.
 *
 * But 22 of its 871 exercises have a Hebrew name, and the list is thick with
 * near-duplicates and junk: "3008 Abdominal Crunch", "Bench Dips On Floor HD",
 * "Bizeps Curls Trifecta", a few entries in Spanish. Dropping 716 of those
 * into a Hebrew app is worse than having no library, because the cost of a
 * library is the scrolling and the benefit is only in the entries you would
 * actually pick.
 *
 * So the taxonomy is wger's - the muscle names, the equipment names, the way
 * an exercise is described - and the list is written: the movements a person
 * doing this actually does, in the words they use for them. לחיצת חזה, not a
 * translation of "bench press". Where wger has the same movement its English
 * name is kept alongside, because half the gym says it in English anyway and
 * it makes the thing searchable both ways.
 *
 * ── The fifth field, and why the library felt empty ──
 *
 * It was reported that the lat pulldown was missing. It was not: it has been
 * in the list from the start, as `פולי עליון`, filed under `גב רחב`. What was
 * missing was any way to reach it. The search matched two strings - the Hebrew
 * name and the English one - as plain substrings, and an Israeli gym does not
 * speak either of them consistently. Measured against the old list:
 *
 *     פול דאון   nothing        סקווט      nothing
 *     פולדאון    nothing        בנץ פרס    nothing
 *     לט פולדאון nothing        לג פרס     nothing
 *     קרל        nothing        ביצפס      nothing
 *
 * So every entry may carry `aka`: the other words people say for it -
 * transliterations, common misspellings, the English said in Hebrew letters,
 * the machine's brand-name. Searched, never displayed, which is the same
 * contract the food table's `aka` already has.
 *
 * That is worth more than the size of the list, and it is why it comes first
 * here. The list did also grow: a gym has a Smith machine, an EZ bar, a
 * pec deck AND a converging press, three ways to hold a pulldown and four
 * angles on a curl, and a library that stops at one of each sends people to
 * type a name by hand.
 */
import fs from 'fs';
import {HOWTO} from './exercise-howto.mjs';
/* One file per language, keyed by the same Hebrew name. Adding a language
   is a new file and one line here, and touches nothing that exists. */
import {EN} from './exercise-howto-en.mjs';
const HOWTO_L={en:EN};
import {NAMES} from './exercise-names.mjs';
import {FAMILIES,FAMILY_LANGS,familyIds,eqtOf,levelOf,EQT,LV,STRETCH_FAMILIES} from './exercise-families-data.mjs';

const M={
  /* Asaf's names (11 Nov): the back is named by what each part of it is -
     the rows train the rhomboids and the middle of the trapezius, the
     pulldowns the lats, the shrugs its upper part - and the erectors are
     what a back extension works, which "the lower back" only pointed at. */
  chest:'חזה', back:'מעוינים וטרפז אמצעי', lats:'רחב גבי', traps:'טרפז עליון', shoulders:'כתפיים',
  biceps:'יד קדמית', triceps:'יד אחורית', forearm:'אמה',
  quads:'ארבע ראשי', hams:'ירך אחורית', glutes:'ישבן', calves:'שוקיים',
  /* The adductor and abductor machines stand in every gym and belong to
     neither the quadriceps nor the glutes. wger separates them and so does
     Garmin; filing the abduction machine under `ישבן` was the one placement
     in the old list that was simply wrong. */
  adduct:'מקרבים', abduct:'מרחיקים',
  abs:'בטן', obliques:'אלכסונים', lower:'זוקפי גב', cardio:'אירובי'
};
const Q={
  bar:'מוט', db:'משקולות יד', kb:'קטלבל', cable:'פולי', machine:'מכונה',
  bw:'משקל גוף', bench:'ספסל', bar_pull:'מתח', band:'גומייה', ball:'כדור פיזיו',
  mat:'מזרן', card:'מכשיר אירובי',
  /* Added with the list. A Smith machine is not a barbell and an EZ bar is not
     a straight one - filtering by equipment is only useful if it matches what
     is actually standing in the room. */
  smith:'סמית׳', ez:'מוט EZ', trap:'מוט טרפז', plate:'פלטה',
  trx:'רצועות TRX', box:'מדרגה', sled:'מזחלת', rope:'חבל קרב', medball:'כדור כוח',
  bosu:'BOSU',   /* 15 Dec: the half ball of the vJCex3OdKtE class */
  raised:'משטח מוגבה',   /* 28 Dec: a box or a bench to lean on; the library already had it */
  miniband:'מיני-בנד'   /* 17 Dec: L-l100-w1 21; the app already draws and translates it */
};

/* name, primary muscle, equipment, English name, and the other words for it.
   Ordered within each group from the movement most people build a session
   around to the ones that finish it off. */
const RAW=[
// ── חזה ──
['לחיצת חזה במוט',M.chest,[Q.bar,Q.bench],'Barbell Bench Press',['בנץ','בנץ פרס','בנצ׳','לחיצת חזה','חזה מוט']],
['לחיצת חזה במשקולות',M.chest,[Q.db,Q.bench],'Dumbbell Bench Press',['בנץ משקולות','דמבל פרס']],
['לחיצת חזה בשיפוע חיובי',M.chest,[Q.bar,Q.bench],'Incline Bench Press',['אינקליין','שיפוע חיובי']],
['לחיצת חזה בשיפוע חיובי במשקולות',M.chest,[Q.db,Q.bench],'Incline Dumbbell Press',['אינקליין משקולות']],
['לחיצת חזה בשיפוע שלילי',M.chest,[Q.bar,Q.bench],'Decline Bench Press',['דקליין']],
['לחיצת חזה בשיפוע שלילי במשקולות',M.chest,[Q.db,Q.bench],'Decline Dumbbell Press',['דקליין משקולות']],
['לחיצת חזה במכונה',M.chest,[Q.machine],'Chest Press Machine',['צ׳סט פרס','מכונת חזה']],
['לחיצת חזה בשיפוע במכונה',M.chest,[Q.machine],'Incline Chest Press Machine',['אינקליין מכונה']],
['לחיצת חזה בסמית׳',M.chest,[Q.smith,Q.bench],'Smith Machine Bench Press',['סמית','smith']],
['לחיצת חזה על הרצפה',M.chest,[Q.bar],'Floor Press',['פלור פרס']],
['לחיצת חזה על הרצפה במשקולות',M.chest,[Q.db],'Dumbbell Floor Press',[]],
['פרפר במשקולות',M.chest,[Q.db,Q.bench],'Dumbbell Fly',['פליי','פלייז']],
['פרפר בשיפוע במשקולות',M.chest,[Q.db,Q.bench],'Incline Dumbbell Fly',[]],
['פרפר בפולי',M.chest,[Q.cable],'Cable Crossover',['קרוסאובר','קייבל פליי']],
['פרפר בפולי מלמטה למעלה',M.chest,[Q.cable],'Low to High Cable Fly',[]],
['פרפר בפולי מלמעלה למטה',M.chest,[Q.cable],'High to Low Cable Fly',[]],
['פרפר במכונה',M.chest,[Q.machine],'Pec Deck',['פק דק','פקדק']],
['שכיבות סמיכה',M.chest,[Q.bw],'Push Ups',['פושאפ','פוש אפ','שכיבות שמיכה']],
['שכיבות סמיכה בשיפוע',M.chest,[Q.bw],'Incline Push Ups',[]],
['שכיבות סמיכה בשיפוע שלילי',M.chest,[Q.bw],'Decline Push Ups',[]],
['שכיבות סמיכה רחבות',M.chest,[Q.bw],'Wide Push Ups',[]],
['מקבילים',M.chest,[Q.bw],'Dips',['דיפס','דיפ']],
['מקבילים במשקל',M.chest,[Q.bw,Q.plate],'Weighted Dips',[]],
['פולאובר',M.chest,[Q.db,Q.bench],'Dumbbell Pullover',['פול אובר']],
['לחיצת לנדמיין',M.shoulders,[Q.bar],'Landmine Press',['לנדמיין']],
['לחיצת פלטה',M.chest,[Q.plate],'Svend Press',[]],
// ── גב רחב ──
['מתח',M.lats,[Q.bar_pull],'Pull Ups',['פולאפ','פול אפ','משיכות']],
['מתח אחיזה תחתונה',M.lats,[Q.bar_pull],'Chin Ups',['צ׳ין אפ','צין אפ']],
['מתח אחיזה רחבה',M.lats,[Q.bar_pull],'Wide Grip Pull Ups',[]],
['מתח אחיזה ניטרלית',M.lats,[Q.bar_pull],'Neutral Grip Pull Ups',[]],
['מתח במשקל',M.lats,[Q.bar_pull,Q.plate],'Weighted Pull Ups',[]],
['מתח בסיוע גומייה',M.lats,[Q.bar_pull,Q.band],'Assisted Pull Ups',[]],
['מתח במכונת סיוע',M.lats,[Q.machine],'Assisted Pull Up Machine',[]],
['פולי עליון',M.lats,[Q.cable],'Lat Pulldown',['פול דאון','פולדאון','לט פולדאון','לאט פולדאון','משיכת פולי עליון','פולי גב']],
['פולי עליון אחיזה צרה',M.lats,[Q.cable],'Close Grip Pulldown',['פולדאון צר']],
['פולי עליון אחיזה רחבה',M.lats,[Q.cable],'Wide Grip Lat Pulldown',['פולדאון רחב']],
['פולי עליון אחיזה תחתונה',M.lats,[Q.cable],'Reverse Grip Pulldown',['פולדאון סופינציה']],
['פולי עליון ביד אחת',M.lats,[Q.cable],'Single Arm Lat Pulldown',[]],
['משיכת פולי בזרוע ישרה',M.lats,[Q.cable],'Straight Arm Pulldown',['סטרייט ארם']],
['משיכת גב במכונה',M.lats,[Q.cable],'Lat Pulldown Machine',[]],
// ── גב ──
['חתירה במוט',M.back,[Q.bar],'Barbell Row',['בנט אובר','חתירת מוט']],
['חתירה במוט אחיזה תחתונה',M.back,[Q.bar],'Reverse Grip Barbell Row',[]],
['חתירת פנדליי',M.back,[Q.bar],'Pendlay Row',['פנדליי']],
['חתירה במשקולת יד',M.back,[Q.db,Q.bench],'Dumbbell Row',['חתירת משקולת','one arm row']],
['חתירה בשתי משקולות',M.back,[Q.db],'Two Arm Dumbbell Row',[]],
['חתירה בתמיכת חזה',M.back,[Q.machine],'Chest Supported Row',[]],
['חתירת סיל',M.back,[Q.db,Q.bench],'Seal Row',['סיל רואו','seal row']],
['חתירה בפולי בישיבה',M.back,[Q.cable],'Seated Cable Row',['חתירת פולי','קייבל רואו']],
['חתירה בפולי ביד אחת',M.back,[Q.cable],'Single Arm Cable Row',[]],
['חתירה בפולי אחיזה רחבה',M.back,[Q.cable],'Wide Grip Cable Row',[]],
['חתירה במכונה',M.back,[Q.machine],'Machine Row',[]],
['חתירה גבוהה במכונה',M.back,[Q.machine],'Machine High Row',[]],
['חתירת T',M.back,[Q.bar],'T-Bar Row',['טי בר','t bar']],
['חתירת לנדמיין',M.back,[Q.bar],'Landmine Row',['מדואוס','meadows row']],
['חתירה הפוכה',M.back,[Q.bw],'Inverted Row',['חתירה אוסטרלית']],
['חתירה ברצועות',M.back,[Q.trx],'TRX Row',[]],
['דדליפט',M.back,[Q.bar],'Deadlift',['דד ליפט','הרמת מת','deadlift']],
['דדליפט במוט טרפז',M.back,[Q.trap],'Trap Bar Deadlift',['הקס בר','hex bar']],
['ראק פול',M.back,[Q.bar],'Rack Pull',['רק פול']],
// ── טרפז ──
['משיכת כתפיים במשקולות',M.traps,[Q.db],'Dumbbell Shrugs',['שראגס','שראג','משיכת כתפיים','שרוגים']],
['משיכת כתפיים במוט',M.traps,[Q.bar],'Barbell Shrugs',[]],
['משיכת כתפיים בפולי',M.traps,[Q.cable],'Cable Shrugs',[]],
['משיכת כתפיים במכונה',M.traps,[Q.smith],'Smith Machine Shrugs',[]],
['הרמת Y',M.traps,[Q.cable],'Y Raise',['ווי רייז']],
// ── גב תחתון ──
['הרמת גב',M.lower,[Q.bw],'Hyperextension',['היפרקסטנשן','אקסטנשן גב']],
['הרמת גב במשקל',M.lower,[Q.plate],'Weighted Hyperextension',[]],
['הרמת גב 45 מעלות',M.lower,[Q.machine],'45 Degree Back Extension',[]],
['גוד מורנינג',M.lower,[Q.bar],'Good Morning',['גוד מורנינגס']],
['סופרמן',M.lower,[Q.mat],'Superman',[]],
['בירד דוג',M.lower,[Q.mat],'Bird Dog',[]],
// ── כתפיים ──
['לחיצת כתפיים במוט',M.shoulders,[Q.bar],'Overhead Press',['או אייץ פי','ohp','לחיצה צבאית','מיליטרי פרס']],
['לחיצת כתפיים במשקולות',M.shoulders,[Q.db,Q.bench],'Dumbbell Shoulder Press',['שולדר פרס']],
['לחיצת כתפיים בישיבה',M.shoulders,[Q.db,Q.bench],'Seated Dumbbell Press',[]],
['לחיצת כתפיים במכונה',M.shoulders,[Q.machine],'Machine Shoulder Press',[]],
['לחיצת כתפיים בסמית׳',M.shoulders,[Q.smith,Q.bench],'Smith Machine Shoulder Press',[]],
['לחיצת ארנולד',M.shoulders,[Q.db,Q.bench],'Arnold Press',['ארנולד']],
['פוש פרס',M.shoulders,[Q.bar],'Push Press',[]],
['הרחקת כתף',M.shoulders,[Q.db],'Lateral Raise',['לטרל רייז','הרמות צד','פרפר צד','כתף צדדית','דלתא אמצעית']],
['הרחקת כתף בפולי',M.shoulders,[Q.cable],'Cable Lateral Raise',[]],
['הרחקת כתף במכונה',M.shoulders,[Q.machine],'Machine Lateral Raise',[]],
['הרחקת כתף בהטיה',M.shoulders,[Q.cable],'Leaning Cable Lateral Raise',[]],
['הרמה קדמית',M.shoulders,[Q.db],'Front Raise',['פרונט רייז','הרמה מלפנים']],
['הרמה קדמית בפלטה',M.shoulders,[Q.plate],'Plate Front Raise',[]],
['הרמה קדמית בפולי',M.shoulders,[Q.cable],'Cable Front Raise',[]],
['פרפר הפוך',M.shoulders,[Q.db],'Rear Delt Fly',['ריר דלט','פרפר אחורי','כתף אחורית','דלתא אחורית']],
['פרפר הפוך במכונה',M.shoulders,[Q.machine],'Reverse Pec Deck',[]],
['פרפר הפוך בפולי',M.shoulders,[Q.cable],'Cable Rear Delt Fly',[]],
['פייס פול',M.shoulders,[Q.cable],'Face Pull',['פייספול']],
['חתירה אנכית',M.shoulders,[Q.bar],'Upright Row',['אפרייט רואו']],
['חתירה אנכית בפולי',M.shoulders,[Q.cable],'Cable Upright Row',[]],
['פתיחת גומייה',M.shoulders,[Q.band],'Band Pull Apart',['פול אפארט']],
['סיבוב חיצוני של הכתף',M.shoulders,[Q.band],'Shoulder External Rotation',['רוטטור']],
['לחיצת כתפיים בעמידת ידיים',M.shoulders,[Q.bw],'Handstand Push Up',['הנדסטנד']],
// ── יד קדמית ──
['כפיפת מרפק במוט',M.biceps,[Q.bar],'Barbell Curl',['קרל','ביצפס','בייספס','כפיפת מרפקים']],
['כפיפת מרפק במוט EZ',M.biceps,[Q.ez],'EZ Bar Curl',['אי זי','ez curl']],
['כפיפת מרפק במשקולות',M.biceps,[Q.db],'Dumbbell Curl',['קרל משקולות']],
['כפיפת פטיש',M.biceps,[Q.db],'Hammer Curl',['האמר קרל','פטיש']],
['כפיפת פטיש בחבל',M.biceps,[Q.cable],'Rope Hammer Curl',[]],
['כפיפה בסקוט',M.biceps,[Q.ez,Q.bench],'Preacher Curl',['פריצ׳ר','סקוט','preacher']],
['כפיפת מרפק בפולי',M.biceps,[Q.cable],'Cable Curl',[]],
['כפיפת מרפק בפולי מאחור',M.biceps,[Q.cable],'Bayesian Curl',[]],
['כפיפת ריכוז',M.biceps,[Q.db,Q.bench],'Concentration Curl',[]],
['כפיפת מרפק בשיפוע',M.biceps,[Q.db,Q.bench],'Incline Curl',[]],
['כפיפת עכביש',M.biceps,[Q.ez,Q.bench],'Spider Curl',['ספיידר קרל']],
['כפיפת מרפק הפוכה',M.biceps,[Q.bar],'Reverse Curl',[]],
['כפיפת זוטמן',M.biceps,[Q.db],'Zottman Curl',[]],
['כפיפת מרפק במכונה',M.biceps,[Q.machine],'Machine Curl',[]],
// ── יד אחורית ──
['פשיטת מרפק בפולי',M.triceps,[Q.cable],'Tricep Pushdown',['פושדאון','טרייספס','טרייסיפס','פוש דאון']],
['פשיטת מרפק בחבל',M.triceps,[Q.cable],'Rope Pushdown',['חבל טרייספס']],
['פשיטת מרפק בפולי ביד אחת',M.triceps,[Q.cable],'Single Arm Pushdown',[]],
['פשיטת מרפק בפולי אחיזה תחתונה',M.triceps,[Q.cable],'Reverse Grip Pushdown',[]],
['סקאל קראשר',M.triceps,[Q.ez,Q.bench],'Skull Crushers',['סקול קראשר','skullcrusher']],
['סקאל קראשר במשקולות',M.triceps,[Q.db,Q.bench],'Dumbbell Skull Crusher',[]],
['פשיטת מרפק מעל הראש',M.triceps,[Q.db,Q.bench],'Overhead Tricep Extension',[]],
['פשיטת מרפק מעל הראש בחבל',M.triceps,[Q.cable],'Overhead Rope Extension',[]],
['לחיצת חזה אחיזה צרה',M.triceps,[Q.bar,Q.bench],'Close Grip Bench Press',['קלוז גריפ']],
['מקבילים לטרייספס',M.triceps,[Q.bw],'Tricep Dips',[]],
['מקבילים על ספסל',M.triceps,[Q.bench],'Bench Dips',[]],
['בעיטת טרייספס',M.triceps,[Q.db,Q.bench],'Tricep Kickback',['קיקבק']],
['בעיטת טרייספס בפולי',M.triceps,[Q.cable],'Cable Kickback',[]],
['שכיבות סמיכה יהלום',M.triceps,[Q.bw],'Diamond Push Ups',['יהלום']],
['פשיטת מרפק במכונה',M.triceps,[Q.machine],'Machine Tricep Extension',[]],
// ── אמה ──
['כפיפת שורש כף יד',M.forearm,[Q.bar,Q.bench],'Wrist Curl',[]],
['פשיטת שורש כף יד',M.forearm,[Q.bar,Q.bench],'Reverse Wrist Curl',[]],
['גלגלת אמות',M.forearm,[Q.plate],'Wrist Roller',[]],
['אחיזת חוואי',M.forearm,[Q.kb],'Farmers Carry',['פארמר','הליכת חוואי']],
['תלייה על המוט',M.forearm,[Q.bar_pull],'Dead Hang',[]],
// ── ארבע ראשי ──
['סקוואט',M.quads,[Q.bar],'Barbell Squat',['סקווט','סקאוט','squat']],
['סקוואט קדמי',M.quads,[Q.bar],'Front Squat',['פרונט סקוואט']],
['סקוואט גובלט',M.quads,[Q.db,Q.kb],'Goblet Squat',['גובלט','גובלט קטלבל']],
['סקוואט משקל גוף',M.quads,[Q.bw],'Bodyweight Squat',[]],
['סקוואט בסמית׳',M.quads,[Q.smith],'Smith Machine Squat',[]],
['סקוואט לקופסה',M.quads,[Q.bar,Q.box],'Box Squat',[]],
['סקוואט עם עצירה',M.quads,[Q.bar],'Pause Squat',[]],
['לחיצת רגליים',M.quads,[Q.machine],'Leg Press',['לג פרס','leg press','מכונת רגליים']],
['לחיצת רגליים ברגל אחת',M.quads,[Q.machine],'Single Leg Press',[]],
['האק סקוואט',M.quads,[Q.machine],'Hack Squat',['האק']],
['סקוואט מטוטלת',M.quads,[Q.machine],'Pendulum Squat',[]],
['סקוואט בחגורה',M.quads,[Q.machine],'Belt Squat',[]],
['פשיטת ברך',M.quads,[Q.machine],'Leg Extension',['לג אקסטנשן','אקסטנשן']],
['לאנג׳',M.quads,[Q.db],'Lunges',['לאנג','מספריים','לונג׳','לאנץ','לאנץ׳','מכרע','מכרעים','lunge']],
['לאנג׳ בהליכה',M.quads,[Q.db],'Walking Lunges',[]],
['לאנג׳ לאחור',M.quads,[Q.db],'Reverse Lunge',[]],
['סקוואט בולגרי',M.quads,[Q.db,Q.bench],'Bulgarian Split Squat',['בולגרי','ספליט סקוואט','לאנג׳ בולגרי','לאנץ בולגרי','לאנץ׳ בולגרי','מכרע בולגרי']],
['עליות מדרגה',M.quads,[Q.db,Q.box],'Step Ups',['סטפ אפ']],
['ירידות מדרגה',M.quads,[Q.box],'Step Downs',[]],
['סקוואט סיסי',M.quads,[Q.bw],'Sissy Squat',[]],
['ישיבת קיר',M.quads,[Q.bw],'Wall Sit',[]],
// ── ירך אחורית ──
['דדליפט רומני',M.hams,[Q.bar],'Romanian Deadlift',['רומני','rdl']],
['דדליפט רומני במשקולות',M.hams,[Q.db],'Dumbbell Romanian Deadlift',[]],
['דדליפט רגל ישרה',M.hams,[Q.bar],'Stiff Leg Deadlift',['דדליפט ישר','סטיף לג']],
['דדליפט על רגל אחת',M.hams,[Q.db],'Single Leg Romanian Deadlift',[]],
['כפיפת ברך בשכיבה',M.hams,[Q.machine],'Lying Leg Curl',['לג קרל','כפיפת רגליים']],
['כפיפת ברך בישיבה',M.hams,[Q.machine],'Seated Leg Curl',[]],
['כפיפת ברך בעמידה',M.hams,[Q.machine],'Standing Leg Curl',[]],
['כפיפה נורדית',M.hams,[Q.bw],'Nordic Curl',['נורדיק']],
['הרמת ירך אחורית',M.hams,[Q.machine],'Glute Ham Raise',['ghr']],
['משיכה בין הרגליים',M.glutes,[Q.cable],'Cable Pull Through',['פול ת׳רו']],
// ── ישבן ──
['היפ ת׳ראסט',M.glutes,[Q.bar,Q.bench],'Hip Thrust',['היפ תראסט','hip thrust','דחיקת אגן','היפ טראסט']],
['היפ ת׳ראסט במכונה',M.glutes,[Q.machine],'Machine Hip Thrust',[]],
['היפ ת׳ראסט ברגל אחת',M.glutes,[Q.bw,Q.band],'Single Leg Hip Thrust',[]],
['גשר ישבן',M.glutes,[Q.bw],'Glute Bridge',['ברידג׳']],
['דדליפט סומו',M.glutes,[Q.bar],'Sumo Deadlift',['סומו']],
['סקוואט סומו',M.glutes,[Q.db],'Sumo Squat',[]],
['בעיטת ישבן בפולי',M.glutes,[Q.cable],'Cable Glute Kickback',[]],
['בעיטת ישבן במכונה',M.glutes,[Q.machine],'Machine Glute Kickback',[]],
['סווינג קטלבל',M.glutes,[Q.kb],'Kettlebell Swing',['סווינג','swing']],
['הליכה צידית בגומייה',M.glutes,[Q.band],'Banded Lateral Walk',[]],
['צדפה',M.glutes,[Q.band],'Clamshell',[]],
// ── מקרבים ומרחיקים ──
['קירוב ירך במכונה',M.adduct,[Q.machine],'Hip Adduction Machine',['מקרבים','אדוקטור']],
['קירוב ירך בפולי',M.adduct,[Q.cable],'Cable Hip Adduction',[]],
['פלאנק קופנהגן',M.adduct,[Q.bench],'Copenhagen Plank',[]],
['סקוואט קוזאק',M.adduct,[Q.bw],'Cossack Squat',['קוזאק']],
['הרחקת ירך במכונה',M.abduct,[Q.machine],'Hip Abduction Machine',['מרחיקים','אבדוקטור']],
['הרחקת ירך בפולי',M.abduct,[Q.cable],'Cable Hip Abduction',[]],
// ── תאומים ──
['הרמת עקבים בעמידה',M.calves,[Q.db,Q.box],'Standing Calf Raise',['תאומים','קאף רייז']],
['הרמת עקבים בישיבה',M.calves,[Q.db,Q.bench,Q.box],'Seated Calf Raise',[]],
['הרמת עקבים בלחיצת רגליים',M.calves,[Q.machine],'Leg Press Calf Raise',[]],
['הרמת עקבים ברגל אחת',M.calves,[Q.box],'Single Leg Calf Raise',[]],
['הרמת עקבים בסמית׳',M.calves,[Q.smith],'Smith Machine Calf Raise',[]],
['הרמת קדמת השוק',M.calves,[Q.bw],'Tibialis Raise',[]],
// ── בטן ──
['כפיפות בטן',M.abs,[Q.mat],'Crunches',['קראנץ','בטן','כפיפות']],
['כפיפות בטן בפולי',M.abs,[Q.cable],'Cable Crunch',[]],
['כפיפות בטן במכונה',M.abs,[Q.machine],'Machine Crunch',[]],
['כפיפות בטן הפוכות',M.abs,[Q.mat],'Reverse Crunch',[]],
['סיטאפ',M.abs,[Q.mat],'Sit Ups',['סיט אפ','בטן מלאה']],
['סיטאפ בשיפוע שלילי',M.abs,[Q.bench],'Decline Sit Ups',[]],
['הרמת רגליים בתלייה',M.abs,[Q.bar_pull],'Hanging Leg Raise',['הרמות רגליים']],
['הרמת ברכיים בתלייה',M.abs,[Q.bar_pull],'Hanging Knee Raise',[]],
['הרמת רגליים בשכיבה',M.abs,[Q.mat],'Lying Leg Raise',[]],
['רגליים למוט',M.abs,[Q.bar_pull],'Toes to Bar',['טוז טו בר']],
['פלאנק',M.abs,[Q.mat],'Plank',['פלנק','קרש']],
['פלאנק עם משקל',M.abs,[Q.plate],'Weighted Plank',[]],
['גלגל בטן',M.abs,[Q.mat],'Ab Wheel',['אב וויל','גלגל']],
['טיפוס הרים',M.abs,[Q.bw],'Mountain Climbers',[]],
['הולו הולד',M.abs,[Q.mat],'Hollow Hold',[]],
['דד באג',M.abs,[Q.mat],'Dead Bug',[]],
['וי אפ',M.abs,[Q.mat],'V Up',[]],
['בעיטות רפרוף',M.abs,[Q.mat],'Flutter Kicks',[]],
['ווקאום',M.abs,[Q.bw],'Stomach Vacuum',[]],
['טורקיש גט אפ',M.abs,[Q.kb],'Turkish Get Up',['טורקיש']],
// ── אלכסונים ──
['פלאנק צידי',M.obliques,[Q.mat],'Side Plank',[]],
['טוויסט רוסי',M.obliques,[Q.mat],'Russian Twist',['טוויסט']],
['כפיפות אופניים',M.obliques,[Q.mat],'Bicycle Crunch',['אופניים בשכיבה']],
['כפיפה צידית',M.obliques,[Q.db],'Dumbbell Side Bend',[]],
['לחיצת פאלוף',M.obliques,[Q.cable],'Pallof Press',['פאלוף']],
['חיתוך עצים בפולי',M.obliques,[Q.cable],'Cable Woodchopper',['וודצ׳ופר']],
['סיבוב לנדמיין',M.obliques,[Q.bar],'Landmine Twist',[]],
['נשיאת מזוודה',M.obliques,[Q.db],'Suitcase Carry',[]],
// ── אירובי ──
['ריצה',M.cardio,[Q.bw],'Running',['ריצת כביש']],
['הליכון',M.cardio,[Q.card],'Treadmill',['טרדמיל']],
['הליכה בשיפוע',M.cardio,[Q.card],'Incline Walk',['הליכה']],
['אופני כושר',M.cardio,[Q.card],'Stationary Bike',['אופניים','ספינינג']],
['אופני התנגדות',M.cardio,[Q.card],'Assault Bike',['אסולט']],
['אליפטיקל',M.cardio,[Q.card],'Elliptical',[]],
['מכונת חתירה',M.cardio,[Q.card],'Rowing Machine',['רואינג','ארגומטר']],
['סקי ארג',M.cardio,[Q.card],'Ski Erg',[]],
['סטפר',M.cardio,[Q.card],'Stair Climber',['מדרגות']],
['קפיצה בחבל',M.cardio,[Q.bw],'Jump Rope',['חבל קפיצה']],
['ברפי',M.cardio,[Q.bw],'Burpees',['ברפיז']],
['קפיצה לקופסה',M.cardio,[Q.box],'Box Jumps',['בוקס ג׳אמפ']],
['דחיפת מזחלת',M.cardio,[Q.sled],'Sled Push',['פרולר','מזחלת']],
['חבלי קרב',M.cardio,[Q.rope],'Battle Ropes',['חבלים']],
['שחייה',M.cardio,[Q.bw],'Swimming',['בריכה']],
// ── מורכבים ──
['קלין אנד פרס',M.shoulders,[Q.bar],'Clean and Press',['קלין']],
['פאוור קלין',M.glutes,[Q.bar],'Power Clean',[]],
['ת׳ראסטר',M.shoulders,[Q.bar],'Thruster',['תראסטר']],
['סנאץ׳',M.shoulders,[Q.bar],'Snatch',['סנאצ']],
/* ── added after the list was first built; see the note on r[1] above ── */
['לאנג׳ במשקל גוף',[M.quads,M.glutes],[Q.bw],'Bodyweight Lunge',['לאנג בלי משקל','מספריים משקל גוף']],
['לאנג׳ בסמית׳',[M.quads,M.glutes],[Q.smith],'Smith Machine Lunge',['לאנג בסמית','מספריים בסמית׳']],
['לאנג׳ במוט',[M.quads,M.glutes],[Q.bar],'Barbell Lunge',['לאנג במוט','מספריים במוט']],
['כפיפת מרפק בגומייה',M.biceps,[Q.band],'Resistance Band Curl',['כפיפת יד בגומייה','ביצפס בגומייה']],
['משיכת כתפיים בגומייה',M.traps,[Q.band],'Resistance Band Shrug',['שראגים בגומייה','טרפז בגומייה']],
['הרחקת ירך בשכיבה על הצד',[M.abduct,M.glutes],[Q.bw,Q.mat],'Side-Lying Hip Abduction',['הרמת רגל בשכיבה על הצד','מרחיקים במזרן']],
['הרחקת ירך בגומייה',[M.abduct,M.glutes],[Q.band],'Banded Hip Abduction',['פתיחת רגליים בגומייה','מרחיקים בגומייה']],
/* 6 Nov, Asaf: added for its exercise animation. Appended, never inserted - the id is the row's place. */
['לחיצה צמודה בשיפוע במשקולות',[M.chest,M.triceps],[Q.db,Q.bench],'Close-Grip Incline Dumbbell Press',['סקוויז פרס בשיפוע','לחיצה צמודה במשקולות','לחיצת משקולות צמודות']],
['לחיצת חזה בשיפוע בסמית׳',M.chest,[Q.smith,Q.bench],'Smith Machine Incline Bench Press',['אינקליין בסמית','לחיצת חזה עליון בסמית׳','לחיצה בשיפוע בסמית']],
['כפיפות בטן עם משקולת',M.abs,[Q.db,Q.mat],'Dumbbell Reach Crunch',['קראנץ עם משקולת','כפיפות בטן עם משקל','קראנץ לתקרה']],
['גשר ישבן עם משקולת',[M.glutes,M.hams],[Q.db,Q.mat],'Dumbbell Glute Bridge',['גלוט ברידג׳ עם משקולת','גשר עם משקל','הרמת אגן עם משקולת']],
['היפ ת׳ראסט ברגל אחת עם משקולת',[M.glutes,M.hams],[Q.db,Q.bench],'Single-Leg Dumbbell Hip Thrust',['היפ תראסט רגל אחת עם משקל','גשר על ספסל ברגל אחת']],
['שכיבות סמיכה על הברכיים',M.chest,[Q.bw,Q.mat],'Knee Push Ups',['שכיבות סמיכה מהברכיים','פושאפ על הברכיים','שכיבות סמיכה מקלות']],
['שכיבות סמיכה מול הקיר',M.chest,[Q.bw],'Wall Push Ups',['שכיבות סמיכה על הקיר','פושאפ קיר','שכיבות סמיכה בעמידה']],
['שכיבות סמיכה פייק',[M.shoulders,M.triceps],[Q.bw],'Pike Push Ups',['פייק פושאפ','שכיבות סמיכה בפייק','שכיבות סמיכה בצורת V']],
['פשיטת מרפק מעל הראש בפולי תחתון',M.triceps,[Q.cable],'Low Cable Overhead Tricep Extension',['פשיטת מרפק בפולי מאחורי הראש','פשיטת מרפק עומד מגב לפולי','פרנץ׳ פרס בפולי']],
['כפיפת מרפק בפולי על ספסל משופע',M.biceps,[Q.cable,Q.bench],'Incline Bench Cable Curl',['כפיפת מרפק בשכיבה על ספסל משופע בפולי','כפיפת יד קדמית בפולי על ספסל','כפיפה בפולי בשיפוע']],
['כפיפת ברך בשכיבה עם משקולת',M.hams,[Q.db,Q.bench],'Dumbbell Lying Leg Curl',['לג קרל עם משקולת','כפיפת ברכיים עם משקולת יד','כפיפת ברך על ספסל']],
['קירוב ברכיים לחזה בשכיבה',M.abs,[Q.mat],'Lying Knee Tucks',['ברכיים לחזה בשכיבה','ני טאק בשכיבה','קיפול רגליים בשכיבה']],
['שכיבות סמיכה על כדור כוח',M.chest,[Q.bw,Q.medball],'Medicine Ball Push Ups',['שכיבות סמיכה על כדור','שכיבות סמיכה כדור מדיסין','שכיבות סמיכה צרות על כדור']],
['פשיטת מרפק מעל הראש במוט EZ בישיבה',M.triceps,[Q.ez,Q.bench],'Seated EZ-Bar Overhead Tricep Extension',['פרנץ׳ פרס בישיבה','פשיטת מרפק מאחורי הראש במוט','טרייספס מעל הראש במוט EZ']],
['פרנץ׳ פרס בשכיבה במוט',M.triceps,[Q.bar,Q.bench],'Lying Barbell French Press',['פרנץ׳ פרס','פשיטת מרפק בשכיבה במוט','פשיטת מרפק מאחורי הראש בשכיבה']],
['היפ ת׳ראסט בסמית׳',[M.glutes,M.hams],[Q.smith,Q.bench],'Smith Machine Hip Thrust',['היפ תראסט בסמית','גשר ישבן בסמית׳','הרמת אגן בסמית׳']],
['נגיעה בבהונות עם פלטה',M.abs,[Q.plate,Q.mat],'Plate Toe Touch',['נגיעה בבהונות','טו טאץ׳ עם פלטה','כפיפות בטן עם רגליים למעלה']],
['כפיפה צידית על ספסל 45°',M.obliques,[Q.bench],'45 Degree Bench Side Bend',['כפיפה לצד על ספסל היפראקסטנשן','כפיפה צידית בשיפוע','אלכסונים על ספסל 45']],
['קירוב ברכיים לחזה בישיבה על ספסל',M.abs,[Q.bench],'Seated Bench Knee Tucks',['ני טאק בישיבה','קירוב ברכיים על ספסל','סגירת ברכיים בישיבה']],
['ירידות אגן בפלאנק צידי',M.obliques,[Q.bw],'Side Plank Hip Dips',['היפ דיפס','פלאנק צידי עם הורדת אגן','פלאנק צד דינמי']],
['חתירה במשקולות בשכיבה על ספסל משופע',M.back,[Q.db,Q.bench],'Chest Supported Dumbbell Row',['חתירה על ספסל משופע','חתירה בשכיבה על הבטן']],
['חתירה ביד אחת בגומייה בישיבה',M.back,[Q.band],'Band Seated One Arm Row',['חתירה בגומייה ביד אחת','חתירה בגומייה על הרצפה']],
['חתירה בפולי תחתון בהטיה',M.back,[Q.cable],'Cable Bent Over Row',['חתירה בפולי בעמידה','בנט אובר בפולי']],
['גוד מורנינג בישיבה',M.lower,[Q.bar,Q.bench],'Seated Good Morning',['גוד מורנינג על ספסל']],
['הרמת רגל בפלאנק צידי על הברכיים',[M.obliques,M.abduct],[Q.bw],'Side Plank Bent Leg Lift',['פלאנק צידי על הברכיים עם הרמת רגל','הרמת ברך בפלאנק צידי']],
['חתירה במוט בתמיכת חזה',M.back,[Q.bar,Q.bench],'Chest Supported Barbell Row',['חתירת מוט על ספסל משופע','חתירה במוט בשכיבה על הבטן']],
['חתירה רחבה במשקולות בתמיכת חזה',M.back,[Q.db,Q.bench],'Chest Supported Wide Dumbbell Row',['חתירה רחבה על ספסל משופע','חתירה במשקולות מרפקים החוצה']],
['כפיפת ברך בעמידה בפולי',M.hams,[Q.cable],'Standing Cable Leg Curl',['כפיפת ברך בכבל','כפיפת ברך בפולי ברגל אחת']],
['גלגל בטן בעמידה',M.abs,[Q.mat],'Standing Ab Wheel Rollout',['אב וויל מעמידה','גלגל בטן מעמידה']],
['פייס פול בכריעה',M.shoulders,[Q.cable],'Kneeling Cable Face Pull',['פייספול בכריעה','פייס פול על הברך']],
['הרמה קדמית בפולי במוט',M.shoulders,[Q.cable],'Cable Bar Front Raise',['הרמה קדמית בכבל במוט','הרמה קדמית בפולי מאחור']],
['מתיחת חזה בכריעה',M.chest,[Q.box],'Kneeling Chest Stretch',['מתיחת חזה על קופסה','מתיחת כתפיים בכריעה']],
["פיתול עמוד שדרה בישיבה",M.lower,[Q.mat],"Seated Spinal Rotation",["פיתול בישיבה"]],
["מתיחת פרפר בישיבה",M.adduct,[Q.mat],"Butterfly Sit",["פרפר בישיבה"]],
["מתיחת קוברה",M.abs,[Q.mat],"Cobra Stretch",["קוברה"]],
["כלב מביט מטה",M.hams,[Q.mat],"Downward Dog",["דאון דוג"]],
["לאנג׳ עמוק",M.quads,[Q.mat],"Deep Lunge",["מתיחת לאנג׳"]],
["חצי שפגט",M.hams,[Q.mat],"Half Split",["מתיחת ירך אחורית בכריעה"]],
["לאנג׳ סהר",M.quads,[Q.mat],"Crescent Lunge",["קרסנט לאנג׳"]],
["מתיחת לטאה",M.glutes,[Q.mat],"Lizard Lunge",["לאנג׳ לטאה"]],
["מתיחת סקוואט עמוק",M.adduct,[Q.bw],"Deep Squat Stretch",["ישיבת סקוואט"]],
["תנוחת גמל",M.abs,[Q.mat],"Camel Pose",["גמל"]],
["תנוחת יונה",M.glutes,[Q.mat],"Pigeon Pose",["יונה"]],
["תנוחת ילד",M.lower,[Q.mat],"Child's Pose",["תנוחת עובר"]],
["מתיחת צוואר הצידה",M.traps,[Q.bw],"Neck Stretch",["מתיחת צוואר"]],
["מתיחת כתף לרוחב החזה",M.shoulders,[Q.bw],"Cross-Body Shoulder Stretch",["מתיחת כתף"]],
["מתיחת יד אחורית מעל הראש",M.triceps,[Q.bw],"Overhead Triceps Stretch",["מתיחת טרייספס"]],
["מתיחת אגן בכריעה",M.quads,[Q.mat],"Kneeling Hip Flexor Stretch",["מתיחת אגן"]],
["מתיחת ארבע ראשי בעמידה",M.quads,[Q.bw],"Standing Quad Stretch",["מתיחת קוואדס"]],
["כפיפה לפנים בעמידה",M.hams,[Q.bw],"Standing Forward Bend",["מתיחת ירך אחורית בעמידה"]],
["מתיחת שוק קדמית בישיבה",M.calves,[Q.mat],"Seated Tibialis Anterior Stretch",["מתיחת טיביאליס"]],
["מתיחת שוק קדמית בישיבה על העקבים",M.calves,[Q.mat],"Kneeling Shin Stretch",["ישיבה על העקבים"]],
["מתיחת שוקיים כנגד קיר",M.calves,[Q.bw],"Standing Wall Calf Stretch",["מתיחת שוקיים בקיר"]],
["מתיחת שוקיים על מדרגה",M.calves,[Q.box],"Step Calf Stretch",["עקבים מתחת למדרגה"]],
["מתיחת שוקיים עם כף רגל מוגבהת",M.calves,[Q.box],"Elevated Toe Calf Stretch",["מתיחת שוק על בלוק"]],
["מתיחת סולאוס בברך כפופה",M.calves,[Q.bw],"Bent-Knee Soleus Stretch",["מתיחת שוק בברך כפופה"]],
["מתיחת ירך אחורית עם רגל על ספסל",M.hams,[Q.bw,Q.raised],"Elevated Leg Hamstring Stretch",["רגל על ספסל"]],
["מתיחת ירך אחורית בשכיבה עם רצועה",M.hams,[Q.mat],"Supine Strap Hamstring Stretch",["מתיחה עם רצועה"]],
["מתיחת ארבע ראשי בהישענות לאחור",M.quads,[Q.mat],"Reclining Quad Stretch",["הישענות לאחור על הברכיים"]],
["מתיחת יונה מלכותית",M.quads,[Q.mat],"Half King Pigeon Quad Stretch",["חצי יונה מלכותית"]],
["מתיחת צד בישיבה",M.obliques,[Q.mat],"Seated Side Reach Stretch",["מתיחת צד"]],
["כפיפה לפנים בישיבה",M.hams,[Q.mat],"Seated Forward Fold",["מתיחת ירך אחורית בישיבה"]],
["כפיפה לפנים בפיסוק רחב",M.hams,[Q.bw],"Wide-Legged Forward Fold",["פיסוק רחב"]],
["חיבוק ברכיים לחזה",M.lower,[Q.mat],"Knees-to-Chest Stretch",["ברכיים לחזה"]],
["פיתול עמוד שדרה בשכיבה",M.lower,[Q.mat],"Supine Spinal Twist",["פיתול בשכיבה"]],
['סיבוב פנימי של הכתף בפולי',M.shoulders,[Q.cable],'Cable Shoulder Internal Rotation',['סיבוב פנימי','רוטטור פנימי']],
['קירוב ירך בפלאנק קופנהגן',M.adduct,[Q.bench],'Copenhagen Side Plank Hip Adduction',['קופנהגן בתנועה','קירוב ירך בפלאנק צידי']],
['פרפר בגומייה מלמעלה למטה',M.chest,[Q.band],'Band High Fly',['פרפר גבוה בגומייה']],
['סיבוב חיצוני של הכתף בשכיבה על הצד',M.shoulders,[Q.db,Q.mat],'Side-Lying Dumbbell External Rotation',['סיבוב חיצוני במשקולת','רוטטור בשכיבה']],
['סיבוב חיצוני של הכתף בפולי',M.shoulders,[Q.cable],'Cable Shoulder External Rotation',['סיבוב חיצוני בפולי','רוטטור בפולי']],
['חתירת לנדמיין ביד אחת בתמיכת ספסל',M.back,[Q.bar,Q.bench],'Bench-Supported One Arm Landmine Row',['חתירת לנדמיין עם יד על ספסל']],
['משיכה בין הרגליים בכריעה',M.glutes,[Q.cable],'Kneeling Cable Pull Through',['פול ת׳רו בכריעה']],
['פשיטת ירך ברצועות TRX',M.glutes,[Q.trx],'Suspension Strap Hip Extension',['ציר ירך ברצועות']],
['החזקת הרמת גב בשכיבה',M.lower,[Q.mat],'Lying Hyperextension Hold',['הרמת גב סטטית על הרצפה']],
['הרמת גב הפוכה ברגל אחת בגומייה',M.glutes,[Q.band,Q.bench],'Single Leg Banded Reverse Hyperextension',['ריברס היפר ברגל אחת']],
['הרמת גב ברגל אחת במתקן GHD',M.lower,[Q.machine],'Single Leg Glute Ham Hyperextension',['הרמת גב ברגל אחת']],
['הרמת גב 45 מעלות בגומייה',M.lower,[Q.machine,Q.band],'Banded 45 Degree Hyperextension',['הרמת גב בשיפוע עם גומייה']],
['הרמת גב על הרצפה עם מגבת',M.lower,[Q.mat],'Lying Floor Hyperextension with Towel',['סופרמן עם מגבת']],
['הרמת גב הפוכה על ספסל משופע',M.glutes,[Q.bench],'Incline Reverse Hyperextension',['ריברס היפר בשיפוע']],
['הרמת גב הפוכה עם משקולת על ספסל',M.glutes,[Q.db,Q.bench],'Dumbbell Reverse Hyperextension on Bench',['ריברס היפר עם משקולת']],
['הרמת גב עם סיבוב במתקן GHD',M.lower,[Q.machine],'Glute Ham Hyperextension Twist',['הרמת גב עם פיתול']],
['הרמת גב 45 מעלות עם סיבוב',M.lower,[Q.machine],'45 Degree Twisting Hyperextension',['הרמת גב בשיפוע עם סיבוב']],
['דדליפט רומני בגומייה',M.hams,[Q.band],'Band Romanian Deadlift',['ציר ירך בגומייה']],
['הרמת גב בשכיבה על הרצפה',M.lower,[Q.mat],'Lying Floor Hyperextension',['הרמת חזה בשכיבה על הבטן']],
['הרמת גב הפוכה בגומייה',M.glutes,[Q.band,Q.bench],'Resistance Band Reverse Hyperextension',['ריברס היפר בגומייה']],
['סקוואט ברגל אחת לקופסה נמוכה',M.quads,[Q.box],'Single Leg Low Box Squat',['סקוואט רגל אחת לקופסה נמוכה']],
['סקוואט גובלט לקופסה',M.quads,[Q.db,Q.kb,Q.box],'Goblet Box Squat',['סקוואט לקופסה בקטלבל','סקוואט לקופסה במשקולת']],
['סקוואט פיסטול בקפיצה לקופסה',M.quads,[Q.box],'Jump Pistol Squat to Box',['פיסטול בקפיצה']],
['סקוואט פיסטול לקופסה',M.quads,[Q.box],'Pistol Squat to Box',['פיסטול לקופסה']],
['הרמת רגליים ישרות בתלייה עם סיבוב',[M.abs,M.obliques],[Q.bar_pull],'Hanging Twisting Straight Leg Raise',['הרמת רגליים באלכסון בתלייה']],
['הרמת ברכיים בתלייה עם משקולת',M.abs,[Q.bar_pull,Q.db],'Weighted Hanging Knee Raise',['הרמת ברכיים במשקל']],
['דדליפט סומו בחגורת משקל',M.glutes,[Q.plate,Q.box],'Dip Belt Sumo Deadlift',['סומו עם שרשרת בחגורה']],
['דדליפט סומו בעמידה על הגבהה',M.glutes,[Q.bar,Q.plate],'Deficit Sumo Deadlift',['דפיסיט סומו']],
['דדליפט סומו עם שרשראות',M.glutes,[Q.bar],'Sumo Deadlift with Chains',['סומו עם שרשראות']],
['דדליפט סומו מבלוקים',M.glutes,[Q.bar],'Sumo Deadlift from Blocks',['סומו מבלוקים']],
['דדליפט סומו עם עצירה',M.glutes,[Q.bar],'Paused Sumo Deadlift',['סומו עם עצירה']],
['דדליפט סומו בשני קטלבלים',M.glutes,[Q.kb],'Double Kettlebell Sumo Deadlift',['סומו בשני קטלבלים']],
['דדליפט סומו עם משיכה גבוהה בקטלבל',M.glutes,[Q.kb],'Kettlebell Sumo Deadlift High Pull',['היי פול סומו בקטלבל']],
['דדליפט סומו בקטלבל',M.glutes,[Q.kb],'Kettlebell Sumo Deadlift',['סומו בקטלבל']],
['דדליפט סומו עם גומייה',M.glutes,[Q.bar,Q.band],'Banded Sumo Deadlift',['סומו עם גומיות']],
['דדליפט סומו בסמית׳',M.glutes,[Q.smith],'Smith Machine Sumo Deadlift',['סומו בסמית']],
['דדליפט סומו עם משיכה גבוהה',M.glutes,[Q.bar],'Sumo Deadlift High Pull',['סומו היי פול']],
['דדליפט סומו במשקולת',M.glutes,[Q.db],'Dumbbell Sumo Deadlift',['סומו במשקולת']],
['דדליפט רומני בעמידת סומו',M.hams,[Q.bar],'Sumo Romanian Deadlift',['רומני סומו']],
/* x341 keeps the id its demo loop was made under (16 Nov); x340 is held for Cat-Cow, parked. */
['המתיחה הגדולה בעולם',[M.quads,M.hams,M.glutes],[Q.bw],"World's Greatest Stretch",['מתיחת ספיידרמן עם סיבוב','לאנג׳ עם סיבוב','וורלדס גרייטסט'],'x341'],
/* x342 from Asaf's Lift Manual screenshot (18 Nov); x340 is still held for Cat-Cow. */
['קירוב ירך בשכיבה על הצד',M.adduct,[Q.bw],'Side Lying Hip Adduction',['הרמת רגל תחתונה בשכיבה על הצד','מקרבים על הרצפה'],'x342'],
/* x343 from Asaf's Lift Manual screenshot (18 Nov), its first two panels. */
['חיבוק ברך לחזה בעמידה',M.glutes,[Q.bw],'Standing Knee-to-Chest Stretch',['ברך לחזה בעמידה','חיבוק ברך'],'x343'],
/* x340, the id held for Cat-Cow since 16 Nov; its loop approved 19 Nov. */
['חתול-פרה',M.lower,[Q.bw],'Cat-Cow',['חתול פרה','קט קאו','חתול וגמל'],'x340'],
/* x344 from Asaf's two screenshots (28 Nov): heels on a box, the body is the load - a sofa or a stable chair does at home. */
['גשר ישבן עם רגליים מוגבהות',[M.hams,M.glutes],[Q.bw],'Elevated Glute Bridge',['גשר מוגבה','גשר עם רגליים על קופסה','גשר רגליים על ספה','ברידג׳ מוגבה'],'x344'],
/* x345-x352 from Asaf's 28 Nov photos. x348 and x350 are holds: one frame, no movement. x349 was cancelled (28 Nov); each row names its id. */
['פייק על כדור פיזיו',[M.abs,M.shoulders],[Q.bw,Q.ball],'Stability Ball Pike',['פייק על כדור','פייק בכדור'],'x345'],
['ירידת מדרגה בקידה',[M.quads,M.glutes],[Q.box,Q.db],'Curtsy Step Down',['ירידת מדרגה אלכסונית','קרטסי סטפ דאון'],'x346'],
['דדליפט רומני ברגל אחת עם רגל בהרחקה',[M.hams,M.glutes],[Q.db,Q.bench],'Single Leg Abducted Romanian Deadlift',['דדליפט רגל אחת עם רגל על ספסל'],'x347'],
['פלאנק דוב מרחף',[M.abs,M.shoulders],[Q.mat],'Bear Plank Hover',['בר פלאנק','דוב מרחף','ברכיים מרחפות'],'x348'],
['החזקת סקוואט מפוסק על טריז',[M.quads,M.glutes],[Q.bw],'Wedge Split Squat Hold',['ספליט סקוואט איזומטרי','החזקה בעמידה מפוסקת'],'x350'],
['קפיצה מהברכיים לסקוואט',[M.quads,M.glutes],[Q.mat],'Knee Jump to Squat',['קפיצת ברכיים','ניי ג׳אמפ'],'x351'],
['קפיצה מהברכיים לסקוואט עם מוט',[M.quads,M.glutes],[Q.bar],'Barbell Knee Jump to Squat',['קפיצת ברכיים עם מוט'],'x352'],
/* x353-x357, wave 1 of the follow-along timed workout (Asaf, 1 Dec): the warm-up and cardio moves a trainer video is made of. */
['קפיצות פיסוק',[M.cardio,M.shoulders,M.calves],[Q.bw],'Jumping Jacks',['ג׳אמפינג ג׳קס','גאמפינג גקס','קפיצות כוכב'],'x353'],
['ברכיים גבוהות',[M.cardio,M.quads,M.abs],[Q.bw],'High Knees',['היי ניז','ריצה במקום עם ברכיים גבוהות'],'x354'],
['בעיטות עקב לישבן',[M.cardio,M.hams,M.calves],[Q.bw],'Butt Kicks',['באט קיקס','עקבים לישבן'],'x355'],
['קפיצות מחליק',[M.cardio,M.glutes,M.quads],[Q.bw],'Skaters',['סקייטרים','סקייטר','קפיצות צד'],'x356'],
['סקוואט קפיצה',[M.cardio,M.quads,M.glutes],[Q.bw],'Squat Jumps',['ג׳אמפ סקוואט','קפיצות סקוואט','סקוואט עם קפיצה'],'x357'],
/* x358-x378 from the follow-along video Asaf sent on 12 Dec (youtu.be/Aip3tSCO96c): its single-movement exercises the library lacked. */
['סקוואט היברידי במשקולות',['ארבע ראשי','ישבן'],['משקולות יד'],'Hybrid Dumbbell Squat',['סקוואט היברידי','סקוואט משקולת אחת על הכתף'],'x358'],
['דדליפט רומני בהצלבה',['ירך אחורית','ישבן'],['משקולות יד'],'Cross-Body Romanian Deadlift',['דדליפט רומני עם סיבוב','RDL בהצלבה'],'x359'],
['חתירה בהטיה עם תמיכה על משקולת',['מעוינים וטרפז אמצעי','רחב גבי'],['משקולות יד'],'Supported Bent-Over Dumbbell Row',['חתירה ביד אחת בעמידה','חתירה עם יד על משקולת עומדת'],'x360'],
['גשר ישבן בעמידה מדורגת',['ישבן','ירך אחורית'],['משקולות יד','מזרן'],'B-Stance Glute Bridge',['גשר B-stance','גשר על רגל וחצי'],'x361'],
['פתיחת פלאנק עם משקולת',['אלכסונים','בטן','כתפיים'],['משקולות יד'],'Dumbbell Plank Opener',['סיבוב T עם משקולת','פלאנק עם פתיחה לצד'],'x362'],
['חתירה בתנוחת דוב',['מעוינים וטרפז אמצעי','בטן'],['משקולות יד'],'Bear Plank Row',['חתירת דוב','חתירה עם ברכיים מרחפות'],'x363'],
['שכיבות סמיכה עם הליכה מעל משקולת',['חזה','יד אחורית','בטן'],['משקולות יד'],'Walking Dumbbell Push-Up',['שכיבות סמיכה הולכות','פוש אפ עם מעבר מעל משקולת'],'x364'],
['הילה במשקולת בישיבה מפוסקת',['כתפיים','בטן'],['משקולות יד','מזרן'],'Seated Straddle Dumbbell Halo',['הילה בישיבה','סיבוב משקולת סביב הראש'],'x365'],
['חתירת רנגייד',['מעוינים וטרפז אמצעי','בטן','רחב גבי'],['משקולות יד'],'Renegade Row',['רנגייד','חתירה בפלאנק'],'x366'],
['גרירת משקולת בפלאנק',['בטן','אלכסונים','כתפיים'],['משקולות יד'],'Plank Dumbbell Drag',['פלאנק דראג','גרירה בפלאנק'],'x367'],
['בעיטות בשולחן הפוך',['ישבן','בטן','יד אחורית'],['מזרן'],'Reverse Tabletop Kicks',['שולחן הפוך עם בעיטה','בעיטות בגשר הפוך'],'x368'],
['V-Up אלכסוני',['אלכסונים','בטן'],['מזרן'],'Diagonal V-Up',['וי אפ אלכסוני','וי אפ צידי'],'x369'],
['מעבר מפלאנק לפלאנק צידי',['אלכסונים','בטן','כתפיים'],['מזרן'],'Side Plank Transition',['פלאנק מתגלגל','מעבר לפלאנק צידי'],'x370'],
['כיווץ ברך אלכסוני בפלאנק',['אלכסונים','בטן'],['משקל גוף'],'Cross-Body Mountain Climber',['מטפס הרים אלכסוני','ברך למרפק נגדי בפלאנק'],'x371'],
['נגיעה בכף הרגל מפלאנק',['בטן','כתפיים','ירך אחורית'],['מזרן'],'Plank Toe Touch',['פלאנק עם נגיעה בבהונות','פייק עם נגיעה בכף הרגל'],'x372'],
['סיבובי גו בעמידה','אלכסונים',['משקל גוף'],'Standing Torso Twists',['טוויסטים בעמידה','סיבובי גו לחימום'],'x373'],
['הטיה לצד בעמידה','אלכסונים',['משקל גוף'],'Standing Side Bend',['כפיפה לצד בעמידה','מתיחת צד בעמידה'],'x374'],
['לאנג׳ אחורי עם הושטת ידיים',['ארבע ראשי','ישבן'],['משקל גוף'],'Reverse Lunge with Overhead Reach',['לאנג׳ עם הושטה','לאנג׳ לחימום'],'x375'],
['מוביליטי לשורש כף היד על ארבע','אמה',['מזרן'],'Wrist Mobility on All Fours',['חימום שורשי כף היד','נדנוד על כפות הידיים'],'x376'],
['מעבר 90/90 לירכיים',['ישבן','מקרבים'],['מזרן'],'90/90 Hip Switch',['90 90','מוביליטי לירכיים בישיבה'],'x377'],
['חיבוק ברך לחזה בשכיבה',['ישבן','זוקפי גב'],['מזרן'],'Lying Knee Hug',['ברך לחזה בשכיבה','חיבוק ברך על הגב'],'x378'],
/* x379 the couch stretch from the same video (its cool-down). */
['מתיחת ספה','ארבע ראשי',['מזרן'],'Couch Stretch',['מתיחת קיר לקדמת הירך','מתיחת ארבע ראשי מול קיר'],'x379'],
/* x380-x388 the two-in-one moves of the same video (x389, the star plank, is left out: the video does not show it). */
['הולו הולד עם משקולת ומשיכת ברכיים','בטן',['משקולות יד','מזרן'],'Weighted Hollow Hold with Knee Drive',['הולו עם משקולת וברכיים','הולו הולד עם ברך לחזה'],'x380'],
['לאנג׳ צידי עם חתירה גבוהה',['ארבע ראשי','ישבן','מעוינים וטרפז אמצעי'],['משקולות יד'],'Side Lunge to High Row',['סייד לאנג׳ עם חתירה','לאנג׳ צד וחתירה גבוהה'],'x381'],
['דיפ בפלאנק הפוך עם משיכת ברך',['יד אחורית','בטן','ישבן'],['מזרן'],'Reverse Plank Dip with Alternating Knee Drive',['פלאנק הפוך עם דיפ','דיפ על הרצפה עם ברך לחזה'],'x382'],
['לחיצת חזה על הרצפה בגשר ישבן',['חזה','ישבן','יד אחורית'],['משקולות יד','מזרן'],'Glute Bridge Floor Press',['גשר עם לחיצת חזה','פלור פרס בגשר'],'x383'],
['לחיצה צמודה בגשר ישבן',['יד אחורית','חזה','ישבן'],['משקולות יד','מזרן'],'Glute Bridge Narrow Press',['גשר עם לחיצה צרה','לחיצה צרה בגשר'],'x384'],
['כפיפת בטן עם משקולת וקימה לעמידה',['בטן','ארבע ראשי','ישבן'],['משקולות יד','מזרן'],'Weighted Sit-Up to Stand',['סיט אפ לעמידה','כפיפת בטן וקימה'],'x385'],
['דביל פרס שקט',['כתפיים','חזה','ישבן','ירך אחורית'],['משקולות יד'],'Quiet Devil Press',['דביל פרס בלי קפיצה','דוויל פרס'],'x386'],
['לחיצת כתפיים בעמידה על רגל אחת',['כתפיים','יד אחורית','בטן'],['משקולות יד'],'Single-Leg Hold Press',['לחיצה מעל הראש על רגל אחת','עמידה על רגל עם לחיצה'],'x387'],
['דדליפט רומני בעמידה מדורגת עם קלין ולחיצה',['כתפיים','ירך אחורית','ישבן'],['משקולות יד'],'Staggered-Stance RDL to Clean and Press',['קיקסטנד דדליפט עם קלין ולחיצה','דדליפט מדורג וקלין'],'x388'],
/* x390-x400 the new exercises of the follow-along workout youtu.be/fJQmoPKvjTg (x389 stays unused). */
['לחיצת כתפיים בעמידה במשקולות',['כתפיים','יד אחורית'],['משקולות יד'],'Standing Dumbbell Shoulder Press',['לחיצת כתפיים בעמידה','לחיצה מעל הראש בעמידה'],'x390'],
['חתירה אנכית והרחקה לצד',['כתפיים','טרפז עליון'],['משקולות יד'],'Upright Row to 90° Raise',['חתירה אנכית עם הרחקה','אפרייט רו ו-90 מעלות'],'x391'],
['הרחקה לצד והרמה קדמית','כתפיים',['משקולות יד'],'Lateral to Front Raise',['הרמה לצד וקדימה','לטרל ופרונט'],'x392'],
['חתירה ברכינה לסירוגין במשקולות',['מעוינים וטרפז אמצעי','רחב גבי','יד קדמית'],['משקולות יד'],'Alternating Bent-Over Dumbbell Row',['חתירה ברכינה יד אחרי יד','חתירה לסירוגין'],'x393'],
['סווינג במשקולת יד',['ישבן','ירך אחורית','כתפיים'],['משקולות יד'],'Dumbbell Swing',['סווינג עם משקולת','הנפת משקולת'],'x394'],
['כפיפת מרפק הפוכה לסירוגין במשקולות',['יד קדמית','אמה'],['משקולות יד'],'Alternating Dumbbell Reverse Curl',['כפיפה הפוכה לסירוגין','ריברס קרל במשקולות'],'x395'],
['לחיצת חזה עם סיבוב על הרצפה',['חזה','יד אחורית','כתפיים'],['משקולות יד','מזרן'],'Dumbbell Twist Floor Press',['לחיצה עם סיבוב בשכיבה','טוויסט פרס'],'x396'],
['פרפר על הרצפה במשקולות','חזה',['משקולות יד','מזרן'],'Dumbbell Floor Fly',['פרפר בשכיבה על הרצפה','פלאי על הרצפה'],'x397'],
['לחיצת חזה באחיזה הפוכה על הרצפה',['חזה','יד אחורית'],['משקולות יד','מזרן'],'Reverse-Grip Dumbbell Floor Press',['לחיצה באחיזה הפוכה','ריברס גריפ פרס'],'x398'],
['בעיטת טרייספס בשתי ידיים ברכינה','יד אחורית',['משקולות יד'],'Bent-Over Two-Arm Tricep Kickback',['קיקבק בשתי ידיים','בעיטת טרייספס בעמידה'],'x399'],
['פשיטת מרפק מעל הראש בכריעה','יד אחורית',['משקולות יד','מזרן'],'Kneeling Overhead Tricep Extension',['הרחקה מעל הראש על הברכיים','טרייספס מעל הראש בכריעה'],'x400'],
/* x401-x433 the new exercises of the Pilates mat class youtu.be/3guGRzS1oLA. */
['גלגול לאחור בעיקול C בישיבה','בטן',['מזרן'],'Seated C-Curve Roll Back',['רול באק בישיבה','עיקול C לאחור'],'x401'],
['הרמת ידיים ופתיחה בעיקול C',['בטן','כתפיים'],['מזרן'],'C-Curve Arm Lift and Open',['פתיחת ידיים בישיבה מעוגלת','עיקול C עם ידיים'],'x402'],
['סיבוב גו בעיקול C עם אגרופים',['אלכסונים','בטן'],['מזרן'],'C-Curve Twist with Fists',['טוויסט בישיבה מעוגלת','סיבוב בעיקול C'],'x403'],
['בירד דוג עם כיפוף ברך ונגיעה בכף הרגל',['זוקפי גב','ישבן','בטן'],['מזרן'],'Bird Dog Reach Back and Toe Tap',['בירד דוג עם נגיעה','ציפור כלב עם כיפוף ברך'],'x404'],
['פלאנק על ברך אחת עם משיכת ברך ושכיבת סמיכה לטרייספס',['בטן','יד אחורית','כתפיים'],['מזרן'],'Three-Legged Plank Knee Tuck and Triceps Push-Up',['פלאנק על שלוש עם הרמת רגל','משיכת ברך ושכיבת סמיכה צרה'],'x405'],
['סקוואט פלייה',['ישבן','ארבע ראשי','מקרבים'],['מזרן'],'Pilates Plie Squat',['פלייה','סקוואט בלט'],'x406'],
['הרמת רגל לצד בעמידה ומשיכת ברך למרפק',['מרחיקים','אלכסונים'],['מזרן'],'Standing Side Leg Lift and Elbow-to-Knee Crunch',['הרמת רגל צידית עם ברך למרפק','כפיפה צידית בעמידה עם רגל'],'x407'],
['לאנג׳ נמוך להטיה קדימה עם הרמת רגל אחורית',['ישבן','ארבע ראשי','ירך אחורית'],['מזרן'],'Low Lunge to Hinge with Back-Leg Lift',['לאנג׳ לשיווי משקל על רגל אחת','לאנג׳ עם הרמת רגל וסוויפ ידיים'],'x408'],
['כפיפת בטן בשולחן עם נגיעות בהונות לסירוגין','בטן',['מזרן'],'Tabletop Ab Curl with Alternating Toe Taps',['נגיעות בהונות בשולחן','טואו טאפס עם כפיפה'],'x409'],
['כפיפת בטן עם פתיחת יד ורגל','בטן',['מזרן'],'Crunch with Single Arm-Leg Extension',['חיבוק ברכיים ופתיחת יד ורגל','פתיחה לסירוגין בכפיפה'],'x410'],
['מתיחת שתי רגליים בפילאטיס','בטן',['מזרן'],'Pilates Double Leg Stretch',['דאבל לג סטרץ׳','פתיחת ידיים ורגליים בכפיפה'],'x411'],
['גשר ישבן עם הנפת ידיים מעל הראש',['ישבן','ירך אחורית','כתפיים'],['מזרן'],'Bridge Hold with Overhead Arm Sweeps',['גשר עם ידיים מעל הראש','גשר סטטי עם הנפת ידיים'],'x412'],
['גשר ישבן עם הרמת עקב לסירוגין',['ישבן','ירך אחורית','שוקיים'],['מזרן'],'Bridge Hold with Alternating Heel Lifts',['גשר עם הרמת עקבים','גשר עם עקב אחד'],'x413'],
['גשר ישבן על כריות כפות הרגליים',['ישבן','ירך אחורית','שוקיים'],['מזרן'],'Bridge on the Balls of the Feet',['גשר על קצות האצבעות','גשר בעקבים מורמים'],'x414'],
['כפיפת בטן עם סיבוב מרפק לברך ובעיטה',['אלכסונים','בטן'],['מזרן'],'Supine Elbow-to-Knee Twist and Kick',['טוויסט מרפק לברך עם בעיטה','כפיפה אלכסונית ובעיטה'],'x415'],
['מתיחת רגל ישרה עם שתי משיכות',['בטן','ירך אחורית'],['מזרן'],'Single Straight Leg Stretch with Double Pulse',['מספריים בפילאטיס','מתיחת רגל ישרה יחידה'],'x416'],
['רול אפ פילאטיס','בטן',['מזרן'],'Pilates Roll-Up',['גלגול למעלה','רול אפ'],'x417'],
['ירידות אגן בשולחן הפוך',['ישבן','ירך אחורית','יד אחורית'],['מזרן'],'Reverse Tabletop Hip Dips',['שולחן הפוך עם הורדת אגן','דיפים של אגן בשולחן הפוך'],'x418'],
['קירוב ירך בשכיבה על הצד עם כפיפה ופשיטה של כף הרגל','מקרבים',['מזרן'],'Side-Lying Inner Thigh Lift with Flex and Point',['ירך פנימית בשכיבה על הצד','פלקס ופוינט ברגל התחתונה'],'x419'],
['סיבובי רגל עליונה בשכיבה על הצד',['מרחיקים','ישבן'],['מזרן'],'Side-Lying Top Leg Circles',['מעגלי רגל על הצד','סיבובים ברגל בשכיבה על הצד'],'x420'],
['כפיפת ברך למרפק בשכיבה על הצד',['אלכסונים','בטן'],['מזרן'],'Side-Lying Knee-to-Elbow Crunch',['כפיפה צידית ברך למרפק','קראנץ׳ צידי בשכיבה'],'x421'],
['בעיטה קדימה ואחורה בשכיבה על הצד',['מרחיקים','ישבן','ירך אחורית'],['מזרן'],'Side-Lying Front and Back Kick',['סייד קיק','בעיטות צד בפילאטיס'],'x422'],
['כפיפת ברך בשכיבה על הצד עם חזה למזרן',['ירך אחורית','ישבן'],['מזרן'],'Side-Lying Hamstring Curl with Chest Turned Down',['כפיפת ברך על הצד','המסטרינג קרל על הצד'],'x423'],
['מתיחת בת ים בישיבה',['אלכסונים','רחב גבי'],['מזרן'],'Seated Mermaid Side Stretch',['בת ים','מרמייד'],'x424'],
['הרמת חזה בשכיבה על הבטן בזרועות קקטוס',['זוקפי גב','מעוינים וטרפז אמצעי'],['מזרן'],'Prone Cactus-Arm Chest Lift',['הרמת חזה בזרועות קקטוס','קקטוס על הבטן'],'x425'],
['משיכת מרפקים למותניים בהרמת חזה על הבטן',['זוקפי גב','רחב גבי','מעוינים וטרפז אמצעי'],['מזרן'],'Prone Chest-Lift Elbow Pull and Reach',['משיכת מרפקים בשכיבה על הבטן','הרמת חזה עם משיכה ומתיחה'],'x426'],
['הרמת חזה ורגליים על הבטן עם פתיחת רגליים',['זוקפי גב','ישבן','רחב גבי','מרחיקים'],['מזרן'],'Prone Chest and Leg Lift with Elbow Pull and Leg Opening',['פתיחה וסגירה על הבטן','סופרמן עם פתיחת רגליים'],'x427'],
['כניסה מפלאנק לשולחן מרחף ויציאה חזרה',['בטן','כתפיים','ארבע ראשי'],['מזרן'],'Plank to Hover Tabletop Step-In',['שולחן מרחף מפלאנק','הליכת ברכיים מפלאנק'],'x428'],
['פלאנק ממרפקים לכפות ידיים',['בטן','כתפיים','יד אחורית'],['מזרן'],'Plank Up-Down, Hands to Forearms',['פלאנק עולה ויורד','אפ דאון בפלאנק'],'x429'],
['הרמת אגן בשולחן הפוך',['ארבע ראשי','ישבן','כתפיים'],['מזרן'],'Reverse Tabletop Hip Lift',['שולחן הפוך','שחרור מכופפי ירך בשולחן הפוך'],'x430'],
['החזקת סירה בישיבה','בטן',['מזרן'],'Seated Boat Pose Hold',['טיזר','תנוחת הסירה'],'x431'],
['מתיחת צד בשכיבה על הצד עם הרמת חזה',['אלכסונים','רחב גבי'],['מזרן'],'Side-Lying Chest Lift Side Stretch',['מתיחת מותן על הצד','הרמת חזה על הצד'],'x432'],
['מתיחת ישבן בישיבה בתנוחת ארבע','ישבן',['מזרן'],'Seated Figure-Four Glute Stretch',['מתיחת ארבע בישיבה','פיגר פור בישיבה'],'x433'],
/* x434-x445 the new exercises of the ab workout youtu.be/AnYl6Nk9GOA. */
['כפיפת בטן מהרצפה עם ידיים מאחורי הראש','בטן',['מזרן'],'Floor-to-Crunch, Hands Behind Head',['קראנץ׳ מלא','כפיפת בטן קלאסית'],'x434'],
['החזקת כפיפת בטן עם הורדת ברכיים כפופות','בטן',['מזרן'],'Crunch Hold with Bent-Knee Lowers',['קראנץ׳ עם הרמת ברכיים','הורדת רגליים כפופות'],'x435'],
['בייסיקל עם רגל ישרה נמוכה',['אלכסונים','בטן'],['מזרן'],'Bicycle Crunch with Low Leg Extension',['אופניים נמוכים','מרפק לברך עם רגל ישרה'],'x436'],
['כפיפת בטן עם הושטה לבהונות','בטן',['מזרן'],'Toe Reach Crunch',['נגיעה בבהונות בשכיבה','קראנץ׳ רגליים למעלה'],'x437'],
['החזקת כפיפת בטן עם הרמת שתי רגליים ישרות','בטן',['מזרן'],'Crunch Hold with Double Leg Raise',['קראנץ׳ עם הרמת רגליים','הרמת רגליים בכפיפה'],'x438'],
['מתיחה וקיפול ברכיים לחזה בשכיבה','בטן',['מזרן'],'Reach Out, Tuck In',['פתיחה וקיפול','חיבוק ברכיים מהשכיבה'],'x439'],
['כפיפת בטן אלכסונית עם ברכיים לצד',['אלכסונים','בטן'],['מזרן'],'Knees-to-Side Oblique Crunch',['קראנץ׳ אלכסוני בשכיבה','כפיפה עם ברכיים מוטות'],'x440'],
['קיפול ברכיים לחזה בישיבה','בטן',['מזרן'],'Seated Knee Tuck',['כפיפת בטן בישיבה','סיטינג קראנץ׳'],'x441'],
['קיפול ברכיים אלכסוני בישיבה',['אלכסונים','בטן'],['מזרן'],'Seated Oblique Knee Tuck',['קיפול ברכיים לצד בישיבה','כפיפה אלכסונית בישיבה'],'x442'],
['סכין מתקפלת','בטן',['מזרן'],'Jack Knife',['ג׳ק נייף','קיפול ידיים ורגליים'],'x443'],
['כפיפת כוכב',['בטן','אלכסונים'],['מזרן'],'Starfish Crunch',['קראנץ׳ כוכב ים','יד לרגל נגדית בכוכב'],'x444'],
['מכוכב לסכין מתקפלת','בטן',['מזרן'],'Starfish to Jack Knife',['כוכב לג׳ק נייף','פתיחה וסגירה בשכיבה'],'x445'],
/* x446-x455 the new exercises of the band workout youtu.be/M0nREQKiAdo. */
['ריצה במקום',['אירובי','ארבע ראשי','שוקיים'],['משקל גוף'],'Running in Place',['ריצה קלה במקום','ג׳וגינג במקום'],'x446'],
['גוד מורנינג וסקוואט',['ישבן','ארבע ראשי','ירך אחורית'],['משקל גוף'],'Good Morning Squat',['ציר ירך וסקוואט'],'x447'],
['ת׳ראסטר בגומייה',['ארבע ראשי','כתפיים','ישבן'],['גומייה'],'Band Thruster',['סקוואט ולחיצה בגומייה'],'x448'],
['גשר ישבן בגומייה',['ישבן','ירך אחורית'],['גומייה','מזרן'],'Band Glute Bridge',['הרמת אגן בגומייה'],'x449'],
['בעיטה לאחור בגומייה על אמות וברכיים',['ישבן','ירך אחורית'],['גומייה','מזרן'],'Band Kickback on Forearms',['בעיטת חמור בגומייה'],'x450'],
['פרפר הפוך בגומייה בהטיה',['כתפיים','מעוינים וטרפז אמצעי'],['גומייה'],'Bent-Over Band Fly',['פתיחת ידיים בהטיה בגומייה'],'x451'],
['גוד מורנינג בגומייה',['זוקפי גב','ירך אחורית','ישבן'],['גומייה'],'Band Good Morning',['ציר ירך בגומייה מהכתפיים'],'x452'],
['סקוואט מפוסק בגומייה',['ארבע ראשי','ישבן'],['גומייה'],'Band Split Squat',['לאנג׳ סטטי בגומייה'],'x453'],
['חוטב עצים בגומייה',['אלכסונים','בטן','כתפיים'],['גומייה'],'Band Wood Chopper',['חטיבה אלכסונית בגומייה'],'x454'],
['קפיצה לרוחק והליכה לפלאנק',['אירובי','ארבע ראשי','ישבן','בטן'],['משקל גוף'],'Broad Jump to Walk-Out',['קפיצה קדימה והליכת ידיים'],'x455'],
/* x456 move 2 of the band workout youtu.be/M0nREQKiAdo. */
['חתירה ברכינה לסירוגין בגומייה',['מעוינים וטרפז אמצעי','רחב גבי','יד קדמית'],['גומייה'],'Alternating Bent-Over Band Row',['חתירה לסירוגין בגומייה'],'x456'],
/* x457 move 7 of the band workout youtu.be/M0nREQKiAdo. */
['הרמה קדמית ביד אחת בגומייה','כתפיים',['גומייה'],'One-Arm Band Front Raise',['הרמה קדמית חד-ידית בגומייה'],'x457'],
/* x458-x471 the BOSU class youtu.be/vJCex3OdKtE (moves 1 2 3 4 7 8 9 10 12 13 16 19 21 23). */
['פלאנק על BOSU עם נדנוד מצד לצד',['בטן','כתפיים','אלכסונים'],['BOSU','מזרן'],'BOSU Plank Rock',['פלאנק נדנוד על בוסו'],'x458'],
['פלאנק על BOSU, החזקת ברך לאף',['בטן','כתפיים'],['BOSU','מזרן'],'BOSU Plank Knee-to-Nose Hold',['פלאנק ברך לאף על בוסו'],'x459'],
['פלאנק על BOSU, החזקת ברך למרפק הנגדי',['אלכסונים','בטן','כתפיים'],['BOSU','מזרן'],'BOSU Plank Knee-to-Opposite-Elbow Hold',['פלאנק ברך למרפק על בוסו'],'x460'],
['שכיבת סמיכה לטרייספס על הברכיים על BOSU',['יד אחורית','חזה'],['BOSU','מזרן'],'BOSU Kneeling Triceps Push-Up',['שכיבת סמיכה צרה על בוסו'],'x461'],
['כפיפת בטן מעל BOSU עם צעדה','בטן',['BOSU','מזרן'],'BOSU Crunch Hold March',['צעדה בקראנץ׳ על בוסו'],'x462'],
['כפיפת בטן מעל BOSU עם צעדה וסיבוב לברך',['אלכסונים','בטן'],['BOSU','מזרן'],'BOSU Crunch March with a Twist',['קראנץ׳ סיבוב לברך על בוסו'],'x463'],
['כפיפת בטן מעל BOSU עם סיבוב לברך אחת',['אלכסונים','בטן'],['BOSU','מזרן'],'BOSU Single-Knee Twist Crunch',['קראנץ׳ אלכסוני על בוסו'],'x464'],
['סיבוב "מסביב לעולם" מעל BOSU',['בטן','אלכסונים'],['BOSU','מזרן'],'BOSU Around the World',['מעגלי בטן על בוסו'],'x465'],
['מספריים בשכיבה על הצד על BOSU',['אלכסונים','מקרבים','מרחיקים'],['BOSU','מזרן'],'BOSU Side-Lying Scissor',['מספריים על הצד על בוסו'],'x466'],
['הרמת שתי רגליים בשכיבה על הצד על BOSU',['אלכסונים','מקרבים'],['BOSU','מזרן'],'BOSU Side-Lying Double Leg Lift',['הרמת רגליים על הצד על בוסו'],'x467'],
['הרמת רגל לאחור באלכסון על BOSU',['ישבן','מרחיקים'],['BOSU','מזרן'],'BOSU Side Diagonal Leg Lift',['הרמת רגל אחורית על הצד על בוסו'],'x468'],
['גשר עם רגליים על BOSU, ירידה לחצי ועלייה',['ישבן','ירך אחורית'],['BOSU','מזרן'],'BOSU Bridge Pull-In',['גשר ישבן על בוסו'],'x469'],
['גשר על העקבים על BOSU, ירידה לחצי ועלייה',['ירך אחורית','ישבן'],['BOSU','מזרן'],'BOSU Heel Bridge Push-Away',['גשר עקבים על בוסו'],'x470'],
['גשר על רגל אחת על BOSU, רגל לתקרה',['ישבן','ירך אחורית'],['BOSU','מזרן'],'BOSU Single-Leg Bridge',['גשר רגל אחת על בוסו'],'x471'],
/* x472 move 14 of the BOSU class youtu.be/vJCex3OdKtE. */
['הרמת רגל עליונה בשכיבה על הצד על BOSU',['מרחיקים','ישבן','אלכסונים'],['BOSU','מזרן'],'BOSU Side-Lying Top-Leg Lift',['הרמת רגל על הצד על בוסו'],'x472'],
/* x473 x474 moves 6 and 15 of the BOSU class youtu.be/vJCex3OdKtE. */
['כפיפת בטן מהארכה לאחור על BOSU',['בטן','זוקפי גב'],['BOSU','מזרן'],'BOSU Extension Crunch',['קראנץ׳ עם הארכה על בוסו'],'x473'],
['מעגלי רגל עליונה בשכיבה על הצד על BOSU',['מרחיקים','ישבן'],['BOSU','מזרן'],'BOSU Side-Lying Top-Leg Circles',['מעגלי רגל על הצד על בוסו'],'x474'],
/* x475-x483 the workout youtu.be/VCcar3MA07w. */
['סקוואט גובלט בקטלבל',['ארבע ראשי','ישבן'],['קטלבל'],'Kettlebell Goblet Squat',['גובלט בקטלבל'],'x475'],
['לאנג׳ לסירוגין עם העברת קטלבל מתחת לרגל',['ארבע ראשי','ישבן'],['קטלבל'],'Alternating Lunge with Kettlebell Pass-Under',['לאנג׳ עם העברה מתחת לרגל'],'x476'],
['ספליט סקוואט עם קטלבל ביד אחת',['ארבע ראשי','ישבן'],['קטלבל'],'Offset Kettlebell Split Squat',['ספליט סקוואט בקטלבל'],'x477'],
['דדליפט רומני בקטלבל',['ירך אחורית','ישבן'],['קטלבל'],'Kettlebell Romanian Deadlift',['רומני בקטלבל'],'x478'],
['חתירה ביד אחת בקטלבל עם תמיכה',['רחב גבי','מעוינים וטרפז אמצעי'],[Q.kb,Q.raised],'Supported One-Arm Kettlebell Row',['חתירה בקטלבל ביד אחת'],'x479'],
['לחיצת כתפיים בקטלבל בשתי ידיים',['כתפיים','יד אחורית'],['קטלבל'],'Two-Hand Kettlebell Overhead Press',['לחיצה מעל הראש בקטלבל'],'x480'],
['חתירה אנכית בקטלבל',['כתפיים','טרפז עליון'],['קטלבל'],'Kettlebell Upright Row',['חתירה לסנטר בקטלבל'],'x481'],
['פשיטת מרפקים בשכיבה עם קטלבל','יד אחורית',['קטלבל','מזרן'],'Lying Kettlebell Triceps Extension',['פשיטת מרפקים בקטלבל'],'x482'],
['גובלט סקוואט חזרה וחצי','ארבע ראשי',['קטלבל'],'1½ Rep Kettlebell Goblet Squat',['סקוואט חזרה וחצי','גובלט אחד וחצי'],'x483'],
/* x484-x485 the workout youtu.be/L-opex-puregym. */
['גשר ישבן ברגל אחת','ישבן',['משקל גוף'],'Single-Leg Glute Bridge',['גשר על רגל אחת','גשר ישבן רגל אחת'],'x484'],
['סקוואט פיסטול',['ארבע ראשי','ישבן'],['משקל גוף'],'Pistol Squat',['פיסטול','סקוואט על רגל אחת'],'x485'],
/* x486-x486 the workout youtu.be/L-opex-puregym. */
['פיסטול עם משקל נגדי',['ארבע ראשי','ישבן'],['קטלבל'],'Counterbalance Pistol Squat',['פיסטול עם קטלבל','פיסטול משקל נגדי','סקוואט על רגל אחת עם משקל'],'x486'],
/* x487-x488 the workout youtu.be/L-opex-puregym. */
['זחילת דוב',['בטן','כתפיים'],['משקל גוף'],'Bear Crawl',['זחילה','קרול','זחילה על ארבע','Crawl'],'x487'],
['חצי טורקיש גט אפ',['בטן','כתפיים'],['קטלבל'],'Half Turkish Get Up',['חצי טורקיש','חצי גט אפ','Half Get Up'],'x488'],
/* x489-x489 the workout youtu.be/L-opex-puregym. */
['ת׳ראסטר ביד אחת עם משקולת',['ארבע ראשי','כתפיים'],['משקולות יד'],'Single Arm Dumbbell Thruster',['ת׳ראסטר ביד אחת','ת׳ראסטר עם משקולת','Single Arm Thruster','Dumbbell Thruster'],'x489'],
/* x490-x490 the workout youtu.be/L-opex-puregym. */
['גשר ישבן עם רגליים על ספסל','ישבן',['ספסל'],'Glute Bridge with Feet on a Bench',['גשר על ספסל','גשר ישבן על ספסל','גשר עם רגליים על ספסל','Bench Glute Bridge','Feet-Elevated Glute Bridge'],'x490'],
/* x491-x492 the workout youtu.be/L-swissball. */
['כפיפת ברכיים על כדור פיזיו','ירך אחורית',[Q.bw,'כדור פיזיו'],'Stability Ball Hamstring Curl',['כפיפת ברכיים בכדור','המסטרינג קרל על כדור'],'x491'],
['סקוואט קיר עם כדור פיזיו','ארבע ראשי',[Q.bw,'כדור פיזיו'],'Stability Ball Wall Squat',['סקוואט עם כדור לקיר','סקוואט כדור קיר'],'x492'],
/* x493-x495 the workout youtu.be/L-swissball. */
['כפיפות בטן על כדור פיזיו','בטן',[Q.bw,'כדור פיזיו'],'Stability Ball Crunch',['קראנץ׳ על כדור','כפיפות בטן בכדור'],'x493'],
['שכיבת סמיכה ופייק על כדור פיזיו',['חזה','בטן'],[Q.bw,'כדור פיזיו'],'Stability Ball Push-Up to Pike',['שכיבת סמיכה עם פייק על כדור','פוש אפ ופייק על כדור'],'x494'],
['פלאנק עם רגליים על כדור פיזיו','בטן',[Q.bw,'כדור פיזיו'],'Stability Ball Feet-Elevated Plank',['פלאנק רגליים על כדור','פלאנק על כדור פיזיו'],'x495'],
/* x496-x497 the workout youtu.be/L-swissball-alt. */
['לחיצת חזה עם משקולות על כדור פיזיו','חזה',['משקולות יד','כדור פיזיו'],'Stability Ball Dumbbell Chest Press',['לחיצת חזה על כדור','לחיצת משקולות על כדור פיזיו'],'x496'],
['רול אאוט על כדור פיזיו','בטן',[Q.bw,'כדור פיזיו'],'Stability Ball Rollout',['גלגול קדימה על כדור','רולאאוט על כדור פיזיו'],'x497'],
/* x498-x498 the workout youtu.be/L-swissball-alt2. */
['פשיטת גו על כדור פיזיו','זוקפי גב',[Q.bw,'כדור פיזיו'],'Stability Ball Back Extension',['הרמת גב על כדור','בק אקסטנשן על כדור'],'x498'],
/* x499-x499 the workout youtu.be/L-swissball. */
['מעגלים בפלאנק על כדור פיזיו','בטן',[Q.bw,'כדור פיזיו'],'Stability Ball Plank Circles',['ערבול הסיר','מעגלים באמות על כדור'],'x499'],
/* x500-x500 the workout youtu.be/L-swissball-alt3. */
['לחיצת חזה ופרפר עם משקולות על כדור פיזיו','חזה',['משקולות יד','כדור פיזיו'],'Stability Ball Dumbbell Press and Fly',['לחיצה ופרפר על כדור','לחיצת חזה + פרפר על כדור'],'x500'],
/* x501-x503 the workout youtu.be/L-l100-w1. */
['חוטב עצים עם כדור כוח','אלכסונים',['כדור כוח'],'Medicine Ball Woodchop',['חיתוך עצים עם כדור כוח','וודצ׳ופ עם כדור כוח'],'x501'],
['לאנג׳ צידי עם כדור כוח',['ארבע ראשי','מקרבים'],['כדור כוח'],'Medicine Ball Lateral Lunge',['לאנג׳ הצידה עם כדור כוח','סייד לאנג׳ עם כדור'],'x502'],
['פלאנק ג׳קס עם מיני-בנד','בטן',[Q.bw,'מיני-בנד'],'Banded Plank Jacks',['פתיחות רגליים בפלאנק עם מיני-בנד','פלאנק ג׳קס בגומייה'],'x503'],
/* x504-x504 the workout youtu.be/L-l100-w1. */
['הרמת רגל בשכיבה על הצד עם מיני-בנד','מרחיקים',[Q.bw,'מיני-בנד'],'Propped Side-Lying Banded Leg Raise',['הרחקת ירך בשכיבה על הצד עם מיני-בנד','הרמת רגל צידית בגומייה, נשען על היד'],'x504'],
/* x505-x506 the workout youtu.be/L-l100-w2. */
['משיכת שכמות במתח',['רחב גבי','טרפז עליון'],['מתח'],'Scapular Pull-Up',['משיכת שכמות על מוט מתח','מתח שכמות'],'x505'],
['לחיצת חזה ב-TRX','חזה',['רצועות TRX'],'TRX Chest Press',['לחיצת חזה ברצועות','לחיצת חזה ברצועות TRX'],'x506'],
/* x507-x507 the workout youtu.be/L-l100-w1. */
['בעיטת חמור עם גומייה','ישבן',['גומייה','מזרן'],'Banded Donkey Kick',['בעיטת ישבן בגומייה על הידיים והברכיים'],'x507'],
/* x508-x508 the workout youtu.be/L-l100-w2. */
['סקוואט ב-TRX',['ארבע ראשי','ישבן'],['רצועות TRX'],'TRX Squat',['סקוואט בעזרת רצועות','סקוואט ברצועות TRX'],'x508'],
/* x509-x511 the workout youtu.be/L-l100-w2. */
['סקוואט קדמי בפולי','ארבע ראשי',['פולי'],'Cable Front Squat',['פרונט סקוואט בפולי','סקוואט קדמי בכבל'],'x509'],
['סקוואט קדמי בסמית׳','ארבע ראשי',['סמית׳'],'Smith Machine Front Squat',['פרונט סקוואט בסמית׳','סקוואט קדמי במכונת סמית׳'],'x510'],
['פשיטת גב במכונה, בישיבה','זוקפי גב',['מכונה'],'Seated Back Extension Machine',['מכונת פשיטת גב','בק אקסטנשן במכונה'],'x511'],
/* x512-x517 the workout youtu.be/L-l100-w2. */
['דדליפט מזוודה עם מוט','ירך אחורית',['מוט'],'Barbell Suitcase Deadlift',['דדליפט צד אחד עם מוט','סוטקייס דדליפט'],'x512'],
['כפיפת בטן הפוכה בפולי','בטן',['פולי'],'Cable Reverse Crunch',['ריברס קראנץ׳ בפולי','משיכת ברכיים לחזה בפולי'],'x513'],
['חתירה אנכית בסמית׳','כתפיים',['סמית׳'],'Smith Machine Upright Row',['אפרייט רואו בסמית׳','חתירה לסנטר בסמית׳'],'x514'],
['כפיפת ברכיים ב-TRX','ירך אחורית',['רצועות TRX'],'TRX Hamstring Curl',['כפיפת ברכיים ברצועות','המסטרינג ב-TRX'],'x515'],
['סקוואט על רגל אחת ב-TRX','ארבע ראשי',['רצועות TRX'],'TRX Single Leg Squat',['סקוואט רגל אחת ברצועות','סקייטר סקוואט ב-TRX'],'x516'],
['דדליפט רומני בפולי','ירך אחורית',['פולי'],'Cable Romanian Deadlift',['רומני בפולי','ציר ירך בפולי'],'x517'],
/* x518-x521 the workout youtu.be/L-l100-w2. */
['בעיטה לאחור בעמידה עם מיני-בנד','ישבן',[Q.bw,'מיני-בנד'],'Standing Mini Band Kickback',['בעיטה לאחור בעמידה עם מיני-גומייה','בעיטת ישבן בעמידה עם גומייה'],'x518'],
['הרמת גב הפוכה במכונה','ישבן',['מכונה'],'Reverse Hyper Machine',['ריברס היפר במכונה','ריברס היפר'],'x519'],
['סקוואט בולגרי עם מוט',['ארבע ראשי','ישבן'],['מוט','ספסל'],'Barbell Bulgarian Split Squat',['בולגרי עם מוט','ספליט סקוואט בולגרי במוט'],'x520'],
['כפיפה צידית בפולי','אלכסונים',['פולי'],'Cable Side Bend',['סייד בנד בפולי','הטיה לצד בפולי'],'x521'],
/* x522-x522 the workout youtu.be/L-l100-w2. */
['הרמת ברכיים לצד בתלייה',['בטן','אלכסונים'],['מתח'],'Hanging Oblique Knee Raise',['הרמת ברכיים באלכסון בתלייה','ברכיים לצדדים על מתח'],'x522'],
/* x523-x526 the workout youtu.be/L-l100-w2. */
['הרמת ידיים לצורת Y ב-TRX',['כתפיים','מעוינים וטרפז אמצעי'],['רצועות TRX'],'TRX Y Fly',['הרמת Y ב-TRX','פרפר Y ברצועות'],'x523'],
['לאנג׳ עם רגל אחורית ב-TRX',['ארבע ראשי','ישבן'],['רצועות TRX'],'TRX Suspended Lunge',['לאנג׳ ב-TRX','סקוואט בולגרי ב-TRX'],'x524'],
['לאנג׳ לאחור עם מוט',['ארבע ראשי','ישבן'],['מוט'],'Barbell Reverse Lunge',['לאנג׳ אחורי עם מוט','צעד לאחור עם מוט'],'x525'],
['כפיפת ברך בשכיבה על הבטן עם גומייה','ירך אחורית',['גומייה'],'Band Prone Single-Leg Hamstring Curl',['כפיפת ברך עם גומייה','המסטרינג בגומייה בשכיבה'],'x526'],
/* x527-x527 the workout youtu.be/L-l100-w2. */
['כפיפה צידית עם מוט','אלכסונים',['מוט'],'Barbell Side Bend',['סייד בנד עם מוט','הטיה לצד עם מוט'],'x527'],
/* x528-x528 the workout youtu.be/L-l100-w2. */
['דדליפט על רגל אחת עם משקולת ביד הנגדית','ירך אחורית',['משקולות יד'],'Single-Leg Romanian Deadlift, One Dumbbell in the Opposite Hand',['סינגל לג rdl משקולת אחת','contralateral rdl'],'x528'],
/* x529-x529 the workout youtu.be/L-l100-w2. */
['הטחת כדור כוח לרצפה',['בטן','רחב גבי'],['כדור כוח'],'Medicine Ball Slam',['בול סלאם','ball slam'],'x529'],
/* x530-x530 the workout youtu.be/L-l100-w2. */
['סקוואט עם משקולת בכל יד',['ארבע ראשי','ישבן'],['משקולות יד'],'Dumbbell Squat',['סקוואט משקולות','dumbbell squat'],'x530']
];

const list=RAW.map(function(r,i){
  /* A row may name ONE muscle or several. Six of the last seven work two -
     a lunge is quadriceps and glutes - and having no way to say so in a row
     is why they were written straight into the JSON, where the build could
     not see them and silently dropped them on its next run. */
  /* The id is the row's position, unless the row names one (a sixth element) -
     for a row whose demo was made under an id before the row existed. */
  const o={id:r[5]||'x'+(i+1),n:r[0],m:Array.isArray(r[1])?r[1].slice():[r[1]],q:r[2]};
  if(r[3])o.en=r[3];
  /* The name in every language. `n` stays the STORED id - the workout log, the
     history and loadKind all key on it - and `t` is what the reader is shown,
     exactly the split the food table uses. */
  if(r[3]){
    const tr=NAMES[r[3]];
    if(!tr)throw new Error(r[3]+': no translations in exercise-names');
    o.t=Object.assign({he:r[0],en:r[3]},tr);
  }
  /* The other words people say for it. Searched, never displayed - the same
     contract the food table's `aka` has, and the reason a lat pulldown that
     was always in the list could not be found by anyone looking for one. */
  if(r[4]&&r[4].length)o.aka=r[4];
  /* How it is done and what goes wrong. Not every exercise has it yet - a
     screen that says nothing is better than one that says something vague. */
  const hw=HOWTO[r[0]];
  if(hw){
    o.s=hw.s;o.k=hw.m;
    /* and the same two lists in every language that has been written.
       Hebrew stays exactly where it is. */
    for(const l of Object.keys(HOWTO_L)){
      const v=HOWTO_L[l][r[0]];
      if(!v)continue;
      if(!Array.isArray(v.s)||!Array.isArray(v.m))
        throw new Error(r[0]+': '+l+' instructions are not two arrays');
      /* A numbered list that loses a step is worse than one nobody wrote. */
      if(v.s.length!==hw.s.length||v.m.length!==hw.m.length)
        throw new Error(r[0]+': '+l+' has '+v.s.length+'/'+v.m.length+ ' lines where Hebrew has '+hw.s.length+'/'+hw.m.length);
      (o.sl||(o.sl={}))[l]={s:v.s,k:v.m};
    }
  }
  return o;
});

/* ── THE FAMILIES ──
   Every row belongs to exactly one movement family, and the family decides
   the row's first muscle: that is where Asaf moved the deadlift to the
   hamstrings and the pullover to the lats. A muscle the row already had
   beyond its first stays as a second one, so the picker keeps finding it
   there. See tools/exercise-families-data.mjs. */
{const seen=new Set();for(const e of list){if(seen.has(e.id))throw new Error(e.id+': two rows with one id');seen.add(e.id);}}
const famOf={};
for(const f of FAMILIES)for(const id of familyIds(f)){
  if(famOf[id])throw new Error(id+' is in two families: '+famOf[id][0]+' and '+f[0]);
  famOf[id]=f;
}
const families={};
for(const f of FAMILIES){
  const t={he:f[0]};FAMILY_LANGS.forEach((l,i)=>{t[l]=f[4+i];});
  families[f[0]]={m:f[1],m2:f[2],t};
}
for(const e of list){
  const f=famOf[e.id];
  if(!f)throw new Error(e.id+' '+e.n+': in no family');
  e.f=f[0];
  /* A muscle the row named after its first stays. The first one, when the
     family moved the row away from it, stays only if the family itself names
     it as a secondary muscle - the pullover still works the chest, the
     deadlift is not a rhomboid exercise. */
  const was=e.m[0];
  e.m=[f[1]].concat(e.m.filter((m,i)=>m!==f[1]&&(i>0||m===was&&f[2].indexOf(m)>=0)));
  if(f[2].length)e.m2=f[2].slice();
  e.eqt=eqtOf(e.id,e.q);
  e.lv=levelOf(e.id,e.eqt);
  /* A stretch is held, not lifted: no sets, no load. Marked so the workout
     generator never fills a muscle's sets with one (genPick skips st). */
  if(STRETCH_FAMILIES.includes(e.f))e.st=1;
  if(EQT.indexOf(e.eqt)<0||LV.indexOf(e.lv)<0)throw new Error(e.id+': bad tag '+e.eqt+'/'+e.lv);
}
for(const id in famOf)if(!list.some(e=>e.id===id))throw new Error(id+' is in a family but not in the list');

const LANGS=['he','en','de','es','fr','it','pt','ja','zh-Hans','zh-Hant','ar'];
for(const e of list){
  if(!e.t)throw new Error(e.n+': no names');
  for(const l of LANGS)if(!e.t[l])throw new Error(e.n+': no '+l+' name');
}
for(const k in families)for(const l of LANGS)if(!families[k].t[l])throw new Error('family '+k+': no '+l+' name');
// nothing named twice, or the picker shows the same movement in two places
const seen={};
for(const e of list){
  if(seen[e.n])throw new Error('two exercises called '+e.n);
  seen[e.n]=1;
}
// and no alias may collide with a name or another alias, or one word would
// silently answer for two movements
const aseen={};
for(const e of list)for(const a of (e.aka||[])){
  if(seen[a])throw new Error('alias "'+a+'" is already an exercise name');
  if(aseen[a])throw new Error('alias "'+a+'" is on both '+aseen[a]+' and '+e.n);
  aseen[a]=e.n;
}

const MUSCLES=[M.chest,M.back,M.lats,M.traps,M.shoulders,M.biceps,M.triceps,M.forearm,
               M.quads,M.hams,M.glutes,M.adduct,M.abduct,M.calves,M.abs,M.obliques,M.lower,M.cardio];
const EQUIP=[Q.bar,Q.db,Q.machine,Q.cable,Q.bw,Q.bar_pull,Q.kb,Q.bench,Q.band,Q.mat,Q.card,Q.ball,
             Q.smith,Q.ez,Q.trap,Q.plate,Q.trx,Q.box,Q.sled,Q.rope,Q.medball,Q.bosu,Q.miniband,Q.raised];

/* every muscle and every equipment an exercise claims has to be one the app
   knows how to draw a filter for */
for(const e of list){
  for(const m of e.m)if(MUSCLES.indexOf(m)<0)throw new Error(e.n+': unknown muscle '+m);
  for(const q of e.q)if(EQUIP.indexOf(q)<0)throw new Error(e.n+': unknown equipment '+q);
}

fs.writeFileSync('data/exercises.json',JSON.stringify({
  taxonomy:'wger (CC-BY-SA 3.0) - muscle and equipment names',
  url:'https://wger.de',
  note:'the list itself is written for this app, not translated',
  built:new Date().toISOString().slice(0,10),
  muscles:MUSCLES,
  equipment:EQUIP,
  levels:LV,
  families,
  exercises:list
}));
const byM={};for(const e of list)byM[e.m[0]]=(byM[e.m[0]]||0)+1;
const withHow=list.filter(e=>e.s).length;
const withAka=list.filter(e=>e.aka).length;
for(const l of Object.keys(HOWTO_L)){
  const names=new Set(list.map(e=>e.n));
  for(const k of Object.keys(HOWTO_L[l]))
    if(!names.has(k))throw new Error(l+' instructions name an exercise that does not exist: '+k);
  const done=list.filter(e=>e.sl&&e.sl[l]).length, could=list.filter(e=>e.s).length;
  console.log('instructions in '+l+': '+done+' of '+could+'   ('+(could-done)+' still Hebrew only)');
}
console.log('exercises: '+list.length+'   with instructions: '+withHow+'   with aliases: '+withAka);
console.log('all in Hebrew: '+list.every(e=>/[֐-׿]/.test(e.n)));
console.log('by muscle: '+MUSCLES.map(m=>m+' '+(byM[m]||0)).join(', '));
console.log('data/exercises.json: '+fs.statSync('data/exercises.json').size+' bytes');
