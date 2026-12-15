// node retry4.mjs -> retry4.html: a last try for 4 (Zercher Squat Twist) and 14 (Standing Flys), free (Asaf, 15 Dec: "each is done
//   twice or once per side - look for a range in the second set"). 4: set 1's range (750.38-754.42) held ONE twist, so the loop had one
//   direction; set 2 (791-836, front view, no camera cut) holds the whole alternation - twist, squat, twist the other way, squat -
//   about 9.4 s; rep-find over set 2, then clip-ends: two ranges close (r 0.61 and 0.51). 14: the video has ONE set of Standing Flys
//   (1872-1917 - the captions every 15 s from 1640 to 1925: tricep, tricep opp., pull aparts, standing flys, wood chopper), already
//   searched (best r 1.8), so 14 is given up. Buttons for his choice before any production.
import fs from 'fs'; import path from 'path';
import {reviewKit} from '../../../tools/sheets/review-kit.mjs';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1')), d = path.join(D,'ve','4b');
const v = f => 'data:video/mp4;base64,'+fs.readFileSync(path.join(d,f)).toString('base64');
const img = f => 'data:image/jpeg;base64,'+fs.readFileSync(path.join(d,f)).toString('base64');
const R = JSON.parse(fs.readFileSync(path.join(d,'ranges.json'),'utf8'));
const kit = reviewKit('M0nREQKiAdo-retry4','M0nREQKiAdo');
const cand = (k,label) => `<h2 style="font-size:17px;margin-top:22px">${label}: ${R[k].s}-${R[k].e} (${(R[k].e-R[k].s).toFixed(2)} ש'), r ${R[k].r}</h2>
<video src="${v('her-'+k+'.mp4')}" autoplay loop muted playsinline style="max-width:360px"></video>
<img src="${img('strip-'+k+'.jpg')}"><div class="cap">חצי שנייה בין פריימים: סיבוב לצד אחד, סקוואט, סיבוב לצד השני, סקוואט</div>
<img src="${img('ends-'+k+'.jpg')}" style="max-width:600px"><div class="cap">הפריים הראשון והאחרון של הטווח</div>
${kit.box('4'+k,'4 · טווח '+label)}`;
fs.writeFileSync(path.join(D,'retry4.html'), `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>M0nREQKiAdo 4 ו-14 - ניסיון אחרון</title>
<style>body{font-family:system-ui,sans-serif;background:#111;color:#eee;padding:12px;line-height:1.5;max-width:900px;margin:auto}video,img{width:100%;border-radius:6px;display:block}.cap{font-size:13px;color:#aaa;margin:3px 0 12px}${kit.css}</style>
<h1 style="font-size:20px">4 ו-14: ניסיון אחרון, בחינם</h1>
<p><b>4 - Zercher Squat Twist:</b> בטווח מהסט הראשון היה סיבוב לצד אחד בלבד, ולכן הלולאה הסתובבה לכיוון אחד. בסט השני (791-836) המצלמה מלפנים ורציפה, ויש בו מחזור שלם: סיבוב לצד אחד, סקוואט, סיבוב לצד השני, סקוואט. מצאתי שני טווחים שנסגרים (r 0.61 ו-0.51), בלי חיתוך מצלמה. הגוף שלם בתמונה, והגומייה מתוחה מכפות הרגליים לידיים. כ-9.5 ש', ולכן לפי הכלל יואץ לכ-6 ש' לפני השליחה. מספיק לאשר אחד מהם; ההמלצה שלי: ב (r נמוך יותר).</p>
<p><b>14 - Standing Flys:</b> בסרטון יש לו <b>סט אחד בלבד</b> (1872-1917). קראתי את הכיתוב כל 15 ש' מ-1640 עד 1925: טרייספס, טרייספס צד שני, פול אפארט, פלייז, ואז חוטב עצים. את הסט הזה כבר חיפשתי (הכי טוב r 1.8, כי העצירה שלה עם הידיים פתוחות משתנה מחזרה לחזרה). לכן 14 נשאר בחוץ, כמו שקבעת.</p>
${cand('b','ב')}${cand('a','א')}${kit.bar}${kit.js}</html>`);
console.log('ok', (fs.statSync(path.join(D,'retry4.html')).size/1e6).toFixed(1)+' MB');
