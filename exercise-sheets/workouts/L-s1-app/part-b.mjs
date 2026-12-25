// node exercise-sheets/workouts/L-s1-app/part-b.mjs <notes dir> <orbs dir> <out.html> - the page after Part B (Asaf, 25 Dec): the two looks
//   of 'לזכור' (moving: a recorded walk of each, and stills from the simulated iPhone) with 'גרסה א' / 'גרסה ב', and the month's
//   opening orbs (recordings with sound, 31 / 5 / soft orbs) with its own choices; 'העתק החלטה' on top. Everything embedded.
//   <notes dir> is what rfm-notes-walk.cjs writes (with 'rec'), <orbs dir> what mro-walk.cjs writes.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { reviewKit } from '../../../tools/sheets/review-kit.mjs';
const [ND, OD, OUT] = process.argv.slice(2);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const img = (f, cap, w = 520) => {
  const tmp = path.join(path.dirname(f), '_j.jpg');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', f, '-vf', `scale=${w}:-2`, '-q:v', '4', tmp]);
  return `<figure><img src="data:image/jpeg;base64,${fs.readFileSync(tmp).toString('base64')}" alt=""><figcaption>${cap}</figcaption></figure>`;
};
const vid = (f, cap, sound) => `<figure><video src="data:video/mp4;base64,${fs.readFileSync(f).toString('base64')}" ${sound ? 'controls' : 'autoplay muted loop controls'} playsinline preload="auto"></video><figcaption>${cap}</figcaption></figure>`;
const init = { look: { no: true, pending: true }, orbs: { no: true, pending: true }, soft: { no: true, pending: true } };
const kit = reviewKit('s1-part-b', 'L-s1-app', { post: '/review/d/L-s1-app/part-b', init, version: new Date().toISOString(), words: true, name: 'L-s1-app/part-b',
  lineWords: ['בחרתי', 'לא'], sum: 'נבחרו: <b id="rk-y">0</b><b id="rk-cr" hidden>0</b>' });
