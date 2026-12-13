// node exercise-sheets/b4/make-review-b4.mjs - writes b4/review-b4.html: batch 4 (x380-x388, FLUX fast, 13 Dec) in the shape of
//   review-seven: per exercise the loop, then every frame beside the video frame it was drawn from, and a close-up sheet (head, each
//   hand with its dumbbell, the overlaps) cut from the FULL-SIZE final by zoom-sheet.py. Close-ups are rebuilt here from the finals,
//   so a frame re-made after its zoom can never show an old close-up. Run from the repo root.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const PY = process.env.TEMP + '/rbg/Scripts/python';
const D = 'exercise-sheets/', B = D + 'b4/';
const jpg = (f, w = 900) => {
  const out = execFileSync(FF, ['-v', 'error', '-i', f, '-vf', `scale=${w}:-1:flags=lanczos,format=yuvj444p`, '-q:v', '3', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-'], { maxBuffer: 64 << 20 });
  return 'data:image/jpeg;base64,' + out.toString('base64');
};
const img = (f, cap) => `<figure><img src="${jpg(f)}" alt="${cap}"><figcaption><b>${cap}</b></figcaption></figure>`;
const wide = (f, cap) => `<figure class="wide"><img src="${jpg(f, 1600)}" alt="${cap}"><figcaption><b>${cap}</b></figcaption></figure>`;
const mp4 = (f, cap) => `<figure><video src="data:video/mp4;base64,${fs.readFileSync(f).toString('base64')}" autoplay loop muted playsinline></video><figcaption><b>${cap}</b></figcaption></figure>`;
const style = fs.readFileSync(D + 'wave1-1dec/make-review-refs.mjs', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  .replace('</style>', 'video{width:100%;max-width:560px;border-radius:10px;display:block}.wide img{width:100%;max-width:1600px}</style>');

// [frame dir, caption, close-up boxes in full-size final pixels (null = the zoom.jpg already beside it)]
const EX = [
  { id: 'x380', dir: 'hollowdrive', he: 'הולו הולד עם משקולת ומשיכת ברכיים', cap: 'התחלה → ברך קרובה → התחלה → ברך רחוקה (לסירוגין)',
    frames: [['f-start', 'התחלה', null], ['f-near', 'ברך קרובה', null], ['f-far', 'ברך רחוקה', null]] },
  { id: 'x381', dir: 'sidelungerow', he: 'לאנג׳ צידי עם חתירה גבוהה', cap: 'עמידה → לאנג׳ צידי → עמידה → חתירה גבוהה',
    frames: [['f-start', 'עמידה', 'head:400,40,640,260;hand+dumbbell:280,660,520,860;free hand:620,580,760,780;feet:380,1150,720,1340'],
      ['f-s1', 'לאנג׳ צידי, המשקולת ליד הרגל', 'head:1020,480,1290,720;hands+dumbbell:980,1140,1300,1320;lunge foot:380,1160,580,1340;knees:1080,800,1320,1000'],
      ['f-s2', 'חתירה גבוהה', 'head:520,40,780,260;hand+dumbbell:240,160,540,320;free hand:800,560,1040,740;feet:380,1160,720,1340']] },
  { id: 'x382', dir: 'revplankdip', he: 'דיפ בפלאנק הפוך עם משיכת ברך', cap: 'ישיבה → ברך אחת → אגן למעלה → ישיבה → הברך השנייה → אגן למעלה',
    frames: [['f-start', 'ישיבה, ידיים מאחור', 'head:200,520,440,760;hands:100,1080,340,1340;feet:1150,980,1420,1260;hips:480,880,800,1100'],
      ['f-s1', 'ברך אחת מושכת', 'head:90,540,360,760;hands:100,1150,340,1340;raised foot:780,640,1030,840;long foot:1130,960,1400,1160'],
      ['f-s2', 'אגן למעלה', 'head:100,520,360,760;hands:100,1150,340,1340;feet:1230,1040,1460,1260;hips:480,740,820,960'],
      ['f-s3', 'הברך השנייה', 'head:40,580,300,800;hands:100,1150,340,1340;raised foot:800,720,1080,880;long foot:1230,960,1500,1160']] },
  { id: 'x383', dir: 'bridgefloor', he: 'לחיצת חזה על הרצפה בגשר ישבן', cap: 'האגן למעלה כל הזמן: מרפקים למטה ↔ לחיצה למעלה',
    frames: [['f-s1', 'אגן למעלה, משקולות למטה', 'head:1150,940,1400,1200;hands+dumbbells:780,680,1280,1100;feet:60,1000,400,1300'],
      ['f-s2', 'אגן למעלה, לחיצה', 'head:1160,940,1420,1200;hands+dumbbells:880,400,1290,740;feet:60,1000,400,1300']] },
  { id: 'x384', dir: 'bridgenarrow', he: 'לחיצה צמודה בגשר ישבן', cap: 'האגן למעלה כל הזמן: משקולת למטה ↔ לחיצה למעלה',
    frames: [['f-s1', 'אגן למעלה, לחיצה', 'head:1150,990,1400,1200;hands+dumbbell:840,430,1220,680;feet:40,1050,420,1330'],
      ['f-s2', 'אגן למעלה, משקולת לחזה', 'head:1140,980,1420,1210;hands+dumbbell:720,780,1140,1030;feet:40,1050,420,1330']] },
  { id: 'x385', dir: 'situpstand', he: 'כפיפת בטן עם משקולת וקימה לעמידה', cap: 'עמידה → סקוואט → שכיבה → כפיפה → שכיבה → סקוואט',
    frames: [['f-stand', 'עמידה', 'head:820,40,1060,280;hands+dumbbell:880,140,1140,420;feet:820,1120,1100,1320'],
      ['f-squat', 'סקוואט בדרך לרצפה', 'head:990,570,1200,790;hands+dumbbell:1040,690,1260,900;feet:880,1100,1200,1320'],
      ['f-lie', 'שכיבה, משקולת מעל החזה', 'head:120,1080,320,1260;hands+dumbbell:180,660,420,920;feet:820,1180,1220,1330;knees:620,840,940,1080'],
      ['f-situp', 'כפיפת בטן', 'head:680,600,880,820;hands+dumbbell:690,340,900,520;feet:1140,1120,1460,1320;hips:700,980,1020,1260']] },
  { id: 'x386', dir: 'devilpress', he: 'דביל פרס שקט', cap: 'כפיפה → פלאנק → רצפה → פלאנק → כפיפה → מעל הראש',
    frames: [['f-hinge', 'כפיפה, ידיים על המשקולות', 'head:1040,790,1230,980;hands+dumbbells:900,1100,1230,1320;feet:700,1100,980,1320'],
      ['f-plank', 'פלאנק על המשקולות', 'head:1030,770,1200,950;hands+dumbbells:900,1100,1220,1320;feet:200,1060,420,1290'],
      ['f-floor', 'חזה לרצפה', 'head:1120,1040,1340,1240;hands+dumbbells:900,960,1340,1280;feet:100,1080,420,1300;hips:500,1060,820,1260'],
      ['f-over', 'משקולות מעל הראש', 'head:740,260,960,480;hands+dumbbells:680,20,1000,240;feet:680,1150,1000,1330']] },
  { id: 'x387', dir: 'singleleg', he: 'לחיצת כתפיים בעמידה על רגל אחת', cap: 'משקולת בכתף ↔ לחיצה למעלה, על רגל אחת',
    frames: [['f-rack', 'משקולת בכתף', 'head:630,180,890,420;hands+dumbbell:580,380,900,670;standing foot:680,1180,880,1330;raised foot:760,960,960,1150'],
      ['f-top', 'לחיצה למעלה', 'head:630,190,890,430;hands+dumbbell:600,30,920,220;standing foot:690,1180,890,1330;raised foot:750,960,950,1150']] },
  { id: 'x388', dir: 'stagrdl', he: 'דדליפט רומני בעמידה מדורגת עם קלין ולחיצה', cap: 'עמידה → כפיפה → עמידה → כתפיים → מעל הראש → כתפיים',
    frames: [['f-stand', 'עמידה מדורגת', 'head:640,280,880,480;hands+dumbbell:600,760,900,920;feet:600,1150,1000,1320'],
      ['f-hinge', 'דדליפט רומני', 'head:520,780,760,980;hands+dumbbell:600,1150,920,1320;feet:900,1100,1220,1320;back:760,720,1220,900'],
      ['f-rack', 'קלין לכתפיים', 'head:760,250,960,460;hands+dumbbells:660,300,960,560;feet:680,1120,1020,1320'],
      ['f-over', 'לחיצה מעל הראש', 'head:770,260,960,460;hands+dumbbells:730,30,1020,250;feet:680,1120,1020,1320']] },
];
const zoom = (fd, boxes) => {
  if (boxes) execFileSync(PY, ['-I', 'tools/sheets/zoom-sheet.py', fd + '/final.png', fd + '/zoom.jpg', boxes]);
  return fd + '/zoom.jpg';
};
const sec = (e) => `<section><h2>${e.he} <span dir="ltr">(${e.id})</span></h2>
${mp4(B + e.dir + '/fseq/anim.mp4', e.cap)}
${e.frames.map(([f, cap, boxes], i) => { const fd = B + e.dir + '/' + f;
  return `<h3>${i + 1}. ${cap}</h3><div class="row">${img(fd + '/ref.png', 'הסרטון')}${img(fd + '/final.png', 'שלנו')}</div>${wide(zoom(fd, boxes), 'תקריבים: ' + cap)}`; }).join('\n')}</section>`;

const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>אצווה 4 לאישור</title>${style}</head><body>
<h1>אצווה 4: תשעה תרגילים לאישור</h1>
<p>שיטת FLUX fast. לכל תרגיל הלולאה, ולכל פריים הפריים מהסרטון לצדו ומתחתיו תקריבים מהקובץ בגודל מלא: הראש, כל יד עם המשקולת שלה ואזורי החפיפה.</p>
<p>לפי ההנחיות: בגשרים רק הלחיצה, והאגן למעלה כל הזמן. ב-hollowdrive לולאה לסירוגין משלושה פריימים. עד 4 פריימים לתרגיל: ב-x385 ירד פריים הישיבה, וב-x386 ירד פריים המשיכה.</p>
<p>כמעט בכל פריים FLUX צייר פנים בפרופיל (אף, שפתיים). כל ראש כזה עבר תיקון נקודתי, וכעת הראשים חלקים. בכמה מהם נשארה אוזן קטנה.</p>
${EX.map(sec).join('\n')}
</body></html>`;
fs.writeFileSync(B + 'review-b4.html', html);
console.log('ok', (html.length / 1e6).toFixed(1) + ' MB');
