// A WORD THE APP STILL SAYS TO HER IN THE MASCULINE.
//
// data/he-f.json is built by a rule that fires on an imperative at the START
// of a clause. That rule is right about where an imperative usually stands
// and blind to where it sometimes does: after "+ ", after "ואז", after a full
// stop inside a longer sentence. Four strings got through it, and one of them
// came out HALF turned - "כתבי בפלוס, ואז גרור ללוח" - the first verb hers
// and the second not, which is worse than leaving the sentence alone.
//
// I found those four by rendering every area in the feminine and reading the
// screen. This is that reading, as a check.
//
// WHAT IT ASKS, per key the app can say:
//   if the overlay answers it  -> does the ANSWER still carry a masculine
//                                 word? that is a half-turned sentence.
//   if it does not answer it   -> does the KEY carry one, anywhere, not only
//                                 at the start? that is one the rule missed.
//
// It carries an allow-list, spelled out below, because a list is the thing
// that rots and this one has to be arguable in the open: the app's own voice
// ("חושב…"), impersonal sentences ("צריך לאשר הרשאה"), and adjectives whose
// subject is a masculine noun ("פירוק בטוח", "הגיבוי מוכן"). Those are not
// the app talking to her and must not change.
//
//     node tools/find-masculine-left.mjs [dev/index.html]
//
// Against the overlay as it stood before the four were written by hand it
// reports 4; against the fixed one, 0.
import fs from 'fs';

const SRC = process.argv.find((a) => a.endsWith('.html')) || 'dev/index.html';
const OVERLAY = 'data/he-f.json';
const HEB = '֐-׿';

/* the masculine words that mean the app is addressing HER */
const W = [
  'כתוב','שמור','גרור','בחר','סמן','מחק','ערוך','פתח','סגור','רשום','נסה','צלם',
  'לחץ','קבע','בדוק','אשר','צרף','עצור','שלח','דלג','חזור','סיים','גלול','הוסף',
  'הזן','הקלד','הכנס','התחל','הפעל','העלה','השלם','הרחב','הגדר','הצג','קום','זכור',
  'תקן','חפש','סרוק','בטל','הורד','החלף','מלא',
  /* Added after one of them shipped on the first screen of the reflection:
     it opened with בוא, and this list had never heard of it. Found by
     asking the KEY SET which common masculine forms stand alone in it,
     rather than by adding to the list from memory. */
  'בוא','תן','שים',
  /* ספר is four books and one 'tell me' - the planner's opening line. The
     word is here and the four books are named below, because leaving it
     out is how the verb shipped. */
  'ספר',
  /* המשך is the reflection's own continue button, and a noun in three
     greetings, which are named below. */
  'המשך',
  'הראה','שאל','תאר',
  /* Twenty-one found by reading the first word of every unanswered key,
     which is a bounded question the key set can answer - walking the
     screens had been finding them one at a time. הסר was the one that
     looked like a bug in this file and was not: it simply sat missing from
     this list, beside הוסף, which is here. */
  'הסר','העתק','גע','הבחן','החזק','הישאר','הצפן',
  'התמקד','נקה','סנכרן','עדכן','רד','שכפל','שתף',
  'תכנן','בנה','ותר','הרכב','החזר','הפוך','קצץ',
  /* NOT קרא, and not by an allowance: it names the assistant's own action
     in all three keys that hold it - קרא את היום, קרא {from} עד {to} - the
     same case as קורא above, and the set grows with every tool the
     assistant learns. A list that has to grow with a feature rots. */
  /* DELIBERATELY ABSENT, each for a reason that has to hold on its own,
     because a list is the thing that rots:
       ספר   is the noun in all five keys that hold it - ספר המתכונים
       לך    is the dative, and לְךָ and לָךְ are the same letters unpointed
       שלך   the same, in 47 keys; אותך the same, in 12
       עשה, תדע, תעשה   whose subject is the app or the day, not her */
  'אתה','שאתה','ואתה','תוכל','תרצה','תקבל','תמצא','תבחר','תכתוב','תרשום','תוסיף',
  'מרגיש','נמצא','יכול','צריך','חושב','מתאמן','אוהב','זוכר','מוכן','בטוח','עייף',
  'שורף','קורא','לוקח','אוכל','הולך','עובד','לומד','מחפש','בוחר','כותב',
];
/* THE SECOND PERSON FUTURE, WHICH TAKES A PREFIX THE REST CANNOT.
   These are the members of W that begin with ת and mean "you will …".
   Named rather than pattern-matched: תקן is in W as the IMPERATIVE "fix",
   and a rule that read every ת-word as a future would take it too.

   תלחץ and תסיים were missing, and were found by asking the key set which
   ת-forms it holds behind a Hebrew prefix - not from memory. They cannot be
   derived from the imperatives above either: the rule holds for pa'al and
   pi'el (לחץ -> תלחץ, סיים -> תסיים) and breaks for hif'il, where the vowel
   moves and הוסף gives "תוסף" rather than תוסיף. That is why תוסיף and
   תוכל sit in W by hand. */
