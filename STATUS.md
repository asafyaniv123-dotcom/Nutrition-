# STATUS - מה רץ עכשיו, ואיך ממשיכים

קובץ מצב אחד לכל הסשנים (אסף, 15.12). **כל סשן מעדכן רק את החלק שלו**, בכל אבן דרך, ודוחף מיד.
סשן חדש קורא קודם את `CLAUDE.md`, את הסקיל (`.claude/skills/exercise-animation/SKILL.md`) ואת הקובץ הזה.

**עבודת הכלים** (התהליך המהיר, `tools/sheets/workout.mjs`, ו-`/review` בשרת) נמצאת בענף `worktree-bridge-cse_017EqyLAyUobSZWn8M16PWaZ`, והמצב שלה ב-`STATUS-pipeline.md` שבאותו ענף.

---

## סשן תרגילים (הדגמות תרגילים מסרטונים)

**עודכן:** 15.12.2026, 16:29 · **יתרת Higgsfield:** 431.29 קרדיטים (תוכנית Starter: עד 2 ג'ובים במקביל) · **סרטון חדש לא מתחילים, ולא מפיקים בלי לשאול אותו קודם** (הסשן השני מפיק עכשיו את סרטון הקטלבל בכלי החדש, והחשבון מרשה 2 הפקות במקביל)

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
| **vJCex3OdKtE** (BOSU, 20 דק') | **ב-dev** (15.12): x458-x471 (1 2 3 4 7 8 9 10 12 13 16 19 21 23; 2 ו-3 החזקות), תגית BOSU, האימון `w-vJCex3OdKtE`: 26 מרווחים 30/5 בסדר שלה עם הפולסים, 24 = 23, שחרור x297. **6, 14, 15 מחכים לדף התיקון** (חזרה אחת באורך שלה; 14 הוא חיבור, מתחיל "נדחה"); 11 (פולסים של 6) נכנס עם 6 | [fix-reps.html](https://asafyaniv123-dotcom.github.io/Nutrition-/exercise-sheets/workouts/vJCex3OdKtE/fix-reps.html) |
| fJQmoPKvjTg, 3guGRzS1oLA | ב-dev | - |

### מחכה לאסף
1. **vJCex3OdKtE 6, 14, 15**: ✅/❌ על fix-reps.html. 14 מתחיל "נדחה": אין בתוצאה חזרה רציפה בלי העצירה, והלולאה היא חיבור של הירידה והעלייה.
2. בדיקה בטלפון של האימונים AnYl6Nk9GOA ו-M0nREQKiAdo ב-dev (כולל החימום והשחרור).
3. שחרור ליציב (`./release.sh`): מחכה לו. אחרי כל `--go` מחזירים את הספרייה ואת `workouts.json` של stable (ראו 3348bbb).

### איך ממשיכים מכאן (הפקודות המדויקות)
- **אחרי ההחלטה על 6, 14, 15:** כל מאושר = `ve/<dir>/loop-rep.mp4` (dirs ב-`loops-now.json`) ל-`assets/exdemo/`, שורות
  ספרייה x472 (6), x473 (14), x474 (15) בדפוס של `tools/patches/x458-x471-*` (תגית `['BOSU','מזרן']`), split, EX_DEMO, ובאימון
  (`w-vJCex3OdKtE.mjs --undo`, עריכה, ושוב): 6 ואחריו 11 (=6) אחרי ה-pulse של 4; 14 ו-15 בכל צד אחרי 13. בדיקת שפות, walkM.
- **לולאה חדשה:** אורך החזרה שלה ב-`tools/sheets/rep-lengths.py`, `ve-loop.py --target=<אורך>`, ו-`tools/sheets/loop-check.py`
  חייב לעבור לפני דף (הסקיל, שלב 5).
- **בדיקה בדפדפן:** `node tools/sheets/browser/srv.cjs <repo> 8765` ואז
  `node tools/sheets/browser/walkM.cjs he|en|ar <out.png> w-vJCex3OdKtE` (כותרות החלקים, שורות, הדגמות, הנגן).
- **סרטון חדש:** רק כשאסף אומר. אז הסקיל מהשלב הראשון, או הכלי החדש של הסשן השני אם יהיה מוכן.

### בעיות פתוחות ומה כבר נוסה
- **M0nREQKiAdo 14 (Standing Flys):** בסרטון יש לו סט אחד (1872-1917; כיתוב כל 15 ש' בין 1640 ל-1925), הכי טוב r 1.8. ויתרנו.
- **M0nREQKiAdo 4:** שני טווחים מהסט השני (retry4.html) יוצאים מהפריים - ויתרנו (אסף, 15.12).
- **נשארים בחוץ:** 12, f3, w2, w4, w7, 14. c5 (שכיבה ונשימה) לא נכנס לשחרור.
- **7 ו-2:** נפתרו בלולאה ישירה (7 בקצב שלה, 3.88 ש'; 2 שתי הידיים). הכללים בסקיל, שלב 5.
- **`rep-period.py` נתקע על lag המינימום** בתרגילים עם עצירה (w2, w3, w4, w7). במקרה כזה: `rep-find.py`, רצועות פריימים בעין,
  ואישור עם `clip-ends.py`.
- **`dev/index.html` יוצא CRLF בצ'קאאוט** (core.autocrlf): פאץ' רב-שורות צריך לעקוב אחרי סוף השורה של הקובץ
  (ראו `tools/patches/fwl-warm-cool.mjs`).
- **vJCex3OdKtE 6:** בשיעור יש לה חזרה שלמה אחת בלבד (9.5 ש'), כך שאין ממוצע; הלולאה הקודמת (10.3) כבר הייתה בתוך ±10%.
  אם גם 9.5 איטי לו - זה הקצב שלה, והכלל לא מאפשר מתחת ל-8.6.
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
