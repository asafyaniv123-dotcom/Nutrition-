// node exercise-sheets/workouts/3guGRzS1oLA/stop1.mjs -> stop1.html: the first four edits beside the trainer, and why the round stopped (13 Dec)
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const FF = path.join(process.env.TEMP,'fftool','node_modules','ffmpeg-static','ffmpeg.exe');
const small = (f,o) => { execFileSync(FF,['-y','-loglevel','error','-i',f,'-an','-vf','scale=360:-2','-c:v','libx264','-crf','30','-pix_fmt','yuv420p','-movflags','+faststart',o]); return 'data:video/mp4;base64,'+fs.readFileSync(o).toString('base64'); };
const V = {4:['תקין','התנועה כמו במקור'],5:['גבולי','שני הפריימים הראשונים נשענים על יד, ואחר כך כמו במקור'],8:['נכשל','במקור: ישיבה זקופה, ידיים קדימה, רגליים על הרצפה וגלגול קטן לאחור. בתוצאה: ידיים על הרצפה מאחור ורגליים מורמות ל-V - תנועה אחרת'],9:['תקין','התנועה כמו במקור']};
let rows='';
for (const n of [4,5,8,9]) { const d = fs.readdirSync(path.join(D,'ve')).find(x=>x.startsWith(n+'-')), p = path.join(D,'ve',d);
  rows += `<section><h3>${n}. ${d.replace(/^\d+-/,'')} - <b>${V[n][0]}</b></h3><p>${V[n][1]}</p><div><video src="${small(path.join(p,'clip.mp4'),path.join(p,'zz-c.mp4'))}" autoplay loop muted playsinline></video><video src="${small(path.join(p,'edit.mp4'),path.join(p,'zz-e.mp4'))}" autoplay loop muted playsinline></video></div></section>`; }
fs.writeFileSync(path.join(D,'stop1.html'), `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>3guGRzS1oLA - עצירה</title><style>body{font:15px system-ui;background:#111;color:#eee;max-width:800px;margin:auto;padding:12px}video{width:48%;border-radius:6px}section{border-top:1px solid #333;padding:8px 0}p{color:#aaa}</style><h1>3guGRzS1oLA - 4 הראשונים, עצירה ב-8</h1><p>מימין המאמנת, משמאל התוצאה. 4 הרצות, 32 קרדיטים.</p>${rows}`);
console.log('ok');
