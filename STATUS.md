# STATUS - מה רץ עכשיו, ואיך ממשיכים

קובץ מצב אחד לכל הסשנים (אסף, 15.12). **כל סשן מעדכן רק את החלק שלו**, בכל אבן דרך, ודוחף מיד.
סשן חדש קורא קודם את `CLAUDE.md`, את הסקיל (`.claude/skills/exercise-animation/SKILL.md`) ואת הקובץ הזה.

**עבודת הכלים** (התהליך המהיר, `tools/sheets/workout.mjs`, ו-`/review` בשרת) נמצאת בענף `worktree-bridge-cse_017EqyLAyUobSZWn8M16PWaZ`, והמצב שלה ב-`STATUS-pipeline.md` שבאותו ענף.

**כלל הקצב של כל לולאת הדגמה - לכל סשן ולכל כלי שבונה לולאות, גם התהליך המהיר (אסף, 15.12 בערב):**
- נקודת המוצא היא הקצב של המאמן: אורך חזרה ממוצע על כמה חזרות רצופות בסרטון המקורי (`tools/sheets/rep-lengths.py`).
- טווח החזרה בהדגמה: **תרגילי שליטה** (פילאטיס, BOSU, בטן, מתיחות) **2.5-4.5 ש' בכל מצב** (אסף, 16.12: לא 2.5-6 - ב-6 של vJCex3OdKtE פסל במפורש את ה-5.5); **כוח וקפיצות 1.5-4 ש'**. קצב של המאמן מחוץ לטווח: הקצה הקרוב.
- שינוי המהירות אחיד, עם השלמת פריימים כשמאטים, 24fps (`tools/sheets/ve-loop.py --target=<s>`).
- בדיקת סיום: **חזרה אחת בדיוק בלולאה**, והאורך ±10% מהאורך שנקבע (`tools/sheets/loop-check.py --rep= --kind=control|strength`). לולאה שנכשלת לא עולה לדף.
- "±10% מהמאמן" בוטל: היה נוקשה מדי, וב-vJCex3OdKtE 15 סתר את רצפת ה-2.5. הפירוט בסקיל, שלב 5 (קצב, בדיקת סיום).

---

## סשן הסיכום החודשי (18.12)

- **ב-dev:** הסיכום החודשי, מסכים 1-10 (מוכן, מגש, טבעת, ההרגשה, מילה, היום, דפוס, תקליט, הליכה, מכתב ממיפ). בלי מסך 11 (כרטיס השיתוף) - אסף פסל את v2 ("נראה כמו כלוב"), צריך רעיון חדש, בלי קרדיטים בלי מילה שלו.
- כניסות: כרטיס ב'אני', מדף בלשונית השבוע, ובערב האחרון של החודש התמונות עולות מהלוח אל הסיכום. משפט החודש (`mo_carry`) חוזר בערבים של החודש הבא.
- הקוד: `tools/patches/month-recap.mjs` (הפיך, `--reverse`) + `tools/patches/month-recap/` (css, js, demo, lang). בדיקה ב-dev: `__devDemoMonth()` בקונסול, ואז הכרטיס ב'אני'.
- **מחכה לאסף:** לנסות בטלפון; רעיון למסך 11; שחרור ל-stable רק ב"כן" שלו.
- אחר כך (ביקש): עיצוב מחדש של מסך היום בסיום יום (IMG_6430) ושל הסרגל התחתון בהיגספילד (IMG_6431).

---

## סשן תרגילים (הדגמות תרגילים מסרטונים)

