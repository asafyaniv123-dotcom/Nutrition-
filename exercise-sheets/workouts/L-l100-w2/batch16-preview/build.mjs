// node exercise-sheets/workouts/L-l100-w2/batch16-preview/build.mjs <folder with the source files> - reference clips only, nothing is produced
// Source: PLAE movement library (pages and files are in cards.json). No frame is invented: frames are only chosen, in their own order.
//   curtsy   source frames 26-147, one repetition to each side, without the still standing between them (81-96), 106 frames sampled to 96. 4.0 s.
//   hydrant  source frames 23-118, two repetitions, untouched. 96 frames, 4.0 s.
//   hang     source frames 134-229, one repetition from the hang back to the hang, untouched. 96 frames, 4.0 s.
import fs from 'fs';import os from 'os';import path from 'path';import {execFileSync as X} from 'child_process';
const D='exercise-sheets/workouts/L-l100-w2/',S=D+'batch16-send/',V=D+'batch16-preview/',src=process.argv[2];
fs.mkdirSync(S,{recursive:true});
const ff=a=>X('ffmpeg',['-nostdin','-v','error','-y',...a]);
const run=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i),pick=(l,n)=>Array.from({length:n},(_,i)=>l[Math.round(i*(l.length-1)/(n-1))]);
const C=[{id:'L-asaf-31dec-gap2-1',file:'bodyweight-curtsy-lunge.mp4',from:26,to:147,vf:'crop=1280:720:560:345',seq:pick([...run(26,80),...run(97,147)],96),end:[26,54]},
 {id:'L-asaf-31dec-gap2-2',file:'hydrants-series.mp4',from:23,to:118,vf:'crop=1024:576:660:560,scale=1280:720:flags=lanczos',seq:run(23,118),end:[34,52]},
 {id:'L-asaf-31dec-gap2-3',file:'above-the-knee-hang-power-clean.mp4',from:134,to:229,vf:'crop=1280:720:520:310',seq:run(134,229),end:[152,192]}];
for(const c of C){
 const T=fs.mkdtempSync(path.join(os.tmpdir(),'b16-'));
 ff(['-i',path.join(src,c.file),'-an','-vf',`select='between(n,${c.from},${c.to})',${c.vf}`,'-fps_mode','vfr','-start_number',String(c.from),path.join(T,'%d.png')]);
 if(c.seq.length!==96)throw new Error(c.id+' '+c.seq.length);
 c.seq.forEach((n,i)=>fs.copyFileSync(path.join(T,n+'.png'),path.join(T,'s'+String(i).padStart(3,'0')+'.png')));
 ff(['-framerate','24','-i',path.join(T,'s%03d.png'),'-an','-c:v','libx264','-pix_fmt','yuv420p','-crf','14','-movflags','+faststart',S+c.id+'.mp4']);
 ff(['-i',S+c.id+'.mp4','-an','-vf','scale=640:-2','-c:v','libx264','-pix_fmt','yuv420p','-crf','26','-movflags','+faststart',V+c.id+'.mp4']);
 ['start','end'].forEach((k,i)=>ff(['-i',path.join(T,c.end[i]+'.png'),'-q:v','3',V+c.id+'-'+k+'.jpg']));
 fs.rmSync(T,{recursive:true});
}
