// node exercise-sheets/workouts/fJQmoPKvjTg/build.mjs - stages 1-3 of the workout-library method (Asaf, 13 Dec) for
//   https://youtu.be/fJQmoPKvjTg ("Day 2: 30 Min TOTAL UPPER BODY Dumbbell Workout", TIFF x DAN): writes
//   workout-fJQmoPKvjTg.json (the structure, read from the frame sheets and the video's own chapter list), cuts every NEW
//   exercise's one-rep raw clip from the source as is (clips/<key>.mp4, plus <key>-fast.mp4 when the rep is over 6 s),
//   a trainer clip for every EXISTING/SIMILAR one, and the raw-clip page clips.html with everything embedded.
//   No model, no credits. Needs $TEMP/yt-fJQ/hd.mp4 (yt_dlp). Run from the repo root.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const SRC = process.env.TEMP + '/yt-fJQ/hd.mp4';
const D = 'exercise-sheets/workouts/fJQmoPKvjTg/';
fs.mkdirSync(D + 'clips', { recursive: true });
fs.mkdirSync(D + 'view', { recursive: true });

// status: new | similar | exists. rep = [start, end] of one full rep in the source (new only); cmp = a trainer window.
const EX = [
  { key: 'shoulder-press', en: 'Shoulder Press (standing)', st: 'new', was: 'x72', why: 'לחיצה מעל הראש בעמידה, שתי משקולות. x72 בישיבה על ספסל, ולכן חדש (13.12: ספסל = ציוד שהמאמן לא צריך)', cap: 'SHOULDER PRESS', rep: [37.0, 39.2],
    phases: [[37.0, 'המשקולות בגובה הכתפיים'], [37.6, 'הידיים ישרות למעלה'], [38.6, 'חזרה לגובה הכתפיים'], [39.2, 'סוף: כמו ההתחלה']] },
  { key: 'upright-row-90', en: 'Upright Row to 90° Raise', st: 'new', why: 'חתירה זקופה עד הסנטר, פתיחה לצדדים לגובה הכתף (90°), והורדה לצד; ובחצי השני ההפך: הרמה לצד, סגירה לסנטר והורדה מלפנים. שילוב של x89 ו-x78', cap: 'UPRIGHT ROW TO 90° RAISE', rep: [100.8, 107.6],
    phases: [[100.8, 'עמידה, משקולות למטה'], [101.6, 'חתירה זקופה: המשקולות בסנטר'], [102.4, 'פתיחה לצדדים, 90°'], [104.8, 'הורדה לצד, למטה'], [105.6, 'הרמה לצד, 90°'], [106.4, 'סגירה לסנטר'], [107.6, 'הורדה מלפנים, סוף: כמו ההתחלה']] },
  { key: 'lateral-to-front', en: 'Lateral to Front Raise', st: 'new', why: 'הרמה לצד, הורדה, הרמה קדימה, הורדה. שילוב של x78 ו-x82', cap: 'LATERAL TO FRONT RAISE', rep: [157.6, 162.6],
    phases: [[157.6, 'עמידה, משקולות למטה'], [158.4, 'הרמה לצד, גובה הכתף'], [160.0, 'הורדה, למטה'], [161.4, 'הרמה קדימה, גובה הכתף'], [162.6, 'הורדה, סוף: כמו ההתחלה']] },
  { key: 'bent-over-row-alt', en: 'Bent Over Rows (alternating)', st: 'new', why: 'רכינה בעמידה, שתי משקולות, חתירה לסירוגין. x44 ביד אחת על ספסל, ול-x45 (שתי ידיים) אין הדגמה', rep: [396.0, 400.1] },
  { key: 'renegade-pushup', en: 'Renegade Rows', st: 'similar', id: 'x366', why: 'שכיבת סמיכה לפני כל חתירה; ב-x366 בלי שכיבת סמיכה', cmp: 452 },
  { key: 'db-swing', en: 'Dumbbell Swing', st: 'new', was: 'x167', why: 'משקולת יד אחת בשתי ידיים, הנפה מבין הרגליים לגובה הכתפיים. x167 בקטלבל, ולכן חדש', cap: 'DB SWINGS', rep: [521.0, 522.8],
    phases: [[521.0, 'רכינה, המשקולת בין הרגליים'], [521.9, 'הנפה: המשקולת בגובה הכתפיים, הגוף זקוף'], [522.8, 'חזרה בין הרגליים, סוף: כמו ההתחלה']] },
  { key: 'curl-alt', en: 'Bicep Curls Alternating', st: 'similar', id: 'x96', why: 'לסירוגין; בהדגמה שלנו (מהצד) לא רואים אם לסירוגין או יחד', cmp: 755 },
  { key: 'hammer-alt', en: 'Hammer Curls Alternating', st: 'similar', id: 'x97', why: 'לסירוגין; ההדגמה שלנו מהצד', cmp: 815 },
  { key: 'reverse-curl-alt', en: 'Reverse Curls Alternating', st: 'new', why: 'כפיפה באחיזה עליונה במשקולות יד, לסירוגין, בעמידה. x105 במוט, ולכן חדש (13.12: ציוד אחר = תרגיל חדש)', rep: [890.8, 896.6] },
  { key: 'twist-press', en: 'Twist Chest Press', st: 'new', why: 'לחיצה בשכיבה על הרצפה עם סיבוב כף היד בדרך למעלה. אין לחיצה כזו בספרייה (x10 במוט, x11 בלי הדגמה)', rep: [1115.6, 1118.5] },
  { key: 'floor-fly', en: 'Chest Flyes', st: 'new', why: 'פרפר בשכיבה על הרצפה עם ברכיים כפופות. x12 על ספסל, ולכן חדש', rep: [1183.0, 1186.6] },
  { key: 'reverse-grip-press', en: 'Reverse Grip Chest Press', st: 'new', why: 'לחיצה בשכיבה על הרצפה באחיזה הפוכה. אין בספרייה', rep: [1248.3, 1252.2] },
  { key: 'kickback', en: 'Tricep Kickbacks', st: 'new', why: 'רכינה בעמידה, שתי הידיים יחד. x119 ביד אחת על ספסל, ולכן חדש', rep: [1475.3, 1478.2] },
  { key: 'overhead-ext', en: 'Overhead Extensions', st: 'new', why: 'בכריעה על הברכיים, משקולת אחת בשתי ידיים. x114 בישיבה על ספסל, ולכן חדש', rep: [1536.8, 1540.4] },
  { key: 'narrow-press', en: 'Narrow Press', st: 'similar', id: 'x384', why: 'שכיבה על הגב, האגן על הרצפה; ב-x384 האגן בגשר', cmp: 1595 },
  { key: 'plank-row', en: 'Plank Row (R then L)', st: 'similar', id: 'x366', why: 'פלאנק גבוה ברגליים פסוקות, יד אחת על משקולת, חתירה בצד אחד 30 שניות ואז בשני; ב-x366 שתי הידיים על משקולות ולסירוגין', cmp: 1834 },
  { key: 'superman', en: 'Supermans', st: 'exists', id: 'x69', why: 'אותה תנועה: שכיבה על הבטן, ידיים קדימה, הרמת חזה ורגליים', cmp: 1893 },
  { key: 'db-pushup', en: 'Dumbbell Push Ups', st: 'similar', id: 'x18', why: 'הידיים על ידיות המשקולות; ב-x18 על הרצפה', cmp: 1924 },
];

