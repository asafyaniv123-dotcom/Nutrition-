// node fix-reps.mjs -> fix-reps.html: 6, 14 and 15 re-looped locally, no credits (Asaf, 15 Dec: "the final loop is exactly one
//   repetition, as long as the trainer's repetition"). Her rep length from her video (tools/sheets/rep-lengths.py, the 4K source
//   /tmp/yt-vJC/hd.mp4): 6 - she does ONE whole rep in the class, 205.25-214.75 = 9.5 s, no average possible; 14 - four
//   consecutive reps 534.04-541.67, 1.91 s; 15 - six consecutive reps 571.67-579.62, 1.32 s. Each loop by ve-loop.py --target
//   (one uniform pace for the whole loop) and passed by loop-check.py (reps 1, length +-10%), which the old loops fail.
//   14 is a splice, said so on the page and boxed rejected until he says otherwise: the result holds one rep, and it has the 2 s
//   pause with the half lift that hers does not; there is no continuous rep without it.
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
import {reviewKit} from '../../../tools/sheets/review-kit.mjs';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const SRC = path.join(process.env.TEMP,'yt-vJC','hd.mp4'), W = path.join(process.env.TEMP,'yt-vJC','fixreps'); fs.mkdirSync(W,{recursive:true});
const b64 = (o) => 'data:video/mp4;base64,'+fs.readFileSync(o).toString('base64');
const small = (f,tag) => { const o=path.join(W,tag+'.mp4'); execFileSync('ffmpeg',['-y','-loglevel','error','-i',f,'-an','-vf','scale=360:-2','-c:v','libx264','-crf','28','-pix_fmt','yuv420p','-movflags','+faststart',o]); return b64(o); };
const her = (a,b,crop,tag) => { const [w,h,x,y]=crop; const o=path.join(W,tag+'.mp4');
  execFileSync('ffmpeg',['-y','-loglevel','error','-ss',String(a),'-t',String(b-a),'-i',SRC,'-an','-vf',`crop=${w}:${h}:${x}:${y},scale=360:-2`,'-c:v','libx264','-crf','28','-pix_fmt','yuv420p','-movflags','+faststart',o]); return b64(o); };
