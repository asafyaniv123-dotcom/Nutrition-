// node exercise-sheets/video-12dec/make-review-batch3.mjs - writes video-12dec/review-batch3.html: the one approval page of batch 3 (seven single moves) of the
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
  { id: 'x364', he: 'שכיבת סמיכה מהלכת עם משקולת', en: 'Walking Dumbbell Push-Up', s: 'x364/start.png', e: 'x364/end.png',
    loop: 'x364/preview/anim.mp4', loopCap: 'הלולאה: פלאנק גבוה ליד המשקולת → ירידה לשכיבת סמיכה → חזרה. צד אחד (צילום מהצד)',
    gate: G('כן: שתי ידיים, שתי רגליים, משקולת אחת.', 'כן: הראש לימין התמונה, כמו אצלה ב-18:46.',
      'כן: היד הקרובה (ימין) מלפנים, הרחוקה מוסתרת מאחורי הגו.', 'כן: כפות הידיים, כפות הרגליים והמשקולת לא זזות; יורד רק הגוף.',
      'כן: פלאנק בקו ישר בהתחלה; בסוף החזה ממש מעל הרצפה והמרפקים לאחור.', 'כן: שכיבת סמיכה מלאה בקו ישר, בלי אגן שוקע.') },
  { id: 'x366', he: 'חתירת רנגייד', en: 'Renegade Row', s: 'x366/start.png', e: 'x366/end.png',
    loop: 'x366/preview/anim.mp4', loopCap: 'הלולאה: פלאנק על שתי משקולות → יד שמאל (הקרובה) חותרת → חזרה. צד אחד',
    gate: G('כן: שתי ידיים, שתי רגליים, שתי משקולות בדיוק.', 'כן: הראש לשמאל התמונה, כמו אצלה ב-25:40; היד הקרובה היא שחותרת.',
      'כן: היד החותרת והמשקולת שלה מצוירות לפני הגו.', 'כן: יד התמיכה על המשקולת שלה ושתי כפות הרגליים במקום.',
      'כן: פלאנק גבוה על שתי משקולות; בסוף המשקולת ליד הירך והמרפק גבוה.', 'כן: חתירה ביד אחת עם אגן ישר, בלי פתיחה הצידה.') },
  { id: 'x367', he: 'גרירת משקולת בפלאנק', en: 'Plank Dumbbell Drag', s: 'x367/start.png', e: 'x367/end.png',
    loop: 'x367/preview/anim.mp4', loopCap: 'הלולאה: פלאנק, המשקולת מתחת לחזה בצד הרחוק → יד ימין (הקרובה) גוררת אותה החוצה לצד הקרוב → חזרה. צד אחד',
    gate: G('כן: שתי ידיים, שתי רגליים, משקולת אחת בדיוק (המשקולת הנוספת שהייתה אצלה ליד הקיר לא צוירה, כי היא לא חלק מהתנועה).', 'כן: היד הקרובה (ימין) גוררת לצד הקרוב, כמו אצלה ב-27:56 (שוט B, מלמעלה באלכסון).',
      'כן: היד הגוררת והמשקולת בחזית, נמוך בתמונה; היד הרחוקה מאחור.', 'כן: היד הרחוקה ושתי כפות הרגליים לא זזות.',
      'כן: רגליים פתוחות ברוחב; בסוף המשקולת על הרצפה מחוץ ליד הקרובה, והמקום מתחת לחזה ריק.', 'כן: גרירה על הרצפה בלי הרמה ובלי סיבוב אגן.') },
  { id: 'x369', he: 'V-אפ אלכסוני', en: 'Diagonal V-Up', s: 'x369/start.png', e: 'x369/end.png',
    loop: 'x369/preview/anim.mp4', loopCap: 'הלולאה: נשען על יד ימין, רגליים ארוכות מרחפות, יד שמאל למעלה → רגליים למעלה ויד שמאל נוגעת בכפות הרגליים → חזרה. צד אחד (OPP הוא תחנה נפרדת)',
    gate: G('כן: שתי ידיים ושתי רגליים.', 'כן: הראש לשמאל התמונה; יד ימין תומכת ויד שמאל מושטת, כמו ב-33:28.',
      'כן: היד המושטת חוצה לפני הרגליים בסוף.', 'כן: הישבן ויד התמיכה לא זזים.',
      'כן: בהתחלה רגליים ישרות ומרחפות מעל הרצפה; בסוף רגליים ישרות בכ-60° והיד נוגעת בכפות הרגליים.', 'כן: V-אפ אלכסוני עם רגליים צמודות וישרות.') },
  { id: 'x370', he: 'מעבר פלאנק צד', en: 'Side Plank Transition', s: 'x370/start.png', e: 'x370/end.png',
    loop: 'x370/preview/anim.mp4', loopCap: 'הלולאה: פלאנק גבוה → פתיחה לפלאנק צד על יד ימין (הקרובה), יד ורגל שמאל למעלה → חזרה. צד אחד',
    gate: G('כן: שתי ידיים ושתי רגליים.', 'כן: הראש לימין התמונה; בסוף הגב פונה למצלמה, כמו אצלה ב-34:40.',
      'כן: יד התמיכה הקרובה מלפנים ולמטה; היד והרגל העליונות מעל הגוף.', 'כן: כף יד התמיכה במקום.',
      'כן: בסוף יד שמאל אנכית ורגל שמאל מורמת מעל הרגל התחתונה.', 'כן: פלאנק צד בקו ישר מהראש לכף הרגל התחתונה.') },
  { id: 'x371', he: 'משיכת ברך מוצלבת', en: 'Cross-Body Mountain Climber', s: 'x371/start.png', e: 'x371/end.png',
    loop: 'x371/preview/anim.mp4', loopCap: 'הלולאה: פלאנק גבוה → ברך ימין (הקרובה) נמשכת קדימה ומתחת לגוף לכיוון המרפק השמאלי → חזרה. צד אחד',
    gate: G('כן: שתי ידיים ושתי רגליים.', 'כן: הראש לימין התמונה, הברך הקרובה היא שנמשכת, כמו ב-35:15.',
      'כן: הברך הקרובה מצוירת מלפנים, מתחת לגוף.', 'כן: כפות הידיים וכף הרגל הרחוקה לא זזות.',
      'כן: בסוף ברך כפופה חזק מתחת לחזה והאגן נמוך ומסובב מעט.', 'כן: מטפס הרים מוצלב, בלי שהברך נוגעת ברצפה.') },
  { id: 'x379', he: 'מתיחת ספה', en: 'Couch Stretch', s: 'x379/start.png', e: 'x379/end.png',
    loop: 'x379/preview/anim.mp4', loopCap: 'הלולאה: לאנג׳ נמוך, השוק האחורית על משטח אנכי, הגו מקופל ויד על הרצפה → הגו מתיישר → חזרה. צד אחד (OPP היא תחנה נפרדת)',
    gate: G('כן: שתי ידיים ושתי רגליים.', 'כן: פונה לשמאל התמונה כמו אצלה; רגל ימין מקדימה, ברך שמאל על הרצפה והשוק שלה על המשטח.',
      'כן: הרגל הקדמית מצוירת לפני הירך האחורית.', 'כן: כף הרגל הקדמית, הברך האחורית, השוק על המשטח והמשטח עצמו לא זזים.',
      'כן: בהתחלה הגו מקופל, יד אחת על הרצפה והאמה השנייה על הברך; בסוף גו זקוף, יד על הברך ויד על המותן.', 'כן: מתיחת ספה נכונה: האגן נע מעט קדימה, השוק האחורית צמודה למשטח.') },
];
const STUCK = [];
const sec = (x) => `<section id="${x.id}">
  <h2>${x.he} <small dir="ltr">${x.en} · ${x.id}</small></h2>
  ${mp4(x.loop, x.loopCap)}
  <div class="row">${img(x.id + '/ref-start-1024.png', 'רפרנס התחלה')}${img(x.s, 'פריים 1')}</div>
  <div class="row">${img(x.id + '/ref-end-1024.png', 'רפרנס סוף')}${img(x.e, 'פריים 2')}</div>
  ${x.b ? `<div class="row">${img(x.b, 'הצד השני: היפוך של פריים 2')}</div>` : ''}
  <p class="q">מאשר את ${x.he}?</p>
  <details class="gate"><summary>השער החזותי - שש התשובות</summary><ul>${x.gate.map((g) => `<li>${g}</li>`).join('')}</ul></details>
</section>`;
const html = `<title>אצווה 3 מהסרטון - אישור בשם</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;600;800&display=swap" rel="stylesheet">
${style}
<main class="band">
  <h1>אצווה 3 מהסרטון - אישור בשם</h1>
  <ul class="facts"><li>מוכן לאישור: ${READY.map((e) => e.he).join(' · ')}</li><li>נתקע: ${STUCK.length ? STUCK.map((s) => s[1]).join(' · ') : 'אין'}</li><li>מתיחת ספה (x379) היא תרגיל חדש: המספר x379 יתווסף למאגר עם האישור</li></ul>
  <nav>${READY.map((e) => `<a href="#${e.id}">${e.he}</a>`).join('')}</nav>
  ${READY.map(sec).join('')}
  ${STUCK.length ? '' : '<!--'}<section class="stuck"><h2>נתקע</h2><ul>${STUCK.map(([id, he, why]) => `<li><b>${he}</b> <small dir="ltr">${id}</small> - ${why}</li>`).join('')}</ul></section>${STUCK.length ? '' : '-->'}
</main>`;
fs.writeFileSync(V + 'review-batch3.html', html);
console.log('review-batch3.html', (html.length / 1e6).toFixed(2), 'MB', (html.match(/<img /g) || []).length, 'images', (html.match(/<video /g) || []).length, 'loops');
