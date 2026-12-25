// node exercise-sheets/workouts/L-s1-app/part-a.mjs <shots dir> <out.html> - the report after Part A (Asaf, 25 Dec): what was done in each
//   item, with before/after screenshots from the simulated iPhone. Images are embedded (JPEG, 560 px wide) so the page opens on his
//   phone with no side files. <shots dir> holds dct/, rfm/, mv/, ppl/ as the app-walks write them.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const [dir, out] = process.argv.slice(2);
const FF = 'ffmpeg';
const img = (rel, cap, w = 560) => {
  const src = path.join(dir, rel), tmp = path.join(dir, '_j.jpg');
  execFileSync(FF, ['-y', '-loglevel', 'error', '-i', src, '-vf', `scale=${w}:-2`, '-q:v', '4', tmp]);
  return `<figure><img src="data:image/jpeg;base64,${fs.readFileSync(tmp).toString('base64')}" alt=""><figcaption>${cap}</figcaption></figure>`;
};
const pair = (a, b, ca = 'לפני (היציב)', cb = 'אחרי (dev)') => `<div class="pair">${img(a, ca)}${img(b, cb)}</div>`;
const h = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>חלק א - דיווח</title><style>
body{margin:0;background:#e9e7e3;color:#4a4540;font:16px/1.6 -apple-system,system-ui,"Segoe UI",Arial,sans-serif}
main{max-width:980px;margin:0 auto;padding:24px 16px 60px}h1{font-size:26px;margin:0 0 4px}h2{font-size:20px;margin:34px 0 8px}
.lead{color:#6d675e}.card{background:#efedea;border-radius:20px;padding:16px 18px;box-shadow:-5px -5px 12px #fff,6px 8px 16px rgba(176,168,156,.44);margin-top:14px}
ul{margin:6px 0;padding-inline-start:20px}li{margin:3px 0}.pair,.row{display:flex;gap:12px;flex-wrap:wrap;margin-top:12px}
figure{margin:0;flex:1 1 260px;max-width:440px}figure img{width:100%;border-radius:14px;display:block;box-shadow:0 4px 14px rgba(0,0,0,.12)}
figcaption{font-size:13px;color:#6d675e;margin-top:6px;text-align:center}.ok{color:#2f6b3f;font-weight:700}.wait{color:#8a5a12;font-weight:700}
code{font-size:13px;background:#e0ddd8;padding:1px 5px;border-radius:6px}</style></head><body><main>
<h1>חלק א: התקלות שמשתמשים נתקלים בהן</h1>
<div class="lead">25-26 בדצמבר. הכל ב-dev בלבד. היציב לא השתנה. כל הצילומים מהאייפון המדומה (iPhone 13).</div>

<h2>1. הכתבה ב'לזכור': שום דבר לא נמחק</h2>
<div class="card"><b>מה היה:</b> כל משפט חדש מחק את הקודם, ומילים נדבקו.
<ul><li>הסיבה למחיקה: התיבה נכתבה כ'מה שהיה לפני + התמלול האחרון'. אחרי הפסקה בדיבור iOS מתחיל תמלול חדש מאפס.</li>
<li>טיימר עצר את ההקלטה אחרי 4 שניות של שקט.</li></ul>
<b>מה עכשיו:</b>
<ul><li>כל קטע מזוהה נוסף לסוף מה שיש בתיבה ברגע הזה. זה כולל טקסט שהקלדת לפני ההכתבה או תוך כדי. בין קטע לקטע יש רווח.</li>
<li>המילים שעוד נשמעות מוצגות בפס נפרד מתחת לתיבה. הן נכנסות לתיבה רק כשהן סופיות: אחרי שהמערכת סימנה אותן כסופיות, אחרי הפסקה של 1.2 שניות, או כשמתחיל תמלול חדש.</li>
<li>ההקלטה ממשיכה עד הלחיצה השנייה על המיקרופון. אם iOS או הדפדפן עוצרים אותה, היא מתחילה מחדש לבד.</li>
<li>'הוסף' באמצע ההקלטה מכניס לרגע את מה שנשמע עד אז.</li>
<li>המילים הדבוקות: באפליקציה לאייפון הקוד מקבל עכשיו גם את המילים בנפרד, ומחבר אותן ברווחים כשהטקסט הגיע דבוק. החלק הזה ייכנס לתוקף בבנייה הבאה ב-Codemagic. בלי הבנייה, כל השאר עובד גם כך.</li>
<li>אותו קוד משמש את כל תיבות הכתיבה החופשית באפליקציה (סיום יום, יומן ועוד), אז התיקון חל על כולן.</li></ul>
<b>הבדיקה כאייפון:</b> הקלדתי 'היום', ואחריו שלושה משפטים עם הפסקות. בדרך iOS עצר את ההקלטה בעצמו והגיע טקסט דבוק.
<ul><li>ב-dev: <span class="ok">"היום ישבנו בסארבקס ודיברנו שם והיה כיף."</span> גם במנוע של האייפון וגם במנוע של הדפדפן.</li>
<li>אותה בדיקה ביציב: "היום ודיברנושם". זו בדיוק התקלה שראית.</li></ul></div>
<div class="row">${img('dct/native/hearing.png', 'תוך כדי דיבור: המילים בפס מתחת, התיבה עדיין "היום"')}${img('dct/native/final.png', 'אחרי הלחיצה השנייה: הכל בתיבה, עם רווחים')}</div>

<h2>2. המיקרופון לא מסתיר את הטקסט</h2>
<div class="card">
<ul><li>ב'לזכור' המיקרופון יצא מהתיבה, והוא יושב ליד 'הוסף'. הוא מופיע גם כשהתיבה בשורה אחת (קודם הוא הופיע רק משלוש שורות, ובתוך התיבה).</li>
<li>בשאר תיבות הכתיבה התיבה שומרת לכפתור מקום קבוע בצד שלו, והשורות נשברות לפניו. גם הצעת המילה של המקלדת, שמופיעה בתוך השורה באייפון, לא נכנסת מתחתיו.</li></ul>
<b>מדידה:</b> 1, 3 ו-6 שורות, בעברית ובאנגלית, עם גובה המקלדת מורד מהמסך.
<ul><li>לפני: המיקרופון על הטקסט ב-4 מתוך 6.</li>
<li>אחרי: <span class="ok">0 מתוך 6</span>, ושום טקסט לא מוסתר.</li></ul></div>
${pair('rfm/before-he-3.png', 'rfm/after-he-3.png', 'לפני: 3 שורות בעברית', 'אחרי')}
${pair('rfm/before-he-6.png', 'rfm/after-he-6.png', 'לפני: 6 שורות', 'אחרי')}
${pair('rfm/before-en-3.png', 'rfm/after-en-3.png', 'לפני: באנגלית', 'אחרי')}
${pair('rfm/before-he-1.png', 'rfm/after-he-1.png', 'לפני: שורה אחת, אין מיקרופון', 'אחרי: המיקרופון ליד הוסף')}
${pair('rfm/pad-before.png', 'rfm/pad-after.png', 'תיבת שאלה בסיום יום, לפני', 'אחרי: השורות נשברות לפני המיקרופון')}

<h2>3. העברת סיכום ליום אחר</h2>
<div class="card">
<ul><li><b>איפה:</b> 'העבר ליום אחר' כקישור שקט:
  <ul><li>מתחת לכרטיס היום;</li>
  <li>במסך הסיום;</li>
  <li>במסך סיום יום, גם כשהסיכום רק התחיל. זה בדיוק הרגע שבו שמים לב לטעות.</li></ul></li>
<li><b>לאן:</b> ברירת המחדל היא אתמול. אפשר לבחור גם את חמשת הימים שלפניו, או כל יום בעבר מלוח השנה. יום עתידי לא ייבחר, וגם לא אותו יום.</li>
<li><b>מה עובר:</b> הכל. התשובות, מצב הרוח, התמונה והכיתוב שלה, צבע היום, הרגעים ב'לזכור', הוולוג.</li>
<li><b>ליום שכבר יש בו סיכום:</b>
  <ul><li>הרגעים מתווספים לפי סדר הכתיבה, ושום דבר לא נמחק.</li>
  <li>איפה ששני הימים ענו על אותה שאלה, את בוחרת מה להשאיר. ליד כל צד מופיעים המילים שלו, מצב הרוח או התמונה.</li></ul></li>
<li><b>ביטול:</b> 'הועבר לאתמול' עם 'ביטול' ל-6 שניות. הביטול מחזיר כל ערך שמור בדיוק למה שהיה.</li>
<li><b>מניעה מראש:</b> מי שמתחילה סיכום של היום כשאתמול עוד לא סוכם מקבלת את השאלה 'על אתמול או על היום?'. השאלה לא עולה:
  <ul><li>כשהיום כבר התחיל;</li>
  <li>כשאתמול סוכם;</li>
  <li>בערב הראשון של משתמשת חדשה, כדי שלא תישאל על יום שלפני שהגיעה.</li></ul></li>
<li><b>היום:</b> נקבע לפי היום של האפליקציה, שמתחלף ב-04:00. הסטריק, הסיכום החודשי והשבועי נבנים מהסיכומים עצמם, ולכן מתעדכנים לבד.</li></ul>
<b>הבדיקה כאייפון:</b> בשעה הנוכחית, ב-02:30 (היום של האפליקציה הוא עוד היום הקודם בלוח) וב-08:00. כל הבדיקות עברו:
<ul><li>העברה ליום ריק;</li>
<li>ביטול, שמחזיר כל ערך בייט לבייט;</li>
<li>העברה ליום עם סיכום: 2 שאלות, הבחירה נשמרה, 3 רגעים לפי הסדר;</li>
<li>תאריך עתידי נדחה;</li>
<li>השאלה עולה כשאתמול פתוח, ולא עולה כשהוא סוכם.</li></ul></div>
<div class="row">${img('mv/1-card-link.png', 'הקישור מתחת לכרטיס היום')}${img('mv/2-sheet-empty-day.png', 'בחירת היום: אתמול כברירת מחדל')}${img('mv/4-sheet-clash.png', 'יום שכבר יש בו סיכום: מה להשאיר')}</div>
<div class="row">${img('mv/3-moved-undo.png', '"הועבר לאתמול" עם ביטול')}${img('mv/5-ask.png', 'השאלה: על אתמול או על היום?')}</div>

<h2>4. יומן Google בתכנון היומי</h2>
<div class="card"><span class="wait">מחכה לך.</span> ההגדרה ב-Google Cloud Console צריכה אותך ליד המחשב, צעד אחרי צעד. הצעד הראשון כבר בצ'אט.
<ul><li>מה שבדקתי בקוד:
  <ul><li>אירוע של יום שלם, כמו 'בנסיעה', נקרא נכון.</li>
  <li>אירוע של כמה ימים מופיע בכל אחד מהימים.</li>
  <li>אירוע עם שעה נחתך לגבולות היום.</li>
  <li>אירועים שהאפליקציה עצמה כתבה מסומנים, ולא מוצגים פעמיים.</li></ul></li>
<li>חשוב לדעת: באפליקציה מ-TestFlight אין היום חיבור ל-Google בכלל. יש רק 'היומן של האייפון', שעוד לא קיים. החיבור עובד באפליקציה מהאייקון של Safari.</li>
<li>אחרי ההגדרה אבדוק את ארבעת המקרים שביקשת, וגם את הכתיבה ליומן ושאין כפילויות.</li></ul></div>

<h2>5. האנשים שלי בלי 'כמה זמן עבר מאז שדיברתם'</h2>
<div class="card">
<b>מה הוסר</b> (הרשימה שכתבתי לך לפני ההסרה):
<ul><li>השורה בדף האדם;</li>
<li>טור הימים ברשימה;</li>
<li>הנקודות הכתומות;</li>
<li>הפריט 'עדיין לא דיברתם' / 'עברו N ימים' בראש המסך;</li>
<li>המיון 'הכי מזמן'. הרשימה נפתחת עכשיו לפי שם;</li>
<li>הסדר של העיגולים לפי השיחה האחרונה;</li>
<li>'כל כמה זמן תזכורת?' בשני מסכי העריכה;</li>
<li>'נרשום שדיברתם…';</li>
<li>ההתראה של שש בערב. הסנכרון הבא מבטל גם התראה שכבר נקבעה;</li>
<li>מה שנשלח למאמן;</li>
<li>ארבע שורות בסיור ובפתיחה, שנכתבו מחדש בלי ההבטחה, ב-11 השפות.</li></ul>
<b>מה נשאר:</b> הנתונים השמורים (מתי דיברתם, כל כמה זמן), בלי שום שימוש. גם תזכורות שקבעת וימי הולדת נשארים.
<ul><li>בבדיקה כאייפון היציב הראה 9 סימנים של הפיצ'ר. dev מראה <span class="ok">0</span>.</li>
<li>הנתונים השמורים לא השתנו אחרי שמירה של עריכה, והמסכים שלמים.</li>
<li>נשאר בצד: בשרת של המאמן כתוב עדיין בתיאור הכלי שיש 'overdue'. שינוי שם דורש פריסה של השרת, וזה אצלך.</li></ul></div>
<div class="row">${img('ppl/before-home.png', 'לפני: "עדיין לא דיברתם" בראש המסך')}${img('ppl/after-home.png', 'אחרי: אין דבר קרוב, והעיגולים')}</div>
${pair('ppl/before-all.png', 'ppl/after-all.png', 'לפני: הכי מזמן, טור ימים, נקודות', 'אחרי')}
${pair('ppl/before-person.png', 'ppl/after-person.png', 'לפני: "דיברנו לפני 40 ימים"', 'אחרי')}
${pair('ppl/before-edit.png', 'ppl/after-edit.png', 'לפני: כל כמה זמן תזכורת', 'אחרי')}

<h2>בדיקות</h2>
<div class="card">
<ul><li>12 הבדיקות של CLAUDE.md זהות ליציב.</li>
<li>תבנית השפות עדכנית: 3568 מפתחות, 0 חסרים ב-10 השפות.</li>
<li>כל תיקון נבדק בהיפוך, וחוזר בייט לבייט.</li></ul></div>
</main></body></html>`;
fs.writeFileSync(out, h); fs.rmSync(path.join(dir, '_j.jpg'), { force: true });
console.log(out, Math.round(h.length / 1024) + ' KB');