const FUT = ['תוכל','תרצה','תקבל','תמצא','תבחר','תכתוב','תרשום','תוסיף','תלחץ','תסיים'];
/* and they are ordinary members of W as well, so a BARE one is caught by the
   ו-boundary like every other word. Leaving them out of W cost a real
   finding: "עצרי את הסט עכשיו. אל תסיים אותו." turns its first verb and not
   its second, which is the shape this whole tool exists for. */
for (const f of FUT) if (!W.includes(f)) W.push(f);
/* THE ו IS PART OF THE BOUNDARY, NOT PART OF THE WORD.
   ו is the commonest prefix in Hebrew and it hid a half-turned sentence in
   plain sight: the reminder card reads "קבעי שעה קבועה, ותקבל תזכורת" -
   קבע turned and ותקבל did not - and the first version of this line asked for
   a NON-Hebrew character in front of the word, which the ו is not. One
   optional ו after the boundary is the whole fix.

   ש IS NOT THE SAME PREFIX, and finding that out is worth more than the bug
   that started it. The profile's recommendation card renders its button as
   "עדכני את היעדים לפי זה" and the line immediately beneath it as "עד
   שתלחץ, שום דבר במעקב לא משתנה." - one card, two genders - and this scan
   called the file clean, because the character in front of תלחץ is ש.

   The obvious repair, allowing ו?כ?ש in front of the WHOLE list, is wrong.
   It took the count to 13 and four of those are not the app addressing her:
   "תרגיל שעובד על אותו שריר" is the EXERCISE working, "מה שצריך להיעלם" is
   impersonal, "האפליקציות שלך כותבים" is the apps writing. ו+verb keeps the
   subject; ש+participle opens a RELATIVE CLAUSE whose subject is the thing
   just named.

   Where ש is unambiguous is in front of a ת-FUTURE - תלחץ, תוסיף, תרשום,
   תרצה, תסיים are second person and nothing else. So it gets its own
   pattern rather than widening the first one. Nine sentences were hiding
   behind that letter, on five screens: the closet's "בגד שתוסיף", the
   streak's "כל דבר שתרשום היום", the weights screen's "מכל אימון שתסיים",
   the journal, and this card. */
const RE  = new RegExp('(^|[^' + HEB + '])ו?(' + W.join('|') + ')(?![' + HEB + '])');
const REF = new RegExp('(^|[^' + HEB + '])ו?כ?ש(' + FUT.join('|') + ')(?![' + HEB + '])');
/* both patterns, asked as one question */
const reHit  = s => RE.test(s) || REF.test(s);
const reFind = s => RE.exec(s) || REF.exec(s);

/* Not the app talking to her. Each one is here for a reason that has to hold
   up on its own, because a list is the thing that rots.

   A WEAKNESS TO KNOW ABOUT: an allowance excuses a whole KEY, not the word it
   was written for, so a key allowed for one reason is invisible if it later
   turns out to carry a different masculine word. One already did - "שאל על
   אוכל — מה יש בזה?" is here because אוכל is food, and nobody noticed that
   שאל is also an imperative to her. The generator turned it anyway, so it did
   not ship, but nothing here would have said so. An allowance should name the
   word it excuses; that is a change to make before this list grows further. */