const PY = path.join(process.env.TEMP,'rbg','Scripts','python.exe');
const check = (f,rep,hr) => { let out; try { out = execFileSync(PY,['-I','tools/sheets/loop-check.py',f,'--rep='+rep,'--her-returns='+hr],{encoding:'utf8'}); } catch (e) { out = e.stdout; } return JSON.parse(out); };
const M = [
  { n:6, dir:'ve/6-bosu-extension-crunch-full', en:'BOSU back extension to crunch', rep:9.5, hr:1, a:205.25, b:214.75, crop:[934,524,506,556],
    herTxt:'חזרה שלמה אחת בשיעור כולו (205.25–214.75): 9.5 ש\'. אין חזרות רצופות למצע: היא עושה את זה לאט, פעם וחצי.',
    fix:'החזרה האחת מהתוצאה, מואצת באופן אחיד לאורך שלה. 8 פריימי ביניים בחיבור (הפער שם גדול מהצעד של התנועה).',
    note:'שימו לב: הלולאה הקודמת הייתה 10.3 ש\', כבר בתוך ה-±10% מהחזרה שלה. החדשה קצרה רק ב-8%. אם עדיין איטי מדי, זה הקצב שלה בסרטון, והכלל לא מאפשר מהר יותר מ-8.6 ש\'.' },
  { n:14, dir:'ve/14-bosu-side-top-leg-lift-arm-up', en:'BOSU side-lying top-leg lift, arm to the ceiling', rep:1.91, hr:0, a:534.04, b:541.67, crop:[986,554,436,526],
    herTxt:'ארבע חזרות רצופות (534.04–541.67): 1.91 ש\' בממוצע (2.00, 1.83, 1.88, 1.92).',
    fix:'אין בתוצאה חזרה רציפה בלי העצירה: יש בה חזרה אחת, ובאמצעה 2 ש\' של רגל למטה עם חצי הרמה. מה שבניתי הוא חיבור: הירידה (0–1.25 ש\') והעלייה (3.17–3.96 ש\') של אותה חזרה, מחוברות בתנוחת הרגל למטה עם 2 פריימי ביניים, והעצירה וחצי התנועה הוסרו. אחר כך האצה אחידה לאורך שלה.',
    pre:'חיבור: אין בתוצאה חזרה רציפה בלי העצירה',
    note:'כביקשת, זה דיווח ולא החלטה: התיבה מתחילה כ"נדחה". אם החיבור נראה לך טבעי, אשר אותו.' },
  { n:15, dir:'ve/15-bosu-side-top-leg-circles', en:'BOSU side-lying top-leg circles', rep:1.32, hr:0, a:571.67, b:579.62, crop:[986,554,436,526],
    herTxt:'שש חזרות רצופות (571.67–579.62): 1.32 ש\' בממוצע.',
    fix:'עיגול אחד מהתוצאה (המודל מתח אותו ל-3.88 ש\'), מואץ באופן אחיד פי 2.9 לאורך שלה. החיבור ישיר, בלי פריימי ביניים.',
    note:'' },
];
const kit = reviewKit('vJCex3OdKtE-fix-reps','vJCex3OdKtE');
let body = '';
for (const m of M) {
  const d = path.join(D, m.dir), oldF = path.join(d,'loop-v2.mp4'), newF = path.join(d,'loop-rep.mp4');
  const co = check(oldF, m.rep, m.hr), cn = check(newF, m.rep, m.hr);
  if (!cn.pass) throw new Error(m.n + ': the new loop fails its check - it does not go on the page');
  const line = (c) => `${c.len.toFixed(2)} ש' · ${c.reps === 1 ? 'חזרה אחת' : c.reps + ' חזרות'} · ${Math.round(c.ratio*100)}% מהחזרה שלה · ${c.pass ? '✓ עובר' : '✗ לא עובר'}`;
  body += `<h2>${m.n} · ${m.en}</h2>
<p><b>החזרה שלה:</b> ${m.herTxt}</p><p><b>התיקון:</b> ${m.fix}</p>${m.note ? `<p class="note">${m.note}</p>` : ''}
<div class="row" dir="ltr"><div><video src="${her(m.a,m.b,m.crop,'her'+m.n)}" autoplay loop muted playsinline></video><div class="cap" dir="rtl">היא: ${((m.b-m.a)).toFixed(2)} ש', חזרה ${m.rep} ש'</div></div>
<div><video src="${small(oldF,'old'+m.n)}" autoplay loop muted playsinline></video><div class="cap" dir="rtl">הישנה: ${line(co)}</div></div>
<div><video src="${small(newF,'new'+m.n)}" autoplay loop muted playsinline></video><div class="cap" dir="rtl">החדשה: ${line(cn)}</div></div></div>
${kit.box(String(m.n), m.n + ' · הלולאה החדשה', m.pre)}`;
}
fs.writeFileSync(path.join(D,'fix-reps.html'), `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>vJCex3OdKtE 6, 14, 15 - חזרה אחת באורך שלה</title>
<style>body{font-family:system-ui,sans-serif;background:#111;color:#eee;padding:12px;line-height:1.5;max-width:900px;margin:auto}h2{font-size:17px;margin-top:26px}.row{display:flex;gap:6px}.row>div{flex:1 1 0;min-width:0}video{width:100%;border-radius:6px;display:block}.cap{font-size:12px;color:#aaa;margin:3px 0 10px}.note{color:#f5c26b}${kit.css}</style>
<h1 style="font-size:20px">vJCex3OdKtE · 6, 14, 15: חזרה אחת, באורך שלה</h1>
<p>מקומי, בלי קרדיטים. בכל תרגיל: הקטע שלה, הלולאה הישנה (זו שהייתה בדף ההחלטות) והחדשה. בדיקת הסיום (tools/sheets/loop-check.py) רצה על שתיהן: חזרה אחת בלולאה, ואורך בטווח ±10% מהחזרה שלה. לולאה שלא עוברת לא עולה לדף.</p>
${body}${kit.bar}${kit.js}</html>`);
console.log('ok', (fs.statSync(path.join(D,'fix-reps.html')).size/1e6).toFixed(1)+' MB');
