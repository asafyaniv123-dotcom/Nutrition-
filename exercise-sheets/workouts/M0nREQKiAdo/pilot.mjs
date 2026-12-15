// node pilot.mjs -> pilot.html: the five-move pilot of the raw-clip page (Asaf, 15 Dec: 1, 3, 6, 14, f3, within 20 minutes). Free.
//   Ranges: tools/sheets/rep-period.py on the light copy (10 fps, a 10-15 s window mid-set, one shot), confirmed with clip-ends.py
//   (pose r) and by eye; where no closed range was found the page says so. Sent clips are cut from the 4K source (uhd.mp4) with the
//   label, the progress bar and the timer blanked (her body never reaches those corners in these ranges), then ve-crop.py.
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1')), R = path.join(D,'..','..','..');
const T = process.env.TEMP, W = path.join(T,'yt-M0nREQKiAdo'), UHD = path.join(W,'uhd.mp4'), HD = path.join(W,'hd.mp4');
const PY = path.join(T,'rbg','Scripts','python'), S = path.join(R,'tools','sheets');
// id, label, en, range, r (clip-ends), minutes it took, note
const P = [
 ['1','DL','Band deadlift',454.24,458.92,0.39,3,'set 2, mid-set; standing to standing'],
 ['3','THRUSTER','Band thruster',629.42,634.82,0.68,3,'set 1, mid-set; band at the shoulders to band at the shoulders'],
 ['6','KICK BACK','Band kickback',995.48,999.68,0.88,3,'first side, mid-set; knee under the hip to knee under the hip'],
 ['14','STANDING FLYS','Band standing fly',1888.8,1892.12,1.8,5,'NOT CLOSED: her pace changes from rep to rep (a pause with the arms open, of varying length); best pose r 1.8'],
 ['f3','BURPEE FLYING STAR','Burpee with a star jump',2138.98,2143.14,1.25,5,'NOT CLOSED: r 1.25, just over 1.2 - each landing differs a little; the closest in the whole 19 s'],
];
const BLANK = 'delogo=x=1:y=1:w=960:h=200,delogo=x=3380:y=1:w=458:h=240,delogo=x=1:y=1940:w=1440:h=200';
const b64 = (f,t) => `data:${t};base64,`+fs.readFileSync(f).toString('base64');
let rows = '';
for (const [id,label,en,s,e,r,mins,note] of P) {
  const L = +(e-s).toFixed(2), sp = L > 4 ? Math.min(2, L/4) : 1, sent = +Math.max(3.1, L/sp).toFixed(2);
  const dir = path.join(D,'ve',`${id}`); fs.mkdirSync(dir,{recursive:true});
  const clip = path.join(dir,'clip.mp4'), sentf = path.join(dir,'sent.mp4');
  execFileSync('ffmpeg',['-y','-loglevel','error','-ss',String(s),'-t',String(L),'-i',UHD,'-an','-vf',`${BLANK},setpts=${(sent/L).toFixed(5)}*PTS`,'-r','25','-c:v','libx264','-pix_fmt','yuv420p','-crf','16',clip]);
  const cr = JSON.parse(execFileSync(PY,['-I',path.join(S,'ve-crop.py'),clip,sentf],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim().split('\n').pop());
  const ends = path.join(W,`ends-${id}.jpg`);
  execFileSync(PY,['-I',path.join(S,'clip-ends.py'),HD,String(s),String(e),'--jpg='+ends],{stdio:['ignore','pipe','ignore']});
  let fr = '';
  for (const f of [0,0.25,0.5,0.75,1]) { const at = Math.min(f*sent, sent-0.05), o = path.join(W,`ph-${id}-${f}.jpg`);
    execFileSync('ffmpeg',['-y','-loglevel','error','-ss',at.toFixed(3),'-i',sentf,'-frames:v','1','-vf','scale=260:-2','-q:v','3',o]);
    fr += `<figure><img src="${b64(o,'image/jpeg')}"><figcaption>${(s+f*L).toFixed(2)} ש'</figcaption></figure>`; }
  const small = path.join(W,`ps-${id}.mp4`);
  execFileSync('ffmpeg',['-y','-loglevel','error','-i',sentf,'-vf','scale=540:-2','-c:v','libx264','-crf','23','-pix_fmt','yuv420p','-movflags','+faststart',small]);
  const dim = execFileSync('ffprobe',['-v','error','-select_streams','v','-show_entries','stream=width,height','-of','csv=p=0',sentf],{encoding:'utf8'}).trim();
  const ok = r <= 1.2;
  rows += `<section><h3>${id}. <span dir="ltr">${label}</span> - ${en} <b class="${ok?'ok':'no'}">r ${r} ${ok?'עובר':'לא נסגר'}</b></h3>
<p class="n" dir="ltr">${s}–${e} s · ${L} s → sent ${sent} s · sent clip ${dim} (cut from 4K) · edge check ${cr.check.touching}/${cr.check.frames} ${cr.check.pass?'pass':'FAIL'} · ${mins} min · ${note}</p>
<div class="row"><video src="${b64(small,'video/mp4')}" autoplay loop muted playsinline></video><div class="ph">${fr}</div></div>
<p class="n">הפריים הראשון לצד האחרון:</p><img class="ends" src="${b64(ends,'image/jpeg')}"></section>`;
}
fs.writeFileSync(path.join(D,'pilot.html'), `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>KayKay band - פיילוט קטעים</title><style>body{font:15px system-ui;background:#111;color:#eee;max-width:1300px;margin:auto;padding:12px}section{border-top:1px solid #333;padding:10px 0}.n{color:#aaa;font-size:13px}.row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start}video{width:540px;max-width:100%;border-radius:6px}.ph{display:flex;gap:6px;flex-wrap:wrap}figure{margin:0}.ph img{width:150px;border-radius:4px}figcaption{font-size:12px;color:#ccc}.ends{max-width:100%;border-radius:4px}b.ok,b.no{padding:1px 8px;border-radius:8px;color:#fff;font-size:13px}.ok{background:#2a6}.no{background:#a33}</style>
<h1>M0nREQKiAdo - פיילוט: 5 תרגילים</h1>
<p><b>המקור:</b> 3840×2160 (4K, 25fps). הניתוח בעותק הקל, החיתוך מה-4K. הכיתוב, פס ההתקדמות והטיימר מכוסים. כל טווח מאמצע הסט, מצילום רציף אחד.</p>
<p><b>תוצאה:</b> 1, 3, 6 נסגרים (r עד 1.2). 14 ו-f3 לא נסגרים ומסומנים - פירוט בכל אחד. 19 דקות לכל החמישה.</p>
${rows}`);
console.log('ok');
