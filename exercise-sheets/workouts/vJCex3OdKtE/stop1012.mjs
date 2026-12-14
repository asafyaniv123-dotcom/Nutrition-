// node stop1012.mjs - the stop page after 10 and 12 failed the check in a row (14 Dec): per move the loop, the phase sheet
//   (trainer over result), the equipment and the feet trainer-beside-result in every phase frame, and the check. Embedded.
import fs from 'fs'; import path from 'path';
const T = process.env.TEMP, P = path.join(T,'yt-vJC','post'), D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const b = (f, m) => `data:${m};base64,${fs.readFileSync(f).toString('base64')}`;
const M = [
 {n:10, dir:'ve/10-bosu-crunch-circle', title:'10 · כפיפת בטן במעגל',
  eye:'בעין: הגוף עולה בצד אחד, מגיע למעלה ויורד בצד השני, כמו אצלה. ציוד: כיפה כחולה אחת, הכיפה למעלה, זהה בכל 5 הפריימים. כפות רגליים יחפות.',
  chk:'הבדיקה: נכשל רק על טווח הברך, 26° מול 40°. אצלה הברכיים כמעט לא זזות, אז 40° הם רעש. השאר תואם.',
  loop:'הלולאה חלשה: הלוך-חזור (r 6.3), כלומר המעגל מתהפך בכל סיבוב. חיתוך ישר היה גרוע עוד יותר.'},
 {n:12, dir:'ve/12-bosu-side-scissor', title:'12 · מספריים בשכיבה על הצד',
  eye:'בעין: הרגליים נפתחות ונסגרות כמו אצלה, יד ימין על הרצפה ויד שמאל מאחורי הראש. ציוד: כיפה כחולה אחת, הכיפה למעלה, זהה בכל 5 הפריימים. כפות רגליים יחפות.',
  chk:'הבדיקה: נכשל רק על טווח הברך, 8° מול 29°. אצלה הברכיים ישרות כל הזמן, אז 29° הם רעש. זווית: 7° בלבד.',
  loop:'לולאה: חיתוך ישר, r 1.66.'}];
let h = `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>vJCex3OdKtE - עצירה אחרי 10 ו-12</title>
<style>body{font-family:system-ui;background:#111;color:#eee;margin:0;padding:16px;direction:rtl}h1{font-size:20px}h2{font-size:17px;margin-top:28px}img,video{max-width:100%;display:block;margin:8px 0;border-radius:6px}p{line-height:1.5}.l{color:#aaa;font-size:13px}</style>
<h1>vJCex3OdKtE: הסבב נעצר אחרי 10 ו-12</h1><p>שניהם נכשלו בבדיקה, ובשניהם רק על טווח הברך, בתרגיל שבו הברך שלה לא אמורה לזוז. בעין שניהם נראים נכונים.</p>`;
for (const m of M) { const dir = fs.readdirSync(path.join(D,'ve')).find(x=>x.startsWith(m.n+'-'));
 h += `<h2>${m.title}</h2><p>${m.eye}</p><p>${m.chk}</p><p>${m.loop}</p>
<div class=l>הלולאה</div><video src="${b(path.join(D,'ve',dir,'loop.mp4'),'video/mp4')}" autoplay loop muted playsinline></video>
<div class=l>פריימי שלב: המאמנת למעלה, התוצאה למטה</div><img src="${b(path.join(P,m.n+'-phases.jpg'),'image/jpeg')}">
<div class=l>הציוד בכל פריים שלב: המאמנת משמאל, התוצאה מימין</div><img src="${b(path.join(P,m.n+'-equip.jpg'),'image/jpeg')}">
<div class=l>כפות הרגליים בכל פריים שלב: המאמנת משמאל, התוצאה מימין</div><img src="${b(path.join(P,m.n+'-feet.jpg'),'image/jpeg')}">`; }
fs.writeFileSync(path.join(D,'stop1012.html'), h); console.log((h.length/1e6).toFixed(1)+' MB');
