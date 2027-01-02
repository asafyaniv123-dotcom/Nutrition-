# The timed generator's rules - Asaf's final version (19 Dec)

He researched it and wrote: "הכללים שלך מהמחברת נכונים, ולהלן הגרסה הסופית. לממש אותה כמו שהיא."
The source of the first draft is his notebook (docs/fitness-catalogue.md, pp. 135-148) and strength_dose.md.

## מבנה
1. אימון על זמן הוא מחזורי, לכל הגוף, עם חימום בהתחלה ומתיחות בסוף.
2. במחזור 3–5 תחנות, ו-3–4 סבבים. באימון של 30 דקות ומעלה: שני מחזורים שונים, א' ואחריו ב', במקום מחזור אחד ארוך.
3. בכל מחזור חייבים להיות: תרגיל רגליים (סקוואט, לאנג' או רגל אחת), תרגיל ירך אחורית (דדליפט, גשר או היפ ת'ראסט), תרגיל דחיפה, תרגיל משיכה ותרגיל ליבה. בין דחיפה למשיכה יחס 1:1. אם אין משיכה עם הציוד שבחרו, לבחור את הכי קרובה, למשל גומייה או מגבת, ולכתוב משפט אחד בתצוגה המקדימה.
4. ברמה בינונית וקשה: תחנה אירובית אחת לפחות בכל מחזור.

## זמנים לפי רמה (עבודה:מנוחה, ומנוחה בין סבבים)
- קל: 20:40 או 30:30, ובין סבבים 90 שניות. מאמץ 4–6 מתוך 10.
- בינוני: 40:20, ובין סבבים 60 שניות. מאמץ 6–8 מתוך 10, כלומר נשארות 2–4 חזרות בטנק.
- קשה: 45:15, ובין סבבים 45–60 שניות. מאמץ 8–10 מתוך 10, כלומר עד 0–2 חזרות בטנק.

## נפח
5. כל תרגיל לפחות 2 סטים, כלומר לפחות 2 סבבים.
6. לכל קבוצת שריר באימון: 2–6 סטים ישירים. גדולות (רגליים, גב, חזה) מקבלות יותר מקטנות (כתפיים, ידיים, שוקיים).
7. סט שבו השריר רק עוזר נספר כחצי סט.
8. לא יותר מ-11 סטים, כולל חצאים, לשריר אחד באימון. לא יותר מ-26 סטים באימון כולו.

## סדר ובחירה
9. תרגילים מורכבים קודם, ובידוד רק כתוספת בסוף. מקבוצות גדולות לקטנות.
10. שני תרגילים רצופים לא עובדים על אותה קבוצת שריר.
11. ברמה קלה: רק תרגילים למתחילים. ברמה קשה: מותר גם למתקדמים.
12. כל אימון חדש מגריל תרגילים אחרים לאותו מבנה, כדי לשמור על גיוון.

## ציוד ובטיחות
13. כל תרגיל אפשרי עם הציוד שנבחר. לתקן עכשיו את התיוג: x117 (מקבילים לטרייספס) מקבל ציוד 'מקבילים'. x55 (חתירה הפוכה) מקבל את הציוד שבהדגמה, מוט בכלוב או סמית'. לעבור על כל התרגילים המתויגים 'משקל גוף' שבהדגמה שלהם יש ציוד, ולתקן.
14. תרגיל שסימנתי עליו כאב או מגבלה יוצא מהאימון כברירת מחדל, ויש אפשרות להחזיר אותו.
15. כשאי אפשר לעמוד בכלל עם הציוד שנבחר: החלופה הכי קרובה, ומשפט אחד בתצוגה המקדימה.

## שבועי (לתוכנית השבועית, אם יש)
16. כל קבוצת שריר גדולה לפחות פעמיים בשבוע, ובערך 10 סטים שבועיים לשריר.

## His three answers to the conflicts I showed him (19 Dec, in this conversation)
- Five required stations x 3 rounds = 15 sets, so two circuits = 30 > 26: **26 wins**. From 30 minutes: circuit A in 3 rounds,
  circuit B in 2 (25 sets). Past ~40 minutes the workout does not grow; one sentence in the preview says why.
- The aerobic station would be a sixth: **one exercise that is both** - in medium and hard the legs station is a jump that is a
  squat (jump squat, broad jump, box jump), so five stations keep every rule.
- 5 stations x 3 rounds is ~17 minutes before warm-up and stretches: **2 rounds** in a short workout, and one sentence.

## How the code reads them (dev/index.html, tmzPick / tmzPlan)
- "קבוצת שריר" for rules 6-8 is the library's muscle (ארבע ראשי, ישבן, חזה...); rule 10 is checked on both the muscle and the
  app's five groups (TMZ_GRP), so a squat is never followed by a hinge.
- A station is one of the five patterns, in the order legs, push, hinge, pull, core: large to small, never one group twice in a row.
- Rule 16 does not apply: a timed workout is a single workout, not part of a weekly plan.
- Tags (rule 13), from a frame of every demo of an exercise tagged body weight or mat only (144): x19, x20, x344 'משטח מוגבה'
  (bench, step or chair); x22, x117 'מתקן מקבילים', x23 + 'פלטה'; x55 'סמית׳'; x147 'כלוב'; x156 'מכונה'; x194, x264 'גלגל בטן';
  x203 + 'קטלבל'; x372 + 'משקולות יד'; x219 'חבל קפיצה'. The tag is 'מתקן מקבילים', not 'מקבילים', because 'מקבילים' is
  already an exercise's name (x22) and one key has one meaning.

## 2 Jan 2027: the 26 no longer caps a timed workout (approved by him for dev, 2 Jan)
Asaf asked for 60 minutes and got 33: "26 sets is mostly said of gym work with a weight that takes you close to failure". From 35
minutes the length now comes from the minutes. Rules 6 and 8 stay per muscle, 12 with the halves (the core up to 9 direct in a calm circuit), rule 9 and
rule 4 are eased in the calm circuits (light cardio, core, arms or an opening move, hips, an opening move), jumps only in circuit A.