**עודכן:** 15.12.2026, 17:05 · **יתרת Higgsfield:** 431.29 קרדיטים (תוכנית Starter: עד 2 ג'ובים במקביל) · **סרטון חדש לא מתחילים, ולא מפיקים בלי לשאול אותו קודם** (הסשן השני מפיק עכשיו את סרטון הקטלבל בכלי החדש, והחשבון מרשה 2 הפקות במקביל)

**מה הסשן הזה נוגע בו:** `exercise-sheets/`, `assets/exdemo/` (וגם `stable/assets/exdemo/` באישור), שורת `EX_DEMO`
ב-`dev/index.html` (וב-`index.html` רק לפי הכלל בסקיל), `data/exercises*.json`, `data/exsteps/`, `data/workouts.json`,
הסקיל, `tools/sheets/`, `tools/patches/` ומקורות בניית הספרייה (`tools/build-exercises.mjs`, `tools/exercise-howto*.mjs`,
`tools/exercise-names-3.mjs`, `tools/exercise-families-data.mjs`). ב-15.12, באישור מפורש שלו, גם חלקי החימום והשחרור של
אימון מסרטון ב-`dev/index.html` (`tools/patches/fwl-warm-cool.mjs`) ושני מפתחות שפה (`tools/lang-fit-warm-cool.mjs`), ותגית הציוד
BOSU (`tools/patches/bosu-tag.mjs`, `tools/lang-bosu.mjs`).
**לא נוגע:** `push-server/`, והתהליך המהיר (פקודה אחת, דפי בדיקה ב-R2) - סשן אחר בונה אותם בענף נפרד.

### הסרטונים והשלב של כל אחד

| סרטון | שלב | דף אחרון |
|---|---|---|
| **M0nREQKiAdo** (KayKay, גומייה) | **הושלם, ב-dev** (15.12): x446-x457, הדגמות גם ל-x318 ו-x354, האימון `w-M0nREQKiAdo`: חימום 30/0 (5), עיקרי 45/15 (24), סיום 30/0 (3), שחרור 30/0 (6) - 23 שורות, 31 דק'. בחוץ: 4 (שני הטווחים יוצאים מהפריים), 12, 14, f3, w2, w4, w7 | [retry4.html](https://asafyaniv123-dotcom.github.io/Nutrition-/exercise-sheets/workouts/M0nREQKiAdo/retry4.html) |
| **AnYl6Nk9GOA** (בטן 10 דק') | ב-dev (x434-x445). מחכה לבדיקה של אסף בטלפון | - |
| **vJCex3OdKtE** (BOSU, 20 דק') | **הושלם, ב-dev** (15.12): x458-x474 (כל 17 התרגילים חוץ מהפולסים; 2 ו-3 החזקות), תגית BOSU, האימון `w-vJCex3OdKtE`: 32 מרווחים 30/5 בסדר שלה עם הפולסים, 24 = 23, שחרור x297. המהירויות שאסף בחר: 6 (x473) 4.5 ש', 15 (x474) 3.0 ש', 14 (x472) 2.5 ש'. מחכה לבדיקה בטלפון | [fix-speeds.html](https://asafyaniv123-dotcom.github.io/Nutrition-/exercise-sheets/workouts/vJCex3OdKtE/fix-speeds.html) |
| fJQmoPKvjTg, 3guGRzS1oLA | ב-dev | - |

### מחכה לאסף
1. בדיקה בטלפון של הכול (16.12): `exercise-sheets/workouts/phone-check.html` - בראש מה ייכנס ליציב, שישה אימונים (גם fJQmoPKvjTg ו-VCcar3MA07w), חמש בדיקות נגן, ושורת לולאות: 11 מתוך 127 עם קפיצה בתפר (`tools/sheets/seam-scan.py`, נשמר ב-`exercise-sheets/workouts/seams.json`). התיקון שלהן מחכה לאישורו.
1א. הדמיית מסך אימון חדש (15.12): `exercise-sheets/workouts/overview-mock.html` (נבנה מ-`overview-mock.mjs`) - 6 רכיבים × 2 גרסאות, M0nREQKiAdo ו-AnYl6Nk9GOA, הכול מתחיל "לא נבחר". אחרי הבחירה: הנבחר ל-dev, 11 שפות. האפליקציה לא נגעה.
1ב. נגן האימון (15.12) - ב-dev: הקודם · עצור · הבא בכפתורים עגולים, "סיום האימון" כקישור מתחת (בחר א), בעשר השניות האחרונות ההדגמה הבאה בחלון קטן בתוך ההדגמה (בחר 2), והפס יורד חלק. `tools/patches/player-skip.mjs` (--undo מחזיר בייט לבייט), מפתח אחד חדש `tools/lang-player-skip.mjs`, נבדק ב-he/en/ar ב-`tools/sheets/browser/walkPlayer.cjs`. מחכה: שיבדוק בטלפון; ביציב רק בשחרור. תוקן 15.12: במצב "הקטן" לא הייתה דרך לסגור - עכשיו × ליד הכפתור כשהשעון עצור (`tools/patches/pill-close.mjs`).
**ההחלטות שלו נשמרות בריפו (אסף, 16.12).** כל דף שנשלח אליו עולה לשרת הביקורת (`tools/sheets/review-put.mjs`, הקישור בלי המפתח) עם `post`, כך שכל לחיצה ו"שלח" נשמרים שם. `tools/sheets/review-watch.sh` (תחת Monitor) קורא כל 90 שניות את הדפים שב-`exercise-sheets/review-pages.json` דרך `tools/sheets/review-save.mjs`, וכשמשהו השתנה נכתב `decisions-<דף>.json` ליד הדף (שם, קישור, החלטה, הערה מילה במילה) - ואז commit לפי נתיב ו-push מיד. בתחילת כל דיווח: ציטוט ההערות שלו מהלחיצה האחרונה ומה נעשה בכל אחת. דפים פתוחים בשרת: מחולל האימונים, הדמיית מסך האימון, phone-check.
**השחרור מחכה ל-x476 (אסף, 16.12).** x476 (לאנג׳ עם העברת קטלבל, w-VCcar3MA07w סבב 2) נשאר באימון ולא מוחלף בשום תרגיל - ההחלפה הזמנית ב-x141 (81e49a8) בוטלה. הסשן השני בודק איך לבנות לו לולאה מההדגמה הקיימת, בלי קרדיטים. לא משחררים אימון שיש בו תרגיל בלי הדגמה, וגם לא מוציאים אותו מהשחרור. כשההדגמה נכנסת ל-dev: לבדוק את אימון הקטלבל, ואז ריצה יבשה מעודכנת ורשימת השחרור, ו"כן" שלו לפני --go.
1ו. 16.12 אחרי phone-check: "לדלג על המנוחה" על כפתור הבא במנוחה, ב-dev (6ae17f7, `tools/patches/player-skiprest.mjs`). כלל: אין תרגיל בלי הדגמה באימון - x476 מחכה להדגמה (ראו למעלה); המחולל באפליקציה כבר בוחר רק מ-exShown (עם הדגמה); 80 בלי הדגמה ב-TODO.md. ריצה יבשה של release.sh הוצגה לו - מחכים ל"כן" שלו לפני --go (ול-x476 לפני כן: VCcar נכנס ליציב בשחרור).
1ד. 11 הלולאות עם קפיצה (16.12): הוחלפו ב-dev 9 שאישר (5a7517c, EX_DEMO v2, `tools/patches/seam-fix-v2.mjs`): x407 x423 x426 x454 x462 x392 x393 x395, ו-x192 כתמונה עומדת. x391 ו-x427 נשארו. נבדק ב-he/en/ar (`tools/sheets/browser/walkLoops.cjs`). ביציב: הקבצים הישנים, עד שחרור.
1ה. מחולל אימונים - מחקר בלבד (16.12): `exercise-sheets/generator/index.html` (נבנה מ-`slots.mjs`) - איך המחולל בוחר היום, כיסוי הספרייה (אין שדה דפוס; מוצע מיפוי 83 המשפחות), אלגוריתם משבצות, 5 אימונים לדוגמה עם מפת חום. כל התיבות "עוד לא נבחר". האפליקציה לא נגעה עד שיבחר. אסף: הגישה נראית נכונה, יחליט על הדף. שלושת החורים בספרייה רשומים ב-TODO.md.
1ג. תוקן ב-dev (16.12): תרגיל בלי הדגמה כבר לא מציג את הקודם - המסגרת אומרת "אין עדיין הדגמה לתרגיל הזה" (11 שפות). `tools/patches/player-nodemo.mjs`, נבדק ב-w-VCcar3MA07w (x476) ב-he/en/ar ב-`tools/sheets/browser/walkNoDemo.cjs`.
2. שחרור ליציב (`./release.sh`): מחכה לו. אחרי כל `--go` מחזירים את הספרייה ואת `workouts.json` של stable (ראו 3348bbb).

### איך ממשיכים מכאן (הפקודות המדויקות)
- **אין סרטון פתוח.** סרטון חדש רק כשאסף אומר (הסשן השני מריץ את סרטון הקטלבל).
- **לולאה חדשה:** אורך החזרה שלה ב-`tools/sheets/rep-lengths.py`, `ve-loop.py --target=<אורך>`, ו-`tools/sheets/loop-check.py`
  חייב לעבור לפני דף (הסקיל, שלב 5).
- **בדיקה בדפדפן:** `node tools/sheets/browser/srv.cjs <repo> 8765` ואז
  `node tools/sheets/browser/walkM.cjs he|en|ar <out.png> w-vJCex3OdKtE` (כותרות החלקים, שורות, הדגמות, הנגן).
- **סרטון חדש:** רק כשאסף אומר. אז הסקיל מהשלב הראשון, או הכלי החדש של הסשן השני אם יהיה מוכן.

### הכנה לחדר כושר (סשן 1, מוט / מכונות / פולי / סמית' / ספסל)
- **ערוץ פסול: OPEX Fitness** (גם OPEX Abbotsford). אסף, 18.12, על gym1 15: "אני לא אוהב בכללי את הסטודיו הזה". לא לוקחים ממנו
  שום קטע. בחפיסות 3 ו-4 אין ממנו אף קטע (נבדק לפי `channel` ב-`01-download.json`). מה שכבר אישר ממנו (gym1 1, 8, 12, 20, gym2 16) נשאר במאגר.
- **בדיקת משפחות:** `exercise-sheets/workouts/L-s1-tools/family-check.mjs <run>... [--write] [--test]` רצה לפני כל חפיסה.
  כרטיס יוצא לבד רק כשבמשפחה שלו כבר יש תרגיל באותו ציוד (הדגמה, קטע מאושר או כרטיס קודם). משפחה שיש בה כבר 3 או יותר: הכרטיס מגיע אליו עם התווית 'כבר יש מהמשפחה הזו:' והוא מחליט (אסף, 18.12). `--test` תופס 5 מ-5 הכפילויות שסימן בחפיסות 1-2.
- המאגר: `exercise-sheets/lists/pool-s1.json` (26 אחרי חפיסות 1-2). ההחלטות: `exercise-sheets/workouts/L-s1-*/w/decisions-gate.json`.

### בעיות פתוחות ומה כבר נוסה
- **M0nREQKiAdo 14 (Standing Flys):** בסרטון יש לו סט אחד (1872-1917; כיתוב כל 15 ש' בין 1640 ל-1925), הכי טוב r 1.8. ויתרנו.
- **M0nREQKiAdo 4:** שני טווחים מהסט השני (retry4.html) יוצאים מהפריים - ויתרנו (אסף, 15.12).
- **נשארים בחוץ:** 12, f3, w2, w4, w7, 14. c5 (שכיבה ונשימה) לא נכנס לשחרור.
- **7 ו-2:** נפתרו בלולאה ישירה (7 בקצב שלה, 3.88 ש'; 2 שתי הידיים). הכללים בסקיל, שלב 5.
- **`rep-period.py` נתקע על lag המינימום** בתרגילים עם עצירה (w2, w3, w4, w7). במקרה כזה: `rep-find.py`, רצועות פריימים בעין,
  ואישור עם `clip-ends.py`.
- **`dev/index.html` יוצא CRLF בצ'קאאוט** (core.autocrlf): פאץ' רב-שורות צריך לעקוב אחרי סוף השורה של הקובץ
  (ראו `tools/patches/fwl-warm-cool.mjs`).
- **Higgsfield:** 4 במקביל נדחה ("max 2 concurrent jobs"), בלי חיוב. מריצים בזוגות.

### איך משחזרים קבצים גדולים שלא בריפו
- **מקור 4K:** `$TEMP/rbg/Scripts/python -I -m yt_dlp -f bestvideo -o "$TEMP/yt-<id>/uhd.%(ext)s" https://youtu.be/<id>`
  (M0nREQKiAdo: 3840x2160 av1, 25fps, ‏305 MB). כל הטווחים ב-`exercise-sheets/workouts/<id>/ranges.json` ו-`ve/<n>/range.json`
  הם בשניות על הקובץ הזה.
- **`ve/<n>/clip.mp4`** (הקטעים ב-4K, 59 MB, לא בריפו): `node exercise-sheets/workouts/M0nREQKiAdo/page.mjs` בונה אותם מחדש מ-uhd.
- **`sent.mp4`, `edit.mp4`, `loop*.mp4`** בריפו. תוצאת Higgsfield המקורית: מזהי הג'ובים ב-`runs.txt`, דרך `jobs_wait`.
- **סביבת Python** (`$TEMP/rbg`): ‏`python -m venv $TEMP/rbg` ואז `pip install mediapipe rembg opencv-contrib-python numpy scipy
  pillow onnxruntime rapidocr-onnxruntime yt-dlp`. מודל התנוחה `$TEMP/mp/pose.task` = MediaPipe Pose Landmarker (heavy),
  מהאתר של Google AI Edge.
- **כלי בדיקה בדפדפן:** בריפו, `tools/sheets/browser/` (שימוש בשורה 1 של כל קובץ). צריך playwright-core (משתנה `PW_CORE`) ו-Chrome.
