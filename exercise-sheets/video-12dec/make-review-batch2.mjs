// node exercise-sheets/video-12dec/make-review-batch2.mjs - writes video-12dec/review-batch2.html: the one approval page of batch 2 (ten exercises) of the
//   follow-along video, under Asaf's protocol (12 Dec): only exercises that passed the VISUAL gate are shown for approval, each with the
//   loop on top and four labelled pictures (reference start, frame 1, reference end, frame 2), every picture also linked at full size on
//   GitHub for the outside check. The six written answers of the visual gate sit at the bottom of each section. Exercises that are stuck
//   are listed apart, one sentence each. Numeric gates are not run (the protocol's addendum: only when a visual answer is unclear).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const D = 'exercise-sheets/', V = D + 'video-12dec/';
const RAW = 'https://raw.githubusercontent.com/asafyaniv123-dotcom/Nutrition-/main/exercise-sheets/';
const jpg = (f, flip) => {
  const vf = ['scale=900:-1:flags=lanczos', flip ? 'hflip' : '', 'format=yuvj444p'].filter(Boolean).join(',');
  const out = execFileSync(FF, ['-v', 'error', '-i', D + f, '-vf', vf, '-q:v', '3', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-'], { maxBuffer: 64 << 20 });
  return 'data:image/jpeg;base64,' + out.toString('base64');
};
const img = (f, cap, flip) => `<figure><img src="${jpg(f, flip)}" alt="${cap}"><figcaption><b>${cap}</b> · <a href="${RAW + f}" dir="ltr">${f}</a></figcaption></figure>`;
const mp4 = (f, cap) => `<figure><video src="data:video/mp4;base64,${fs.readFileSync(D + f).toString('base64')}" autoplay loop muted playsinline></video><figcaption><b>${cap}</b></figcaption></figure>`;
const style = fs.readFileSync(D + 'wave1-1dec/make-review-refs.mjs', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  .replace('</style>', 'video{width:100%;max-width:560px;border-radius:10px;display:block}.gate{font-size:.9em}.gate li{margin:.25em 0}.stuck li{margin:.4em 0}figcaption a{font-size:.75em;color:#6b6258;overflow-wrap:anywhere}</style>');

const G = (a, b, c, d, e, f) => ['א. ספירה - ' + a, 'ב. צד - ' + b, 'ג. עומק - ' + c, 'ד. רציפות - ' + d, 'ה. התאמה למפרט - ' + e, 'ו. מבט של מאמן - ' + f];
const READY = [
  { id: 'x373', he: 'סיבובי גו בעמידה', en: 'Standing Torso Twists', s: 'x373/start.png', e: 'x373/end.png', b: 'x373/end-b.png',
    loop: 'x373/preview/anim.mp4', loopCap: 'הלולאה: ידיים לצדדים → סיבוב לימין שלו → חזרה → סיבוב לשמאל שלו (היפוך, צילום מלפנים)',
    gate: G('כן: שתי ידיים ושתי רגליים בשני הפריימים.', 'כן: הסיבוב לצד ימין של הדמות (שמאל התמונה), כמו אצלה ב-1:13; עקב שמאל מתרומם ומסתובב.',
      'כן: צילום מלפנים; היד ששמאל הדמות חוצה מלפנים לחזה, היד השנייה נעלמת מאחורי הכתף המסתובבת.', 'כן: כף רגל ימין במקום, האגן באותו גובה; מסתובבים הגו, הראש והידיים.',
      'כן: עמידה רחבה, ידיים ישרות בגובה הכתפיים בפריים 1; בפריים 2 סיבוב של כ-60°.', 'כן: סיבוב גו מבוקר לשני הצדדים, בלי הטיה הצידה.') },
  { id: 'x375', he: 'לאנג׳ אחורי עם הושטה מעל הראש', en: 'Reverse Lunge with Overhead Reach', s: 'x375/start.png', e: 'x375/end.png',
    loop: 'x375/preview/anim.mp4', loopCap: 'הלולאה: עמידה → לאנג׳ אחורי ברגל שמאל (הקרובה) עם ידיים למעלה → עמידה. לולאה של רגל אחת (צילום מהצד)',
    gate: G('כן: שתי ידיים ושתי רגליים.', 'כן: פונה לימין התמונה כמו אצלה; רגל שמאל, הקרובה למצלמה, יוצאת אחורה.',
      'כן: הרגל האחורית הקרובה מצוירת מלפנים איפה שהרגליים נפגשות.', 'כן: פריים 2 הוזז כ-270 פיקסלים כך שהרגל הקדמית עומדת בדיוק על כפות הרגליים של פריים 1 (הזזה בלבד, בלי יצירה מחדש); הרקע וקו הרצפה לא זזו.',
      'כן: ידיים על המותניים בעמידה; בסוף לאנג׳ עמוק, ברך אחורית נמוכה, ידיים ישרות מעל הראש, גו זקוף.', 'כן: לאנג׳ אחורי נקי עם הושטה, הברך הקדמית מעל כף הרגל.') },
  { id: 'x376', he: 'מוביליטי לשורשי כף היד', en: 'Wrist Mobility on All Fours', s: 'x376/start.png', e: 'x376/end.png',
    loop: 'x376/preview/anim.mp4', loopCap: 'הלולאה: כף יד ימין (הקרובה) מסתובבת לאצבעות לאחור, וחוזרת',
    gate: G('כן: שתי ידיים ושתי רגליים.', 'כן: ראש לשמאל התמונה כמו אצלה; היד הקרובה (ימין) היא שמסתובבת, כמו ב-3:43.',
      'כן: היד הקרובה נשארת מלפנים, הרחוקה מאחוריה.', 'כן: הברכיים, השוקיים, כפות הרגליים והיד הרחוקה זהות; משתנה רק כף היד הקרובה.',
      'כן: על ארבע, ידיים מתחת לכתפיים; בסוף האצבעות מופנות לאחור לכיוון הברכיים.', 'כן: מתיחה של שורש כף היד בלי להרים את היד מהרצפה. התנועה קטנה מטבעה.') },
  { id: 'x358', he: 'סקוואט היברידי עם משקולות', en: 'Hybrid Dumbbell Squat', s: 'x358/start.png', e: 'x358/end.png', b: 'x358/end-b.png',
    loop: 'x358/preview/anim.mp4', loopCap: 'הלולאה: עמידה → סקוואט → עמידה → סקוואט עם הצד השני (היפוך, צילום מלפנים; "Alt.")',
    gate: G('כן: שתי ידיים, שתי רגליים, שתי משקולות.', 'כן: המשקולת על כתף שמאל של הדמות (ימין התמונה), השנייה תלויה ביד ימין - כמו אצלה ב-5:50.',
      'כן: צילום מלפנים; היד התלויה והמשקולת שלה בין הברכיים, לפני האגן.', 'כן: כפות הרגליים במקום; יורד הגוף, המשקולת שעל הכתף נשארת בכתף.',
      'כן: עמידה רחבה, אצבעות החוצה; בסוף ירכיים כמעט מקבילות לרצפה, גו זקוף, המשקולת התלויה מעל הרצפה.', 'כן: סקוואט סומו עמוק עם גב זקוף, ברכיים מעל האצבעות.') },
  { id: 'x359', he: 'דדליפט רומני מוצלב', en: 'Cross-Body Romanian Deadlift', s: 'x359/start.png', e: 'x359/end.png',
    loop: 'x359/preview/anim.mp4', loopCap: 'הלולאה: עמידה → כפיפת ירך, יד ימין (הרחוקה) יורדת לרצפה מול האצבעות → עמידה. צד אחד (צילום מהצד)',
    gate: G('כן: שתי ידיים, שתי רגליים, שתי משקולות.', 'כן: פונה לימין התמונה כמו אצלה; היד הרחוקה יורדת עד הרצפה, הקרובה נשארת ליד הברכיים.',
      'כן: היד הקרובה ומשקולתה מלפנים; היד הרחוקה מוסתרת חלקית מאחורי הגו.', 'כן: כפות הרגליים במקום.',
      'כן: עמידה עם משקולת בכל יד; בסוף גב ישר בכ-20° מעל האופק, ברכיים רכות, משקולת אחת מעל הרצפה.', 'כן: כפיפת ירך עם גב ישר, לא סקוואט.') },
  { id: 'x362', he: 'פתיחה מפלאנק עם משקולת', en: 'Dumbbell Plank Opener', s: 'x362/start.png', e: 'x362/end.png',
    loop: 'x362/preview/anim.mp4', loopCap: 'הלולאה: פלאנק עם יד ימין (הרחוקה) על משקולת → פתיחה לפלאנק צד, משקולת למעלה → חזרה. צד אחד',
    gate: G('כן: שתי ידיים, שתי רגליים, משקולת אחת.', 'כן: הראש לימין התמונה כמו בשוט A; היד הרחוקה מרימה את המשקולת והגב פונה למצלמה בסוף.',
      'כן: יד התמיכה הקרובה מלפנים; היד העולה מעל הגו.', 'כן: כפות הרגליים במקום; כף יד התמיכה זזה מעט קדימה (כ-4% מרוחב התמונה) תוך הסיבוב.',
      'כן: פלאנק גבוה, רגליים פתוחות; בסוף פלאנק צד, יד ישרה ואנכית עם המשקולת מעל הכתף.', 'כן: גוף בקו ישר בשני המצבים.') },
  { id: 'x363', he: 'חתירה בפלאנק דוב', en: 'Bear Plank Row', s: 'x363/start.png', e: 'x363/end.png',
    loop: 'x363/preview/anim.mp4', loopCap: 'הלולאה: תנוחת דוב → יד ימין (הרחוקה) חותרת → חזרה. צד אחד',
    gate: G('כן: שתי ידיים, שתי רגליים, שתי משקולות בדיוק (בניסיון הראשון הופיעה שלישית - נפסל).', 'כן: היד הרחוקה (ימין) חותרת, הקרובה נשארת על המשקולת שלה - כמו ב-14:54.',
      'כן: היד החותרת והמשקולת שלה מאחורי קו הגו.', 'כן: הרגליים, הברכיים, יד התמיכה והראש במקום.',
      'כן: מצלמה גבוהה באלכסון; ברכיים כפופות מתחת לאגן, ידיים על משקולות; בסוף המשקולת ליד הצלעות.', 'כן: חתירה ביד אחת בלי סיבוב גו.') },
  { id: 'x372', he: 'נגיעה בבהונות מפלאנק', en: 'Plank Toe Touch', s: 'x372/start.png', e: 'x372/end.png',
    loop: 'x372/preview/anim.mp4', loopCap: 'הלולאה: פלאנק רחב → אגן למעלה, יד ימין (הרחוקה) לקרסול שמאל → חזרה. צד אחד',
    gate: G('כן: שתי ידיים, שתי רגליים, שתי משקולות.', 'כן: היד הרחוקה מגיעה לקרסול הקרוב, מוצלב, כמו ב-15:50.',
      'כן: היד המגיעה עוברת מתחת לגוף, מוסתרת חלקית ע"י היד והרגל הקרובות.', 'כן: כפות הרגליים ויד התמיכה במקום.',
      'כן: רגליים פתוחות ברוחב, ידיים על משקולות; בסוף אגן גבוה, ראש בין הידיים, יד אוחזת משקולת ליד הקרסול.', 'כן: פייק מבוקר עם נגיעה מוצלבת.') },
  { id: 'x361', he: 'גשר ישבן B-stance', en: 'B-Stance Glute Bridge', s: 'x361/start.png', e: 'x361/end.png',
    loop: 'x361/preview/anim.mp4', loopCap: 'הלולאה: אגן על הרצפה → גשר → חזרה. צד אחד (OPP היא תחנה נפרדת)',
    gate: G('כן: שתי ידיים, שתי רגליים, משקולת אחת.', 'כן: ראש לימין התמונה כמו אצלה.',
      'כן: הרגל הקרובה מלפנים.', 'כן: הראש, הכתפיים וכפות הרגליים במקום; עולה רק האגן.',
      'כן: שכיבה עם ברכיים כפופות ומשקולת על הבטן התחתונה; בסוף קו ישר מהכתפיים לברכיים.', 'כן: גשר ישבן נקי בלי קשת בגב התחתון.') },
];
const STUCK = [
  ['x377', '90/90 החלפת ירכיים', 'פעמיים המודל שם את כפות הידיים ליד הירכיים ולא מאחורי הישבן כמו אצלה.'],
];
const sec = (x) => `<section id="${x.id}">
  <h2>${x.he} <small dir="ltr">${x.en} · ${x.id}</small></h2>
  ${mp4(x.loop, x.loopCap)}
  <div class="row">${img(x.id + '/ref-start-1024.png', 'רפרנס התחלה')}${img(x.s, 'פריים 1')}</div>
  <div class="row">${img(x.id + '/ref-end-1024.png', 'רפרנס סוף')}${img(x.e, 'פריים 2')}</div>
  ${x.b ? `<div class="row">${img(x.b, 'הצד השני: היפוך של פריים 2')}</div>` : ''}
  <p class="q">מאשר את ${x.he}?</p>
  <details class="gate"><summary>השער החזותי - שש התשובות</summary><ul>${x.gate.map((g) => `<li>${g}</li>`).join('')}</ul></details>
</section>`;
const html = `<title>אצווה 2 מהסרטון - אישור בשם</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;600;800&display=swap" rel="stylesheet">
${style}
<main class="band">
  <h1>אצווה 2 מהסרטון - אישור בשם</h1>
  <ul class="facts"><li>מוכן לאישור: ${READY.map((e) => e.he).join(' · ')}</li><li>נתקע: ${STUCK.map((s) => s[1]).join(' · ')}</li></ul>
  <nav>${READY.map((e) => `<a href="#${e.id}">${e.he}</a>`).join('')}</nav>
  ${READY.map(sec).join('')}
  <section class="stuck"><h2>נתקע</h2><ul>${STUCK.map(([id, he, why]) => `<li><b>${he}</b> <small dir="ltr">${id}</small> - ${why}</li>`).join('')}</ul></section>
</main>`;
fs.writeFileSync(V + 'review-batch2.html', html);
console.log('review-batch2.html', (html.length / 1e6).toFixed(2), 'MB', (html.match(/<img /g) || []).length, 'images', (html.match(/<video /g) || []).length, 'loops');
