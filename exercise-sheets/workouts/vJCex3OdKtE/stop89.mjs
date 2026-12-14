// node stop89.mjs - the stop page after 8 and 9 failed in a row (14 Dec): per move the phase sheet (trainer over result), the
//   equipment trainer-beside-result in every phase frame, the feet, and the loop. Everything embedded (review pages: data URIs).
import fs from 'fs'; import path from 'path';
const T = process.env.TEMP, P = path.join(T,'yt-vJC','post'), D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const b = (f, m) => `data:${m};base64,${fs.readFileSync(f).toString('base64')}`;
const M = [
 {n:8, dir:'ve/8-bosu-crunch-march-twist', title:'8 · כפיפת בטן עם החלפת ברכיים וסיבוב', feet:'feet-8.png',
  eye:'בעין: התנועה נכונה, הברך הקרובה נמשכת ואחר כך הרחוקה, הגוף מסתובב לכל צד. ציוד: כיפה כחולה אחת, הכיפה למעלה, על טבעת שחורה, זהה בכל 5 הפריימים. כפות רגליים יחפות.',
  chk:'הבדיקה: נכשל, 43°. טווח הברך בתוצאה 14° מול 102° אצל המאמנת, והירך 94° מול 153°. הברכיים זזות פחות מאצלה.'},
 {n:9, dir:'ve/9-bosu-single-knee-twist-crunch', title:'9 · כפיפת בטן עם רגל מורמת וסיבוב', feet:'feet-7-9.png',
  eye:'בעין: התנוחה והתנועה נכונות. ציוד: כיפה כחולה אחת, הכיפה למעלה, זהה בכל 3 הפריימים. <b>אבל: נעל ספורט עם שרוכים על כף הרגל</b> (בתמונה: 7 שאישרת יחף משמאל, 9 מימין). זה פסול.',
  chk:'הבדיקה: נכשל, 38°, רק בכתף. הידיים מאחורי הראש, ורוב הזמן הכתף של המאמנת לא נקראת בכלל. ברך, ירך וגו תואמים בטווח של 0–10°.'}];
let h = `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>vJCex3OdKtE - עצירה אחרי 8 ו-9</title>
<style>body{font-family:system-ui;background:#111;color:#eee;margin:0;padding:16px;direction:rtl}h1{font-size:20px}h2{font-size:17px;margin-top:28px}img,video{max-width:100%;display:block;margin:8px 0;border-radius:6px}p{line-height:1.5}.l{color:#aaa;font-size:13px}</style>
<h1>vJCex3OdKtE: הסבב נעצר אחרי 8 ו-9</h1><p>שני כישלונות ברצף לפי הבדיקה, אז עצרתי. ב-9 הכישלון אמיתי גם בעין, בגלל הנעל.</p>`;
for (const m of M) h += `<h2>${m.title}</h2><p>${m.eye}</p><p>${m.chk}</p>
<div class=l>הלולאה</div><video src="${b(path.join(D,m.dir,'loop.mp4'),'video/mp4')}" autoplay loop muted playsinline></video>
<div class=l>פריימי שלב: המאמנת למעלה, התוצאה למטה</div><img src="${b(path.join(P,m.n+'-phases.jpg'),'image/jpeg')}">
<div class=l>הציוד בכל פריים שלב: המאמנת מימין, התוצאה משמאל</div><img src="${b(path.join(P,m.n+'-equip.jpg'),'image/jpeg')}">
<div class=l>כפות הרגליים</div><img src="${b(path.join(P,m.feet),'image/png')}">`;
fs.writeFileSync(path.join(D,'stop89.html'), h); console.log((h.length/1e6).toFixed(1)+' MB');
