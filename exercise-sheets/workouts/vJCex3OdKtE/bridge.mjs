// node bridge.mjs - the seam test page (Asaf, 14 Dec): a loop that does not close gets frames synthesised from its last
//   frame back to its first (tools/sheets/ve-bridge.py on ve-final --full). Per clip: the loop as it is, the bridged loop,
//   and the bridge frames themselves, large, to see whether the body tears mid-way. Embedded.
import fs from 'fs'; import path from 'path';
const T = process.env.TEMP, P = path.join(T,'yt-vJC','post'), D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const W = path.join(D,'..');
const b = (f, m) => `data:${m};base64,${fs.readFileSync(f).toString('base64')}`;
const C = [
 {n:'1', dir:'vJCex3OdKtE/ve/1-bosu-plank-rock', t:'BOSU 1 · פלאנק עם נדנוד', gap:'פער קטן (r 7.7 על תנועה איטית, הגוף כמעט לא זז), מעבר של 0.6 שנייה.',
  eye:'עובד: הגוף נע חזרה בצורה חלקה, בלי כפילות ובלי מריחה.'},
 {n:'10', dir:'vJCex3OdKtE/ve/10-bosu-around-the-world', t:'BOSU 10 · כפיפת בטן במעגל', gap:'פער גדול (r 7.4), מעבר של 0.6 שנייה.',
  eye:'<b>מתעוות:</b> באמצע המעבר הראש והידיים נמרחים, ונראים קווי מתאר כפולים. לא מוחל.'},
 {n:'53', dir:'3guGRzS1oLA/ve/53-crunch-twist-and-kick', t:'3guGRzS1oLA 53 · כפיפה עם סיבוב ובעיטה', gap:'פער גדול (r 3.4 על תנועה מהירה), מעבר של 0.45 שנייה.',
  eye:'<b>מתעוות:</b> כף הרגל הבועטת מוכפלת ונמרחת, ויש שובל ליד הראש. לא מוחל.'}];
let h = `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>מעבר חלק בתפר הלולאה</title>
<style>body{font-family:system-ui;background:#111;color:#eee;margin:0;padding:16px;direction:rtl}h1{font-size:20px}h2{font-size:17px;margin-top:28px}.row{display:flex;gap:10px;flex-wrap:wrap}.row div{flex:1;min-width:260px}img,video{max-width:100%;display:block;margin:6px 0;border-radius:6px}p{line-height:1.5}.l{color:#aaa;font-size:13px}</style>
<h1>מעבר חלק בתפר: ניסיון על 1, 10 ו-53</h1>
<p>הכלי: ffmpeg minterpolate (השלמת תנועה). את RIFE עצמו לא יכולתי להריץ כאן, כי ההרשאות חוסמות הרצה של קובץ שהורד מהרשת. בפער קטן המעבר עובד. בפער גדול הגוף נמרח, ולכן לא החלתי את המעבר על שום לולאה.</p>`;
for (const c of C) h += `<h2>${c.t}</h2><p>${c.gap}</p><p>${c.eye}</p><div class=row>
<div><div class=l>הלולאה הנוכחית</div><video src="${b(path.join(W,c.dir,'loop.mp4'),'video/mp4')}" autoplay loop muted playsinline></video></div>
<div><div class=l>עם המעבר</div><video src="${b(path.join(W,c.dir,'loop-bridge.mp4'),'video/mp4')}" autoplay loop muted playsinline></video></div></div>
<div class=l>פריימי המעבר, משמאל לימין לפי סדר הזמן: סוף הלולאה, פריימי הביניים, ותחילתה</div><img src="${b(path.join(P,c.n+'-bridge-z.jpg'),'image/jpeg')}">`;
fs.writeFileSync(path.join(D,'bridge.html'), h); console.log((h.length/1e6).toFixed(1)+' MB');
