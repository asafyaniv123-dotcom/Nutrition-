// node exercise-sheets/workouts/L-l100-w2/batch15-preview/build.mjs <folder with the two source files> - reference clips only, nothing is produced
// Source: PLAE movement library (pages and files are in cards.json). No frame is invented: frames are only chosen, held, or played backwards.
//   slam     source frames 132-167, his second repetition, twice, with the overhead frame held 0.5 s before each throw. 96 frames, 4.0 s.
//   walkout  source frames 35-113 (standing to plank), every 4th or so left out to fit 5 s; the way back is the same frames backwards, because in
//            the source she adds toe taps in the plank. 120 frames, 5.0 s.
import fs from 'fs';import os from 'os';import path from 'path';import {execFileSync as X} from 'child_process';
const D='exercise-sheets/workouts/L-l100-w2/',S=D+'batch15-send/',V=D+'batch15-preview/',src=process.argv[2];
fs.mkdirSync(S,{recursive:true});
const ff=a=>X('ffmpeg',['-nostdin','-v','error','-y',...a]);
const rep=[...Array(12).fill(132),...Array.from({length:36},(_,i)=>132+i)];
const out=[...Array(3).fill(35),...Array.from({length:54},(_,i)=>35+Math.round((i+1)*78/54))];
const walk=[...out,...Array(6).fill(113),...out.slice().reverse()];
const C=[{id:'L-asaf-31dec-gap-8',file:'medicine-ball-slam.mp4',from:132,to:167,vf:'scale=1280:720',seq:[...rep,...rep],n:96,end:[132,146]},
 {id:'L-asaf-31dec-gap-7',file:'inch-worm-plus-toe-tap.mp4',from:35,to:113,vf:'crop=1280:720:400:335',seq:walk,n:120,end:[35,113]}];
for(const c of C){
 const T=fs.mkdtempSync(path.join(os.tmpdir(),'b15-'));
 ff(['-i',path.join(src,c.file),'-an','-vf',`select='between(n,${c.from},${c.to})',${c.vf}`,'-fps_mode','vfr','-start_number',String(c.from),path.join(T,'%d.png')]);
 if(c.seq.length!==c.n)throw new Error(c.id+' '+c.seq.length);
 c.seq.forEach((n,i)=>fs.copyFileSync(path.join(T,n+'.png'),path.join(T,'s'+String(i).padStart(3,'0')+'.png')));
 ff(['-framerate','24','-i',path.join(T,'s%03d.png'),'-an','-c:v','libx264','-pix_fmt','yuv420p','-crf','14','-movflags','+faststart',S+c.id+'.mp4']);
 ff(['-i',S+c.id+'.mp4','-an','-vf','scale=640:-2','-c:v','libx264','-pix_fmt','yuv420p','-crf','26','-movflags','+faststart',V+c.id+'.mp4']);
 ['start','end'].forEach((k,i)=>ff(['-i',path.join(T,c.end[i]+'.png'),'-q:v','3',V+c.id+'-'+k+'.jpg']));
 fs.rmSync(T,{recursive:true});
}
