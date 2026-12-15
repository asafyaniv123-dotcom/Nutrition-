# STATUS - מה רץ עכשיו, ואיך ממשיכים

קובץ מצב אחד לכל הסשנים (אסף, 15.12). **כל סשן מעדכן רק את החלק שלו**, בכל אבן דרך, ודוחף מיד.
סשן חדש קורא קודם את `CLAUDE.md`, את הסקיל (`.claude/skills/exercise-animation/SKILL.md`) ואת הקובץ הזה.

**עבודת הכלים** (התהליך המהיר, `tools/sheets/workout.mjs`, ו-`/review` בשרת) נמצאת בענף `worktree-bridge-cse_017EqyLAyUobSZWn8M16PWaZ`, והמצב שלה ב-`STATUS-pipeline.md` שבאותו ענף.

---

## סשן תרגילים (הדגמות תרגילים מסרטונים)

**עודכן:** 15.12.2026, 16:30 · **יתרת Higgsfield:** 431.29 קרדיטים (תוכנית Starter: עד 2 ג'ובים במקביל) · **סרטון חדש לא מתחילים עד שאסף יגיד** (אולי ירוץ בכלי החדש של הסשן השני)

**מה הסשן הזה נוגע בו:** `exercise-sheets/`, `assets/exdemo/` (וגם `stable/assets/exdemo/` באישור), שורת `EX_DEMO`
ב-`dev/index.html` (וב-`index.html` רק לפי הכלל בסקיל), `data/exercises*.json`, `data/exsteps/`, `data/workouts.json`,
הסקיל, `tools/sheets/`, `tools/patches/` ומקורות בניית הספרייה (`tools/build-exercises.mjs`, `tools/exercise-howto*.mjs`,
`tools/exercise-names-3.mjs`, `tools/exercise-families-data.mjs`). ב-15.12, באישור מפורש שלו, גם חלקי החימום והשחרור של
אימון מסרטון ב-`dev/index.html` (`tools/patches/fwl-warm-cool.mjs`) ושני מפתחות שפה (`tools/lang-fit-warm-cool.mjs`).
**לא נוגע:** `push-server/`, והתהליך המהיר (פקודה אחת, דפי בדיקה ב-R2) - סשן אחר בונה אותם בענף נפרד.

### הסרטונים והשלב של כל אחד

| סרטון | שלב | דף אחרון |
|---|---|---|
| **M0nREQKiAdo** (KayKay, גומייה) | ב-dev, שלם: x446-x457, הדגמות גם ל-x318 ו-x354, האימון `w-M0nREQKiAdo`: חימום 30/0 (5), עיקרי 45/15 (24), סיום 30/0 (3), שחרור 30/0 (6) - 23 שורות, 31 דק'. **4 מחכה לבחירה** (טווח מהסט השני) | [retry4.html](https://asafyaniv123-dotcom.github.io/Nutrition-/exercise-sheets/workouts/M0nREQKiAdo/retry4.html) |
| **AnYl6Nk9GOA** (בטן 10 דק') | ב-dev (x434-x445). מחכה לבדיקה של אסף בטלפון | - |
| **vJCex3OdKtE** | נשאר מחוץ ל-dev (החלטת אסף) | [loops-v2](https://asafyaniv123-dotcom.github.io/Nutrition-/exercise-sheets/workouts/loops-v2-vJCex3OdKtE.html) |
| fJQmoPKvjTg, 3guGRzS1oLA | ב-dev | - |

### מחכה לאסף
1. **M0nREQKiAdo 4** (Zercher Squat Twist): לבחור טווח א או ב ב-retry4.html, לפני הפקה (8 קרדיטים).
2. בדיקה בטלפון של האימונים AnYl6Nk9GOA ו-M0nREQKiAdo ב-dev (כולל החימום והשחרור החדשים).
3. שחרור ליציב (`./release.sh`): מחכה לו. אחרי כל `--go` מחזירים את הספרייה ואת `workouts.json` של stable (ראו 3348bbb).

### איך ממשיכים מכאן (הפקודות המדויקות)
- **אם אסף בוחר טווח ל-4:** הטווח ב-`exercise-sheets/workouts/M0nREQKiAdo/ve/4b/ranges.json` (כ-9.5 ש', מאיצים לכ-6 לפי
  הסקיל, `factor`). רשומה "4" חדשה ב-`posture.json` (צילום מלפנים, figure-standing; תרגיל לסירוגין: סיבוב לצד אחד, סקוואט,
  סיבוב לצד השני, סקוואט; הגומייה מתחת לכפות הרגליים ועד הידיים מול החזה), `ve/4/range.json` מהטווח, `node mkprod.mjs`,
  הערכת מחיר, הרצה (8 קרדיטים), `node post.mjs 4 <url>`. **לולאה:** תרגיל לסירוגין - בלי הלוך-חזור; `ve-wrists.py` לשני
  הצדדים, ואז `ve-loop.py` ישיר על המחזור המלא. דף לאישורו, ואחריו x458 בדפוס של `tools/patches/x457-src.mjs`
  (`-into-build`, `-add`; העוגנים אחרי x457), ובאימון אחרי 3 (`tools/patches/w-M0nREQKiAdo.mjs`, המספר בתיאור ב-11 השפות).
- **בדיקה בדפדפן:** `node tools/sheets/browser/srv.cjs <repo> 8765` ואז
  `node tools/sheets/browser/walkM.cjs he|en|ar <out.png> w-M0nREQKiAdo` (כותרות החלקים, שורות, הדגמות, הנגן).
- **סרטון חדש:** רק כשאסף אומר. אז הסקיל מהשלב הראשון, או הכלי החדש של הסשן השני אם יהיה מוכן.

### בעיות פתוחות ומה כבר נוסה
- **M0nREQKiAdo 14 (Standing Flys):** בסרטון יש לו סט אחד (1872-1917; כיתוב כל 15 ש' בין 1640 ל-1925), הכי טוב r 1.8. ויתרנו.
- **M0nREQKiAdo 4:** בסט הראשון הטווח (750.38-754.42) הכיל סיבוב לצד אחד, ולכן נדחה (כיוון, לולאה). בסט השני: א 795.56-804.92
  r 0.61, ב 818.68-828.32 r 0.51, מצלמה רציפה (ve-jumps: 0), מלפנים.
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
