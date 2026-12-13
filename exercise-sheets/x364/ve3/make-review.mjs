// node exercise-sheets/x364/ve3/make-review.mjs - writes x364/ve3/review.html: one video-edit test on x364 WITHOUT the local cut (13 Dec,
//   kling_4_0_flash, mode video-edit, 720p, 6 s). video_references = x367/mc/drive3.mp4 as it was (the trainer and the moving
//   dumbbell already on our ground, from the third Motion Control trial); image_references = the approved batch-4 frame
//   b4/devilpress/f-plank/final.png. Shown: the result beside the clip that was sent, a half-second strip, and the checks in
//   words (CHECKS below, filled in after looking). Run from the repo root.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const V = 'exercise-sheets/x364/ve3/', MC = V;
const PROMPT = 'The person in the video becomes the figure from the reference image: the same glowing amber translucent body, the same material, colour and shorts, the same smooth head. The whole room becomes the dark background of the reference image: the same dark floor with its warm reflection. The motion, the black matte dumbbells and the camera stay exactly as in the video.';
const TIME = fs.readFileSync(V + 'time.txt', 'utf8').trim();
const CHECKS = JSON.parse(fs.readFileSync(V + 'checks.json', 'utf8'));
const vid = (p, cap) => `<figure><video src="data:video/mp4;base64,${fs.readFileSync(p).toString('base64')}" autoplay loop muted playsinline></video><figcaption><b>${cap}</b></figcaption></figure>`;
const strip = execFileSync(FF, ['-v', 'error', '-i', V + 'edit.mp4', '-i', MC + 'orig.mp4', '-filter_complex',
  '[0]fps=2,scale=320:180,setsar=1[a];[1]fps=2,scale=320:180,setsar=1[b];[a][b]vstack,tile=5x2', '-frames:v', '1', '-q:v', '3', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-'], { maxBuffer: 64 << 20 });
const style = fs.readFileSync('exercise-sheets/wave1-1dec/make-review-refs.mjs', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  .replace('</style>', 'video{width:100%;max-width:600px;border-radius:10px;display:block}.wide img{width:100%;max-width:1800px}.ref img{max-width:420px}td,th{padding:6px 10px;text-align:start;border-bottom:1px solid #444}code{direction:ltr;display:block;white-space:pre-wrap}</style>');
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>x364 - video edit</title>${style}</head><body>
<h1>x364 שכיבות סמיכה עם הליכה מעל משקולת: עריכת וידאו על הקטע המקורי</h1>
<p>kling_4_0_flash, מצב video-edit, 720p, 6 שניות, הרצה אחת. הקטע הוא המחזור המלא מהשוט מהצד, 1146.0–1157.5 (19:06.0–19:17.5), מואץ פי 2 ל-5.84 שניות, כמו שהוא: עם החדר, בלי חיתוך ובלי מחיקה. הרפרנס: הפלאנק של devilpress מאצווה 4, כמו ב-x367. הערכה: 12 קרדיטים. <b>חיוב בפועל: 12 קרדיטים.</b> ${TIME}</p>
<div class="row">${vid(V + 'edit.mp4', 'עריכת הווידאו')}${vid(MC + 'orig.mp4', 'הקטע המקורי, מואץ פי 2 (מה שנשלח)')}</div>
<figure class="wide"><img src="data:image/jpeg;base64,${strip.toString('base64')}" alt="strip"><figcaption><b>כל חצי שנייה: למעלה העריכה, למטה המקור</b></figcaption></figure>
<figure class="ref"><img src="data:image/png;base64,${fs.readFileSync('exercise-sheets/b4/devilpress/f-plank/final.png').toString('base64')}" alt="ref"><figcaption><b>תמונת הרפרנס</b></figcaption></figure>
<h2>הבדיקות</h2>
<table>${CHECKS.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</table>
<h2>הפרומפט</h2><code>${PROMPT}</code>
</body></html>`;
fs.writeFileSync(V + 'review.html', html);
console.log('ok', (html.length / 1e6).toFixed(1) + ' MB');
