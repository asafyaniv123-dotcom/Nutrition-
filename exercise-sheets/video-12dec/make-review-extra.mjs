// node exercise-sheets/video-12dec/make-review-extra.mjs - writes video-12dec/review-extra.html: the approval page after Asaf's two rules of
//   12 Dec. Rule 2 (as many frames as a beginner needs): x358 swap, x362 row, x364 redone from the angled shot with the walk, x367 in the
//   six steps he described - each with its loop on top and every frame beside the moment of the video it was drawn from. Rule 1 (a stretch
//   is one still frame, the peak): x374 and x378 from batch 1. Also x360 and x368 from batch 1, ready since that batch and never approved
//   by name. Stuck: x377 (his one try) and x365. The gate answers are per CONSECUTIVE PAIR, the last back to the first included.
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


const F = (f, cap, ref) => `<div class="row">${ref ? img(ref, 'רפרנס: ' + cap) : ''}${img(f, cap)}</div>`;
const READY = [
  { id: 'x358', he: 'סקוואט היברידי במשקולות', en: 'Hybrid Dumbbell Squat', loop: 'x358/seq/anim.mp4',
    loopCap: 'הלולאה: עמידה → סקוואט → עמידה → החלפה (שתי המשקולות על הכתפיים לרגע) → אותו דבר בצד השני (היפוך, 0 קרדיטים) → חזרה',
    frames: [['x358/start.png', 'פריים 1 - עמידה (מאושר)'], ['x358/end.png', 'פריים 2 - סקוואט (מאושר)'], ['x358/f-swap/end.png', 'חדש: ההחלפה', 'x358/ref-swap-1024.png']],
    gate: ['עמידה→סקוואט: מאושר באצווה 2.', 'עמידה→החלפה: כן לכל השש - שתי משקולות בדיוק, כפות הרגליים במקום, רק היד התלויה עולה לכתף; מתחיל רואה איך המשקולות מתחלפות.', 'החלפה→עמידה בצד השני: כן - היפוך של פריים 1, היד שהייתה על הכתף יורדת.'] },
  { id: 'x362', he: 'פותחן פלאנק', en: 'Plank Opener', loop: 'x362/seq/anim.mp4',
    loopCap: 'הלולאה: פלאנק עם יד על המשקולת → חתירה עד הצלעות → פתיחה לפלאנק צד והרמה למעלה → חתירה → חזרה (הדרך למטה היא הדרך למעלה)',
    frames: [['x362/start.png', 'פריים 1 (מאושר)'], ['x362/f-row/end.png', 'חדש: החתירה, לפני הפתיחה', 'x362/ref-row-1024.png'], ['x362/end.png', 'פריים 2 - פתוח (מאושר)']],
    gate: ['פלאנק→חתירה: כן לכל השש - משקולת אחת, יד התמיכה ורגליים במקום, החזה עדיין לרצפה; מתחיל רואה שהמשקולת עולה קודם לצלעות.', 'חתירה→פתיחה: כן - הגוף נפתח והיד ממשיכה למעלה מאותה נקודה.'] },
  { id: 'x364', he: 'שכיבת סמיכה מהלכת עם משקולת', en: 'Walking Dumbbell Push-Up', loop: 'x364/b/seq/anim.mp4',
    loopCap: 'הלולאה: יד ימין על המשקולת → ירידה → עלייה → יד ימין יוצאת הצידה → יד שמאל עולה על המשקולת → חזרה. צולם מחדש מהזווית האלכסונית: מהצד ההליכה מעל המשקולת לא נראית',
    frames: [['x364/b/start.png', 'פריים 1 - יד ימין על המשקולת', 'x364/b/ref-1-1024.png'], ['x364/b/f2/end.png', 'פריים 2 - למטה', 'x364/b/ref-2-1024.png'], ['x364/b/f3/end.png', 'פריים 3 - יד ימין יוצאת הצידה', 'x364/b/ref-3-1024.png'], ['x364/b/f4/end.png', 'פריים 4 - יד שמאל על המשקולת', 'x364/b/ref-4-1024.png']],
    gate: ['1→2: כן לכל השש - הידיים והמשקולת במקום, הגוף יורד בקו ישר.', '1→3: כן - רק יד ימין זזה החוצה, המשקולת נשארת בין הידיים.', '3→4: כן בניסיון השני - בראשון המשקולת זזה במקום שהגוף יזוז; בשני היא נשארת והיד הרחוקה עולה עליה.', 'מתחיל מבין: משקולת אחת, והידיים "הולכות" מעליה מצד לצד.'] },
  { id: 'x367', he: 'גרירת משקולת בפלאנק', en: 'Plank Dumbbell Drag', loop: 'x367/seq/anim.mp4',
    loopCap: 'הלולאה, בשישה שלבים כמו שתיארת: יד ימין נכנסת מתחת לגוף ותופסת → גוררת לצד הקרוב → חוזרת לפלאנק → יד שמאל נכנסת ותופסת → גוררת בחזרה → חזרה',
    frames: [['x367/start.png', 'פריים 1 (מאושר)'], ['x367/f2/end.png', 'פריים 2 - היד הקרובה תופסת מתחת לגוף', 'x367/ref-f2-1024.png'], ['x367/end.png', 'פריים 3 - נגררה לצד הקרוב (מאושר)'], ['x367/f4/end.png', 'פריים 4 - היד חוזרת לפלאנק', 'x367/ref-f4-1024.png'], ['x367/f5/end.png', 'פריים 5 - היד הרחוקה תופסת', 'x367/ref-f5-1024.png'], ['x367/f6/end.png', 'פריים 6 - נגררה בחזרה', 'x367/ref-f6-1024.png']],
    gate: ['בכל זוג עוקב זזה יד אחת בלבד; הרגליים והיד השנייה במקום; משקולת אחת בדיוק.', '6→1: היד משחררת; המשקולת מסתיימת מעט עמוק יותר בצד הרחוק מאשר בפריים 1 - בכיוון הגרירה, ולא נראה כקפיצה.', 'מתחיל מבין כל שלב: מי תופסת, לאן גוררת, ומתי היד חוזרת.'] },
  { id: 'x374', he: 'הטיה לצד בעמידה', en: 'Standing Side Bend', still: 'x374/still/anim.mp4',
    loopCap: 'תמונה אחת - שיא ההטיה (כלל 1: מתיחה = פריים השיא, בלי לולאה). 0 קרדיטים',
    frames: [['x374/end.png', 'שיא ההטיה', 'x374/ref-end-1024.png']],
    gate: ['כן לכל השש: שתי ידיים ושתי רגליים, היד העליונה מעל הראש, היד התחתונה מחליקה על הירך, הרגליים במקום - שיא, לא התחלה.'] },
  { id: 'x378', he: 'חיבוק ברך לחזה בשכיבה', en: 'Lying Knee Hug', still: 'x378/still/anim.mp4',
    loopCap: 'תמונה אחת - הברך מחובקת לחזה (כלל 1). זה גם פותר את בעיית החלפת הרגליים. 0 קרדיטים (מהניסיון הקיים v2)',
    frames: [['x378/v2-end/end.png', 'שיא החיבוק', 'x378/ref-end-1024.png']],
    gate: ['כן לכל השש: ברך אחת מחובקת בשתי הידיים מתחת לברך, הרגל השנייה ישרה על הרצפה, הראש על הרצפה. הרגל המחובקת היא הרחוקה - בתמונה אחת זה לא משנה.'] },
  { id: 'x360', he: 'חתירה בהטיה עם תמיכה על משקולת', en: 'Supported Bent-Over Dumbbell Row', loop: 'x360/preview/anim.mp4',
    loopCap: 'מאצווה 1 - מוכן מאז ולא אושר בשם. הלולאה: יד ימין למטה → שיא החתירה → למטה',
    frames: [['x360/start.png', 'פריים 1', 'x360/ref-start-1024.png'], ['x360/end.png', 'פריים 2', 'x360/ref-end-1024.png']],
    gate: ['כן לכל השש (מאצווה 1). מתחיל מבין: שני שלבים, אין שלב נסתר.'] },
  { id: 'x368', he: 'בעיטות בשולחן הפוך', en: 'Reverse Tabletop Kicks', loop: 'x368/preview/anim.mp4',
    loopCap: 'מאצווה 1 - מוכן מאז ולא אושר בשם. הלולאה: שולחן הפוך → בעיטה ברגל ימין → שולחן',
    frames: [['x368/start.png', 'פריים 1', 'x368/ref-start-1024.png'], ['x368/end.png', 'פריים 2', 'x368/ref-end-1024.png']],
    gate: ['כן לכל השש (מאצווה 1). מתחיל מבין: שני שלבים, אין שלב נסתר.'] },
];
const STUCK = [
  ['x377', 'החלפת ירכיים 90/90', 'הניסיון האחד (עריכה של פריים 1 לתנוחת השיא, כפות הידיים מאחור) - הרגליים יצאו נכון, אבל יד שמאל שוב על הרצפה לצד האגן ולא מאחוריו. לא ניסיתי שוב.', 'x377/peak/end.png'],
  ['x365', 'הילה בישיבה פשוקה', 'מאצווה 1: בפריים 1 הרגליים פתוחות כ-170° במקום כ-120°. ניסיון נוסף מחכה לאישור שלך.', null],
];
const sec = (x) => `<section id="${x.id}">
  <h2>${x.he} <small dir="ltr">${x.en} · ${x.id}</small></h2>
  ${mp4(x.loop || x.still, x.loopCap)}
  ${x.frames.map(([f, cap, ref]) => F(f, cap, ref)).join('\n  ')}
  <p class="q">מאשר את ${x.he}?</p>
  <details class="gate"><summary>השער החזותי - לכל זוג פריימים עוקבים</summary><ul>${x.gate.map((g) => `<li>${g}</li>`).join('')}</ul></details>
</section>`;
const html = `<title>הפריימים החסרים והמתיחות - אישור בשם</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;600;800&display=swap" rel="stylesheet">
${style}
<main class="band">
  <h1>הפריימים החסרים והמתיחות - אישור בשם</h1>
  <ul class="facts"><li>מוכן לאישור: ${READY.map((e) => e.he).join(' · ')}</li><li>נתקע: ${STUCK.map((s) => s[1]).join(' · ')}</li><li>כבר עלו לאפליקציה (dev + stable) לפי האישור שלך: 8 לולאות מאצוות 2-3, 3 מתיחות כתמונה אחת, ומתיחת ספה (x379) עם הרשומה שלה במאגר.</li></ul>
  <nav>${READY.map((e) => `<a href="#${e.id}">${e.he}</a>`).join('')}</nav>
  ${READY.map(sec).join('')}
  <section class="stuck"><h2>נתקע</h2><ul>${STUCK.map(([id, he, why]) => `<li><b>${he}</b> <small dir="ltr">${id}</small> - ${why}</li>`).join('')}</ul>
  ${STUCK.filter((s) => s[3]).map(([id, he, , f]) => `<div class="row">${img(id + '/ref-end-1024.png', 'רפרנס: ' + he)}${img(f, 'הניסיון - לא לאישור')}</div>`).join('')}</section>
</main>`;
fs.writeFileSync(V + 'review-extra.html', html);
console.log('review-extra.html', (html.length / 1e6).toFixed(2), 'MB', (html.match(/<img /g) || []).length, 'images', (html.match(/<video /g) || []).length, 'loops');
