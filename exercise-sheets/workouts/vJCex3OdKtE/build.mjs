// node exercise-sheets/workouts/vJCex3OdKtE/build.mjs  -> match.html (the matching page, everything embedded, no credits)
// reads analysis.json + match.json beside it, the trainer video at $TEMP/yt-3gu/hd.mp4, our demos in assets/exdemo/.
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const ROOT = path.resolve(D,'../../..');
const T = process.env.TEMP, SRC = path.join(T,'yt-vJC','hd.mp4'), W = path.join(T,'yt-vJC','m');
const FF = path.join(T,'fftool','node_modules','ffmpeg-static','ffmpeg.exe');
fs.mkdirSync(W,{recursive:true});
const A = JSON.parse(fs.readFileSync(path.join(D,'analysis.json'),'utf8'));
const M = JSON.parse(fs.readFileSync(path.join(D,'match.json'),'utf8'));
const ff = a => execFileSync(FF,['-y','-loglevel','error',...a]);
const b64 = (f,t) => `data:${t};base64,`+fs.readFileSync(f).toString('base64');
const clip = (n,s,e) => { const o=path.join(W,`c${n}.mp4`); if(!fs.existsSync(o)) ff(['-ss',String(s),'-to',String(e),'-i',SRC,'-an','-vf','scale=240:-2','-c:v','libx264','-crf','32','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart',o]); return b64(o,'video/mp4'); };
const still = (n,s,tag='f') => { const o=path.join(W,`${tag}${n}.jpg`); if(!fs.existsSync(o)) ff(['-ss',String(s),'-i',SRC,'-frames:v','1','-vf','scale=240:-2','-q:v','6',o]); return b64(o,'image/jpeg'); };
const ours = id => { const s=path.join(ROOT,'assets','exdemo',id+'.mp4'), o=path.join(W,`o${id}.mp4`); if(!fs.existsSync(s)) return null; if(!fs.existsSync(o)) ff(['-i',s,'-an','-vf','scale=240:-2','-c:v','libx264','-crf','32','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart',o]); return b64(o,'video/mp4'); };
const lib = Object.fromEntries(fs.readFileSync(path.join(T,'yt-3gu','lib-mat.txt'),'utf8').split('\n').filter(Boolean).map(l=>{const p=l.split(' | ');return [p[0],p[1]];}));
const esc = s => String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const vid = u => `<video src="${u}" autoplay loop muted playsinline></video>`;
const rows = [], cnt = {exists:0,similar:0,newrep:0,norun:0,newhold:0,skip:0,pulse:0};
for (const m of A.moves.filter(x=>!x.repeat_of)) {
  const k = String(m.n); let st, why='', right='';
  const rep = m.rep && m.kind==='rep';
  if (m.kind==='pulse' && !m.frame) m.frame = (m.start+m.end)/2;
  const left = rep ? vid(clip(m.n,m.rep[0],m.rep[1])) : `<img src="${still(m.n,m.frame??(m.start+m.end)/2)}">`;
  if (M.exists[k]) { st='exists'; const id=M.exists[k]; why=`${id} ${lib[id]||''}`; const o=ours(id); right=o?vid(o):''; }
  else if (M.similar[k]) { st='similar'; const [id,r]=M.similar[k]; why=`${id} ${lib[id]||''} - ${r}`; const o=ours(id); right=o?vid(o):''; }
  else if (M.pulse&&M.pulse[k]) { st='pulse'; why=`pulse - takes the demo of ${M.pulse[k]}, not produced`; }
  else if (M.skip[k]) { st='skip'; why=M.skip[k]; }
  else if (M.newHold.includes(m.n)) { st='newhold'; why='hold or stretch: one FLUX frame, no range and no video edit'; }
  else if (rep) { const ok = m.rep_r!=null && m.rep_r<=1.2; st = ok?'newrep':'norun';
    why = ok ? `new - range ${m.rep[0]}-${m.rep[1]} s, r ${m.rep_r}` : `new, but the range does not close (r ${m.rep_r}) - not run`;
    right = `<img src="${still(m.n,m.rep[0],'a')}"><img src="${still(m.n,Math.max(m.rep[0],m.rep[1]-0.04),'z')}">`; }
  else { st='newhold'; why='no repeating rep: one frame'; }
  cnt[st]++;
  rows.push(`<section class="${st}"><h3>${m.n}. ${esc(m.en)} <b>${({exists:'קיים',similar:'דומה',newrep:'חדש',norun:'חדש - לא רץ',newhold:'החזקה/מתיחה - פריים',skip:'מעבר - דילוג',pulse:'פולס - הדגמת הבסיס'})[st]}</b></h3>
<p dir="ltr">${esc(why)} · ${esc(m.position)} · ${esc(m.sides)} · ${esc(m.reps_or_time)}${m.phases?' · phases: '+esc([].concat(m.phases).join(' → ')):''}</p>
<div class="pair"><div><small>המאמנת</small>${left}</div>${right?`<div class="fl"><small>${st==='newrep'||st==='norun'?'פריים ראשון | אחרון':'שלנו'}</small>${right}</div>`:''}</div></section>`);
}
const est = cnt.newrep*8 + cnt.newhold*1.5;
const html = `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>vJCex3OdKtE - התאמה</title>
<style>body{font:15px system-ui;margin:0 auto;max-width:900px;padding:12px;background:#111;color:#eee}section{border-top:1px solid #333;padding:10px 0}h3{margin:4px 0;font-size:16px}h3 b{font-size:12px;padding:2px 8px;border-radius:9px;margin-inline-start:6px;background:#444}
.exists b{background:#2a6}.similar b{background:#a82}.newrep b{background:#36c}.norun b{background:#a33}.newhold b{background:#759}.skip b{background:#555}.pulse b{background:#456}
p{margin:2px 0 6px;color:#aaa;font-size:13px}.pair{display:flex;gap:10px;flex-wrap:wrap}.pair div{display:flex;flex-direction:column;gap:3px}.pair div>div,.pair div{}
video,img{width:200px;border-radius:6px;background:#000}.pair div:last-child img{width:150px}small{color:#888}.fl{flex-direction:row!important;flex-wrap:wrap;max-width:320px}.fl small{width:100%}</style>
<h1>BOSU vJCex3OdKtE - התאמה</h1>
<p>${A.moves.length} מקטעים, ${cnt.exists+cnt.similar+cnt.newrep+cnt.norun+cnt.newhold+cnt.skip} תנועות שונות: קיים ${cnt.exists} · דומה ${cnt.similar} · חדש לעריכת וידאו ${cnt.newrep} · חדש שהטווח שלו לא נסגר ${cnt.norun} · החזקה/מתיחה (פריים) ${cnt.newhold} · פולס (הדגמת הבסיס) ${cnt.pulse}</p><p>ציוד: BOSU בכל התרגילים. בספרייה אין אף תרגיל BOSU, ולכן לפי כלל הציוד כל תנועה עליו חדשה. הצד השני (12–17 ו-23–24) מקבל את אותה הדגמה.</p>
<p>הערכה: ${cnt.newrep} × ~8 + ${cnt.newhold} × ~1.5 ≈ ${Math.round(est)} קרדיטים. לא הוצא קרדיט.</p>
${rows.join('\n')}`;
fs.writeFileSync(path.join(D,'match.html'),html);
console.log(JSON.stringify(cnt), 'est', est, 'bytes', html.length);
