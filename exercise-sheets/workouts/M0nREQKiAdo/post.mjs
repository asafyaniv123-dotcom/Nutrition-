// node post.mjs <id> [<result-url>] - everything after one run of M0nREQKiAdo (KayKay band, 15 Dec; copied from AnYl6Nk9GOA), locally and free: the result
//   downloaded to edit.mp4; the figure count in every frame (tools/sheets/ve-count.py - Asaf: more than one figure or an extra limb
//   is a fail; the limbs are read from its strip by eye); the full pose check against sent.mp4; the phase sheet (trainer over
//   result) and the feet sheet; then the loop: ve-final (the default, Asaf 14 Dec) unless the model stretched the repetition -
//   ve-loop's rep_end above the sent length by more than 10% - and then ve-loop. Writes ve/<n>-<key>/post.json.
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1')), R = path.join(D,'..','..','..');
const T = process.env.TEMP, PY = path.join(T,'rbg','Scripts','python'), S = path.join(R,'tools','sheets');
const n = process.argv[2], url = process.argv[3];
const it = JSON.parse(fs.readFileSync(path.join(D,'prod.json'),'utf8')).items.find(x=>x.n===n);
const dir = path.join(D,it.dir), sent = path.join(dir,'sent.mp4'), edit = path.join(dir,'edit.mp4');
if (url) execFileSync('node',[path.join(S,'hf-download.mjs'),url,edit],{stdio:'inherit'});
const run = (a) => execFileSync(PY,['-I',...a],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
const W = path.join(T,'yt-vJC','postM'); fs.mkdirSync(W,{recursive:true});
// 1. figures
run([path.join(S,'ve-count.py'),edit,path.join(dir,'count.jpg'),'--json='+path.join(dir,'count.json')]);
// a sharp jump between neighbouring frames = a flip or a cut in the middle (Asaf, 14 Dec): a flip is fixed with ve-unflip.py, never re-run
run([path.join(S,'ve-jumps.py'),edit,'--json='+path.join(dir,'jumps.json')]);
const JU = Object.values(JSON.parse(fs.readFileSync(path.join(dir,'jumps.json'),'utf8')))[0].jumps;
const cnt = JSON.parse(fs.readFileSync(path.join(dir,'count.json'),'utf8'));
// 2. pose
run([path.join(S,'ve-pose-check.py'),sent,edit,'--json='+path.join(dir,'check.json'),'--moving='+(it.moving||[]).join(',')]);
const ck = JSON.parse(fs.readFileSync(path.join(dir,'check.json'),'utf8'));
// 3. phase sheet: trainer (sent) over result, at each phase moment on the sent timeline; phases from prod.json or 5 even steps
const ph = (it.phases && it.phases.length) ? it.phases.map(p=>Math.min((p.t-it.start)/it.factor, it.sent-0.2))
  : [0,0.25,0.5,0.75,1].map(k=>Math.min(k*it.sent, it.sent-0.2));
const imgs = [];
ph.forEach((at,i)=>{ for (const [src,tag] of [[sent,'s'],[edit,'e']]) { const f = path.join(W,`${n}-${tag}${i}.png`);
  execFileSync('ffmpeg',['-y','-loglevel','error','-ss',at.toFixed(3),'-i',src,'-frames:v','1','-vf','scale=400:-2',f]); imgs.push(f); }});
const k = ph.length, sheet = path.join(dir,'phases.jpg');
execFileSync('ffmpeg',['-y','-loglevel','error',...imgs.flatMap(f=>['-i',f]),'-filter_complex',
  `${ph.map((_,i)=>`[${2*i}]`).join('')}hstack=${k}[a];${ph.map((_,i)=>`[${2*i+1}]`).join('')}hstack=${k}[b];[a][b]vstack`,sheet]);
const feet = path.join(dir,'feet.jpg');
try { run([path.join(S,'ve-feet.py'),sent,edit,feet,'--t='+ph.map(x=>x.toFixed(3)).join(',')]); } catch(e) {}
// 4. loop
const lpTry = path.join(W,`${n}-vl.mp4`);
run([path.join(S,'ve-loop.py'),edit,lpTry,'--sent='+it.sent,'--factor='+it.factor]);
const VL = JSON.parse(fs.readFileSync(lpTry.replace(/\.mp4$/,'.json'),'utf8'));
let tool, L;
if (it.forceLoop || VL.rep_end > it.sent*1.1) {   // forceLoop: in-between frames at the seam (Asaf, 15 Dec: f1)
  tool = 've-loop';
  run([path.join(S,'ve-loop.py'),edit,path.join(dir,'loop.mp4'),'--sent='+it.sent,'--factor='+it.factor,'--strip='+path.join(dir,'loop-strip.jpg')]);
  L = JSON.parse(fs.readFileSync(path.join(dir,'loop.json'),'utf8'));
} else { tool = 've-final';
  run([path.join(S,'ve-final.py'),edit,path.join(dir,'loop.mp4'),'--factor='+it.factor,'--trim='+it.sent]);
  L = JSON.parse(fs.readFileSync(path.join(dir,'loop.json'),'utf8'));
  if (L.r > 3) { const a = L; run([path.join(S,'ve-final.py'),edit,path.join(dir,'loop.mp4'),'--factor='+it.factor,'--trim='+it.sent,'--sym']);
    L = JSON.parse(fs.readFileSync(path.join(dir,'loop.json'),'utf8'));
    if (L.r > a.r) { run([path.join(S,'ve-final.py'),edit,path.join(dir,'loop.mp4'),'--factor='+it.factor,'--trim='+it.sent]);
      L = JSON.parse(fs.readFileSync(path.join(dir,'loop.json'),'utf8')); } } }
// ve-final can find an early near-match and cut inside the repetition (4: 1.3 s of a 1.88 s rep) - the skill's first loop rule is
//   "never shorter than the repetition", so a cut under 90% of her repetition goes to ve-loop, which keeps the whole of it.
if (tool==='ve-final' && L.len < it.len*0.9) { tool = 've-loop (ve-final cut '+L.len+' s < rep '+it.len+' s)';
  run([path.join(S,'ve-loop.py'),edit,path.join(dir,'loop.mp4'),'--sent='+it.sent,'--factor='+it.factor,'--strip='+path.join(dir,'loop-strip.jpg')]);
  L = JSON.parse(fs.readFileSync(path.join(dir,'loop.json'),'utf8')); }
const out = {n, figures:{flag:cnt.flag, multi_pose:cnt.multi_pose.length, multi_blob:cnt.multi_blob.length, frames:cnt.frames},
  jumps:JU, verdict:ck.verdict, worst:ck.worst, why:ck.why, rom:ck.rom, facing:ck.facing_mismatch+'/'+ck.read,
  loop:{tool, rep_end:VL.rep_end, sent:it.sent, mode:L.mode||'cut', r:L.r, len:L.len}};
fs.writeFileSync(path.join(dir,'post.json'), JSON.stringify(out,null,1));
console.log(JSON.stringify(out));
