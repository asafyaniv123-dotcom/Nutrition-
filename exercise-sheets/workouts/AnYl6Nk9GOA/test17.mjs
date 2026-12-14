// node test17.mjs -> test17.html: the mirror test on 17 before any credit (Asaf, 14 Dec): the clip that will be sent, its first
//   frame, every phase frame and the last frame, the cover mask (red covered, green the safe zone round her body in every frame),
//   and the exact prompt. Nothing runs before his yes; then one run, 8 credits, and a count of figures in every frame.
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const T = process.env.TEMP, W = path.join(T,'yt-AnYl6Nk9GOA','t17'); fs.mkdirSync(W,{recursive:true});
const V = path.join(D,'ve','17-starfish-to-jack-knife'), sent = path.join(V,'sent.mp4');
const b64 = (f,t) => `data:${t};base64,`+fs.readFileSync(f).toString('base64');
const S = 501.44, LEN = 3.36;
const frames = [[501.44,'הפריים הראשון - ג\'ק נייף: רגליים וידיים נפגשות למעלה'],[502.3,'יורדת'],[503.1,'כוכב: רגליים וידיים פסוקות'],[504.0,'עולה'],[504.76,'הפריים האחרון']];
let fr = '';
frames.forEach(([t,l],i) => { const f = path.join(W,`f${i}.jpg`);
  execFileSync('ffmpeg',['-y','-loglevel','error','-ss',Math.min(t-S, LEN-0.04).toFixed(3),'-i',sent,'-frames:v','1','-vf','scale=480:-2','-q:v','3',f]);
  fr += `<figure><img src="${b64(f,'image/jpeg')}"><figcaption><b>${t.toFixed(2)}</b> ${l}</figcaption></figure>`; });
const vid = path.join(W,'sent.mp4'); execFileSync('ffmpeg',['-y','-loglevel','error','-i',sent,'-an','-vf','scale=640:-2','-c:v','libx264','-crf','24','-pix_fmt','yuv420p','-movflags','+faststart',vid]);
const mask = path.join(W,'mask.jpg'); execFileSync('ffmpeg',['-y','-loglevel','error','-i',path.join(T,'yt-AnYl6Nk9GOA','cover17.png'),'-vf','scale=760:-2','-q:v','3',mask]);
const prompt = execFileSync('node',[path.join(D,'prompt.mjs'),'17'],{encoding:'utf8'}).trim();
fs.writeFileSync(path.join(D,'test17.html'), `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>17 - מבחן המראה</title><style>body{font:15px system-ui;background:#111;color:#eee;max-width:1100px;margin:auto;padding:12px}.row{display:flex;gap:10px;flex-wrap:wrap}figure{margin:0;width:340px}figure img,video{width:100%;border-radius:5px}video{max-width:640px}figcaption{font-size:13px;color:#ccc}b{color:#fc6}.p{direction:ltr;text-align:left;background:#1c1c1c;padding:10px;border-radius:6px;font-size:13px;color:#ccc}</style>
<h1>17. STARFISH TO JACK KNIFE - מבחן המראה, לפני קרדיט</h1>
<p><b>מה נעשה, בחינם:</b> מחיקת ההשתקפות הקודמת בוטלה, ואף קטע שעבר אותה לא בשימוש. נשארה רק מחיקת הכיתוב והטיימר.</p>
<p><b>קודם חיתוך:</b> אי אפשר להוציא את המראה מהפריים בלי לחתוך אותה. בג'ק נייף כפות הרגליים שלה עולות עד גובה 150 בערך מול המראה, ולכן כל מלבן בלי המראה חותך לה את הרגליים.</p>
<p><b>ולכן כיסוי:</b> צבע אחיד, אפור בהיר כמו הקיר, אותו דבר בכל פריים. הוא מכסה רק את החלק של המראה שהגוף שלה לא נכנס אליו באף אחד מ-84 הפריימים: MediaPipe ו-segmentation על כל פריים, ועוד 60 פיקסלים שוליים. בתמונה: אדום = מכוסה, ירוק = אזור הביטחון סביבה, שלא נוגעים בו. מה שנשאר מההשתקפות בתוך הירוק נשאר.</p>
<p><b>החיתוך:</b> 1746×982, שוליים 20%. בדיקת קצוות: 0 מתוך 84 פריימים נוגעים בקצה - עבר.</p>
<figure style="width:760px;max-width:100%"><img src="${b64(mask,'image/jpeg')}"><figcaption>הכיסוי על הפריים הראשון של הקטע המלא</figcaption></figure>
<h2>הקטע שיישלח (sent.mp4, ‏3.36 ש')</h2><video src="${b64(vid,'video/mp4')}" autoplay loop muted playsinline></video>
<h2>הפריים הראשון, השלבים והאחרון - מתוך הקטע שיישלח</h2><div class="row">${fr}</div>
<h2>הפרומפט, מילה במילה</h2><p class="p">${prompt}</p>
<p><b>אחרי האישור שלך:</b> הרצה אחת, 8 קרדיטים, ובלי ניסיון חוזר. אחריה ספירת דמויות בכל פריים: יותר מדמות אחת, או גפה נוספת = נכשל, ואז עוצרים ומדווחים.</p>`);
console.log('ok');
