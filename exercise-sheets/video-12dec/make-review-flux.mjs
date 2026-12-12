// node exercise-sheets/video-12dec/make-review-flux.mjs - writes video-12dec/review-flux.html: the first two exercises made with the
//   12 Dec method (the real video frame edited by FLUX 3.1 inside a mask), x358 and x365, each loop on top and every final frame beside
//   the video frame it was edited from; the gate per consecutive pair plus question ז (smooth chest and face, nothing from the photo);
//   and x377, which the method cannot make because the video has no frame of the pose.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const D = 'exercise-sheets/', V = D + 'video-12dec/';
const jpg = (f) => {
  const out = execFileSync(FF, ['-v', 'error', '-i', D + f, '-vf', 'scale=900:-1:flags=lanczos,format=yuvj444p', '-q:v', '3', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-'], { maxBuffer: 64 << 20 });
  return 'data:image/jpeg;base64,' + out.toString('base64');
};
const img = (f, cap) => `<figure><img src="${jpg(f)}" alt="${cap}"><figcaption><b>${cap}</b></figcaption></figure>`;
const mp4 = (f, cap) => `<figure><video src="data:video/mp4;base64,${fs.readFileSync(D + f).toString('base64')}" autoplay loop muted playsinline></video><figcaption><b>${cap}</b></figcaption></figure>`;
const style = fs.readFileSync(D + 'wave1-1dec/make-review-refs.mjs', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  .replace('</style>', 'video{width:100%;max-width:560px;border-radius:10px;display:block}.gate li{margin:.3em 0}</style>');

const EX = [
  { id: 'x358', he: 'סקוואט היברידי במשקולות', en: 'Hybrid Dumbbell Squat', loop: 'x358/fseq/anim.mp4',
    loopCap: 'הלולאה: עמידה ← סקוואט ← עמידה ← החלפה (המשקולות זקופות מול החזה, אחת גבוהה ואחת נמוכה) ← הצד השני (היפוך, מותר כי הצילום מלפנים) ← סקוואט ← חזרה',
    frames: [['x358/fseq/start.png', 'עמידה', 'x358/ref-start-1024.png'], ['x358/fseq/end.png', 'סקוואט', 'x358/ref-end-1024.png'], ['x358/fseq/swap.png', 'החלפה', 'x358/ref-swap-1024.png']],
    gate: [
      'עמידה ← סקוואט: כן לכל השש. שתי ידיים ושתי רגליים, כפות הרגליים באותו מקום, המשקולת התלויה יורדת עם הגוף והמשקולת שעל הכתף נשארת.',
      'עמידה ← החלפה: כן. היד התלויה עולה לחזה, היד שעל הכתף יורדת לחזה, והמרפקים קדימה כמו בסרטון.',
      'החלפה ← הצד השני: כן. הידיים ממשיכות באותו כיוון ומגיעות לעמידה ההפוכה.',
      'מבט של מאמן: מתחיל רואה סקוואט, ואז איך המשקולות מתחלפות בין הידיים.',
      'ז: כן בשלושת הפריימים. החזה חלק (טושטש מקומית ונבדק בהגדלה), הראש חלק, המשקולות שחורות ואטומות, ואין שום דבר מהבגדים שלה.'] },
  { id: 'x365', he: 'הילה במשקולת בישיבה מפוסקת', en: 'Seated Straddle Dumbbell Halo', loop: 'x365/fseq/anim.mp4',
    loopCap: 'הלולאה: משקולת אחת בשתי הידיים מול האגן ← עוברת לצד ימין של הראש ← מאחורי הראש ← צד שמאל ← חזרה למטה. הרגליים בפיסוק רחב כל הזמן',
    frames: [['x365/fseq/start.png', 'התחלה, מול האגן', 'x365/flux-start/ref.png'], ['x365/fseq/s1.png', 'צד אחד של הראש', 'x365/flux-s1/ref.png'], ['x365/fseq/end.png', 'מאחורי הראש', 'x365/flux-end/ref.png'], ['x365/fseq/s3.png', 'הצד השני', 'x365/flux-s3/ref.png']],
    gate: [
      'בכל זוג עוקב (כולל האחרון והראשון): כן לכל השש. משקולת אחת, שתי הידיים עליה, הרגליים והאגן לא זזים, והמשקולת מתקדמת סביב הראש בכיוון אחד.',
      'התנוחה עצמה מגיעה מהסרטון, ולכן זה התרגיל שנכשל פעמיים בשיטה הקודמת ועבר כאן בניסיון אחד.',
      'מבט של מאמן: מתחיל רואה שהמשקולת מקיפה את הראש, ושהגו נשאר זקוף.',
      'ז: כן, אחרי תיקון מקומי. בשני פריימים הגיעו מהסרטון פנים (עיניים, אף) ושעון על פרק היד. הפנים טושטשו, והשעון כוסה בעור מהאמה עצמה. אחר כך נבדק כל פריים בהגדלה.'] },
];

const sec = (e) => `<section><h2>${e.he} <span dir="ltr">(${e.en}, ${e.id})</span></h2>
${mp4(e.loop, e.loopCap)}
${e.frames.map(([f, cap, ref]) => `<div class="row">${img(ref, 'הסרטון: ' + cap)}${img(f, 'שלנו: ' + cap)}</div>`).join('\n')}
<h3>השער החזותי</h3><ul class="gate">${e.gate.map((g) => `<li>${g}</li>`).join('')}</ul></section>`;

const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>השיטה החדשה - x358, x365</title>${style}</head><body>
<h1>השיטה החדשה: עריכה של הפריים מהסרטון</h1>
<p>לכל פריים: הפרדה מהרקע והדבקה על הרקע שלנו (בחינם), ואחר כך FLUX 3.1 במצב fast (חצי קרדיט) עם חיתוך החומר מ-EARLY-seated. בסוף טשטוש מקומי של הפטמות, זוהר, והגדלה ל-82%. כל הפריימים של תרגיל אחד מאותו שוט ובאותה הצבה.</p>
<p><b>fast מול quality:</b> בפריים העמידה של x358 התוצאות נראו זהות, אז עברתי ל-fast.</p>
<p><b>מוכן לאישור:</b> x358 ו-x365.</p>
${EX.map(sec).join('\n')}
<section><h2>נתקע: מעבר 90/90 לירכיים, x377 <span dir="ltr">(90/90 Hip Switch)</span></h2>
<p>בסרטון אין אף פריים שבו שתי כפות הידיים מאחורי האגן. בשיטה הזו התנוחה מגיעה מהסרטון, ולכן תנוחה שלא מופיעה בו לא יכולה לצאת. לא הוצא עליו קרדיט.</p>
<p>הקרוב ביותר: עצירה ב-90/90 בשנייה 258.5, עם הידיים על הברך הקדמית. היא נמצאת בשוט אחר, וזה רק אם תאשר.</p>
${img('x377/cand.jpg', 'המועמדים מהסרטון (258.5–263 שניות)')}
</section>
<section><h2>קרדיטים</h2><p>בשלב הזה בערך 8: שלושה ניסויים בהחלפה (3), x358 (3, כולל ניסוי ה-quality וניסיון חוזר אחד לסקוואט כי המשקולת יצאה שקופה), ו-x365 (4 פריימים במצב fast, 2).</p></section>
</body></html>`;
fs.writeFileSync(V + 'review-flux.html', html);
console.log('ok', V + 'review-flux.html', (html.length / 1e6).toFixed(1) + ' MB');
