// node exercise-sheets/video-12dec/make-review-batch1.mjs - writes video-12dec/review-batch1.html: the one approval page of batch 1 of the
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
  const vf = ['scale=1024:-1:flags=lanczos', flip ? 'hflip' : '', 'format=yuvj444p'].filter(Boolean).join(',');
  const out = execFileSync(FF, ['-v', 'error', '-i', D + f, '-vf', vf, '-q:v', '2', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-'], { maxBuffer: 64 << 20 });
  return 'data:image/jpeg;base64,' + out.toString('base64');
};
const img = (f, cap, flip) => `<figure><img src="${jpg(f, flip)}" alt="${cap}"><figcaption><b>${cap}</b> · <a href="${RAW + f}" dir="ltr">${f}</a></figcaption></figure>`;
const mp4 = (f, cap) => `<figure><video src="data:video/mp4;base64,${fs.readFileSync(D + f).toString('base64')}" autoplay loop muted playsinline></video><figcaption><b>${cap}</b></figcaption></figure>`;
const style = fs.readFileSync(D + 'wave1-1dec/make-review-refs.mjs', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  .replace('</style>', 'video{width:100%;max-width:560px;border-radius:10px;display:block}.gate{font-size:.9em}.gate li{margin:.25em 0}.stuck li{margin:.4em 0}figcaption a{font-size:.75em;color:#6b6258;overflow-wrap:anywhere}</style>');

const READY = [
  { id: 'x374', he: 'הטיה לצד בעמידה', en: 'Standing Side Bend', s: 'x374/c-start.png', e: 'x374/c-end.png', b: 'x374/c-end-b.png',
    loop: 'x374/preview/anim.mp4', loopCap: 'הלולאה: עמידה → הטיה לצד ימין שלו → עמידה → הטיה לצד שמאל שלו (היפוך, צילום מלפנים)',
    gate: [
      'א. ספירה - כן: שתי ידיים ושתי רגליים בשני הפריימים, כל אחת מהכתף או מהירך שלה.',
      'ב. צד - כן: ההטיה לצד ימין של הדמות (שמאל התמונה) כמו אצלה ב-1:45; יד שמאל של הדמות מעל הראש, יד ימין יורדת על הירך.',
      'ג. עומק - כן: צילום מלפנים; היד היורדת מצוירת על הירך, מלפנים, כמו אצלה.',
      'ד. רציפות - כן: הרגליים, כפות הרגליים והאגן זהים בין הפריימים (ננעלו לפריים 1); זזים רק הגו, הראש והידיים.',
      'ה. התאמה למפרט - כן: עמידה רחבה מעט מרוחב הכתפיים, כפות רגליים מעט החוצה; יד עליונה באלכסון מעל הראש; יד תחתונה לאורך הירך עד מעל הברך; אגן במקום, בלי סיבוב גו; מבט למצלמה; בפריים 1 הידיים משוחררות ומעט רחוקות מהגוף.',
      'ו. מבט של מאמן - כן: הטיה צידית נקייה לשני הצדדים, בלי קפיצה של כפות הרגליים במעבר לצד השני.'] },
  { id: 'x360', he: 'חתירה בהטיה עם תמיכה על משקולת', en: 'Supported Bent-Over Dumbbell Row', s: 'x360/start.png', e: 'x360/end.png',
    loop: 'x360/preview/anim.mp4', loopCap: 'הלולאה: יד ימין (הרחוקה) למטה → שיא החתירה → למטה. תחנת OPP = היפוך של כל הלולאה',
    gate: [
      'א. ספירה - כן: שתי ידיים ושתי רגליים, שתי משקולות, כל יד מהכתף שלה.',
      'ב. צד - כן: יד ימין (הרחוקה מהמצלמה) חותרת, יד שמאל (הקרובה) נשענת על המשקולת הזקופה; רגל שמאל קדימה, רגל ימין מאחור - כמו אצלה בשוט B.',
      'ג. עומק - כן: יד שמאל הקרובה מלפנים; היד החותרת והמשקולת שלה עולות מאחורי קו הגו.',
      'ד. רציפות - כן: בחפיפה של שני הפריימים כפות הרגליים, הרגליים, יד התמיכה, המשקולת הזקופה והראש חדים; זזים רק היד החותרת, המשקולת והגו העליון מעט.',
      'ה. התאמה למפרט - כן: מצלמה גבוהה באלכסון מלפנים; עמידה מדורגת, רגל שמאל קדימה כפופה, רגל ימין מאחור ישרה; גו כ-25° מעל האופק, גב ישר; יד שמאל על משקולת זקופה לפני כף הרגל הקדמית; בסוף מרפק גבוה והמשקולת ליד הירך.',
      'ו. מבט של מאמן - כן: חתירה ביד אחת עם תמיכה, בלי סיבוב גו.'] },
  { id: 'x368', he: 'בעיטות בשולחן הפוך', en: 'Reverse Tabletop Kicks', s: 'x368/start.png', e: 'x368/end.png',
    loop: 'x368/preview/anim.mp4', loopCap: 'הלולאה: שולחן הפוך → בעיטה ברגל ימין (הקרובה) → שולחן. לולאה של רגל אחת',
    gate: [
      'א. ספירה - כן: שתי ידיים ושתי רגליים, כל רגל מהירך שלה.',
      'ב. צד - כן: רגל ימין, הקרובה למצלמה, בועטת; רגל שמאל, הרחוקה, נשארת כפופה על הרצפה - כמו אצלה ב-33:09.',
      'ג. עומק - כן: הירך הבועטת מצוירת מלפנים, על המכנס ועל הירך הרחוקה; הברך הרחוקה נראית מאחוריה.',
      'ד. רציפות - כן: הידיים, הכתפיים, הראש והגו במקום; כף הרגל שעל הרצפה זזה מעט (כ-20 פיקסלים מתוך 2048), ובלולאה זה נבלע במעבר.',
      'ה. התאמה למפרט - כן: פונה לימין התמונה; כפות ידיים מאחורי הכתפיים, ידיים ישרות; ברכיים ב-90°; אגן מורם כמעט לגובה הברכיים, גו כ-20°; מבט קדימה ולא לתקרה; בבעיטה רגל ישרה כמעט אנכית.',
      'ו. מבט של מאמן - כן: בעיטה ישרה מתנוחת שולחן, האגן לא צונח.'] },
];
const STUCK = [
  ['x378', 'חיבוק ברך לחזה בשכיבה', 'פעמיים המודל חיבק את רגל שמאל הרחוקה והשאיר על הרצפה את רגל ימין הקרובה, למרות הסימון הכפול בפרומפט.'],
  ['x365', 'הילה בישיבה מפוסקת', 'בניסיון השלישי הרגליים פרושות כמעט בקו ישר (כ-170° ולא כ-120°) ולא באות לכיוון המצלמה.'],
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
const html = `<title>אצווה 1 מהסרטון - אישור בשם</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;600;800&display=swap" rel="stylesheet">
${style}
<main class="band">
  <h1>אצווה 1 מהסרטון - אישור בשם</h1>
  <ul class="facts"><li>מוכן לאישור: ${READY.map((e) => e.he).join(' · ')}</li><li>נתקע: ${STUCK.map((s) => s[1]).join(' · ')}</li></ul>
  <nav>${READY.map((e) => `<a href="#${e.id}">${e.he}</a>`).join('')}</nav>
  ${READY.map(sec).join('')}
  <section class="stuck"><h2>נתקע</h2><ul>${STUCK.map(([id, he, why]) => `<li><b>${he}</b> <small dir="ltr">${id}</small> - ${why}</li>`).join('')}</ul></section>
</main>`;
fs.writeFileSync(V + 'review-batch1.html', html);
console.log('review-batch1.html', (html.length / 1e6).toFixed(2), 'MB', (html.match(/<img /g) || []).length, 'images', (html.match(/<video /g) || []).length, 'loops');
