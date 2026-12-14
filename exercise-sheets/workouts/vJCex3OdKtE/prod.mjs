// node prod.mjs - the clips sent to the video edit for vJCex3OdKtE (BOSU, 14 Dec) and prod.json. Same pace rule as 3guGRzS1oLA:
//   3.1-4 s sent (longer reps sped up to fit, at most x2; shorter slowed to 3.1), factor = source / sent restores her pace.
//   Cap 10 credits per move, 150 for the round (Asaf, 14 Dec). Pilot first: 6 (lying back over the dome) and 14 (side-lying on
//   it) - the video has no move standing on the dome. The prompt's equipment sentence is Asaf's, word for word.
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const T = process.env.TEMP, SRC = path.join(T,'yt-vJC','hd.mp4'), OUT = path.join(D,'ve');
const FF = path.join(T,'fftool','node_modules','ffmpeg-static','ffmpeg.exe');
const A = JSON.parse(fs.readFileSync(path.join(D,'analysis.json'),'utf8'));
// 14 Dec, after the pilot: ranges from phases.json (the raw-clip page Asaf approves), 14 done in the pilot, 24 takes 23's demo.
// sent.mp4 = clip.mp4 through tools/sheets/ve-crop.py - the whole body (and the BOSU, --keep) in every frame, 10% margin, edge check.
const PH = JSON.parse(fs.readFileSync(path.join(D,'phases.json'),'utf8')).moves, KEEP = {19:'1130,890,1475,1080', 21:'1130,890,1475,1080'}, SKIP = [24];
const NEW = PH.map(m=>m.n).filter(n=>!SKIP.includes(n)), PILOT = [];
const PY = path.join(T,'rbg','Scripts','python'), CROP = path.join(D,'..','..','..','tools','sheets','ve-crop.py');
const CAP = 10, PRICE = 2;
const BOSU = "A dark grey half-dome balance trainer, flat side down, fixed on the floor; the figure stands or leans on its dome exactly as in the video.";
const PROMPT = 'The person in the video becomes the figure from the reference image: the same glowing amber translucent body, the same material, colour and shorts, the same smooth head. A smooth featureless head like a mannequin, a smooth rounded chin flowing into the neck. The whole room becomes the dark background of the reference image: the same dark floor with its warm reflection. The motion and the camera stay exactly as in the video. The figure keeps the same facing direction and camera angle as in the video. {POSTURE} The movement is one complete repetition that ends in exactly the same pose and position it starts in, so the video plays as a seamless loop. '+BOSU;
const list = [];
for (const n of NEW) {
  const m = A.moves.find(x=>x.n===n), q = PH.find(x=>x.n===n), r = [q.start, q.end], L = +(r[1]-r[0]).toFixed(3);
  const sp = L > 4 ? Math.min(2, L/4) : 1; let sent = L/sp; if (sent < 3.1) sent = 3.1;
  sent = +sent.toFixed(3); const dur = Math.max(3, Math.ceil(sent - 1e-6)), est = dur*PRICE;
  const dir = path.join(OUT, `${n}-${m.key}${n===6?'-full':''}`); fs.mkdirSync(dir,{recursive:true});
  const clip = path.join(dir,'clip.mp4'), sentf = path.join(dir,'sent.mp4');
  if (!fs.existsSync(clip) || process.argv.includes('--recut')) execFileSync(FF,['-y','-loglevel','error','-ss',String(r[0]),'-t',String(L),'-i',SRC,'-an','-vf',`setpts=${(sent/L).toFixed(5)}*PTS`,'-r','25','-t',String(sent),'-c:v','libx264','-pix_fmt','yuv420p','-crf','18',clip]);
  const cr = JSON.parse(execFileSync(PY,['-I',CROP,clip,sentf,...(KEEP[n]?['--keep='+KEEP[n]]:[])],{encoding:'utf8'}).trim().split('\n').pop());
  list.push({crop:cr, n, key:m.key, en:m.en, start:r[0], end:r[1], len:L, sent, factor:+(L/sent).toFixed(4), duration:dur, est, run: est<=CAP, pilot: PILOT.includes(n), dir: path.relative(D,dir).replace(/\\/g,'/')});
}
fs.writeFileSync(path.join(D,'prod.json'), JSON.stringify({prompt:PROMPT, items:list},null,1));
console.log(list.map(x=>`${x.n} ${x.len}s->${x.sent} = ${x.est}${x.run?'':' OVER'}`).join(' | '), '| total', list.reduce((s,x)=>s+x.est,0));