// the workout, in order (the video's chapter list; 40 s work / 20 s rest; each block of three twice)
const ORDER = [
  ['shoulder-press', 28], ['upright-row-90', 88], ['lateral-to-front', 148], ['shoulder-press', 208], ['upright-row-90', 268], ['lateral-to-front', 328],
  ['bent-over-row-alt', 388], ['renegade-pushup', 448], ['db-swing', 508], ['bent-over-row-alt', 568], ['renegade-pushup', 628], ['db-swing', 688],
  ['curl-alt', 748], ['hammer-alt', 808], ['reverse-curl-alt', 868], ['curl-alt', 928], ['hammer-alt', 988], ['reverse-curl-alt', 1048],
  ['twist-press', 1108], ['floor-fly', 1168], ['reverse-grip-press', 1228], ['twist-press', 1288], ['floor-fly', 1348], ['reverse-grip-press', 1408],
  ['kickback', 1468], ['overhead-ext', 1528], ['narrow-press', 1588], ['kickback', 1648], ['overhead-ext', 1708], ['narrow-press', 1768],
];
const FIN = [['plank-row', 1828, 'R'], ['plank-row', 1858, 'L'], ['superman', 1888], ['db-pushup', 1918]];
const by = Object.fromEntries(EX.map((e) => [e.key, e]));
const BLOCKS = ['כתפיים', 'גב', 'יד קדמית', 'חזה', 'יד אחורית'];
const workout = {
  id: 'fJQmoPKvjTg', source: 'https://youtu.be/fJQmoPKvjTg', title: 'Day 2: 30 Min TOTAL UPPER BODY Dumbbell Workout // 6WS3', channel: 'TIFF x DAN',
  equipment: ['dumbbells (a set)', 'mat'], intensity: 'moderate: strength-endurance intervals, upper body only, no jumping',
  total_s: 1948 - 28, work_s: 40, rest_s: 20,
  structure: '5 blocks x 3 exercises, each block done twice (40 s work, 20 s rest), then a 2-minute finisher of 30 s moves with no rest',
  blocks: BLOCKS.map((name, b) => ({ name, rounds: 2, exercises: ORDER.slice(b * 6, b * 6 + 3).map(([k]) => ({ key: k, en: by[k].en, id: by[k].id || null, status: by[k].st })) })),
  finisher: { work_s: 30, rest_s: 0, exercises: FIN.map(([k, t, side]) => ({ key: k, en: by[k].en + (side ? ' ' + side : ''), id: by[k].id || null, status: by[k].st, t })) },
  timeline: [...ORDER.map(([k, t]) => ({ t, key: k, work_s: 40, rest_s: 20 })), ...FIN.map(([k, t, side]) => ({ t, key: k, side: side || null, work_s: 30, rest_s: 0 }))],
  exercises: EX.map(({ key, en, st, id, why, rep }) => ({ key, en, status: st, id: id || null, why, rep: rep || null })),
};
fs.writeFileSync(D + 'workout-fJQmoPKvjTg.json', JSON.stringify(workout, null, 2) + '\n');

