// node exercise-sheets/x367/ve/make-review-ve.mjs - writes x367/ve/review-ve.html: one video-edit trial on x367 (13 Dec,
//   kling_4_0_flash, mode video-edit, 720p, 6 s). video_references = x367/mc/drive3.mp4 as it was (the trainer and the moving
//   dumbbell already on our ground, from the third Motion Control trial); image_references = the approved batch-4 frame
//   b4/devilpress/f-plank/final.png. Shown: the result beside the clip that was sent, a half-second strip, and the checks in
//   words (CHECKS below, filled in after looking). Run from the repo root.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const V = 'exercise-sheets/x367/ve/', MC = 'exercise-sheets/x367/mc/';
const PROMPT = 'The person in the video becomes the figure from the reference image: the same glowing amber translucent body, the same material, colour and shorts, the same smooth head. The motion, the black matte dumbbell, the camera and the dark background stay exactly as in the video.';
const CHECKS = JSON.parse(fs.readFileSync(V + 'checks.json', 'utf8'));
const vid = (p, cap) => `<figure><video src="data:video/mp4;base64,${fs.readFileSync(p).toString('base64')}" autoplay loop muted playsinline></video><figcaption><b>${cap}</b></figcaption></figure>`;
const strip = execFileSync(FF, ['-v', 'error', '-i', V + 'edit.mp4', '-i', MC + 'drive3.mp4', '-filter_complex',
  '[0]fps=2,scale=300:200,setsar=1[a];[1]fps=2,scale=300:200,setsar=1[b];[a][b]vstack,tile=6x2', '-frames:v', '1', '-q:v', '3', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-'], { maxBuffer: 64 << 20 });
const style = fs.readFileSync('exercise-sheets/wave1-1dec/make-review-refs.mjs', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  .replace('</style>', 'video{width:100%;max-width:600px;border-radius:10px;display:block}.wide img{width:100%;max-width:1800px}.ref img{max-width:420px}td,th{padding:6px 10px;text-align:start;border-bottom:1px solid #444}code{direction:ltr;display:block;white-space:pre-wrap}</style>');
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>x367 - video edit</title>${style}</head><body>
<h1>x367 גרירת משקולת בפלאנק: ניסוי עריכת וידאו</h1>
<p>kling_4_0_flash, מצב video-edit, 720p, 6 שניות, הרצה אחת. הקטע הוא הקטע המוכן מניסיון Motion Control השלישי, בלי עיבוד נוסף. הרפרנס הוא פריים מאושר מאצווה 4 (devilpress, פלאנק). הערכה: 12 קרדיטים. <b>חיוב בפועל: 12 קרדיטים.</b></p>
<div class="row">${vid(V + 'edit.mp4', 'עריכת הווידאו')}${vid(MC + 'drive3.mp4', 'הקטע המקורי (מה שנשלח)')}</div>
<figure class="wide"><img src="data:image/jpeg;base64,${strip.toString('base64')}" alt="strip"><figcaption><b>כל חצי שנייה: למעלה העריכה, למטה המקור</b></figcaption></figure>
<figure class="ref"><img src="data:image/png;base64,${fs.readFileSync('exercise-sheets/b4/devilpress/f-plank/final.png').toString('base64')}" alt="ref"><figcaption><b>תמונת הרפרנס</b></figcaption></figure>
<h2>הבדיקות</h2>
<table>${CHECKS.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</table>
<h2>הפרומפט</h2><code>${PROMPT}</code>
</body></html>`;
fs.writeFileSync(V + 'review-ve.html', html);
console.log('ok', (html.length / 1e6).toFixed(1) + ' MB');
