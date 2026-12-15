// node fix2.mjs -> fix2.html: move 7 (one-arm band front raise, the one move I had wrongly taken for x185 - produced 15 Dec, 8 credits)
//   beside move 2 (alternating bent-over row) re-looped locally, no credits (Asaf, 15 Dec: "the right arm happens
//   twice"). The cause was the pingpong loop - the model's result already holds both arms (MediaPipe wrists: the far arm rows at
//   1.2-1.6 s, the near arm at 3.1-3.7 s, the same timing as hers), so the fix is ve-loop on the whole cycle, far arm then near arm,
//   with in-between frames at the one seam. No mirror: the clip is in profile, and a mirrored profile faces the other way.
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
import {reviewKit} from '../../../tools/sheets/review-kit.mjs';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1')), d = path.join(D,'ve','2');
const W = path.join(process.env.TEMP,'yt-vJC','prodM'); fs.mkdirSync(W,{recursive:true});
const small = (f,tag) => { const o=path.join(W,tag+'.mp4'); execFileSync('ffmpeg',['-y','-loglevel','error','-i',f,'-an','-vf','scale=400:-2','-c:v','libx264','-crf','28','-pix_fmt','yuv420p','-movflags','+faststart',o]); return 'data:video/mp4;base64,'+fs.readFileSync(o).toString('base64'); };
const img = f => 'data:image/jpeg;base64,'+fs.readFileSync(f).toString('base64');
const L = JSON.parse(fs.readFileSync(path.join(d,'loop-direct.json'),'utf8'));
const P7 = JSON.parse(fs.readFileSync(path.join(D,'ve','7','post.json'),'utf8'));
const kit = reviewKit('M0nREQKiAdo-fix2','M0nREQKiAdo');
fs.writeFileSync(path.join(D,'fix2.html'), `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>M0nREQKiAdo 2 + 7</title>
<style>body{font-family:system-ui,sans-serif;background:#111;color:#eee;padding:12px;line-height:1.5;max-width:900px;margin:auto}.row{display:flex;gap:6px}.row>div{flex:1 1 0;min-width:0}video,img{width:100%;border-radius:6px;display:block}.cap{font-size:13px;color:#aaa;margin:3px 0 12px}${kit.css}</style>
<h1 style="font-size:20px">2 - Alternating Bent-Over Band Row: תיקון הלולאה</h1>
<p>מקומי, בלי קרדיטים. בדקתי מה המודל הפיק: <b>שתי הידיים נמצאות בסרטון</b>. לפי MediaPipe, היד הרחוקה חותרת ב-1.2-1.6 ש' והקרובה ב-3.1-3.7 ש', בדיוק כמו אצלה. הבעיה הייתה לולאת ההלוך-חזור, שניגנה את שתי החתירות קדימה ואחר כך אחורה.</p>
<p>התיקון: לולאה ישירה (ve-loop) על המחזור המלא, יד רחוקה ואז יד קרובה, עם ${L.bridge} פריימי ביניים בחיבור. האורך ${L.len} ש' (היה 10.7). לא היה צריך היפוך: הקטע מהצד, ודמות מהצד שמתהפכת פונה לכיוון השני.</p>
<div class="row" dir="ltr"><div><video src="${small(path.join(d,'loop.mp4'),'f2old')}" autoplay loop muted playsinline></video><div class="cap" dir="rtl">לפני: הלוך-חזור (10.7 ש')</div></div>
<div><video src="${small(path.join(d,'loop-direct.mp4'),'f2new')}" autoplay loop muted playsinline></video><div class="cap" dir="rtl">אחרי: ישיר, כל יד פעם אחת (${L.len} ש')</div></div></div>
<img src="${img(path.join(d,'loop-direct-strip.jpg'))}"><div class="cap">החיבור של הלולאה, משמאל לימין: סוף החזרה, פריימי הביניים, וההתחלה</div>
${kit.box('2','2 · הלולאה החדשה')}
<h1 style="font-size:20px;margin-top:28px">7 - One-Arm Band Front Raise: חדש</h1>
<p>הופק היום (8 קרדיטים). ספירת דמויות: אחת בכל 97 הפריימים. תנוחה: עובר, הסטייה הגדולה 7°. בלי קפיצות. הלולאה: הלוך-חזור (${P7.loop.len} ש'), כי זו אותה יד בכל החזרות ולא לסירוגין. <b>לעין שלך:</b> בשיא ההרמה היד של הדמות עולה מעט מעל הראש, אצלה בערך לגובה הפנים.</p>
<div class="row" dir="ltr"><div><video src="${small(path.join(D,'ve','7','sent.mp4'),'s7')}" autoplay loop muted playsinline></video><div class="cap" dir="rtl">שלה</div></div>
<div><video src="${small(path.join(D,'ve','7','loop.mp4'),'l7')}" autoplay loop muted playsinline></video><div class="cap" dir="rtl">הלולאה (${P7.loop.len} ש')</div></div></div>
<img src="${img(path.join(D,'ve','7','phases.jpg'))}"><div class="cap">שלבים: היא למעלה, התוצאה למטה</div>
${kit.box('7','7 · הרמה קדמית ביד אחת')}${kit.bar}${kit.js}</html>`);
console.log('ok', (fs.statSync(path.join(D,'fix2.html')).size/1e6).toFixed(1)+' MB');
