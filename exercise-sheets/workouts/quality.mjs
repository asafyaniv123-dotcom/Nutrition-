// node quality.mjs -> quality.html (Asaf, 14 Dec): did the figure get thinner and flatter as the prompt grew? A middle frame of every
//   video-edit result of fJQmoPKvjTg, 3guGRzS1oLA and vJCex3OdKtE (and x364 ve2-ve4), beside the trainer at the same moment, with
//   the length of the prompt actually sent (read from the Higgsfield history, matched to edit.mp4 by file size) and the reference
//   image used. FLAT = marked by eye as thin/flat with little muscle. Reads $TEMP/yt-vJC/matched.json; no credits.
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const T = path.join(process.env.TEMP,'yt-vJC'), FF = path.join(T,'..','fftool','node_modules','ffmpeg-static','ffmpeg.exe');
const M = JSON.parse(fs.readFileSync(path.join(T,'matched.json'),'utf8'));
const FLAT = new Set([12,14,20,21,23,24,25,27,30,40,41,43,44,45,46,47, 55,56,57,60]);
const REF = {'922cc09e':'figure-floor', '3ff34956':'figure-floor', '75fb67fa':'figure-floor', 'd83793df':'figure-standing', '1f3adbfe':'פלאנק עם משקולת (x364 ve2-3)'};
const b64 = (f,w) => { const o=f.replace('.jpg',`-w${w}.jpg`); execFileSync(path.join(process.env.TEMP,'fftool','node_modules','ffmpeg-static','ffmpeg.exe'),['-y','-loglevel','error','-i',f,'-vf',`scale=${w}:-2`,'-q:v','5',o]); return 'data:image/jpeg;base64,'+fs.readFileSync(o).toString('base64'); };
const G = [['fJQmoPKvjTg + x364', o => /fJQmoPKvjTg|x364/.test(o.file), 'גבר שרירי בלי חולצה (fJQ); אישה, x364'],
           ['3guGRzS1oLA', o => o.file.includes('3guGRzS1oLA'), 'אישה רזה, טייץ ארוך מודפס'],
           ['vJCex3OdKtE', o => o.file.includes('vJCex3OdKtE'), 'אישה רזה, טייץ ארוך כהה']];
let h = `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>האם הדמות נהייתה דקה?</title>
<style>body{font-family:system-ui,sans-serif;background:#111;color:#eee;margin:0;padding:12px;line-height:1.55}h1{font-size:20px}h2{font-size:17px;margin:26px 0 6px;border-top:1px solid #333;padding-top:14px}
table{border-collapse:collapse;font-size:14px;margin:8px 0}td,th{border:1px solid #444;padding:4px 8px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:8px}
.c{background:#1b1b1b;border-radius:8px;padding:6px}.c.flat{outline:2px solid #f80}.p{display:flex;gap:4px}.p img{width:50%;border-radius:4px;object-fit:contain;background:#000}.l{font-size:12.5px;color:#bbb;margin-top:4px}.f{color:#fa4;font-weight:700}
pre{white-space:pre-wrap;background:#1d1d1d;padding:10px;border-radius:8px;font-size:13px;direction:ltr;text-align:left}</style>
<h1>האם הדמות נהייתה דקה ושטוחה? פריים אמצע מכל תוצאה</h1>
<p>בכל כרטיס: המאמן/ת משמאל, התוצאה מימין, באותו רגע. מתחת: אורך הפרומפט שנשלח בפועל (משפטים / מילים, מתוך ההיסטוריה של Higgsfield) ותמונת הייחוס. <span class="f">מסגרת כתומה</span> = סימנתי בעין כדקה או שטוחה, עם מעט שרירים.</p>`;
const sum = [];
for (const [name,test,trainer] of G) {
  const S = M.map((o,i)=>[o,i]).filter(([o])=>test(o));
  const lens = [...new Set(S.map(([o])=>o.sent))].sort().join(', ');
  sum.push(`<tr><td>${name}</td><td>${lens}</td><td>${S.filter(([,i])=>FLAT.has(i)).length} מתוך ${S.length}</td><td>${trainer}</td></tr>`);
}
h += `<h2>הסיכום</h2><table><tr><th>אימון</th><th>משפטים בפרומפט</th><th>דקות/שטוחות</th><th>גוף המאמן/ת</th></tr>${sum.join('')}</table>
<p><b>תמונת הייחוס זהה בכל שלושת האימונים</b>: figure-floor.png ו-figure-noequip.png הם אותו קובץ בדיוק (אותו md5). רק 2 תוצאות של 3gu קיבלו את figure-standing. לכן הייחוס לא מסביר את ההבדל.</p>
<p><b>אורך הפרומפט לא מסביר את ההבדל בתוך אימון.</b> ב-vJC לכל התוצאות 8-9 משפטים, ובכל זאת 13, 14, 15 ו-16 (על הצד) שריריות, ו-19, 21, 23 ו-6 (על הגב) שטוחות. ב-3gu אותו דבר: ההטיות על הצד (70-73) שריריות, והתרגילים על הגב או הבטן (43-49, 57, 87-96) שטוחים.</p>
<p><b>מה כן חוזר: גוף המאמן/ת ושכיבה על הגב או הבטן.</b> ב-fJQ המאמן גבר שרירי בלי חולצה, והדמות שרירית גם בשכיבה. ב-3gu וב-vJC המאמנות רזות בטייץ ארוך, וכשהן שוכבות, הגוף נראה מהצד כפס אחד בלי צללים, והדמות יוצאת כך. כשהבטן והכתפיים פונות למצלמה (הצד, עמידה), השרירים חוזרים.</p>
<p><b>מה אי אפשר להפריד בלי ניסיון:</b> בכל אימון היה אורך פרומפט אחר וגם מאמן/ת אחר/ת, ולכן לא ניתן לקבוע מהתוצאות הקיימות אם האורך תורם. המבחן הנקי: אותו קטע (למשל 21) עם הפרומפט הקצר. זו ההחלטה שלך (סעיף 4).</p>`;
for (const [name,test] of G) {
  h += `<h2>${name}</h2><div class="g">`;
  for (const [o,i] of M.map((o,i)=>[o,i]).filter(([o])=>test(o))) {
    const fl = FLAT.has(i), nm = o.file.split('/').slice(-2,-1)[0];
    h += `<div class="c${fl?' flat':''}"><div class="p" dir="ltr"><img src="${b64(o.tr,330)}"><img src="${b64(o.mid,330)}"></div><div class="l">${nm} · ${o.sent} משפטים, ${o.words} מילים · ייחוס: ${REF[(o.img||'').slice(0,8)]||'?'}${fl?' · <span class="f">דקה/שטוחה</span>':''}</div></div>`;
  }
  h += `</div>`;
}
const P = JSON.parse(fs.readFileSync(path.join(D,'short-prompt.json'),'utf8'));
h += `<h2>הצעה לפרומפט קצר (לא בשימוש עד שתאשר)</h2><p>${P.note}</p><pre>${P.base}</pre>`;
for (const e of P.examples) h += `<p><b>${e.title}</b></p><pre>${P.base} ${e.posture} ${e.equipment}</pre>`;
fs.writeFileSync(path.join(D,'quality.html'), h+'</html>'); console.log('ok', (fs.statSync(path.join(D,'quality.html')).size/1e6).toFixed(1)+' MB');
