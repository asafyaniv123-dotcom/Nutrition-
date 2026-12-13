// node exercise-sheets/workouts/3guGRzS1oLA/prod.mjs - the clips sent to the video edit, and prod.json (Asaf, 13 Dec):
//   one full rep per new move, at the Pilates pace rule: 3.1-4 s sent; longer reps sped up to fit, at most x2; shorter than
//   3.1 slowed to 3.1 (the model refuses < 3 s); after the edit, factor = source length / sent length returns the trainer's pace.
//   Pulses use the full move's demo (22->20, 61->59, 38->37, 17->16) and are not produced. A rep that at x2 still costs more
//   than the 10-credit cap is listed and not cut; 16, 43, 44, 57 have a cap of 14 (Asaf, 13 Dec, second round).
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const T = process.env.TEMP, SRC = path.join(T,'yt-3gu','hd.mp4'), OUT = path.join(D,'ve');
const FF = path.join(T,'fftool','node_modules','ffmpeg-static','ffmpeg.exe');
const A = JSON.parse(fs.readFileSync(path.join(D,'analysis.json'),'utf8'));
const NEW = [4,5,8,9,10,14,16,20,21,23,33,37,43,44,45,46,48,49,50,53,54,57,59,60,68,70,71,72,73,76,87,88,90,91,92,94,96];
const FIX = {70:[2371.16,2375.08]};  // re-measured 13 Dec: three circles, the foot closes at r 0.13 (pose of the whole body 1.76 - she talks)
const CAP = 10, CAP14 = [16,43,44,57], PRICE = 2;           // credits per second of kling_4_0_flash video-edit (5 s = 10, 6 s = 12)
const PROMPT = 'The person in the video becomes the figure from the reference image: the same glowing amber translucent body, the same material, colour and shorts, the same smooth head. A smooth featureless head like a mannequin, a smooth rounded chin flowing into the neck. The whole room becomes the dark background of the reference image: the same dark floor with its warm reflection. The motion and the camera stay exactly as in the video. The movement is one complete repetition that ends in exactly the same pose and position it starts in, so the video plays as a seamless loop. The figure works on the bare dark floor, using only its own body.';
const list = [];
for (const n of NEW) {
  const m = A.moves.find(x=>x.n===n), r = FIX[n] || m.rep, L = +(r[1]-r[0]).toFixed(3);
  const sp = L > 4 ? Math.min(2, L/4) : 1; let sent = L/sp; if (sent < 3.1) sent = 3.1;
  sent = +sent.toFixed(3); const dur = Math.max(3, Math.ceil(sent - 1e-6)), est = dur*PRICE;
  const e = {n, key:m.key, en:m.en, start:r[0], end:r[1], len:L, sent, factor:+(L/sent).toFixed(4), duration:dur, est, run: est <= (CAP14.includes(n) ? 14 : CAP)};
  if (e.run) {
    const dir = path.join(OUT, `${n}-${m.key}`); fs.mkdirSync(dir,{recursive:true});
    const clip = path.join(dir,'clip.mp4');
    if (!fs.existsSync(clip)) execFileSync(FF,['-y','-loglevel','error','-ss',String(r[0]),'-t',String(L),'-i',SRC,'-an','-vf',`setpts=${(sent/L).toFixed(5)}*PTS`,'-r','25','-t',String(sent),'-c:v','libx264','-pix_fmt','yuv420p','-crf','18',clip]);
    e.dir = path.relative(D,dir).replace(/\\/g,'/');
  }
  list.push(e);
}
fs.writeFileSync(path.join(D,'prod.json'), JSON.stringify({prompt:PROMPT, items:list},null,1));
const run = list.filter(x=>x.run);
console.log('run', run.length, 'est', run.reduce((s,x)=>s+x.est,0), '| over cap:', list.filter(x=>!x.run).map(x=>`${x.n} ${x.key} ${x.len}s -> ${x.sent}s = ${x.est}`).join('; '));