const ff = (args) => execFileSync(FF, ['-v', 'error', '-y', ...args]);
const view = (inp, out, extra = []) => ff(['-i', inp, ...extra, '-an', '-vf', 'scale=-2:540', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '30', '-movflags', '+faststart', out]);
for (const e of EX) {
  if (e.st === 'new') {
    const [a, b] = e.rep, len = +(b - a).toFixed(2);
    if (len > 6) e.fast = +(5.5 / len).toFixed(3);
    if (!e.phases && fs.existsSync(D + `clips/${e.key}.mp4`)) continue; // approved 13 Dec and unchanged: keep the bytes that were uploaded
    ff(['-ss', String(a), '-t', String(len), '-i', SRC, '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', D + `clips/${e.key}.mp4`]);
    view(D + `clips/${e.key}.mp4`, D + `view/${e.key}.mp4`);
    if (len > 6) {
      const k = e.fast;
      ff(['-i', D + `clips/${e.key}.mp4`, '-an', '-vf', `setpts=${k}*PTS`, '-r', '25', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', D + `clips/${e.key}-fast.mp4`]);
      view(D + `clips/${e.key}-fast.mp4`, D + `view/${e.key}-fast.mp4`);
    }
    // the first and the last frame side by side: the same pose is the check of a rep
    ff(['-i', D + `clips/${e.key}.mp4`, '-sseof', '-0.08', '-i', D + `clips/${e.key}.mp4`, '-filter_complex',
      '[0]select=eq(n\\,0),scale=-2:360[a];[1]scale=-2:360[b];[a][b]hstack', '-frames:v', '1', '-q:v', '4', D + `view/${e.key}-ends.jpg`]);
    // a frame for every phase, at its second in the source, and the caption on screen once (Asaf, 13 Dec: the same pose
    // at both ends is not enough - half a combined rep starts and ends in the same pose too)
    (e.phases || []).forEach(([t], i) => ff(['-ss', String(t), '-i', SRC, '-frames:v', '1', '-vf', 'crop=900:900:510:40,scale=300:300', '-q:v', '4', D + `view/${e.key}-ph${i}.jpg`]));
    if (e.phases) ff(['-ss', String(a + 0.5), '-i', SRC, '-frames:v', '1', '-vf', 'crop=700:200:0:880', '-q:v', '4', D + `view/${e.key}-cap.jpg`]);
  }
}
const b64 = (p) => fs.readFileSync(p).toString('base64');
const vid = (p, cap) => `<figure><video src="data:video/mp4;base64,${b64(p)}" autoplay loop muted playsinline></video><figcaption>${cap}</figcaption></figure>`;
const fmt = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
const style = fs.readFileSync('exercise-sheets/wave1-1dec/make-review-refs.mjs', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  .replace('</style>', 'video{width:100%;max-width:560px;border-radius:10px;display:block}.sq video{max-width:300px}td,th{padding:5px 8px;text-align:start;border-bottom:1px solid #444}h3{margin-top:28px}</style>');
const icon = { new: '🆕 חדש', similar: '⚠️ דומה', exists: '✅ קיים' };
const n = (s) => EX.filter((e) => e.st === s).length;
let fixes = '';
for (const e of EX.filter((e) => e.phases)) {
  const [a, b] = e.rep;
  fixes += `<h3>🆕 ${e.en}${e.was ? ` (במקום ${e.was})` : ''}</h3><p>${e.why}.<br>הכיתוב על המסך בקטע: <b>${e.cap}</b>.<br>חזרה אחת: <b>${a}–${b}</b> שניות (${fmt(a)}–${fmt(b)}), ${(b - a).toFixed(1)} שניות, מהמקור כמו שהוא.${e.fast ? ` ארוכה מ-6 שניות, ולכן יש גם גרסה מואצת: setpts=${e.fast}*PTS, 5.5 שניות.` : ''}${b - a < 3 ? ' קצרה מ-3 שניות, המינימום של המודל: היא תישלח כמו שהיא עם duration 3.' : ''}</p>
<img src="data:image/jpeg;base64,${b64(D + `view/${e.key}-cap.jpg`)}" style="max-width:420px;width:100%">
<div class="row">${vid(D + `view/${e.key}.mp4`, 'המקור')}${e.fast ? vid(D + `view/${e.key}-fast.mp4`, 'מואץ') : ''}</div>
<p><b>השלבים, פריים לכל שלב:</b></p><div class="row" style="flex-wrap:wrap">${e.phases.map(([t, what], k) => `<figure style="width:180px"><img src="data:image/jpeg;base64,${b64(D + `view/${e.key}-ph${k}.jpg`)}" style="width:100%"><figcaption>${k + 1}. ${t} ש׳: ${what}</figcaption></figure>`).join('')}</div>`;
}
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>fJQmoPKvjTg - תיקונים</title>${style}</head><body>
<h1>fJQmoPKvjTg: ארבעה קטעים מתוקנים, לאישור לפני ההרצה</h1>
<p>1. השמות היו הפוכים: כל קטע שייך עכשיו לתרגיל של הכיתוב שלו, וגם בסדר האימון. בדקתי את הכיתוב בכל 9 החדשים; שבעת האחרים תואמים. 2. בתרגיל המשולב כל השלבים בתוך הקטע, עם השנייה של כל שלב ופריים שלו. 3. x72 ו-x167 עברו לחדשים (ספסל וקטלבל). בלי קרדיטים.</p>
${fixes}
</body></html>`;
fs.writeFileSync(D + 'fix-clips.html', html);
console.log('ok', (html.length / 1e6).toFixed(1) + ' MB', EX.filter((e) => e.st === 'new').length, 'new');
