# STATUS - מה רץ עכשיו, ואיך ממשיכים

קובץ מצב אחד לכל הסשנים (אסף, 15.12). **כל סשן מעדכן רק את החלק שלו**, בכל אבן דרך, ודוחף מיד.
סשן חדש קורא קודם את `CLAUDE.md`, את הסקיל (`.claude/skills/exercise-animation/SKILL.md`) ואת הקובץ הזה.

---

## סשן תרגילים (הדגמות תרגילים מסרטונים)

**עודכן:** 15.12.2026, 15:20 · **יתרת Higgsfield:** 431.29 קרדיטים (תוכנית Starter: עד 2 ג'ובים במקביל)

**מה הסשן הזה נוגע בו:** `exercise-sheets/`, `assets/exdemo/` (וגם `stable/assets/exdemo/` באישור), שורת `EX_DEMO`
ב-`dev/index.html` (וב-`index.html` רק לפי הכלל בסקיל), `data/exercises*.json`, `data/exsteps/`, `data/workouts.json`,
הסקיל, `tools/sheets/`, `tools/patches/` ומקורות בניית הספרייה (`tools/build-exercises.mjs`, `tools/exercise-howto*.mjs`,
`tools/exercise-names-3.mjs`, `tools/exercise-families-data.mjs`).
**לא נוגע:** `push-server/`, והתהליך המהיר (פקודה אחת, דפי בדיקה ב-R2) - סשן אחר בונה אותם בענף נפרד. עד שיהיו מוכנים
מפיקים בדרך הרגילה של הסקיל.

### הסרטונים והשלב של כל אחד

| סרטון | שלב | דף אחרון |
|---|---|---|
| **M0nREQKiAdo** (KayKay, גומייה, 41 דק') | ב-dev: x446-x456 בספרייה, הדגמות גם ל-x318 ו-x354, האימון `w-M0nREQKiAdo` (45/15 + סיום 30/0). **7 מחכה לאישור** הלולאה האחידה | [fix7.html](https://asafyaniv123-dotcom.github.io/Nutrition-/exercise-sheets/workouts/M0nREQKiAdo/fix7.html) |
| **AnYl6Nk9GOA** (בטן 10 דק') | ב-dev (x434-x445). מחכה לבדיקה של אסף בטלפון | - |
| **vJCex3OdKtE** | נשאר מחוץ ל-dev (החלטת אסף) | [loops-v2](https://asafyaniv123-dotcom.github.io/Nutrition-/exercise-sheets/workouts/loops-v2-vJCex3OdKtE.html) |
| fJQmoPKvjTg, 3guGRzS1oLA | ב-dev | - |

### מחכה לאסף
1. **M0nREQKiAdo 7** (One-Arm Band Front Raise): הלולאה האחידה, הישנה לצד החדשה, ב-fix7.html.
2. בדיקה בטלפון של האימונים AnYl6Nk9GOA ו-M0nREQKiAdo ב-dev.
3. שחרור ליציב (`./release.sh`): מחכה לו. אחרי כל `--go` מחזירים את הספרייה ואת `workouts.json` של stable (ראו 3348bbb).
4. הצעה, לא לבנות: חימום ושחרור לאימון מסרטון (ההערכה בהודעה של 15.12; בקצרה: הנגן כבר יודע חלקי 'w'/'c' עם קצב משלהם
   מהאימון שנבנה בבחירה, `tmzBuild`, ולכן זה בעיקר `fwlTimedPlan` + `fwlTimedRows` ושדות `warm`/`cool` ב-`timed`).

### איך ממשיכים מכאן (הפקודות המדויקות)
- **אם אסף מאשר את 7:** שורה חדשה x457 בדפוס של `tools/patches/x456-src.mjs` (העתק `x456-into-build.mjs` ו-`x456-add.mjs`,
  והזז את העוגנים אחרי x456), ואז:
  ```
  node tools/patches/x457-into-build.mjs
  node tools/build-exercises.mjs            # כותב data/exercises.json - להעתיק ל-$TEMP/built457.json ולהחזיר את data/exercises.json מ-HEAD
  node tools/patches/x457-add.mjs $TEMP/built457.json data/exercises.json      # ולבדוק --undo מחזיר בית-לבית
  node tools/split-exercises.mjs
  cp exercise-sheets/workouts/M0nREQKiAdo/ve/7/loop-even.mp4 assets/exdemo/x457.mp4
  ```
  ב-`tools/patches/w-M0nREQKiAdo.mjs`: `7: 'x457'` ב-M, ו-7 ברשימה אחרי 6. עדכון המספר בתיאור (אחד-עשר → שנים-עשר) ב-11
  השפות, ואז `node tools/patches/w-M0nREQKiAdo.mjs --undo && node tools/patches/w-M0nREQKiAdo.mjs`. `x457:1` ב-EX_DEMO
  של `dev/index.html`. בדיקה: `node tools/sheets/browser/srv.cjs <repo> 8765` ואז `node tools/sheets/browser/walkM.cjs he|en|ar <out.png> w-M0nREQKiAdo`.
- **אם אסף דוחה:** לפי הסעיף "הקצב בלולאה אחיד" בסקיל (שלב 5): יישור זמן מקומי לכל חזרה, בלי הרצה חוזרת.
- **סרטון חדש:** הסקיל, מהשלב הראשון, בסדר.

### בעיות פתוחות ומה כבר נוסה
- **M0nREQKiAdo 7:** התוצאה מכילה חזרה אחת, בקצב שלה (הרמה 0.5 ש', הורדה 0.8 ש'; אצלה 0.5/1.0, חזרה כל 3.9 ש').
  חוסר האחידות בא מלולאת ההלוך-חזור. התיקון: `ve-loop.py --sent=3.68 --factor=1.06`, מחזור של 3.88 ש'.
- **M0nREQKiAdo 2:** הלוך-חזור כפל יד אחת. שתי הידיים היו בתוצאה (`ve-wrists.py`), ולכן `ve-loop` ישיר. נכנס (x456).
- **נדחו:** 4, 12, 14, f3, w2, w4, w7 (הסיבות ב-`verdict.json` וב-`clips.html`). w5, w6 ושחרור c1-c4 = הדגמות קיימות.
- **`rep-period.py` נתקע על lag המינימום** בתרגילים עם עצירה (w2, w3, w4, w7). במקרה כזה: רצועות פריימים בעין, ואישור
  עם `clip-ends.py`.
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
