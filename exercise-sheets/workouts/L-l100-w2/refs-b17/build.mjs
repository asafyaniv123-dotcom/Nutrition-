// node exercise-sheets/workouts/L-l100-w2/refs-b17/build.mjs <folder with the source files> - reference clips only, nothing is produced
// No frame is invented and none is dropped: source frames in their own order, at their own speed, with the sound removed.
//   squat  My PT Hub, youtu.be/Op7uuchcDzU, frames 149-247 (5.96-9.88 s), standing to standing, one repetition; the two ends are the closest match. 99 frames at 25 fps, 3.96 s.
import fs from 'fs';import os from 'os';import path from 'path';import {execFileSync as X} from 'child_process';
const D='exercise-sheets/workouts/L-l100-w2/refs-b17/',src=process.argv[2],ff=a=>X('ffmpeg',['-nostdin','-v','error','-y',...a]);
const C=[{id:'b17-1',file:'Op7uuchcDzU.mp4',from:149,to:247,vf:'scale=1280:720:flags=lanczos',still:[149,199]}];
for(const c of C){
 const T=fs.mkdtempSync(path.join(os.tmpdir(),'b17-'));
 ff(['-i',path.join(src,c.file),'-an','-vf',`select='between(n,${c.from},${c.to})',${c.vf}`,'-fps_mode','vfr','-start_number',String(c.from),path.join(T,'%d.png')]);
 ff(['-framerate','25','-start_number',String(c.from),'-i',path.join(T,'%d.png'),'-an','-c:v','libx264','-pix_fmt','yuv420p','-crf','14','-movflags','+faststart',D+c.id+'.mp4']);
 ['start','end'].forEach((k,i)=>ff(['-i',path.join(T,c.still[i]+'.png'),'-q:v','3',D+c.id+'-'+k+'.jpg']));
 fs.rmSync(T,{recursive:true});
}