const N = (f) => path.join(ND, f), O = (f) => path.join(OD, f);
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>חלק ב - לזכור ופתיחת החודש</title><style>
body{margin:0;background:#e9e7e3;color:#4a4540;font:16px/1.6 -apple-system,system-ui,"Segoe UI",Arial,sans-serif}
main{max-width:1000px;margin:0 auto;padding:22px 14px 120px}h1{font-size:25px;margin:0 0 4px}h2{font-size:21px;margin:34px 0 8px}h3{font-size:17px;margin:18px 0 4px}
.lead{color:#6d675e}.card{background:#efedea;border-radius:20px;padding:15px 17px;box-shadow:-5px -5px 12px #fff,6px 8px 16px rgba(176,168,156,.44);margin-top:14px}
ul{margin:6px 0;padding-inline-start:20px}li{margin:3px 0}.row{display:flex;gap:12px;flex-wrap:wrap;margin-top:12px}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:12px}.col{background:#f3f1ee;border-radius:18px;padding:10px}
.col>h3{margin:2px 4px 8px;text-align:center}
figure{margin:0 0 10px;flex:1 1 240px;max-width:420px}figure img,figure video{width:100%;border-radius:14px;display:block;box-shadow:0 4px 14px rgba(0,0,0,.12);background:#ddd}
figcaption{font-size:13px;color:#6d675e;margin-top:5px;text-align:center}.ok{color:#2f6b3f;font-weight:700}.me{color:#8a5a12;font-weight:700}
.rk{margin-top:14px}.rc-b{color:#4a4540!important;background:#f6f4f1!important;border-color:#cfc9c0!important}
.rk.rc:not(.no):not(.alt):not(.pend) .rc-yes,.rk.rc.alt:not(.no) .rc-alt{background:#2a7a4a!important;border-color:#2a7a4a!important;color:#fff!important}
.rk.rc.no:not(.fix):not(.pend) .rc-no{background:#3a3a3a!important;color:#fff!important}
@media (max-width:640px){.cols{grid-template-columns:1fr 1fr;gap:8px}.col{padding:6px}figcaption{font-size:12px}}
${kit.css}</style></head><body><main>
<h1>חלק ב: 'לזכור' בעיצוב חדש, ופתיחת החודש</h1>
<div class="lead">26 בדצמבר. שום דבר מזה עוד לא ב-dev. הכל נבנה ונבדק על עותק מקומי של dev, ונכנס ל-dev רק אחרי הבחירה שלך כאן. כל הצילומים והסרטונים מהאייפון המדומה (iPhone 13).</div>

<h2>6. 'דברים שאני רוצה לזכור': שתי גרסאות</h2>
<div class="card"><b>מה משותף לשתיהן</b> (כל זה נבנה ונבדק):
<ul>
<li>בלי שעות. הרגעים נשארים בסדר שבו נכתבו. לכל רגע כדור אור קטן.</li>
<li>טקסט ארוך מתקפל אחרי 4 שורות, עם 'עוד'.</li>
<li>לחיצה על רגע פותחת אותו לעריכה באותה תיבה, עם אותו מיקרופון (שמוסיף לסוף), 'שמור' ו'ביטול'.</li>
<li>תמונה מהמצלמה או מהגלריה, ברגע חדש ובעריכה. עד 3 תמונות לרגע. תמונה ממוזערת מעוגלת; לחיצה מגדילה למסך מלא, ושם אפשר להחליף או להסיר.</li>
<li>מחיקה עם 'ביטול' למשך 5 שניות.</li>
<li>הכלים (מיקרופון, מצלמה, 'הוסף') עברו לשורה מתחת לתיבה. ככה התיבה מקבלת את כל הרוחב: משפט של שש מילים כבר לא תופס שתי שורות.</li>
<li>כרטיס היום מראה את התמונות של הרגעים. הסיכום החודשי לוקח תמונה של רגע ליום שאין לו תמונה אחרת.</li>
</ul>
<b>איפה התמונות נשמרות ומה המגבלה:</b>
<ul>
<li>כל תמונה מוקטנת ל-1280 פיקסלים בצד הארוך, JPEG באיכות 0.8. זה בערך 150-350KB לתמונה.</li>
<li>היא נשמרת ב-IndexedDB בטלפון, באותו מקום שבו נשמרות כל התמונות של האפליקציה (תמונת היום, הוולוג). זה לא ה-localStorage של 5MB: המקום הוא חלק מהאחסון של הטלפון, בדרך כלל כמה ג'יגה.</li>
<li>הסיכון היחיד: Safari מוחק נתונים של אתר שלא הותקן למסך הבית אחרי 7 ימים בלי שימוש. אפליקציה שהותקנה למסך הבית, והאפליקציה מ-TestFlight, לא נמחקות כך.</li>
<li>הגיבוי האוטומטי (כשיופעל) לוקח גם את התמונות האלה, כמו את כל השאר.</li>
</ul>
<b>מה נבדק כאייפון</b>, בשתי הגרסאות, בעברית ובאנגלית: רגע קצר, רגע ארוך מאוד ורגע עם תמונה; הוספה עם תמונה דרך בורר הקבצים האמיתי; עריכה ושמירה; עריכה וביטול (שום דבר לא השתנה, והתמונה שנוספה בעריכה נמחקה מהאחסון); הגדלה, החלפה והסרה; מחיקה וביטול; בגרסה ב החלקה אמיתית במגע; טעינה מחדש, והכל נשאר. התיבה בשורה אחת, שלוש ושש, עם המקלדת פתוחה: המיקרופון לא מכסה טקסט ושום שורה לא מוסתרת. <span class="ok">הכל עבר.</span>
<br><span class="me">הרגעים בצילומים:</span> אין לי גישה לרגעים האמיתיים שלך בטלפון. לכן השתמשתי במשפט מהדיווח שלך ('היום ישבנו בסטארבקס ודיברנו שם והיה כיף'), ברגע ארוך לדוגמה, ובתמונת האחו שלך כתמונה לדוגמה.</div>

<div class="cols">
<div class="col"><h3>גרסה א: פתקים</h3>
${vid(N('a-he.mp4'), 'הליכה: פתיחת טקסט, הוספה עם תמונה, עריכה, ביטול, מסך מלא, מחיקה')}
${img(N('a-he-1-list.png'), 'כל רגע פתק רך ובולט. X קטן ועמום בפינה')}
${img(N('a-he-4-editing.png'), 'עריכה: אותה תיבה, מיקרופון, מצלמה, ביטול/שמור')}
${img(N('a-he-5-full.png'), 'מסך מלא: החלף תמונה / הסר')}
${img(N('a-en-1-list.png'), 'באנגלית')}
</div>
<div class="col"><h3>גרסה ב: חוט</h3>
${vid(N('b-he.mp4'), 'אותה הליכה, ובסוף החלקה למחיקה')}
${img(N('b-he-1-list.png'), 'הכדורים על חוט אור אחד. תמונה אחת מוצגת רחבה, מעל המילים')}
${img(N('b-he-4-editing.png'), 'עריכה')}
${img(N('b-he-6-swiped.png'), 'מחיקה בהחלקה: "מחק" מחכה מאחורי הפתק')}
${img(N('b-en-1-list.png'), 'באנגלית')}
</div></div>
${kit.choice('look', { yes: 'גרסה א (פתקים)', alt: 'גרסה ב (חוט)', no: 'אף אחת מהן', yesTag: ' = גרסה א', altTag: ' = גרסה ב', label: "לזכור: גרסה א או ב" })}

<h2>7. פתיחת הסיכום החודשי: כדורי זיכרון</h2>
<div class="card">
<ul>
<li>דף חדש לפני מסך 'מוכן לצפייה'. מופיע רק כשיש בחודש לפחות תמונה אחת.</li>
<li>כדור זכוכית שקוף לכל יום עם תמונה (תמונת הסיכום, השער של הוולוג, או תמונה של רגע מ'לזכור'). הכדורים נופלים לפי סדר הימים, מתנגשים, מתגלגלים ונערמים עד שהמסך מתמלא. כשהם נרגעים מופיע אחד מחמשת המשפטים שלך, לפי בחירה אקראית, ואז 'המשך'.</li>
<li>'דלג' זמין מהרגע הראשון ועובר ישר למסך 'מוכן לצפייה'.</li>
<li>לחיצה על כדור שנרגע פותחת את היום שלו, מעל הסיכום.</li>
<li>במצב 'הפחתת תנועה' הערימה מחושבת מראש ומופיעה במקומה, בלי נפילה.</li>
<li>הפיזיקה כתובה מאפס, בלי ספריות.</li>
<li>צליל זכוכית לכל מכה, שנבנה ב-Web Audio בלי קבצים. עוצמה וגובה לפי מהירות המכה וגודל הכדור, ובכל פעם מעט אחרת. הצליל עובר בהגדרת הצליל של האפליקציה ובמצב 'ambient', כך שבמצב שקט הוא שותק.</li>
<li>רטט קל במכה חזקה, איפה שהמכשיר מאפשר.</li>
</ul>
<b>ימים בלי תמונה:</b> ההחלטה שלי היא שיום בלי תמונה לא מקבל כדור. כדור רך בלי תמונה נראה כמו פנינה, והוא מושך את העין יותר מהתמונות שלך. בסרטון השלישי רואים את האפשרות השנייה, כדי שתחליט.
<br><b>מה נבדק כאייפון</b> (חודש של 31 יום):
<ul>
<li>31 כדורים, 5 כדורים, ו-12 ערבים מתוכם 5 עם תמונה, עם כדורים רכים.</li>
<li>כל כדור בתוך המסך, ושום שני כדורים לא חופפים ביותר מ-1 פיקסל.</li>
<li>המשפט הוא אחד מהחמישה.</li>
<li>כדור פותח את היום שלו, ו'דלג' עובר מיד.</li>
<li>הפחתת תנועה עובדת עם 31 כדורים ועם 5.</li>
<li>הצליל נשמע: 32 מכות עם צליל ב-31 כדורים. מכה חלשה לא משמיעה צליל, וגם לא שתי מכות צמודות מדי.</li>
</ul>
<span class="ok">הכל עבר.</span>
<br><span class="me">להפעיל את הסרטון הראשון עם קול.</span> הסרטון הוקלט מהאייפון המדומה, והקול הוקלט מהיציאה של האפליקציה עצמה. מהירות הפריימים של ההקלטה נמוכה מזו של הטלפון. גם התמונות הן תמונות לדוגמה: 31 חיתוכים מתמונת האחו.</div>
<div class="row">
${vid(O('o31.mp4'), '31 ימים עם תמונה, עם קול', true)}
${vid(O('o5.mp4'), '5 ימים עם תמונה, עם קול', true)}
${vid(O('o12soft.mp4'), 'האפשרות השנייה: 12 ערבים, 5 עם תמונה ו-7 כדורים רכים', true)}
</div>
<div class="row">
${img(O('o31-day.png'), 'לחיצה על כדור: היום נפתח מעל הסיכום', 360)}
${img(O('o31still-settled.png'), 'הפחתת תנועה: הערימה מופיעה במקומה', 360)}
${img(O('o5-settled.png'), '5 כדורים, אחרי שנרגעו', 360)}
</div>
${kit.choice('orbs', { yes: 'להכניס ל-dev', no: 'לא להכניס', label: 'פתיחת החודש' })}
${kit.choice('soft', { yes: 'רק ימים עם תמונה (ההמלצה שלי)', alt: 'גם כדור רך לערב בלי תמונה', no: 'לא משנה לי', yesTag: ' = רק ימים עם תמונה', altTag: ' = גם כדורים רכים', label: 'ימים בלי תמונה' })}

<h2>עוד פתיחות, לפעם אחרת</h2>
<div class="card">כתבתי ב-TODO.md את חמשת הרעיונות האחרים שלך: צנצנת רגעים, ערפל על חלון, לוח שנה שמתעורר, ערימת פולרואידים, קבוצת כוכבים. לא נבנו.</div>
</main>${kit.bar}${kit.js}</body></html>`;
fs.writeFileSync(OUT, html); console.log(OUT, Math.round(html.length / 1024) + ' KB');
