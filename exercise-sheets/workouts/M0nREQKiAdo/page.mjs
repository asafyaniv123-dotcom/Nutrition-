// node page.mjs -> clips.html: the one review page of M0nREQKiAdo (Asaf, 15 Dec), rebuilt as each batch of ranges lands in
//   ranges.json - the header says how many of the moves are ready and what the demos would cost. Free, nothing sent.
//   Ranges: tools/sheets/rep-period.py (light copy, 10 fps, mid-set window, one shot) -> clip-ends.py (pose r) -> by eye.
//   r <= 1.2 passes; up to 2 is allowed for 14 and f3 (Asaf) and marked for his eye. Sent clips: cut from the 4K source with the
//   label, the progress bar and the timer blanked, then ve-crop.py (1280x720 for the model, detection on a reduced copy).
//   Moves with a demo already: her clip beside ours. Cool-down stretches: one frame each. Decisions: tools/sheets/review-kit.mjs.
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
import { reviewKit } from '../../../tools/sheets/review-kit.mjs';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1')), R = path.join(D,'..','..','..');
const T = process.env.TEMP, W = path.join(T,'yt-M0nREQKiAdo'), UHD = path.join(W,'uhd.mp4'), HD = path.join(W,'hd.mp4');
const PY = path.join(T,'rbg','Scripts','python'), S = path.join(R,'tools','sheets');
const A = JSON.parse(fs.readFileSync(path.join(D,'analysis.json'),'utf8')), RG = JSON.parse(fs.readFileSync(path.join(D,'ranges.json'),'utf8'));
const moves = A.moves.filter(m => m.status !== 'out');
const NEEDS = (m) => m.status === 'new' || ['x318','x354'].includes(m.ref);   // a demo to make: new, or a record with none
// measured on a 4K frame (white pixels, x3 from 1280): progress 141-714 x 138-273, timer 3429-3669 x 132-288, label from x 141 at
//   y 1971-2025 (the longest label reaches x ~1410); each box with a margin
const BLANK = 'delogo=x=90:y=90:w=1000:h=220,delogo=x=3380:y=90:w=340:h=240,delogo=x=90:y=1920:w=1440:h=150';
const b64 = (f,t) => `data:${t};base64,`+fs.readFileSync(f).toString('base64');
const ff = (a) => execFileSync('ffmpeg',['-y','-loglevel','error',...a]);
const small = (src, out, extra=[]) => { ff([...extra,'-i',src,'-an','-vf','scale=540:-2','-c:v','libx264','-crf','24','-pix_fmt','yuv420p','-movflags','+faststart',out]); return out; };
const kit = reviewKit('M0nREQKiAdo-clips', 'M0nREQKiAdo');
const tt = s => `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
let ready = 0, body = '';
for (const m of moves) {
  const rg = RG[m.id], stretch = m.part === 'cool', has = m.ref && fs.existsSync(path.join(R,'assets','exdemo',`${m.ref}.mp4`)) && !NEEDS(m);
  if (!rg && !(stretch && has)) continue;
  ready++;
  const tag = NEEDS(m) ? (m.status==='new'?'🆕 חדש':`🆕 הדגמה ל-${m.ref}`) : `✅ קיים: ${m.ref}`;
  let h = `<section id="m-${m.id}"><h3>${m.id}. <span dir="ltr">${m.label}</span> · ${tag}</h3>`;
  if (stretch) {   // one frame of her hold, beside our demo
    const f = path.join(W,`st-${m.id}.jpg`); ff(['-ss',String((m.shot[0]+m.shot[1])/2),'-i',HD,'-frames:v','1','-vf','scale=540:-2','-q:v','3',f]);
    h += `<div class="two"><figure><img src="${b64(f,'image/jpeg')}"><figcaption>המאמנת, ${tt((m.shot[0]+m.shot[1])/2)}</figcaption></figure>` +
         `<figure><video src="${b64(path.join(R,'assets','exdemo',`${m.ref}.mp4`),'video/mp4')}" autoplay loop muted playsinline></video><figcaption>ההדגמה שלנו, ${m.ref}</figcaption></figure></div>`;
  } else {
    const {s,e,r,mins='',note=''} = rg, L = +(e-s).toFixed(2), sp = L > 4 ? Math.min(2, L/4) : 1, sent = +Math.max(3.1, L/sp).toFixed(2);
    const dir = path.join(D,'ve',m.id); fs.mkdirSync(dir,{recursive:true});
    const clip = path.join(dir,'clip.mp4'), sentf = path.join(dir,'sent.mp4'), meta = path.join(dir,'range.json');
    let cr;
    const same = fs.existsSync(meta) && JSON.stringify(JSON.parse(fs.readFileSync(meta,'utf8')).rg) === JSON.stringify([s,e]) && fs.existsSync(sentf);
    if (same) cr = JSON.parse(fs.readFileSync(meta,'utf8')).crop;
    else {
      ff(['-ss',String(s),'-t',String(L),'-i',UHD,'-an','-vf',`${BLANK},setpts=${(sent/L).toFixed(5)}*PTS`,'-r','25','-c:v','libx264','-pix_fmt','yuv420p','-crf','16',clip]);
      cr = JSON.parse(execFileSync(PY,['-I',path.join(S,'ve-crop.py'),clip,sentf],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim().split('\n').pop());
      fs.writeFileSync(meta, JSON.stringify({rg:[s,e], sent, crop:cr}));
    }
    const ends = path.join(W,`ends-${m.id}.jpg`);
    if (!same || !fs.existsSync(ends)) execFileSync(PY,['-I',path.join(S,'clip-ends.py'),HD,String(s),String(e),'--jpg='+ends],{stdio:['ignore','pipe','ignore']});
    let fr = '';
    for (const f of [0,0.25,0.5,0.75,1]) { const at = Math.min(f*sent, sent-0.2), o = path.join(W,`ph-${m.id}-${f}.jpg`);
      ff(['-ss',at.toFixed(3),'-i',sentf,'-frames:v','1','-vf','scale=300:-2','-q:v','3',o]);
      fr += `<figure><img src="${b64(o,'image/jpeg')}"><figcaption>${(s+f*L).toFixed(1)}</figcaption></figure>`; }
    const sv = small(sentf, path.join(W,`pv-${m.id}.mp4`));
    const flags = [];
    if (r > 1.2) flags.push(`r ${r} - מעל 1.2, לבדיקת עין`);
    if (!cr.check.pass && rg.edgeOk) flags.push(`נשלח בלי חיתוך, כל הפריים (החלטה 15.12): ${rg.edgeOk} - ${cr.check.touching} מתוך ${cr.check.frames} פריימים`);
    else if (!cr.check.pass) flags.push(`נוגע בקצה הפריים ב-${cr.check.touching} מתוך ${cr.check.frames} פריימים, גם בלי חיתוך - לא לשליחה כמו שהוא`);
    h += `<p class="n">${tt(s)} · ${L} ש' → נשלח ${sent} ש' · r <b>${r}</b> · ${mins} דק' · <span dir="ltr">${note}</span></p>` +
      (flags.length ? `<p class="fl">⚠️ ${flags.join(' · ')}</p>` : '') +
      `<div class="two"><figure><video src="${b64(sv,'video/mp4')}" autoplay loop muted playsinline></video><figcaption>הקטע שיישלח</figcaption></figure>` +
      (has ? `<figure><video src="${b64(path.join(R,'assets','exdemo',`${m.ref}.mp4`),'video/mp4')}" autoplay loop muted playsinline></video><figcaption>ההדגמה שלנו, ${m.ref}</figcaption></figure>` : '') +
      `</div><div class="ph">${fr}</div><p class="n">הפריים הראשון לצד האחרון:</p><img class="ends" src="${b64(ends,'image/jpeg')}">`;
  }
  body += h + kit.box(m.id, `${m.id} · ${m.label}`) + '</section>';
}
const need = moves.filter(NEEDS).length;
fs.writeFileSync(path.join(D,'clips.html'), `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>KayKay band - קטעים</title><style>
body{font:15px system-ui;background:#111;color:#eee;max-width:900px;margin:auto;padding:12px}section{border-top:1px solid #333;padding:12px 0}
h3{margin:4px 0 6px;font-size:17px}.n{color:#aaa;font-size:13px;margin:4px 0}.fl{color:#fc6;font-size:14px;margin:4px 0}
.two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.two figure:only-child{grid-column:1 / -1}video{width:100%;border-radius:6px;background:#000}
.ph{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-top:6px}.ph img{width:100%;border-radius:4px}
figure{margin:0;min-width:0}figcaption{font-size:12px;color:#bbb}.ends{width:100%;border-radius:4px}.top{background:#1d1a10;border:1px solid #a83;border-radius:10px;padding:10px 12px}
${kit.css}</style>
<h1 style="font-size:20px">M0nREQKiAdo · KayKay · גומייה 30 דק'</h1>
<div class="top"><b>מוכנים ${ready} מתוך ${moves.length}</b> · הדגמות חדשות שצריך: ${need} · עלות משוערת: ${need*8} קרדיטים (${need} × 8). מקור: 4K (3840×2160), הקטע שנשלח 1280×720 חתוך ממנו. כל טווח מאמצע הסט, מצילום רציף אחד. ברירת המחדל: מאושר.<br>בחוץ: <b>w2</b> - המחזור המלא (6.5 ש') לא נסגר בשום נקודת התחלה, r הכי טוב 3.26 · <b>w4</b> - חיתוך מצלמה (רחב/קרוב) בתוך החזרה · <b>w7</b> - יוצא לפי החלטתך.</div>
${body}${kit.bar}${kit.js}`);
console.log('ok', ready, '/', moves.length, 'ready; need', need);
