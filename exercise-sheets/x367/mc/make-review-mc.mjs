// node exercise-sheets/x367/mc/make-review-mc.mjs - writes x367/mc/review-mc.html: the second (last) Motion Control trial on x367
//   (13 Dec, kling3_0_motion_control std, 6 s, image x367/start.png widened to 3:2) beside the source rep it was driven by, both
//   videos embedded, a quarter-second strip of the two, and the gate checked in words. Run from the repo root.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const M = 'exercise-sheets/x367/mc/';
const vid = (f, cap) => `<figure><video src="data:video/mp4;base64,${fs.readFileSync(M + f).toString('base64')}" autoplay loop muted playsinline></video><figcaption><b>${cap}</b></figcaption></figure>`;
const strip = execFileSync(FF, ['-v', 'error', '-i', M + 'kling.mp4', '-i', M + 'orig.mp4', '-filter_complex',
  '[0]fps=2,scale=300:-1,setsar=1[a];[1]fps=2,scale=300:-1,setsar=1[b];[a][b]vstack,tile=6x2', '-frames:v', '1', '-q:v', '3', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-'], { maxBuffer: 64 << 20 });
const style = fs.readFileSync('exercise-sheets/wave1-1dec/make-review-refs.mjs', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  .replace('</style>', 'video{width:100%;max-width:600px;border-radius:10px;display:block}.wide img{width:100%;max-width:1800px}td,th{padding:6px 10px;text-align:start;border-bottom:1px solid #444}</style>');
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>x367 - Motion Control</title>${style}</head><body>
<h1>x367 גרירת משקולת בפלאנק: ניסיון Motion Control שני</h1>
<p>kling3_0_motion_control, std, background_source=input_image, 6 שניות. תמונת הדמות: x367/start.png, מורחבת ל-3:2. הקטע: 1674.5–1680.0, בלי כיסוי ראש. נגבו 11 קרדיטים.</p>
<div class="row">${vid('kling.mp4', 'Motion Control')}${vid('orig.mp4', 'הקטע מהסרטון')}</div>
<figure class="wide"><img src="data:image/jpeg;base64,${strip.toString('base64')}" alt="strip"><figcaption><b>כל חצי שנייה: למעלה שלנו, למטה הסרטון</b></figcaption></figure>
<h2>הבדיקות</h2>
<table>
<tr><th>דמות ענברית כמו שלנו</th><td>עובר</td></tr>
<tr><th>רקע כהה</th><td>עובר</td></tr>
<tr><th>בלי פנים</th><td>חלקי: אוזן וקו אף חלש מתחת לראש, כמו בתמונת הדמות עצמה</td></tr>
<tr><th>תנועה שתואמת לסרטון</th><td><b>נכשל</b>: היד מגיעה למשקולת, אבל המשקולת לא נגררת. היא נשארת במקום, והיד זזה בלעדיה. זה לב התרגיל</td></tr>
<tr><th>משקולת אחת, לא נעלמת ולא מתכפלת</th><td>עובר: אחת לאורך כל הסרטון</td></tr>
<tr><th>לולאה שנסגרת</th><td>כמעט: הפריים הראשון והאחרון באותה תנוחה, עם הבדל קטן</td></tr>
</table>
</body></html>`;
fs.writeFileSync(M + 'review-mc.html', html);
console.log('ok', (html.length / 1e6).toFixed(1) + ' MB');