const ALLOW = new Set([
  /* the privacy text: nouns and what happens to them, nobody is told to do anything */
  "זה כולל: מה שכתבת או אמרת על אוכל, תמונות של אוכל ותוויות, בקשות במסך הבית ובתכנון, הקלטות קול, האימונים והשיחה עליהם, תמונות של בגדים בארון, סיכום השבוע והתשובות של מיפ. חלק מזה נשלח מעצמו, למשל כדי להכין את סיכום השבוע.",
  "הגיבוי מוצפן עוד בטלפון, ונשמר מוצפן אצל Cloudflare. המפתח שלו שמור בשרת שלנו, כדי שהכול יחזור בטלפון חדש. טכנית אנחנו יכולים לפתוח אותו, ואנחנו לא עושים את זה. אפשר למחוק את הגיבוי בהגדרות.",
  "חיפוש אוכל וברקוד: נשלחים ל־Open Food Facts.",
  "אפשר לכבות את השליחה ל־AI בכל רגע בהגדרות. חלק מהדברים, כמו רישום אוכל, לא יעבדו בלי AI. מחיקת האפליקציה מוחקת את מה ששמור בטלפון, ואת הגיבוי מוחקים לפני כן בהגדרות.",
  "תיקון של אוכל שנרשם לא נכון: נשמר 90 יום, כדי לשפר את הזיהוי.",
  /* the closet (31 Dec): the subject is the look or the background, not her */
  'הלוק הזה כבר שמור', 'הרקע יורד לבד. בפעם הראשונה זה לוקח קצת יותר זמן.', 'לוק ששומרים מחכה כאן, ויכול לחזור בבוקר אחר.',
  /* ספר the NOUN. The fifth key holding that word - ספר לי מה יש לך בשבוע -
     is the verb, and is not here. */
  '+ הוסף ספר','ספר המתכונים','ספר המתכונים ריק','✓ סיימת לקרוא ספר זה',
  'אין כרגע ספר פתוח.',                                         /* the home bar: no book open */
  /* המשך the NOUN - a continuation, not an instruction. */
  'המשך יום טוב','שיהיה המשך יום מצוין',
  'כאב בגב תחתון בדדליפט או סקוואט: עצור לגמרי. אלה התרגילים שבהם המשך פוגע.',
  /* runs from the watch (2 Jan): the app reading, and the connection working */
  'קורא עכשיו…', 'החיבור עובד באפליקציה לאייפון. לדפדפן אפל לא נותנת גישה.',
  'חושב…',                                                     /* the app thinking */
  'חושב מהחלבון שהמוצר מצהיר עליו ומהערך ל־100 גרם — לא הערכה.',/* the app thinking */
  'מחפש','מחפש…','מחפש גם לפי המשמעות…',                        /* the app searching */
  'קורא את הספרות…','קורא את התמונה…','קורא מה כתבת…',           /* the app reading */
  'מסתכל על התמונה…',                                           /* the app looking */
  'כותב את מה שאמרת',                                          /* the app writing */
  'כותב לך על השבוע',                                           /* the app writing */
  'פירוק בטוח',                                                 /* adjective on פירוק */
  /* The approved rewording of 29 Oct (audit items 10-60). Each word below
     names something other than her: */
  'קורא את היום','קורא את היעדים שלך',                          /* Mip reading - the status line, not an order */
  'החישוב יצא נמוך מדי, אז העליתי את היעד למינימום בטוח',       /* בטוח: adjective on מינימום */
  'עדיף אימון קצר שקרה מאשר אימון מלא שלא קרה.',                 /* מלא: adjective on אימון */
  'מספרים לו מה יש השבוע, והוא בונה לו״ז מלא. אחר כך מאשרים מה נכנס.', /* מלא: adjective on לו״ז */
  'זה יוצא בערך {n} סטים לשריר בשבוע, ולגדילה צריך לפחות {lo}. עוד אימון, או עוד עשרים דקות, יסגרו את הפער.', /* צריך: impersonal */
  'השעון והאפליקציות שלך כבר מעדכנים את אפליקציית בריאות, אז רק אותה צריך לחבר:', /* צריך: impersonal */
  'זה יכול להיות רגע, מקום, אדם, משהו שעשית — או פשוט תמונה שמזכירה לך את היום שעבר עליך.', /* יכול: its subject is זה */
  'משהו ששינה לך את ההרגשה, את המחשבות או את המשך היום.',        /* המשך: the noun, the rest of the day */
  'הגיבוי מוכן',                                                /* adjective on גיבוי */
  'מוכן מראש',                                                 /* adjective on the planned dish, beside its name */
  'השבוע מוכן. התפריט של היום מחכה כאן.',   /* the menu waits, not her */
  'הסיכום השבועי שלך מוכן',                                     /* adjective on הסיכום */
  'הסיכום של {m} מוכן','מוכן לצפייה',                           /* the monthly recap: adjective on הסיכום */
  'אני עדיין חושב על {m}.',                                     /* Mip speaking - he, whoever is reading */
  'לא הצלחתי לטעון את קורא הספרות. אפשר להקליד אותן למטה.',      /* קורא הספרות = the reader */
  'הסרטון לא נמצא על המכשיר. אפשר להקליט חדש.',                 /* subject הסרטון */
  'המוצר {code} לא נמצא במאגר.','לא נמצא במאגר.',               /* subject המוצר */
  'המודול הזה נמצא בפיתוח','זה תמיד עובד.','לאן זה הולך',        /* subject is a thing */
  'איך זה עובד?',                                               /* subject is the area */
  'בים חושב…',                                                  /* Beem is he, whoever is reading */
  'כדי לקבל תזכורת בטלפון, צריך להוסיף את האפליקציה למסך הבית.', /* impersonal */
  'הרגעים היפים מתחבאים ביומיום. צריך רק לפקוח עיניים.',          /* impersonal: the month's opening line, Asaf's own (25 Dec) */
  'רגע לזכור את הרגעים היפים שממלאים את היומיום. חלקם היו ברורים, ולחלקם היה צריך לעצור כדי להבחין.', /* impersonal, likewise */
  'צריך לפחות 2 אימונים לגרף',                                  /* impersonal */
  'צריך להתחבר שוב ליומן',                                      /* impersonal: the calendar needs reconnecting */
  'צריך משקל גוף בפרופיל כדי להעריך שריפה.',                    /* impersonal */
  'כדי לקבל התראה על מסך הטלפון צריך לאשר הרשאה.',              /* impersonal */
  'מה צריך להביא, עם מי, מה להגיד, מה לא לשכוח...',             /* impersonal */
  'מה החודש צריך להחזיק, ומתי',                                 /* subject החודש */
  'בזמן הריון והנקה הגוף צריך יותר, ולכן לא מורידים קלוריות.',  /* subject הגוף */
  'עד שקיימת גרסת האפליקציה, קיצור דרך באייפון יכול לשלוח את הצעדים לשרת. זה פיגום לבדיקות, לא חלק מהמוצר.',
  'זה יכול להיות רגע, מקום, אדם, משהו שעשית — או פשוט תמונה שמרגישה כמו היום שעבר עליך.',
  'שאל על אוכל — מה יש בזה?','אוכל','קפה ואוכל',                /* אוכל = food */
  'הערכה של גודל המנה. תקן אם צריך, וזה ייזכר.',                /* צריך impersonal */
  'תרגיל שלא מרגיש נכון אחרי שתי ניסיונות — החלף אותו היום ותברר אחר כך.',
  /* the same sentence after its grammar was fixed (שני ניסיונות, ותבדוק) - the
     allowance above rotted with the old wording. מרגיש is the EXERCISE feeling
     wrong; the overlay turns החלף and ותבדוק, the two verbs that are hers. */
  'תרגיל שלא מרגיש נכון אחרי שני ניסיונות — החלף אותו היום, ותבדוק את זה אחר כך.',
  'קורא מה אכלת…',                                              /* the app reading */
  'מחפש במאגר המזונות…',                                        /* the app searching */
  'מיפ חושב…',                                                  /* Mip is he, whoever is reading */
  'כתוב לפחות מספר אחד.',                                       /* מספר = a number */
  'לאן הולך הזמן',
  /* the pain answers (30 Dec): a muscle, the pain or the load is the subject, or it is a noun */
  'שריר תפוס או עייף','לעצור רגע לפני יישור מלא','לדחוף דרך כאב חד יכול להחמיר אותו.','שריר עייף צריך קצת יותר זמן',
  'אפשר להוסיף שוב כשזה מרגיש טוב.','הכאב בא עם לחץ בחזה, קוצר נשימה או סחרחורת?',
  /* מלא here is the ADJECTIVE - full width - not the imperative "fill".
     It only became visible when the boundary learned to read past a ו, and
     it is the one false positive that cost. */
  'החזק את הברקוד בתוך המסגרת, קרוב ומלא רוחב',
  'בוקר מלא באנרגיה',
  'גיבוי מלא עם התמונות',
  'עדיף אימון קצר שהיה מאשר אימון מלא שלא.',
  'אין בשבוע הזה יום מנוחה. ההמלצה הכי עקבית בתחום: יום מנוחה מלא אחד בשבוע.',   /* מלא: adjective on יום */
  'איך העולם באמת עובד',
  /* the first-run area cards (21 Oct 2026) */
  'אימון מוכן כשאין כוח לחשוב',                                 /* adjective on אימון */
  'הדברים שעושים לך טוב, ולאן הזמן שלך באמת הולך.',             /* subject הזמן */
  'מספרים לי מה צריך לקרות, ואני עוזר לסדר את היום והשבוע.',    /* Beem speaking of himself */
  'מי שמתאמן כדי לגדול נמצא בדרך כלל בין {lo} ל־{hi} סטים לשריר בשבוע. זה טווח, לא ציון — וריצה או שחייה לא נמדדות בו.',
  'שקילה אחת ביום, באותה שעה. אחרי כשבוע יופיע כאן קו שמראה לאן זה הולך — משקל יומי בודד הוא בעיקר מים.',
  'עוד {n} ימים ואפשר יהיה לומר לאן זה הולך. עד אז זה בעיקר מים.',
  'אם זה קורה שלושה אימונים ברצף — הבעיה היא שינה, אוכל או עומס, לא האימון.',
  'כבר שמור',
  'הפסים לא נקראו. קורא את הספרות…',
  'אם גם זה לא הולך: השלם את הסטים שנשארו במשקל שאתה שולט בו והפסק שם.',
  /* A BUTTON'S NAME is not an imperative addressed to her. "press Scan" and
     "press Search" quote a label; the word inside the quote belongs to the
     button, not to the sentence, and turning it would rename the button. */
  'ואז לחץ סרוק',
  'אבל זה לא מסתדר עם ספרת הביקורת. תקן מה שצריך ולחץ חפש.',
  /* and אוכל here is food, which the word list cannot tell from "you eat" */
  'לא זיהיתי אוכל בתמונה. נסה מקרוב יותר, או כתוב מה אכלת.',
  /* the automatic backup (30 Nov): צריך impersonal, and לוקח whose subject is the restore */
  'אין חיבור לאינטרנט. צריך אותו רק לכניסה הראשונה.',            /* צריך: the connection is needed */
  'מאז {date} שום דבר לא נשמר. צריך להתחבר שוב, וכל מה שחסר יעלה.', /* צריך: impersonal */
  'צריך להתחבר שוב, וכל מה שחסר יעלה.',                          /* צריך: impersonal */
  'להתנתק? הגיבוי נשאר בענן, וכדי להמשיך להשתמש באפליקציה צריך להתחבר שוב.', /* צריך: impersonal */
  'אפשר להשאיר את הטלפון פתוח. זה לוקח כמה דקות.',                /* לוקח: "it takes", the restore */
]);

function keysOf(src) {
  const s = fs.readFileSync(src, 'utf8');
  const keys = new Set();
  const re = /_t\(\s*(['"])((?:[^'"\\]|\\.)*?)\1/g;
  let m;
  while ((m = re.exec(s))) {
    let k = m[2];
    try { k = JSON.parse('"' + k.replace(/"/g, '\\"').replace(/\\'/g, "'") + '"'); } catch {}
    keys.add(k);
  }
  return [...keys];
}

let over = {};
try { over = JSON.parse(fs.readFileSync(OVERLAY, 'utf8')); } catch {}

const half = [], missed = [];
for (const k of keysOf(SRC)) {
  if (ALLOW.has(k)) continue;
  const v = over[k];
  if (v !== undefined) { if (reHit(v)) half.push([k, v]); }
  else if (reHit(k)) missed.push(k);
}

for (const [k, v] of half) console.log('  half turned  ' + v);
for (const k of missed)     console.log('  still his    ' + k);

const n = half.length + missed.length;
console.log(n
  ? '\n' + n + ' string(s) the app still says to her in the masculine' +
    ' (' + half.length + ' half turned, ' + missed.length + ' untouched)'
  : '  none — every sentence the app addresses her with is hers.');
process.exit(n ? 1 : 0);
