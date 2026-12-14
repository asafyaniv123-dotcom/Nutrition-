// node post.mjs <n> [<result-url>] - everything after one BOSU run, locally and free (Asaf, 14 Dec): the result downloaded to
//   edit.mp4, the full pose check (every joint, bend direction, range, facing) against sent.mp4, a sheet of the phase frames -
//   the trainer's sent frame over the result's - for the eye check of the ball (opaque, one, on the floor, the same shape),
//   then the loop: ve-final at the trainer's pace (factor = source / sent), trimmed to the sent length; --sym (pingpong) only
//   when the straight loop is above r 3. The jaw fix is a separate, looked-at step (skill: only on an upright head).
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1')), R = path.join(D,'..','..','..');
const T = process.env.TEMP, PY = path.join(T,'rbg','Scripts','python'), FF = path.join(T,'fftool','node_modules','ffmpeg-static','ffmpeg.exe');
const n = +process.argv[2], url = process.argv[3];
const it = JSON.parse(fs.readFileSync(path.join(D,'prod.json'),'utf8')).items.find(x=>x.n===n);
const q = JSON.parse(fs.readFileSync(path.join(D,'phases.json'),'utf8')).moves.find(x=>x.n===n);
const dir = path.join(D,it.dir), sent = path.join(dir,'sent.mp4'), edit = path.join(dir,'edit.mp4');
if (url) execFileSync('node',[path.join(R,'tools','sheets','hf-download.mjs'),url,edit],{stdio:'inherit'});
const run = (a) => execFileSync(PY,['-I',...a],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
run([path.join(R,'tools','sheets','ve-pose-check.py'),sent,edit,'--json='+path.join(dir,'check.json'),'--moving='+(q.moving||[]).join(',')]);
const ck = JSON.parse(fs.readFileSync(path.join(dir,'check.json'),'utf8'));
// phase sheet: row 1 trainer (sent), row 2 result, at each phase time on the sent timeline
const W = path.join(T,'yt-vJC','post'); fs.mkdirSync(W,{recursive:true});
const imgs = [];
q.phases.forEach(({t},i)=>{ const at = Math.min((t-q.start)/it.factor, it.sent-0.05).toFixed(3);
  for (const [src,tag] of [[sent,'s'],[edit,'e']]) { const f = path.join(W,`${n}-${tag}${i}.png`);
    execFileSync(FF,['-y','-loglevel','error','-ss',at,'-i',src,'-frames:v','1','-vf','scale=400:-2',f]); imgs.push(f); }});
const k = q.phases.length, sheet = path.join(W,`${n}-phases.jpg`);
execFileSync(FF,['-y','-loglevel','error',...imgs.flatMap(f=>['-i',f]),'-filter_complex',
  `${q.phases.map((_,i)=>`[${2*i}]`).join('')}hstack=${k}[a];${q.phases.map((_,i)=>`[${2*i+1}]`).join('')}hstack=${k}[b];[a][b]vstack`,sheet]);
// equipment sheet (Asaf, 14 Dec, #4's second disc): per phase, the trainer's equipment beside the result's, the same box
//   from both, enlarged - so parts, shape and orientation are compared side by side, never from memory. Box: EQ[n] in sent
//   pixels (x0,y0,x1,y1), else the lower 60% of the frame, where the ball sits on the floor in every move.
const EQ = {};
const eqb = EQ[n] ? `crop=${EQ[n][2]-EQ[n][0]}:${EQ[n][3]-EQ[n][1]}:${EQ[n][0]}:${EQ[n][1]}` : 'crop=iw:ih*0.6:0:ih*0.4';
const eqi = [];
q.phases.forEach(({t},i)=>{ const at = Math.min((t-q.start)/it.factor, it.sent-0.05).toFixed(3);
  for (const [src,tag] of [[sent,'s'],[edit,'e']]) { const f = path.join(W,`${n}-q${tag}${i}.png`);
    execFileSync(FF,['-y','-loglevel','error','-ss',at,'-i',src,'-frames:v','1','-vf',eqb+',scale=480:-2,pad=iw+8:ih+8:4:4:white',f]); eqi.push(f); }});
const eqs = path.join(W,`${n}-equip.jpg`);
execFileSync(FF,['-y','-loglevel','error',...eqi.flatMap(f=>['-i',f]),'-filter_complex',
  q.phases.map((_,i)=>`[${2*i}][${2*i+1}]hstack[r${i}]`).join(';')+';'+q.phases.map((_,i)=>`[r${i}]`).join('')+`vstack=inputs=${k}`,eqs]);
// feet sheet (Asaf, 14 Dec, #9's sneaker): the trainer's feet beside the result's at every phase moment
const fts = path.join(W,`${n}-feet.jpg`);
run([path.join(R,'tools','sheets','ve-feet.py'),sent,edit,fts,'--t='+q.phases.map(({t})=>Math.min((t-q.start)/it.factor, it.sent-0.05).toFixed(3)).join(',')]);
// loop
const lp = (sym) => { const o = run([path.join(R,'tools','sheets','ve-final.py'),edit,path.join(dir,'loop.mp4'),'--factor='+it.factor,'--trim='+it.sent,...(sym?['--sym']:[])]);
  return JSON.parse(fs.readFileSync(path.join(dir,'loop.json'),'utf8')); };
let L = lp(false); if (L.r > 3) { const a = L; L = lp(true); if (L.r > a.r) { L = lp(false); } }
console.log(JSON.stringify({n, verdict:ck.verdict, worst:ck.worst, why:ck.why, rom:ck.rom, facing:ck.facing_mismatch+'/'+ck.read, jumps:ck.jumps_dropped, impossible:ck.trainer_impossible, loop:{mode:L.mode||'cut', r:L.r, len:L.len}, sheet, equip:eqs, feet:fts}));
