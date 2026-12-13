// node exercise-sheets/video-12dec/make-review-seven.mjs - writes video-12dec/review-seven.html: the seven exercises still waiting for
//   Asaf's yes (x362, x364, x367, x374, x378, x360, x368), in the shape of review-flux2 (13 Dec): every frame beside the video frame it
//   was drawn from, a close-up sheet (head, each hand with its dumbbell, the overlaps) cut from the FULL-SIZE frame by zoom-sheet.py,
//   and the loop. The frames are the ones the loops were built from; nothing was regenerated. Close-ups go to video-12dec/zoom7/.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const PY = process.env.TEMP + '/rbg/Scripts/python';
const D = 'exercise-sheets/', V = D + 'video-12dec/', Z = V + 'zoom7/';
fs.mkdirSync(Z, { recursive: true });
const jpg = (f, w = 900) => {
  const out = execFileSync(FF, ['-v', 'error', '-i', f, '-vf', `scale=${w}:-1:flags=lanczos,format=yuvj444p`, '-q:v', '3', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-'], { maxBuffer: 64 << 20 });
  return 'data:image/jpeg;base64,' + out.toString('base64');
};
const img = (f, cap) => `<figure><img src="${jpg(D + f)}" alt="${cap}"><figcaption><b>${cap}</b></figcaption></figure>`;
const wide = (f, cap) => `<figure class="wide"><img src="${jpg(f, 1600)}" alt="${cap}"><figcaption><b>${cap}</b></figcaption></figure>`;
const mp4 = (f, cap) => `<figure><video src="data:video/mp4;base64,${fs.readFileSync(D + f).toString('base64')}" autoplay loop muted playsinline></video><figcaption><b>${cap}</b></figcaption></figure>`;
const style = fs.readFileSync(D + 'wave1-1dec/make-review-refs.mjs', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  .replace('</style>', 'video{width:100%;max-width:560px;border-radius:10px;display:block}.wide img{width:100%;max-width:1600px}</style>');

// [frame, caption, video frame, close-up boxes in full-size frame pixels]
const EX = [
  { id: 'x362', he: 'פותחן פלאנק', loop: 'x362/seq/anim.mp4', cap: 'פלאנק עם יד על המשקולת → חתירה לצלעות → פתיחה לפלאנק צד והרמה → חזרה באותה דרך',
    frames: [['x362/start.png', 'פלאנק, יד על המשקולת', 'x362/ref-start-1024.png', 'head:1550,500,1950,850;hand+dumbbell:1300,1050,1850,1420;arm over torso:1250,600,1650,1050'],
      ['x362/f-row/end.png', 'חתירה, לפני הפתיחה', 'x362/ref-row-1024.png', 'head:1550,500,1950,850;rowing hand+dumbbell:1100,850,1650,1100;support hand:1300,1150,1750,1420;rowing arm over torso:1200,600,1650,1050'],
      ['x362/end.png', 'פתוח, המשקולת למעלה', 'x362/ref-end-1024.png', 'head:1500,450,1900,800;top hand+dumbbell:1150,0,1650,300;support hand:1350,1150,1800,1420;shoulder:1200,400,1700,850']] },
  { id: 'x364', he: 'שכיבת סמיכה מהלכת עם משקולת', loop: 'x364/b/seq/anim.mp4', cap: 'יד ימין על המשקולת → ירידה → עלייה → יד ימין יוצאת הצידה → יד שמאל עולה על המשקולת → חזרה',
    frames: [['x364/b/start.png', 'יד ימין על המשקולת', 'x364/b/ref-1-1024.png', 'head:1300,350,1700,750;near hand+dumbbell:750,1150,1450,1550;far hand:1400,1050,1800,1350;arm over torso:900,350,1500,1150'],
      ['x364/b/f2/end.png', 'למטה', 'x364/b/ref-2-1024.png', 'head:1450,800,1850,1200;near hand+dumbbell:750,1150,1450,1550;far hand:1450,1050,1850,1350;arm over torso:900,700,1700,1300'],
      ['x364/b/f3/end.png', 'יד ימין יוצאת הצידה', 'x364/b/ref-3-1024.png', 'head:1350,350,1750,750;near hand:330,1300,850,1600;dumbbell:750,1150,1450,1550;far hand:1450,1050,1850,1350;arm over torso:700,350,1500,1200'],
      ['x364/b/f4/end.png', 'יד שמאל על המשקולת', 'x364/b/ref-4-1024.png', 'head:1350,350,1750,750;near hand:330,1300,850,1600;far hand+dumbbell:750,1150,1450,1550;arm over torso:700,350,1500,1200']] },
  { id: 'x367', he: 'גרירת משקולת בפלאנק', loop: 'x367/seq/anim.mp4', cap: 'יד ימין נכנסת מתחת לגוף ותופסת → גוררת לצד הקרוב → חוזרת לפלאנק → יד שמאל תופסת → גוררת בחזרה → חזרה',
    frames: [['x367/start.png', 'פלאנק', 'x367/ref-start-1024.png', 'head:1300,300,1750,780;near hand:800,1350,1250,1650;far hand:1450,1150,1900,1450;dumbbell:1100,980,1550,1320;near arm over torso:850,450,1300,1100'],
      ['x367/f2/end.png', 'היד הקרובה תופסת מתחת לגוף', 'x367/ref-f2-1024.png', 'head:1300,300,1750,780;near hand+dumbbell:1050,980,1550,1330;far hand:1450,1150,1900,1450;near arm over torso:900,450,1400,1100'],
      ['x367/end.png', 'נגררה לצד הקרוב', 'x367/ref-end-1024.png', 'head:1300,300,1750,780;near hand+dumbbell:450,1300,1100,1720;far hand:1450,1150,1900,1450;near arm over torso:750,450,1350,1150'],
      ['x367/f4/end.png', 'היד חוזרת לפלאנק', 'x367/ref-f4-1024.png', 'head:1300,300,1750,780;near hand:950,1300,1350,1600;far hand:1450,1150,1900,1450;dumbbell:450,1300,1100,1720;near arm over torso:850,450,1300,1100'],
      ['x367/f5/end.png', 'היד הרחוקה תופסת', 'x367/ref-f5-1024.png', 'head:1300,300,1750,780;far hand+dumbbell:450,1300,1100,1720;near hand:1000,1330,1400,1600;crossing arm:700,550,1450,1350'],
      ['x367/f6/end.png', 'נגררה בחזרה', 'x367/ref-f6-1024.png', 'head:1300,300,1750,780;far hand+dumbbell:1100,800,1650,1150;near hand:950,1330,1350,1600;far arm by torso:1150,500,1600,1050']] },
  { id: 'x374', he: 'הטיה לצד בעמידה', loop: 'x374/still/anim.mp4', cap: 'תמונה אחת: שיא ההטיה (מתיחה)',
    frames: [['x374/end.png', 'שיא ההטיה', 'x374/ref-end-1024.png', 'head:580,200,900,500;top hand:400,0,800,250;lower hand on thigh:750,1000,1050,1250;arm by torso:650,450,1000,950']] },
  { id: 'x378', he: 'חיבוק ברך לחזה בשכיבה', loop: 'x378/still/anim.mp4', cap: 'תמונה אחת: הברך מחובקת לחזה (מתיחה)',
    frames: [['x378/v2-end/end.png', 'שיא החיבוק', 'x378/ref-end-1024.png', 'head:50,1020,450,1380;hands on knee:450,780,800,1080;arms over torso:350,1000,800,1380;raised foot:950,740,1200,1020']] },
  { id: 'x360', he: 'חתירה בהטיה עם תמיכה על משקולת', loop: 'x360/preview/anim.mp4', cap: 'יד ימין למטה → שיא החתירה → למטה',
    frames: [['x360/start.png', 'יד למטה', 'x360/ref-start-1024.png', 'head:1250,80,1650,500;support hand on dumbbell:1380,1100,1760,1400;hanging hand+dumbbell:600,1150,1200,1520;arms by torso:750,350,1400,1050'],
      ['x360/end.png', 'שיא החתירה', 'x360/ref-end-1024.png', 'head:1250,80,1650,500;rowing hand+dumbbell:450,400,1000,750;support hand on dumbbell:1380,1100,1760,1400;rowing arm by torso:600,300,1200,950']] },
  { id: 'x368', he: 'בעיטות בשולחן הפוך', loop: 'x368/preview/anim.mp4', cap: 'שולחן הפוך → בעיטה ברגל ימין → שולחן',
    frames: [['x368/start.png', 'שולחן הפוך', 'x368/ref-start-1024.png', 'head:200,480,600,880;hands:100,1450,550,1780;feet:1400,1420,1850,1720;arm by torso:200,850,600,1550'],
      ['x368/end.png', 'בעיטה', 'x368/ref-end-1024.png', 'head:200,480,600,880;hands:100,1450,550,1780;kicking foot:700,80,1150,380;planted foot:1380,1400,1830,1720;kicking leg over hips:750,750,1200,1350']] },
];
const zoom = (id, i, f, boxes) => {
  const out = `${Z}${id}-${i + 1}.jpg`;
  execFileSync(PY, ['-I', 'tools/sheets/zoom-sheet.py', D + f, out, boxes]);
  return out;
};
const sec = (e) => `<section><h2>${e.he} <span dir="ltr">(${e.id})</span></h2>
${mp4(e.loop, e.cap)}
${e.frames.map(([f, cap, ref, boxes], i) => `<h3>${i + 1}. ${cap}</h3><div class="row">${img(ref, 'הסרטון')}${img(f, 'שלנו')}</div>${wide(zoom(e.id, i, f, boxes), 'תקריבים: ' + cap)}`).join('\n')}</section>`;

const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>שבעה תרגילים לאישור</title>${style}</head><body>
<h1>שבעה תרגילים שמחכים לאישור</h1>
<p>אותו מבנה כמו בדף של x358 ו-x365. לכל תרגיל הלולאה שתעלה לאפליקציה. לכל פריים הפריים מהסרטון לצדו, ומתחתיו תקריבים מהקובץ בגודל מלא: הראש, כל יד עם המשקולת שלה ואזורי החפיפה. אף פריים לא נוצר מחדש לדף הזה.</p>
<p><b>לשים לב בתקריבי הראש:</b> הפריימים האלה נוצרו לפני השיטה של 12.12, ובראש יש קווי פנים רכים (אף, שפתיים ועין בפרופיל). זה בולט ב-x368, ב-x374 וב-x378, ופחות ב-x362, ב-x364, ב-x367 וב-x360.</p>
<p>x374 ו-x378 הם מתיחות, ולכן תמונה אחת. x360 ו-x368 מאצווה 1, ומחכים מאז.</p>
${EX.map(sec).join('\n')}
</body></html>`;
fs.writeFileSync(V + 'review-seven.html', html);
console.log('ok', (html.length / 1e6).toFixed(1) + ' MB');
