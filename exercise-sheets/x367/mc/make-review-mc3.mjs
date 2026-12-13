// node exercise-sheets/x367/mc/make-review-mc3.mjs - writes x367/mc/review-mc3.html: the third Motion Control trial on x367
//   (13 Dec, kling3_0_motion_control std, 6 s, background_source=input_video). The driving clip is drive3.mp4: the source rep
//   with the trainer and the moving dumbbell cut onto our dark ground (tools/sheets/mc-drive-cut.py). Shown: the result, the
//   driving clip and the source, a half-second strip, the 10-frame cut check, and the gate in words. Run from the repo root.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const M = 'exercise-sheets/x367/mc/';
const vid = (f, cap) => `<figure><video src="data:video/mp4;base64,${fs.readFileSync(M + f).toString('base64')}" autoplay loop muted playsinline></video><figcaption><b>${cap}</b></figcaption></figure>`;
const strip = execFileSync(FF, ['-v', 'error', '-i', M + 'kling3.mp4', '-i', M + 'drive3.mp4', '-filter_complex',
  '[0]fps=2,scale=300:-1,setsar=1[a];[1]fps=2,scale=300:-1,setsar=1[b];[a][b]vstack,tile=6x2', '-frames:v', '1', '-q:v', '3', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-'], { maxBuffer: 64 << 20 });
const style = fs.readFileSync('exercise-sheets/wave1-1dec/make-review-refs.mjs', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  .replace('</style>', 'video{width:100%;max-width:600px;border-radius:10px;display:block}.wide img{width:100%;max-width:1800px}td,th{padding:6px 10px;text-align:start;border-bottom:1px solid #444}</style>');
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>x367 - Motion Control 3</title>${style}</head><body>
<h1>x367 גרירת משקולת בפלאנק: ניסיון Motion Control שלישי</h1>
<p>kling3_0_motion_control, std, background_source=input_video, 6 שניות, עם x367/start.png המורחבת. הקטע 1674.5–1680.0 הוכן מקומית: בכל פריים המאמנת והמשקולת שזזה נחתכו והודבקו על הרקע הכהה שלנו עם ההשתקפות, בלי כיסוי ראש. המשקולת השנייה, שעומדת ליד הקיר ולא זזה, הוסרה. נגבו 11 קרדיטים.</p>
<div class="row">${vid('kling3.mp4', 'Motion Control')}${vid('drive3.mp4', 'הקטע המוכן (מה שנשלח)')}${vid('orig.mp4', 'הקטע מהסרטון')}</div>
<figure class="wide"><img src="data:image/jpeg;base64,${strip.toString('base64')}" alt="strip"><figcaption><b>כל חצי שנייה: למעלה שלנו, למטה הקטע שנשלח</b></figcaption></figure>
<figure class="wide"><img src="data:image/jpeg;base64,${fs.readFileSync(M + 'drive3-check.jpg').toString('base64')}" alt="check"><figcaption><b>בדיקת ההכנה, 10 פריימים לאורך הקטע:</b> מעל המקור, מתחת החיתוך. בכל העשרה יש משקולת אחת, והיא זזה</figcaption></figure>
<h2>הבדיקות</h2>
<table>
<tr><th>הדמות שלנו</th><td>עובר: הדמות הענברית, על רקע כהה עם השתקפות</td></tr>
<tr><th>המשקולת נגררת כמו בסרטון</th><td><b>נכשל</b>: כמו בניסיון השני. הזרוע זזה, אבל המשקולת נשארת באותו מקום לאורך כל הסרטון</td></tr>
<tr><th>בלי פנים</th><td>חלקי: הראש חלק מלמעלה. מתחתיו יש אוזן ובליטה קטנה של אף וסנטר</td></tr>
<tr><th>לולאה שנסגרת</th><td>כמעט: הפריים הראשון והאחרון באותה תנוחה, עם הבדל קטן</td></tr>
</table>
</body></html>`;
fs.writeFileSync(M + 'review-mc3.html', html);
console.log('ok', (html.length / 1e6).toFixed(1) + ' MB');
