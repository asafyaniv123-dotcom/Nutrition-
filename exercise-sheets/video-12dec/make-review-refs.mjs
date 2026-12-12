// node exercise-sheets/video-12dec/make-review-refs.mjs - writes video-12dec/review-refs.html: the reference-approval page for the first
//   five exercises taken from the follow-along video Asaf sent (x360 x365 x368 x374 x378, 12 Dec). Per exercise: the start and end crops
//   (1024), the motion sheet, the skeleton (MediaPipe), and what must be known before frame 1. Every image is embedded as base64 JPEG
//   (side files showed "?" on his phone, 13 Nov). Image rows are direction:ltr so the start stays on the left, as in the motion sheet.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const FF = process.env.FFMPEG || path.join(os.tmpdir(), 'fftool/node_modules/ffmpeg-static/ffmpeg.exe');
const D = 'exercise-sheets/';
const jpg = (f, w) => {
  const out = execFileSync(FF, ['-v', 'error', '-i', D + f, '-vf', (w ? 'scale=' + w + ':-1:flags=lanczos,' : '') + 'format=yuvj444p', '-q:v', '3', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-'], { maxBuffer: 64 << 20 });
  return 'data:image/jpeg;base64,' + out.toString('base64');
};
const img = (f, cap, w) => `<figure><img src="${jpg(f, w)}" alt="${cap}"><figcaption>${cap}</figcaption></figure>`;
const SRC = (a, b) => `הסרטון ששלחת, אותה מצלמה בשני הפריימים: התחלה בדקה <span dir="ltr">${a}</span>, סוף בדקה <span dir="ltr">${b}</span>.`;

const EX = [
  {
    id: 'x360', he: 'חתירה בהטיה עם תמיכה', en: 'Supported Bent-Over Dumbbell Row', glow: 'הגב העליון (מעוינים וטרפז אמצעי), ורחב גבי חלש יותר',
    src: SRC('11:57', '11:54.5'),
    cam: 'שלושה רבעים מלפנים, מימין לדמות. המצלמה מעט גבוהה ומביטה מטה.',
    start: 'עמידה מדורגת רחבה: רגל שמאל קדימה וכפופה מעט, רגל ימין רחוקה מאחור וישרה. הגו מוטה קדימה, כמעט אופקי, גב ישר. יד שמאל ישרה ונשענת על משקולת שעומדת זקופה על הרצפה מתחת לכתף. יד ימין ישרה ותלויה מטה, אוחזת משקולת ליד כף הרגל הקדמית.',
    end: 'הכול נשאר במקום, רק יד ימין זזה: המרפק כפוף ומשוך לאחור מעל הגב, המשקולת צמודה למותן.',
    gear: 'שתי משקולות יד משושות. אחת עומדת זקופה על הרצפה ומשמשת תמיכה, והשנייה ביד העובדת.',
    phys: 'שלוש נקודות מגע שלא זזות: שתי כפות הרגליים והיד על המשקולת העומדת. היד התומכת והמשקולת שלה נעולות בשני הפריימים.',
    row: 'רק היד זזה והגוף עומד במקום: שני פאנלים, ואם פאנל הסוף עובר את בדיקה 4 הוא הסוף, בלי עריכה.',
    q: 'שתי הערות. (1) בפריים הסוף קצה השיער נחתך בשולי הסרטון - בפריים שלנו הראש יהיה שלם. (2) הטקסט בספרייה כתוב שהיד התומכת על הירך הקדמית, ובסרטון היא על משקולת עומדת. אתקן את הטקסט ב-11 השפות כך שיתאים לסרטון.',
  },
  {
    id: 'x365', he: 'הילה במשקולת בישיבה מפוסקת', en: 'Seated Straddle Dumbbell Halo', glow: 'כתפיים (deltoids), ובטן חלש יותר',
    src: SRC('19:41', '19:43'),
    cam: 'מלפנים, ישר, בגובה החזה של הדמות היושבת.',
    start: 'ישיבה זקופה על הרצפה, הגב צמוד לקיר, הרגליים ישרות ופסוקות לרוחב, אצבעות הרגליים למעלה. משקולת אחת אופקית מול הבטן, שתי הידיים אוחזות בראשים שלה, המרפקים כפופים לצד הגוף.',
    end: 'המשקולת מאחורי הראש, בגובה העורף. שתי הידיים מעל הראש, המרפקים כפופים ופתוחים לצדדים. הגו, הראש והרגליים בדיוק כמו בהתחלה.',
    gear: 'משקולת יד אחת. בסרטון יש עוד משקולת על הרצפה ליד הקיר - לא נכנסת לפריים שלנו.',
    phys: 'הגוף לא זז, רק הידיים והמשקולת. העכוז וכפות הרגליים קפואים. הסיבוב המלא (לצד, מאחור, לצד השני) מוצג כמעבר בין שני הקצוות: מול הבטן ← מאחורי הראש.',
    row: 'רק הידיים זזות והגוף מונח על הרצפה: שני פאנלים, ואם פאנל הסוף עובר את בדיקה 4 הוא הסוף, בלי עריכה.',
    q: 'הלולאה תראה עלייה וירידה, לא סיבוב שלם. סיבוב אמיתי דורש פריים צד ופריים אמצע, כלומר עוד שני קרדיטים. מקובל לך עלייה וירידה?',
  },
  {
    id: 'x368', he: 'בעיטות בשולחן הפוך', en: 'Reverse Tabletop Kicks', glow: 'ישבן (gluteus), ובטן ויד אחורית חלש יותר',
    src: SRC('33:08.25', '33:09.5'),
    cam: 'מהצד, משמאל לדמות. הדמות פונה ימינה, הראש בצד שמאל של התמונה.',
    start: 'שולחן הפוך: שתי כפות הידיים על הרצפה מאחור, הידיים ישרות, האצבעות לכיוון הגוף. האגן מורם, הגו והירכיים בקו אחד כמעט אופקי. שתי הברכיים כפופות (כ-90°), כפות הרגליים שטוחות על הרצפה.',
    end: 'אותו שולחן, ורגל אחת בועטת ישרה למעלה, כמעט אנכית, כף הרגל מעל האגן. הרגל השנייה, הידיים והאגן נשארים במקום.',
    gear: 'אין ציוד. רק מזרן.',
    phys: 'שתי כפות הידיים וכף הרגל העומדת קפואות. האגן לא צונח בזמן הבעיטה - זו כל הנקודה של התרגיל.',
    row: 'רגל אחת שבועטת לאוויר כשכל השאר עומד: שורה א, שני פאנלים. אם הרגל לא מגיעה לאנך - קווים על הפריים שלנו (שורה ב).',
    q: 'אין שאלה פתוחה מעבר לאישור הרפרנס.',
  },
  {
    id: 'x374', he: 'הטיה לצד בעמידה', en: 'Standing Side Bend', glow: 'האלכסונים (obliques) בצד המתוח',
    src: SRC('36:13.5', '36:15.75'),
    cam: 'מלפנים, ישר, בגובה החזה.',
    start: 'עמידה זקופה, כפות הרגליים מעט רחבות מהאגן, פונות קדימה. שתי הידיים ישרות לצד הגוף, מעט פתוחות. ראש ישר.',
    end: 'יד ימין ישרה מעל הראש ונמתחת אל הצד, יד שמאל מחליקה במורד הירך השמאלית. הגו מוטה לשמאל הדמות (ימין התמונה), כ-30°. כפות הרגליים לא זזות.',
    gear: 'אין ציוד.',
    phys: 'שתי כפות הרגליים קפואות. האגן נשאר כמעט במקום; רק הגו, הראש והידיים זזים.',
    row: 'תנועה בינונית של הגו: שורה א, שני פאנלים.',
    q: 'בסרטון זה תרגיל לסירוגין. הלולאה תראה צד אחד בלבד (עמידה ← הטיה). מקובל?',
  },
  {
    id: 'x378', he: 'חיבוק ברך לחזה בשכיבה', en: 'Lying Knee Hug', glow: 'ישבן (gluteus), וזוקפי הגב חלש יותר',
    src: SRC('39:11', '38:48.5') + ' ההתחלה מהתרגיל שאחריו (שכיבה לנשימות), כי בתרגיל עצמו היא לא שוכבת אף פעם עם שתי הרגליים ישרות. המצלמה זהה - המזרן באותו מקום בשני הפריימים.',
    cam: 'מהצד, הראש בצד שמאל של התמונה.',
    start: 'שכיבה על הגב, שתי הרגליים ישרות על המזרן, כפות הרגליים למעלה. בסרטון הידיים מאחורי הראש; בפריים שלנו הן לצד הגוף, כמו שכתוב בספרייה.',
    end: 'ברך אחת משוכה אל החזה, שתי הידיים מחבקות אותה מתחת לברך. הרגל השנייה ישרה על המזרן. הראש והכתפיים על הרצפה.',
    gear: 'אין ציוד. רק מזרן.',
    phys: 'הגב, הראש והרגל הישרה מונחים על הרצפה ולא זזים. רק רגל אחת והידיים זזות.',
    row: 'ברך שעולה אל החזה, אל אוויר פנוי: שורה ב, קווים על הפריים שלנו.',
    q: 'הידיים בהתחלה: לצד הגוף (כמו בספרייה) או מאחורי הראש (כמו בסרטון)? ההצעה: לצד הגוף, כי משם הן מגיעות לברך בתנועה קצרה וברורה.',
  },
];

const sec = (e) => `
<section class="ex" id="${e.id}">
  <header class="exh"><h2>${e.he}</h2><p class="sub"><span dir="ltr">${e.id} · ${e.en}</span></p></header>
  <div class="row two">${img(e.id + '/ref-start-1024.png', 'התחלה')}${img(e.id + '/ref-end-1024.png', 'סוף')}</div>
  <div class="row one">${img(e.id + '/ref-motion.png', 'גיליון התנועה: התחלה משמאל, סוף מימין', 1600)}</div>
  <div class="row two">${['start', 'end'].map((p, i) => img(e.id + '/skel-' + p + '.png', 'שלד: ' + (i ? 'סוף' : 'התחלה') + ' (ורוד = ימין הדמות, תכלת = שמאל; עבה = קרוב)', 900)).join('')}</div>
  <dl>
    <dt>מקור</dt><dd>${e.src}</dd>
    <dt>מצלמה</dt><dd>${e.cam}</dd>
    <dt>תנוחת התחלה</dt><dd>${e.start}</dd>
    <dt>תנוחת סוף</dt><dd>${e.end}</dd>
    <dt>ציוד</dt><dd>${e.gear}</dd>
    <dt>פיזיקה</dt><dd>${e.phys}</dd>
    <dt>השריר שזוהר</dt><dd>${e.glow}</dd>
    <dt>שיטה</dt><dd>${e.row}</dd>
  </dl>
  <p class="q">${e.q}</p>
</section>`;

const html = `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>אישור רפרנסים - מהסרטון, חמשת הראשונים</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;600;800&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;--bg:light-dark(#f4ede4,#1a130e);--panel:light-dark(#ffffff,#251b14);--ink:light-dark(#2a1d12,#f1e6d8);--mute:light-dark(#6b5a4a,#bba891);--amber:light-dark(#9a5a00,#f0a63a);--rule:light-dark(#e0d4c4,#3a2c20);--stop:light-dark(#a3261b,#ff8a7a)}
*{box-sizing:border-box;min-width:0}
body{background:var(--bg);color:var(--ink);font:16px/1.6 Heebo,system-ui,sans-serif;overflow-x:clip;margin:0}
.band{padding-block:clamp(24px,4vw,48px);padding-inline:max(5vw,16px);max-width:1240px;margin-inline:auto}
h1{font-size:clamp(28px,5vw,42px);line-height:1.15;margin:0 0 12px;font-weight:800}
.lead{font-size:17px;max-width:64ch;margin:0 0 8px}
.facts{display:flex;flex-wrap:wrap;gap:8px 20px;color:var(--mute);margin:12px 0 0;padding:0;list-style:none}
.facts b{color:var(--amber)}
nav{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}
nav a{color:var(--ink);text-decoration:none;border:1px solid var(--rule);background:var(--panel);padding:8px 14px;border-radius:8px}
.ex{border-top:1px solid var(--rule);padding-top:28px;margin-top:28px}
.exh h2{font-size:28px;line-height:1.15;margin:0;font-weight:800}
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
.q{background:var(--panel);border:1px solid var(--rule);border-inline-start:4px solid var(--stop);padding:12px 16px;border-radius:8px;margin:0}
.close{border-top:1px solid var(--rule);margin-top:32px;padding-top:24px}
.close h2{font-size:26px;margin:0 0 8px}
@media(max-width:600px){dl{grid-template-columns:minmax(0,1fr)}dt{margin-top:6px}}
</style>
<main class="band">
  <h1>אישור רפרנסים - מהסרטון, חמשת הראשונים</h1>
  <p class="lead">חמישה מ-21 התרגילים שנוספו מהסרטון ששלחת, אחד מכל אזור בגוף. הרפרנס נלקח מהסרטון עצמו. לכל תרגיל: החיתוכים שמהם ייבנה פריים 1, גיליון התנועה, השלד, ומה שצריך לדעת לפני קרדיט. פריים 1 יוצא רק לתרגיל שתאשר כאן בשמו.</p>
  <ul class="facts"><li>קרדיטים שהוצאו: <b>0</b></li><li>השלד נמדד אוטומטית (MediaPipe). בהתחלה של החתירה ושל ההילה הוא מבלבל בין יד לרגל - התיאור במילים הוא הקובע.</li></ul>
  <nav>${EX.map((e) => `<a href="#${e.id}">${e.he}</a>`).join('')}</nav>
  ${EX.map(sec).join('')}
  <section class="close">
    <h2>מחכה לך</h2>
    <p>לאשר בשם את הרפרנסים של כל תרגיל שמתאים, ולענות על שלוש שאלות: עלייה וירידה במקום סיבוב שלם בהילה, צד אחד בלבד בהטיה לצד, ואיפה הידיים בתחילת חיבוק הברך. אחרי אישור: פריים 1 לכל תרגיל שאושר, עד 5 בבת אחת, וכל פריים עובר את כל השערים לפני שהוא מוצג לך.</p>
  </section>
</main></html>`;
fs.writeFileSync(D + 'video-12dec/review-refs.html', html);
console.log('review-refs.html', (html.length / 1e6).toFixed(2), 'MB', (html.match(/<img /g) || []).length, 'images');
