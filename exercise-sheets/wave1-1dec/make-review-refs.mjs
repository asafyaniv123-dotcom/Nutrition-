// node exercise-sheets/wave1-1dec/make-review-refs.mjs - writes wave1-1dec/review-refs.html: the consolidated reference-approval page for
//   wave 1 batch 1 (x353-x357). Per exercise: the start and end crops (1024), the motion sheet, the skeleton on the reference, and what
//   must be known before frame 1 (anatomy, equipment, physics, method row, the open question). Every image is embedded as a base64 JPEG
//   (side files showed "?" on his phone, 13 Nov). Image rows are direction:ltr so the start stays on the left, as in the motion sheet.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const D = 'exercise-sheets/';
const jpg = (f, w) => {
  const out = execFileSync(FF, ['-v', 'error', '-i', D + f, '-vf', (w ? 'scale=' + w + ':-1:flags=lanczos,' : '') + 'format=yuvj444p', '-q:v', '3', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-'], { maxBuffer: 64 << 20 });
  return 'data:image/jpeg;base64,' + out.toString('base64');
};
const img = (f, cap, w) => `<figure><img src="${jpg(f, w)}" alt="${cap}"><figcaption>${cap}</figcaption></figure>`;

const EX = [
  {
    id: 'x353', he: 'קפיצות פיסוק', en: 'Jumping Jacks', glow: 'כתפיים (deltoids), ושוקיים חלש יותר',
    src: 'GIF של fitnessprogramer, פריימים 0 ו-6 (ב-muscleandstrength.com אין לתרגיל הזה עמוד - חיפשתי)',
    cam: 'מלפנים, ישר, בגובה החזה. מעתיקים כמו שהיא.',
    start: 'עמידה זקופה. שתי הרגליים ישרות וצמודות, כפות הרגליים זו ליד זו על הרצפה, פונות קדימה. שתי הידיים ישרות לצד הגוף, כפות הידיים ליד הירכיים. ראש ישר, מבט קדימה.',
    end: 'הרגליים פתוחות לרוחב, כל רגל ישרה (כיפוף 176°-179°) ובזווית של כ-25° מהאנך, כפות הרגליים בערך ברוחב פי 2.5 מהכתפיים, על הרצפה. שתי הידיים מורמות מעל הראש, המרפקים כפופים מעט (150°), כפות הידיים כמעט נוגעות זו בזו. הגו והראש לא זזים.',
    gear: 'אין ציוד. רק רצפה.',
    phys: 'בשני הפריימים שתי כפות הרגליים על הרצפה - זו קפיצה שנוחתת, אבל כפות הרגליים מחליפות מקום בכוונה (צמודות ← פתוחות). לכן בשלב ג אין נעילת נעליים: feet=none, ורק הרצפה נעולה. הראש יורד מעט בסוף כי הרגליים פתוחות - זה נכון ולא פגם.',
    row: 'שורה א - שני פאנלים (תנועה בינונית, קפיצה). פריים 2 כעריכה ישירה של פריים 1.',
    q: 'כפות הרגליים זזות ממקומן בכוונה. הכלל "נקודת מגע קפואה" לא חל עליהן כאן - האם זה מקובל עליך?',
    skel: ['skel-start.png', 'skel-end.png'],
  },
  {
    id: 'x354', he: 'ברכיים גבוהות', en: 'High Knees', glow: 'קדמת הירך של הרגל המורמת (quadriceps), ובטן חלש יותר',
    src: 'GIF של fitnessprogramer (High Knee Run), פריימים 0 ו-6 (ב-muscleandstrength.com אין עמוד)',
    cam: 'מהצד, מימין לדמות, הדמות פונה ימינה. בגובה האגן.',
    start: 'עומד על רגל שמאל (הרחוקה), ישרה (172°), כף הרגל שטוחה על הרצפה. רגל ימין (הקרובה) מורמת: הירך אופקית בגובה האגן (15° מעל האופק), הברך כפופה ל-64°, השוק תלויה מטה, הבהונות מצביעות לרצפה. שתי הידיים קדימה בגובה המותניים, כפות הידיים למטה, מעל הברך המורמת. גו זקוף (85°), מבט קדימה.',
    end: 'החילוף: עומד על רגל ימין (הקרובה), ישרה (178°). רגל שמאל (הרחוקה) מורמת באותה זווית - ירך אופקית, ברך 64°. הידיים, הגו והראש בדיוק כמו בהתחלה.',
    gear: 'אין ציוד. רק רצפה.',
    phys: 'ריצה במקום: בכל רגע רגל אחת על הרצפה. הרגל העומדת מתחלפת, ולכן אין נקודת מגע שקפואה בשני הפריימים - רק המקום על הרצפה שבו הדמות עומדת.',
    row: 'שורה ג - תנוחת הסוף לבד (איברים שמתחלפים: ברך אחת למעלה ← הברך השנייה).',
    q: 'מהצד, הקרובה והרחוקה נראות כמעט זהות בדמות שקופה בצבע אחד (כך נכשל x222, ו-x197 בשיטה ג). ההצעה: להשאיר את זווית הרפרנס, ואם המעבר לא נקרא - לעבור לרפרנס בשלושה רבעים. מאשר להתחיל מהצד?',
    skel: ['skel-start.png', 'skel-end.png'],
  },
  {
    id: 'x355', he: 'בעיטות עקב לישבן', en: 'Butt Kicks', glow: 'אחורי הירך של הרגל הבועטת (hamstrings), ושוקיים חלש יותר',
    src: 'GIF של fitnessprogramer, פריימים 0 ו-6 (ב-muscleandstrength.com אין עמוד)',
    cam: 'שלושה רבעים מלפנים, הדמות פונה מעט ימינה, בגובה החזה.',
    start: 'עומד על רגל שמאל, ישרה (176°). רגל ימין (הקרובה) בועטת לאחור: הירך כמעט אנכית מתחת לגוף, הברך כפופה חזק (30°), העקב ליד הישבן. יד ימין למטה ולאחור לצד הגוף, יד שמאל כפופה (30°) והאגרוף מול החזה. גו זקוף, מבט קדימה.',
    end: 'החילוף: עומד על רגל ימין, ישרה (180°). רגל שמאל (הרחוקה) בועטת לאחור, ברך 49°, העקב מאחורי הישבן. הידיים מתחלפות כמו בריצה: יד ימין כפופה מול החזה, יד שמאל למטה.',
    gear: 'אין ציוד. רק רצפה.',
    phys: 'ריצה במקום, רגל אחת על הרצפה בכל רגע. הברך של הרגל הבועטת מצביעה למטה ונשארת מתחת לגוף - לא נעה קדימה.',
    row: 'שורה ג - תנוחת הסוף לבד (רגליים וידיים שמתחלפות).',
    q: 'אין שאלה פתוחה מעבר לאישור הרפרנס.',
    skel: ['skel-start.png', 'skel-end.png'],
  },
  {
    id: 'x356', he: 'קפיצות מחליק', en: 'Skaters', glow: 'ישבן של רגל הנחיתה (gluteus), וקדמת הירך חלש יותר',
    src: 'GIF של fitnessprogramer, פריימים 0, 6 ו-12 (ב-muscleandstrength.com אין עמוד)',
    cam: 'מלפנים ומלמעלה (המצלמה גבוהה ומביטה מטה). חשוב: כשהמצלמה שלנו נמוכה מזו של הרפרנס, pose-parity נכשל (x346).',
    start: 'נחיתה בצד ימין של התמונה על רגל שמאל, ישרה כמעט (178°), כף הרגל על הרצפה. רגל ימין חולפת מאחוריה, כפופה (149°), כף הרגל באוויר. הגו נוטה קדימה ולצד. יד ימין חוצה את הגוף מול החזה, יד שמאל מאחור ולמעלה.',
    end: 'תמונת מראה של ההתחלה: נחיתה בצד שמאל של התמונה על רגל ימין, רגל שמאל חולפת מאחור, הידיים מוחלפות. (מדדתי: הסוף קרוב מאוד להתחלה בהיפוך אופקי - PSNR 25.6 מול 13.6 בלי היפוך.)',
    gear: 'אין ציוד. רק רצפה.',
    phys: 'כל הגוף עובר מצד לצד, כחצי רוחב התמונה, וכף רגל הנחיתה מחליפה מקום. בין שני הפריימים יש פריים אמצע (6): עמידה רחבה במרכז, רגל אחת דוחפת והשנייה באוויר. שני פריימים לבד ייראו כ"קפיצת טלפורט" (x221).',
    row: 'אף שורה בטבלה לא מתאימה: כל הגוף זז הצידה וכפות הרגליים מחליפות מקום. ההצעה: פריים 1 (קרדיט), פריים 3 = היפוך אופקי של פריים 1 (בחינם, כמו בקוזאק x173), ופריים אמצע אחד בעריכה (קרדיט), לולאה ב-gif-seq: צד, אמצע, צד שני, אמצע.',
    q: 'עצירה: הסקיל אומר לא לפתוח תרגיל שבו כף הרגל מחליפה נקודת מגע עד שיש לזה פתרון, ושיטה שלא בטבלה דורשת את אישורך לפני קרדיט. מאשר את ההצעה למעלה, או לדחות את התרגיל?',
    skel: ['skel-start.png', 'skel-mid.png'], mid: true,
  },
  {
    id: 'x357', he: 'סקוואט קפיצה', en: 'Squat Jumps', glow: 'קדמת הירך (quadriceps), וישבן חלש יותר',
    src: 'סרטון של muscleandstrength.com (Bodyweight Squat Jump), פריימים 30 ו-34, כל 250 מ"ש. יש גם GIF של fitnessprogramer כחלופה, באישה.',
    cam: 'שלושה רבעים מלפנים, מימין לדמות, הדמות פונה ימינה. בגובה האגן.',
    start: 'סקוואט עמוק: הירכיים אופקיות, הברכיים כפופות (54°-60°), כפות הרגליים שטוחות על הרצפה ברוחב הכתפיים. הגו נוטה קדימה (34° מהאופק). שתי הידיים ישרות קדימה בגובה הכתפיים, כפות הידיים צמודות.',
    end: 'באוויר, בשיא הקפיצה: הגוף ישר ואנכי (92°), הרגליים כמעט ישרות (162°-178°), כפות הרגליים מתוחות והבהונות מצביעות מטה, כ-9% מגובה התמונה מעל הרצפה. שתי הידיים ישרות למטה ולאחור, מאחורי הגוף.',
    gear: 'אין ציוד. רק רצפה.',
    phys: 'כל הגוף עולה. בסוף אין שום נקודת מגע - הדמות באוויר. אין מה לנעול חוץ מהרצפה והצל.',
    row: 'שורת "כל הגוף עולה או יורד" - לפי הטבלה לא מוציאים קרדיט לפני תשובה שלך.',
    q: 'עצירה: (1) מאשר שני פריימים, סקוואט ושיא קפיצה, למרות הלקח של x221 (שני פריימים של קפיצה נראו כטלפורט, ושם הוסף פריים אמצע)? (2) רפרנס של muscleandstrength (אדם אמיתי, צילום רחב) או ה-GIF של fitnessprogramer?',
    skel: ['skel-start.png', 'skel-end.png'],
  },
];

const sec = (e) => `
<section class="ex" id="${e.id}">
  <header class="exh"><h2>${e.he}</h2><p class="sub"><span dir="ltr">${e.id} · ${e.en}</span></p></header>
  <div class="row two">${img(e.id + '/ref-start-1024.png', 'התחלה - ref-start')}${e.mid ? img(e.id + '/ref-mid-1024.png', 'אמצע - ref-mid') : ''}${img(e.id + '/ref-end-1024.png', 'סוף - ref-end')}</div>
  <div class="row one">${img(e.id + '/ref-motion.png', 'גיליון התנועה: התחלה משמאל, סוף מימין', 1600)}</div>
  <div class="row two">${e.skel.map((s, i) => img(e.id + '/' + s, 'שלד: ' + (i ? (e.mid ? 'אמצע' : 'סוף') : 'התחלה') + ' (ורוד = ימין הדמות, תכלת = שמאל; עבה = קרוב)', 900)).join('')}</div>
  <dl>
    <dt>מקור</dt><dd>${e.src}</dd>
    <dt>מצלמה</dt><dd>${e.cam}</dd>
    <dt>תנוחת התחלה</dt><dd>${e.start}</dd>
    <dt>תנוחת סוף</dt><dd>${e.end}</dd>
    <dt>ציוד</dt><dd>${e.gear}</dd>
    <dt>פיזיקה</dt><dd>${e.phys}</dd>
    <dt>השריר שזוהר</dt><dd>${e.glow}. בספרייה השריר הראשון של התרגיל הוא "אירובי", שאינו שריר - לכן הזוהר נלקח מהאדום שברפרנס.</dd>
    <dt>שיטה</dt><dd>${e.row}</dd>
  </dl>
  <p class="q">${e.q}</p>
</section>`;

const html = `<title>אישור רפרנסים - גל 1</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;600;800&display=swap" rel="stylesheet">
<style>
/* VOICE work: a review sheet he approves by name
   IDEA the studio our figure lives in - dark brown ground, amber light
   PICTURE each exercise's reference pair, large, start left and end right
   COLOUR brown ground, sand ink, amber accent, a warm red for stops
   TYPE Heebo 800 + Heebo
   LAYOUT one column of exercises; image rows two-up, stacked under 600px */
:root{color-scheme:light dark;--bg:light-dark(#f4ede4,#1a130e);--panel:light-dark(#ffffff,#251b14);--ink:light-dark(#2a1d12,#f1e6d8);--mute:light-dark(#6b5a4a,#bba891);--amber:light-dark(#9a5a00,#f0a63a);--rule:light-dark(#e0d4c4,#3a2c20);--stop:light-dark(#a3261b,#ff8a7a)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{background:var(--bg);color:var(--ink);font:16px/1.6 Heebo,system-ui,sans-serif;overflow-x:clip;direction:rtl;margin:0}
.band{padding-block:clamp(24px,4vw,48px);padding-left:max(5vw,16px,env(safe-area-inset-left,0px));padding-right:max(5vw,16px,env(safe-area-inset-right,0px));max-width:1240px;margin-inline:auto}
h1{font-size:clamp(30px,5vw,44px);line-height:1.1;letter-spacing:-.02em;margin:0 0 12px;font-weight:800}
.lead{font-size:17px;max-width:64ch;margin:0 0 8px}
.facts{display:flex;flex-wrap:wrap;gap:8px 20px;color:var(--mute);margin:12px 0 0;padding:0;list-style:none}
.facts b{color:var(--amber)}
nav{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}
nav a{color:var(--ink);text-decoration:none;border:1px solid var(--rule);background:var(--panel);padding:8px 14px;border-radius:8px}
nav a:hover{border-color:var(--amber)}
.ex{border-top:1px solid var(--rule);padding-top:28px;margin-top:28px}
.exh h2{font-size:30px;line-height:1.1;margin:0;font-weight:800}
.sub{color:var(--mute);margin:4px 0 16px}
.row{display:grid;gap:12px;margin-bottom:12px;direction:ltr}
.row.two{grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))}
.row.one{grid-template-columns:minmax(0,1fr)}
figure{margin:0;background:#fff;border:1px solid var(--rule);border-radius:10px;overflow:hidden;display:flex;flex-direction:column}
figure img{display:block;width:100%;height:auto;max-height:560px;object-fit:contain;background:#fff}
figcaption{direction:rtl;font-size:14px;padding:8px 12px;background:var(--panel);color:var(--mute);border-top:1px solid var(--rule)}
dl{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:8px 18px;margin:16px 0}
dt{font-weight:600;color:var(--amber)}
dd{margin:0}
.q{background:var(--panel);border:1px solid var(--rule);border-right:4px solid var(--stop);padding:12px 16px;border-radius:8px;margin:0}
.close{border-top:1px solid var(--rule);margin-top:32px;padding-top:24px}
.close h2{font-size:26px;margin:0 0 8px}
@media(max-width:600px){dl{grid-template-columns:minmax(0,1fr)}dt{margin-top:6px}}
</style>
<main class="band">
  <h1>אישור רפרנסים - גל 1, חמשת הראשונים</h1>
  <p class="lead">חמשת התרגילים הראשונים של האימון המודרך. לכל אחד: החיתוכים שמהם ייבנה פריים 1, גיליון התנועה, השלד, ומה שצריך לדעת לפני קרדיט. פריים 1 יוצא רק לתרגיל שתאשר כאן בשמו.</p>
  <ul class="facts"><li>קרדיטים שהוצאו: <b>0</b></li><li>יתרה ב-Higgsfield: <b>675.9</b></li><li>נוספו לספרייה: <span dir="ltr">x353-x357</span>, ב-11 שפות</li></ul>
  <nav>${EX.map((e) => `<a href="#${e.id}">${e.he}</a>`).join('')}</nav>
  ${EX.map(sec).join('')}
  <section class="close">
    <h2>מחכה לך</h2>
    <p>לאשר בשם את הרפרנסים של כל תרגיל שמתאים, ולענות על שלוש השאלות: כפות הרגליים שזזות בקפיצות פיסוק, זווית הצד בברכיים גבוהות, ושתי העצירות - קפיצות מחליק וסקוואט קפיצה. אחרי אישור: קרדיט אחד לפריים 1 של כל תרגיל שאושר, וכל פריים עובר לבד את כל השערים לפני שהוא מוצג לך.</p>
    <p>ועוד דבר אחד לגל הבא: "המתיחה הגדולה בעולם" (<span dir="ltr">x341</span>) כבר בספרייה ויש לה הדגמה ב-dev וביציב, ולכן היא יוצאת מהרשימה.</p>
  </section>
</main>`;
fs.writeFileSync(D + 'wave1-1dec/review-refs.html', html);
console.log('review-refs.html', (html.length / 1e6).toFixed(2), 'MB', (html.match(/<img /g) || []).length, 'images');
